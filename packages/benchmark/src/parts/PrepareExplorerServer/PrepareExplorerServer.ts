import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getStaticCommitRoot } from '../StaticServerPaths/StaticServerPaths.ts'

const resetReplacementRegex = /await invoke(?:\$\w+)?\('FileSystem\.mkdir', 'memfs:\/\/\/workspace'\);/
// Newer test workers recreate the workspace themselves, but no longer reset the layout between tests.
const viewLocationsResetRegex = /(^[ \t]*)await (invoke(?:\$\w+)?)\('Layout\.resetViewLocations'\);/m
const layoutResetRegex = /await invoke(?:\$\w+)?\('Layout\.reset'\);/
const resetRemovalOccurrenceRegex = /(^[ \t]*)await (invoke(?:\$\w+)?)\('FileSystem\.remove', 'memfs:\/\/\/workspace'\);/m
const resetOccurrenceRegex = /(^[ \t]*)await (invoke(?:\$\w+)?)\('Layout\.reset'\);/m
const workspaceSetPathReplacementRegex = /await invoke(?:\$\w+)?\('FileSystem\.mkdir', path\);/
const workspaceSetPathOccurrenceRegex = /(^[ \t]*const setPath = async path => \{\n)([ \t]*)await (invoke(?:\$\w+)?)\('Workspace\.setPath', path\);/m

export const addExplorerResetHook = (content: string): string => {
  if (resetReplacementRegex.test(content)) {
    return content
  }
  const viewLocationsMatch = viewLocationsResetRegex.exec(content)
  if (viewLocationsMatch) {
    if (layoutResetRegex.test(content)) {
      return content
    }
    const [line, indent, invoke] = viewLocationsMatch
    const resetLayout = `${line}
${indent}await ${invoke}('Layout.reset');
${indent}await ${invoke}('Layout.hideSideBar');
${indent}await ${invoke}('Layout.showSideBar');`
    return content.replace(line, () => resetLayout)
  }
  const removalMatch = resetRemovalOccurrenceRegex.exec(content)
  const removalIndent = removalMatch?.[1]
  const removalInvoke = removalMatch?.[2]
  if (removalMatch && removalIndent !== undefined && removalInvoke !== undefined) {
    const resetWorkspace = `${removalMatch[0]}
${removalIndent}await ${removalInvoke}('FileSystem.mkdir', 'memfs:///workspace');`
    return content.replace(removalMatch[0], () => resetWorkspace)
  }
  const match = resetOccurrenceRegex.exec(content)
  const indent = match?.[1]
  const invoke = match?.[2]
  if (!match || indent === undefined || invoke === undefined) {
    throw new Error('Could not find the Explorer test reset hook')
  }
  const resetReplacement = `${indent}await ${invoke}('FileSystem.remove', 'memfs:///workspace');
${indent}await ${invoke}('FileSystem.mkdir', 'memfs:///workspace');
${indent}await ${invoke}('Layout.reset');
${indent}await ${invoke}('Layout.hideSideBar');
${indent}await ${invoke}('Layout.showSideBar');`
  return content.replace(match[0], () => resetReplacement)
}

// Settings persist on a reused page. explorer-view's accessibility-disabled test turns accessibility off,
// and the later aria tests then fail. Restoring the default (enabled) before each test keeps the suite independent.
const preferenceResetMarkerRegex = /'Preferences\.update', \{ 'accessibility\.enabled': true \}/
const layoutResetLineRegex = /^([ \t]*)await (invoke(?:\$\w+)?)\('Layout\.reset(?:ViewLocations)?'\);/m
export const addAccessibilityPreferenceResetHook = (content: string): string => {
  if (preferenceResetMarkerRegex.test(content)) {
    return content
  }
  const match = layoutResetLineRegex.exec(content)
  if (!match) {
    throw new Error('Could not find the Explorer test preference reset hook')
  }
  const [line, indent, invoke] = match
  const resetPreference = `${indent}await ${invoke}('Preferences.update', { 'accessibility.enabled': true });
${line}`
  return content.replace(line, () => resetPreference)
}

export const addWorkspaceSetPathHook = (content: string): string => {
  if (workspaceSetPathReplacementRegex.test(content)) {
    return content
  }
  const match = workspaceSetPathOccurrenceRegex.exec(content)
  const header = match?.[1]
  const indent = match?.[2]
  const invoke = match?.[3]
  if (!match || header === undefined || indent === undefined || !invoke) {
    throw new Error('Could not find the workspace setPath helper')
  }
  const replacement = `${header}${indent}await ${invoke}('FileSystem.mkdir', path);
${indent}await ${invoke}('Workspace.setPath', path);`
  return content.replace(match[0], () => replacement)
}

const getTestWorkerPath = async (): Promise<string> => {
  const staticCommitRoot = await getStaticCommitRoot()
  return join(staticCommitRoot, 'packages', 'test-worker', 'dist', 'testWorkerMain.js')
}

export const prepareExplorerServer = async (): Promise<void> => {
  const testWorkerPath = await getTestWorkerPath()
  const content = await readFile(testWorkerPath, 'utf8')
  const withExplorerReset = addExplorerResetHook(content)
  const withPreferenceReset = addAccessibilityPreferenceResetHook(withExplorerReset)
  const instrumented = addWorkspaceSetPathHook(withPreferenceReset)
  if (instrumented !== content) {
    await writeFile(testWorkerPath, instrumented)
  }
}
