import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { JsonValue } from '../src/parts/RendererMessages/RendererMessages.ts'
import { getDomRenderSummary } from '../src/parts/DomRenderSummary/DomRenderSummary.ts'

const domA = [{ childCount: 0, type: 4 }]
const domB = [{ childCount: 0, className: 'b', type: 4 }]
const patches = [{ index: 0, type: 7 }]

const getBytes = (value: JsonValue): number => Buffer.byteLength(JSON.stringify(value), 'utf8')

const getBatch = (...commands: readonly (readonly JsonValue[])[]): JsonValue => ({ method: 'Viewlet.sendMultiple', params: [commands] })

void test('getDomRenderSummary separates first renders, updates and patches', () => {
  const summary = getDomRenderSummary([
    getBatch(['Viewlet.createFunctionalRoot', 'Layout', 1, true], ['Viewlet.setDom2', 1, domA]),
    getBatch(['Viewlet.setDom2', 1, domB]),
    { method: 'Viewlet.setDom2', params: [1, domB] },
    getBatch(['Viewlet.setPatches', 1, patches], ['Viewlet.setTreePatches', 1, patches]),
  ])

  assert.deepEqual(summary, [
    {
      firstRenderBytes: getBytes(domA),
      firstRenders: 1,
      patchBytes: 2 * getBytes(patches),
      patches: 2,
      repeatedUpdateBytes: getBytes(domB),
      updateBytes: 2 * getBytes(domB),
      updates: 1 + 1,
      view: 'Layout',
    },
  ])
})

void test('getDomRenderSummary counts a render after creating a view again as first render', () => {
  const create = ['Viewlet.createFunctionalRoot', 'SideBar', 1, true]
  const render = ['Viewlet.setDom2', 1, domA]
  const [summary] = getDomRenderSummary([getBatch(create, render), getBatch(create, render), getBatch(['Viewlet.dispose', 1], create, render)])

  assert.equal(summary.firstRenders, 3)
  assert.equal(summary.updates, 0)
})

void test('getDomRenderSummary includes commands that a view worker sent directly', () => {
  const summary = getDomRenderSummary([
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setPatches', 1, [{ nodes: domA, type: 6 }]]]] },
    getBatch(['Viewlet.createFunctionalRoot', 'Explorer', 1, true], ['Viewlet.commitPending', 1, 1]),
    {
      method: 'Viewlet.queueCommands',
      params: [
        1,
        [
          ['Viewlet.setPatches', 1, patches],
          ['Viewlet.setDom2', 1, domB],
        ],
      ],
    },
    getBatch(['Viewlet.commitPending', 1, 2]),
  ])

  assert.equal(summary.length, 1)
  assert.equal(summary[0].view, 'Explorer')
  assert.equal(summary[0].firstRenders, 1)
  assert.equal(summary[0].updates, 1)
  assert.equal(summary[0].patches, 1)
})
