import type { Patch } from '../Patch/Patch.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as AppendNavigationPatch from '../AppendNavigationPatch/AppendNavigationPatch.ts'
import * as PatchType from '../PatchType/PatchType.ts'
import { appendNodePatches, hasNodeChanges } from './CompareNodes.ts'
import { navigateToParent } from './DiffTrees.ts'

// Invalid child counts (negative, fractional, NaN) are normalized the same way
// arrayToTree treats them. The integer fast path keeps the hot loops on
// small-integer arithmetic; Math.ceil would make V8 fall back to doubles.
const getChildCount = (node: VirtualDomNode): number => {
  const { childCount } = node
  if (childCount === undefined) {
    return 0
  }
  if ((childCount | 0) === childCount && childCount >= 0) {
    return childCount
  }
  return Math.max(0, Math.ceil(childCount || 0))
}

const subtreeEnd = (nodes: readonly VirtualDomNode[], index: number): number => {
  let remaining = 1
  while (remaining > 0 && index < nodes.length) {
    remaining += getChildCount(nodes[index]) - 1
    index++
  }
  return index
}

const rootCount = (nodes: readonly VirtualDomNode[]): number => {
  let count = 0
  for (let index = 0; index < nodes.length; index = subtreeEnd(nodes, index)) {
    count++
  }
  return count
}

class FlatTreeDiff {
  private oldIndex = 0
  private newIndex = 0
  // Navigations into nodes whose subtree may still turn out unchanged, stored as
  // flat [type, index] pairs. They are only written to the patch list once a
  // mutation needs them, so unchanged subtrees allocate no patches at all.
  private readonly pendingNavigations: number[] = []
  private pendingCount = 0
  // Incremented on each flush. If it is unchanged after diffing a subtree,
  // nothing in that subtree was emitted.
  private flushCount = 0

  constructor(
    private readonly oldNodes: readonly VirtualDomNode[],
    private readonly newNodes: readonly VirtualDomNode[],
  ) {}

  private skipUnchangedSubtree(): boolean {
    let { oldIndex } = this
    let { newIndex } = this
    let remaining = 1
    while (remaining > 0) {
      const oldNode = this.oldNodes[oldIndex] as VirtualDomNode | undefined
      if (!oldNode || oldNode !== this.newNodes[newIndex]) {
        return false
      }
      remaining += getChildCount(oldNode) - 1
      oldIndex++
      newIndex++
    }
    this.oldIndex = oldIndex
    this.newIndex = newIndex
    return true
  }

  private takeNewSubtree(): readonly VirtualDomNode[] {
    const start = this.newIndex
    this.newIndex = subtreeEnd(this.newNodes, start)
    return this.newNodes.slice(start, this.newIndex)
  }

  private flushPendingNavigations(patches: Patch[]): void {
    const { pendingNavigations, pendingCount } = this
    for (let i = 0; i < pendingCount; i += 2) {
      AppendNavigationPatch.appendNavigationPatch(patches, pendingNavigations[i], pendingNavigations[i + 1])
    }
    this.pendingCount = 0
    this.flushCount++
  }

  private queueNavigation(type: number, index: number): void {
    this.pendingNavigations[this.pendingCount] = type
    this.pendingNavigations[this.pendingCount + 1] = index
    this.pendingCount += 2
  }

  private queueNavigationToChild(currentChildIndex: number, index: number): void {
    if (currentChildIndex === -1) {
      this.queueNavigation(PatchType.NavigateChild, index)
    } else if (currentChildIndex !== index) {
      this.queueNavigation(PatchType.NavigateSibling, index)
    }
  }

  private diffExistingChild(patches: Patch[], currentChildIndex: number, index: number): number {
    if (this.skipUnchangedSubtree()) {
      return currentChildIndex
    }
    const oldNode = this.oldNodes[this.oldIndex]
    const newNode = this.newNodes[this.newIndex]
    if (oldNode.type !== newNode.type) {
      this.queueNavigationToChild(currentChildIndex, index)
      this.flushPendingNavigations(patches)
      this.oldIndex = subtreeEnd(this.oldNodes, this.oldIndex)
      patches.push({ type: PatchType.Replace, nodes: this.takeNewSubtree() })
      return index
    }

    this.oldIndex++
    this.newIndex++
    const oldChildCount = oldNode.childCount || 0
    const newChildCount = newNode.childCount || 0
    const nodeChanged = hasNodeChanges(oldNode, newNode)
    if (oldChildCount === 0 && newChildCount === 0 && !nodeChanged) {
      return currentChildIndex
    }
    const pendingStart = this.pendingCount
    const flushCountBefore = this.flushCount
    this.queueNavigationToChild(currentChildIndex, index)
    if (nodeChanged) {
      this.flushPendingNavigations(patches)
      appendNodePatches(oldNode, newNode, patches)
    }
    if (oldChildCount > 0 || newChildCount > 0) {
      this.diffChildren(oldChildCount, newChildCount, patches)
    }
    if (this.flushCount === flushCountBefore) {
      // Nothing changed in this subtree: drop the navigation queued for it.
      this.pendingCount = pendingStart
      return currentChildIndex
    }
    return index
  }

  private diffChildren(oldCount: number, newCount: number, patches: Patch[]): void {
    let currentChildIndex = -1
    const removals: number[] = []
    for (let index = 0; index < Math.max(oldCount, newCount); index++) {
      const oldNode = index < oldCount ? this.oldNodes[this.oldIndex] : undefined
      const newNode = index < newCount ? this.newNodes[this.newIndex] : undefined
      if (!oldNode && !newNode) {
        break
      }
      if (!oldNode) {
        currentChildIndex = navigateToParent(patches, currentChildIndex)
        this.flushPendingNavigations(patches)
        patches.push({ type: PatchType.Add, nodes: this.takeNewSubtree() })
      } else if (newNode) {
        currentChildIndex = this.diffExistingChild(patches, currentChildIndex, index)
      } else {
        removals.push(index)
        this.oldIndex = subtreeEnd(this.oldNodes, this.oldIndex)
      }
    }
    navigateToParent(patches, currentChildIndex)
    if (removals.length > 0) {
      this.flushPendingNavigations(patches)
    }
    for (let index = removals.length - 1; index >= 0; index--) {
      patches.push({ type: PatchType.RemoveChild, index: removals[index] })
    }
  }

  private diffRoot(patches: Patch[]): void {
    if (this.skipUnchangedSubtree()) {
      return
    }
    const oldNode = this.oldNodes[0]
    const newNode = this.newNodes[0]
    if (oldNode.type !== newNode.type) {
      patches.push({ type: PatchType.Replace, nodes: this.takeNewSubtree() })
      return
    }
    this.oldIndex++
    this.newIndex++
    appendNodePatches(oldNode, newNode, patches)
    this.diffChildren(oldNode.childCount || 0, newNode.childCount || 0, patches)
  }

  diff(patches: Patch[]): void {
    const oldRoots = rootCount(this.oldNodes)
    const newRoots = rootCount(this.newNodes)
    if (oldRoots === 1 && newRoots === 1) {
      this.diffRoot(patches)
    } else {
      this.diffChildren(oldRoots, newRoots, patches)
    }
  }
}

export const diffFlatTrees = (oldNodes: readonly VirtualDomNode[], newNodes: readonly VirtualDomNode[], patches: Patch[]): void => {
  new FlatTreeDiff(oldNodes, newNodes).diff(patches)
}
