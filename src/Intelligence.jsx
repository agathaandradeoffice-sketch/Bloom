import React, { useEffect, useRef, useState } from 'react'

const key = 'bloom.inteligencia.v1'
const question = 'Como posso organizar meu armário de beleza em um passo simples?'

function restore() {
  try { return JSON.parse(localStorage.getItem(key)) || {} }
  catch { return {} }
}

export default function Intelligence() {
  const [settings, setSettings] = useState(restore)
  const [message, setMessage] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(null)
  useEffect(() => () => pending.current?.abort(), [])

  function change(event) {
    const { name, value } = event.target
    setSettings(previous => ({ ...previous, [name]: value }))
    setAnswer('')
    setMessage('')
  }

  function clear() {
    setSettings({})
    setAnswer('')
    try {
      localStorage.removeItem(key)
      setMessage('Configuração removida deste navegador.')
    } catch {
      setMessage('Não foi possível apagar a configuração deste navegador.')
    }
  }

  async function test(event) {
    event.preventDefault()
    if (busy) return
    setAnswer('')
    setMessage('')
    let url
    try {
      url = new URL(settings.server.trim())
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
          !['/', '/teste', '/teste/'].includes(url.pathname)) throw new Error()
    } catch {
      return setMessage('Cole o endereço HTTPS do Worker, sem parâmetros.')
    }
    const code = settings.code.trim()
    if (!code || /^sk-/i.test(code)) return setMessage('Use o código do Bloom. A chave da OpenAI fica somente na Cloudflare.')
    try {
      localStorage.setItem(key, JSON.stringify({ server: url.origin, code }))
    } catch {
      return setMessage('Não foi possível guardar a configuração. Confira o armazenamento do navegador.')
    }
    if (!navigator.onLine) return setMessage('Configuração salva. Conecte-se à internet para testar a IA.')
    setBusy(true)
    const controller = new AbortController()
    pending.current = controller
    const timer = setTimeout(() => controller.abort(), 32000)
    try {
      const response = await fetch(url.origin + '/teste', {
        method: 'POST', signal: controller.signal, redirect: 'error', credentials: 'omit',
        cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', 'X-Bloom-Codigo': encodeURIComponent(code) },
        body: JSON.stringify({ pergunta: question }),
      })
      const data = await response.json()
      if (!response.ok) setMessage(typeof data.erro === 'string' ? data.erro : 'Confira o servidor e o código.')
      else if (typeof data.resposta === 'string' && data.resposta.trim()) setAnswer(data.resposta)
      else setMessage('O servidor não devolveu uma resposta válida.')
    } catch {
      setMessage('Não foi possível conectar. Confira a internet e o endereço do Worker e tente novamente.')
    } finally {
      clearTimeout(timer)
      setBusy(false)
    }
  }

  return <section className="intelligence" aria-labelledby="ai-title">
    <h2 id="ai-title">Inteligência</h2>
    <p>Teste a conexão com a IA do Bloom.</p>
    <form onSubmit={test} autoComplete="off">
      <label>Endereço do servidor
        <input name="server" type="url" required placeholder="https://bloom-ia.exemplo.workers.dev"
          autoCapitalize="none" spellCheck={false} disabled={busy} value={settings.server || ''} onChange={change} />
      </label>
      <label>Código de acesso
        <input name="code" type="password" required maxLength={256} placeholder="Seu código do Bloom"
          autoComplete="off" disabled={busy} value={settings.code || ''} onChange={change} />
      </label>
      <p>Ao testar, o Bloom guarda os dois campos neste navegador e envia o código ao servidor indicado. Use apenas o seu Worker. Nunca digite a chave da OpenAI aqui.</p>
      <div className="ai-question"><strong>Pergunta de teste</strong>{question}</div>
      <button className="primary" disabled={busy}>{busy ? 'Testando…' : 'Testar'}</button>
      <div role="status">
        {message && <p>{message}</p>}
        {answer && <div className="ai-answer"><strong>Resposta da IA</strong>{answer}</div>}
      </div>
      <button type="button" className="clear-settings" disabled={busy} onClick={clear}>Limpar configuração</button>
    </form>
  </section>
}
