export const nameAnonymousFunction = (fn: object, name: string): void => {
  Object.defineProperty(fn, 'name', {
    value: name,
  })
}
