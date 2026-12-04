import type { EventMap } from '../EventMap/EventMap.ts'
import * as CreateEventListenerFunction from '../CreateEventListenerFunction/CreateEventListenerFunction.ts'

const listeners: Record<string, EventMap | undefined> = Object.create(null)

export const registerEventListeners = (id, eventListeners): void => {
  const map = Object.create(null)
  for (const info of eventListeners) {
    const fn = CreateEventListenerFunction.createFn(info, map)
    map[info.name] = fn
  }
  listeners[id] = map
}

export const getEventListenerMap = (
  id: string | number,
): EventMap | undefined => {
  const map = listeners[id]
  return map
}
