import { uidSymbol } from '../UidSymbol/UidSymbol.ts'

export const getUidTarget = ($Element: HTMLElement): HTMLElement | undefined => {
  let $Current: HTMLElement | null = $Element
  while ($Current) {
    if (Object.getOwnPropertyDescriptor($Current, uidSymbol)?.value) {
      return $Current
    }
    $Current = $Current.parentNode as HTMLElement | null
  }
  return undefined
}
