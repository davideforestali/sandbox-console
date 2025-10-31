import { test, expect, type Page } from '@playwright/test'

const navigateAsGuest = async (page: Page) => {
  await page.goto('/usage')
  const guestButton = page.getByRole('button', { name: 'Continue as Guest' })
  if (await guestButton.isVisible().catch(() => false)) {
    await guestButton.click()
  }
  await page.waitForURL(/\/usage$/)
}

const formatDateLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

test('usage analytics page flows', async ({ page }) => {
  await navigateAsGuest(page)

  await expect(page.getByTestId('usage-page')).toBeVisible()
  await expect(page.getByTestId('usage-total-value')).toHaveText('12960')
  const tableRows = page.locator('[data-testid="usage-table-grid"] tbody tr')
  await expect(tableRows).toHaveCount(60)
  await expect(tableRows.first()).toContainText(
    formatDateLabel('2024-06-16'),
  )

  await page.getByTestId('filter-7').click()
  await expect(page.getByTestId('usage-total-value')).toHaveText('3507')
  await expect(tableRows).toHaveCount(14)
  await expect(tableRows.first()).toContainText(
    formatDateLabel('2024-07-09'),
  )

  await page.getByTestId('filter-90').click()
  await expect(page.getByTestId('usage-total-value')).toHaveText('17415')
  await expect(tableRows).toHaveCount(90)
  await expect(tableRows.first()).toContainText(
    formatDateLabel('2024-06-01'),
  )

  await page.getByTestId('filter-clear').click()
  await expect(page.getByTestId('usage-empty')).toBeVisible()
  await page.getByTestId('usage-reset').click()
  await expect(page.getByTestId('usage-total-value')).toHaveText('12960')
  await expect(tableRows).toHaveCount(60)

  await page.getByTestId('simulate-error').click()
  await expect(page.getByTestId('usage-error')).toBeVisible()
  await page.getByTestId('retry-load').click()
  await expect(page.getByTestId('usage-error')).toHaveCount(0)
  await expect(page.getByTestId('usage-total-value')).toHaveText('12960')
  await expect(tableRows).toHaveCount(60)

  await page.goto('/dev')
  const latencyToggle = page.locator('input[type="checkbox"]').first()
  await latencyToggle.check({ force: true })
  await page.goto('/usage')

  await expect(page.getByText('Latency p95')).toBeVisible()
  await expect(page.locator('th', { hasText: 'p95 (ms)' })).toBeVisible()
  await expect(page.getByTestId('usage-latency-card')).toBeVisible()
})
