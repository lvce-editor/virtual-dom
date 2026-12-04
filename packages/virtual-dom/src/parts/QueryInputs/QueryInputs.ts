export const queryInputs = (
  $Viewlet: HTMLElement,
): readonly (HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement)[] => {
  return [
    ...$Viewlet.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >(':scope input, :scope textarea, :scope select'),
  ]
}
