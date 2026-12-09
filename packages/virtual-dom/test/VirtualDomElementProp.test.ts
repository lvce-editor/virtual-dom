/**
@jest-environment jsdom
*/
import { expect, jest, test } from '@jest/globals'
import * as VirtualDomElementProp from '../src/parts/VirtualDomElementProp/VirtualDomElementProp.ts'

test('maskImage - sets mask image style', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'maskImage', 'test.svg', {})
  expect($Element.style.maskImage).toBe(`url('test.svg')`)
})

test('numeric style properties - converts numbers to pixels', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'paddingLeft', 10, {})
  VirtualDomElementProp.setProp($Element, 'marginTop', 20, {})
  expect($Element.style.paddingLeft).toBe('10px')
  expect($Element.style.marginTop).toBe('20px')
})

test('string style properties - uses raw value', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'paddingRight', '15em', {})
  expect($Element.style.paddingRight).toBe('15em')
})

test('translate - sets translate style', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp(
    $Element,
    'translate',
    'transform(10px, 20px)',
    {},
  )
  expect($Element.style.translate).toBe('transform(10px, 20px)')
})

test('width/height - handles image elements differently', () => {
  const $Element = document.createElement('img')
  VirtualDomElementProp.setProp($Element, 'width', 100, {})
  VirtualDomElementProp.setProp($Element, 'height', 200, {})
  expect($Element.width).toBe(100)
  expect($Element.height).toBe(200)
})

test('width/height - removes image dimensions as attributes', () => {
  const $Element = document.createElement('img')
  VirtualDomElementProp.setProp($Element, 'width', 100, {})
  VirtualDomElementProp.setProp($Element, 'height', 200, {})
  VirtualDomElementProp.removeProp($Element, 'width')
  VirtualDomElementProp.removeProp($Element, 'height')
  expect($Element.getAttribute('width')).toBeNull()
  expect($Element.getAttribute('height')).toBeNull()
})

test('width/height - handles non-image elements', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'width', 100, {})
  VirtualDomElementProp.setProp($Element, 'height', '50%', {})
  expect($Element.style.width).toBe('100px')
  expect($Element.style.height).toBe('50%')
})

test('style property - parses style string', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp(
    $Element,
    'style',
    'color: red; font-size: 14px',
    {},
  )
  expect($Element.style.color).toBe('red')
  expect($Element.style.fontSize).toBe('14px')
})

test('aria attributes - sets and removes attributes', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp(
    $Element,
    'ariaActivedescendant',
    'active-id',
    {},
  )
  expect($Element.getAttribute('aria-activedescendant')).toBe('active-id')

  VirtualDomElementProp.setProp($Element, 'ariaControls', 'controls-id', {})
  expect($Element.getAttribute('aria-controls')).toBe('controls-id')

  VirtualDomElementProp.setProp(
    $Element,
    'ariaDescribedBy',
    'description-id',
    {},
  )
  expect($Element.getAttribute('aria-describedby')).toBe('description-id')

  VirtualDomElementProp.setProp($Element, 'ariaInvalid', 'true', {})
  expect($Element.getAttribute('aria-invalid')).toBe('true')

  VirtualDomElementProp.setProp($Element, 'ariaOwns', 'test-id', {})
  expect($Element.getAttribute('aria-owns')).toBe('test-id')

  VirtualDomElementProp.setProp($Element, 'ariaOwns', '', {})
  expect($Element.hasAttribute('aria-owns')).toBe(false)

  VirtualDomElementProp.setProp($Element, 'ariaLabelledBy', 'label-id', {})
  expect($Element.getAttribute('aria-labelledby')).toBe('label-id')

  VirtualDomElementProp.removeProp($Element, 'ariaDescribedBy')
  VirtualDomElementProp.removeProp($Element, 'ariaInvalid')
  expect($Element.hasAttribute('aria-describedby')).toBe(false)
  expect($Element.hasAttribute('aria-invalid')).toBe(false)
})

test('serialized aria attributes - sets raw attribute names', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'aria-label', 'Live preview', {})
  VirtualDomElementProp.setProp($Element, 'aria-expanded', false, {})
  expect($Element.getAttribute('aria-label')).toBe('Live preview')
  expect($Element.getAttribute('aria-expanded')).toBe('false')
})

test('input type - sets input type', () => {
  const $Element = document.createElement('input')
  VirtualDomElementProp.setProp($Element, 'inputType', 'checkbox', {})
  expect($Element.type).toBe('checkbox')
})

test('data attributes - sets dataset values', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'data-testid', 'test-123', {})
  expect($Element.dataset.testid).toBe('test-123')
})

test('data attributes - sets multi-word data attributes', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'data-build-status', 'success', {})
  expect($Element.dataset.buildStatus).toBe('success')
})

test('data attributes - keeps camel-cased dataset keys', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'data-groupIndex', '7', {})
  expect($Element.dataset.groupIndex).toBe('7')
})

test('default behavior - sets property directly', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'title', 'Test Title', {})
  expect($Element.title).toBe('Test Title')
})

test('setting id to undefined removes id', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'id', undefined, {})
  expect($Element.id).toBe('')
})

test('setting id to empty string removes id', () => {
  const $Element = document.createElement('div')
  VirtualDomElementProp.setProp($Element, 'id', '', {})
  expect($Element.id).toBe('')
})

test('media event properties attach event listeners', () => {
  const $Element = document.createElement('video')
  const eventMap = {
    handleError: (): void => {},
    handleLoad: (): void => {},
    handleLoadedData: (): void => {},
    handleTimeUpdate: (): void => {},
  }
  jest.spyOn($Element, 'addEventListener')

  VirtualDomElementProp.setProp($Element, 'onError', 'handleError', eventMap)
  VirtualDomElementProp.setProp($Element, 'onLoad', 'handleLoad', eventMap)
  VirtualDomElementProp.setProp(
    $Element,
    'onLoadedData',
    'handleLoadedData',
    eventMap,
  )
  VirtualDomElementProp.setProp(
    $Element,
    'onTimeUpdate',
    'handleTimeUpdate',
    eventMap,
  )

  expect($Element.addEventListener).toHaveBeenCalledWith(
    'error',
    expect.any(Function),
    undefined,
  )
  expect($Element.addEventListener).toHaveBeenCalledWith(
    'load',
    expect.any(Function),
    undefined,
  )
  expect($Element.addEventListener).toHaveBeenCalledWith(
    'loadeddata',
    expect.any(Function),
    undefined,
  )
  expect($Element.addEventListener).toHaveBeenCalledWith(
    'timeupdate',
    expect.any(Function),
    undefined,
  )
})

test('paste event property attaches a paste listener', () => {
  const $Element = document.createElement('textarea')
  const eventMap = {
    handlePaste: (): void => {},
  }
  jest.spyOn($Element, 'addEventListener')

  VirtualDomElementProp.setProp($Element, 'onPaste', 'handlePaste', eventMap)

  expect($Element.addEventListener).toHaveBeenCalledWith(
    'paste',
    expect.any(Function),
    undefined,
  )
})

test.each(['input', 'textarea'])(
  'autocorrect - sets and removes on/off attributes on %s',
  (tagName) => {
    const $Element = document.createElement(tagName)
    VirtualDomElementProp.setProp($Element, 'autocorrect', 'off', {})
    expect($Element.getAttribute('autocorrect')).toBe('off')

    VirtualDomElementProp.setProp($Element, 'autocorrect', 'on', {})
    expect($Element.getAttribute('autocorrect')).toBe('on')

    VirtualDomElementProp.removeProp($Element, 'autocorrect')
    expect($Element.hasAttribute('autocorrect')).toBe(false)
  },
)

test('playsInline - clears the property when it is not reflected', () => {
  const $Element = document.createElement('video')
  Object.defineProperty($Element, 'playsInline', {
    value: false,
    writable: true,
  })
  VirtualDomElementProp.setProp($Element, 'playsInline', true, {})
  expect($Element.playsInline).toBe(true)
  VirtualDomElementProp.removeProp($Element, 'playsInline')
  expect($Element.playsInline).toBe(false)
  expect($Element.hasAttribute('playsinline')).toBe(false)
})

test('autocapitalize - sets the attribute without native property reflection', () => {
  const $Element = document.createElement('input')
  Object.defineProperty($Element, 'autocapitalize', {
    value: '',
    writable: true,
  })
  VirtualDomElementProp.setProp($Element, 'autocapitalize', 'off', {})
  expect($Element.getAttribute('autocapitalize')).toBe('off')
  VirtualDomElementProp.removeProp($Element, 'autocapitalize')
  expect($Element.hasAttribute('autocapitalize')).toBe(false)
})

test('canvas dimensions update attributes without using the transferred canvas IDL setters', () => {
  const canvas = document.createElement('canvas')
  Object.defineProperty(canvas, 'width', {
    set: () => {
      throw new Error('Canvas control was transferred')
    },
  })
  VirtualDomElementProp.setProp(canvas, 'width', 400, {})
  VirtualDomElementProp.setProp(canvas, 'height', 300, {})
  expect(canvas.getAttribute('width')).toBe('400')
  expect(canvas.getAttribute('height')).toBe('300')
})

test.each(['compositionstart', 'compositionupdate', 'compositionend'])(
  '%s attaches, replaces and removes composition listeners',
  (type) => {
    const element = document.createElement('textarea')
    const first: string[] = []
    const second: string[] = []
    const key = `onComposition${type.slice('composition'.length).replace(/^./, (letter) => letter.toUpperCase())}`
    const eventMap = {
      first: (event: CompositionEvent): void => {
        first.push(event.data)
      },
      second: (event: CompositionEvent): void => {
        second.push(event.data)
      },
    }
    VirtualDomElementProp.setProp(element, key, 'first', eventMap)
    element.dispatchEvent(new CompositionEvent(type, { data: '字' }))
    expect(first).toEqual(['字'])
    VirtualDomElementProp.setProp(element, key, 'second', eventMap)
    element.dispatchEvent(new CompositionEvent(type, { data: '語' }))
    expect(first).toEqual(['字'])
    expect(second).toEqual(['語'])
    VirtualDomElementProp.removeProp(element, key)
    element.dispatchEvent(new CompositionEvent(type, { data: '文' }))
    expect(second).toEqual(['語'])
  },
)
