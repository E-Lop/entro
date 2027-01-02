// @vitest-environment jsdom
/**
 * Cosa scrive nel form una scansione (#327). Quali campi, lo decide
 * `productFill` e lo prova `productFill.test.ts`: qui si prova che il form le
 * passi i valori giusti al momento giusto, e che mostri ciò che deve.
 *
 * La mappatura è quella vera; di finto ci sono la rete e la fotocamera.
 */
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProductLookupError } from '@/lib/openfoodfacts'
import type { OpenFoodFactsProduct } from '@/types/openfoodfacts.types'
import { FoodForm } from '../FoodForm'

let emitScan: ((barcode: string) => void) | null = null
const { mockFetchProduct } = vi.hoisted(() => ({ mockFetchProduct: vi.fn() }))

vi.mock('@/lib/openfoodfacts', async (importActual) => ({
  ...(await importActual<typeof import('@/lib/openfoodfacts')>()),
  fetchProductByBarcode: mockFetchProduct,
}))
vi.mock('@/hooks/useSignedUrl', () => ({
  useSignedUrl: () => ({ signedUrl: null, isLoading: false, error: null }),
}))
vi.mock('@/hooks/useFoods', () => ({
  useCategories: () => ({
    data: [
      { id: 'cat-dairy', name: 'dairy', name_it: 'Latticini', default_storage: 'fridge' },
      { id: 'cat-frozen', name: 'frozen', name_it: 'Surgelati', default_storage: 'freezer' },
      { id: 'cat-snacks', name: 'snacks', name_it: 'Snack', default_storage: 'pantry' },
    ],
    isLoading: false,
  }),
}))
vi.mock('@/lib/supabase', () => ({ supabase: {} }))
vi.mock('../../barcode/BarcodeScanner', () => ({
  BarcodeScanner: ({ onScanSuccess, onOpenChange }: {
    onScanSuccess: (barcode: string) => void
    onOpenChange: (open: boolean) => void
  }) => {
    emitScan = (code) => {
      onScanSuccess(code)
      onOpenChange(false)
    }
    return null
  },
}))

const PEAS: Partial<OpenFoodFactsProduct> = {
  product_name: 'Piselli',
  brands: 'Orto',
  categories_tags: ['en:frozen-foods'],
  product_quantity: 450,
  product_quantity_unit: 'g',
}
const BISCUITS: Partial<OpenFoodFactsProduct> = {
  product_name: 'Biscotti',
  categories_tags: ['en:snacks'],
}

const found = (product: Partial<OpenFoodFactsProduct>) => ({ data: product, error: null })
const missing = (reason: 'not-found' | 'failed') => ({
  data: null,
  error: new ProductLookupError(reason, `esito ${reason}`),
})

/** Una ricerca che risponde quando lo dice il test. */
function pendingLookup() {
  let answer!: (result: unknown) => void
  mockFetchProduct.mockReturnValueOnce(new Promise((resolve) => { answer = resolve }))
  return (result: unknown) => act(async () => answer(result))
}

const field = {
  name: () => screen.getByLabelText(/Nome \*/),
  category: () => screen.getByLabelText(/Categoria \*/),
  storage: () => screen.getByLabelText(/Posizione \*/),
  date: () => screen.getByLabelText(/Data di scadenza \*/),
  quantity: () => screen.getByLabelText('Quantità'),
  unit: () => screen.getByLabelText('Unità'),
  notes: () => screen.getByLabelText('Note'),
}
const details = () => screen.getByRole('button', { name: /Dettagli aggiuntivi/ })
const attribution = () => screen.queryByRole('link', { name: 'Open Food Facts' })

describe('FoodForm — cosa scrive una scansione', () => {
  const onSubmit = vi.fn()
  const onDirtyChange = vi.fn()

  beforeEach(() => {
    vi.resetAllMocks()
    emitScan = null
  })
  afterEach(cleanup)

  function setup() {
    const user = userEvent.setup()
    const view = render(<FoodForm mode="create" onSubmit={onSubmit} onDirtyChange={onDirtyChange} />)
    const scan = async (code: string) => {
      emitScan = null
      await user.click(screen.getByRole('button', { name: 'Scansiona Barcode' }))
      await waitFor(() => expect(emitScan).not.toBeNull())
      await act(async () => emitScan!(code))
    }
    const save = () => act(async () => { fireEvent.submit(view.container.querySelector('form')!) })
    return { user, scan, save }
  }

  it('riempie i campi vuoti, e mai la data', async () => {
    mockFetchProduct.mockResolvedValue(found(PEAS))
    const { scan } = setup()
    await scan('1')

    expect(field.name()).toHaveValue('Orto Piselli')
    expect(field.category()).toHaveValue('cat-frozen')
    expect(field.storage()).toHaveValue('freezer')
    expect(field.quantity()).toHaveValue(450)
    expect(field.unit()).toHaveValue('g')
    expect(field.notes()).toHaveValue('Marca: Orto')
    expect(field.date()).toHaveValue('')
  })

  it('i valori già scritti restano', async () => {
    mockFetchProduct.mockResolvedValue(found(PEAS))
    const { user, scan } = setup()
    await user.type(field.name(), 'I miei piselli')
    await user.selectOptions(field.category(), 'cat-dairy')
    await user.type(field.quantity(), '2')
    fireEvent.change(field.notes(), { target: { value: 'aperti' } })
    await scan('1')

    expect(field.name()).toHaveValue('I miei piselli')
    expect(field.category()).toHaveValue('cat-dairy')
    expect(field.storage()).toHaveValue('fridge')
    expect(field.quantity()).toHaveValue(2)
    expect(field.unit()).toHaveValue('')
    expect(field.notes()).toHaveValue('aperti')
    expect(screen.getByText('Prodotto trovato. Nessun campo da compilare.')).toBeInTheDocument()
    expect(attribution()).toBeNull()
  })

  it('durante la ricerca il nome si scrive, e ciò che si scrive resta', async () => {
    const answer = pendingLookup()
    const { user, scan } = setup()
    await scan('1')

    expect(screen.getByRole('button', { name: /Caricamento dati prodotto/ })).toBeDisabled()
    expect(field.name()).toBeEnabled()
    await user.type(field.name(), 'Scritto ora')
    await answer(found(PEAS))

    expect(field.name()).toHaveValue('Scritto ora')
    expect(field.quantity()).toHaveValue(450)
  })

  it('una seconda scansione sostituisce solo ciò che ha scritto la prima', async () => {
    mockFetchProduct.mockResolvedValueOnce(found(PEAS)).mockResolvedValueOnce(found(BISCUITS))
    const { user, scan } = setup()
    await scan('1')
    await user.clear(field.name())
    await user.type(field.name(), 'Nome mio')
    await scan('2')

    expect(field.name()).toHaveValue('Nome mio')
    expect(field.category()).toHaveValue('cat-snacks')
    expect(field.storage()).toHaveValue('pantry')
    // Il secondo prodotto non ha quantità né marca: restano vuote, non quelle del primo.
    expect(field.quantity()).toHaveValue(null)
    expect(field.unit()).toHaveValue('')
    expect(field.notes()).toHaveValue('')
  })

  it('se il numero è stato cancellato, l’unità della prima scansione non resta da sola', async () => {
    mockFetchProduct.mockResolvedValueOnce(found(PEAS)).mockResolvedValueOnce(found(BISCUITS))
    const { user, scan } = setup()
    await scan('1')
    await user.clear(field.quantity())
    expect(field.unit()).toHaveValue('g')
    await scan('2')

    expect(field.quantity()).toHaveValue(null)
    expect(field.unit()).toHaveValue('')
  })

  it.each(['not-found', 'failed'] as const)(
    'seconda scansione, %s: si svuotano i valori non cambiati, gli altri restano',
    async (reason) => {
      mockFetchProduct.mockResolvedValueOnce(found(PEAS)).mockResolvedValueOnce(missing(reason))
      const { user, scan, save } = setup()
      await scan('1')
      await user.selectOptions(field.unit(), 'confezioni')
      await scan('2')

      expect(screen.getByRole('alert')).toHaveTextContent(`esito ${reason}`)
      expect(field.name()).toHaveValue('')
      expect(field.category()).toHaveValue('')
      expect(field.storage()).toHaveValue('fridge')
      expect(field.notes()).toHaveValue('')
      expect(field.quantity()).toHaveValue(450)
      expect(field.unit()).toHaveValue('confezioni')
      // Un campo svuotato dalla ricerca non è un errore dell'utente.
      expect(field.name()).toHaveAttribute('aria-invalid', 'false')

      await user.type(field.name(), 'Altro')
      await user.selectOptions(field.category(), 'cat-dairy')
      fireEvent.change(field.date(), { target: { value: '2027-01-04' } })
      await save()
      expect(onSubmit.mock.calls[0][1]).toBe('2')
    }
  )

  it('i dati della prima spariscono quando la seconda ricerca parte, non alla risposta', async () => {
    mockFetchProduct.mockResolvedValueOnce(found(PEAS))
    const { scan } = setup()
    await scan('1')
    const answer = pendingLookup()
    await scan('2')

    expect(field.name()).toHaveValue('')
    expect(attribution()).toBeNull()
    await answer(found(BISCUITS))
    expect(field.name()).toHaveValue('Biscotti')
  })

  it('il luogo toccato resta anche quando la categoria si svuota', async () => {
    mockFetchProduct.mockResolvedValueOnce(found(PEAS)).mockResolvedValueOnce(missing('not-found'))
    const { user, scan } = setup()
    await user.selectOptions(field.storage(), 'pantry')
    await scan('1')
    expect(field.storage()).toHaveValue('pantry')
    await scan('2')

    expect(field.category()).toHaveValue('')
    expect(field.storage()).toHaveValue('pantry')
  })

  it('i campi riempiti contano come modifiche non salvate', async () => {
    mockFetchProduct.mockResolvedValue(found(PEAS))
    const { scan } = setup()
    await scan('1')

    expect(onDirtyChange).toHaveBeenLastCalledWith(true)
  })

  it('un codice senza prodotto non è una modifica, nemmeno dopo una scansione riuscita', async () => {
    mockFetchProduct.mockResolvedValueOnce(missing('not-found'))
    const { scan } = setup()
    await scan('1')
    expect(onDirtyChange).not.toHaveBeenCalledWith(true)

    mockFetchProduct.mockResolvedValueOnce(found(PEAS)).mockResolvedValueOnce(missing('not-found'))
    await scan('2')
    await scan('3')
    expect(onDirtyChange).toHaveBeenLastCalledWith(false)
  })

  it('un nome di 101 caratteri si scrive e mostra subito l’errore, uno di 100 no', async () => {
    mockFetchProduct
      .mockResolvedValueOnce(found({ product_name: 'x'.repeat(100) }))
      .mockResolvedValueOnce(found({ product_name: 'x'.repeat(101) }))
    const { scan } = setup()
    await scan('1')
    expect(field.name()).toHaveAttribute('aria-invalid', 'false')
    await scan('2')

    expect(field.name()).toHaveValue('x'.repeat(101))
    await waitFor(() => expect(field.name()).toHaveAttribute('aria-invalid', 'true'))
  })

  it('note oltre il limite scritte dalla ricerca: la sezione si apre subito, con l’errore', async () => {
    mockFetchProduct.mockResolvedValue(found({ product_name: 'Cosa', categories: 'm'.repeat(501) }))
    const { scan } = setup()
    await scan('1')

    await waitFor(() => expect(details()).toHaveAttribute('aria-expanded', 'true'))
    expect(screen.getByText('Le note non possono superare 500 caratteri')).toBeInTheDocument()
    expect(field.name()).toHaveAttribute('aria-invalid', 'false')
  })

  it('nome e note oltre il limite: restano aperti i dati, con l’errore del nome', async () => {
    mockFetchProduct.mockResolvedValue(found({ ...PEAS, brands: 'm'.repeat(501) }))
    const { scan } = setup()
    await scan('1')
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)) })

    expect(field.name()).toHaveAttribute('aria-invalid', 'true')
    expect(field.notes()).toHaveAttribute('aria-invalid', 'true')
    expect(details()).toHaveAttribute('aria-expanded', 'false')
  })

  it('note oltre il limite e nome troppo lungo scritto dall’utente: restano aperti i dati', async () => {
    mockFetchProduct.mockResolvedValue(found({ product_name: 'Cosa', categories: 'm'.repeat(501) }))
    const { scan } = setup()
    fireEvent.change(field.name(), { target: { value: 'n'.repeat(101) } })
    await scan('1')

    await waitFor(() => expect(field.name()).toHaveAttribute('aria-invalid', 'true'))
    expect(field.name()).toHaveValue('n'.repeat(101))
    expect(field.notes()).toHaveAttribute('aria-invalid', 'true')
    expect(details()).toHaveAttribute('aria-expanded', 'false')
  })

  it('nome oltre il limite con «Dettagli aggiuntivi» già aperta: si riaprono i dati, con l’errore', async () => {
    const answer = pendingLookup()
    const { user, scan } = setup()
    await scan('1')
    await user.click(details())
    expect(details()).toHaveAttribute('aria-expanded', 'true')
    await answer(found({ product_name: 'n'.repeat(101) }))

    await waitFor(() => expect(details()).toHaveAttribute('aria-expanded', 'false'))
    expect(screen.getByRole('button', { name: /Dati alimento/ })).toHaveAttribute('aria-expanded', 'true')
    expect(field.name()).toHaveAttribute('aria-invalid', 'true')
  })

  it('note oltre il limite e nome troppo lungo dell’utente, con «Dettagli aggiuntivi» già aperta: si riaprono i dati', async () => {
    const answer = pendingLookup()
    const { user, scan } = setup()
    fireEvent.change(field.name(), { target: { value: 'n'.repeat(101) } })
    await scan('1')
    await user.click(details())
    expect(details()).toHaveAttribute('aria-expanded', 'true')
    await answer(found({ product_name: 'Cosa', categories: 'm'.repeat(501) }))

    await waitFor(() => expect(details()).toHaveAttribute('aria-expanded', 'false'))
    expect(screen.getByRole('button', { name: /Dati alimento/ })).toHaveAttribute('aria-expanded', 'true')
    expect(field.name()).toHaveValue('n'.repeat(101))
    expect(field.name()).toHaveAttribute('aria-invalid', 'true')
    expect(field.notes()).toHaveAttribute('aria-invalid', 'true')
  })

  it('nome valido con «Dettagli aggiuntivi» già aperta: resta aperta', async () => {
    const answer = pendingLookup()
    const { user, scan } = setup()
    await scan('1')
    await user.click(details())
    await answer(found(PEAS))
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)) })

    expect(field.name()).toHaveValue('Orto Piselli')
    expect(details()).toHaveAttribute('aria-expanded', 'true')
  })

  it('note valide scritte dalla ricerca: la sezione resta chiusa', async () => {
    mockFetchProduct.mockResolvedValue(found(PEAS))
    const { scan } = setup()
    await scan('1')
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)) })

    expect(field.notes()).not.toHaveValue('')
    expect(details()).toHaveAttribute('aria-expanded', 'false')
  })

  it('note già troppo lunghe che la ricerca non scrive: la sezione resta chiusa', async () => {
    mockFetchProduct.mockResolvedValue(found({ product_name: 'Cosa', categories: 'm'.repeat(501) }))
    const { scan } = setup()
    fireEvent.change(field.notes(), { target: { value: 'n'.repeat(501) } })
    await scan('1')
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)) })

    expect(field.notes()).toHaveValue('n'.repeat(501))
    expect(field.name()).toHaveValue('Cosa')
    expect(details()).toHaveAttribute('aria-expanded', 'false')
  })

  it('note oltre il limite: il salvataggio si ferma e apre la sezione che le contiene', async () => {
    mockFetchProduct.mockResolvedValue(found({ ...PEAS, brands: 'm'.repeat(500), product_name: 'm'.repeat(50) }))
    const { user, scan, save } = setup()
    await scan('1')
    await user.clear(field.name())
    await user.type(field.name(), 'Piselli')
    fireEvent.change(field.date(), { target: { value: '2027-01-04' } })
    // La scansione l'ha già aperta: si richiude, o il salvataggio non proverebbe niente.
    await user.click(screen.getByRole('button', { name: /Dati alimento/ }))
    expect(details()).toHaveAttribute('aria-expanded', 'false')
    await save()

    expect(onSubmit).not.toHaveBeenCalled()
    expect(details()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Le note non possono superare 500 caratteri')).toBeInTheDocument()
  })

  it('l’unità compilata resta quando si cambia il numero', async () => {
    mockFetchProduct.mockResolvedValue(found(PEAS))
    const { user, scan } = setup()
    await scan('1')
    await user.clear(field.quantity())
    expect(field.unit()).toHaveValue('g')
    await user.type(field.quantity(), '300')

    expect(field.quantity()).toHaveValue(300)
    expect(field.unit()).toHaveValue('g')
  })

  it('l’attribuzione c’è finché resta un dato del prodotto', async () => {
    mockFetchProduct.mockResolvedValue(found({ product_name: 'Piselli' }))
    const { user, scan } = setup()
    expect(attribution()).toBeNull()
    await scan('1')

    expect(attribution()!.closest('[role=status]')).toHaveTextContent('Dati da Open Food Facts. Controllali prima di salvare.')
    expect(attribution()).toHaveAttribute('href', 'https://world.openfoodfacts.org')
    await user.type(field.name(), ' surgelati')
    expect(attribution()).not.toBeNull()
    await user.clear(field.name())
    expect(attribution()).toBeNull()
  })

  it('l’attribuzione è visibile con tutte e due le sezioni, in una regione montata da prima', async () => {
    mockFetchProduct.mockResolvedValue(found(PEAS))
    const { user, scan } = setup()
    const regions = screen.getAllByRole('status')
    await scan('1')

    expect(regions).toContain(attribution()!.closest('[role=status]'))
    expect(screen.getByTestId('section-main')).not.toContainElement(attribution())
    for (const section of [/Dettagli aggiuntivi/, /Dati alimento/]) {
      await user.click(screen.getByRole('button', { name: section }))
      expect(attribution()!.closest('[inert]')).toBeNull()
    }
  })

  it('«Nessun campo da compilare» sta in «Dati alimento», in una regione montata da prima', async () => {
    mockFetchProduct.mockResolvedValue(found({ product_name: 'Cosa' }))
    const { user, scan } = setup()
    const regions = screen.getAllByRole('status')
    await user.type(field.name(), 'Mio')
    await scan('1')

    const message = screen.getByText('Prodotto trovato. Nessun campo da compilare.')
    expect(regions).toContain(message.closest('[role=status]'))
    expect(screen.getByTestId('section-main')).toContainElement(message)
  })

  it.each([
    ['campi riempiti', found(PEAS), '', 'Dati da Open Food Facts. Controllali prima di salvare.'],
    ['niente da riempire', found({ product_name: 'Cosa' }), 'Mio', 'Prodotto trovato. Nessun campo da compilare.'],
    ['prodotto assente', missing('not-found'), '', 'esito not-found'],
    ['ricerca fallita', missing('failed'), '', 'esito failed'],
  ])('ogni esito si annuncia una volta sola: %s', async (_, result, name, announced) => {
    mockFetchProduct.mockResolvedValue(result)
    const { scan } = setup()
    const spoken = () =>
      [...screen.getAllByRole('status'), ...screen.queryAllByRole('alert')]
        .map((region) => region.textContent)
        .filter(Boolean)
    if (name) fireEvent.change(field.name(), { target: { value: name } })
    expect(spoken()).toEqual([])
    await scan('1')

    expect(spoken()).toEqual([announced])
  })

  it('un errore imprevisto non lascia il form in attesa', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockFetchProduct.mockRejectedValue(new Error('boom'))
    const { scan } = setup()
    await scan('1')

    expect(screen.getByRole('alert')).toHaveTextContent('Errore durante il caricamento dei dati del prodotto')
    expect(screen.getByRole('button', { name: 'Scansiona Barcode' })).toBeEnabled()
  })
})
