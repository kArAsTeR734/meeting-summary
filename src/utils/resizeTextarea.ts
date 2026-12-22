export function resizeTextarea(field: HTMLTextAreaElement) {
  if (CSS.supports('field-sizing: content')) return

  field.style.height = 'auto'
  field.style.height = `${field.scrollHeight}px`
}
