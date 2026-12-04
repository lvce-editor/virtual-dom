import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - remove child', async ({ page }) => {
  await page.goto('/diff/remove-child.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div><span>First</span></div>')
})
