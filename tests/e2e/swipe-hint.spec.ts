import { expect, test, type Page } from '@playwright/test'
import { createE2EEmail, deleteE2EUserByEmail } from './helpers/supabase'
import { card, foodName, fullEdit, openDashboardWithFoods, PHONE, scrollWithFinger, swipe } from './helpers/foodCards'

/**
 * Il suggerimento animato, 2 secondi dopo la comparsa della prima card, non la sposta
 * se l'utente la sta già usando (#345). Qui è acceso, come al primo utilizzo.
 */

test.use(PHONE)

let email: string

test.beforeEach(async ({ page }) => {
  email = createE2EEmail()
  await openDashboardWithFoods(page, email, 6, 5, { swipeHint: true })
})

test.afterEach(async () => {
  await deleteE2EUserByEmail(email)
})

const hintSeen = (page: Page) => page.evaluate(() => localStorage.getItem('entro_hasSeenSwipeAnimation'))

test('la prima card, aperta prima del suggerimento, resta aperta e si usa', async ({ page }) => {
  await swipe(card(page, foodName(0)), 200)
  await expect(fullEdit(page)).toBeVisible()
  await page.waitForTimeout(4000)

  // Coperti dalla card, i bottoni sarebbero ancora «visibili» ma il tocco non arriverebbe.
  await page.getByRole('button', { name: 'Aumenta' }).tap({ timeout: 2000 })
  await expect(page.getByRole('button', { name: /Tocca per modificare/ })).toContainText('6')
  await fullEdit(page).tap({ timeout: 2000 })
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await hintSeen(page)).toBe('true')
})

test('scorrere la pagina dalla prima card non annulla il suggerimento', async ({ page }) => {
  const first = card(page, foodName(0)).locator('xpath=ancestor::*[contains(@style, "translateX")][1]')
  const moved = first.evaluate(
    (element) =>
      new Promise<boolean>((resolve) => {
        new MutationObserver(() => {
          if ((element as HTMLElement).style.transform === 'translateX(30px)') resolve(true)
        }).observe(element, { attributeFilter: ['style'] })
        setTimeout(() => resolve(false), 6000)
      }),
  )
  await first.evaluate((element) =>
    element.addEventListener('touchmove', () => element.setAttribute('data-touched', ''), { once: true }),
  )
  await scrollWithFinger(page, 120, card(page, foodName(0)))
  await expect(first).toHaveAttribute('data-touched')

  expect(await moved).toBe(true)
  await expect.poll(() => hintSeen(page)).toBe('true')
})
