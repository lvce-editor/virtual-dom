import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - replace nested structure', async ({ page }) => {
  await page.goto('/diff/replace-nested.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div><div><span>New Structure</span></div></div>')
})
