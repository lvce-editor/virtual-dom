import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - multiple children text changes', async ({ page }) => {
  await page.goto('/diff/multiple-children-text.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe(
    '<div><span>One</span><span>Two</span><span>Three</span></div>',
  )
})
