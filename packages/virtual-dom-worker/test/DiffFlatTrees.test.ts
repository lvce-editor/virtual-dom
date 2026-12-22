import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/constants'
import type { Patch } from '../src/parts/Patch/Patch.ts'
import type { VirtualDomNode } from '../src/parts/VirtualDomNode/VirtualDomNode.ts'
import { diffTrees } from '../src/parts/VirtualDomDiffTree/DiffTrees.ts'
import { removeTrailingNavigationPatches } from '../src/parts/VirtualDomDiffTree/RemoveTrailingNavigationPatches.ts'
import { diffTree } from '../src/parts/VirtualDomDiffTree/VirtualDomDiffTree.ts'
import { arrayToTree } from '../src/parts/VirtualDomTree/VirtualDomTree.ts'

test('flat traversal preserves patch order across nested forests, replacements, references and attributes', () => {
  let seed = 4653
  const next = (): number => {
    seed = (seed * 48_271) % 2_147_483_647
    return seed
  }
  const forest = (depth = 0): VirtualDomNode[] => {
    const nodes: VirtualDomNode[] = []
    const count = next() % 4
    for (let index = 0; index < count; index++) {
      const kind = next() % 4
      if (kind === 0) {
        nodes.push({
          type: VirtualDomElements.Text,
          text: `text-${next() % 7}`,
        })
      } else if (kind === 1) {
        nodes.push({
          type: VirtualDomElements.Reference,
          uid: next() % 3,
          title: `ref-${next() % 3}`,
        })
      } else {
        const children = depth < 3 ? forest(depth + 1) : []
        nodes.push(
          {
            type: kind === 2 ? VirtualDomElements.Div : VirtualDomElements.Span,
            className: `class-${next() % 3}`,
            childCount: arrayToTree(children).length,
          },
          ...children,
        )
      }
    }
    return nodes
  }

  for (let index = 0; index < 1000; index++) {
    const oldNodes = forest()
    const newNodes =
      index % 2 === 0
        ? forest()
        : oldNodes.map((node) => {
            if (next() % 3 === 0) {
              return node
            }
            if (node.type === VirtualDomElements.Text) {
              return { ...node, text: `changed-${next() % 5}` }
            }
            const changed: { className?: string; title: string; type: number } = {
              ...node,
              title: `title-${next() % 5}`,
            }
            delete changed.className
            return changed
          })
    const expected: Patch[] = []
    diffTrees(arrayToTree(oldNodes), arrayToTree(newNodes), expected, [])
    expect(diffTree(oldNodes, newNodes)).toStrictEqual(removeTrailingNavigationPatches(expected))
  }
})

test('shared parent nodes do not hide changed descendants or shift sibling patches', () => {
  const root = { type: VirtualDomElements.Div, childCount: 3 }
  const row = { type: VirtualDomElements.Div, childCount: 1 }
  const unchanged = { type: VirtualDomElements.Text, text: 'unchanged' }
  const oldNodes = [root, row, unchanged, row, { type: VirtualDomElements.Text, text: 'old' }, row, unchanged]
  const newNodes = [root, row, unchanged, row, { type: VirtualDomElements.Text, text: 'new' }, row, unchanged]
  const expected: Patch[] = []
  diffTrees(arrayToTree(oldNodes), arrayToTree(newNodes), expected, [])
  expect(diffTree(oldNodes, newNodes)).toStrictEqual(removeTrailingNavigationPatches(expected))
  expect(diffTree(oldNodes, [...oldNodes])).toStrictEqual([])
})

test('skips unchanged subtrees with fresh node objects and merges navigation into changed ones', () => {
  const oldNodes: VirtualDomNode[] = [
    { type: VirtualDomElements.Div, childCount: 3 },
    { type: VirtualDomElements.Div, className: 'a', childCount: 1 },
    { type: VirtualDomElements.Text, text: 'a' },
    { type: VirtualDomElements.Div, childCount: 1 },
    { type: VirtualDomElements.Span, childCount: 1 },
    { type: VirtualDomElements.Text, text: 'b' },
    { type: VirtualDomElements.Div, childCount: 0 },
  ]
  const newNodes: VirtualDomNode[] = [
    { type: VirtualDomElements.Div, childCount: 3 },
    { type: VirtualDomElements.Div, className: 'a', childCount: 1 },
    { type: VirtualDomElements.Text, text: 'a' },
    { type: VirtualDomElements.Div, childCount: 1 },
    { type: VirtualDomElements.Span, childCount: 1 },
    { type: VirtualDomElements.Text, text: 'c' },
    { type: VirtualDomElements.Div, childCount: 1 },
    { type: VirtualDomElements.Text, text: 'new' },
  ]
  const expected: Patch[] = [
    { type: 18, navigations: [7, 1, 7, 0, 7, 0] },
    { type: 1, value: 'c' },
    { type: 18, navigations: [8, 0, 8, 0, 10, 2] },
    { type: 6, nodes: [{ type: VirtualDomElements.Text, text: 'new' }] },
  ]

  expect(diffTree(oldNodes, newNodes)).toStrictEqual(expected)
})

const createNodesWithInvalidChildCounts = (text: string): VirtualDomNode[] => [
  { type: VirtualDomElements.Div, childCount: 2.5 },
  { type: VirtualDomElements.Div, childCount: -1 },
  { type: VirtualDomElements.Span, childCount: NaN },
  { type: VirtualDomElements.Div, childCount: 0.5 },
  { type: VirtualDomElements.Text, text },
]

test('invalid child counts are normalized like arrayToTree', () => {
  const oldNodes = createNodesWithInvalidChildCounts('a')
  const newNodes = createNodesWithInvalidChildCounts('b')
  const expected: Patch[] = []
  diffTrees(arrayToTree(oldNodes), arrayToTree(newNodes), expected, [])

  expect(diffTree(oldNodes, newNodes)).toStrictEqual(removeTrailingNavigationPatches(expected))
})
