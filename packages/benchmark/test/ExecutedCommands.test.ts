import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { JsonValue } from '../src/parts/RendererMessages/RendererMessages.ts'
import { getExecutedCommands } from '../src/parts/ExecutedCommands/ExecutedCommands.ts'

const getQueue = (uid: number, ...commands: readonly JsonValue[]): JsonValue => ({ method: 'Viewlet.queueCommands', params: [uid, commands] })

const getBatch = (...commands: readonly JsonValue[]): JsonValue => ({ method: 'Viewlet.sendMultiple', params: [commands] })

void test('getExecutedCommands executes queued commands when they are committed', () => {
  assert.deepEqual(getExecutedCommands([getQueue(1, ['a']), getQueue(2, ['b']), getBatch(['c'], ['Viewlet.commitPending', 1, 1], ['d'])]), [
    ['c'],
    ['a'],
    ['d'],
  ])
})

void test('getExecutedCommands keeps the order of the batches of a view', () => {
  const messages = [getQueue(1, ['a']), getQueue(1, ['b']), getBatch(['Viewlet.commitPending', 1, 2])]

  assert.deepEqual(getExecutedCommands(messages), [])
  assert.deepEqual(getExecutedCommands([...messages, getBatch(['Viewlet.commitPending', 1, 1])]), [['a'], ['b']])
})

void test('getExecutedCommands discards queued commands of a disposed view', () => {
  const dispose = ['Viewlet.dispose', 1]

  assert.deepEqual(getExecutedCommands([getQueue(1, ['a']), getBatch(dispose), getBatch(['Viewlet.commitPending', 1, 1])]), [dispose])
})
