import React, { useState, useRef } from 'react'
import ProductArt from './ProductArt.jsx'
import { suggest } from './catalog.mjs'
import { suggestBrands } from './brands.mjs'

export default function ProductName() {
  return <SuggestionField name="product" label="Nome do produto" placeholder="Ex. Hidratante facial"
    searchItems={suggest} listId="suggestions" listLabel="Sugestões de produtos"
    onChoose={(form, product) => {
      form.elements.category.value = product.category
      form.elements.brand.focus()
    }}
    renderItem={product => <>
      <ProductArt type={product.art} />
      <div>{product.name}<small>{product.category}</small></div>
    </>} />
}

export function BrandName() {
  return <SuggestionField name="brand" label="Marca" placeholder="Ex. Natura"
    searchItems={suggestBrands} listId="brand-suggestions" listLabel="Sugestões de marcas"
    renderItem={brand => brand.name} />
}

function SuggestionField({ name, label, placeholder, searchItems, listId, listLabel, onChoose, renderItem }) {
  const optionId = index => listId + '-' + index
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const matches = searchItems(query)

  function search(text) {
    setQuery(text)
    setActive(-1)
  }

  function choose(item) {
    const field = input.current
    field.value = item.name
    search('')
    onChoose?.(field.form, item)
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
      document.getElementById(optionId(next)).scrollIntoView({ block: 'nearest' })
    }
  }

  return <div className="name-field">
    <label htmlFor={name}>{label}</label>
    <input id={name} ref={input} name={name} required pattern=".*\S.*" maxLength={name === 'product' ? 90 : 80}
      placeholder={placeholder} autoFocus={name === 'product'} autoComplete="off"
      role="combobox" aria-autocomplete="list" aria-expanded={matches.length > 0}
      aria-controls={listId} aria-activedescendant={active < 0 ? undefined : optionId(active)}
      onChange={event => search(event.target.value)} onKeyDown={navigate}
      onBlur={() => search('')} />
    <div id={listId} className="suggestions" role="listbox" aria-label={listLabel} hidden={!matches.length}>
      {matches.map((item, index) =>
        <div key={item.name} id={optionId(index)} role="option" aria-selected={index === active}
          onMouseDown={event => event.preventDefault()} onClick={() => choose(item)}>
          {renderItem(item)}
        </div>)}
    </div>
  </div>
}
