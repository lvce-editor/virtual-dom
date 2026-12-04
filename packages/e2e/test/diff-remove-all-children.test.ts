import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - remove all children', async ({ page }) => {
  await page.goto('/diff/remove-all-children.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div></div>')
})
