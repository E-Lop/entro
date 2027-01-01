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

beforeEach(() => {
  onlineManager.setOnline(true)
  onEdit.mockClear()
  writes = []
  respond = async () => {}
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} })
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 360, height: 200 } as DOMRect)
  queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  queryClient.setMutationDefaults(['updateFood'], {
    mutationFn: async (variables: unknown) => {
      writes.push(variables)
      await respond()
      return food
    },
  })
  queryClient.setQueryData(LIST, [food])
  render(
    <QueryClientProvider client={queryClient}>
      <CardFromCache />
    </QueryClientProvider>,
  )
  swipeOpen()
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
  const remoteChange = async (quantity: number) => {
    act(() => {
      queryClient.setQueryData(LIST, [{ ...food, quantity }])
    })
    await cardShows(quantity)
  }

  it('senza modifiche il form riceve la quantità cambiata altrove nel frattempo', async () => {
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8 }]])
    expect(writes).toEqual([])
  })

  it('dopo un «+» già salvato vince la quantità cambiata altrove più tardi', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
    await waitFor(() => expect(writes).toEqual([{ id: 'food-1', data: { quantity: 6 } }]), { timeout: 2000 })
    await cardShows(6)
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8 }]])
    expect(writes).toHaveLength(1)
  })

  it('dopo «+» e «−», che tornano al punto di partenza, vale la quantità cambiata altrove', async () => {
    increase()
    decrease()
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8 }]])
    expect(writes).toEqual([])
  })

  it('toccare il numero senza cambiarlo non lo riporta sopra quello cambiato altrove', async () => {
    fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    fireEvent.blur(screen.getByRole('spinbutton', { name: 'Quantità' }))
    await remoteChange(8)
    openFullEdit()
    await act(async () => {})

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 8 }]])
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

    expect(onEdit.mock.calls).toEqual([[{ ...food, quantity: 7 }]])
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
