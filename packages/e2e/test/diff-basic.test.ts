import { test, expect } from '../src/fixtures.ts'

test('applies diff patches to update DOM', async ({ page }) => {
  await page.goto('/diff/diff.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  await expect(container).toBeVisible()

  const firstDiv = container.locator('div').nth(0)
  await expect(firstDiv).toHaveText('Updated Text')
})
