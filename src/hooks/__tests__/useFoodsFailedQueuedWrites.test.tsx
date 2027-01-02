// @vitest-environment jsdom
/**
 * Se falliscono scritture in coda sullo stesso alimento, la lista torna a ciò che
 * il server ha davvero (#346).
 *
 * Ogni scrittura ricorda il valore a cui tornare, ma quello di una seconda
 * scrittura è il valore ottimistico della prima: se la prima non riesce, il
 * database non l'ha mai avuto.
 *
 * Dopo la prima lettura il server non risponde più alle riletture: quella a fine
 * coda corregge tutto, e nasconderebbe il difetto.
 */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query'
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

import { foodsKeys, useCreateFood, useDeleteFood, useFoods, useUpdateFood, useUpdateFoodStatus } from '../useFoods'

type Variables = { id: string; data?: Partial<Food>; status?: Food['status'] }

const food = (id: string): Food =>
  ({ id, name: id, quantity: 5, status: 'active', consumed_at: null, notes: null, image_url: 'utente/prima.jpg', updated_at: '2027-01-01T00:00:00+00:00' }) as Food

/** Le righe del database. */
let rows: Food[]
/** Le scritture arrivate al server, nell'ordine, con chi ne decide l'esito. */
let calls: { ok: () => void; fail: () => void }[]
let queryClient: QueryClient

const APPLY: Record<string, (variables: Variables) => void> = {
  createFood: ({ id, data }) => { rows = [{ ...food(id), ...data }, ...rows] },
  updateFood: ({ id, data }) => {
    const sent = JSON.parse(JSON.stringify(data)) // `undefined` non parte
    rows = rows.map((row) => (row.id === id ? { ...row, ...sent } : row))
  },
  deleteFood: ({ id }) => { rows = rows.filter((row) => row.id !== id) },
  updateFoodStatus: ({ id, status }) => { rows = rows.map((row) => (row.id === id ? { ...row, status: status! } : row)) },
}

/**
 * Come `mutationDefaults`: la foto si carica prima della scrittura, e il suo percorso va
 * nelle stesse variabili. Se il caricamento non riesce la colonna non si tocca.
 */
function uploadPhoto({ data }: Variables) {
  if (!data?.image_url?.startsWith('pending://')) return
  if (data.image_url === BROKEN_PHOTO) data.image_url = undefined
  else data.image_url = data.image_url.replace('pending://', 'utente/')
}
const BROKEN_PHOTO = 'pending://rotta'

beforeEach(() => {
  onlineManager.setOnline(true)
  rows = [food('latte'), food('uova')]
  calls = []
  getFoods.mockReset()
  getFoods.mockImplementationOnce(async () => ({ foods: rows, error: null }))
  getFoods.mockImplementation(() => new Promise(() => {}))
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  for (const [key, apply] of Object.entries(APPLY)) {
    queryClient.setMutationDefaults([key], {
      mutationFn: (variables: Variables) => {
        uploadPhoto(variables)
        return new Promise((resolve, reject) => {
          calls.push({
            ok: () => { apply(variables); resolve(rows.find((row) => row.id === variables.id) ?? food(variables.id)) },
            fail: () => reject(new Error('rete')),
          })
        })
      },
    })
  }
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  onlineManager.setOnline(true)
})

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
  return {
    create: (id: string, data: Partial<Food> = {}) =>
      act(async () => result.current.create.mutate({ id, data: { name: id, ...data } as FoodInsert })),
    update: (data: Partial<Food>, id = 'latte') => act(async () => result.current.update.mutate({ id, data })),
    remove: (id = 'latte') => act(async () => result.current.remove.mutate({ id })),
    status: (status: Food['status']) => act(async () => result.current.status.mutate({ id: 'latte', status })),
  }
}

type Foods = Awaited<ReturnType<typeof mount>>

/** Decide le scritture nell'ordine in cui arrivano al server, a partire dalla numero `from`. */
async function settle(outcomes: ('ok' | 'fail')[], from = 0) {
  for (const [index, outcome] of outcomes.entries()) {
    await waitFor(() => expect(calls.length).toBeGreaterThan(from + index))
    await act(async () => calls[from + index][outcome]())
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)))
  }
}

const cachedList = () => queryClient.getQueryData<Food[]>(foodsKeys.list())!
const cached = (id = 'latte') => cachedList().find((row) => row.id === id)
const offline = () => onlineManager.setOnline(false)
const online = () => act(() => onlineManager.setOnline(true))

describe('modifiche di quantità in fila', () => {
  it.each([
    [[6, 7], ['fail', 'fail'], 5],
    [[6, 7, 8], ['fail', 'fail', 'fail'], 5],
    [[6, 7], ['ok', 'fail'], 6],
    [[6, 7], ['fail', 'ok'], 7],
    [[6, 7, 8], ['fail', 'ok', 'fail'], 7],
    [[6, 6], ['ok', 'fail'], 6],
    [[6, 6], ['fail', 'ok'], 6],
    [[6, 7, 6], ['fail', 'ok', 'fail'], 7],
  ] as const)('da 5 a %j, esiti %j: resta %i, come nel database', async (quantities, outcomes, expected) => {
    const foods = await mount()
    for (const quantity of quantities) await foods.update({ quantity })
    await settle([...outcomes])
    expect(cached()?.quantity).toBe(expected)
    expect(rows.find(({ id }) => id === 'latte')?.quantity).toBe(expected)
  })
})

describe('lo stesso valore scritto più volte', () => {
  it('fallisce la prima: il valore resta finché la seconda è in coda, poi torna quello di partenza', async () => {
    const foods = await mount()
    await foods.update({ quantity: 6 })
    await foods.update({ quantity: 6 })
    await settle(['fail'])
    expect(cached()?.quantity).toBe(6)
    await settle(['fail'], 1)
    expect(cached()?.quantity).toBe(5)
  })

  it('lo stesso con il cambio di stato', async () => {
    const foods = await mount()
    await foods.status('consumed')
    await foods.status('consumed')
    await settle(['fail'])
    expect(cached()?.status).toBe('consumed')
    await settle(['fail'], 1)
    expect(cached()).toMatchObject({ status: 'active', consumed_at: null })
  })

  it('una modifica uguale su un altro alimento non trattiene il valore', async () => {
    const foods = await mount()
    await foods.update({ quantity: 6 })
    await foods.update({ quantity: 6 }, 'uova')
    await settle(['fail'])
    expect(cached()?.quantity).toBe(5)
    expect(cached('uova')?.quantity).toBe(6)
  })
})

it('campi in parte diversi, fallite tutte e due: ogni campo torna al suo valore', async () => {
  const foods = await mount()
  await foods.update({ quantity: 6, name: 'latte intero' })
  await foods.update({ quantity: 6, notes: 'aperto' })
  await settle(['fail'])
  expect(cached()).toMatchObject({ quantity: 6, name: 'latte', notes: 'aperto' })
  await settle(['fail'], 1)
  expect(cached()).toMatchObject({ quantity: 5, name: 'latte', notes: null })
})

describe('foto cambiata offline', () => {
  const changeTwice = async () => {
    const foods = await mount()
    offline()
    await foods.update({ image_url: 'pending://a' })
    await foods.update({ image_url: 'pending://b' })
    online()
  }

  it('due volte, la prima salvata e la seconda fallita: resta il percorso del server', async () => {
    await changeTwice()
    await settle(['ok', 'fail'])
    expect(cached()?.image_url).toBe('utente/a')
  })

  it('due volte, fallite tutte e due: torna la foto di partenza', async () => {
    await changeTwice()
    await settle(['fail'])
    expect(cached()?.image_url).toBe('pending://b')
    await settle(['fail'], 1)
    expect(cached()?.image_url).toBe('utente/prima.jpg')
  })

  it('due volte, la prima non caricata e la seconda fallita: resta la foto che il server ha', async () => {
    const foods = await mount()
    offline()
    await foods.update({ image_url: BROKEN_PHOTO, quantity: 6 })
    await foods.update({ image_url: 'pending://b' })
    online()
    await settle(['ok', 'fail'])
    expect(cached()).toMatchObject({ image_url: 'utente/prima.jpg', quantity: 6 })
  })

  // Il riferimento `pending://` indica una foto che, una volta caricata, sul telefono non c'è più.
  it('una volta, caricata ma non salvata: torna la foto di partenza', async () => {
    const foods = await mount()
    offline()
    await foods.update({ image_url: 'pending://a' })
    online()
    await settle(['fail'])
    expect(cached()?.image_url).toBe('utente/prima.jpg')
  })

  it('di un alimento creato offline, creazione salvata e modifica fallita: resta la foto della creazione', async () => {
    const foods = await mount()
    offline()
    await foods.create('pane', { image_url: 'pending://a' })
    await foods.update({ image_url: 'pending://b' }, 'pane')
    online()
    await settle(['ok', 'fail'])
    expect(cached('pane')?.image_url).toBe('utente/a')
  })
})

describe('creazione offline ed eliminazione', () => {
  const createThenRemove = async (between?: Partial<Food>) => {
    const foods = await mount()
    offline()
    await foods.create('pane', { image_url: 'pending://a' })
    if (between) await foods.update(between, 'pane')
    await foods.remove('pane')
    online()
  }

  it('fallite tutte e due: la card non riappare', async () => {
    await createThenRemove()
    await settle(['fail', 'fail'])
    expect(cachedList().map(({ id }) => id)).toEqual(['latte', 'uova'])
  })

  it('con una modifica in mezzo, fallite tutte: la card non riappare', async () => {
    await createThenRemove({ quantity: 9 })
    await settle(['fail', 'fail', 'fail'])
    expect(cachedList().map(({ id }) => id)).toEqual(['latte', 'uova'])
  })

  it('fallita solo l\'eliminazione: l\'alimento torna con la riga del server', async () => {
    await createThenRemove()
    await settle(['ok', 'fail'])
    expect(cached('pane')).toMatchObject(rows.find(({ id }) => id === 'pane')!)
  })

  it('creazione fallita: l\'eliminazione fallita di un altro alimento lo rimette', async () => {
    const foods = await mount()
    offline()
    await foods.create('pane')
    await foods.remove()
    online()
    await settle(['fail', 'fail'])
    expect(cachedList().map(({ id }) => id)).toEqual(['latte', 'uova'])
  })
})

it.each([['fail', 5], ['ok', 6]] as const)('modifica (%s) ed eliminazione fallita: l\'alimento torna con %i', async (outcome, quantity) => {
  const foods = await mount()
  await foods.update({ quantity: 6 })
  await foods.remove()
  await settle([outcome, 'fail'])
  expect(cached()?.quantity).toBe(quantity)
})

it.each(['ok', 'fail'] as const)('eliminazione fallita dopo la modifica (%s) di un altro alimento: torna com\'era', async (outcome) => {
  const eggs = { ...food('uova'), quantity: 3 }
  rows = [food('latte'), eggs]
  const foods = await mount()
  await foods.update({ quantity: 6 })
  await foods.remove('uova')
  await settle([outcome, 'fail'])
  expect(cached('uova')).toEqual(eggs)
})

it('due liste in cache: ognuna torna al valore che aveva', async () => {
  const foods = await mount()
  const other = foodsKeys.list({ search: 'latte' })
  queryClient.setQueryData(other, [{ ...food('latte'), quantity: 3 }])
  await foods.update({ quantity: 6 })
  await foods.update({ quantity: 7 })
  await settle(['fail', 'fail'])
  expect(cached()?.quantity).toBe(5)
  expect(queryClient.getQueryData<Food[]>(other)![0].quantity).toBe(3)
})

/**
 * La rilettura arriva prima della risposta alla prima scrittura, che il server ha già
 * eseguito, e contiene ciò che un altro ha fatto subito dopo. La risposta è più vecchia.
 */
describe('ciò che un altro ha cambiato, ed è già arrivato, non si perde', () => {
  async function rereadWith(changes: Partial<Food>, id: string) {
    await waitFor(() => expect(calls).toHaveLength(1))
    const row = rows.find((item) => item.id === id) ?? food(id)
    getFoods.mockImplementationOnce(async () => ({
      foods: [{ ...row, ...changes }, ...rows.filter((item) => item.id !== id)],
      error: null,
    }))
    await act(async () => void queryClient.invalidateQueries({ queryKey: foodsKeys.lists() }))
  }

  it('su un campo che la prima modifica non scrive', async () => {
    const foods = await mount()
    await foods.update({ quantity: 6 })
    await foods.update({ name: 'latte fresco' })
    await rereadWith({ name: 'latte intero' }, 'latte')
    await settle(['ok', 'fail'])
    expect(cached()).toMatchObject({ name: 'latte intero', quantity: 6 })
  })

  // La foto non caricata non parte: nella risposta c'è quella che il server aveva allora.
  it.each([
    ['modifica', (foods: Foods) => foods.update({ image_url: 'pending://b' })],
    ['eliminazione', (foods: Foods) => foods.remove()],
  ] as const)('sulla foto, se la prima modifica non ha potuto caricare la sua (poi %s)', async (_name, second) => {
    const foods = await mount()
    offline()
    await foods.update({ image_url: BROKEN_PHOTO, quantity: 6 })
    await second(foods)
    online()
    await rereadWith({ image_url: 'utente/di-un-altro.jpg' }, 'latte')
    await settle(['ok', 'fail'])
    expect(cached()).toMatchObject({ image_url: 'utente/di-un-altro.jpg', quantity: 6 })
  })

  it.each(['ok', 'fail'] as const)('con la risposta a una modifica di mezzo (la prima: %s)', async (first) => {
    const foods = await mount()
    await foods.update({ quantity: 6 })
    await foods.update({ name: 'latte fresco' })
    await foods.update({ notes: 'aperto' })
    await settle([first])
    rows = rows.map((row) => ({ ...row, quantity: 9 }))
    await settle(['ok', 'fail'], 1)
    expect(cached()).toMatchObject({ name: 'latte fresco', quantity: 9, notes: null })
  })

  it('su un alimento appena creato', async () => {
    const foods = await mount()
    offline()
    await foods.create('pane', { quantity: 1 })
    await foods.update({ quantity: 2 }, 'pane')
    online()
    await rereadWith({ quantity: 9 }, 'pane')
    await settle(['ok', 'fail'])
    expect(cached('pane')?.quantity).toBe(9)
  })
})
