/**
 * Dice quando scadono i token con cui la CI estrae i repo privati, e va in
 * rosso 21 giorni prima (#297).
 *
 *     ENTRO_FAMILY_TOKEN=… ENTRO_MOBILE_TOKEN=… node scripts/token-expiry.mjs
 *
 * È il passo di `.github/workflows/token-expiry.yml`, dove sta il perché del
 * workflow, del margine e dell'intestazione. Qui il perché di questa forma.
 *
 * ## Come
 *
 * Per ogni token, una `GET /repos/<repo>` sul repo che quel token deve aprire,
 * autenticata con quel token. Nella risposta, l'intestazione
 * `github-authentication-token-expiration` dà la scadenza del token che ha
 * fatto la richiesta. L'intestazione **non è documentata** (pagine lette nel
 * workflow), quindi la forma letta è quella osservata: `2027-02-25 15:32:11
 * UTC` il 27 nov 2026. Si accetta anche uno scostamento numerico al posto di
 * `UTC`; ogni altra forma è rossa, e il log mostra il valore.
 *
 * ## Il contratto
 *
 * **Rosso = qualcuno deve rinnovare un token, o il controllo non vede.**
 *
 * - mancano meno di 21 giorni, o il token è già scaduto;
 * - l'intestazione manca o non si legge come data;
 * - la risposta non è 200, o la richiesta non arriva;
 * - il secret non arriva al job.
 *
 * Ogni token ha la sua riga nel log, rosso o verde, e un token rosso non
 * nasconde l'altro. Nel log non va mai il valore di un token: si stampano il
 * nome del secret, la data e i giorni.
 *
 * Lo stesso controllo vive in entro-mobile, con il suo elenco
 * (E-Lop/entro-mobile#375).
 */

const DAY_MS = 24 * 60 * 60 * 1000

/** Sotto questo numero di giorni il controllo è rosso: tre lunedì prima della scadenza. */
export const MARGIN_DAYS = 21

/**
 * I token della CI. `repo` è il repo che il token deve aprire, `usedBy` le repo
 * che hanno il secret, dove va riscritto dopo il rinnovo.
 */
export const TOKENS = [
  { secret: 'ENTRO_FAMILY_TOKEN', repo: 'E-Lop/entro-family', usedBy: ['E-Lop/entro', 'E-Lop/entro-mobile'] },
  { secret: 'ENTRO_MOBILE_TOKEN', repo: 'E-Lop/entro-mobile', usedBy: ['E-Lop/entro'] },
]

const EXPIRATION_HEADER = 'github-authentication-token-expiration'
const EXPIRATION_FORM = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2}) (UTC|[+-]\d{4})$/

/** La data dell'intestazione, o `null` se manca o ha una forma che non si conosce. */
export function parseExpiration(value) {
  const match = EXPIRATION_FORM.exec(value ?? '')
  if (!match) return null
  const [, year, month, day, hour, minute, second, zone] = match
  const fields = [year, month, day, hour, minute, second].map(Number)
  const local = Date.UTC(fields[0], fields[1] - 1, fields[2], fields[3], fields[4], fields[5])
  // Date.UTC accetta il 30 febbraio e lo porta a marzo: una data impossibile non si legge.
  const check = new Date(local)
  if (check.getUTCMonth() !== fields[1] - 1 || check.getUTCDate() !== fields[2] || fields[3] > 23 || fields[4] > 59 || fields[5] > 59) {
    return null
  }
  if (zone === 'UTC') return check
  const sign = zone[0] === '-' ? -1 : 1
  const offsetMinutes = sign * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(3, 5)))
  return new Date(local - offsetMinutes * 60 * 1000)
}

const shown = (date) => `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`

/** Cosa fare quando un token è rosso, con i nomi di questo token. */
function renewal(token) {
  return (
    `Rigenera il PAT fine-grained a 90 giorni con lo stesso permesso (Contents: read sul solo ${token.repo}), ` +
    `riscrivi il secret ${token.secret} in ${token.usedBy.join(', ')}, ` +
    `poi aggiorna la data nel commento del passo di checkout in .github/workflows/ci.yml di ${token.usedBy.join(', ')}.`
  )
}

/**
 * Il giudizio su un token, dalla risposta dell'API: `{ ok, message }`.
 * È l'unico punto in cui si decide verde o rosso.
 */
export function judge({ token, status, expiration, now }) {
  const name = token.secret
  if (status !== 200) {
    return {
      ok: false,
      message:
        `${name}: GET /repos/${token.repo} ha risposto ${status}. Il token è probabilmente scaduto o revocato, ` +
        `o non ha più accesso a ${token.repo}: non è il repo a mancare. ${renewal(token)}`,
    }
  }
  const expiry = parseExpiration(expiration)
  if (!expiry) {
    const seen = expiration == null ? 'manca' : `ha una forma che non si legge: «${expiration}»`
    return {
      ok: false,
      message:
        `${name}: l'intestazione ${EXPIRATION_HEADER} ${seen}. ` +
        'Senza la data il controllo non vede la scadenza, quindi non può dire verde: va guardata la scadenza nella pagina dei token fine-grained e, se la forma è cambiata, aggiornato scripts/token-expiry.mjs.',
    }
  }
  const remaining = expiry.getTime() - now.getTime()
  if (remaining <= 0) {
    return { ok: false, message: `${name}: è già scaduto, il ${shown(expiry)}. ${renewal(token)}` }
  }
  const days = Math.floor(remaining / DAY_MS)
  if (days < MARGIN_DAYS) {
    return {
      ok: false,
      message: `${name}: scade il ${shown(expiry)}, fra ${days} giorni (il margine è ${MARGIN_DAYS}). ${renewal(token)}`,
    }
  }
  return { ok: true, message: `${name}: scade il ${shown(expiry)}, fra ${days} giorni.` }
}

/** Controlla ogni token, uno dopo l'altro, e restituisce un giudizio per ciascuno. */
export async function checkAll({ tokens, env, fetch, now }) {
  const results = []
  for (const token of tokens) {
    const value = env[token.secret]
    if (!value) {
      results.push({ ok: false, message: `${token.secret}: il secret non arriva al job. Va passato nell'env del passo.` })
      continue
    }
    let response
    try {
      response = await fetch(`https://api.github.com/repos/${token.repo}`, {
        headers: {
          Authorization: `Bearer ${value}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'token-expiry-check',
        },
      })
    } catch (error) {
      results.push({ ok: false, message: `${token.secret}: la richiesta a GET /repos/${token.repo} non è arrivata (${error.message}).` })
      continue
    }
    results.push(judge({ token, status: response.status, expiration: response.headers.get(EXPIRATION_HEADER), now }))
  }
  return results
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const results = await checkAll({ tokens: TOKENS, env: process.env, fetch, now: new Date() })
  for (const { ok, message } of results) {
    // `::error::` mette il messaggio anche nel riepilogo della corsa, dove lo si vede senza aprire il log.
    console.log(ok ? `✓ ${message}` : `::error::${message}`)
  }
  process.exit(results.every(({ ok }) => ok) ? 0 : 1)
}
