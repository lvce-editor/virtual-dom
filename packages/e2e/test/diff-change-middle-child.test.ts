import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - change middle child', async ({ page }) => {
  await page.goto('/diff/change-middle-child.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe(
    '<div><span>First</span><span>Updated Middle</span><span>Third</span></div>',
  )
})
