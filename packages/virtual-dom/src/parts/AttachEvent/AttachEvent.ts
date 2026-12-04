import type { EventHandler } from '../EventMap/EventMap.ts'
import type { EventMap } from '../EventMap/EventMap.ts'
import * as GetEventListenerOptions from '../GetEventListenerOptions/GetEventListenerOptions.ts'
import * as GetWrappedListener from '../GetWrappedListener/GetWrappedListener.ts'

const attachedListeners = new WeakMap<
  Element,
  Map<
    string,
    { listener: EventListener; options: AddEventListenerOptions | undefined }
  >
>()

const getOptions = (fn: EventHandler): AddEventListenerOptions | undefined => {
  if (fn.passive === true || fn.passive === false) {
    return {
      passive: fn.passive,
    }
  }
  if (fn.capture) {
    return {
      capture: true,
    }
  }
  return undefined
}

export const attachEvent = (
  $Node: Element,
  eventMap: EventMap,
  key: string,
  value: string,
  newEventMap?: EventMap,
): void => {
  const keyLower = key.toLowerCase()
  const listenersByEvent = attachedListeners.get($Node) || new Map()
  const previous = listenersByEvent.get(keyLower)
  if (previous) {
    $Node.removeEventListener(keyLower, previous.listener, previous.options)
  }
  const fn = newEventMap?.[value]
  if (fn) {
    const options: AddEventListenerOptions | undefined = getOptions(
      fn as EventHandler,
    )
    // TODO support event listener options
    $Node.addEventListener(keyLower, fn as EventHandler, options)
    listenersByEvent.set(keyLower, { listener: fn as EventHandler, options })
    attachedListeners.set($Node, listenersByEvent)
    return
  }
  const listener = eventMap[value]
  if (!listener) {
    console.warn('listener not found', value)
    return
  }
  const options = GetEventListenerOptions.getEventListenerOptions(
    key,
    listener as EventHandler,
  )
  const wrapped = GetWrappedListener.getWrappedListener(
    listener as EventHandler,
    eventMap.returnValue,
  )
  $Node.addEventListener(keyLower, wrapped, options)
  listenersByEvent.set(keyLower, { listener: wrapped, options })
  attachedListeners.set($Node, listenersByEvent)
}

export const detachEvent = ($Node: Element, key: string): void => {
  const keyLower = key.toLowerCase()
  const listenersByEvent = attachedListeners.get($Node)
  const previous = listenersByEvent?.get(keyLower)
  if (!previous) {
    return
  }
  $Node.removeEventListener(keyLower, previous.listener, previous.options)
  listenersByEvent?.delete(keyLower)
}

export const detachAll = ($Node: Element): void => {
  const listeners = attachedListeners.get($Node)
  if (!listeners) {
    return
  }
  for (const [name, { listener, options }] of listeners) {
    $Node.removeEventListener(name, listener, options)
  }
  attachedListeners.delete($Node)
}
