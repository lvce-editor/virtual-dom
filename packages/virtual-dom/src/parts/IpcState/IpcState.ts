interface EventIpc {
  readonly send: (method: string, ...args: readonly unknown[]) => void
}

const state: { ipc?: EventIpc | undefined } = {
  ipc: undefined,
}

export const getIpc = (): EventIpc => {
  return state.ipc!
}

export const setIpc = (value: EventIpc | undefined): void => {
  state.ipc = value
}
