// @vitest-environment jsdom
/**
 * Dopo un salvataggio riuscito l'editor rapido ancora aperto segue la quantità
 * cambiata da un altro dispositivo (#348).
 *
 * Continuava a confrontarsi con il proprio numero: mostrava 6 con 8 nella card, e
 * riscrivere 6 non salvava niente. Fra la riga salvata da qui e quella in cache vale
 * la più recente, secondo `updated_at`.
 *
 * React Query è vero e il server è finto: la riga cambia ora a ogni scrittura, come
 * fa il trigger del database.
 */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Food } from '@/lib/foods'

const { getFoods } = vi.hoisted(() => ({ getFoods: vi.fn() }))

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }))
vi.mock('@/lib/haptics', () => ({ triggerHaptic: vi.fn() }))
vi.mock('@/lib/foods', () => ({ getFoods, getCategories: vi.fn() }))
vi.mock('@/lib/mutationDefaults', () => ({
  mutationKeys: {
    createFood: ['createFood'],
    updateFood: ['updateFood'],
    deleteFood: ['deleteFood'],
    updateFoodStatus: ['updateFoodStatus'],
  },
}))

import { foodsKeys, useFoods } from '@/hooks/useFoods'
import { QuickQuantityEditor } from '../QuickQuantityEditor'

/** La riga del database. */
let row: Food
let clock: number
/** Le scritture arrivate al server, con chi ne decide l'esito. */
let calls: { quantity: number; ok: () => void; fail: () => void }[]
let queryClient: QueryClient
const onOpenFullEdit = vi.fn()

const touched = () => ({ updated_at: new Date(Date.UTC(2027, 0, 2) + ++clock * 1000).toISOString() })

/** La card: la quantità in lista, e l'editor aperto. */
function Card() {
  const { data } = useFoods()
  if (!data?.[0]) return null
  return (
    <>
      <output>{data[0].quantity}</output>
      <QuickQuantityEditor food={data[0]} onOpenFullEdit={onOpenFullEdit} />
    </>
  )
}

beforeEach(async () => {
  vi.useFakeTimers()
  onlineManager.setOnline(true)
  onOpenFullEdit.mockClear()
  clock = 0
  calls = []
  row = { id: 'latte', name: 'latte', quantity: 5, quantity_unit: 'confezioni', ...touched() } as Food
  getFoods.mockReset()
  getFoods.mockImplementation(async () => ({ foods: [row], error: null }))
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  queryClient.setMutationDefaults(['updateFood'], {
    mutationFn: ({ data }: { data: { quantity: number } }) =>
      new Promise((resolve, reject) => {
        calls.push({
          quantity: data.quantity,
          ok: () => { row = { ...row, ...data, ...touched() }; resolve(row) },
          fail: () => reject(new Error('rete')),
        })
      }),
  })
  render(<QueryClientProvider client={queryClient}><Card /></QueryClientProvider>)
  await wait(10)
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  vi.useRealTimers()
})

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
/** La pausa dopo la quale l'editor salva. */
const pause = () => wait(700)
const answer = async (outcome: 'ok' | 'fail') => {
  await act(async () => calls.at(-1)![outcome]())
  await wait(10)
}
const save = async () => {
  await pause()
  await answer('ok')
}
const press = (name: 'Aumenta quantità' | 'Diminuisci quantità') => fireEvent.click(screen.getByRole('button', { name }))
const write = (text: string) => {
  fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantità' }), { target: { value: text } })
}
const confirm = () => fireEvent.keyDown(screen.getByRole('spinbutton', { name: 'Quantità' }), { key: 'Enter' })
/** Un altro dispositivo cambia la riga, e la lista si rilegge. */
const changeElsewhere = async (quantity: number) => {
  row = { ...row, quantity, ...touched() }
  await act(async () => void queryClient.invalidateQueries({ queryKey: foodsKeys.lists() }))
  await wait(10)
}
const shown = () =>
  Number(screen.getByRole('button', { name: /Tocca per modificare/ }).getAttribute('aria-label')!.match(/Quantità: (\S+)/)![1])
const inCard = () => Number(screen.getByRole('status').textContent)
const formQuantity = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Modifica completa' }))
  return onOpenFullEdit.mock.lastCall![0].quantity
}
const written = () => calls.map(({ quantity }) => quantity)

describe('dopo un salvataggio riuscito, la quantità cambia altrove', () => {
  beforeEach(async () => {
    press('Aumenta quantità')
    await save()
    expect([shown(), inCard()]).toEqual([6, 6])
  })

  it('l\'editor la mostra, e mostra anche la successiva', async () => {
    await changeElsewhere(8)
    expect([shown(), inCard(), formQuantity()]).toEqual([8, 8, 8])
    await changeElsewhere(3)
    expect([shown(), inCard(), formQuantity()]).toEqual([3, 3, 3])
  })

  it('riscrivere la propria la salva', async () => {
    await changeElsewhere(8)
    write('6')
    confirm()
    await save()
    expect(written()).toEqual([6, 6])
    expect([shown(), inCard()]).toEqual([6, 6])
  })

  it.each([['Aumenta quantità', 9], ['Diminuisci quantità', 7]] as const)('«%s» parte da quella', async (button, expected) => {
    await changeElsewhere(8)
    press(button)
    expect(shown()).toBe(expected)
    await save()
    expect(written()).toEqual([6, expected])
  })

  it('«+» e poi «−» tornano a quella, senza scrivere', async () => {
    await changeElsewhere(8)
    press('Aumenta quantità')
    press('Diminuisci quantità')
    await pause()
    expect(written()).toEqual([6])
    await changeElsewhere(3)
    expect(shown()).toBe(3)
  })

  it('tornati a quella con «+» e «−», si segue subito la successiva', async () => {
    await changeElsewhere(8)
    press('Aumenta quantità')
    press('Diminuisci quantità')
    await changeElsewhere(3)
    expect(shown()).toBe(3)
    await pause()
    expect(written()).toEqual([6])
  })

  // «+» e «−» tornano al numero già salvato: non è una modifica che debba vincere.
  it('si vede anche dopo «+» e «−» fatti prima che cambi', async () => {
    press('Aumenta quantità')
    press('Diminuisci quantità')
    await pause()
    expect(written()).toEqual([6])
    await changeElsewhere(8)
    expect(shown()).toBe(8)
  })

  // Tornare al punto di partenza vuol dire non aver cambiato niente: vale l'altrui.
  it('«+», cambia altrove, «−»: si vede quella, e non si scrive niente', async () => {
    press('Aumenta quantità')
    await changeElsewhere(8)
    press('Diminuisci quantità')
    expect(shown()).toBe(8)
    await pause()
    expect(written()).toEqual([6])
  })

  it('una modifica in sospeso resta, e si salva', async () => {
    press('Aumenta quantità')
    await changeElsewhere(8)
    expect([shown(), inCard()]).toEqual([7, 8])
    await save()
    expect(written()).toEqual([6, 7])
  })

  it('il testo che si sta scrivendo resta, e si salva', async () => {
    write('12')
    await changeElsewhere(8)
    expect(screen.getByRole('spinbutton', { name: 'Quantità' })).toHaveProperty('value', '12')
    confirm()
    await save()
    expect(written()).toEqual([6, 12])
  })
})

describe('con il salvataggio in viaggio', () => {
  it('l\'editor e «Modifica completa» tengono il numero scelto qui', async () => {
    press('Aumenta quantità')
    await pause()
    await changeElsewhere(8)
    expect([shown(), formQuantity()]).toEqual([6, 6])
  })

  it('«+» e poi «−» non scrivono di nuovo, e poi si segue ciò che cambia altrove', async () => {
    press('Aumenta quantità')
    await pause()
    press('Aumenta quantità')
    press('Diminuisci quantità')
    await pause()
    await answer('ok')
    expect(written()).toEqual([6])
    await changeElsewhere(8)
    expect(shown()).toBe(8)
  })

  it('una modifica fatta nel frattempo resta quando il salvataggio riesce', async () => {
    press('Aumenta quantità')
    await pause()
    press('Aumenta quantità')
    await answer('ok')
    expect(shown()).toBe(7)
    await save()
    expect(written()).toEqual([6, 7])
  })

  it('se fallisce si segue ciò che cambia altrove', async () => {
    press('Aumenta quantità')
    await pause()
    await answer('fail')
    expect(shown()).toBe(5)
    await changeElsewhere(8)
    expect(shown()).toBe(8)
  })
})

it('durante il salvataggio il numero di prima non compare mai', async () => {
  const seen = new Set<number>()
  press('Aumenta quantità')
  const observer = new MutationObserver(() => seen.add(shown()))
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true })
  // La rilettura arriva con calma: in mezzo la riga in cache è ancora quella di prima.
  getFoods.mockImplementation(async () => {
    const foods = [row]
    await new Promise((resolve) => setTimeout(resolve, 50))
    return { foods, error: null }
  })
  await save()
  await wait(100)
  press('Aumenta quantità')
  await save()
  await wait(100)
  observer.disconnect()
  expect([...seen].sort()).toEqual([6, 7])
  expect(written()).toEqual([6, 7])
})

describe('con la cache rimasta indietro rispetto alla riga salvata', () => {
  beforeEach(async () => {
    const before = row
    press('Aumenta quantità')
    getFoods.mockImplementationOnce(async () => ({ foods: [before], error: null }))
    await save()
    expect([shown(), inCard()]).toEqual([6, 5])
  })

  it('«Modifica completa» ha la riga salvata, e riscrivere il numero vecchio lo salva', async () => {
    expect(formQuantity()).toBe(6)
    write('5')
    confirm()
    await pause()
    expect(written()).toEqual([6, 5])
  })

  it('dopo «+» e «−» resta la riga salvata, finché non ne arriva una più recente', async () => {
    press('Aumenta quantità')
    press('Diminuisci quantità')
    await pause()
    expect([shown(), inCard()]).toEqual([6, 5])
    expect(written()).toEqual([6])
    await changeElsewhere(8)
    expect(shown()).toBe(8)
  })
})
