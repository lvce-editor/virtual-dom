import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - nested text change', async ({ page }) => {
  await page.goto('/diff/nested-text-change.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div><span>Updated</span></div>')
})
