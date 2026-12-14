import React, { useState, useRef } from 'react'
import ProductArt from './ProductArt.jsx'
import { suggest } from './catalog.mjs'

export default function ProductName() {
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const matches = suggest(query)

  function search(text) {
    setQuery(text)
    setActive(-1)
  }

  function choose(product) {
    const field = input.current
    field.value = product.name
    field.form.elements.category.value = product.category
    search('')
    field.form.elements.brand.focus()
  }

  function navigate(event) {
    if (!matches.length || event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      search('')
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault()
      choose(matches[active])
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next = event.key === 'ArrowDown' ? (active + 1) % matches.length
        : active <= 0 ? matches.length - 1 : active - 1
      setActive(next)
      document.getElementById('suggestion-' + next).scrollIntoView({ block: 'nearest' })
    }
  }

  return <div className="name-field">
    <label htmlFor="product">Nome do produto</label>
    <input id="product" ref={input} name="product" required pattern=".*\S.*" maxLength="90"
      placeholder="Ex. Hidratante facial" autoFocus autoComplete="off"
      role="combobox" aria-autocomplete="list" aria-expanded={matches.length > 0}
      aria-controls="suggestions" aria-activedescendant={active < 0 ? undefined : 'suggestion-' + active}
      onChange={event => search(event.target.value)} onKeyDown={navigate}
      onBlur={() => search('')} />
    <div id="suggestions" role="listbox" aria-label="Sugestões de produtos" hidden={!matches.length}>
      {matches.map((product, index) =>
        <div key={product.name} id={'suggestion-' + index} role="option" aria-selected={index === active}
          onMouseDown={event => event.preventDefault()} onClick={() => choose(product)}>
          <ProductArt type={product.art} />
          <div>{product.name}<small>{product.category}</small></div>
        </div>)}
    </div>
  </div>
}
