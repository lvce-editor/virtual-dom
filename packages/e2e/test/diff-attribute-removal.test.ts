import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - attribute removal', async ({ page }) => {
  await page.goto('/diff/attribute-removal.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div>Hello</div>')
})
