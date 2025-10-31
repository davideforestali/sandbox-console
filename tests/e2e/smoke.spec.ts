import { test, expect } from '@playwright/test'

test('guest sign-in is offered immediately', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/signin$/)
  await expect(page.getByRole('heading', { name: 'Sandbox Console' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue as Guest' })).toBeVisible()
})

