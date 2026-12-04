import { test, expect, getLocatorHtml } from '../src/fixtures.ts'

test('diff - various changes 3', async ({ page }) => {
  await page.goto('/diff/various-changes-3.html')

  await page.waitForFunction(() => {
    return globalThis.__virtualDomDiffTestComplete === true
  })

  const container = page.locator('#diff-container')
  const innerHTML = await getLocatorHtml(container)
  // Browsers differ on whether clearing an unset style leaves an empty attribute.
  expect(innerHTML.replaceAll(' style=""', '')).toBe(
    '<div class="Main"><div class="editor-groups-container EditorGroupsVertical" role="none"><div class="EditorGroup" style="width: 50%;"><div class="EditorGroupHeader" role="none"><div class="MainTabs" data-group-index="0" role="tablist"><div aria-selected="true" class="MainTab MainTabSelected" data-group-index="0" data-index="0" role="tab" title="memfs:///workspace/file1.ts"><img class="TabIcon" role="none" src="/extensions/builtin.vscode-icons/icons/file_type_typescript.svg"><span class="TabTitle">file1.ts</span><button aria-label="Close" class="EditorTabCloseButton" data-group-index="0" data-index="0"><div class="MaskIcon MaskIconClose"></div></button></div></div></div><div class="EditorContainer"><span>Referenced Component</span></div></div><div class="Sash SashVertical" data-sash-id="0.4729672533032693:0.10762292933832784" style="left: 50%;"><div class="SashBoard"></div></div><div class="EditorGroup" style="width: 50%;"><button class="EmptyGroupCloseButton" data-group-id="0.10762292933832784" name="close-group" title="Close Editor Group">✕</button><div class="WaterMarkWrapper"><div class="WaterMark"></div></div></div></div></div>',
  )
})
