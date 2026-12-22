import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { apiErrorMessages } from '../shared/api/errorCodes'
import type { Exchange } from '../types/chat'
import { resizeTextarea } from '../utils/resizeTextarea'
import { useAutosizeTextarea } from './useAutosizeTextarea'

const exampleTranscript = `Оля: Первую версию выпускаем в пятницу. Договорились?
Аня: Да. Я возьму макет главной страницы.
Оля: Борис, проверь, пожалуйста, форму регистрации.
Борис: Хорошо, я проверю форму.
Оля: Спасибо. После выпуска соберём обратную связь от команды.`

type TranscriptComposerOptions = {
  isProcessing: boolean
  submit: (transcript: string) => Promise<boolean> | undefined
  retry: (exchange: Exchange) => Promise<boolean> | undefined
}

function setDraft(field: HTMLTextAreaElement, draft: string) {
  field.value = draft
  resizeTextarea(field)
}

async function restoreOnFailure(field: HTMLTextAreaElement, draft: string, attempt: Promise<boolean>) {
  if (!(await attempt) && !field.value) setDraft(field, draft)
}

export function useTranscriptComposer({ isProcessing, submit, retry }: TranscriptComposerOptions) {
  const textareaRef = useAutosizeTextarea()
  const [validationMessage, setValidationMessage] = useState('')

  function fillTranscript(transcript: string) {
    const field = textareaRef.current
    if (!field) return
    if (field.value && field.value !== transcript
      && !window.confirm('Заменить текущий черновик?')) return

    setDraft(field, transcript)
    field.focus()
    setValidationMessage('')
  }

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = textareaRef.current
    if (!field || isProcessing) return

    const draft = field.value
    const transcript = draft.trim()
    if (!transcript) {
      setValidationMessage(apiErrorMessages.invalid_input)
      field.focus()
      return
    }

    const attempt = submit(transcript)
    if (!attempt) return

    setDraft(field, '')
    setValidationMessage('')
    await restoreOnFailure(field, draft, attempt)
  }

  async function retryExchange(exchange: Exchange) {
    const field = textareaRef.current
    if (!field) return

    const attempt = retry(exchange)
    if (!attempt) return

    const draftMatches = field.value.trim() === exchange.transcript
    const originalDraft = draftMatches ? field.value : exchange.transcript
    if (draftMatches) setDraft(field, '')
    setValidationMessage('')
    await restoreOnFailure(field, originalDraft, attempt)
  }

  return {
    controls: {
      textareaRef,
      validationMessage,
      onChange: () => {
        const field = textareaRef.current
        if (field) resizeTextarea(field)
        setValidationMessage('')
      },
      onExample: () => fillTranscript(exampleTranscript),
      onSubmit,
    },
    fillTranscript,
    retryExchange,
  }
}
