import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import { expiryInfo } from './expiry.mjs'
import './style.css'

import { artwork, categories } from './catalog.mjs'
import { DeleteDialog } from './BloomDialog.jsx'
import Intelligence from './Intelligence.jsx'
import ProductArt from './ProductArt.jsx'
import ProductName, { BrandName } from './ProductName.jsx'
import { Photo, PhotoPicker } from './Photo.jsx'
import { writePhoto, deletePhoto } from './photos.js'

const storageKey = 'bloom.produtos.v1'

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

function ProductCard({ item, expiry, onDelete, onPhoto }) {
  return <li>
    <div className="card-top">
      {item.photoId
        ? <Photo id={item.photoId} alt={'Foto de ' + item.name} fallback={<ProductArt type={artwork(item.name)} />} />
        : <ProductArt type={artwork(item.name)} />}
      <div className="category">{item.category || 'Sem categoria'}</div>
    </div>
    <h3>{item.name}</h3>
    <p>{item.brand || 'Marca não informada'}</p>
    {expiry && <>
      <time dateTime={item.expiry}>Vence em {expiry.label}</time>
      {expiry.status && <span className={'badge ' + expiry.status}>
        {expiry.status === 'soon' ? 'Vence em breve' : 'Vencido'}
      </span>}
    </>}
    <div className="card-actions">
      <button onClick={onPhoto}>{item.photoId ? 'Editar foto' : 'Adicionar foto'}</button>
      <button aria-label={'Excluir ' + item.name} onClick={onDelete}>Excluir</button>
    </div>
  </li>
}

function readProducts() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || [] }
  catch { return [] }
}

function ProductEditor({ item, onSave, onClose }) {
  const dialog = useRef(null)
  // undefined mantém a foto atual, null indica remoção explícita.
  const [draft, setDraft] = useState(undefined)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { dialog.current.showModal() }, [])

  async function submit(event) {
    event.preventDefault()
    if (busy || saving) return
    const product = item || newProduct(event.currentTarget)
    if (!product) return
    setSaving(true)
    try {
      await onSave(product, draft)
      dialog.current.close()
    } catch {
      setError('Não foi possível salvar. Verifique o espaço disponível e o armazenamento do navegador.')
      setSaving(false)
    }
  }

  return <dialog ref={dialog} aria-labelledby="editor-title" onClose={onClose}
    onCancel={event => { if (saving) event.preventDefault() }}>
    <form onSubmit={submit}>
      <h2 id="editor-title">{item ? 'Foto do produto' : 'Adicionar produto'}</h2>
      {item ? <p className="edit-name">{item.name}</p> : <>
        <ProductName />
        <BrandName />
        <label>Categoria
          <select name="category" required defaultValue="">
            <option value="" disabled>Selecione uma categoria</option>
            {categories.map(category => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>Validade <small>(opcional)</small>
          <input name="expiry" type="month" min="1000-01" max="9999-12"
            placeholder="MM/AAAA" pattern="(0[1-9]|1[0-2])/[1-9][0-9]{3}" title="Informe o mês e o ano no formato MM/AAAA" />
        </label>
      </>}
      <PhotoPicker id={item?.photoId} draft={draft} onChange={setDraft}
        busy={busy} saving={saving} setBusy={setBusy} />
      <p>Seus produtos e fotos ficam só neste navegador.</p>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy || saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
      <button type="button" disabled={saving} onClick={() => dialog.current.close()}>Cancelar</button>
    </form>
  </dialog>
}

function newProduct(form) {
  const name = form.elements.product.value.trim()
  if (!name) return
  const brand = form.elements.brand.value.trim()
  const category = form.elements.category.value
  if (!brand || !category) return
  const field = form.elements.expiry
  // Navegadores sem seletor de mês usam o formato brasileiro MM/AAAA.
  const expiry = field.type === 'month' ? field.value : field.value.split('/').reverse().join('-')
  return { name, brand, category, expiry, id: crypto.randomUUID() }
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
  const [pendingDelete, setPendingDelete] = useState(null)
  const [intelligence, setIntelligence] = useState(location.hash === '#inteligencia')
  useEffect(() => {
    function navigate() {
      setIntelligence(location.hash === '#inteligencia')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const [editor, setEditor] = useState(null)
  const help = useRef(null)

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault()
      setInstall(event)
    })
    window.addEventListener('appinstalled', () => setInstalled(true))
  }, [])

  function save(list) {
    localStorage.setItem(storageKey, JSON.stringify(list))
    setProducts(list)
    setError('')
  }

  function discardPhoto(id) {
    if (id) deletePhoto(id).catch(() => setError('Não foi possível apagar o arquivo da foto neste aparelho.'))
  }

  async function saveProduct(product, draft) {
    const updated = { ...product }
    if (draft) {
      updated.photoId = crypto.randomUUID()
      await writePhoto(updated.photoId, draft)
    } else if (draft === null) {
      delete updated.photoId
    }
    try {
      save(editor.item ? products.map(p => p.id === updated.id ? updated : p) : [...products, updated])
    } catch (error) {
      if (draft) discardPhoto(updated.photoId)
      throw error
    }
    if (updated.photoId !== product.photoId) discardPhoto(product.photoId)
  }

  function remove(item) {
    try {
      save(products.filter(p => p.id !== item.id))
      discardPhoto(item.photoId)
    } catch {
      setError('Não foi possível excluir o produto. Verifique o armazenamento do navegador.')
    }
  }

  return <>
    <header>
      <div className="brand"><img src="./lotus-192.png" alt="" />Meu armário de beleza</div>
      <nav aria-label="Bloom">
        <a href={intelligence ? '#armario' : '#inteligencia'}>
          <span aria-hidden="true">{intelligence ? '←' : '✦'}</span>
          {intelligence ? 'Voltar ao armário' : 'Inteligência'}
        </a>
      {!installed && <button className="install" onClick={() => {
        if (!install) return help.current.showModal()
        install.prompt()
        setInstall(null)
      }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>
        </svg>Instalar<span> Bloom</span>
      </button>}
      </nav>
    </header>
    <main>
      <h1>Bloom</h1>
      <p lang="en">Beauty starts from within.</p>
      {intelligence ? <Intelligence /> : <>
      {!products.length && <>
        <img className="vanity" src="./penteadeira.svg" alt="" />
        <h2>Seu armário de beleza está vazio</h2>
      </>}
      <div className="toolbar">
        <p role="status">{products.length} {products.length === 1 ? 'produto' : 'produtos'}</p>
        <button className="primary" onClick={() => setEditor({})}>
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
          onPhoto={() => setEditor({ item })} onDelete={() => setPendingDelete(item)} />)}
      </ul>}
      </>}
    </main>
    {pendingDelete && <DeleteDialog item={pendingDelete} onClose={() => setPendingDelete(null)}
      onConfirm={() => remove(pendingDelete)} />}
    {editor && <ProductEditor item={editor.item} onSave={saveProduct} onClose={() => setEditor(null)} />}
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
