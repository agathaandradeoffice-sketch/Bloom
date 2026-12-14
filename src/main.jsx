import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import { expiryInfo } from './expiry.mjs'
import './style.css'

const storageKey = 'bloom.produtos.v1'
const categories = {
  Skincare: 'M8 3h8v5H8z M9 8v3l-3 3v7h12v-7l-3-3V8 M6 15h12',
  Maquiagem: 'M9 12V4q0-2 2-1l4 3v6 M8 12h8v9H8z M8 15h8',
  Cabelo: 'M7 3h10v5H7z M8 8l-2 4v9h12v-9l-2-4 M6 13h12 M10 17h4',
  Corpo: 'M5 3h14l-3 14H8z M8 17v4h8v-4 M6 6h12 M10 11h4',
  Perfume: 'M9 3h6v4H9z M12 7v3 M7 10h10q3 0 3 3v5q0 3-3 3H7q-3 0-3-3v-5q0-3 3-3z M10 14h4v3h-4z',
}

function useToday() {
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    let timer
    function refresh() {
      const now = new Date()
      setToday(now)
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      clearTimeout(timer)
      timer = setTimeout(refresh, midnight - now)
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  return today
}

function ProductCard({ item, expiry, onDelete }) {
  return <li>
    <div className="category">
      {item.category && <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
        fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        <path d={categories[item.category]} />
      </svg>}
      {item.category || 'Sem categoria'}
    </div>
    <h3>{item.name}</h3>
    <p>{item.brand || 'Marca não informada'}</p>
    {expiry && <>
      <time dateTime={item.expiry}>Vence em {expiry.label}</time>
      {expiry.status && <span className={'badge ' + expiry.status}>
        {expiry.status === 'soon' ? 'Vence em breve' : 'Vencido'}
      </span>}
    </>}
    <button aria-label={'Excluir ' + item.name} onClick={() => {
      if (window.confirm('Excluir “' + item.name + '” do armário?')) onDelete()
    }}>Excluir</button>
  </li>
}

function readProducts() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || [] }
  catch { return [] }
}

function App() {
  const [products, setProducts] = useState(readProducts)
  const today = useToday()
  const cards = products.map(item => ({ item, expiry: expiryInfo(item.expiry, today) })).reverse()
  const soon = cards.filter(card => card.expiry?.status === 'soon').length
  const expired = cards.filter(card => card.expiry?.status === 'expired').length
  const [error, setError] = useState('')
  const [install, setInstall] = useState(null)
  const [installed, setInstalled] = useState(window.navigator.standalone || matchMedia('(display-mode: standalone)').matches)
  const add = useRef(null)
  const help = useRef(null)

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault()
      setInstall(event)
    })
    window.addEventListener('appinstalled', () => setInstalled(true))
  }, [])

  function save(list) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(list))
      setError('')
    } catch {
      setError('O navegador bloqueou o armazenamento. As alterações podem se perder ao fechar o Bloom.')
    }
    setProducts(list)
  }

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const name = form.elements.product.value.trim()
    if (!name) return
    const brand = form.elements.brand.value.trim()
    const category = form.elements.category.value
    if (!brand || !category) return
    const field = form.elements.expiry
    // Navegadores sem seletor de mês usam o formato brasileiro MM/AAAA.
    const expiry = field.type === 'month' ? field.value : field.value.split('/').reverse().join('-')
    save([...products, { name, brand, category, expiry, id: crypto.randomUUID() }])
    add.current.close()
  }

  return <>
    <header>
      <div className="brand"><img src="./flor-192.png" alt="" />Meu armário de beleza</div>
      {!installed && <button className="install" onClick={() => {
        if (!install) return help.current.showModal()
        install.prompt()
        setInstall(null)
      }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>
        </svg>Instalar<span> Bloom</span>
      </button>}
    </header>
    <main>
      <h1>Bloom</h1>
      <p lang="en">Be beautiful. Be confident. Be free.</p>
      {!products.length && <>
        <img className="vanity" src="./penteadeira.svg" alt="" />
        <h2>Seu armário de beleza está vazio</h2>
      </>}
      <div className="toolbar">
        <p role="status">{products.length} {products.length === 1 ? 'produto' : 'produtos'}</p>
        <button className="primary" onClick={() => add.current.showModal()}>
          <span aria-hidden="true">＋</span> Adicionar produto
        </button>
      </div>
      {products.length > 0 && <div className="summary" aria-live="polite">
        <div className="soon"><strong>{soon}</strong> {soon === 1 ? 'vence em breve' : 'vencem em breve'}</div>
        <div className="expired"><strong>{expired}</strong> {expired === 1 ? 'vencido' : 'vencidos'}</div>
      </div>}
      {error && <p role="alert">{error}</p>}
      {products.length > 0 && <ul aria-label="Meus produtos">
        {cards.map(({ item, expiry }) => <ProductCard key={item.id} item={item} expiry={expiry}
          onDelete={() => save(products.filter(p => p.id !== item.id))} />)}
      </ul>}
    </main>
    <dialog ref={add} onClose={event => event.target.querySelector('form').reset()} aria-labelledby="new">
      <form onSubmit={submit}>
        <h2 id="new">Adicionar produto</h2>
        <label>Nome do produto<input name="product" required pattern=".*\S.*" maxLength="90" placeholder="Ex. Batom rosa" autoFocus /></label>
        <label>Marca<input name="brand" required pattern=".*\S.*" maxLength="80" placeholder="Ex. Natura" /></label>
        <label>Categoria
          <select name="category" required defaultValue="">
            <option value="" disabled>Selecione uma categoria</option>
            {Object.keys(categories).map(category => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>Validade <small>(opcional)</small>
          <input name="expiry" type="month" min="1000-01" max="9999-12"
            placeholder="MM/AAAA" pattern="(0[1-9]|1[0-2])/[1-9][0-9]{3}" title="Informe o mês e o ano no formato MM/AAAA" />
        </label>
        <p>Seu armário fica salvo só neste navegador.</p>
        <button className="primary">Salvar</button>
        <button type="button" onClick={() => add.current.close()}>Cancelar</button>
      </form>
    </dialog>
    <dialog ref={help} aria-labelledby="help">
      <h2 id="help">Instalar Bloom</h2>
      <p>No iPhone ou iPad, abra no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.</p>
      <p>No Android ou computador, abra o menu do Chrome ou Edge e procure a opção de instalar o aplicativo ou adicionar à tela inicial.</p>
      <button className="primary" onClick={() => help.current.close()}>Entendi</button>
    </dialog>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    document.getElementById('root').insertAdjacentText('afterend', 'Acesso offline indisponível. Recarregue com internet.')
  })
}
