// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QuantityStepper } from '../QuantityStepper'

afterEach(cleanup)

const minus = () => screen.getByRole('button', { name: 'Diminuisci quantità' }) as HTMLButtonElement
const plus = () => screen.getByRole('button', { name: 'Aumenta quantità' }) as HTMLButtonElement

describe('QuantityStepper — incremento/decremento', () => {
  it('+ chiama onChange con la quantità aumentata di uno step', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={2} unit="pz" onChange={onChange} />)
    await userEvent.click(plus())
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('− chiama onChange con la quantità diminuita di uno step', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={2} unit="pz" onChange={onChange} />)
    await userEvent.click(minus())
    expect(onChange).toHaveBeenCalledWith(1)
  })

  it('rispetta lo step per unità di peso/volume (kg = 0.1)', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={0.2} unit="kg" onChange={onChange} />)
    await userEvent.click(plus())
    expect(onChange).toHaveBeenCalledWith(0.3)
    await userEvent.click(minus())
    expect(onChange).toHaveBeenCalledWith(0.1)
  })
})

describe('QuantityStepper — safeguard distruttivo (mai 0)', () => {
  it('− è disabilitato quando si è già al minimo', () => {
    render(<QuantityStepper value={1} unit="pz" onChange={vi.fn()} />)
    expect(minus().disabled).toBe(true)
  })

  it('− è disabilitato anche per il minimo di kg (0.1)', () => {
    render(<QuantityStepper value={0.1} unit="kg" onChange={vi.fn()} />)
    expect(minus().disabled).toBe(true)
  })
})

describe('QuantityStepper — quantità assente (null)', () => {
  it('mostra "—", disabilita − e il primo + imposta il minimo', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={null} unit="pz" onChange={onChange} />)
    expect(screen.getByText('—')).toBeTruthy()
    expect(minus().disabled).toBe(true)
    await userEvent.click(plus())
    expect(onChange).toHaveBeenCalledWith(1)
  })
})

describe('QuantityStepper — tap-to-type', () => {
  it('tocca il valore per digitare un numero preciso e conferma con Enter', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={2} unit="pz" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /Quantità: 2 pz/ }))
    const input = screen.getByRole('spinbutton', { name: 'Quantità' })
    await userEvent.clear(input)
    await userEvent.type(input, '5{Enter}')
    expect(onChange).toHaveBeenCalledWith(5)
  })

  it('digitare 0 viene riportato al minimo (validation: DB richiede > 0)', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={3} unit="pz" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /Quantità: 3 pz/ }))
    const input = screen.getByRole('spinbutton', { name: 'Quantità' })
    await userEvent.clear(input)
    await userEvent.type(input, '0{Enter}')
    expect(onChange).toHaveBeenCalledWith(1)
  })

  it('il segno meno è bloccato: "-5" viene trattato come 5', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={2} unit="pz" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /Quantità: 2 pz/ }))
    const input = screen.getByRole('spinbutton', { name: 'Quantità' })
    await userEvent.clear(input)
    await userEvent.type(input, '-5{Enter}')
    expect(onChange).toHaveBeenCalledWith(5)
  })
})

describe('QuantityStepper — testo in corso (#338)', () => {
  const typing = async (value: number | null, text: string) => {
    const onChange = vi.fn()
    const onDraftChange = vi.fn()
    render(<QuantityStepper value={value} unit="pz" onChange={onChange} onDraftChange={onDraftChange} />)
    await userEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    const input = screen.getByRole('spinbutton', { name: 'Quantità' })
    await userEvent.clear(input)
    await userEvent.type(input, text)
    return { onChange, onDraftChange }
  }

  it('lo riporta a ogni tasto, senza confermarlo', async () => {
    const { onChange, onDraftChange } = await typing(2, '15')
    expect(onDraftChange.mock.calls.map(([draft]) => draft)).toEqual(['', '1', '15'])
    expect(onChange).not.toHaveBeenCalled()
  })

  it.each(['{Enter}', '{Escape}'])('dopo %s non c\'è più un testo in corso', async (key) => {
    const { onDraftChange } = await typing(2, `15${key}`)
    expect(onDraftChange).toHaveBeenLastCalledWith(null)
  })

  it.each([2, null])('confermare un testo vuoto non cambia la quantità (era %s)', async (value) => {
    const { onChange } = await typing(value, '{Enter}')
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('QuantityStepper — campo aperto senza scriverci (#342)', () => {
  it.each(['{Enter}', '{Tab}'])('uscirne con %s non conferma niente', async (key) => {
    const onChange = vi.fn()
    render(<QuantityStepper value={2} unit="pz" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    await userEvent.keyboard(key)

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /Quantità: 2 pz/ })).toBeTruthy()
  })

  it('segue il valore che cambia, e riaperto dopo Esc non ricorda il testo abbandonato', async () => {
    const { rerender } = render(<QuantityStepper value={12} unit="pz" onChange={vi.fn()} />)
    const field = () => screen.getByRole('spinbutton', { name: 'Quantità' }) as HTMLInputElement
    await userEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    rerender(<QuantityStepper value={5} unit="pz" onChange={vi.fn()} />)
    expect(field().value).toBe('5')

    await userEvent.type(field(), '9{Escape}')
    await userEvent.click(screen.getByRole('button', { name: /Tocca per modificare/ }))
    expect(field().value).toBe('5')
  })
})

describe('QuantityStepper — accessibilità', () => {
  it('annuncia il valore corrente con aria-live', () => {
    const { container } = render(<QuantityStepper value={2} unit="confezioni" onChange={vi.fn()} />)
    const live = container.querySelector('[aria-live="polite"]')
    expect(live?.textContent).toContain('2')
  })
})

/**
 * Lo stepper impila numero e unità in due `span`, quindi non passa da
 * `formatQuantity` e la v1.11.14 non l'aveva raggiunto: a schermo restava «1 /
 * confezioni». Trovato sul client nativo, che ha lo stesso difetto nello stesso
 * punto (entro-mobile#43).
 */
describe('QuantityStepper — accordo dell’unità', () => {
  it('al singolare dice «confezione», non «confezioni»', () => {
    render(<QuantityStepper value={1} unit="confezioni" onChange={vi.fn()} />)

    expect(screen.getByText('confezione')).toBeTruthy()
    expect(screen.queryByText('confezioni')).toBeNull()
  })

  it('al plurale la lascia com’è', () => {
    render(<QuantityStepper value={2} unit="confezioni" onChange={vi.fn()} />)

    expect(screen.getByText('confezioni')).toBeTruthy()
  })

  it('i simboli non si accordano: «kg» resta «kg» anche a 1', () => {
    render(<QuantityStepper value={1} unit="kg" onChange={vi.fn()} />)

    expect(screen.getByText('kg')).toBeTruthy()
  })

  it('senza unità tratta la quantità come pezzi', () => {
    render(<QuantityStepper value={1} unit={null} onChange={vi.fn()} />)

    expect(screen.getByText('pz')).toBeTruthy()
  })
})
