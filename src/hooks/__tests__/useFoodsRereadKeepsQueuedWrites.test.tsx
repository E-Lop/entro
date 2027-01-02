// @vitest-environment jsdom
/**
 * Una rilettura della lista non cancella le scritture ancora in coda (#349).
 *
 * La lista si rilegge anche per conto suo: ritorno sull'app, Realtime, ritorno
 * della rete, accesso, «Riprova». Con una scrittura in viaggio il server risponde
 * ancora con la riga di prima, e quella riga copriva ciò che l'utente aveva
 * appena fatto.
 *
 * Il server è finto ma ha le sue righe. `holdReads` trattiene le risposte, che
 * portano le righe di quando la richiesta è arrivata, come con una rete lenta.
 */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { dehydrate, hydrate, QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Food, FoodInsert } from '@/lib/foods'

const { getFoods } = vi.hoisted(() => ({ getFoods: vi.fn() }))

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }))
vi.mock('@/lib/foods', () => ({ getFoods, getCategories: vi.fn() }))
vi.mock('@/lib/mutationDefaults', () => ({
  mutationKeys: {
    createFood: ['createFood'],
    updateFood: ['updateFood'],
    deleteFood: ['deleteFood'],
    updateFoodStatus: ['updateFoodStatus'],
  },
}))

import { handleFoodRealtimeEvent } from '@/lib/realtime'
import type { FoodRealtimePayload } from '@/lib/realtime.types'
import { foodsKeys, useCreateFood, useDeleteFood, useFoods, useUpdateFood, useUpdateFoodStatus } from '../useFoods'

type Variables = { id: string; data?: Partial<Food>; status?: Food['status'] }

const food = (id: string, quantity = 5): Food =>
  ({ id, name: id, quantity, status: 'active', updated_at: '2027-01-01T00:00:00+00:00' }) as Food

/** Il trigger del database: ogni scrittura lascia un'ora più recente. */
let clock = 0
const touched = () => ({ updated_at: new Date(Date.UTC(2027, 0, 2) + ++clock * 1000).toISOString() })

/** Le righe del database. */
let rows: Food[]
/** Le scritture arrivate al server, nell'ordine, con chi ne decide l'esito. */
let calls: { ok: () => void; fail: () => void }[]
/** Le letture trattenute, se il test le trattiene. */
let heldReads: (() => void)[] | null
let queryClient: QueryClient

const APPLY: Record<string, (variables: Variables) => void> = {
  createFood: ({ id, data }) => { rows = [{ ...food(id), ...data, ...touched() }, ...rows] },
  updateFood: ({ id, data }) => {
    const saved = data?.image_url?.startsWith('pending://') ? { ...data, image_url: 'utente/foto.jpg' } : data
    rows = rows.map((row) => (row.id === id ? { ...row, ...saved, ...touched() } : row))
  },
  deleteFood: ({ id }) => { rows = rows.filter((row) => row.id !== id) },
  updateFoodStatus: ({ id, status }) => { rows = rows.map((row) => (row.id === id ? { ...row, status: status!, ...touched() } : row)) },
}

function newClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  for (const [key, apply] of Object.entries(APPLY)) {
    client.setMutationDefaults([key], {
      mutationFn: (variables: Variables) =>
        new Promise((resolve, reject) => {
          calls.push({
            ok: () => {
              const before = rows.find((row) => row.id === variables.id)
              apply(variables)
              // Un'eliminazione risponde con la riga segnata, che le letture non mandano più.
              resolve(rows.find((row) => row.id === variables.id) ?? { ...before, deleted_at: 'ora' })
            },
            fail: () => reject(new Error('rete')),
          })
        }),
    })
  }
  return client
}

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
  return result
}

type Hooks = Awaited<ReturnType<typeof mount>>

const pause = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)))
const setQuantity = (hooks: Hooks, quantity: number, id = 'latte') =>
  act(async () => hooks.current.update.mutate({ id, data: { quantity } }))
const createOffline = async (hooks: Hooks, id: string) => {
  onlineManager.setOnline(false)
  await act(async () => hooks.current.create.mutate({ id, data: { name: id } as FoodInsert }))
}

async function settle(n: number, outcome: 'ok' | 'fail') {
  await waitFor(() => expect(calls.length).toBeGreaterThan(n))
  await act(async () => calls[n][outcome]())
  await pause()
}

/** Un altro membro della lista cambia una riga nel database. */
const changeElsewhere = (id: string, changes: Partial<Food>) => {
  rows = rows.map((row) => (row.id === id ? { ...row, ...changes, ...touched() } : row))
}

const rereadList = () => queryClient.invalidateQueries({ queryKey: ['foods', 'list'] })
const cachedList = () => queryClient.getQueryData<Food[]>(foodsKeys.list())!
const cached = (id = 'latte') => cachedList().find((row) => row.id === id)

/** Le strade da cui parte una rilettura, oltre alla fine di una scrittura. */
const REREADS: [string, (hooks: Hooks) => unknown][] = [
  ['la sola lista (ritorno sull\'app, Realtime, rete)', rereadList],
  ['tutte le query (accesso, fine delle scritture riprese)', () => queryClient.invalidateQueries()],
  ['l\'evento Realtime di un altro membro', () =>
    handleFoodRealtimeEvent({ eventType: 'UPDATE', new: { id: 'uova' } } as unknown as FoodRealtimePayload, queryClient, 'lista')],
  ['«Riprova»', (hooks) => hooks.current.foods.refetch()],
]

beforeEach(() => {
  onlineManager.setOnline(true)
  rows = [food('latte'), food('uova')]
  calls = []
  heldReads = null
  getFoods.mockReset()
  getFoods.mockImplementation(async () => {
    const foods = rows
    if (heldReads) await new Promise<void>((resolve) => heldReads!.push(resolve))
    return { foods, error: null }
  })
  queryClient = newClient()
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  onlineManager.setOnline(true)
})

describe.each(REREADS)('rilettura in mezzo a una scrittura: %s', (_name, reread) => {
  it('la quantità appena scelta resta, e arriva ciò che hanno cambiato gli altri', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 7)
    changeElsewhere('uova', { quantity: 12 })
    changeElsewhere('latte', { name: 'latte intero' })
    act(() => void reread(hooks))
    await pause()

    expect(cached()).toMatchObject({ quantity: 7, name: 'latte intero' })
    expect(cached('uova')?.quantity).toBe(12)
  })

  it('lo stato appena scelto resta, e un alimento eliminato non ricompare', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.status.mutate({ id: 'latte', status: 'consumed' }))
    await act(async () => hooks.current.remove.mutate({ id: 'uova' }))
    act(() => void reread(hooks))
    await pause()

    expect(cachedList().map(({ id, status }) => [id, status])).toEqual([['latte', 'consumed']])
  })
})

describe('creazioni in coda', () => {
  it('un alimento creato offline resta, una volta sola, con sopra le sue modifiche', async () => {
    const hooks = await mount()
    await createOffline(hooks, 'pane')
    await setQuantity(hooks, 3, 'pane')
    act(() => onlineManager.setOnline(true))
    await act(rereadList)
    expect(cachedList().map(({ id, quantity }) => [id, quantity])).toEqual([['pane', 3], ['latte', 5], ['uova', 5]])

    // La riga è nel database, ma la risposta alla creazione non è ancora arrivata.
    rows = [food('pane', 1), ...rows]
    await act(rereadList)
    expect(cachedList().map(({ id, quantity }) => [id, quantity])).toEqual([['pane', 3], ['latte', 5], ['uova', 5]])
  })

  it('creato offline e poi eliminato, non ricompare', async () => {
    const hooks = await mount()
    await createOffline(hooks, 'pane')
    await act(async () => hooks.current.remove.mutate({ id: 'pane' }))
    act(() => onlineManager.setOnline(true))
    await act(rereadList)
    expect(cached('pane')).toBeUndefined()
  })

  // A rete presente il form aspetta l'esito (#248): una card qui direbbe il falso.
  it('creato con la rete presente, non entra in lista prima dell\'esito', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.create.mutate({ id: 'pane', data: { name: 'pane' } as FoodInsert }))
    await act(rereadList)
    expect(cached('pane')).toBeUndefined()
  })
})

describe('dopo un ricaricamento della pagina', () => {
  it('le modifiche fatte offline restano, anche se la lista si rilegge prima che partano', async () => {
    const before = await mount()
    await createOffline(before, 'pane')
    await setQuantity(before, 7)
    await act(async () => before.current.remove.mutate({ id: 'uova' }))
    const saved = JSON.parse(JSON.stringify(dehydrate(queryClient)))
    cleanup()
    queryClient.clear()

    queryClient = newClient()
    hydrate(queryClient, saved)
    onlineManager.setOnline(true)
    await mount()
    await act(rereadList)
    expect(calls).toHaveLength(0)
    expect(cachedList().map(({ id, quantity }) => [id, quantity])).toEqual([['pane', null], ['latte', 7]])
  })
})

/**
 * Chi fallisce torna al valore di prima, e dopo una rilettura «prima» è ciò che
 * ha mandato il server. La rilettura finale qui non risponde: con la rete che ha
 * fatto fallire la scrittura è il caso normale.
 */
describe('scrittura fallita dopo che un altro membro ha cambiato lo stesso alimento', () => {
  const failAfter = async (reread: () => Promise<unknown>) => {
    await act(reread)
    heldReads = []
    await settle(0, 'fail')
  }

  it('la modifica torna al valore dell\'altro', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    changeElsewhere('latte', { quantity: 9 })
    await failAfter(rereadList)
    expect(cached()?.quantity).toBe(9)
  })

  it('l\'eliminazione rimette la riga dell\'altro, al suo posto', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.remove.mutate({ id: 'latte' }))
    changeElsewhere('latte', { quantity: 9 })
    rows = [food('burro'), ...rows]
    await failAfter(rereadList)
    expect(cachedList().map(({ id, quantity }) => [id, quantity])).toEqual([['burro', 5], ['latte', 9], ['uova', 5]])
  })

  it('l\'eliminazione non rimette un alimento che l\'altro ha già eliminato', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.remove.mutate({ id: 'latte' }))
    rows = rows.filter(({ id }) => id !== 'latte')
    await failAfter(rereadList)
    expect(cached()).toBeUndefined()
  })
})

/**
 * La seconda scrittura ricorda il valore della prima. Se la prima fallisce, quel
 * valore non è mai stato salvato, e non deve tornare.
 */
describe('due scritture sullo stesso alimento, e un altro membro lo ha cambiato', () => {
  const SECOND: [string, (hooks: Hooks) => Promise<unknown>][] = [
    ['modifica', (hooks) => setQuantity(hooks, 7)],
    ['eliminazione', (hooks) => act(async () => hooks.current.remove.mutate({ id: 'latte' }))],
  ]

  describe.each(SECOND)('la seconda è una %s', (_name, second) => {
    it.each([['fail', 9], ['ok', 6]] as const)('prima %s, seconda fallita', async (first, quantity) => {
      const hooks = await mount()
      await setQuantity(hooks, 6)
      await second(hooks)
      changeElsewhere('latte', { quantity: 9 })
      await act(rereadList)
      await settle(0, first)
      heldReads = []
      await settle(1, 'fail')
      expect(cached()?.quantity).toBe(quantity)
    })

    it('senza riletture in mezzo, fallite tutte e due: torna il valore di partenza', async () => {
      const hooks = await mount()
      await setQuantity(hooks, 6)
      await second(hooks)
      await settle(0, 'fail')
      heldReads = []
      await settle(1, 'fail')
      expect(cached()?.quantity).toBe(5)
    })
  })

  it('di tre modifiche cambia solo quella subito dietro alla fallita', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 7)
    await setQuantity(hooks, 8)
    await settle(0, 'fail')
    await settle(1, 'ok')
    heldReads = []
    await settle(2, 'fail')
    expect(cached()?.quantity).toBe(7)
  })

  it('un campo che la seconda non tocca passa alla terza', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await act(async () => hooks.current.update.mutate({ id: 'latte', data: { name: 'latte fresco' } }))
    await setQuantity(hooks, 8)
    await settle(0, 'fail')
    await settle(1, 'fail')
    heldReads = []
    await settle(2, 'fail')
    expect(cached()).toMatchObject({ name: 'latte', quantity: 5 })
  })

  it('una scrittura su un altro alimento non eredita niente', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 8, 'uova')
    rows = rows.map((row) => (row.id === 'uova' ? { ...row, quantity: 3 } : row))
    await act(rereadList)
    await settle(0, 'fail')
    heldReads = []
    await settle(1, 'fail')
    expect(cached('uova')?.quantity).toBe(3)
  })

  it('modifica, modifica, eliminazione: la riga torna con la modifica riuscita', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 7)
    await act(async () => hooks.current.remove.mutate({ id: 'latte' }))
    await settle(0, 'fail')
    await settle(1, 'ok')
    heldReads = []
    await settle(2, 'fail')
    expect(cached()?.quantity).toBe(7)
  })
})

/**
 * React Query scarta una lettura annullata da una modifica o superata da una più
 * nuova, ma la richiesta arriva in fondo lo stesso: la sua risposta è vecchia, e
 * non deve decidere a cosa si torna.
 */
describe('risposta scartata, arrivata prima che la scrittura fallisca', () => {
  /** Fa partire una rilettura, e la tiene in viaggio. */
  async function startReread() {
    const before = heldReads!.length
    act(() => void rereadList())
    await waitFor(() => expect(heldReads).toHaveLength(before + 1))
  }
  const answer = async (n: number) => {
    await act(async () => heldReads![n]())
    await pause()
  }

  it('annullata da una modifica: si torna all\'ultimo valore salvato', async () => {
    const hooks = await mount()
    heldReads = []
    await startReread()
    await setQuantity(hooks, 7)
    await settle(0, 'ok')
    await setQuantity(hooks, 8)
    await answer(0)
    await settle(1, 'fail')
    expect(cached()?.quantity).toBe(7)
  })

  it('superata da una rilettura più nuova: vale quella nuova', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    heldReads = []
    await startReread()
    changeElsewhere('latte', { quantity: 9 })
    await startReread()
    await answer(1)
    await answer(0)
    await settle(0, 'fail')
    expect(cached()?.quantity).toBe(9)
  })

  it('partita prima di una creazione: l\'eliminazione fallita rimette l\'alimento creato', async () => {
    const hooks = await mount()
    heldReads = []
    await startReread()
    await act(async () => hooks.current.create.mutate({ id: 'pane', data: { name: 'pane' } as FoodInsert }))
    await settle(0, 'ok')
    await act(async () => hooks.current.remove.mutate({ id: 'pane' }))
    await answer(0)
    await settle(1, 'fail')
    expect(cached('pane')).toBeDefined()
  })

  // Letto prima della risposta, il `signal` farebbe annullare anche questa.
  it('lasciando la pagina la lettura non si scarta', async () => {
    await mount()
    heldReads = []
    changeElsewhere('latte', { quantity: 9 })
    await startReread()
    cleanup()
    await answer(0)
    expect(cached()?.quantity).toBe(9)
  })
})

describe('un\'altra lista in cache, che la rilettura non ha toccato', () => {
  const otherList = () => queryClient.getQueryData<Food[]>(foodsKeys.list({ search: 'latte' }))!

  it.each([
    ['modifica', (hooks: Hooks) => setQuantity(hooks, 7)],
    ['eliminazione', (hooks: Hooks) => act(async () => hooks.current.remove.mutate({ id: 'latte' }))],
  ] as const)('%s fallita: torna com\'era', async (_name, write) => {
    const hooks = await mount()
    queryClient.setQueryData(foodsKeys.list({ search: 'latte' }), rows)
    const before = otherList()
    await write(hooks)
    expect(otherList()).not.toEqual(before)
    await act(rereadList)
    await settle(0, 'fail')
    expect(otherList()).toEqual(before)
  })
})

describe('esito della scrittura', () => {
  // La risposta del server finto è immediata, e la scrittura che sta finendo è
  // ancora `pending`: senza un'esclusione esplicita il 7 tornerebbe in lista.
  it('una scrittura fallita non resta sopra la lista', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 7)
    await act(rereadList)
    changeElsewhere('latte', { quantity: 9 })
    await settle(0, 'fail')
    expect(cached()?.quantity).toBe(9)
  })

  it('un\'eliminazione fallita rimette l\'alimento, una creazione fallita non lo lascia', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.remove.mutate({ id: 'uova' }))
    await createOffline(hooks, 'pane')
    await settle(0, 'fail')
    act(() => onlineManager.setOnline(true))
    await settle(1, 'fail')
    expect(cachedList().map(({ id }) => id)).toEqual(['latte', 'uova'])
  })

  // Se la foto scattata offline non si carica, `mutationDefaults` mette il campo a
  // `undefined`: la colonna non si tocca, e la foto di prima resta.
  it('una foto che non si carica non toglie quella di prima', async () => {
    rows = rows.map((row) => ({ ...row, image_url: 'utente/prima.jpg' }))
    const hooks = await mount()
    const data: Partial<Food> = { image_url: 'pending://a', quantity: 7 }
    await act(async () => hooks.current.update.mutate({ id: 'latte', data }))
    data.image_url = undefined
    await act(rereadList)
    expect(cached()).toMatchObject({ image_url: 'utente/prima.jpg', quantity: 7 })
  })

  it('della foto caricata resta il percorso del server, non quello del telefono', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.update.mutate({ id: 'latte', data: { image_url: 'pending://a' } }))
    await act(rereadList)
    expect(cached()?.image_url).toBe('pending://a')
    await settle(0, 'ok')
    expect(cached()?.image_url).toBe('utente/foto.jpg')
  })
})

/**
 * La rilettura finale parte quando la scrittura è già salvata: la sua risposta la
 * contiene, e può contenere anche ciò che un altro ha fatto subito dopo. Parte però
 * dalle callback, con la scrittura ancora `pending`.
 */
describe.each([['subito', 0], ['dopo', 10]] as const)('un altro membro cambia l\'alimento prima della rilettura finale, che risponde %s', (_name, delay) => {
  /** L'altro arriva fra il salvataggio e la lettura. */
  const beforeFinalRead = (change: () => void) => {
    getFoods.mockImplementationOnce(async () => {
      change()
      const foods = rows
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay))
      return { foods, error: null }
    })
  }

  it('dopo una modifica vale la sua', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    beforeFinalRead(() => changeElsewhere('latte', { quantity: 20 }))
    await settle(0, 'ok')
    expect(cached()?.quantity).toBe(20)
  })

  it('un cambio di stato annullato dall\'altro resta annullato', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.status.mutate({ id: 'latte', status: 'consumed' }))
    beforeFinalRead(() => changeElsewhere('latte', { status: 'active' }))
    await settle(0, 'ok')
    expect(cached()?.status).toBe('active')
  })

  it('un\'eliminazione annullata dall\'altro resta annullata', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.remove.mutate({ id: 'latte' }))
    beforeFinalRead(() => { rows = [food('latte'), food('uova')] })
    await settle(0, 'ok')
    expect(cached()).toBeDefined()
  })

  it('un alimento appena creato, ed eliminato dall\'altro, non ricompare', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.create.mutate({ id: 'pane', data: { name: 'pane' } as FoodInsert }))
    beforeFinalRead(() => { rows = rows.filter(({ id }) => id !== 'pane') })
    await settle(0, 'ok')
    expect(cached('pane')).toBeUndefined()
  })
})

/**
 * La rilettura parte con la scrittura ancora in viaggio, ma il server la esegue
 * dopo averla salvata: la risposta contiene già la modifica, e ciò che un altro ha
 * fatto subito dopo. Quale delle due righe è più recente lo dice `updated_at`.
 */
describe('rilettura partita durante il salvataggio, ed eseguita dopo', () => {
  async function readAfter(hooks: Hooks, change: () => void) {
    let answer = () => {}
    const executed = new Promise<void>((resolve) => { answer = resolve })
    getFoods.mockImplementationOnce(async () => {
      await executed
      return { foods: rows, error: null }
    })
    await setQuantity(hooks, 8, 'uova') // tiene la coda aperta
    act(() => void rereadList())
    await settle(0, 'ok')
    change()
    await act(async () => answer())
    await pause()
  }

  it('la modifica di un altro, fatta dopo la mia, si vede', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await readAfter(hooks, () => changeElsewhere('latte', { quantity: 20 }))
    expect(cached()?.quantity).toBe(20)
    expect(cached('uova')?.quantity).toBe(8)
  })

  it('e resta se poi la rilettura finale non riesce', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await readAfter(hooks, () => changeElsewhere('latte', { quantity: 20 }))
    getFoods.mockImplementation(async () => ({ foods: null, error: new Error('rete') }))
    await settle(1, 'ok')
    expect(cached()?.quantity).toBe(20)
  })

  it('un alimento che ho eliminato, e che un altro ha rimesso, si vede', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.remove.mutate({ id: 'latte' }))
    await readAfter(hooks, () => { rows = [{ ...food('latte'), ...touched() }, ...rows] })
    expect(cached()).toBeDefined()
  })

  it('senza modifiche degli altri resta la mia', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await readAfter(hooks, () => {})
    expect(cached()?.quantity).toBe(6)
  })
})

/**
 * Con altre scritture dietro nessuno annulla la lettura già in viaggio: la sua
 * risposta è di prima, e arriva quando la scrittura non è più in coda.
 */
describe('risposta partita prima della fine di una scrittura, e arrivata dopo', () => {
  async function readAcross(hooks: Hooks, outcome: 'ok' | 'fail') {
    await setQuantity(hooks, 8, 'uova') // tiene la coda aperta
    heldReads = []
    act(() => void rereadList())
    await waitFor(() => expect(heldReads).toHaveLength(1))
    await settle(0, outcome)
    await act(async () => heldReads![0]())
    await pause()
  }

  it.each([['ok', 7], ['fail', 5]] as const)('modifica (%s)', async (outcome, quantity) => {
    const hooks = await mount()
    await setQuantity(hooks, 7)
    await readAcross(hooks, outcome)
    expect(cached()?.quantity).toBe(quantity)
    expect(cached('uova')?.quantity).toBe(8)
  })

  it('di due modifiche allo stesso alimento vince quella ancora in coda', async () => {
    const hooks = await mount()
    await setQuantity(hooks, 6)
    await setQuantity(hooks, 7)
    heldReads = []
    act(() => void rereadList())
    await waitFor(() => expect(heldReads).toHaveLength(1))
    await settle(0, 'ok')
    await act(async () => heldReads![0]())
    await pause()
    expect(cached()?.quantity).toBe(7)
  })

  it('modifica della foto: il percorso del server', async () => {
    const hooks = await mount()
    await act(async () => hooks.current.update.mutate({ id: 'latte', data: { image_url: 'pending://a' } }))
    await readAcross(hooks, 'ok')
    expect(cached()?.image_url).toBe('utente/foto.jpg')
  })

  it.each([['ok', false], ['fail', true]] as const)('eliminazione (%s)', async (outcome, present) => {
    const hooks = await mount()
    await act(async () => hooks.current.remove.mutate({ id: 'latte' }))
    await readAcross(hooks, outcome)
    expect(cached() !== undefined).toBe(present)
  })

  it.each([['ok', true], ['fail', false]] as const)('creazione con la rete presente (%s)', async (outcome, present) => {
    const hooks = await mount()
    await act(async () => hooks.current.create.mutate({ id: 'pane', data: { name: 'pane' } as FoodInsert }))
    await readAcross(hooks, outcome)
    expect(cached('pane') !== undefined).toBe(present)
  })
})
