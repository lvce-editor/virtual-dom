import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - complex mixed changes', async ({ page }) => {
  await page.goto('/diff/complex-mixed.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe(
    '<div class="updated" id="new-id"><span>Updated Text</span><div>New Child</div></div>',
  )
})
