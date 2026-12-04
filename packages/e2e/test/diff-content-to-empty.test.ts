import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - content to empty', async ({ page }) => {
  await page.goto('/diff/content-to-empty.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div></div>')
})
