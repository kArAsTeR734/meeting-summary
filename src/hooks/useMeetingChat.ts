import { useRef, useState } from 'react'
import type { Exchange } from '../types/chat'
import { summarizeTranscript } from '../utils/summarizeTranscript'

export function useMeetingChat() {
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const [lastRequestedId, setLastRequestedId] = useState<number>()
  const inFlight = useRef(false)
  const nextId = useRef(0)
  const lastRequestedExchange = exchanges.find((entry) => entry.id === lastRequestedId)

  function processTranscript(transcript: string, retryId?: number): Promise<boolean> | undefined {
    if (inFlight.current) return

    inFlight.current = true
    const id = retryId ?? ++nextId.current
    const exchange: Exchange = { id, transcript, outcome: { status: 'processing' } }
    setLastRequestedId(id)
    setExchanges((previous) => retryId === undefined
      ? [...previous, exchange]
      : previous.map((entry) => entry.id === id ? exchange : entry))

    return summarizeTranscript(transcript)
      .then((outcome) => {
        setExchanges((previous) => previous.map((entry) => entry.id === id ? { ...entry, outcome } : entry))
        return outcome.status === 'completed'
      })
      .finally(() => {
        inFlight.current = false
      })
  }

  return {
    exchanges,
    lastRequestedExchange,
    isProcessing: lastRequestedExchange?.outcome.status === 'processing',
    submit: (transcript: string) => processTranscript(transcript),
    retry: (exchange: Exchange) => processTranscript(exchange.transcript, exchange.id),
  }
}
