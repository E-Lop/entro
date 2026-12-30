/**
 * #146 — la scansione propone la categoria giusta per tutte le voci della mappatura.
 *
 * La mappatura confrontava `name_it` con nomi italiani scritti a mano, e quattro
 * non esistevano nel database («Carni», «Verdure», «Cereali e derivati»,
 * «Dolci»): per carne, verdura, pane e pasta e snack la categoria restava vuota.
 * Ora si aggancia a `categories.name`, l'identificativo stabile del bundle
 * (`entro-family/core/categories.md`), che non cambia se cambia il nome a schermo.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProductByBarcode, mapProductToFormData } from '@/lib/openfoodfacts'

// Le categorie come le consegna il database: `name` stabile, `name_it` a schermo.
const categories = [
  { id: 'c-dairy', name: 'dairy', name_it: 'Latticini' },
  { id: 'c-meat', name: 'meat', name_it: 'Carne' },
  { id: 'c-fish', name: 'fish', name_it: 'Pesce' },
  { id: 'c-fruits', name: 'fruits', name_it: 'Frutta' },
  { id: 'c-vegetables', name: 'vegetables', name_it: 'Verdura' },
  { id: 'c-bakery', name: 'bakery', name_it: 'Pane e Pasta' },
  { id: 'c-beverages', name: 'beverages', name_it: 'Bevande' },
  { id: 'c-frozen', name: 'frozen', name_it: 'Surgelati' },
  { id: 'c-condiments', name: 'condiments', name_it: 'Condimenti' },
  { id: 'c-snacks', name: 'snacks', name_it: 'Snack' },
  { id: 'c-other', name: 'other', name_it: 'Altro' },
]

const product = (tag: string) => ({ code: '0', product_name: 'Prodotto', categories_tags: [`en:${tag}`] })

describe('mapProductToFormData — la categoria', () => {
  it.each([
    ['dairies', 'c-dairy'],
    ['meats', 'c-meat'],
    ['fish', 'c-fish'],
    ['fruits', 'c-fruits'],
    ['vegetables', 'c-vegetables'],
    ['breads', 'c-bakery'],
    ['beverages', 'c-beverages'],
    ['sweets', 'c-snacks'],
    ['condiments', 'c-condiments'],
    ['frozen', 'c-frozen'],
  ])('un prodotto «%s» diventa la categoria %s', (tag, expectedId) => {
    expect(mapProductToFormData(product(tag), categories).category_id).toBe(expectedId)
  })

  it('un prodotto senza tag riconosciuti diventa «Altro»', () => {
    expect(mapProductToFormData(product('unknown-thing'), categories).category_id).toBe('c-other')
  })

  it('aggancia per identificativo: una categoria rinominata a schermo resta agganciata', () => {
    const renamed = categories.map((c) => (c.name === 'meat' ? { ...c, name_it: 'Carni e salumi' } : c))

    expect(mapProductToFormData(product('meats'), renamed).category_id).toBe('c-meat')
  })
})

describe('mapProductToFormData — la posizione', () => {
  it('non propone una posizione: la decide la categoria, come quando la si sceglie a mano', () => {
    expect(mapProductToFormData(product('beverages'), categories)).not.toHaveProperty('storage_location')
  })
})

/** #321 — la quantità dai campi strutturati, mai dal testo della confezione. */
describe('mapProductToFormData — la quantità', () => {
  const amount = (product_quantity: unknown, product_quantity_unit: unknown, quantity?: string) => {
    const mapped = mapProductToFormData(
      { ...product('dairies'), quantity, product_quantity, product_quantity_unit } as never,
      categories
    )
    return [mapped.quantity, mapped.quantity_unit]
  }

  it.each([
    ['33 cl', 330, 'ml', 330, 'ml'],
    ['33 cl', '330.0', 'ml', 330, 'ml'],
    ['250 ml', 250, 'ml', 250, 'ml'],
    ['1 l', 1000, 'ml', 1, 'l'],
    ['1,5 l', 1500, 'ml', 1.5, 'l'],
    ['6 x 330 ml', 1980, 'ml', 1.98, 'l'],
    ['500 g', 500, 'g', 500, 'g'],
    ['1 kg', 1000, 'g', 1, 'kg'],
    ['20 fl. oz (591 mL)', 591.47, 'ml', 591.47, 'ml'],
    ['999,996 g', 999.996, 'g', 1, 'kg'],
  ])('«%s» (%s %s) diventa %s %s', (text, raw, unit, quantity, quantityUnit) => {
    expect(amount(raw, unit, text)).toEqual([quantity, quantityUnit])
  })

  it.each([
    ['quantità assente', undefined, 'g'],
    ['unità assente', 500, undefined],
    ['unità sconosciuta', 6, 'oz'],
    ['zero', 0, 'g'],
    ['sotto la precisione della colonna', 0.001, 'g'],
    ['negativa', -5, 'g'],
    ['testo non numerico', 'circa 500', 'g'],
    ['testo vuoto', '', 'g'],
    ['null', null, 'g'],
  ])('%s: restano vuote tutte e due, anche se il testo ha un numero', (_, raw, unit) => {
    expect(amount(raw, unit, '500 g')).toEqual([undefined, undefined])
  })
})

/** #321 — «non esiste» e «non sono riuscito a chiederlo» sono due esiti. */
describe('fetchProductByBarcode', () => {
  afterEach(() => vi.unstubAllGlobals())

  const respond = (status: number, body: unknown) => {
    const fetchMock = vi.fn(async () =>
      new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
    )
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  it('interroga la v3 con le sole cifre, senza intestazioni', async () => {
    const fetchMock = respond(200, { status: 'success', product: { code: '8076800195057' } })

    const { data } = await fetchProductByBarcode('8076800-195057 ')

    expect(data?.code).toBe('8076800195057')
    expect(fetchMock).toHaveBeenCalledWith(
      'https://world.openfoodfacts.org/api/v3/product/8076800195057',
      {}
    )
  })

  it('un UPC-A di 12 cifre risponde con un avviso, ed è comunque trovato', async () => {
    respond(200, { status: 'success_with_warnings', product: { code: '0049000042566' } })

    expect((await fetchProductByBarcode('049000042566')).data?.code).toBe('0049000042566')
  })

  it('passa il segnale e le intestazioni a chi li chiede', async () => {
    const fetchMock = respond(200, { status: 'success', product: { code: '80177173' } })
    const { signal } = new AbortController()

    await fetchProductByBarcode('80177173', { signal, headers: { 'User-Agent': 'Entro/1' } })

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      signal,
      headers: { 'User-Agent': 'Entro/1' },
    })
  })

  it('404 con product_not_found: il prodotto non esiste', async () => {
    respond(404, { status: 'failure', result: { id: 'product_not_found' } })

    const { data, error } = await fetchProductByBarcode('8076800195058')

    expect(data).toBeNull()
    expect(error?.reason).toBe('not-found')
    expect(error?.message).toBe('Prodotto non trovato nel database Open Food Facts')
  })

  it.each([
    ['404 di altro genere', 404, { status: 'failure', result: { id: 'altro' } }],
    ['404 con una pagina HTML', 404, '<!DOCTYPE html>'],
    ['429', 429, {}],
    ['500', 500, { status: 'failure', result: { id: 'product_not_found' } }],
    ['corpo illeggibile', 200, '<!DOCTYPE html>'],
    ['risposta senza prodotto', 200, { status: 'success' }],
    ['product_not_found senza il 404', 200, { result: { id: 'product_not_found' } }],
  ])('%s: la ricerca è fallita', async (_, status, body) => {
    respond(status, body)

    const { data, error } = await fetchProductByBarcode('8076800195057')

    expect(data).toBeNull()
    expect(error?.reason).toBe('failed')
    expect(error?.message).toBe(
      'Ricerca del prodotto non riuscita. Controlla la connessione e riprova.'
    )
  })

  it.each([429, 503])('un %i porta con sé il codice HTTP', async (status) => {
    respond(status, {})

    expect((await fetchProductByBarcode('8076800195057')).error?.status).toBe(status)
  })

  it('rete assente: la ricerca è fallita, senza il messaggio del browser', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const { error } = await fetchProductByBarcode('8076800195057')

    expect(error?.reason).toBe('failed')
    expect(error?.message).not.toContain('fetch')
  })

  it('richiesta interrotta: la ricerca è fallita', async () => {
    const fetchMock = vi.fn((_: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')))
      })
    )
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()
    const lookup = fetchProductByBarcode('8076800195057', { signal: controller.signal })
    expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal)
    controller.abort()

    expect((await lookup).error?.reason).toBe('failed')
  })

  it.each([
    ['vuoto', ''],
    ['7 cifre', '1234567'],
    ['9 cifre', '123456789'],
    ['11 cifre', '12345678901'],
    ['14 cifre', '08076800195057'],
    ['lettere', 'LOTTO-2026'],
    ['un link', 'https://example.com/promo?id=1'],
    ['un percorso che risale', '../../cgi/search.pl?x=1'],
    ['cifre, un a capo e altro', '80177173\n/altro'],
  ])('%s: codice non valido, e nessuna richiesta (entro#330)', async (_, code) => {
    const fetchMock = respond(200, { status: 'success', product: { code } })

    const { data, error } = await fetchProductByBarcode(code)

    expect(data).toBeNull()
    expect(error?.reason).toBe('failed')
    expect(error?.message).toBe('Barcode non valido')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    ['8 cifre con uno spazio', '8017 7173', '80177173'],
    ['12 cifre', '049000042566', '049000042566'],
    ['13 cifre con i trattini', '8-076800-195057', '8076800195057'],
  ])('%s: si cerca (entro#330)', async (_, code, sent) => {
    const fetchMock = respond(200, { status: 'success', product: { code: sent } })

    expect((await fetchProductByBarcode(code)).data?.code).toBe(sent)
    expect(fetchMock).toHaveBeenCalledWith(`https://world.openfoodfacts.org/api/v3/product/${sent}`, {})
  })
})
