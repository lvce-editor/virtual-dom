import type { EventHandler } from '../EventMap/EventMap.ts'
export const getEventListenerOptions = (
  eventName: string,
  value: Pick<EventHandler, 'capture' | 'passive'>,
): AddEventListenerOptions | undefined => {
  if (value.passive === true || value.passive === false) {
    return {
      passive: value.passive,
    }
  }
  if (value.capture) {
    return {
      capture: true,
    }
  }
  switch (eventName) {
    case 'wheel':
      return {
        passive: true,
      }
    default:
      return undefined
  }
}
