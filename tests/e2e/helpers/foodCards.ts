import { devices, expect, type Locator, type Page } from '@playwright/test'
import { adminClient, createE2EUser, createListForUser, E2E_PASSWORD, seedFoods } from './supabase'

/** Le card degli alimenti su un telefono: accesso, ordine noto e gesti. */

// Solo ciò che serve al tocco: `defaultBrowserType` in un `test.use` a livello
// di file obbligherebbe a un worker nuovo.
const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices['Pixel 7']
export const PHONE = { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch }

export const foodName = (index: number) => `Food E2E ${index}`

export const card = (page: Page, name: string) => page.getByRole('heading', { name })
export const fullEdit = (page: Page) => page.getByRole('button', { name: 'Modifica completa' })

/**
 * Utente nuovo con `count` alimenti, e la dashboard aperta. Gli alimenti di
 * `seedFoods` scadono lo stesso giorno e l'ordine in lista sarebbe casuale: qui
 * ognuno ha la sua data, quindi la card 0 è la prima.
 *
 * Il suggerimento animato è spento, perché sposta la prima card mentre il test la
 * tocca: `swipeHint` lo lascia acceso, come la prima volta che si usa l'app.
 */
export async function openDashboardWithFoods(
  page: Page,
  email: string,
  count: number,
  quantity: number,
  { swipeHint = false } = {},
) {
  const { id: userId } = await createE2EUser(email, E2E_PASSWORD)
  await seedFoods(await createListForUser(userId), userId, count)
  for (let index = 0; index < count; index++) {
    const { data, error } = await adminClient
      .from('foods')
      .update({ quantity, quantity_unit: 'confezioni', expiry_date: `2020-01-${String(index + 1).padStart(2, '0')}` })
      .eq('user_id', userId)
      .eq('name', foodName(index))
      .select('id')
    expect(error ?? data?.length).toBe(1)
  }

  if (!swipeHint) {
    await page.addInitScript(() => localStorage.setItem('entro_hasSeenSwipeAnimation', 'true'))
  }
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.locator('input[name="password"]').fill(E2E_PASSWORD)
  await page.getByRole('button', { name: 'Accedi' }).click()
  await expect(card(page, foodName(0))).toBeVisible()
  return userId
}

/**
 * Uno swipe orizzontale con gli eventi che `react-swipeable` ascolta. Sono
 * sintetici: Playwright ha il tocco singolo, non il trascinamento.
 */
export async function swipe(target: Locator, distance: number) {
  await target.evaluate(async (element, distance) => {
    const box = element.getBoundingClientRect()
    const y = box.top + box.height / 2
    const start = distance > 0 ? box.left + 20 : Math.min(box.right, innerWidth) - 10
    const fire = (type: string, x: number) => {
      const touch = { clientX: x, clientY: y, identifier: 1, target: element }
      const event = new Event(type, { bubbles: true, cancelable: true })
      Object.assign(event, { touches: type === 'touchend' ? [] : [touch], changedTouches: [touch] })
      element.dispatchEvent(event)
    }
    fire('touchstart', start)
    for (let step = 1; step <= 8; step++) {
      fire('touchmove', start + (distance * step) / 8)
      await new Promise((resolve) => setTimeout(resolve, 16))
    }
    fire('touchend', start + distance)
  }, distance)
}

/**
 * Un dito che scorre la pagina davvero, con gli eventi di tocco del browser.
 * `distance` positiva porta verso il basso. Il dito parte da `start`, o dal centro
 * dello schermo. Il comando è di Chromium; quello che fa
 * tutto il gesto da solo, `Input.synthesizeScrollGesture`, su Linux non muove la pagina.
 */
export async function scrollWithFinger(page: Page, distance: number, start?: Locator) {
  const { width, height } = page.viewportSize()!
  const box = start ? (await start.boundingBox())! : { x: 0, y: 0, width, height }
  const client = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', moved = 0) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + box.width / 2, y: box.y + box.height / 2 - moved }],
    })
  const before = await page.evaluate(() => scrollY)
  await touch('touchStart')
  for (let step = 1; step <= 10; step++) {
    await touch('touchMove', (distance * step) / 10)
    await page.waitForTimeout(16)
  }
  await touch('touchEnd')
  await client.detach()
  // Se il gesto non muove la pagina il test non prova niente: lo dice qui.
  await expect.poll(() => page.evaluate(() => scrollY)).not.toBe(before)
}
