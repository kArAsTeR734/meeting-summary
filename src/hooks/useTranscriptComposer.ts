import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { apiErrorMessages } from '../../shared/api'
import { exampleTranscript } from '../data/exampleTranscript'
import type { Exchange } from '../types/chat'

export function useTranscriptComposer(
  submit: (transcript: string) => Promise<boolean>,
  retry: (exchange: Exchange) => Promise<boolean>,
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [validationMessage, setValidationMessage] = useState('')

  function fillTranscript(transcript: string) {
    const field = textareaRef.current
    if (!field) return

    field.value = transcript
    field.focus()
    setValidationMessage('')
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = textareaRef.current
    if (!field) return

    const draft = field.value
    const transcript = draft.trim()
    if (!transcript) {
      setValidationMessage(apiErrorMessages.invalid_input)
      field.focus()
      return
    }

    const completed = await submit(transcript)
    if (completed && field.value === draft) field.value = ''
  }

  async function retryExchange(exchange: Exchange) {
    const field = textareaRef.current
    const draft = field?.value
    const completed = await retry(exchange)
    if (completed && field && field.value === draft && draft?.trim() === exchange.transcript) {
      field.value = ''
    }
  }

  return {
    controls: {
      textareaRef,
      validationMessage,
      onChange: () => setValidationMessage(''),
      onExample: () => fillTranscript(exampleTranscript),
      onSubmit,
    },
    fillTranscript,
    retryExchange,
  }
}
