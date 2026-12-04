import type { EventMap } from '../EventMap/EventMap.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as ComponentUid from '../ComponentUid/ComponentUid.ts'
import * as EventState from '../EventState/EventState.ts'
import { getActiveElementInside } from '../GetActiveElementInside/GetActiveElementInside.ts'
import * as QueryInputs from '../QueryInputs/QueryInputs.ts'
import * as RegisterEventListeners from '../RegisterEventListeners/RegisterEventListeners.ts'
import * as VirtualDom from '../VirtualDom/VirtualDom.ts'

const focusElement = ($Element: HTMLElement): void => {
  $Element.focus({ preventScroll: true })
}

const getInputMap = ($Viewlet: HTMLElement): Record<string, string> => {
  const $$Inputs = QueryInputs.queryInputs($Viewlet)
  const inputMap = Object.create(null)
  for (const $Input of $$Inputs) {
    if (!('readOnly' in $Input && $Input.readOnly)) {
      inputMap[$Input.name] = $Input.value
    }
  }
  return inputMap
}

const createHiddenContainer = (
  activeElement: Element | null | undefined,
  focused: string | null,
): HTMLDivElement => {
  const $Hidden = document.createElement('div')
  $Hidden.style.display = 'none'
  if (focused && activeElement && document.body) {
    document.body.append($Hidden)
    $Hidden.append(activeElement)
  }
  return $Hidden
}

const updateAttributes = ($Previous: HTMLElement, $New: HTMLElement): void => {
  const newAttributeNames = new Set($New.getAttributeNames())
  for (const attributeName of $Previous.getAttributeNames()) {
    if (!newAttributeNames.has(attributeName)) {
      $Previous.removeAttribute(attributeName)
    }
  }
  for (const attributeName of newAttributeNames) {
    $Previous.setAttribute(
      attributeName,
      $New.getAttribute(attributeName) as string,
    )
  }
}

const restoreFocusedElement = (
  $Hidden: HTMLDivElement,
  $New: HTMLElement,
  focused: string,
): void => {
  const $NewFocused = $New.querySelector<HTMLInputElement>(
    `[name="${CSS.escape(focused)}"]`,
  )
  if (!$NewFocused || $NewFocused.readOnly) {
    return
  }
  const $Previous = $Hidden.firstChild as HTMLInputElement | null
  if (!$Previous) {
    return
  }
  updateAttributes($Previous, $NewFocused)
  if ($NewFocused.childNodes) {
    $Previous.replaceChildren(...$NewFocused.childNodes)
  }
  $NewFocused.replaceWith($Previous)
}

const renderWithUid = (
  $Viewlet: HTMLElement,
  dom: readonly VirtualDomNode[],
  eventMap: EventMap,
  uid: number,
  inputMap: Record<string, string>,
  focused: string | null,
  activeElement: Element | null | undefined,
): HTMLElement => {
  const newEventMap = RegisterEventListeners.getEventListenerMap(uid)
  const $New = VirtualDom.render(dom, eventMap, newEventMap)
    .firstChild as HTMLElement
  // A referenced pane can be temporarily absent from the new layout. Leave its
  // focused input in that pane unless there is a replacement to transfer it to.
  const hasReplacement =
    focused && $New.querySelector(`[name="${CSS.escape(focused)}"]`)
  const $Hidden = createHiddenContainer(
    hasReplacement && !$New.contains(activeElement || null)
      ? activeElement
      : undefined,
    focused,
  )
  ComponentUid.setComponentUid($New, uid)
  const $$NewInputs = QueryInputs.queryInputs($New)
  for (const $Input of $$NewInputs) {
    if (!('readOnly' in $Input && $Input.readOnly)) {
      $Input.value = inputMap[$Input.name] || $Input.value || ''
    }
  }
  $Viewlet.replaceWith($New)
  if (focused) {
    restoreFocusedElement($Hidden, $New, focused)
  }
  $Hidden.remove()
  return $New
}

const restoreFocus = (
  $Viewlet: HTMLElement,
  isRootTree: boolean,
  isTreeFocused: boolean,
  focused: string | null,
): void => {
  if (isRootTree) {
    focusElement($Viewlet)
    return
  }
  if (isTreeFocused) {
    const $Tree = $Viewlet.querySelector<HTMLElement>(':scope [role="tree"]')
    if ($Tree) {
      focusElement($Tree)
    }
    return
  }
  if (!focused) {
    return
  }
  const $Focused = $Viewlet.querySelector<HTMLElement>(
    `[name="${CSS.escape(focused)}"]`,
  )
  if ($Focused) {
    focusElement($Focused)
  }
}

export const rememberFocus = (
  $Viewlet: HTMLElement,
  dom: readonly VirtualDomNode[],
  eventMap: EventMap,
  uid = 0,
): HTMLElement => {
  EventState.startIgnore()
  try {
    const oldLeft = $Viewlet.style.left
    const oldTop = $Viewlet.style.top
    const oldWidth = $Viewlet.style.width
    const oldHeight = $Viewlet.style.height
    const activeElement = getActiveElementInside($Viewlet)
    const isTreeFocused = activeElement?.getAttribute('role') === 'tree'
    const isRootTree =
      $Viewlet.getAttribute('role') === 'tree' && activeElement === $Viewlet
    const focused = activeElement?.getAttribute('name') || null
    if (uid) {
      const numericUid = uid
      const inputMap = getInputMap($Viewlet)
      $Viewlet = renderWithUid(
        $Viewlet,
        dom,
        eventMap,
        numericUid,
        inputMap,
        focused,
        activeElement,
      )
    }
    if (!uid) {
      const $Hidden = createHiddenContainer(activeElement, focused)
      VirtualDom.renderInto($Viewlet, dom, eventMap)
      $Hidden.remove()
    }

    restoreFocus($Viewlet, isRootTree, isTreeFocused, focused)

    $Viewlet.style.top = oldTop
    $Viewlet.style.left = oldLeft
    $Viewlet.style.height = oldHeight
    $Viewlet.style.width = oldWidth

    return $Viewlet
  } finally {
    EventState.stopIgnore()
  }
}
