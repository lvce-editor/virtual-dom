import { getRendererCommands, type JsonValue } from '../RendererMessages/RendererMessages.ts'

type Command = readonly JsonValue[]

interface PendingBatch {
  readonly commands: readonly Command[]
  readonly transactionId: number
  readonly uid: JsonValue
}

// Returns the commands in the order in which renderer-process executes them. View workers queue
// commands directly, possibly before their view was created. Renderer-process numbers these
// batches and executes them when the renderer worker commits them.
export const getExecutedCommands = (messages: readonly JsonValue[]): readonly Command[] => {
  const result: Command[] = []
  const committed = new Set<JsonValue>()
  let pending: readonly PendingBatch[] = []
  let transactionId = 0

  const commit = (uid: JsonValue): void => {
    const batches = pending.filter((batch) => batch.uid === uid)
    const firstUncommitted = batches.findIndex((batch) => !committed.has(batch.transactionId))
    const ready = new Set(firstUncommitted === -1 ? batches : batches.slice(0, firstUncommitted))
    pending = pending.filter((batch) => !ready.has(batch))
    for (const batch of ready) {
      result.push(...batch.commands)
    }
  }

  for (const message of messages) {
    const commands = getRendererCommands(message)
    const { method, params } = message as { readonly method?: string; readonly params?: readonly JsonValue[] }
    if (method === 'Viewlet.queueCommands' && params) {
      transactionId++
      pending = [...pending, { commands, transactionId, uid: params[0] }]
      continue
    }
    for (const command of commands) {
      const [name, uid] = command
      if (name === 'Viewlet.commitPending') {
        committed.add(command[2])
        commit(uid)
        continue
      }
      if (name === 'Viewlet.dispose') {
        pending = pending.filter((batch) => batch.uid !== uid)
      }
      result.push(command)
    }
  }
  return result
}
