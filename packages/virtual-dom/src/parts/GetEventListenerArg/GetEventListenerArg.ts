type ClipboardItemData =
  | { readonly kind: 'string'; readonly type: string; readonly value: string }
  | {
      readonly kind: 'file-legacy'
      readonly type: string
      readonly value: File | null
    }
  | {
      readonly file: File | null
      readonly kind: 'file'
      readonly type: string
      readonly value: FileSystemHandle
    }

type FileTransferItem = DataTransferItem & {
  readonly getAsFileSystemHandle?: () => Promise<FileSystemHandle | undefined>
}

interface NamedEventTarget extends Element {
  readonly name?: string
}

type SerializableEvent = MouseEvent &
  WheelEvent &
  KeyboardEvent &
  ClipboardEvent &
  DragEvent &
  InputEvent & {
    readonly target: NamedEventTarget & HTMLInputElement & HTMLAnchorElement & HTMLImageElement
    readonly currentTarget: Element | null
  }
import * as DropData from '../DropData/DropData.ts'
import * as FileHandles from '../FileHandles/FileHandles.ts'

const unwrapItemString = async (item: Readonly<DataTransferItem>): Promise<ClipboardItemData> => {
  const { resolve, promise } = Promise.withResolvers<string>()
  item.getAsString(resolve)
  const value = await promise
  return {
    kind: 'string',
    type: item.type,
    value,
  }
}

const unwrapItemFile = async (item: Readonly<FileTransferItem>): Promise<ClipboardItemData> => {
  if (item.getAsFileSystemHandle) {
    const nativeFile = item.getAsFile()
    const fileHandle = await item.getAsFileSystemHandle()
    if (!fileHandle) {
      return {
        kind: 'file-legacy',
        type: item.type,
        value: nativeFile,
      }
    }
    return {
      file: nativeFile,
      kind: 'file',
      type: item.type,
      value: fileHandle,
    }
  }
  const file = item.getAsFile()
  return {
    kind: 'file-legacy',
    type: item.type,
    value: file,
  }
}

const unknownItem = {
  kind: 'unknown',
  type: '',
  value: '',
}

const unwrapItem = (item: Readonly<FileTransferItem>): Promise<ClipboardItemData> | typeof unknownItem => {
  switch (item.kind) {
    case 'file':
      return unwrapItemFile(item)
    case 'string':
      return unwrapItemString(item)
    default:
      return unknownItem
  }
}

const handleClipboardDataFiles = (event: ClipboardEvent): readonly File[] => {
  if (!event.clipboardData) {
    return []
  }
  const files: File[] = []
  for (const item of event.clipboardData.items) {
    if (item.kind !== 'file') {
      continue
    }
    const file = item.getAsFile()
    if (file) {
      files.push(file)
    }
  }
  return files
}

const handleClipboardDataFiles2 = (event: ClipboardEvent): readonly number[] => {
  if (!event.clipboardData) {
    return []
  }
  const fileItems = [...event.clipboardData.items].filter((item) => item.kind === 'file')
  const promises = fileItems.map(unwrapItem)
  return promises.map((promise) => FileHandles.add(promise as unknown as Promise<FileSystemHandle>))
}

const getTargetName = (event: Readonly<SerializableEvent>): string => {
  const { target } = event
  if (target.name) {
    return target.name
  }
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- event.target is not always an Element at runtime (document, window, text nodes)
  const namedTarget = target.closest?.<NamedEventTarget>('[name]') || target.parentElement?.closest?.<NamedEventTarget>('[name]')
  if (event.currentTarget?.contains && namedTarget !== event.currentTarget && !event.currentTarget.contains(namedTarget ?? null)) {
    return ''
  }
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- event.target is not always an Element at runtime (document, window, text nodes)
  return namedTarget?.getAttribute?.('name') || namedTarget?.name || ''
}

const getNestedProperty = (value: unknown, path: string): unknown => {
  const parts = path.split('.')
  let current = value
  for (const part of parts) {
    if (current === undefined || current === null) {
      return undefined
    }
    current = (current as Readonly<Record<string, unknown>>)[part]
  }
  return current
}

export const getEventListenerArg = (param: string, value: unknown): unknown => {
  const event = value as SerializableEvent
  if (param === 'event.clipboardData.files') {
    return handleClipboardDataFiles(event)
  }
  if (param === 'event.clipboardData.files2') {
    return handleClipboardDataFiles2(event)
  }
  if (param === 'event.clipboardData.text') {
    return event.clipboardData?.getData('text/plain') || ''
  }
  switch (param) {
    case 'event.altKey':
      return event.altKey
    case 'event.button':
      return event.button
    case 'event.clientX':
      return event.clientX
    case 'event.clientY':
      return event.clientY
    case 'event.ctrlKey':
      return event.ctrlKey
    case 'event.data':
      return event.data
    case 'event.dataTransfer.files':
      return event.dataTransfer!.files
    case 'event.defaultPrevented':
      return event.defaultPrevented
    case 'event.deltaMode':
      return event.deltaMode
    case 'event.deltaX':
      return event.deltaX
    case 'event.deltaY':
      return event.deltaY
    case 'event.detail':
      return event.detail
    case 'event.dropId':
      if (event.type !== 'drop') {
        throw new Error('event.dropId is only available for drop events')
      }
      return DropData.add(event.dataTransfer || null)
    case 'event.inputType':
      return event.inputType
    case 'event.isTrusted':
      return event.isTrusted
    case 'event.key':
      return event.key
    case 'event.shiftKey':
      return event.shiftKey
    case 'event.target.checked':
      return event.target.checked
    case 'event.target.className':
      return event.target.className
    case 'event.target.href':
      return event.target.href
    case 'event.target.name':
      return getTargetName(event)
    case 'event.target.nodeName':
      return event.target.nodeName
    case 'event.target.scrollTop':
      return event.target.scrollTop
    case 'event.target.selectionEnd':
      return event.target.selectionEnd
    case 'event.target.selectionStart':
      return event.target.selectionStart
    case 'event.target.src':
      return event.target.src
    case 'event.target.value':
      return event.target.value
    case 'event.x':
      return event.x
    case 'event.y':
      return event.y
    default:
      if (typeof param === 'string' && param.startsWith('event.currentTarget.')) {
        const path = param.slice('event.currentTarget.'.length)
        return getNestedProperty(event.currentTarget, path)
      }
      if (typeof param === 'string' && param.startsWith('event.target.')) {
        const path = param.slice('event.target.'.length)
        return getNestedProperty(event.target, path)
      }
      return param
  }
}
