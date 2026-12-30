/**
@jest-environment jsdom
*/
import { beforeEach, expect, jest, test } from '@jest/globals'
import {
  registerEventListeners,
  registerEventListenerSet,
  rememberFocus,
  setEventListenerSet,
  setIpc,
  unregisterEventListeners,
  VirtualDomElements,
} from '../src/index.ts'
import { getEventListenerMap } from '../src/parts/RegisterEventListeners/RegisterEventListeners.ts'

const send = jest.fn()

const renderButton = (uid: number): HTMLElement => {
  const $Root = document.createElement('div')
  document.body.append($Root)
  return rememberFocus($Root, [{ childCount: 0, onClick: 'handleClick', type: VirtualDomElements.Button }], {}, uid)
}

beforeEach(() => {
  send.mockClear()
  setIpc({ send })
  document.body.replaceChildren()
  for (const id of [1, 2]) {
    unregisterEventListeners(id)
  }
})

test('ids that share a set send events with their own uid', () => {
  registerEventListenerSet('test', [{ name: 'handleClick', params: ['handleClick'] }])
  setEventListenerSet(1, 'test')
  setEventListenerSet(2, 'test')
  const $First = renderButton(1)
  const $Second = renderButton(2)

  $First.click()
  $Second.click()

  expect(send.mock.calls).toStrictEqual([
    ['Viewlet.executeViewletCommand', 1, 'handleClick'],
    ['Viewlet.executeViewletCommand', 2, 'handleClick'],
  ])
})

test('unregistering one id keeps the shared set and the other ids', () => {
  registerEventListenerSet('test', [{ name: 'handleClick', params: ['handleClick'] }])
  setEventListenerSet(1, 'test')
  setEventListenerSet(2, 'test')

  unregisterEventListeners(1)

  expect(getEventListenerMap(1)).toBeUndefined()
  expect(getEventListenerMap(2)).toBeDefined()
  setEventListenerSet(1, 'test')
  expect(getEventListenerMap(1)).toBe(getEventListenerMap(2))
})

test('registering a key again only affects ids that are assigned afterwards', () => {
  registerEventListenerSet('test', [{ name: 'handleClick', params: ['handleClick'] }])
  setEventListenerSet(1, 'test')
  registerEventListenerSet('test', [{ name: 'handleClick', params: ['handleClick', 'event.button'] }])
  setEventListenerSet(2, 'test')

  renderButton(1).click()
  renderButton(2).click()

  expect(send.mock.calls).toStrictEqual([
    ['Viewlet.executeViewletCommand', 1, 'handleClick'],
    ['Viewlet.executeViewletCommand', 2, 'handleClick', 0],
  ])
})

test('listeners registered for one id replace its reference without changing the set', () => {
  registerEventListenerSet('test', [{ name: 'handleClick', params: ['handleClick'] }])
  setEventListenerSet(1, 'test')
  setEventListenerSet(2, 'test')
  registerEventListeners(1, [{ name: 'handleClick', params: ['handleClick', 'event.button'] }])

  renderButton(1).click()
  renderButton(2).click()

  expect(send.mock.calls).toStrictEqual([
    ['Viewlet.executeViewletCommand', 1, 'handleClick', 0],
    ['Viewlet.executeViewletCommand', 2, 'handleClick'],
  ])
})

test('an unknown key warns and keeps the current listeners', () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  registerEventListeners(1, [{ name: 'handleClick', params: ['handleClick', 'event.button'] }])
  const map = getEventListenerMap(1)

  setEventListenerSet(1, 'missing')

  expect(warn).toHaveBeenCalledWith('event listener set not found', 'missing')
  expect(getEventListenerMap(1)).toBe(map)
  warn.mockRestore()
})
