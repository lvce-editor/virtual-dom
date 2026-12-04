import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - sibling navigation complex', async ({ page }) => {
  await page.goto('/diff/sibling-navigation.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe(
    '<div><div>First</div><div>Updated Second</div><div>Third</div></div>',
  )
})
