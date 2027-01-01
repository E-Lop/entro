import { expect, test } from '@playwright/test'

test('prova della #336: fallisce al primo tentativo e passa al secondo', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByLabel('Email')).toBeVisible()
  expect(test.info().retry).toBe(1)
})
