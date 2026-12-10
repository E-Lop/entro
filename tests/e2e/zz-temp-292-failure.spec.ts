/**
 * TEMPORANEO, per la prova della #292: fa fallire il job E2E di proposito, così
 * la corsa mostra l'artifact con i log dei container e il rapporto di
 * Playwright. Si toglie prima del merge.
 */
import { expect, test } from '@playwright/test'

test('fallisce di proposito per provare la raccolta della #292', async ({ page }) => {
  await page.goto('/')
  expect(false, 'fallimento voluto: prova della raccolta per la diagnosi (#292)').toBe(true)
})
