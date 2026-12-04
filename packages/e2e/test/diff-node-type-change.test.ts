import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - node type change', async ({ page }) => {
  await page.goto('/diff/node-type-change.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe('<span>Hello</span>')
})
