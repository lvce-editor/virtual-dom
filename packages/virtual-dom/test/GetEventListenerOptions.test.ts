import { expect, test } from '@jest/globals'
import { getEventListenerOptions } from '../src/parts/GetEventListenerOptions/GetEventListenerOptions.ts'

test('getEventListenerOptions - returns passive true for wheel event', () => {
  const value = {}
  expect(getEventListenerOptions('wheel', value)).toStrictEqual({
    passive: true,
  })
})

test('getEventListenerOptions - preserves passive false for wheel event', () => {
  const value = { passive: false }
  expect(getEventListenerOptions('wheel', value)).toStrictEqual({
    passive: false,
  })
})

test.each(['click', 'unknownEvent', ''])('getEventListenerOptions - returns undefined for %j', (eventName) => {
  expect(getEventListenerOptions(eventName, {})).toBeUndefined()
})
