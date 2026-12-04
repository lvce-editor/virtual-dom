import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test.skip('diff - large dom changes 3', async ({ page }) => {
  await page.goto('/diff/large-dom-changes-2.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  expect(innerHTML).toBe(
    '<div class="new-class" id="new-id" data-test="value">Content</div>',
  )
})
