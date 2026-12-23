import * as VirtualDomElementProp from '../VirtualDomElementProp/VirtualDomElementProp.ts'

const isStructuralKey = (key: string): boolean => {
  return key === 'childCount' || key === 'type'
}

// skipKey lets reference nodes leave out their 'uid' without copying the props object.
export const setProps = ($Element, props, eventMap, newEventMap, skipKey?: string): void => {
  for (const key in props) {
    if (key === skipKey || isStructuralKey(key)) {
      continue
    }
    VirtualDomElementProp.setProp($Element, key, props[key], eventMap, newEventMap)
  }
}
