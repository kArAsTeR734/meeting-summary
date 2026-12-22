import type { IncomingMessage, ServerResponse } from 'node:http'
import { text } from 'node:stream/consumers'
import type { Plugin } from 'vite'
import { summarizePath } from '../src/shared/api/summarizePath.ts'
import type { SimpleClawConfig } from './simpleclaw.ts'
import { apiError, handleSummarize } from './summarize-handler.ts'

async function toWebRequest(incoming: IncomingMessage): Promise<Request> {
  const headers = new Headers()
  for (const [name, value] of Object.entries(incoming.headers)) {
    if (typeof value === 'string') headers.set(name, value)
    else value?.forEach((item) => headers.append(name, item))
  }

  const body = incoming.method === 'POST' ? await text(incoming) : undefined
  return new Request(new URL(summarizePath, 'http://localhost'), { method: incoming.method, headers, body })
}

async function writeResponse(response: Response, outgoing: ServerResponse) {
  outgoing.writeHead(response.status, Object.fromEntries(response.headers))
  outgoing.end(Buffer.from(await response.arrayBuffer()))
}

export function meetingSummaryApi(config: SimpleClawConfig): Plugin {
  return {
    name: 'meeting-summary-api',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?', 1)[0] !== summarizePath) {
          next()
          return
        }

        void toWebRequest(request)
          .then((webRequest) => handleSummarize(webRequest, config))
          .then((result) => writeResponse(result, response))
          .catch(() => {
            if (!response.headersSent) return writeResponse(apiError('unavailable'), response)
            response.end()
          })
      })
    },
  }
}
