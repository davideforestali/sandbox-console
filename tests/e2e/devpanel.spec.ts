import { test, expect, type Page } from '@playwright/test'

const ensureSignedIn = async (page: Page) => {
  await page.goto('/dev')
  const guestButton = page.getByRole('button', { name: 'Continue as Guest' })
  if (await guestButton.isVisible().catch(() => false)) {
    await guestButton.click()
  }
  await page.waitForURL(/\/dev$/)
}

test('dev panel toggles feature flags, tracks telemetry, and resets state', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await ensureSignedIn(page)

  const latencyToggle = page.getByTestId('flag-toggle-experimentalLatencyPanel')
  await latencyToggle.check({ force: true })
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByText('Latency p95 ON')).toBeVisible()

  await page.getByRole('link', { name: 'Dev Panel' }).click()
  await latencyToggle.uncheck({ force: true })
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByText('Latency p95 ON')).toHaveCount(0)

  await page.getByRole('link', { name: 'Docs' }).click()
  await expect(page.getByTestId('node-snippet')).toBeVisible()

  await page.getByRole('link', { name: 'Usage' }).click()
  await expect(page.getByTestId('usage-chart')).toBeVisible()

  await page.getByRole('link', { name: 'API Keys' }).click()
  await page.getByTestId('create-key-button').click()
  await page.getByTestId('create-key-label').fill('CLI demo')
  await page.getByTestId('submit-create-key').click()
  await page.getByTestId('close-reveal').click()

  await page.getByRole('link', { name: 'Dev Panel' }).click()
  await expect(page.getByTestId('telemetry-keys')).toContainText('1')
  await expect(page.getByTestId('telemetry-usage')).toContainText('1')
  await expect(page.getByTestId('telemetry-docs')).toContainText('1')

  page.once('dialog', (dialog) => dialog.accept())
  await page.getByTestId('reset-demo').click()
  await page.waitForLoadState('networkidle')

  const guestButton = page.getByRole('button', { name: 'Continue as Guest' })
  if (await guestButton.isVisible().catch(() => false)) {
    await guestButton.click()
  }
  await page.waitForURL(/\/dev$/)

  await expect(page.getByTestId('telemetry-keys')).toContainText('0')
  await expect(page.getByTestId('telemetry-usage')).toContainText('0')
  await expect(page.getByTestId('telemetry-docs')).toContainText('0')
  await expect(page.getByTestId('flag-toggle-experimentalLatencyPanel')).not.toBeChecked()

  await page.getByRole('link', { name: 'API Keys' }).click()
  await expect(page.getByText('No keys yet')).toBeVisible()
})
