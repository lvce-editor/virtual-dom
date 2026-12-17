import { test, expect } from '../src/fixtures.ts'
import { element, runSequence } from './edge-case-sequence-helper.ts'

const CombiningAcute = '\u{301}'
const CombiningCedilla = '\u{327}'
const RightToLeftMark = '\u{200F}'
const LeftToRightMark = '\u{200E}'
const ZeroWidthSpace = '\u{200B}'
const LeftToRightIsolate = '\u{2066}'
const PopDirectionalIsolate = '\u{2069}'
const ZeroWidthJoiner = '\u{200D}'
const NoBreakSpace = '\u{A0}'
const LineSeparator = '\u{2028}'
const ParagraphSeparator = '\u{2029}'

const cases = [
  {
    name: 'changes only the middle of three adjacent text nodes',
    values: [
      ['left', 'old', 'right'],
      ['left', 'new', 'right'],
      ['left', '', 'right'],
    ],
  },
  {
    name: 'fills three adjacent empty text nodes independently',
    values: [
      ['', '', ''],
      ['a', '', 'c'],
      ['a', 'b', 'c'],
    ],
  },
  {
    name: 'preserves empty boundaries when shrinking the text-node list',
    values: [['', 'middle', ''], ['', ''], ['restored']],
  },
  {
    name: 'keeps whitespace-only nodes separate through updates',
    values: [
      [' ', '\t', '\n'],
      ['\n', '  ', '\t'],
      ['', '\r\n', ' '],
    ],
  },
  {
    name: 'replaces surrogate pairs without damaging adjacent text',
    values: [
      ['😀', 'end'],
      ['🧑‍💻', 'end'],
      ['𠮷', 'done'],
    ],
  },
  {
    name: 'preserves combining characters without normalizing text',
    values: [
      ['é', 'tail'],
      [`e${CombiningAcute}`, 'tail'],
      [`e${CombiningAcute}${CombiningCedilla}`, 'tail'],
    ],
  },
  {
    name: 'renders markup-like text literally across updates',
    values: [['<b>old</b>'], ['<script>throw 1</script>', '&amp;'], ['<!-- comment -->', '<img src=x>']],
  },
  {
    name: 'preserves bidirectional marks and zero-width characters',
    values: [
      ['abc'],
      [`${RightToLeftMark}שלום${LeftToRightMark}`, ZeroWidthSpace],
      [`${LeftToRightIsolate}abc${PopDirectionalIsolate}`, ZeroWidthJoiner],
    ],
  },
  {
    name: 'does not coalesce identical adjacent text nodes',
    values: [
      ['same', 'same', 'same'],
      ['same', 'different', 'same'],
      ['same', 'same', 'same'],
    ],
  },
  {
    name: 'distinguishes line endings and nonbreaking spaces',
    values: [
      ['a\r\nb', NoBreakSpace],
      ['a\nb', ' '],
      ['a\rb', `${LineSeparator}${ParagraphSeparator}`],
    ],
  },
]

for (const scenario of cases) {
  test(`diff text sequence - ${scenario.name}`, async ({ page }) => {
    const result = await runSequence(page, {
      trees: scenario.values.map((values) => element('Div', values, { id: 'target' })),
      read: { selector: '#target', childNodes: true },
    })
    expect(result).toEqual(
      scenario.values.map((values) => ({
        sameNode: true,
        childNodes: values.map((value) => ({ type: 3, value })),
      })),
    )
  })
}
