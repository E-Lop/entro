// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SwipeableCard } from '../SwipeableCard'
import { SwipeableCardProvider } from '@/hooks/useSwipeableCardController'

/**
 * Il suggerimento animato della prima card: 30 px a 2 secondi, ritorno a 2,4 e
 * fine a 2,7. Non deve spostare una card che l'utente sta già usando (#345).
 */

const mobile = vi.hoisted(() => ({ value: true }))
vi.mock('@/hooks/useIsMobile', () => ({ useIsMobile: () => mobile.value }))
vi.mock('@/lib/haptics', () => ({ triggerHaptic: vi.fn() }))

const SEEN_KEY = 'entro_hasSeenSwipeAnimation'
const WIDTH = 400
const OPEN = 360 // la larghezza meno lo spicchio che resta visibile

beforeEach(() => {
  mobile.value = true
  vi.useFakeTimers()
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn() // jsdom non ce l'ha
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, WIDTH, 100))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const deck = (showHintAnimation = true) => (
  <SwipeableCardProvider>
    <SwipeableCard
      id="food-1"
      showHintAnimation={showHintAnimation}
      onDelete={() => {}}
      renderQuickEditor={() => <input aria-label="Quantity" />}
    >
      <div>Food card</div>
    </SwipeableCard>
  </SwipeableCardProvider>
)

const content = () => screen.getByText('Food card')
const offset = () => Number(/translateX\((-?[\d.]+)px\)/.exec(content().parentElement!.style.transform)![1])
const isSeen = () => localStorage.getItem(SEEN_KEY) === 'true'
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))

/** Le posizioni viste nei prossimi `ms`, guardando ogni 50. */
async function offsetsDuring(ms: number) {
  const seen = new Set([offset()])
  for (let passed = 0; passed < ms; passed += 50) {
    await wait(50)
    seen.add(offset())
  }
  return [...seen]
}

function touch(type: 'touchStart' | 'touchMove' | 'touchEnd', dx = 0, dy = 0) {
  const point = { clientX: 200 + dx, clientY: 50 + dy }
  fireEvent[type](content(), { touches: type === 'touchEnd' ? [] : [point], changedTouches: [point] })
}

function drag(dx: number, dy = 0) {
  touch('touchStart')
  touch('touchMove', dx / 2, dy / 2)
  touch('touchMove', dx, dy)
}

function swipe(dx: number, dy = 0) {
  drag(dx, dy)
  touch('touchEnd', dx, dy)
}

describe('suggerimento dello swipe (#345)', () => {
  it('senza gesti si vede una volta, con i suoi tempi, e si segna come visto', async () => {
    const view = render(deck())
    await wait(1999)
    expect(offset()).toBe(0)
    await wait(1)
    expect(offset()).toBe(30)
    await wait(399)
    expect(offset()).toBe(30)
    await wait(1)
    expect(offset()).toBe(0)
    await wait(299)
    expect(isSeen()).toBe(false)
    await wait(1)
    expect(isSeen()).toBe(true)

    view.unmount()
    render(deck())
    expect(await offsetsDuring(4000)).toEqual([0])
  })

  it.each([0, 500, 1900])('card aperta dopo %i ms: resta aperta e ferma, e il suggerimento è visto', async (at) => {
    render(deck())
    await wait(at)
    swipe(150)
    await wait(0)

    expect(isSeen()).toBe(true)
    expect(await offsetsDuring(4000)).toEqual([OPEN])
    expect(screen.getByLabelText('Quantity')).toBeTruthy()
  })

  it.each([
    ['mentre la card è spostata', 2100],
    ['mentre la card torna a posto', 2500],
  ])('card aperta a suggerimento cominciato, %s: resta aperta', async (_, at) => {
    render(deck())
    await wait(at)
    swipe(150)
    await wait(0)

    expect(isSeen()).toBe(true)
    expect(await offsetsDuring(4000)).toEqual([OPEN])
  })

  it.each([120, -120])('card trascinata di %i px quando il suggerimento partirebbe: segue il dito', async (dx) => {
    render(deck())
    await wait(1900)
    drag(dx)

    expect(await offsetsDuring(2000)).toEqual([dx])
    expect(isSeen()).toBe(true)
  })

  it.each([40, -40])('basta uno swipe corto, di %i px, che non apre la card', async (dx) => {
    render(deck())
    await wait(500)
    swipe(dx)
    await wait(300)

    expect(isSeen()).toBe(true)
    expect(await offsetsDuring(4000)).toEqual([0])
  })

  it('card aperta e richiusa prima: nessun suggerimento', async () => {
    render(deck())
    await wait(300)
    swipe(150)
    await wait(400)
    fireEvent.click(content())
    await wait(400)

    expect(await offsetsDuring(4000)).toEqual([0])
  })

  it.each([300, -300])('uno scroll verticale di %i px non lo annulla e non lo segna come visto', async (dy) => {
    render(deck())
    await wait(500)
    swipe(0, dy)
    await wait(1499)
    expect(isSeen()).toBe(false)
    await wait(1)

    expect(offset()).toBe(30)
    await wait(700)
    expect(offset()).toBe(0)
    expect(isSeen()).toBe(true)
  })

  it('un gesto obliquo, più verticale che orizzontale, lo annulla se apre la card', async () => {
    render(deck())
    await wait(500)
    swipe(150, 200)
    await wait(0)

    expect(isSeen()).toBe(true)
    expect(await offsetsDuring(4000)).toEqual([OPEN])
  })

  it('con «riduci movimento» non parte', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    render(deck())

    expect(await offsetsDuring(4000)).toEqual([0])
    expect(isSeen()).toBe(false)
  })

  it('su desktop non parte', async () => {
    mobile.value = false
    render(deck())
    await wait(4000)

    expect(vi.getTimerCount()).toBe(0)
    expect(isSeen()).toBe(false)
  })

  it.each([
    ['prima del suggerimento', 1000, false],
    ['mentre la card è spostata', 2100, true],
    ['mentre la card torna a posto', 2500, true],
  ])('card smontata %s: nessun timer la segue', async (_, at, seen) => {
    const view = render(deck())
    await wait(at)
    view.unmount()

    expect(vi.getTimerCount()).toBe(0)
    // Se il movimento è cominciato l'utente l'ha visto: la prossima card non lo ripete.
    expect(isSeen()).toBe(seen)
  })

  it('una card già aperta che diventa la prima resta aperta, e il suggerimento aspetta che si chiuda', async () => {
    const view = render(deck(false))
    swipe(150)
    await wait(0)
    view.rerender(deck(true))

    expect(await offsetsDuring(4000)).toEqual([OPEN])
    expect(isSeen()).toBe(false)

    fireEvent.click(content())
    await wait(2000)
    expect(offset()).toBe(30)
  })

  it('se a metà la card non è più la prima torna a posto', async () => {
    const view = render(deck())
    await wait(2100)
    view.rerender(deck(false))

    await wait(0)
    expect(offset()).toBe(0)
    expect(content().parentElement!.style.transition).toBe('none')
    expect(isSeen()).toBe(true)
  })

  it('uno swipe su una card che non è più la prima lascia il suggerimento alla nuova', async () => {
    const view = render(deck())
    await wait(500)
    view.rerender(deck(false))
    swipe(40)

    expect(isSeen()).toBe(false)
  })

  it('una card aperta resta aperta se non è più la prima', async () => {
    const view = render(deck())
    await wait(2100)
    swipe(150)
    await wait(300)
    view.rerender(deck(false))

    expect(await offsetsDuring(1000)).toEqual([OPEN])
  })
})
