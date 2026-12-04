import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - add multiple children', async ({ page }) => {
  await page.goto('/diff/add-multiple-children.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe(
    '<div><span>First</span><span>Second</span><span>Third</span></div>',
  )
})
