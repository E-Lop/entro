import { expect, test } from '@playwright/test'
import { createE2EEmail, deleteE2EUserByEmail } from './helpers/supabase'
import { card, foodName, fullEdit, openDashboardWithFoods, PHONE, swipe } from './helpers/foodCards'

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

test('la prima card, aperta prima del suggerimento, resta aperta e si usa', async ({ page }) => {
  await swipe(card(page, foodName(0)), 200)
  await expect(fullEdit(page)).toBeVisible()
  await page.waitForTimeout(4000)

  // Coperti dalla card, i bottoni sarebbero ancora «visibili» ma il tocco non arriverebbe.
  await page.getByRole('button', { name: 'Aumenta' }).tap({ timeout: 2000 })
  await expect(page.getByRole('button', { name: /Tocca per modificare/ })).toContainText('6')
  await fullEdit(page).tap({ timeout: 2000 })
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('entro_hasSeenSwipeAnimation'))).toBe('true')
})
