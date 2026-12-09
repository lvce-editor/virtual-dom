import type { EventMap } from '../EventMap/EventMap.ts'
import * as AttachEvent from '../AttachEvent/AttachEvent.ts'
import * as SetStyle from '../SetStyle/SetStyle.ts'

const removedAttributeProps = new Map([
  ['ariaActivedescendant', 'aria-activedescendant'],
  ['ariaControls', 'aria-controls'],
  ['ariaDescribedBy', 'aria-describedby'],
  ['ariaInvalid', 'aria-invalid'],
  ['ariaLabelledBy', 'aria-labelledby'],
  ['ariaOwns', 'aria-owns'],
  ['className', 'class'],
  ['htmlFor', 'for'],
  ['inputType', 'type'],
])

const pixelStyleProps = new Set([
  'height',
  'left',
  'marginTop',
  'paddingLeft',
  'paddingRight',
  'top',
  'width',
])

const eventProps = new Set([
  'onBlur',
  'onChange',
  'onClick',
  'onCompositionEnd',
  'onCompositionStart',
  'onCompositionUpdate',
  'onContextMenu',
  'onBeforeInput',
  'onDblClick',
  'onDragEnd',
  'onDragEnter',
  'onDragLeave',
  'onDragOver',
  'onDragStart',
  'onDrop',
  'onError',
  'onFocus',
  'onFocusIn',
  'onFocusOut',
  'onInput',
  'onKeydown',
  'onKeyDown',
  'onKeyUp',
  'onLoad',
  'onLoadedData',
  'onMouseDown',
  'onMouseMove',
  'onMouseOut',
  'onMouseOver',
  'onMouseUp',
  'onPaste',
  'onPointerDown',
  'onPointerMove',
  'onPointerOut',
  'onPointerOver',
  'onScroll',
  'onSelectionChange',
  'onSubmit',
  'onTimeUpdate',
  'onWheel',
])

type VirtualDomElement = HTMLElement | SVGElement

const setOptionalAttribute = (
  $Element: VirtualDomElement,
  attributeName: string,
  value: unknown,
): void => {
  if (value) {
    $Element.setAttribute(attributeName, value as string)
    return
  }
  $Element.removeAttribute(attributeName)
}

const setDimension = (
  $Element: HTMLElement,
  key: 'height' | 'width',
  value: unknown,
): void => {
  if ($Element instanceof HTMLImageElement) {
    $Element[key] = value as number
    return
  }
  if ($Element instanceof HTMLCanvasElement) {
    const attributeValue = String(value)
    if ($Element.getAttribute(key) !== attributeValue) {
      // IDL dimension setters throw after transferControlToOffscreen().
      // Attributes still reflect dimensions without selecting a context.
      $Element.setAttribute(key, attributeValue)
    }
  }
  $Element.style[key] =
    typeof value === 'number' ? `${value}px` : (value as string)
}

const setPixelStyle = (
  $Element: HTMLElement,
  key: string,
  value: unknown,
): void => {
  $Element.style[key] =
    typeof value === 'number' ? `${value}px` : (value as string)
}

const setEventProp = (
  $Element: VirtualDomElement,
  key: string,
  value: unknown,
  eventMap: EventMap,
  newEventMap?: EventMap,
): void => {
  if (!eventMap || !value) {
    return
  }
  const eventName = key.slice(2).toLowerCase()
  AttachEvent.attachEvent(
    $Element,
    eventMap,
    eventName,
    value as string,
    newEventMap,
  )
}

export const removeProp = ($Element: VirtualDomElement, key: string): void => {
  if (eventProps.has(key)) {
    const eventName = key.slice(2).toLowerCase()
    AttachEvent.detachEvent($Element, eventName)
    return
  }

  if ($Element instanceof SVGElement) {
    const attributeName = removedAttributeProps.get(key) || key
    $Element.removeAttribute(attributeName)
    return
  }

  if (
    (key === 'height' || key === 'width') &&
    $Element instanceof HTMLImageElement
  ) {
    $Element.removeAttribute(key)
    return
  }

  if (pixelStyleProps.has(key)) {
    $Element.style[key] = ''
    return
  }

  if (key === 'playsInline') {
    // Firefox does not reflect playsInline as an HTMLVideoElement property.
    $Element[key] = false
  }

  const attributeName = removedAttributeProps.get(key) || key
  $Element.removeAttribute(attributeName)
}

const setSvgProp = (
  $Element: SVGElement,
  key: string,
  value: unknown,
): void => {
  if (key === 'style') {
    SetStyle.setStyle($Element, value)
    return
  }
  const attributeName = removedAttributeProps.get(key) || key
  $Element.setAttribute(attributeName, String(value))
}

// dataset rejects '-' followed by a lowercase letter (for example 'build-status');
// camel-casing those segments targets the same data-build-status attribute.
const getDatasetKey = (key: string): string => {
  return key
    .slice('data-'.length)
    .replaceAll(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
}

const setHtmlProp = (
  $Element: HTMLElement,
  key: string,
  value: unknown,
): void => {
  if (key.startsWith('aria-')) {
    $Element.setAttribute(key, String(value))
    return
  }

  switch (key) {
    case 'ariaActivedescendant':
      setOptionalAttribute($Element, 'aria-activedescendant', value)
      return
    case 'ariaControls':
      $Element.setAttribute('aria-controls', value as string)
      return
    case 'ariaDescribedBy':
      $Element.setAttribute('aria-describedby', value as string)
      return
    case 'ariaInvalid':
      $Element.setAttribute('aria-invalid', value as string)
      return
    case 'ariaLabelledBy':
      $Element.setAttribute('aria-labelledby', value as string)
      return
    case 'ariaOwns':
      setOptionalAttribute($Element, 'aria-owns', value)
      return
  }

  if (key === 'height' || key === 'width') {
    setDimension($Element, key, value)
    return
  }

  if (key === 'id') {
    if (value) {
      $Element[key] = value as string
    } else {
      $Element.removeAttribute(key)
    }
    return
  }

  if (key === 'autocorrect' || key === 'autocapitalize') {
    $Element.setAttribute(key, String(value))
    return
  }

  if (key === 'inputType') {
    ;($Element as HTMLInputElement).type = value as string
    return
  }

  if (pixelStyleProps.has(key)) {
    setPixelStyle($Element, key, value)
    return
  }

  if (key === 'maskImage') {
    $Element.style.maskImage = `url('${value as string}')`
    $Element.style.webkitMaskImage = `url('${value as string}')`
    return
  }

  if (key === 'style') {
    SetStyle.setStyle($Element, value)
    return
  }

  if (key === 'translate') {
    $Element.style[key] = value as string
    return
  }

  if (key.startsWith('data-')) {
    $Element.dataset[getDatasetKey(key)] = value as string
    return
  }

  $Element[key] = value
}

export const setProp = (
  $Element: VirtualDomElement,
  key: string,
  value: unknown,
  eventMap: EventMap,
  newEventMap?: EventMap,
): void => {
  if (eventProps.has(key)) {
    setEventProp($Element, key, value, eventMap, newEventMap)
    return
  }
  if ($Element instanceof SVGElement) {
    setSvgProp($Element, key, value)
    return
  }
  setHtmlProp($Element, key, value)
}
