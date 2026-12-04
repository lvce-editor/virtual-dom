import { test, expect } from '../src/fixtures.ts'

test('diff - remove 10k direct element nodes', async ({ page }) => {
  await page.goto('/diff/large-dom-changes.html#remove-direct-element-nodes')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const result = await page.evaluate(() => {
    return globalThis.__virtualDomLargeDiffResult
  })

  expect(result.childNodeCount).toBe(0)
  expect(result.childElementCount).toBe(0)
  expect(result.textContentLength).toBe(0)
})
