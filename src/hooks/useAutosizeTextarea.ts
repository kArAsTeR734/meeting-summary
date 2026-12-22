import { useLayoutEffect, useRef } from 'react'
import { resizeTextarea } from '../utils/resizeTextarea'

export function useAutosizeTextarea() {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const field = textareaRef.current
    if (!field || CSS.supports('field-sizing: content')) return

    const resize = () => resizeTextarea(field)
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  return textareaRef
}
