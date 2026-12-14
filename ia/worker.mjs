const origin = 'https://agathaandradeoffice-sketch.github.io'
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type, X-Bloom-Codigo',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
}

function reply(status, data) {
  return Response.json(data, { status, headers: cors })
}

async function authorized(value, secret) {
  if (!value || !secret?.trim()) return false
  const digest = text => crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  const [provided, expected] = await Promise.all([digest(value), digest(encodeURIComponent(secret))])
  const a = new Uint8Array(provided)
  const b = new Uint8Array(expected)
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

async function readQuestion(request) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return ''
  if (!request.body) return ''
  const decoder = new TextDecoder()
  let length = 0
  let body = ''
  for await (const chunk of request.body) {
    length += chunk.byteLength
    if (length > 4096) return ''
    body += decoder.decode(chunk, { stream: true })
  }
  const data = JSON.parse(body + decoder.decode())
  return typeof data?.pergunta === 'string' ? data.pergunta.trim() : ''
}

export default {
  async fetch(request, env) {
    if (request.headers.get('Origin') !== origin) {
      return new Response(null, { status: 403, headers: { Vary: 'Origin' } })
    }
    if (new URL(request.url).pathname !== '/teste') return reply(404, { erro: 'Caminho inválido.' })
    // A verificação prévia do navegador não inclui o código e nunca chama a IA.
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'POST') return reply(405, { erro: 'Use POST.' })
    if (!await authorized(request.headers.get('X-Bloom-Codigo'), env.BLOOM_CODIGO)) {
      return reply(401, { erro: 'Confira o código de acesso do Bloom.' })
    }
    if (!env.OPENAI_API_KEY?.trim() || !env.OPENAI_MODEL?.trim()) {
      return reply(503, { erro: 'Confira a configuração do servidor na Cloudflare.' })
    }
    const question = await readQuestion(request).catch(() => '')
    if (!question || question.length > 300) {
      return reply(400, { erro: 'Envie uma pergunta de até 300 caracteres.' })
    }

    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(25000),
        headers: {
          Authorization: 'Bearer ' + env.OPENAI_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL,
          instructions: 'Responda em português do Brasil, em uma ou duas frases curtas.',
          input: question,
          max_output_tokens: 400,
          store: false,
        }),
      })
      if (response.status === 429) return reply(429, { erro: 'Confira o saldo e os limites da API da OpenAI.' })
      if (!response.ok) throw new Error()
      const data = await response.json()
      const answer = data.output.filter(item => item.type === 'message')
        .flatMap(item => item.content)
        .filter(part => part.type === 'output_text')
        .map(part => part.text).join('\n').trim()
      if (!answer) throw new Error()
      return reply(200, { resposta: answer })
    } catch {
      return reply(502, { erro: 'A IA não respondeu. Confira a chave e o modelo na Cloudflare e tente novamente.' })
    }
  },
}
