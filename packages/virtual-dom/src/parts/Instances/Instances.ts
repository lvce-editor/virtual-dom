interface Instance {
  readonly state?: { readonly $Viewlet: HTMLElement }
}

const instances: Record<string, Instance | undefined> = Object.create(null)

export const get = (viewletId: string | number): Instance | undefined => {
  return instances[viewletId]
}

export const set = (viewletId: string | number, instance: Instance): void => {
  instances[viewletId] = instance
}
