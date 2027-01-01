// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SwipeableCardProvider } from '../useSwipeableCardController'
import { useSwipeableCard } from '../useSwipeableCard'

afterEach(cleanup)

function Consumer({ id }: { id: string }) {
  const { isOpen, open } = useSwipeableCard(id)
  return (
    <div>
      <button onClick={open}>open-{id}</button>
      <span data-testid={`state-${id}`}>{isOpen ? 'open' : 'closed'}</span>
    </div>
  )
}

function renderList() {
  return render(
    <SwipeableCardProvider>
      <Consumer id="A" />
      <Consumer id="B" />
    </SwipeableCardProvider>,
  )
}

const state = (id: string) => screen.getByTestId(`state-${id}`).textContent

describe('useSwipeableCardController — una sola card aperta', () => {
  it('apre A', async () => {
    renderList()
    await userEvent.click(screen.getByText('open-A'))
    expect(state('A')).toBe('open')
    expect(state('B')).toBe('closed')
  })

  it('aprire B chiude A', async () => {
    renderList()
    await userEvent.click(screen.getByText('open-A'))
    await userEvent.click(screen.getByText('open-B'))
    expect(state('A')).toBe('closed')
    expect(state('B')).toBe('open')
  })
})

describe('useSwipeableCardController — chiusura allo scroll', () => {
  const key = (name: string): [string, () => void] => [
    `il tasto «${name}»`,
    () => fireEvent.keyDown(window, { key: name }),
  ]
  it.each<[string, () => void]>([
    ['un dito che si muove', () => fireEvent.touchMove(window)],
    ['la rotella', () => fireEvent.wheel(window)],
    ...['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].map(key),
  ])('lo scroll che segue %s chiude la card aperta', async (_, gesture) => {
    renderList()
    await userEvent.click(screen.getByText('open-A'))
    gesture()
    expect(state('A')).toBe('open')
    fireEvent.scroll(window)
    expect(state('A')).toBe('closed')
  })

  it('uno scroll che non viene da un gesto la lascia aperta', async () => {
    renderList()
    await userEvent.click(screen.getByText('open-A'))
    fireEvent.scroll(window)
    expect(state('A')).toBe('open')
  })

  it.each(['1', 'ArrowUp'])('il tasto «%s» premuto in un campo non conta come gesto', async (key) => {
    renderList()
    render(<input aria-label="Quantità" />)
    await userEvent.click(screen.getByText('open-A'))
    fireEvent.keyDown(screen.getByLabelText('Quantità'), { key })
    fireEvent.scroll(window)
    expect(state('A')).toBe('open')
  })

  it('un tasto che non scorre non conta come gesto', async () => {
    renderList()
    await userEvent.click(screen.getByText('open-A'))
    fireEvent.keyDown(window, { key: 'Tab' })
    fireEvent.scroll(window)
    expect(state('A')).toBe('open')
  })

  it('il gesto fatto prima di aprire la card non conta', async () => {
    renderList()
    fireEvent.touchMove(window)
    await userEvent.click(screen.getByText('open-A'))
    fireEvent.scroll(window)
    expect(state('A')).toBe('open')
  })

  it('il gesto fatto con un’altra card aperta non conta', async () => {
    renderList()
    await userEvent.click(screen.getByText('open-A'))
    fireEvent.touchMove(window)
    await userEvent.click(screen.getByText('open-B'))
    fireEvent.scroll(window)
    expect(state('B')).toBe('open')
  })
})

describe('useSwipeableCard — fallback senza provider', () => {
  it('gestisce lo stato localmente quando non c\'è provider', async () => {
    render(<Consumer id="solo" />)
    expect(state('solo')).toBe('closed')
    await userEvent.click(screen.getByText('open-solo'))
    expect(state('solo')).toBe('open')
  })
})
