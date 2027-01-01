// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SwipeableCard } from '../SwipeableCard'
import { SwipeableCardProvider } from '@/hooks/useSwipeableCardController'
import { useSwipeableCard } from '@/hooks/useSwipeableCard'

vi.mock('@/hooks/useIsMobile', () => ({ useIsMobile: () => true }))

const scrollIntoView = vi.fn()

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView // jsdom non ce l'ha
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  )
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  scrollIntoView.mockClear()
})

function TestCard() {
  const { open } = useSwipeableCard('food-1')
  return (
    <>
      <button onClick={open}>Open quick editor</button>
      <SwipeableCard id="food-1" renderQuickEditor={() => <input aria-label="Quantity" />}>
        <div>Food card</div>
      </SwipeableCard>
    </>
  )
}

describe('SwipeableCard', () => {
  it('focuses the quick editor without scrolling the page closed', () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')

    render(
      <SwipeableCardProvider>
        <TestCard />
      </SwipeableCardProvider>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open quick editor' }))

    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    expect(screen.getByLabelText('Quantity')).toBeTruthy()
  })

  it.each([
    ['con un movimento', false, 'smooth'],
    ['senza animazione con «riduci movimento»', true, 'auto'],
  ])('all’apertura porta la card nello schermo, %s', (_, reduce, behavior) => {
    vi.stubGlobal('matchMedia', () => ({ matches: reduce }))
    render(
      <SwipeableCardProvider>
        <TestCard />
      </SwipeableCardProvider>
    )
    expect(scrollIntoView).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Open quick editor' }))

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest', behavior })
  })
})
