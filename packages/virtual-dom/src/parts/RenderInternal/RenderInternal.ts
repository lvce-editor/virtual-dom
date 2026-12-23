import type { EventMap } from '../EventMap/EventMap.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as VirtualDomElement from '../VirtualDomElement/VirtualDomElement.ts'

/**
Renders a flat node list bottom-up. Returns the root nodes as a stack:
the last item is the first root.
*/
const renderRootStack = (
  elements: readonly VirtualDomNode[],
  eventMap: EventMap,
  newEventMap: EventMap | undefined,
  renderElement: typeof VirtualDomElement.render,
): Node[] => {
  const max = elements.length - 1
  const stack: Node[] = []
  for (let i = max; i >= 0; i--) {
    const element = elements[i]
    const $Element = renderElement(element, eventMap, newEventMap)
    const { childCount = 0 } = element
    if (childCount > 0) {
      for (let child = 0; child < childCount; child++) {
        ;($Element as ParentNode).append(stack.pop()!)
      }
    }
    stack.push($Element)
  }
  return stack
}

export const renderInternal = (
  $Parent: HTMLElement,
  elements: readonly VirtualDomNode[],
  eventMap: EventMap,
  newEventMap?: EventMap,
  renderElement = VirtualDomElement.render,
): void => {
  const stack = renderRootStack(elements, eventMap, newEventMap, renderElement)
  while (stack.length > 0) {
    $Parent.append(stack.pop()!)
  }
}

/**
Renders a flat node list without attaching it anywhere and returns its first root
node, or undefined when the list is empty.
*/
export const renderFirstRoot = (
  elements: readonly VirtualDomNode[],
  eventMap: EventMap,
  newEventMap?: EventMap,
  renderElement = VirtualDomElement.render,
): Node | undefined => {
  const stack = renderRootStack(elements, eventMap, newEventMap, renderElement)
  return stack.at(-1)
}
