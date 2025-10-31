import { test, expect, type Page } from '@playwright/test'

const visitDocsAsGuest = async (page: Page) => {
  await page.goto('/docs')
  const guestButton = page.getByRole('button', { name: 'Continue as Guest' })
  if (await guestButton.isVisible().catch(() => false)) {
    await guestButton.click()
  }
  await page.waitForURL(/\/docs$/)
}

test('docs quickstart renders and copies snippets', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await visitDocsAsGuest(page)

  await expect(page.getByTestId('docs-page')).toBeVisible()
  await expect(page.getByTestId('curl-snippet')).toBeVisible()
  await expect(page.getByTestId('node-snippet')).toBeVisible()
  await expect(page.getByText('⚠️ 401 Unauthorized')).toBeVisible()

  await page.getByTestId('bash-copy').click()
  const curlClipboard = await page.evaluate(() => navigator.clipboard.readText())
  expect(curlClipboard).toContain('/toy/ping')

  await page.getByTestId('javascript-copy').click()
  const nodeClipboard = await page.evaluate(() => navigator.clipboard.readText())
  expect(nodeClipboard).toContain('pingSandbox')
})
