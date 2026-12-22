import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { MeetingSummary } from '../shared/summary'

type Reply = (response: ServerResponse) => void | Promise<void>

export function createProviderFixture() {
  const calls: unknown[] = []
  const replies: Reply[] = []

  async function handleRequest(request: IncomingMessage, response: ServerResponse) {
    const chunks: Buffer[] = []
    for await (const chunk of request) chunks.push(chunk)
    calls.push(JSON.parse(Buffer.concat(chunks).toString('utf8')))

    if (request.url !== '/v1/chat/completions' || request.method !== 'POST' ||
        request.headers.authorization !== 'Bearer playwright-fixture') {
      return respondJson(response, 401, { error: 'Unexpected request to provider fixture' })
    }

    const reply = replies.shift()
    if (!reply) return respondJson(response, 500, { error: 'Unexpected provider call' })
    await reply(response)
  }

  const server = createServer((request, response) => {
    void handleRequest(request, response).catch(() => {
      if (!response.headersSent) respondJson(response, 500, { error: 'Fixture failed' })
      else response.end()
    })
  })

  return {
    calls,
    replies,
    reset() {
      calls.length = 0
      replies.length = 0
    },
    start: () => new Promise<void>((resolve, reject) => {
      server.once('error', reject)
      server.listen(4174, '127.0.0.1', resolve)
    }),
    stop: () => new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
      server.closeAllConnections()
    }),
  }
}

export function respondJson(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify(body))
}

export function completion(response: ServerResponse, result: MeetingSummary) {
  respondJson(response, 200, {
    choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(result) } }],
  })
}
