import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - text node change', async ({ page }) => {
  await page.goto('/diff/text-change.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('Updated Text')
})
