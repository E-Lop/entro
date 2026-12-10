/**
 * Il controllo della scadenza dei token della CI (#297).
 *
 * Il giudizio sta in un punto solo, `judge`, e ogni modo di andare in rosso ha
 * il suo caso: un controllo che tace su uno di questi è indistinguibile da un
 * verde. Il confine è **21 giorni**: con 21 giorni pieni è verde, con un
 * secondo in meno è rosso.
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
// @ts-expect-error -- lo script è JavaScript senza dichiarazioni, e qui i tipi non provano niente
import { MARGIN_DAYS, TOKENS, checkAll, judge, parseExpiration } from '../scripts/token-expiry.mjs'

const DAY = 24 * 60 * 60 * 1000
const NOW = new Date('2026-12-10T07:00:00Z')
const TOKEN = { secret: 'ENTRO_FAMILY_TOKEN', repo: 'E-Lop/entro-family', usedBy: ['E-Lop/entro', 'E-Lop/entro-mobile'] }

/** L'intestazione nella forma osservata il 27 nov 2026: `2027-02-25 15:32:11 UTC`. */
function header(date: Date): string {
  return date.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC')
}

function judged(status: number, expiration: string | null) {
  return judge({ token: TOKEN, status, expiration, now: NOW })
}

describe('parseExpiration', () => {
  it('legge la forma osservata, in UTC', () => {
    expect(parseExpiration('2027-02-25 15:32:11 UTC')?.toISOString()).toBe('2027-02-25T15:32:11.000Z')
  })

  it.each([
    ['assente', null],
    ['vuota', ''],
    ['ISO con la T', '2027-02-25T15:32:11Z'],
    ['senza fuso', '2027-02-25 15:32:11'],
    ['con uno scostamento numerico, mai osservato', '2027-02-25 16:32:11 +0100'],
    ['testo', 'never'],
    ['data impossibile', '2027-02-30 15:32:11 UTC'],
  ])('non legge una forma %s', (_, value) => {
    expect(parseExpiration(value)).toBeNull()
  })
})

describe('judge', () => {
  it(`con ${MARGIN_DAYS} giorni esatti è verde, e dice data e giorni`, () => {
    expect(MARGIN_DAYS).toBe(21)
    const outcome = judged(200, header(new Date(NOW.getTime() + 21 * DAY)))
    expect(outcome.ok).toBe(true)
    expect(outcome.message).toContain('ENTRO_FAMILY_TOKEN')
    expect(outcome.message).toContain('2026-12-31')
    expect(outcome.message).toContain('21 giorni')
  })

  it('con un secondo meno di 21 giorni è rosso', () => {
    expect(judged(200, header(new Date(NOW.getTime() + 21 * DAY - 1000))).ok).toBe(false)
  })

  it('con 20 giorni è rosso, e dice quale secret, quando, quanti giorni e cosa fare', () => {
    const outcome = judged(200, header(new Date(NOW.getTime() + 20 * DAY)))
    expect(outcome.ok).toBe(false)
    expect(outcome.message).toContain('ENTRO_FAMILY_TOKEN')
    expect(outcome.message).toContain('2026-12-30')
    expect(outcome.message).toContain('20 giorni')
    expect(outcome.message).toContain('90 giorni')
    expect(outcome.message).toContain('Contents: read')
    expect(outcome.message).toContain('E-Lop/entro, E-Lop/entro-mobile')
    expect(outcome.message).toContain('ci.yml di E-Lop/entro, E-Lop/entro-mobile')
  })

  it('già scaduto è rosso', () => {
    const outcome = judged(200, header(new Date(NOW.getTime() - DAY)))
    expect(outcome.ok).toBe(false)
    expect(outcome.message).toContain('già scaduto')
  })

  it('senza intestazione è rosso', () => {
    const outcome = judged(200, null)
    expect(outcome.ok).toBe(false)
    expect(outcome.message).toContain('github-authentication-token-expiration')
  })

  it('con un formato che non si legge è rosso, e mostra il valore', () => {
    const outcome = judged(200, '25/02/2027')
    expect(outcome.ok).toBe(false)
    expect(outcome.message).toContain('25/02/2027')
  })

  it.each([401, 403, 404, 500])('con una risposta %i è rosso, e dice che il token è probabilmente scaduto o revocato', (status) => {
    const outcome = judged(status, header(new Date(NOW.getTime() + 60 * DAY)))
    expect(outcome.ok).toBe(false)
    expect(outcome.message).toContain(String(status))
    expect(outcome.message).toContain('scaduto o revocato')
  })
})

describe('checkAll', () => {
  const SECRET_VALUES = { ENTRO_FAMILY_TOKEN: 'github_pat_family_value', ENTRO_MOBILE_TOKEN: 'github_pat_mobile_value' }

  function fakeFetch(answers: Record<string, { status: number; expiration: string | null }>) {
    const calls: { url: string; authorization: string }[] = []
    const fetch = async (url: string, init: { headers: Record<string, string> }) => {
      calls.push({ url, authorization: init.headers.Authorization })
      const answer = answers[url]
      return {
        status: answer.status,
        headers: { get: (name: string) => (name === 'github-authentication-token-expiration' ? answer.expiration : null) },
      }
    }
    return { fetch, calls }
  }

  it('controlla ogni token col suo valore, sul repo che deve aprire', async () => {
    const { fetch, calls } = fakeFetch({
      'https://api.github.com/repos/E-Lop/entro-family': { status: 200, expiration: header(new Date(NOW.getTime() + 77 * DAY)) },
      'https://api.github.com/repos/E-Lop/entro-mobile': { status: 200, expiration: header(new Date(NOW.getTime() + 77 * DAY)) },
    })
    const results = await checkAll({ tokens: TOKENS, env: SECRET_VALUES, fetch, now: NOW })
    expect(calls).toEqual([
      { url: 'https://api.github.com/repos/E-Lop/entro-family', authorization: 'Bearer github_pat_family_value' },
      { url: 'https://api.github.com/repos/E-Lop/entro-mobile', authorization: 'Bearer github_pat_mobile_value' },
    ])
    expect(results.map((r: { ok: boolean }) => r.ok)).toEqual([true, true])
  })

  it('un token rosso non nasconde l’altro', async () => {
    const { fetch } = fakeFetch({
      'https://api.github.com/repos/E-Lop/entro-family': { status: 401, expiration: null },
      'https://api.github.com/repos/E-Lop/entro-mobile': { status: 200, expiration: header(new Date(NOW.getTime() + 77 * DAY)) },
    })
    const results = await checkAll({ tokens: TOKENS, env: SECRET_VALUES, fetch, now: NOW })
    expect(results.map((r: { ok: boolean }) => r.ok)).toEqual([false, true])
    expect(results[1].message).toContain('ENTRO_MOBILE_TOKEN')
  })

  it('un secret che non arriva al job è rosso, senza chiamare l’API', async () => {
    const { fetch, calls } = fakeFetch({})
    const results = await checkAll({ tokens: [TOKEN], env: {}, fetch, now: NOW })
    expect(calls).toEqual([])
    expect(results[0].ok).toBe(false)
    expect(results[0].message).toContain('ENTRO_FAMILY_TOKEN')
  })

  it('una richiesta che non arriva è rossa, col codice dell’errore', async () => {
    // La forma di Node: `fetch failed`, con il codice nella causa.
    const fetch = async () => {
      throw new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } })
    }
    const results = await checkAll({ tokens: [TOKEN], env: SECRET_VALUES, fetch, now: NOW })
    expect(results[0].ok).toBe(false)
    expect(results[0].message).toContain('ENOTFOUND')
  })

  it('il testo di un’eccezione non arriva nel messaggio, perché può contenere il token', async () => {
    // Con un a capo nel valore, Node rifiuta l'intestazione e la cita intera.
    const fetch = async () => {
      throw new TypeError(`Headers.append: "Bearer ${SECRET_VALUES.ENTRO_FAMILY_TOKEN}\nX" is an invalid header value.`)
    }
    const results = await checkAll({ tokens: [TOKEN], env: SECRET_VALUES, fetch, now: NOW })
    expect(results[0].ok).toBe(false)
    expect(results[0].message).toContain('TypeError')
    expect(results[0].message).not.toContain('github_pat_')
  })

  it('nessun messaggio contiene il valore di un token', async () => {
    const { fetch } = fakeFetch({
      'https://api.github.com/repos/E-Lop/entro-family': { status: 200, expiration: header(new Date(NOW.getTime() + 5 * DAY)) },
      'https://api.github.com/repos/E-Lop/entro-mobile': { status: 404, expiration: null },
    })
    const results = await checkAll({ tokens: TOKENS, env: SECRET_VALUES, fetch, now: NOW })
    for (const { message } of results) {
      expect(message).not.toContain('github_pat_')
    }
  })
})

describe('TOKENS', () => {
  it('elenca i due secret che la CI usa per estrarre i repo privati', () => {
    expect(TOKENS.map((t: { secret: string; repo: string }) => [t.secret, t.repo])).toEqual([
      ['ENTRO_FAMILY_TOKEN', 'E-Lop/entro-family'],
      ['ENTRO_MOBILE_TOKEN', 'E-Lop/entro-mobile'],
    ])
  })
})

describe('lo script, come lo lancia il workflow', () => {
  const SCRIPT = join(__dirname, '../scripts/token-expiry.mjs')

  function runWithoutSecrets(script: string) {
    const env = { ...process.env }
    delete env.ENTRO_FAMILY_TOKEN
    delete env.ENTRO_MOBILE_TOKEN
    return spawnSync(process.execPath, [script], { encoding: 'utf8', env })
  }

  it('senza i secret esce 1, con una riga `::error::` per ciascuno', () => {
    const outcome = runWithoutSecrets(SCRIPT)
    expect(outcome.status).toBe(1)
    expect(outcome.stdout).toContain('::error::ENTRO_FAMILY_TOKEN')
    expect(outcome.stdout).toContain('::error::ENTRO_MOBILE_TOKEN')
  })

  it('da un percorso con uno spazio non esce 0 in silenzio', () => {
    const copy = join(mkdtempSync(join(tmpdir(), 'token expiry ')), 'token-expiry.mjs')
    copyFileSync(SCRIPT, copy)
    const outcome = runWithoutSecrets(copy)
    expect(outcome.status).toBe(1)
    expect(outcome.stdout).toContain('::error::')
  })
})
