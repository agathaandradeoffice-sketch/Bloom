import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import './style.css'

const storageKey = 'bloom.produtos.v1'
function readProducts() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || [] }
  catch { return [] }
}

function App() {
  const [products, setProducts] = useState(readProducts)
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
    save([...products, { name, id: crypto.randomUUID() }])
    form.reset()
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
      {!products.length ? <>
        <img className="vanity" src="./penteadeira.svg" alt="" />
        <h2>Seu armário de beleza está vazio</h2>
      </> : <section>
        <h2>Meus produtos</h2>
        <ul>{products.map(item => <li key={item.id}>
          {item.name}
          <button aria-label={'Remover ' + item.name} onClick={() => {
            if (confirm('Remover “' + item.name + '” do armário?')) save(products.filter(p => p.id !== item.id))
          }}>Remover</button>
        </li>)}</ul>
      </section>}
      {error && <p role="alert">{error}</p>}
      <button className="primary" onClick={() => add.current.showModal()}>
        <span aria-hidden="true">＋</span> Adicionar produto
      </button>
    </main>
    <dialog ref={add} aria-labelledby="new">
      <form onSubmit={submit}>
        <h2 id="new">Adicionar produto</h2>
        <label>Nome do produto<input name="product" required pattern=".*\S.*" maxLength="90" placeholder="Ex. Batom rosa" autoFocus /></label>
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
