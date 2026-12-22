import type { EventMap } from '../EventMap/EventMap.ts'
import * as CreateEventListenerFunction from '../CreateEventListenerFunction/CreateEventListenerFunction.ts'

const listeners: Record<string, EventMap | undefined> = Object.create(null)

const listenerSets = new Map<string | number, EventMap>()

const createEventMap = (eventListeners): EventMap => {
  const map = Object.create(null)
  for (const info of eventListeners) {
    const fn = CreateEventListenerFunction.createFn(info, map)
    map[info.name] = fn
  }
  return map
}

export const registerEventListeners = (id, eventListeners): void => {
  listeners[id] = createEventMap(eventListeners)
}

/**
Registers event listeners that any number of ids can share, see `setEventListenerSet`.
The listeners resolve the component uid when an event occurs, so they are not tied to one id.
Registering a key again only affects ids that are assigned to it afterwards.
*/
export const registerEventListenerSet = (key: string | number, eventListeners): void => {
  listenerSets.set(key, createEventMap(eventListeners))
}

export const setEventListenerSet = (id: string | number, key: string | number): void => {
  const map = listenerSets.get(key)
  if (!map) {
    console.warn('event listener set not found', key)
    return
  }
  listeners[id] = map
}

/**
Removes the event listeners of one id. Shared sets stay registered.
*/
export const unregisterEventListeners = (id: string | number): void => {
  delete listeners[id]
}

export const getEventListenerMap = (id: string | number): EventMap | undefined => {
  const map = listeners[id]
  return map
}
