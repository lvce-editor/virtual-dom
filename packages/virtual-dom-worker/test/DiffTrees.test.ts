import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/constants'
import type { Patch } from '../src/parts/Patch/Patch.ts'
import type { VirtualDomTreeNode } from '../src/parts/VirtualDomTree/VirtualDomTree.ts'
import * as PatchType from '../src/parts/PatchType/PatchType.ts'
import { text } from '../src/parts/Text/Text.ts'
import * as DiffTrees from '../src/parts/VirtualDomDiffTree/DiffTrees.ts'

test('diffTrees - empty trees', () => {
  const patches: Patch[] = []
  DiffTrees.diffTrees([], [], patches, [])
  expect(patches).toStrictEqual([])
})

test('diffTrees - add new node', () => {
  const oldTree: readonly VirtualDomTreeNode[] = []
  const newTree: readonly VirtualDomTreeNode[] = [
    {
      node: {
        type: VirtualDomElements.Div,
        childCount: 0,
      },
      children: [],
    },
  ]
  const patches: Patch[] = []
  DiffTrees.diffTrees(oldTree, newTree, patches, [])
  expect(patches).toStrictEqual([
    {
      type: PatchType.Add,
      nodes: [
        {
          type: VirtualDomElements.Div,
          childCount: 0,
        },
      ],
    },
  ])
})

test('diffTrees - add deeply nested tree', () => {
  const depth = 20_000
  let root: VirtualDomTreeNode = {
    node: {
      type: VirtualDomElements.Div,
      childCount: 0,
    },
    children: [],
  }
  for (let i = 1; i < depth; i++) {
    root = {
      node: {
        type: VirtualDomElements.Div,
        childCount: 1,
      },
      children: [root],
    }
  }
  const patches: Patch[] = []

  DiffTrees.diffTrees([], [root], patches, [])

  expect(patches).toHaveLength(1)
  expect(patches[0]).toMatchObject({
    type: PatchType.Add,
  })
  const patch = patches[0]
  if (patch.type !== PatchType.Add) {
    throw new Error('expected add patch')
  }
  expect(patch.nodes).toHaveLength(depth)
})

test.todo('diffTrees - remove old node')

test.todo('diffTrees - add node with children')

test.todo('diffTrees - compare nested trees')

test('diffTrees - multiple siblings', () => {
  const oldTree: readonly VirtualDomTreeNode[] = [
    {
      node: text('one'),
      children: [],
    },
    {
      node: text('two'),
      children: [],
    },
  ]
  const newTree: readonly VirtualDomTreeNode[] = [
    {
      node: text('uno'),
      children: [],
    },
    {
      node: text('dos'),
      children: [],
    },
  ]
  const patches: Patch[] = []
  DiffTrees.diffTrees(oldTree, newTree, patches, [])
  expect(patches).toStrictEqual([
    {
      type: PatchType.NavigateChild,
      index: 0,
    },
    {
      type: PatchType.SetText,
      value: 'uno',
    },
    {
      type: PatchType.NavigateSibling,
      index: 1,
    },
    {
      type: PatchType.SetText,
      value: 'dos',
    },
    {
      type: PatchType.NavigateParent,
    },
  ])
})

test('diffTrees - text node split differently', () => {
  // Old: text "Ab" + text "out"
  // New: text "Abo" + text "ut"
  const oldTree: readonly VirtualDomTreeNode[] = [
    {
      node: {
        type: VirtualDomElements.Div,
        childCount: 2,
      },
      children: [
        {
          node: {
            type: VirtualDomElements.Span,
            childCount: 1,
          },
          children: [
            {
              node: text('Ab'),
              children: [],
            },
          ],
        },
        {
          node: text('out'),
          children: [],
        },
      ],
    },
  ]
  const newTree: readonly VirtualDomTreeNode[] = [
    {
      node: {
        type: VirtualDomElements.Div,
        childCount: 2,
      },
      children: [
        {
          node: {
            type: VirtualDomElements.Span,
            childCount: 1,
          },
          children: [
            {
              node: text('Abo'),
              children: [],
            },
          ],
        },
        {
          node: text('ut'),
          children: [],
        },
      ],
    },
  ]
  const patches: Patch[] = []
  DiffTrees.diffTrees(oldTree, newTree, patches, [])
  expect(patches).toStrictEqual([
    {
      navigations: [PatchType.NavigateChild, 0, PatchType.NavigateChild, 0],
      type: PatchType.MultiNavigation,
    },
    {
      type: PatchType.SetText,
      value: 'Abo',
    },
    {
      navigations: [PatchType.NavigateParent, 0, PatchType.NavigateSibling, 1],
      type: PatchType.MultiNavigation,
    },
    {
      type: PatchType.SetText,
      value: 'ut',
    },
    {
      type: PatchType.NavigateParent,
    },
  ])
})
