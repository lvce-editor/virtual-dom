import { Buffer } from 'node:buffer'
import type { JsonValue } from '../RendererMessages/RendererMessages.ts'
import { getExecutedCommands } from '../ExecutedCommands/ExecutedCommands.ts'

export interface DomRenderSummary {
  readonly firstRenderBytes: number
  readonly firstRenders: number
  readonly patchBytes: number
  readonly patches: number
  readonly repeatedUpdateBytes: number
  readonly updateBytes: number
  readonly updates: number
  readonly view: string
}

const addPatchType = 6

const createMethods = new Set(['Viewlet.create', 'Viewlet.createFunctionalRoot'])
const patchMethods = new Set(['Viewlet.setPatches', 'Viewlet.setTreePatches'])

const emptySummary = {
  firstRenderBytes: 0,
  firstRenders: 0,
  patchBytes: 0,
  patches: 0,
  repeatedUpdateBytes: 0,
  updateBytes: 0,
  updates: 0,
}

const getFullDom = (method: JsonValue, payload: JsonValue): JsonValue | undefined => {
  if (method === 'Viewlet.setDom2') {
    return payload
  }
  // renderer-process renders a single added node as a new root
  const patch = method === 'Viewlet.setPatches' && Array.isArray(payload) && payload.length === 1 ? payload[0] : undefined
  return patch?.type === addPatchType ? patch.nodes : undefined
}

type Counts = Omit<DomRenderSummary, 'view'>

const addFullRender = (counts: Counts, dom: string, previousDom: string | undefined): Counts => {
  const bytes = Buffer.byteLength(dom, 'utf8')
  if (previousDom === undefined) {
    return { ...counts, firstRenderBytes: counts.firstRenderBytes + bytes, firstRenders: counts.firstRenders + 1 }
  }
  return {
    ...counts,
    repeatedUpdateBytes: counts.repeatedUpdateBytes + (previousDom === dom ? bytes : 0),
    updateBytes: counts.updateBytes + bytes,
    updates: counts.updates + 1,
  }
}

const addPatches = (counts: Counts, patches: JsonValue): Counts => {
  return { ...counts, patchBytes: counts.patchBytes + Buffer.byteLength(JSON.stringify(patches), 'utf8'), patches: counts.patches + 1 }
}

// Counts for each kind of view how often it sent its complete DOM for the first time, how often
// it sent the complete DOM again although it was already rendered, and how often it sent patches.
export const getDomRenderSummary = (messages: readonly JsonValue[]): readonly DomRenderSummary[] => {
  const views = new Map<JsonValue, string>()
  const renderedDoms = new Map<JsonValue, string>()
  const summaries = new Map<string, Counts>()
  for (const [method, target, payload = null] of getExecutedCommands(messages)) {
    if (createMethods.has(method as string)) {
      const uid = payload ?? target
      views.set(uid, target as string)
      renderedDoms.delete(uid)
      continue
    }
    if (method === 'Viewlet.dispose') {
      renderedDoms.delete(target)
      continue
    }
    const view = views.get(target) ?? 'unknown'
    const counts = summaries.get(view) ?? emptySummary
    const dom = getFullDom(method, payload)
    if (dom !== undefined) {
      const json = JSON.stringify(dom)
      summaries.set(view, addFullRender(counts, json, renderedDoms.get(target)))
      renderedDoms.set(target, json)
    } else if (patchMethods.has(method as string)) {
      summaries.set(view, addPatches(counts, payload))
    }
  }
  return Array.from(summaries, ([view, counts]) => ({ view, ...counts })).toSorted(
    (left, right) => right.updateBytes - left.updateBytes || left.view.localeCompare(right.view),
  )
}
