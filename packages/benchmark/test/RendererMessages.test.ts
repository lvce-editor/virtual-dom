import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInThisContext } from 'node:vm'
import {
  getReceivedMessageJsonBytes,
  getRendererCommandSummary,
  getVirtualDomMessageCalls,
  getVirtualDomMessageSummary,
  type JsonValue,
  serializeReceivedMessagesExpression,
} from '../src/parts/RendererMessages/RendererMessages.ts'

const serializeCapturedMessages = (messages: readonly unknown[]): JsonValue => {
  const globals = globalThis as { ____receivedMessages?: readonly unknown[] }
  globals.____receivedMessages = messages
  try {
    // The expression is the same source that runs in the captured page; it only reads globalThis.____receivedMessages
    // eslint-disable-next-line sonarjs/code-eval
    return JSON.parse(runInThisContext(serializeReceivedMessagesExpression) as string) as JsonValue
  } finally {
    delete globals.____receivedMessages
  }
}

const getQueueSummary = (messages: readonly JsonValue[]): { readonly count: number; readonly noChange: number } => {
  return getRendererCommandSummary(
    messages,
    messages.map((_, index) => ({ index, receivedAt: index * 20 })),
  ).queueCommands
}

void test('getVirtualDomMessageCalls extracts direct and batched virtual DOM calls', () => {
  const messages: readonly JsonValue[] = [
    {
      jsonrpc: '2.0',
      method: 'Viewlet.setDom2',
      params: [1, [{ text: 'Explorer', type: 4 }]],
    },
    {
      jsonrpc: '2.0',
      method: 'Viewlet.sendMultiple',
      params: [
        [
          ['Viewlet.focus', 1],
          ['Viewlet.setPatches', 1, [{ type: 6 }]],
          ['Viewlet.setDom', 2, [{ type: 1 }]],
        ],
      ],
    },
    {
      jsonrpc: '2.0',
      method: 'Viewlet.executeCommands',
      params: [[['Viewlet.send', 3, 'setDom2', [{ text: 'About', type: 4 }]]]],
    },
    { id: 1, jsonrpc: '2.0', result: null },
  ]

  assert.deepEqual(getVirtualDomMessageCalls(messages), [
    {
      method: 'Viewlet.setDom2',
      params: [1, [{ text: 'Explorer', type: 4 }]],
    },
    {
      method: 'Viewlet.setPatches',
      params: [1, [{ type: 6 }]],
    },
    {
      method: 'Viewlet.setDom',
      params: [2, [{ type: 1 }]],
    },
    {
      method: 'Viewlet.setDom2',
      params: [3, [{ text: 'About', type: 4 }]],
    },
  ])
})

void test('getRendererCommandSummary reports no-op CSS, patches, and frame spacing', () => {
  const messages: readonly JsonValue[] = [
    {
      method: 'Viewlet.sendMultiple',
      params: [
        [
          ['Viewlet.setCss', 1, 'a'],
          ['Viewlet.setPatches', 1, []],
        ],
      ],
    },
    {
      method: 'Viewlet.sendMultiple',
      params: [[['Viewlet.setCss', 1, 'a']]],
    },
    {
      method: 'Css.addCssStyleSheet',
      params: ['theme', 'body {}'],
    },
    {
      method: 'Css.addCssStyleSheet',
      params: ['theme', 'body {}'],
    },
  ]
  const summary = getRendererCommandSummary(messages, [
    { index: 0, receivedAt: 100 },
    { index: 1, receivedAt: 110 },
    { index: 2, receivedAt: 120 },
    { index: 3, receivedAt: 130 },
  ])

  assert.equal(summary.count, 5)
  assert.equal(summary.duplicateCss, 2)
  assert.equal(summary.emptyPatches, 1)
  assert.deepEqual(summary.renderBatches, {
    count: 2,
    minIntervalMs: 10,
    under16Ms: 1,
  })
  assert.equal(summary.jsonBytes > 0, true)
  assert.equal(getReceivedMessageJsonBytes(messages), Buffer.byteLength(JSON.stringify(messages), 'utf8'))
})

void test('getVirtualDomMessageSummary measures UTF-8 JSON bytes', () => {
  const calls = getVirtualDomMessageCalls([
    {
      method: 'Viewlet.setDom2',
      params: [1, [{ text: 'Ä', type: 4 }]],
    },
    {
      method: 'Viewlet.setPatches',
      params: [1, [{ type: 6 }]],
    },
  ])
  const summary = getVirtualDomMessageSummary(calls)

  assert.equal(summary.count, 2)
  assert.equal(summary.jsonBytes, Buffer.byteLength(JSON.stringify(calls[0]), 'utf8') + Buffer.byteLength(JSON.stringify(calls[1]), 'utf8'))
  assert.deepEqual(
    summary.methods.map(({ count, method }) => ({ count, method })),
    [
      { count: 1, method: 'Viewlet.setDom2' },
      { count: 1, method: 'Viewlet.setPatches' },
    ],
  )
})

void test('serialized renderer messages keep typed array type, size and values', () => {
  const messages = serializeCapturedMessages([
    {
      method: 'KeyBindings.setIdentifiers',
      params: [new Uint8Array([1, 2, 255])],
    },
    {
      method: 'Viewlet.setPatches',
      params: [new Float32Array([1.5, NaN, Infinity]), new BigInt64Array([5n])],
    },
    {
      method: 'Viewlet.setDom2',
      params: [new Uint16Array(0), new DataView(new Uint8Array([7, 8]).buffer), new ArrayBuffer(3)],
    },
  ])

  assert.deepEqual(messages, [
    {
      method: 'KeyBindings.setIdentifiers',
      params: [{ type: 'Uint8Array', byteLength: 3, length: 3, values: [1, 2, 255] }],
    },
    {
      method: 'Viewlet.setPatches',
      params: [
        { type: 'Float32Array', byteLength: 12, length: 3, values: [1.5, null, null] },
        { type: 'BigInt64Array', byteLength: 8, length: 1, values: ['5'] },
      ],
    },
    {
      method: 'Viewlet.setDom2',
      params: [
        { type: 'Uint16Array', byteLength: 0, length: 0, values: [] },
        { type: 'DataView', byteLength: 2, length: 2, values: [7, 8] },
        { type: 'ArrayBuffer', byteLength: 3, length: 3, values: [0, 0, 0] },
      ],
    },
  ])
})

void test('queueCommands with only empty patches is counted as no-change', () => {
  const summary = getQueueSummary([
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setPatches', 1, []]], true] },
    {
      method: 'Viewlet.queueCommands',
      params: [
        1,
        [
          ['Viewlet.setPatches', 1, []],
          ['Viewlet.setPatches', 2, []],
        ],
        true,
      ],
    },
  ])

  assert.deepEqual(summary, { count: 2, noChange: 2 })
})

void test('queueCommands with unchanged css is counted as no-change', () => {
  const summary = getQueueSummary([
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setCss', 1, 'a']], true] },
    {
      method: 'Viewlet.queueCommands',
      params: [
        1,
        [
          ['Viewlet.setCss', 1, 'a'],
          ['Viewlet.setPatches', 1, []],
        ],
        true,
      ],
    },
  ])

  assert.deepEqual(summary, { count: 2, noChange: 1 })
})

void test('queueCommands with changed css or a real patch is not no-change', () => {
  const summary = getQueueSummary([
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setCss', 1, 'a']], true] },
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setCss', 1, 'b']], true] },
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setPatches', 1, [{ type: 6 }]]], true] },
    {
      method: 'Viewlet.queueCommands',
      params: [
        1,
        [
          ['Viewlet.setPatches', 1, []],
          ['Viewlet.setPatches', 1, [{ type: 6 }]],
        ],
        true,
      ],
    },
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.focus', 1]], true] },
  ])

  assert.deepEqual(summary, { count: 5, noChange: 0 })
})

void test('queueCommands without commands is counted as no-change', () => {
  const summary = getQueueSummary([{ method: 'Viewlet.queueCommands', params: [1, [], true] }])

  assert.deepEqual(summary, { count: 1, noChange: 1 })
})

void test('queueCommands css state carries across direct, batched and queued messages', () => {
  const summary = getQueueSummary([
    { method: 'Viewlet.setCss', params: [1, 'a'] },
    { method: 'Viewlet.sendMultiple', params: [[['Viewlet.setCss', 2, 'b']]] },
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setCss', 1, 'a']], true] },
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setCss', 2, 'c']], true] },
    { method: 'Viewlet.queueCommands', params: [1, [['Viewlet.setCss', 2, 'c']], true] },
  ])

  assert.deepEqual(summary, { count: 3, noChange: 2 })
})
