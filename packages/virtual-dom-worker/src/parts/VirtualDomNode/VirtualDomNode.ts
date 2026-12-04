export interface VirtualDomNode {
  readonly childCount?: number
  readonly [key: string]: unknown
  readonly type: number
}
