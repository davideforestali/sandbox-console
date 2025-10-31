import { test, expect, type Page } from '@playwright/test'

const signInAsGuest = async (page: Page) => {
  await page.goto('/api-keys')
  const guestButton = page.getByRole('button', { name: 'Continue as Guest' })
  if (await guestButton.isVisible().catch(() => false)) {
    await guestButton.click()
  }
  await page.waitForURL(/\/api-keys$/)
}

test('API key lifecycle flows', async ({ page }) => {
  await signInAsGuest(page)

  await page.getByTestId('create-key-button').click()
  await page.getByTestId('create-key-label').fill('Docs example')
  await page.getByTestId('submit-create-key').click()

  const firstSecret = (await page.getByTestId('key-secret').textContent()) ?? ''
  expect(firstSecret).toMatch(/^sk_live_/)

  await page.getByTestId('copy-secret').click()
  await page.getByTestId('close-reveal').click()
  await expect(page.getByTestId('key-secret')).toHaveCount(0)

  const initialRow = page.getByTestId('api-key-row').first()
  await expect(initialRow.getByText('Docs example')).toBeVisible()
  const maskedValue = (await initialRow.locator('td').nth(4).textContent())?.trim()
  expect(maskedValue).toMatch(/^sk_live_\*\*\*\*/)

  await initialRow.locator('button[data-testid^="regenerate-"]').click()
  const newSecret = (await page.getByTestId('key-secret').textContent()) ?? ''
  expect(newSecret).not.toEqual(firstSecret)
  await page.getByTestId('close-reveal').click()
  await expect(page.getByTestId('key-secret')).toHaveCount(0)

  const rows = page.getByTestId('api-key-row')
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(1).locator('td').nth(3)).toHaveText(/rotated/i)

  page.once('dialog', (dialog) => dialog.accept())
  await rows.first().locator('button[data-testid^="revoke-"]').click()
  await expect(rows.first().locator('td').nth(3)).toHaveText(/revoked/i)

  await page.reload()
  await expect(page.getByTestId('api-key-row')).toHaveCount(2)
  await expect(page.getByTestId('key-secret')).toHaveCount(0)
})
