import { expect, test } from '@playwright/test'

test.describe('Authentication & Theme Flows', () => {
  test('renders login and register pages cleanly', async ({ page }) => {
    await page.goto('/auth/login')
    await expect(page.getByRole('heading', { name: /sign in to viper/i })).toBeVisible()

    await page.getByRole('link', { name: /create one/i }).click()
    await expect(page).toHaveURL(/\/auth\/register/)
    await expect(page.getByRole('heading', { name: /create an account/i })).toBeVisible()
  })

  test('renders appearance settings and switches themes without reload', async ({ page }) => {
    await page.goto('/settings/appearance')
    await expect(page.getByRole('heading', { name: /appearance/i })).toBeVisible()
    await page.getByRole('button', { name: /ocean blue/i }).click()
    await page.getByRole('button', { name: /dark/i }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
  })
})
