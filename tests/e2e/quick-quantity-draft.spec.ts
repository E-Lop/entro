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

test.describe('se il salvataggio fallisce, l’editor torna alla quantità del database (#342)', () => {
  const editorShows = (page: Page, quantity: number) =>
    expect(page.getByRole('button', { name: `Quantità: ${quantity} confezioni. Tocca per modificare` })).toBeVisible()

  /** Rifiuta la prima scrittura sugli alimenti, lascia passare le altre, e le conta tutte. */
  async function rejectFirstWrite(page: Page) {
    const writes: unknown[] = []
    await page.route('**/rest/v1/foods?id=*', (route) => {
      if (route.request().method() !== 'PATCH') return route.continue()
      writes.push(route.request().postDataJSON())
      return writes.length === 1
        ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"x","code":"XX000"}' })
        : route.continue()
    })
    return writes
  }

  async function failToSave(page: Page, text: string) {
    const writes = await rejectFirstWrite(page)
    await typeDraft(page, text)
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-sonner-toast][data-type="error"]')).toBeVisible()
    await editorShows(page, START)
    return writes
  }

  test('e lo stesso numero riscritto si salva', async ({ page }) => {
    const writes = await failToSave(page, '12')
    expect((await storedFood()).quantity).toBe(START)

    await typeDraft(page, '12')
    await page.keyboard.press('Enter')
    await expectStoredQuantity(12)
    await editorShows(page, 12)
    expect(writes).toEqual([{ quantity: 12 }, { quantity: 12 }])
  })

  test('e «Modifica completa» apre il form con quella, senza ripetere la scrittura', async ({ page }) => {
    const writes = await failToSave(page, '12')
    await fullEdit(page).tap()
    await expect(page.getByRole('dialog').locator('input[name="quantity"]')).toHaveValue(String(START))
    expect(writes).toEqual([{ quantity: 12 }])
    expect((await storedFood()).quantity).toBe(START)
  })
})

/**
 * La rilettura che segue la prima scrittura riportava la lista al 6 con il 7
 * ancora in viaggio. L'editor riaperto si fidava della lista, e salvando il form
 * il 6 tornava nel database (#343).
 */
test('riaprendo la card con due salvataggi in viaggio, il form ha l’ultima quantità', async ({ page }) => {
  // Realtime, quando si collega, rilegge la lista per conto suo (#349): qui non si collega.
  await page.routeWebSocket('**/realtime/**', () => {})
  const loaded = page.waitForResponse((response) => response.url().includes('/rest/v1/foods?select='))
  await page.reload()
  await loaded // la card arriva prima, dalla cache
  await swipe(card(page, TARGET), 200)
  await expect(fullEdit(page)).toBeVisible()

  const plus = page.getByRole('button', { name: 'Aumenta quantità' })
  const release: (() => void)[] = []
  let reads = 0
  await page.route('**/rest/v1/foods?*', async (route) => {
    const method = route.request().method()
    if (method === 'GET') reads++
    // Le prime due scritture restano in viaggio finché il test non le lascia andare.
    if (method === 'PATCH' && release.length < 2) await new Promise<void>((resolve) => release.push(resolve))
    await route.continue()
  })

  await plus.tap()
  await expect.poll(() => release.length).toBe(1)
  await plus.tap()
  await swipe(card(page, TARGET), -150)
  await expect(fullEdit(page)).toHaveCount(0)
  await expect(page.getByText(`(${START + 2} confezioni)`)).toBeVisible()

  release[0]()
  await expect.poll(() => release.length).toBe(2)
  await page.waitForTimeout(500) // il tempo in cui la rilettura arrivava
  expect(reads).toBe(0)
  await swipe(card(page, TARGET), 200)
  await fullEdit(page).tap()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('input[name="quantity"]')).toHaveValue(String(START + 2))

  release[1]()
  await expectStoredQuantity(START + 2)
  await dialog.locator('[aria-controls="section-details"]').tap()
  await dialog.getByLabel('Note').fill('Aperto oggi')
  await dialog.getByRole('button', { name: 'Salva modifiche' }).tap()
  await expect(dialog).toHaveCount(0)

  await expect.poll(storedFood, { timeout: 5_000 }).toEqual({ quantity: START + 2, notes: 'Aperto oggi' })
  await expect.poll(() => reads).toBeGreaterThan(0)
})

/**
 * La lista si rilegge anche quando un altro membro cambia qualcosa. Con un
 * salvataggio in viaggio la rilettura riportava la quantità di prima, e salvando
 * il form quella tornava nel database (#349). Qui Realtime è acceso.
 */
test('una rilettura da Realtime con un salvataggio in viaggio non riporta la quantità vecchia', async ({ page }) => {
  const release: (() => void)[] = []
  await page.route('**/rest/v1/foods?id=*', async (route) => {
    if (route.request().method() === 'PATCH' && !release.length) await new Promise<void>((resolve) => release.push(resolve))
    await route.continue()
  })

  await page.getByRole('button', { name: 'Aumenta quantità' }).tap()
  await swipe(card(page, TARGET), -150)
  await expect(fullEdit(page)).toHaveCount(0)
  await expect.poll(() => release.length).toBe(1)

  // Un cambiamento fatto altrove arriva in lista: la rilettura c'è stata. Si
  // ripete perché il canale può non essere ancora collegato.
  let elsewhere = 20
  await expect(async () => {
    elsewhere++
    const { error } = await adminClient.from('foods').update({ quantity: elsewhere }).eq('user_id', userId).eq('name', OTHER)
    expect(error).toBeNull()
    await expect(page.getByText(`(${elsewhere} confezioni)`)).toBeVisible({ timeout: 1_000 })
  }).toPass({ timeout: 15_000 })
  expect((await storedFood()).quantity).toBe(START)
  await expect(page.getByText(`(${START + 1} confezioni)`)).toBeVisible()

  await swipe(card(page, TARGET), 200)
  await fullEdit(page).tap()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('input[name="quantity"]')).toHaveValue(String(START + 1))

  release[0]()
  await expectStoredQuantity(START + 1)
  await dialog.locator('[aria-controls="section-details"]').tap()
  await dialog.getByLabel('Note').fill('Aperto oggi')
  await dialog.getByRole('button', { name: 'Salva modifiche' }).tap()
  await expect(dialog).toHaveCount(0)
  await expect.poll(storedFood, { timeout: 5_000 }).toEqual({ quantity: START + 1, notes: 'Aperto oggi' })
})

/**
 * La seconda modifica ricordava come valore di prima quello della prima, mai salvato:
 * fallite tutte e due, la card restava lì, e riscrivere quel numero non faceva partire
 * niente (#346). La rilettura non risponde, altrimenti correggerebbe tutto lei.
 */
test('rifiutate due modifiche di fila, la card torna alla quantità del database', async ({ page }) => {
  const release: (() => void)[] = []
  await page.route('**/rest/v1/foods?*', async (route) => {
    const method = route.request().method()
    if (method === 'GET') return // resta senza risposta
    if (method !== 'PATCH' || release.length === 2) return route.continue()
    await new Promise<void>((resolve) => release.push(resolve))
    await route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"x","code":"XX000"}' })
  })
  const editor = (quantity: number) =>
    page.getByRole('button', { name: `Quantità: ${quantity} confezioni. Tocca per modificare` })

  const inList = (quantity: number) => expect(page.getByText(`(${quantity} confezioni)`)).toBeVisible()

  const plus = page.getByRole('button', { name: 'Aumenta quantità' })
  await plus.tap()
  await expect.poll(() => release.length).toBe(1)
  await plus.tap()
  // Chiudere la card mette in coda la seconda senza aspettare la pausa dell'editor.
  await swipe(card(page, TARGET), -150)
  await expect(fullEdit(page)).toHaveCount(0)
  await inList(START + 2)

  release[0]()
  await expect.poll(() => release.length).toBe(2)
  await inList(START + 2)
  release[1]()
  await expect(page.locator('[data-sonner-toast][data-type="error"]')).toHaveCount(2)
  await swipe(card(page, TARGET), 200)
  await expect(editor(START)).toBeVisible()
  expect((await storedFood()).quantity).toBe(START)

  await typeDraft(page, String(START + 1))
  await page.keyboard.press('Enter')
  await expectStoredQuantity(START + 1)
  await expect(editor(START + 1)).toBeVisible()
})

/**
 * Dopo un salvataggio riuscito l'editor restava sul proprio numero anche se un altro
 * dispositivo lo cambiava: «+» partiva da lì, e l'altro valore andava perso (#348).
 * Qui Realtime è acceso, ed è lui a portare il cambiamento.
 */
test('con l’editor aperto, una quantità cambiata altrove si vede e «+» parte da quella', async ({ page }) => {
  const editor = (quantity: number) =>
    page.getByRole('button', { name: `Quantità: ${quantity} confezioni. Tocca per modificare` })
  const plus = page.getByRole('button', { name: 'Aumenta quantità' })

  await plus.tap()
  await expectStoredQuantity(START + 1)
  await expect(editor(START + 1)).toBeVisible()

  // Si ripete: per 2 secondi dopo un salvataggio proprio l'app ignora gli eventi di
  // quell'alimento, e il canale può non essere ancora collegato.
  let elsewhere = 20
  await expect(async () => {
    elsewhere++
    const { error } = await adminClient.from('foods').update({ quantity: elsewhere }).eq('user_id', userId).eq('name', TARGET)
    expect(error).toBeNull()
    await expect(editor(elsewhere)).toBeVisible({ timeout: 1_000 })
  }).toPass({ timeout: 15_000 })

  await plus.tap()
  await expect(editor(elsewhere + 1)).toBeVisible()
  await expectStoredQuantity(elsewhere + 1)
})
