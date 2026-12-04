import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test.skip('diff - editor', async ({ page }) => {
  await page.goto('/diff/editor.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<div><span>First</span><span>Second</span></div>')
})
