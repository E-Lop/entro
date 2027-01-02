/**
 * Quali campi scrive una ricerca (entro-mobile#406, entro#327). Stessa batteria
 * sui due client: la funzione è gemella.
 */
import { describe, expect, it } from 'vitest'
import { hasProductData, productFill, type FillValues } from '@/lib/productFill'

const EMPTY: FillValues = {
  name: '',
  category_id: '',
  storage_location: null,
  quantity: null,
  quantity_unit: null,
  notes: null,
}

const MILK = {
  name: 'Latte intero',
  category_id: 'dairy',
  quantity: 1,
  quantity_unit: 'l' as const,
  notes: 'Marca: Granarolo',
}

const NOODLES = { name: 'Spaghetti', category_id: 'pantry', quantity: 500, quantity_unit: 'g' as const }

const run = (over: Partial<Parameters<typeof productFill>[0]> = {}) =>
  productFill({
    current: EMPTY,
    previous: {},
    initialStorage: null,
    storageTouched: false,
    product: MILK,
    suggestedStorage: 'fridge',
    ...over,
  })

/** Il form dopo una prima ricerca del latte. */
const afterMilk = { ...EMPTY, ...MILK, storage_location: 'fridge' as const }

describe('la prima ricerca', () => {
  it('riempie il form vuoto, luogo compreso', () => {
    expect(run()).toEqual({ changes: { ...MILK, storage_location: 'fridge' }, written: MILK })
  })

  it.each([
    ['nome', { name: 'Il mio latte' }, ['name']],
    ['note', { notes: 'aperto' }, ['notes']],
    ['categoria', { category_id: 'other' }, ['category_id', 'storage_location']],
    ['quantità', { quantity: 3, quantity_unit: 'pz' as const }, ['quantity', 'quantity_unit']],
    ['quantità senza unità', { quantity: 3 }, ['quantity', 'quantity_unit']],
  ])('non tocca ciò che l’utente ha scritto: %s', (_, typed, untouched) => {
    const { changes, written } = run({ current: { ...EMPTY, ...typed } })
    for (const field of untouched) {
      expect(changes).not.toHaveProperty(field)
      expect(written).not.toHaveProperty(field)
    }
    expect(Object.keys(changes).length).toBeGreaterThan(0)
  })

  it('soli spazi contano come vuoto', () => {
    expect(run({ current: { ...EMPTY, name: '  ', notes: '\n' } }).changes).toMatchObject({
      name: MILK.name,
      notes: MILK.notes,
    })
  })

  it('un’unità senza quantità conta come vuota: si scrivono tutte e due', () => {
    expect(run({ current: { ...EMPTY, quantity_unit: 'pz' } }).changes).toMatchObject({
      quantity: 1,
      quantity_unit: 'l',
    })
  })

  it('senza quantità non scrive né numero né unità', () => {
    const { changes } = run({ product: { name: 'Uova' } })
    expect(changes).toEqual({ name: 'Uova' })
  })

  it('il luogo toccato dall’utente resta', () => {
    const current = { ...EMPTY, storage_location: 'freezer' as const }
    expect(run({ current, storageTouched: true }).changes).not.toHaveProperty('storage_location')
  })

  it('senza prodotto non cambia niente', () => {
    expect(run({ product: null })).toEqual({ changes: {}, written: {} })
  })
})

describe('la seconda ricerca', () => {
  it('sostituisce ciò che ha scritto la prima, e svuota ciò che il secondo non ha', () => {
    const result = run({
      current: afterMilk,
      previous: MILK,
      product: NOODLES,
      suggestedStorage: 'pantry',
    })
    expect(result.changes).toEqual({ ...NOODLES, notes: null, storage_location: 'pantry' })
    expect(result.written).toEqual(NOODLES)
  })

  it('un valore cambiato dall’utente resta', () => {
    const { changes } = run({
      current: { ...afterMilk, name: 'Latte di Anna' },
      previous: MILK,
      product: NOODLES,
      suggestedStorage: 'pantry',
    })
    expect(changes).not.toHaveProperty('name')
    expect(changes).toMatchObject({ category_id: 'pantry' })
  })

  it('cambiare solo l’unità vuol dire aver deciso anche del numero', () => {
    const { changes } = run({
      current: { ...afterMilk, quantity_unit: 'confezioni' },
      previous: MILK,
      product: NOODLES,
    })
    expect(changes).not.toHaveProperty('quantity')
    expect(changes).not.toHaveProperty('quantity_unit')
  })

  it.each([
    ['nell’app il luogo torna vuoto', null],
    ['nella PWA torna «Frigo»', 'fridge' as const],
  ])('senza prodotto si svuota tutto: %s', (_, initialStorage) => {
    const current = { ...afterMilk, storage_location: 'pantry' as const }
    const { changes, written } = run({ current, previous: MILK, product: null, initialStorage })
    expect(changes).toEqual({ ...EMPTY, storage_location: initialStorage })
    expect(written).toEqual({})
  })

  it('se l’utente ha svuotato il numero, l’unità della prima non resta da sola', () => {
    const current = { ...afterMilk, quantity: null }
    expect(run({ current, previous: MILK, product: null }).changes.quantity_unit).toBeNull()
    expect(run({ current, previous: MILK, product: { name: 'Uova' } }).changes.quantity_unit).toBeNull()
    expect(run({ current, previous: MILK, product: NOODLES }).changes).toMatchObject({
      quantity: 500,
      quantity_unit: 'g',
    })
    // Un'altra unità l'ha scelta l'utente.
    const chosen = { ...current, quantity_unit: 'kg' as const }
    expect(run({ current: chosen, previous: MILK, product: null }).changes).not.toHaveProperty('quantity_unit')
  })

  it('senza prodotto il luogo toccato resta', () => {
    const { changes } = run({
      current: { ...afterMilk, storage_location: 'freezer' },
      previous: MILK,
      product: null,
      storageTouched: true,
    })
    expect(changes).toMatchObject({ category_id: '' })
    expect(changes).not.toHaveProperty('storage_location')
  })

  it('se l’utente ha cambiato categoria, categoria e luogo restano', () => {
    const { changes } = run({
      current: { ...afterMilk, category_id: 'other', storage_location: 'pantry' },
      previous: MILK,
      product: null,
    })
    expect(changes).not.toHaveProperty('category_id')
    expect(changes).not.toHaveProperty('storage_location')
  })

  it('«Riprova» dopo una ricerca fallita riempie di nuovo', () => {
    const emptied = run({ current: afterMilk, previous: MILK, product: null })
    const again = run({
      current: { ...afterMilk, ...emptied.changes },
      previous: emptied.written,
    })
    expect(again.changes).toEqual({ ...MILK, storage_location: 'fridge' })
  })
})

describe('l’attribuzione', () => {
  it('serve finché resta un dato del prodotto', () => {
    expect(hasProductData(afterMilk, MILK)).toBe(true)
    expect(hasProductData({ ...EMPTY, notes: MILK.notes }, MILK)).toBe(true)
  })

  it('non serve se la ricerca non ha scritto niente', () => {
    expect(hasProductData(afterMilk, {})).toBe(false)
  })

  // Open Food Facts la chiede anche per ciò che deriva dai suoi dati, e non dice
  // quanto un dato debba cambiare per non esserlo più: non si prova a misurarlo.
  it.each([
    ['com’era', 'Piselli finissimi 400 g', true],
    ['allungato', 'Piselli finissimi 400 g surgelati', true],
    ['accorciato', 'Piselli', true],
    ['riscritto da zero', 'Mio', true],
    ['svuotato', '', false],
    ['con solo spazi', '   ', false],
  ])('con il testo trovato %s', (_how, text, needed) => {
    const found = 'Piselli finissimi 400 g'
    expect(hasProductData({ ...EMPTY, name: text }, { name: found })).toBe(needed)
    expect(hasProductData({ ...EMPTY, notes: text }, { notes: found })).toBe(needed)
  })

  it('non serve per un nome o delle note che la ricerca non ha riempito', () => {
    const own = { ...EMPTY, name: 'Mio', notes: 'Mie' }
    expect(hasProductData(own, { category_id: 'dairy' })).toBe(false)
    expect(hasProductData({ ...own, notes: null }, { notes: 'Marca: Granarolo' })).toBe(false)
  })

  it.each([
    ['la quantità', { quantity: 2 }],
    ['l’unità', { quantity_unit: 'ml' as const }],
    ['la categoria', { category_id: 'pantry' }],
  ])('%s scelta dall’utente non è più un dato del prodotto', (_field, choice) => {
    const { quantity, quantity_unit, category_id } = MILK
    const written = 'category_id' in choice ? { category_id } : { quantity, quantity_unit }
    expect(hasProductData({ ...EMPTY, ...written }, written)).toBe(true)
    expect(hasProductData({ ...EMPTY, ...written, ...choice }, written)).toBe(false)
  })
})
