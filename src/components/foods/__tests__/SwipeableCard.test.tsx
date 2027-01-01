// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SwipeableCard } from '../SwipeableCard'
import { SwipeableCardProvider } from '@/hooks/useSwipeableCardController'
import { useSwipeableCard } from '@/hooks/useSwipeableCard'

vi.mock('@/hooks/useIsMobile', () => ({ useIsMobile: () => true }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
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
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      }
    )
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
})
