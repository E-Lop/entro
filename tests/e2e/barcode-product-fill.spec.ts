import { expect, test, type Page } from '@playwright/test'
import {
  createE2EEmail,
  createE2EUser,
  createListForUser,
  deleteE2EUserByEmail,
  signInAsUser,
  E2E_PASSWORD,
} from './helpers/supabase'

/**
 * La scansione riempie solo i campi vuoti (#327), dalla fotocamera alla riga.
 *
 * I test del form simulano lo scanner; qui lo scanner è quello vero, che legge
 * un EAN-13 disegnato in una fotocamera finta. Open Food Facts è intercettato:
 * i suoi dati cambiano, e la prova non deve dipendere da quelli.
 */

const PEAS = '8000000000019'
const BISCUITS = '8000000000026'

const PRODUCTS: Record<string, object> = {
  [PEAS]: {
    product_name: 'Piselli',
    brands: 'Orto',
    categories_tags: ['en:frozen-foods'],
    product_quantity: 450,
    product_quantity_unit: 'g',
  },
  [BISCUITS]: { product_name: 'Biscotti', categories_tags: ['en:snacks'] },
}

/** Al posto della fotocamera, un canvas con il codice in `window.barcodeInView`. */
function fakeCamera() {
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
  const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
  const invert = (bits: string) => bits.replace(/[01]/g, (b) => (b === '0' ? '1' : '0'))
  const right = (digit: number) => invert(L[digit])
  const g = (digit: number) => [...right(digit)].reverse().join('')

  const modules = (code: string) => {
    const digits = [...code].map(Number)
    const left = digits.slice(1, 7).map((d, i) => (PARITY[digits[0]][i] === 'L' ? L[d] : g(d)))
    return `101${left.join('')}01010${digits.slice(7).map(right).join('')}101`
  }

  navigator.mediaDevices.getUserMedia = async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 480
    const ctx = canvas.getContext('2d')!
    const draw = () => {
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = 'black'
      const code = (window as unknown as { barcodeInView: string }).barcodeInView
      ;[...modules(code)].forEach((value, i) => {
        if (value === '1') ctx.fillRect(130 + i * 4, 120, 4, 240)
      })
    }
    draw()
    setInterval(draw, 100)
    return canvas.captureStream(10)
  }
}

/** Scansiona, e torna quando Open Food Facts ha risposto. */
async function scanUntilResponse(page: Page, code: string) {
  await page.evaluate((value) => {
    ;(window as unknown as { barcodeInView: string }).barcodeInView = value
  }, code)
  const lookup = page.waitForResponse((response) => response.url().endsWith(`/product/${code}`))
  await page.getByRole('button', { name: 'Scansiona Barcode' }).click()
  await lookup
}

async function scan(page: Page, code: string) {
  await scanUntilResponse(page, code)
  await expect(page.getByRole('button', { name: 'Scansiona Barcode' })).toBeEnabled()
}

test.describe('la scansione e i campi del form', () => {
  let email: string

  test.beforeEach(async ({ page }) => {
    email = createE2EEmail()
    const user = await createE2EUser(email, E2E_PASSWORD)
    await createListForUser(user.id)

    await page.addInitScript(fakeCamera)
    await page.route('https://world.openfoodfacts.org/**', (route) => {
      const product = PRODUCTS[route.request().url().split('/').pop()!]
      return route.fulfill({
        status: product ? 200 : 404,
        headers: { 'access-control-allow-origin': '*' },
        json: product ? { status: 'success', product } : { result: { id: 'product_not_found' } },
      })
    })

    await page.goto('/login')
    await page.getByLabel('Email').fill(email)
    await page.locator('input[name="password"]').fill(E2E_PASSWORD)
    await page.getByRole('button', { name: 'Accedi' }).click()
    await page.getByRole('button', { name: 'Alimento' }).first().click()
    await expect(page.getByRole('dialog', { name: 'Aggiungi Nuovo Alimento' })).toBeVisible()
  })

  test.afterEach(async () => {
    await deleteE2EUserByEmail(email)
  })

  /** Salva, e rilegge la riga con l'accesso dell'utente. */
  async function saveAndRead(page: Page) {
    const dialog = page.getByRole('dialog', { name: 'Aggiungi Nuovo Alimento' })
    await dialog.getByLabel('Data di scadenza *').fill('2030-01-04')
    await dialog.getByRole('button', { name: 'Aggiungi alimento' }).click()
    await expect(dialog).toBeHidden({ timeout: 15_000 })

    const client = await signInAsUser(email, E2E_PASSWORD)
    const { data, error } = await client
      .from('foods')
      .select('name, storage_location, quantity, quantity_unit, notes, barcode, expiry_date, categories(name)')
    expect(error).toBeNull()
    expect(data).toHaveLength(1)
    return data![0]
  }

  test('il nome già scritto resta, e la riga ha il resto dal prodotto', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Aggiungi Nuovo Alimento' })
    await dialog.getByLabel('Nome *').fill('I miei piselli')
    await scan(page, PEAS)

    await expect(dialog.getByLabel('Quantità')).toHaveValue('450')
    await expect(dialog.getByLabel('Unità')).toHaveValue('g')
    await expect(dialog.getByRole('link', { name: 'Open Food Facts' })).toBeVisible()
    // Il numero cambia, l'unità compilata resta.
    await dialog.getByLabel('Quantità').fill('300')
    await expect(dialog.getByLabel('Unità')).toHaveValue('g')

    expect(await saveAndRead(page)).toEqual({
      name: 'I miei piselli',
      storage_location: 'freezer',
      quantity: 300,
      quantity_unit: 'g',
      notes: 'Marca: Orto',
      barcode: PEAS,
      expiry_date: '2030-01-04',
      categories: { name: 'frozen' },
    })
  })

  test('due scansioni di fila: nella riga c’è solo il secondo prodotto', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Aggiungi Nuovo Alimento' })
    await scan(page, PEAS)
    await expect(dialog.getByLabel('Nome *')).toHaveValue('Orto Piselli')
    await scan(page, BISCUITS)
    await expect(dialog.getByLabel('Nome *')).toHaveValue('Biscotti')

    expect(await saveAndRead(page)).toEqual({
      name: 'Biscotti',
      storage_location: 'pantry',
      quantity: null,
      quantity_unit: null,
      notes: null,
      barcode: BISCUITS,
      expiry_date: '2030-01-04',
      categories: { name: 'snacks' },
    })
  })

  test('scansione e poi chiusura: il form chiede conferma', async ({ page }) => {
    await scan(page, PEAS)
    await page.keyboard.press('Escape')

    await expect(page.getByText('Scartare le modifiche?')).toBeVisible()
  })

  /**
   * #331: i dati erano già a schermo, ma il form lo diceva alla guardia solo
   * dopo il disegno della pagina, e un Esc in quell'intervallo lo chiudeva
   * senza conferma. Un tasto di Playwright arriva quasi sempre più tardi: qui
   * Esc parte dalla pagina, appena il pulsante torna attivo.
   */
  test('Esc appena arrivano i dati: il form chiede conferma e non li perde', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Aggiungi Nuovo Alimento' })
    await page.evaluate(() => {
      let searching = false
      const observer = new MutationObserver(() => {
        const button = [...document.querySelectorAll('button')].find((candidate) =>
          /Scansiona Barcode|Caricamento dati prodotto/.test(candidate.textContent ?? '')
        )
        if (button?.disabled) searching = true
        if (!searching || !button || button.disabled) return
        observer.disconnect()
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
        )
      })
      observer.observe(document.body, { subtree: true, childList: true, attributes: true })
    })
    await scanUntilResponse(page, PEAS)

    const confirm = page.getByRole('alertdialog', { name: 'Scartare le modifiche?' })
    await expect(confirm).toBeVisible()
    await confirm.getByRole('button', { name: 'Annulla' }).click()
    await expect(dialog.getByLabel('Nome *')).toHaveValue('Orto Piselli')

    await page.keyboard.press('Escape')
    await confirm.getByRole('button', { name: 'Scarta' }).click()
    await expect(dialog).toBeHidden()
  })

  test('un form non toccato si chiude senza conferma', async ({ page }) => {
    await page.keyboard.press('Escape')

    await expect(page.getByRole('dialog', { name: 'Aggiungi Nuovo Alimento' })).toBeHidden()
    await expect(page.getByText('Scartare le modifiche?')).toBeHidden()
  })
})
