import { expect, test, type Page } from '@playwright/test'
import { adminClient, createE2EEmail, deleteE2EUserByEmail } from './helpers/supabase'
import { card, foodName, fullEdit, openDashboardWithFoods, PHONE, scrollWithFinger, swipe } from './helpers/foodCards'

/**
 * L'editor rapido della quantità salva il numero che si sta scrivendo, comunque
 * si chiuda la card, e «Modifica completa» apre il form con quel numero (#338).
 *
 * Serve il browser: la perdita dipende da quando arriva il `blur`, che jsdom
 * non riproduce, e dalla cache di React Query letta dalla dashboard vera.
 * Ogni esito si rilegge dal database: la card mostra la cache ottimistica.
 */

test.use(PHONE)

const TARGET = foodName(0)
const OTHER = foodName(1)
const START = 5

let email: string
let userId: string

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
  userId = await openDashboardWithFoods(page, email, 4, START)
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
    await typeDraft(page, '13')
    await swipe(card(page, OTHER), 200)
    await expectStoredQuantity(13)
    await expect(page.getByRole('paragraph').filter({ hasText: OTHER })).toBeVisible()
  })

  test('scorrendo la pagina', async ({ page }) => {
    await typeDraft(page, '14')
    await scrollWithFinger(page, 120)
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
