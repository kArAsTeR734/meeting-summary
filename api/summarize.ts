import { handleSummarize } from '../server/summarize-handler.js'

export default {
  fetch(request: Request) {
    return handleSummarize(request, { apiKey: process.env.SIMPLECLAW_API_KEY })
  },
}
