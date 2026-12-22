import { useLayoutEffect, useRef } from 'react'
import type { Exchange } from '../types/chat'

const responseInset = 12

export function useChatScroll(lastRequestedExchange: Exchange | undefined) {
  const historyRef = useRef<HTMLDivElement>(null)
  const responseRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const history = historyRef.current
    const response = responseRef.current
    if (!history || !response || !lastRequestedExchange) return

    const viewport = history.getBoundingClientRect()
    const bounds = response.getBoundingClientRect()
    if (lastRequestedExchange.outcome.status === 'processing') {
      if (bounds.top < viewport.top) {
        history.scrollTop += bounds.top - viewport.top - responseInset
      } else if (bounds.bottom > viewport.bottom - responseInset) {
        history.scrollTop += bounds.bottom - viewport.bottom + responseInset
      }
      return
    }

    // Keep the response heading visible without jumping away from older messages.
    const roomAboveResponse = bounds.top - viewport.top - responseInset
    const overflowBelow = bounds.bottom - viewport.bottom + responseInset
    if (bounds.top < viewport.bottom && roomAboveResponse > 0 && overflowBelow > 0) {
      history.scrollTop += Math.min(overflowBelow, roomAboveResponse)
    }

    // On short screens the page can clip a response that is visible inside the history.
    const visibleResponse = response.getBoundingClientRect()
    if (viewport.top < 0 && viewport.bottom > 0 && visibleResponse.top < 0 && visibleResponse.bottom > 0) {
      response.scrollIntoView({ block: 'start', inline: 'nearest' })
    }
  }, [lastRequestedExchange])

  return { historyRef, responseRef }
}
