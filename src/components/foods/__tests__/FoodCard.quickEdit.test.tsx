// @vitest-environment jsdom
/**
 * Dall'editor rapido al form, con React Query vero (#338).
 *
 * `useUpdateFood` scrive in cache solo dopo aver atteso `cancelQueries`, quindi
 * l'alimento che la card ha in mano quando si tocca «Modifica completa» è
 * ancora quello di prima. Il form si apriva con la quantità vecchia, e
 * salvandolo la riportava nel database.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider, onlineManager, useQuery } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Food } from '@/lib/foods'

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }))
vi.mock('@/lib/haptics', () => ({ triggerHaptic: vi.fn() }))
vi.mock('@/lib/foods', () => ({ getFoods: vi.fn(), getCategories: vi.fn() }))
vi.mock('@/lib/mutationDefaults', () => ({
  mutationKeys: {
    createFood: ['createFood'],
    updateFood: ['updateFood'],
    deleteFood: ['deleteFood'],
    updateFoodStatus: ['updateFoodStatus'],
  },
}))
vi.mock('@/hooks/useIsMobile', () => ({ useIsMobile: () => true }))
vi.mock('@/hooks/useSignedUrl', () => ({
  useSignedUrl: () => ({ signedUrl: null, isLoading: false, error: null, loadFailed: false, onLoadError: vi.fn() }),
}))

import { foodsKeys } from '@/hooks/useFoods'
import { FoodCard } from '../FoodCard'

const LIST = foodsKeys.list()

/** L'ora del server, che avanza a ogni riga scritta: la mette un trigger in `updated_at`. */
let clock = 0
const stamp = () => `2027-01-01T10:00:${String(clock++).padStart(2, '0')}.123456+00:00`

const food = {
  id: 'food-1',
  name: 'Latte',
  quantity: 5,
  quantity_unit: 'confezioni',
  expiry_date: '2099-01-01',
  image_url: null,
  storage_location: 'fridge',
  category_id: 'dairy',
  notes: null,
  updated_at: stamp(),
} as Partial<Food> as Food

let queryClient: QueryClient
let writes: unknown[]
/** Come risponde il server a ogni scrittura: di norma subito, e bene. */
let respond: () => Promise<void>
const onEdit = vi.fn<(food: Food) => void>()

/** La card legge l'alimento dalla cache, come nella dashboard. */
function CardFromCache() {
  const { data } = useQuery<Food[]>({ queryKey: LIST, queryFn: () => new Promise<Food[]>(() => {}), staleTime: Infinity })
  return <FoodCard food={data![0]} onEdit={onEdit} />
}

const cachedQuantity = () => queryClient.getQueryData<Food[]>(LIST)![0].quantity

/** React Query avvisa i componenti in un `setTimeout`: la card si aggiorna dopo la cache. */
const cardShows = (quantity: number) => screen.findByText(`(${quantity} confezioni)`)

function swipeOpen() {
  const title = screen.getByRole('heading', { name: /Latte/ })
  fireEvent.touchStart(title, { touches: [{ clientX: 20, clientY: 20 }] })
  fireEvent.touchMove(title, { touches: [{ clientX: 220, clientY: 20 }] })
  fireEvent.touchEnd(title, { changedTouches: [{ clientX: 220, clientY: 20 }], touches: [] })
}

function openCard(shown: Food) {
  queryClient.setQueryData(LIST, [shown])
  render(
    <QueryClientProvider client={queryClient}>
      <CardFromCache />
    </QueryClientProvider>,
  )
  swipeOpen()
}

beforeEach(() => {
  onlineManager.setOnline(true)
  onEdit.mockClear()
  writes = []
  respond = async () => {}
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} })
  Element.prototype.scrollIntoView = () => {} // jsdom non ce l'ha
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 360, height: 200 } as DOMRect)
  queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  queryClient.setMutationDefaults(['updateFood'], {
    mutationFn: async (variables: { data: Partial<Food> }) => {
      writes.push(variables)
      const saved = { ...food, ...variables.data, updated_at: stamp() }
      await respond()
      return saved
    },
  })
  openCard(food)
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const increase = () => fireEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
const decrease = () => fireEvent.click(screen.getByRole('button', { name: 'Diminuisci quantità' }))
const openFullEdit = () => fireEvent.click(screen.getByRole('button', { name: 'Modifica completa' }))

describe('«Modifica completa» dall\'editor rapido', () => {
  it('dopo un numero scritto il form riceve quel numero, salvato una volta sola', async () => {
    fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantità' }), { target: { value: '12' } })
    openFullEdit()

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 12 }]])
    await waitFor(() => expect(writes).toEqual([{ id: 'food-1', data: { quantity: 12 } }]))
    expect(cachedQuantity()).toBe(12)
    expect(screen.queryByRole('button', { name: 'Modifica completa' })).toBeNull()
  })

  it('dopo «+» immediato il form riceve la quantità nuova, prima ancora della cache', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
    openFullEdit()

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 6 }]])
    expect(cachedQuantity()).toBe(5)
    await waitFor(() => expect(writes).toEqual([{ id: 'food-1', data: { quantity: 6 } }]))
  })

  // Un altro membro della lista, o un altro dispositivo: la cache si aggiorna
  // dal Realtime mentre l'editor è aperto. Consegnare il valore visto
  // all'apertura lo riscriverebbe sopra quello nuovo.
  const remoteChange = async (quantity: number, updated_at = stamp()) => {
    act(() => {
      queryClient.setQueryData(LIST, [{ ...food, quantity, updated_at }])
    })
    await cardShows(quantity)
  }
  /** La quantità con cui si apre il form. */
  const formQuantity = () => {
    openFullEdit()
    return onEdit.mock.calls.map(([updated]) => updated.quantity)
  }

  it('senza modifiche il form riceve la quantità cambiata altrove nel frattempo', async () => {
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8, updated_at: expect.any(String) }]])
    expect(writes).toEqual([])
  })

  it('senza modifiche anche l\'editor mostra la quantità cambiata altrove', async () => {
    await remoteChange(8)

    expect(screen.getByRole('button', { name: 'Quantità: 8 confezioni. Tocca per modificare' })).toBeTruthy()
  })

  it('dopo un «+» già salvato vince la quantità cambiata altrove più tardi', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
    await waitFor(() => expect(writes).toEqual([{ id: 'food-1', data: { quantity: 6 } }]), { timeout: 2000 })
    await cardShows(6)
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8, updated_at: expect.any(String) }]])
    expect(writes).toHaveLength(1)
  })

  it('dopo «+» e «−», che tornano al punto di partenza, vale la quantità cambiata altrove', async () => {
    increase()
    decrease()
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8, updated_at: expect.any(String) }]])
    expect(writes).toEqual([])
  })

  // «+» e «−» sono veloci: l'altro dispositivo può arrivare dopo o in mezzo.
  it.each(['dopo', 'in mezzo'])('«+» e «−» non riscrivono la quantità cambiata altrove %s', async (when) => {
    increase()
    if (when === 'in mezzo') await remoteChange(8)
    decrease()
    if (when === 'dopo') await remoteChange(8)
    await act(() => new Promise((resolve) => setTimeout(resolve, 700)))

    expect(screen.getByRole('button', { name: 'Quantità: 8 confezioni. Tocca per modificare' })).toBeTruthy()
    expect(writes).toEqual([])
  })

  // Confermato o no, il numero di partenza conta allo stesso modo.
  it.each(['confermato con Invio', 'non confermato'])('dopo «+» il numero di partenza scritto a mano, %s, non riscrive la quantità cambiata altrove', async (how) => {
    increase()
    await remoteChange(8)
    fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    const field = screen.getByRole('spinbutton', { name: 'Quantità' })
    fireEvent.change(field, { target: { value: '5' } })
    if (how === 'confermato con Invio') fireEvent.keyDown(field, { key: 'Enter' })
    cleanup()
    await act(async () => {})

    expect(writes).toEqual([])
  })

  it('dopo «+» e «−» una quantità cambiata altrove è la partenza nuova: scrivere quella vecchia la salva', async () => {
    increase()
    decrease()
    await remoteChange(8)
    fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantità' }), { target: { value: '5' } })
    cleanup()

    await waitFor(() => expect(writes).toEqual([{ id: 'food-1', data: { quantity: 5 } }]))
  })

  it('toccare il numero senza cambiarlo non lo riporta sopra quello cambiato altrove', async () => {
    fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    fireEvent.blur(screen.getByRole('spinbutton', { name: 'Quantità' }))
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8, updated_at: expect.any(String) }]])
    expect(writes).toEqual([])
  })

  // Con la rete lenta la rilettura che segue la prima scrittura riporta la cache
  // indietro mentre la seconda è ancora in viaggio.
  it('con una scrittura ancora in viaggio il form riceve quella, e non la cache', async () => {
    respond = () => new Promise(() => {})
    increase()
    await cardShows(6)
    increase()
    await cardShows(7)
    await remoteChange(6)
    openFullEdit()

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 7, updated_at: expect.any(String) }]])
  })

  // La cache ha già la riga nuova quando arriva l'esito, e la rilettura che lo
  // segue la trova uguale: nessun altro aggiornamento sbloccherebbe il form.
  it.each([
    ['dopo la scrittura partita da qui: vince quella', 'dopo', 8],
    ['prima, e la scrittura partita da qui la copre: vince questa', 'prima', 6],
  ])('una quantità cambiata altrove %s', async (_case, when, expected) => {
    const earlier = stamp()
    let finish = () => {}
    respond = () => new Promise((resolve) => { finish = resolve })
    increase()
    await waitFor(() => expect(writes).toHaveLength(1), { timeout: 2000 })
    await remoteChange(8, when === 'prima' ? earlier : stamp())
    await act(async () => finish())

    expect(formQuantity()).toEqual([expected])
    expect(writes).toHaveLength(1)
  })

  it('dopo il salvataggio una rilettura partita prima non riporta la quantità vecchia', async () => {
    increase()
    await waitFor(() => expect(writes).toHaveLength(1), { timeout: 2000 })
    await cardShows(6)
    await remoteChange(5, food.updated_at!)

    expect(formQuantity()).toEqual([6])
    expect(writes).toHaveLength(1)
  })

  it('se il salvataggio fallisce il form riceve la quantità che è rimasta', async () => {
    respond = () => Promise.reject(new Error('rete'))
    increase()
    await waitFor(() => expect(writes).toHaveLength(1), { timeout: 2000 })
    await cardShows(5)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[food]])
    expect(writes).toHaveLength(1)
  })

  it('senza modifiche il form riceve l\'alimento com\'è, e non si scrive niente', async () => {
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[food]])
    expect(writes).toEqual([])
  })
})

/**
 * Un salvataggio fallito riporta l'editor alla quantità rimasta nel database
 * (#342). Prima restava il numero non salvato, segnato come salvato: riscriverlo
 * non faceva partire niente, e senza avviso.
 */
describe('dopo un salvataggio fallito dall\'editor rapido', () => {
  const editorShows = (text: string) => screen.findByRole('button', { name: `Quantità: ${text}. Tocca per modificare` })
  const shown = () => screen.getByRole('button', { name: /Tocca per modificare/ }).getAttribute('aria-label')
  const field = () => screen.getByRole('spinbutton', { name: 'Quantità' })
  const openField = () => fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
  const typeDraft = (text: string) => {
    openField()
    fireEvent.change(field(), { target: { value: text } })
  }
  const confirm = () => fireEvent.keyDown(field(), { key: 'Enter' })
  const quantities = () => writes.map((write) => (write as { data: Partial<Food> }).data.quantity)
  const sent = (...expected: number[]) => waitFor(() => expect(quantities()).toEqual(expected), { timeout: 2000 })
  /** Oltre la pausa dopo cui l'editor salva da solo. */
  const waitForAutoSave = () => act(() => new Promise((resolve) => setTimeout(resolve, 700)))

  const succeed = async () => {}
  const fail = () => Promise.reject(new Error('rete'))
  /** La prossima scrittura resta in viaggio finché il test non decide com'è andata. */
  const holdNext = () => {
    let settle = { ok: () => {}, fail: () => {} }
    respond = () => new Promise<void>((resolve, reject) => {
      settle = { ok: resolve, fail: () => reject(new Error('rete')) }
    })
    return { ok: () => act(async () => settle.ok()), fail: () => act(async () => settle.fail()) }
  }

  it('l\'editor mostra la quantità rimasta, e lo stesso numero riscritto si salva', async () => {
    respond = fail
    typeDraft('12')
    confirm()
    await sent(12)
    await editorShows('5 confezioni')

    respond = succeed
    typeDraft('12')
    confirm()
    await sent(12, 12)
    await cardShows(12)
    await editorShows('12 confezioni')
  })

  it('chiudere la card senza toccare niente non ripete la scrittura', async () => {
    respond = fail
    increase()
    await sent(6)
    await editorShows('5 confezioni')
    cleanup()
    await act(async () => {})

    expect(quantities()).toEqual([6])
  })

  it('«Modifica completa» senza toccare niente non ripete la scrittura, e il form riceve la quantità rimasta', async () => {
    respond = fail
    increase()
    await sent(6)
    await editorShows('5 confezioni')
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[food]])
    expect(quantities()).toEqual([6])
  })

  // Il numero appena fallito, riscritto prima di sapere che è fallito, conta come gli altri.
  it.each(['13', '12'])('il testo in corso («%s») resta, e si salva', async (text) => {
    const first = holdNext()
    typeDraft('12')
    confirm()
    await sent(12)
    typeDraft('1')
    fireEvent.change(field(), { target: { value: text } })
    await first.fail()
    await cardShows(5)
    expect((field() as HTMLInputElement).value).toBe(text)

    respond = succeed
    confirm()
    await sent(12, Number(text))
    await editorShows(`${text} confezioni`)
  })

  it('il testo in corso abbandonato con Esc lascia la quantità rimasta', async () => {
    const first = holdNext()
    typeDraft('12')
    confirm()
    await sent(12)
    typeDraft('13')
    await first.fail()
    await cardShows(5)
    fireEvent.keyDown(field(), { key: 'Escape' })
    await editorShows('5 confezioni')
    cleanup()
    await act(async () => {})

    expect(quantities()).toEqual([12])
  })

  it('il campo aperto senza scriverci mostra la quantità rimasta, e uscirne non ripete la scrittura', async () => {
    const first = holdNext()
    typeDraft('12')
    confirm()
    await sent(12)
    openField()
    await first.fail()
    await cardShows(5)
    expect((field() as HTMLInputElement).value).toBe('5')
    fireEvent.blur(field())
    await waitForAutoSave()

    expect(quantities()).toEqual([12])
  })

  it('un «+» in sospeso resta, e si salva', async () => {
    const first = holdNext()
    increase()
    await sent(6)
    increase()
    await first.fail()
    // Subito, e non con un'attesa: dopo la pausa il salvataggio riporterebbe il 7 comunque.
    expect(shown()).toBe('Quantità: 7 confezioni. Tocca per modificare')

    respond = succeed
    await sent(6, 7)
    await cardShows(7)
  })

  it('un «+» e un «−» in sospeso, che tornano al numero fallito, lo salvano', async () => {
    const first = holdNext()
    increase()
    await sent(6)
    increase()
    decrease()
    await first.fail()
    await cardShows(5)

    respond = succeed
    await sent(6, 6)
    await editorShows('6 confezioni')
  })

  it('un «−» che torna alla quantità rimasta non scrive, e l\'editor segue gli altri dispositivi', async () => {
    const first = holdNext()
    increase()
    await sent(6)
    decrease()
    await first.fail()
    await waitForAutoSave()
    act(() => {
      queryClient.setQueryData(LIST, [{ ...food, quantity: 8 }])
    })
    await editorShows('8 confezioni')

    expect(quantities()).toEqual([6])
  })

  it('«−» dopo un «+» già salvato salva il ritorno alla quantità di partenza', async () => {
    increase()
    await sent(6)
    await cardShows(6)
    decrease()

    await sent(6, 5)
    await editorShows('5 confezioni')
  })

  // La partenza era 5, ma nel database ora c'è 6: il 5 è una modifica come le altre.
  it('tornare alla partenza dopo una scrittura riuscita e una fallita si salva', async () => {
    increase()
    await sent(6)
    await cardShows(6)
    const second = holdNext()
    increase()
    await sent(6, 7)
    increase()
    await second.fail()
    await cardShows(6)

    respond = succeed
    decrease()
    decrease()
    decrease()
    await sent(6, 7, 5)
    await editorShows('5 confezioni')
  })

  it('dopo l\'errore la partenza è la quantità di adesso, non quella di prima', async () => {
    respond = fail
    increase()
    await sent(6)
    await editorShows('5 confezioni')
    act(() => {
      queryClient.setQueryData(LIST, [{ ...food, quantity: 8 }])
    })
    await editorShows('8 confezioni')
    increase()
    decrease()

    respond = succeed
    typeDraft('5')
    confirm()
    await sent(6, 5)
  })

  it('se riesce la prima scrittura e fallisce la seconda, l\'editor torna alla prima', async () => {
    const first = holdNext()
    increase()
    await sent(6)
    increase()
    await cardShows(7)
    const second = holdNext() // la seconda parte appena finisce la prima
    await first.ok()
    await sent(6, 7)
    await second.fail()
    await cardShows(6)
    await editorShows('6 confezioni')
    openFullEdit()

    expect(onEdit.mock.calls.map(([updated]) => updated.quantity)).toEqual([6])
    expect(quantities()).toEqual([6, 7])
  })

  it('se fallisce la prima mentre la seconda è in coda, resta la seconda', async () => {
    const first = holdNext()
    increase()
    await sent(6)
    increase()
    await cardShows(7)
    respond = succeed
    await first.fail()
    await sent(6, 7)
    await editorShows('7 confezioni')
    openFullEdit()

    expect(onEdit.mock.calls.map(([updated]) => updated.quantity)).toEqual([7])
    expect(quantities()).toEqual([6, 7])
  })

  it('un alimento senza quantità torna a non averne', async () => {
    cleanup()
    openCard({ ...food, quantity: null })
    respond = fail
    increase()
    await sent(1)
    await editorShows('—')
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: null }]])
    expect(quantities()).toEqual([1])
  })

  it('offline la scrittura in attesa non conta come fallita', async () => {
    onlineManager.setOnline(false)
    increase()
    await cardShows(6)
    await editorShows('6 confezioni')
    expect(writes).toEqual([])

    respond = fail
    act(() => onlineManager.setOnline(true))
    await sent(6)
    await editorShows('5 confezioni')
  })
})
