// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { onlineManager } from '@tanstack/react-query'
import { toast } from 'sonner'
import { QuickQuantityEditor } from '../QuickQuantityEditor'
import { triggerHaptic } from '@/lib/haptics'
import type { Food } from '@/lib/foods'

const mutate = vi.fn()
vi.mock('@/hooks/useFoods', () => ({
  useUpdateFood: () => ({ mutate, isPending: false }),
}))
vi.mock('@/lib/haptics', () => ({ triggerHaptic: vi.fn() }))
vi.mock('sonner', () => ({ toast: { info: vi.fn(), error: vi.fn() } }))

/** Le scritture chieste, senza le callback passate a `mutate`. */
const written = () => mutate.mock.calls.map(([variables]) => variables)

function makeFood(overrides: Partial<Food> = {}): Food {
  return {
    id: 'food-1',
    name: 'Fileni Cotosnella Spinaci',
    quantity: 1,
    quantity_unit: 'confezioni',
    ...overrides,
  } as Food
}

beforeEach(() => {
  mutate.mockClear()
  vi.mocked(triggerHaptic).mockClear()
  vi.spyOn(onlineManager, 'isOnline').mockReturnValue(true)
})
afterEach(cleanup)

describe('QuickQuantityEditor — persistenza', () => {
  it('alla chiusura salva la quantità modificata con {id, data:{quantity}}', async () => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 1 })} onOpenFullEdit={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
    unmount() // la card si chiude → flush della modifica pendente
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 2 } }])
  })

  it('non salva nulla se la quantità non è cambiata', async () => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 2 })} onOpenFullEdit={vi.fn()} />)
    unmount()
    expect(mutate).not.toHaveBeenCalled()
  })

  it('mostra il toast offline quando non si è online', async () => {
    vi.spyOn(onlineManager, 'isOnline').mockReturnValue(false)
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 1 })} onOpenFullEdit={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
    unmount()
    expect(mutate).toHaveBeenCalled()
    expect(toast.info).toHaveBeenCalledWith(expect.stringContaining('offline'))
  })
})

/** Apre il campo e ci scrive `text`, senza confermare: niente Invio e niente `blur`. */
async function typeDraft(text: string) {
  await userEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
  const input = screen.getByRole('spinbutton', { name: 'Quantità' })
  await userEvent.clear(input)
  if (text) await userEvent.type(input, text)
  return input
}

/**
 * La card si può chiudere mentre si scrive: con lo swipe, aprendone un'altra o
 * scorrendo la pagina. L'editor si smonta e il `blur` non arriva allo stepper (#338).
 */
describe('QuickQuantityEditor — chiusura con il testo ancora in corso', () => {
  it.each([
    ['un numero valido', '12', 12],
    ['un decimale', '2.5', 2.5],
    ['«0», riportato al minimo', '0', 1],
  ])('salva %s', async (_case, text, expected) => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={vi.fn()} />)
    await typeDraft(text)
    unmount()
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: expected } }])
  })

  // jsdom svuota un campo `number` che contiene la virgola, quindi qui il campo è di testo.
  it('salva un decimale scritto con la virgola', async () => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    const input = screen.getByRole('spinbutton', { name: 'Quantità' })
    input.setAttribute('type', 'text')
    fireEvent.change(input, { target: { value: '2,5' } })
    unmount()
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 2.5 } }])
  })

  it('usa l\'unità di adesso, se cambia altrove mentre si scrive', async () => {
    const onOpenFullEdit = vi.fn()
    const { rerender, unmount } = render(
      <QuickQuantityEditor food={makeFood({ quantity: 100, quantity_unit: 'g' })} onOpenFullEdit={onOpenFullEdit} />,
    )
    await typeDraft('1')
    rerender(<QuickQuantityEditor food={makeFood({ quantity: 100, quantity_unit: 'kg' })} onOpenFullEdit={onOpenFullEdit} />)
    unmount()
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 1 } }])
  })

  it.each([
    ['il testo è vuoto', 5, ''],
    ['il numero è quello di partenza', 5, '5'],
    ['la quantità era assente e il testo è vuoto', null, ''],
  ])('non scrive niente se %s', async (_case, quantity, text) => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity })} onOpenFullEdit={vi.fn()} />)
    await typeDraft(text)
    unmount()
    expect(mutate).not.toHaveBeenCalled()
  })

  it('salva il numero anche se la quantità era assente', async () => {
    const { unmount } = render(
      <QuickQuantityEditor food={makeFood({ quantity: null, quantity_unit: null })} onOpenFullEdit={vi.fn()} />,
    )
    await typeDraft('3')
    unmount()
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 3 } }])
  })

  it('un testo abbandonato con Esc non si salva', async () => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={vi.fn()} />)
    await typeDraft('12{Escape}')
    unmount()
    expect(mutate).not.toHaveBeenCalled()
  })

  it('svuotare il campo dopo «+» lascia la quantità data da «+»', async () => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
    await typeDraft('')
    unmount()
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 6 } }])
  })

  it('mentre si scrive non salva e non vibra, nemmeno passato il tempo del salvataggio', async () => {
    vi.useFakeTimers()
    try {
      render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={vi.fn()} />)
      fireEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
      fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantità' }), { target: { value: '12' } })
      vi.advanceTimersByTime(5000)
      expect(mutate).not.toHaveBeenCalled()
      expect(triggerHaptic).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('con il `blur` prima della chiusura la scrittura è una sola', async () => {
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={vi.fn()} />)
    fireEvent.blur(await typeDraft('12'))
    unmount()
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 12 } }])
  })
})

describe('QuickQuantityEditor — «Modifica completa» con una modifica in sospeso', () => {
  // `fireEvent.click` non sposta il fuoco, quindi il `blur` non arriva: è il
  // caso peggiore, e non dipende da come il browser tratta il tocco.
  const openFullEdit = () => fireEvent.click(screen.getByRole('button', { name: /Modifica completa/ }))

  it('consegna il numero che si sta scrivendo, e lo salva una volta sola', async () => {
    const onOpenFullEdit = vi.fn()
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={onOpenFullEdit} />)
    await typeDraft('12')
    openFullEdit()
    unmount()
    expect(onOpenFullEdit).toHaveBeenCalledWith(makeFood({ quantity: 12 }))
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 12 } }])
  })

  it('consegna la quantità appena cambiata con «+»', async () => {
    const onOpenFullEdit = vi.fn()
    const { unmount } = render(<QuickQuantityEditor food={makeFood({ quantity: 5 })} onOpenFullEdit={onOpenFullEdit} />)
    await userEvent.click(screen.getByRole('button', { name: 'Aumenta quantità' }))
    openFullEdit()
    unmount()
    expect(onOpenFullEdit).toHaveBeenCalledWith(makeFood({ quantity: 6 }))
    expect(written()).toEqual([{ id: 'food-1', data: { quantity: 6 } }])
  })

  it('senza modifiche consegna l\'alimento com\'è e non scrive', () => {
    const onOpenFullEdit = vi.fn()
    const food = makeFood({ quantity: 5 })
    const { unmount } = render(<QuickQuantityEditor food={food} onOpenFullEdit={onOpenFullEdit} />)
    openFullEdit()
    unmount()
    expect(onOpenFullEdit).toHaveBeenCalledWith(food)
    expect(mutate).not.toHaveBeenCalled()
  })
})

describe('QuickQuantityEditor — UI', () => {
  it('"Modifica completa" invoca onOpenFullEdit', async () => {
    const onOpenFullEdit = vi.fn()
    render(<QuickQuantityEditor food={makeFood()} onOpenFullEdit={onOpenFullEdit} />)
    await userEvent.click(screen.getByRole('button', { name: /Modifica completa/ }))
    expect(onOpenFullEdit).toHaveBeenCalled()
  })

  it('mostra il nome dell\'alimento e "—" quando la quantità è assente', () => {
    render(<QuickQuantityEditor food={makeFood({ quantity: null, quantity_unit: null })} onOpenFullEdit={vi.fn()} />)
    expect(screen.getByText('Fileni Cotosnella Spinaci')).toBeTruthy()
    expect(screen.getByText('—')).toBeTruthy()
  })
})
