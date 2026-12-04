const cache = new Map<EventListener, EventListener>()

export const has = (listener: EventListener): boolean => {
  return cache.has(listener)
}

export const set = (listener: EventListener, value: EventListener): void => {
  cache.set(listener, value)
}

export const get = (listener: EventListener): EventListener | undefined => {
  return cache.get(listener)
}
