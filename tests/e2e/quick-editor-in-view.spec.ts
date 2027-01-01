import { expect, test, type Page } from '@playwright/test'
import { createE2EEmail, deleteE2EUserByEmail } from './helpers/supabase'
import { card, foodName, fullEdit, openDashboardWithFoods, PHONE, scrollWithFinger, swipe } from './helpers/foodCards'

/**
 * Aprendo una card con lo swipe, l'editor rapido resta aperto e finisce tutto
 * nello schermo, ovunque sia la card (#339).
 *
 * Serve il browser: a richiudere la card era lo scroll che parte col fuoco, e
 * jsdom non scorre.
 */

test.use(PHONE)

const COUNT = 6
const TALL = PHONE.viewport.height
const SHORT = 664

let email: string

test.beforeEach(async ({ page }) => {
  email = createE2EEmail()
  await openDashboardWithFoods(page, email, COUNT, 5)
})

test.afterEach(async () => {
  await deleteE2EUserByEmail(email)
})

const numberButton = (page: Page) => page.getByRole('button', { name: /Tocca per modificare/ })

/** Aspetta che la pagina sia ferma, e ridà la sua posizione. */
const settledScroll = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let last = scrollY
        let still = 0
        const tick = () => {
          still = scrollY === last ? still + 1 : 0
          last = scrollY
          if (still >= 20) resolve(scrollY)
          else requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      }),
  )

/**
 * L'editor non ha niente sopra, e così i suoi due bottoni: si guarda un punto ogni
 * 12 px, bordi compresi. Gli avvisi non contano: quello di benvenuto se ne va da solo.
 */
async function expectReachable(page: Page) {
  const editor = fullEdit(page).locator('xpath=ancestor::*[@tabindex="-1"][1]')
  for (const target of [editor, numberButton(page), fullEdit(page)]) {
    await expect(target).toHaveCount(1)
    const covered = await target.evaluate((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect()
      const isClear = (x: number, y: number) =>
        element.contains(
          document.elementsFromPoint(x, y).find((found) => !found.closest('[data-sonner-toaster]')) ?? null,
        )
      const steps = (from: number, to: number) => {
        const count = Math.ceil((to - from) / 12)
        return Array.from({ length: count + 1 }, (_, step) => from + ((to - from) * step) / count)
      }
      return steps(left + 4, right - 4).flatMap((x) =>
        steps(top + 4, bottom - 4).filter((y) => !isClear(x, y)).map((y) => [Math.round(x), Math.round(y)]),
      )
    })
    expect(covered).toEqual([])
  }
}

for (const height of [TALL, SHORT]) {
  for (const [position, index] of [['la prima', 0], ['la seconda', 1], ['l’ultima', COUNT - 1]] as const) {
    test(`${position} card si apre e resta aperta, tutta visibile, con lo schermo alto ${height}`, async ({ page }) => {
      await page.setViewportSize({ width: PHONE.viewport.width, height })
      await swipe(card(page, foodName(index)), 200)
      await settledScroll(page)
      await expectReachable(page)
    })
  }
}

test('una card coperta in parte dall’intestazione scende sotto', async ({ page }) => {
  await page.setViewportSize({ width: PHONE.viewport.width, height: SHORT })
  await card(page, foodName(2)).evaluate((element) => scrollBy(0, element.getBoundingClientRect().top + 60))
  await swipe(card(page, foodName(2)), 200)
  await settledScroll(page)
  await expectReachable(page)
})

test('resta aperta anche dove il browser scorre comunque al fuoco', async ({ page }) => {
  // Chrome su Android non conosce `preventScroll` (crbug.com/41453122).
  await page.evaluate(() => {
    const focus = HTMLElement.prototype.focus
    HTMLElement.prototype.focus = function () {
      focus.call(this)
    }
  })
  await swipe(card(page, foodName(1)), 200)
  await settledScroll(page)
  await expectReachable(page)
})

test('se è già tutta visibile la pagina non si muove', async ({ page }) => {
  // A 839 il pulsante «+» copre un angolo della prima card.
  await page.setViewportSize({ width: PHONE.viewport.width, height: 1000 })
  const before = await settledScroll(page)
  await swipe(card(page, foodName(0)), 200)
  await expect(fullEdit(page)).toBeVisible()
  expect(await settledScroll(page)).toBe(before)
})

test('su uno schermo largo, dove il pulsante «+» non c’è, la pagina non si muove', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 1000 })
  // Lo schermo finisce poco sotto la card, che è tutta visibile: quanto è alta
  // dipende dai caratteri del sistema.
  const bottom = await card(page, foodName(0))
    .locator('xpath=ancestor::*[contains(@class, "overflow-hidden")][last()]')
    .evaluate((element) => element.getBoundingClientRect().bottom)
  await page.setViewportSize({ width: 700, height: Math.ceil(bottom) + 8 })
  const before = await settledScroll(page)
  await swipe(card(page, foodName(0)), 200)
  await expect(fullEdit(page)).toBeVisible()
  expect(await settledScroll(page)).toBe(before)
})

test('dopo un’apertura che ha spostato la pagina, scorrere con il dito chiude la card', async ({ page }) => {
  await swipe(card(page, foodName(1)), 200)
  expect(await settledScroll(page)).toBeGreaterThan(0)
  await expect(fullEdit(page)).toBeVisible()
  await scrollWithFinger(page, 120)
  await expect(fullEdit(page)).toHaveCount(0)
})

test('scorrere con il dito mentre la pagina si sta ancora spostando chiude la card', async ({ page }) => {
  await swipe(card(page, foodName(COUNT - 1)), 200)
  await expect(fullEdit(page)).toHaveCount(1)
  await scrollWithFinger(page, -200)
  await expect(fullEdit(page)).toHaveCount(0)
})

test('toccare il numero lascia la card aperta', async ({ page }) => {
  await page.setViewportSize({ width: PHONE.viewport.width, height: SHORT })
  await swipe(card(page, foodName(1)), 200)
  await settledScroll(page)
  await numberButton(page).tap()
  await expect(page.getByRole('spinbutton', { name: 'Quantità' })).toBeFocused()
  await settledScroll(page)
  await expect(fullEdit(page)).toBeVisible()
})

test('scrivere il numero con la tastiera aperta non chiude la card', async ({ page }) => {
  await swipe(card(page, foodName(1)), 200)
  await settledScroll(page)
  await numberButton(page).tap()
  const input = page.getByRole('spinbutton', { name: 'Quantità' })
  await expect(input).toBeFocused()
  // La tastiera del telefono lascia meno spazio alla pagina: il campo finisce fuori.
  await page.setViewportSize({ width: PHONE.viewport.width, height: 400 })
  await input.selectText()
  await page.keyboard.type('12')
  await settledScroll(page)
  await expect(input).toHaveValue('12')
})
