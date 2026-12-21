import { VirtualDomElements } from '@lvce-editor/constants'
import type { Patch } from '../Patch/Patch.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as IsKey from '../IsKey/IsKey.ts'
import * as PatchType from '../PatchType/PatchType.ts'

// Callers pass own keys only (from Object.keys), so inherited props are never attributes.
const isAttribute = (node: VirtualDomNode, key: string): boolean => {
  return IsKey.isKey(key) && (node.type !== VirtualDomElements.Reference || key !== 'uid')
}

// A different reference owns a different DOM element, so its props must
// be applied even when they match the previous reference's props.
const isReferenceChanged = (oldNode: VirtualDomNode, newNode: VirtualDomNode): boolean => {
  return oldNode.type === VirtualDomElements.Reference && oldNode.uid !== newNode.uid
}

const hasAttributeChanges = (oldNode: VirtualDomNode, newNode: VirtualDomNode): boolean => {
  // eslint-disable-next-line unicorn/prefer-object-iterable-methods -- hot path for every compared node; Object.entries allocates a pair per key and measured slower
  for (const key of Object.keys(newNode)) {
    if (isAttribute(newNode, key) && oldNode[key] !== newNode[key]) {
      return true
    }
  }
  for (const key of Object.keys(oldNode)) {
    if (isAttribute(oldNode, key) && !Object.hasOwn(newNode, key)) {
      return true
    }
  }
  return false
}

const compareAttributes = (oldNode: VirtualDomNode, newNode: VirtualDomNode, referenceChanged: boolean, patches: Patch[]): void => {
  // Check for attribute changes
  for (const [key, value] of Object.entries(newNode)) {
    if (!isAttribute(newNode, key)) {
      continue
    }
    if (referenceChanged || oldNode[key] !== value) {
      patches.push({
        type: PatchType.SetAttribute,
        key,
        value,
      })
    }
  }

  // Check for removed attributes
  for (const key of Object.keys(oldNode)) {
    if (!isAttribute(oldNode, key)) {
      continue
    }
    if (!Object.hasOwn(newNode, key)) {
      patches.push({
        type: PatchType.RemoveAttribute,
        key,
      })
    }
  }
}

/**
Whether two nodes of the same type need any patches. Allocates nothing,
so unchanged nodes (the common case) stay cheap.
*/
export const hasNodeChanges = (oldNode: VirtualDomNode, newNode: VirtualDomNode): boolean => {
  if (isReferenceChanged(oldNode, newNode)) {
    return true
  }
  if (oldNode.type === VirtualDomElements.Text && newNode.type === VirtualDomElements.Text) {
    return oldNode.text !== newNode.text
  }
  return hasAttributeChanges(oldNode, newNode)
}

/**
Appends the patches needed to turn oldNode into newNode. Both nodes must
have the same type.
*/
export const appendNodePatches = (oldNode: VirtualDomNode, newNode: VirtualDomNode, patches: Patch[]): void => {
  const referenceChanged = isReferenceChanged(oldNode, newNode)
  if (referenceChanged) {
    patches.push({
      type: PatchType.SetReferenceNodeUid,
      uid: newNode.uid as string,
    })
  }

  if (oldNode.type === VirtualDomElements.Text && newNode.type === VirtualDomElements.Text) {
    if (oldNode.text !== newNode.text) {
      patches.push({
        type: PatchType.SetText,
        value: newNode.text as string,
      })
    }
    return
  }

  compareAttributes(oldNode, newNode, referenceChanged, patches)
}

export const compareNodes = (oldNode: VirtualDomNode, newNode: VirtualDomNode): Patch[] | null => {
  // Check if node type changed - return null to signal incompatible nodes
  // (caller should handle this with a Replace operation)
  if (oldNode.type !== newNode.type) {
    return null
  }
  const patches: Patch[] = []
  appendNodePatches(oldNode, newNode, patches)
  return patches
}
