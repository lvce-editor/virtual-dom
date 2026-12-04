import type { Page } from '@playwright/test'

export const runLargeDomDiff = async (
  page: Page,
  scenarioName: string,
): Promise<unknown> => {
  await page.goto(`/diff/large-dom-changes.html#${scenarioName}`)

  return page.evaluate(() => {
    return globalThis.__virtualDomLargeDiffResult
  })
}
