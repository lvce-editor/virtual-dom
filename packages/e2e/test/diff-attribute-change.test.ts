import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - attribute change', async ({ page }) => {
  await page.goto('/diff/attribute-change.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div class="new-class" id="new-id">Hello</div>')
})
