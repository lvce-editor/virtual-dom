import type { EventMap } from '../EventMap/EventMap.ts'
import type { render as RenderElement } from '../VirtualDomElement/VirtualDomElement.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as RenderInternal from '../RenderInternal/RenderInternal.ts'

// Map of property names to attribute names for cases where they differ
const propertyToAttribute: Record<string, string> = {
  className: 'class',
  htmlFor: 'for',
  ariaActivedescendant: 'aria-activedescendant',
  ariaControls: 'aria-controls',
  ariaDescribedBy: 'aria-describedby',
  ariaInvalid: 'aria-invalid',
  ariaLabelledBy: 'aria-labelledby',
  ariaOwns: 'aria-owns',
  inputType: 'type',
}

// Style properties that need to be set on element.style
const styleProperties = new Set(['width', 'height', 'top', 'left', 'marginTop', 'paddingLeft', 'paddingRight'])

export const removeAttribute = ($Element: HTMLElement, key: string): void => {
  // Handle style properties
  if (styleProperties.has(key)) {
    $Element.style[key] = ''
    return
  }

  const attributeName = propertyToAttribute[key] || key
  $Element.removeAttribute(attributeName)
}

export const setText = ($Element: Text, value: string): void => {
  $Element.nodeValue = value
}

export const removeChild = ($Element: HTMLElement, index: number): void => {
  const $Child = $Element.childNodes[index] as ChildNode | undefined
  if ($Child) {
    $Child.remove()
  }
}

export const add = ($Element: HTMLElement, nodes: readonly VirtualDomNode[], eventMap: EventMap = {}, renderElement?: typeof RenderElement): void => {
  RenderInternal.renderInternal($Element, nodes, eventMap, eventMap, renderElement)
}

export const replace = (
  $Element: HTMLElement | Text,
  nodes: readonly VirtualDomNode[],
  eventMap: EventMap = {},
  renderElement?: typeof RenderElement,
): Node => {
  // Render the new subtree detached; only its first root replaces the element.
  const $NewNode = RenderInternal.renderFirstRoot(nodes, eventMap, eventMap, renderElement)

  if (!$NewNode) {
    // No node was created, just remove the old element
    $Element.remove()
    return $Element
  }

  $Element.replaceWith($NewNode)
  return $NewNode
}
