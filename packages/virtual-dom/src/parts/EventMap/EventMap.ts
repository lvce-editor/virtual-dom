type DomEventCallback = { handle(event: Event): void }['handle']

export type EventHandler = DomEventCallback & {
  readonly capture?: boolean
  readonly passive?: boolean
}

export type EventMap = Readonly<
  Record<string, EventHandler | boolean | undefined>
> & {
  readonly returnValue?: boolean
}
