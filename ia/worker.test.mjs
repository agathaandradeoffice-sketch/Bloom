import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './worker.mjs'

const origin = 'https://agathaandradeoffice-sketch.github.io'
const env = { OPENAI_API_KEY: crypto.randomUUID(), BLOOM_CODIGO: crypto.randomUUID(), OPENAI_MODEL: 'modelo-de-teste' }
const url = 'https://example.com/teste'
function call({ method = 'POST', source = origin, code = env.BLOOM_CODIGO, pergunta = 'Olá!', config = env } = {}) {
  return worker.fetch(new Request(url, {
    method,
    headers: { Origin: source, 'Content-Type': 'application/json', 'X-Bloom-Codigo': code },
    body: method === 'POST' ? JSON.stringify({ pergunta }) : undefined,
  }), config)
}

test('pré-verificação, origem, código, tamanho e segredos ausentes', async t => {
  const upstream = t.mock.method(globalThis, 'fetch', () => { throw new Error() })
  const options = await call({ method: 'OPTIONS', code: '' })
  assert.equal(options.status, 204)
  assert.equal(options.headers.get('Access-Control-Allow-Origin'), origin)
  for (const source of ['', 'https://example.com', origin + '.example.com']) {
    const denied = await call({ source })
    assert.equal(denied.status, 403)
    assert.equal(denied.headers.get('Access-Control-Allow-Origin'), null)
  }
  assert.equal((await call({ method: 'GET' })).status, 405)
  assert.equal((await call({ code: '' })).status, 401)
  assert.equal((await call({ code: 'incorreto' })).status, 401)
  assert.equal((await call({ config: {} })).status, 401)
  assert.equal((await call({ config: { BLOOM_CODIGO: env.BLOOM_CODIGO } })).status, 503)
  for (const pergunta of [null, '   ', 'a'.repeat(301), 'b'.repeat(5000)]) {
    assert.equal((await call({ pergunta })).status, 400)
  }
  assert.equal(upstream.mock.callCount(), 0)
})

test('encaminha só a pergunta e não expõe credenciais nem erros internos', async t => {
  const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json({
    output: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: 'Olá!' }] }],
  }))
  const result = await call()
  assert.deepEqual(await result.json(), { resposta: 'Olá!' })
  const [endpoint, options] = upstream.mock.calls[0].arguments
  assert.equal(endpoint, 'https://api.openai.com/v1/responses')
  assert.equal(JSON.parse(options.body).model, env.OPENAI_MODEL)
  assert.equal(JSON.parse(options.body).store, false)
  assert.ok(!JSON.stringify(options).includes(env.BLOOM_CODIGO))
  upstream.mock.mockImplementation(async () => new Response(env.OPENAI_API_KEY, { status: 401 }))
  const failed = await call()
  assert.equal(failed.status, 502)
  assert.ok(!(await failed.text()).includes(env.OPENAI_API_KEY))
})
