// @vitest-environment jsdom
/**
 * Con più scritture sugli alimenti in coda, le liste si rileggono dopo l'ultima (#343).
 *
 * Ogni scrittura, appena finita, faceva rileggere le liste. Se dietro ce n'era
 * un'altra, la rilettura riportava il valore di prima sopra quello ottimistico:
 * un editor rapido appena riaperto si fidava della cache, e salvando il form la
 * quantità vecchia tornava nel database.
 *
 * Qui il server è finto ma ha la sua riga, e la rilettura la legge davvero.
 */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { dehydrate, hydrate, QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Food, FoodInsert } from '@/lib/foods'

const { getFoods } = vi.hoisted(() => ({ getFoods: vi.fn() }))

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))
vi.mock('@/lib/foods', () => ({ getFoods, getCategories: vi.fn() }))
vi.mock('@/lib/mutationDefaults', () => ({
  mutationKeys: {
    createFood: ['createFood'],
    updateFood: ['updateFood'],
    deleteFood: ['deleteFood'],
    updateFoodStatus: ['updateFoodStatus'],
  },
}))

import { foodsKeys, useCreateFood, useDeleteFood, useFoods, useUpdateFood, useUpdateFoodStatus } from '../useFoods'

type Variables = { id: string; data?: Partial<Food>; status?: Food['status'] }

const food = (id: string, quantity = 5): Food => ({ id, name: id, quantity, status: 'active' }) as Food

/** Le righe del database. */
let rows: Food[]
/** Le scritture arrivate al server, nell'ordine, con chi ne decide l'esito. */
let calls: { key: string; ok: () => void; fail: () => void }[]
let queryClient: QueryClient

/** Cosa fa ogni scrittura alle righe, quando riesce. */
const APPLY: Record<string, (variables: Variables) => void> = {
  createFood: ({ id }) => { rows = [food(id), ...rows] },
  updateFood: ({ id, data }) => {
    // Una foto scattata offline si carica prima della scrittura: in tabella va il suo percorso.
    const saved = data?.image_url?.startsWith('pending://') ? { ...data, image_url: 'utente/foto.jpg' } : data
    rows = rows.map((row) => (row.id === id ? { ...row, ...saved } : row))
  },
  deleteFood: ({ id }) => { rows = rows.filter((row) => row.id !== id) },
  updateFoodStatus: ({ id, status }) => { rows = rows.map((row) => (row.id === id ? { ...row, status: status! } : row)) },
}

function newClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  for (const [key, apply] of Object.entries(APPLY)) {
    client.setMutationDefaults([key], {
      mutationFn: (variables: Variables) =>
        new Promise((resolve, reject) => {
          calls.push({
            key,
            ok: () => { apply(variables); resolve(rows.find((row) => row.id === variables.id) ?? null) },
            fail: () => reject(new Error('rete')),
          })
        }),
    })
  }
  return client
}

/** La dashboard, con la lista già letta. */
async function mount() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(
    () => ({
      foods: useFoods(),
      create: useCreateFood(),
      update: useUpdateFood(),
      remove: useDeleteFood(),
      status: useUpdateFoodStatus(),
    }),
    { wrapper },
  )
  await waitFor(() => expect(result.current.foods.isFetched).toBe(true))
  getFoods.mockClear()
  return result
}

type Hooks = Awaited<ReturnType<typeof mount>>

const setQuantity = (hooks: Hooks, quantity: number, id = 'latte') =>
  act(async () => hooks.current.update.mutate({ id, data: { quantity } }))

/** Decide la scrittura numero `n` e lascia finire ciò che ne segue, riletture comprese. */
async function settle(n: number, outcome: 'ok' | 'fail') {
  await waitFor(() => expect(calls.length).toBeGreaterThan(n))
  await act(async () => calls[n][outcome]())
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
}

const cached = (id = 'latte') => queryClient.getQueryData<Food[]>(foodsKeys.list())!.find((row) => row.id === id)
const reads = () => getFoods.mock.calls.length

beforeEach(() => {
  onlineManager.setOnline(true)
  rows = [food('latte'), food('uova')]
  calls = []
  getFoods.mockReset()
  getFoods.mockImplementation(async () => ({ foods: rows, error: null }))
  queryClient = newClient()
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  onlineManager.setOnline(true)
})

describe('rilettura delle liste dopo le scritture sugli alimenti', () => {
  it.each(['ok', 'fail'] as const)('una scrittura sola (%s) le fa rileggere una volta', async (outcome) => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await settle(0, outcome)

    expect(reads()).toBe(1)
    expect(cached()?.quantity).toBe(outcome === 'ok' ? 6 : 5)
  })

  it('con due in coda la prima non le fa rileggere, e la cache tiene il valore della seconda', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 7)
    await settle(0, 'ok')

    expect(reads()).toBe(0)
    expect(cached()?.quantity).toBe(7)

    await settle(1, 'ok')
    expect(reads()).toBe(1)
    expect(cached()?.quantity).toBe(7)
  })

  it('se la prima fallisce la cache tiene il valore della seconda, senza riletture in mezzo', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 7)
    await settle(0, 'fail')

    expect(reads()).toBe(0)
    expect(cached()?.quantity).toBe(7)

    await settle(1, 'ok')
    expect(reads()).toBe(1)
  })

  it('se la seconda fallisce la rilettura c\'è, e la cache ha il valore della prima', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 7)
    await settle(0, 'ok')
    await settle(1, 'fail')

    expect(reads()).toBe(1)
    expect(cached()?.quantity).toBe(6)
  })

  it('vale fra scritture di tipo diverso: creazione, modifica, stato, eliminazione', async () => {
    const hooks = await mount()
    await act(async () => {
      hooks.current.create.mutate({ id: 'pane', data: { name: 'pane' } as FoodInsert })
      hooks.current.update.mutate({ id: 'latte', data: { quantity: 7 } })
      hooks.current.status.mutate({ id: 'latte', status: 'consumed' })
      hooks.current.remove.mutate({ id: 'uova' })
    })
    for (const n of [0, 1, 2]) {
      await settle(n, 'ok')
      expect(reads()).toBe(0)
      expect(cached()).toMatchObject({ quantity: 7, status: 'consumed' })
      expect(cached('uova')).toBeUndefined() // l'eliminazione è ancora in coda
    }
    await settle(3, 'ok')

    expect(calls.map(({ key }) => key)).toEqual(['createFood', 'updateFood', 'updateFoodStatus', 'deleteFood'])
    expect(reads()).toBe(1)
    expect(queryClient.getQueryData<Food[]>(foodsKeys.list())!.map((row) => row.id)).toEqual(['pane', 'latte'])
  })

  // Con TanStack Query una mutazione in attesa dello scope o della rete è `pending`:
  // se una smettesse di contare, la rilettura tornerebbe in mezzo alla coda.
  it('le scritture fatte offline si rileggono alla fine, dopo il ritorno in rete', async () => {
    const hooks = await mount()
    onlineManager.setOnline(false)
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 7)
    expect(calls).toHaveLength(0)

    act(() => onlineManager.setOnline(true))
    await settle(0, 'ok')
    expect(reads()).toBe(0)
    expect(cached()?.quantity).toBe(7)

    await settle(1, 'ok')
    expect(reads()).toBeGreaterThanOrEqual(1)
    expect(cached()?.quantity).toBe(7)
  })

  // Dopo un ricaricamento la scrittura ripresa non ha più le sue callback, ma è
  // in testa alla coda: la rilettura la fa quella nuova.
  it('una scrittura ripresa dopo il ricaricamento della pagina e una nuova: la rilettura la fa la nuova', async () => {
    const before = await mount()
    onlineManager.setOnline(false)
    await setQuantity(before, 6)
    const saved = JSON.parse(JSON.stringify(dehydrate(queryClient)))
    cleanup()
    queryClient.clear()

    queryClient = newClient()
    hydrate(queryClient, saved)
    const after = await mount()
    await setQuantity(after, 7)
    void queryClient.resumePausedMutations()
    act(() => onlineManager.setOnline(true))
    await settle(0, 'ok')
    expect(reads()).toBe(0)

    await settle(1, 'ok')
    expect(reads()).toBeGreaterThanOrEqual(1)
    expect(cached()?.quantity).toBe(7)
  })

  const WRITES: [string, (hooks: Hooks) => void][] = [
    ['creazione', (hooks) => hooks.current.create.mutate({ id: 'pane', data: { name: 'pane' } as FoodInsert })],
    ['modifica', (hooks) => hooks.current.update.mutate({ id: 'uova', data: { quantity: 9 } })],
    ['stato', (hooks) => hooks.current.status.mutate({ id: 'uova', status: 'consumed' })],
    ['eliminazione', (hooks) => hooks.current.remove.mutate({ id: 'uova' })],
  ]

  it.each(WRITES)('%s: non fa rileggere se ha una scrittura dietro', async (_name, write) => {
    const hooks = await mount()
    await act(async () => write(hooks))
    await setQuantity(hooks, 7)
    await settle(0, 'ok')

    expect(reads()).toBe(0)
    expect(cached()?.quantity).toBe(7)
  })

  it.each(WRITES.flatMap(([name, write]) => (['ok', 'fail'] as const).map((outcome) => [name, outcome, write] as const)))(
    '%s: se è l\'ultima (%s) fa rileggere',
    async (_name, outcome, write) => {
      const hooks = await mount()
      await setQuantity(hooks, 7)
      await act(async () => write(hooks))
      await settle(0, 'ok')
      await settle(1, outcome)

      expect(reads()).toBe(1)
      expect(queryClient.getQueryData(foodsKeys.list())).toEqual(rows)
    },
  )

  it('l\'ultima fa rileggere anche il dettaglio degli alimenti scritti prima', async () => {
    const hooks = await mount()
    for (const id of ['latte', 'uova']) queryClient.setQueryData(foodsKeys.detail(id), food(id))
    const stale = (id: string) => queryClient.getQueryState(foodsKeys.detail(id))!.isInvalidated
    await setQuantity(hooks, 6, 'latte')
    await setQuantity(hooks, 7, 'uova')
    await settle(0, 'ok')
    expect([stale('latte'), stale('uova')]).toEqual([false, false])

    await settle(1, 'ok')
    expect([stale('latte'), stale('uova')]).toEqual([true, true])
  })

  it('una mutazione che non riguarda gli alimenti non trattiene la rilettura', async () => {
    const hooks = await mount()
    void queryClient.getMutationCache().build(queryClient, { mutationFn: () => new Promise(() => {}) }).execute(undefined)
    await setQuantity(hooks, 6)
    await settle(0, 'ok')

    expect(reads()).toBe(1)
  })
})

/**
 * Senza la rilettura in mezzo alla coda, della scrittura riuscita resta la riga
 * mandata dal server: entra in lista sotto le modifiche ancora in viaggio, che
 * altrimenti sparirebbero dalla card e poi, salvando il form, dal database.
 */
describe('la riga del server con altre scritture in coda', () => {
  const ids = () => queryClient.getQueryData<Food[]>(foodsKeys.list())!.map((row) => row.id)

  /** Offline: le scritture si accodano tutte, poi torna la rete. */
  async function queueOffline(...writes: ((hooks: Hooks) => void)[]) {
    const hooks = await mount()
    onlineManager.setOnline(false)
    for (const write of writes) await act(async () => write(hooks))
    act(() => onlineManager.setOnline(true))
  }
  const createBread = (hooks: Hooks) =>
    hooks.current.create.mutate({ id: 'pane', data: { name: 'pane', quantity: 5 } as FoodInsert })
  const otherFood = (hooks: Hooks) => hooks.current.update.mutate({ id: 'uova', data: { quantity: 9 } })

  it('un alimento creato offline e poi modificato tiene la modifica', async () => {
    await queueOffline(createBread, (hooks) => hooks.current.update.mutate({ id: 'pane', data: { quantity: 7 } }), otherFood)

    await settle(0, 'ok')
    expect(cached('pane')?.quantity).toBe(7)
    await settle(1, 'ok')
    expect(cached('pane')?.quantity).toBe(7)
    await settle(2, 'ok')
    expect(cached('pane')?.quantity).toBe(7)
  })

  it('con più modifiche in coda sullo stesso campo vale l\'ultima', async () => {
    const setBread = (quantity: number) => (hooks: Hooks) => hooks.current.update.mutate({ id: 'pane', data: { quantity } })
    await queueOffline(createBread, setBread(6), setBread(7), otherFood)

    for (const n of [0, 1, 2]) {
      await settle(n, 'ok')
      expect(cached('pane')?.quantity).toBe(7)
    }
  })

  it('un alimento creato offline e poi eliminato non ricompare', async () => {
    await queueOffline(createBread, (hooks) => hooks.current.remove.mutate({ id: 'pane' }), otherFood)

    for (const n of [0, 1, 2]) {
      await settle(n, 'ok')
      expect(ids()).not.toContain('pane')
    }
  })

  it('una foto aggiunta offline prende il percorso del server, e la modifica dopo resta', async () => {
    await queueOffline(
      (hooks) => hooks.current.update.mutate({ id: 'latte', data: { image_url: 'pending://foto', quantity: 6 } }),
      (hooks) => hooks.current.update.mutate({ id: 'latte', data: { quantity: 7 } }),
      (hooks) => hooks.current.remove.mutate({ id: 'uova' }),
    )
    expect(cached()).toMatchObject({ image_url: 'pending://foto', quantity: 7 })

    await settle(0, 'ok')
    expect(reads()).toBe(0)
    expect(cached()).toMatchObject({ image_url: 'utente/foto.jpg', quantity: 7 })
  })
})
