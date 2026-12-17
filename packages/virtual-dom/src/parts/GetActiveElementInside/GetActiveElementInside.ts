export const getActiveElementInside = ($Viewlet: HTMLElement | undefined): HTMLElement | undefined => {
  if (!$Viewlet) {
    return undefined
  }
  const $ActiveElement = document.activeElement as HTMLElement | null
  if (!$ActiveElement || !$Viewlet.contains($ActiveElement)) {
    return undefined
  }
  return $ActiveElement
}
