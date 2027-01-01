import { devices, expect, test, type Locator, type Page } from '@playwright/test'
import {
  adminClient,
  createE2EEmail,
  createE2EUser,
  createListForUser,
  deleteE2EUserByEmail,
  E2E_PASSWORD,
  seedFoods,
} from './helpers/supabase'

/**
 * L'editor rapido della quantità salva il numero che si sta scrivendo, comunque
 * si chiuda la card, e «Modifica completa» apre il form con quel numero (#338).
 *
 * Serve il browser: la perdita dipende da quando arriva il `blur`, che jsdom
 * non riproduce, e dalla cache di React Query letta dalla dashboard vera.
 * Ogni esito si rilegge dal database: la card mostra la cache ottimistica.
 */

// Solo ciò che serve al tocco: `defaultBrowserType` in un `test.use` a livello
// di file obbligherebbe a un worker nuovo.
const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices['Pixel 7']
test.use({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch })

const TARGET = 'Food E2E 0'
const OTHER = 'Food E2E 1'
const START = 5

let email: string
let userId: string

/**
 * Uno swipe orizzontale con gli eventi che `react-swipeable` ascolta. Sono
 * sintetici: Playwright ha il tocco singolo, non il trascinamento.
 */
async function swipe(target: Locator, distance: number) {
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

const card = (page: Page, name: string) => page.getByRole('heading', { name })
const fullEdit = (page: Page) => page.getByRole('button', { name: 'Modifica completa' })

async function typeDraft(page: Page, text: string) {
  await page.getByRole('button', { name: /Tocca per modificare/ }).tap()
  const input = page.getByRole('spinbutton', { name: 'Quantità' })
  await expect(input).toBeFocused()
  await input.fill(text)
}

async function storedFood() {
  const { data, error } = await adminClient
    .from('foods')
    .select('quantity, notes')
    .eq('user_id', userId)
    .eq('name', TARGET)
    .single()
  if (error) throw new Error(`Impossibile rileggere l'alimento: ${error.message}`)
  return data
}

const expectStoredQuantity = (quantity: number) =>
  expect.poll(async () => (await storedFood()).quantity, { timeout: 5_000 }).toBe(quantity)

test.beforeEach(async ({ page }) => {
  email = createE2EEmail()
  const user = await createE2EUser(email, E2E_PASSWORD)
  userId = user.id
  await seedFoods(await createListForUser(userId), userId, 4)
  const { data, error } = await adminClient
    .from('foods')
    .update({ quantity: START, quantity_unit: 'confezioni' })
    .eq('user_id', userId)
    .select('id')
  expect(error ?? data?.length).toBe(4)
  // Scadono tutti lo stesso giorno, e l'ordine in lista sarebbe casuale: la card
  // del test deve stare in cima, o aprendola la pagina scorre e la richiude (#339).
  for (const [name, expiry_date] of [[TARGET, '2020-01-01'], [OTHER, '2020-01-02']]) {
    const { error } = await adminClient.from('foods').update({ expiry_date }).eq('user_id', userId).eq('name', name)
    expect(error).toBeNull()
  }

  // Il suggerimento animato sposta la prima card mentre il test la tocca.
  await page.addInitScript(() => localStorage.setItem('entro_hasSeenSwipeAnimation', 'true'))
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.locator('input[name="password"]').fill(E2E_PASSWORD)
  await page.getByRole('button', { name: 'Accedi' }).click()
  await expect(card(page, TARGET)).toBeVisible()
  await swipe(card(page, TARGET), 200)
  await expect(fullEdit(page)).toBeVisible()
})

test.afterEach(async () => {
  await deleteE2EUserByEmail(email)
})

test.describe('chiudere la card mentre si scrive un numero lo salva', () => {
  test('con lo swipe di chiusura', async ({ page }) => {
    await typeDraft(page, '11')
    await swipe(card(page, TARGET), -150)
    await expect(fullEdit(page)).toHaveCount(0)
    await expectStoredQuantity(11)
  })

  // Il decimale non si scrive con la virgola: in un campo `number` la converte il
  // browser, e Chromium su Linux la scarta con qualsiasi lingua («2,5» diventa 25).
  test('con un decimale', async ({ page }) => {
    await typeDraft(page, '2.5')
    await swipe(card(page, TARGET), -150)
    await expect(fullEdit(page)).toHaveCount(0)
    await expectStoredQuantity(2.5)
  })

  test('aprendo un’altra card', async ({ page }) => {
    // Se la seconda card non si vede tutta, aprirla fa scorrere la pagina e la richiude (#339).
    await page.setViewportSize({ width: viewport.width, height: 1400 })
    await typeDraft(page, '13')
    await swipe(card(page, OTHER), 200)
    await expectStoredQuantity(13)
    await expect(page.getByRole('paragraph').filter({ hasText: OTHER })).toBeVisible()
  })

  test('scorrendo la pagina', async ({ page }) => {
    await typeDraft(page, '14')
    await page.evaluate(() => window.scrollBy(0, 200))
    await expect(fullEdit(page)).toHaveCount(0)
    await expectStoredQuantity(14)
  })
})

test.describe('«Modifica completa» apre il form con la quantità nuova', () => {
  const formQuantity = (page: Page) => page.getByRole('dialog').locator('input[name="quantity"]')

  test('con il numero che si sta scrivendo, e il form non risulta modificato', async ({ page }) => {
    await typeDraft(page, '15')
    await fullEdit(page).tap()
    await expect(formQuantity(page)).toHaveValue('15')
    await expectStoredQuantity(15)

    // Nessuna conferma: con il form «sporco» qui comparirebbe un avviso.
    await expect(formQuantity(page)).toBeEnabled()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('dopo «+», e salvare il form con una nota non riporta quella vecchia', async ({ page }) => {
    await page.getByRole('button', { name: 'Aumenta quantità' }).tap()
    await fullEdit(page).tap()
    await expect(formQuantity(page)).toHaveValue(String(START + 1))

    const dialog = page.getByRole('dialog')
    await dialog.locator('[aria-controls="section-details"]').tap()
    await dialog.getByLabel('Note').fill('Aperto oggi')
    await dialog.getByRole('button', { name: 'Salva modifiche' }).tap()
    await expect(dialog).toHaveCount(0)

    await expect.poll(storedFood, { timeout: 5_000 }).toEqual({ quantity: START + 1, notes: 'Aperto oggi' })
  })
})
