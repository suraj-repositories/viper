import { expect, test } from '@playwright/test'

test.describe('Accessibility Audit', () => {
  test('login page has accessible form labels and landmarks', async ({ page }) => {
    await page.goto('/auth/login')
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByLabel(/email or username/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })
})
