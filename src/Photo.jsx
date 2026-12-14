import React, { useEffect, useRef, useState } from 'react'
import Camera from './Camera.jsx'
import { readPhoto, shrinkPhoto, capturePhoto } from './photos.js'

export function Photo({ id, blob, alt, fallback = null }) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let active = true
    let url
    setSrc(null)
    async function load() {
      const file = blob || await readPhoto(id)
      if (active && file) {
        url = URL.createObjectURL(file)
        setSrc(url)
      }
    }
    load().catch(() => { if (active) setSrc(null) })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [id, blob])
  return src ? <img className="photo" src={src} alt={alt} onError={() => setSrc(null)} /> : fallback
}

export function PhotoPicker({ id, draft, onChange, busy, saving, setBusy }) {
  const input = useRef(null)
  const [camera, setCamera] = useState(false)
  const mobile = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  const [error, setError] = useState('')
  const hasPhoto = draft === undefined ? !!id : !!draft

  async function select(file) {
    if (!file) return
    setError('')
    setBusy(true)
    try {
      const reduced = await (file instanceof HTMLVideoElement ? capturePhoto(file) : shrinkPhoto(file))
      if (input.current) onChange(reduced)
    } catch {
      setError('Não foi possível abrir a imagem. Tente outra foto em JPG ou PNG.')
    } finally {
      if (input.current) setBusy(false)
    }
  }

  return <>
    <div className="photo-picker">
      {hasPhoto && <Photo id={id} blob={draft} alt="Prévia da foto" fallback={<span>Foto indisponível</span>} />}
      <input hidden type="file" accept="image/*" capture="environment" ref={input} onChange={event => {
        select(event.target.files[0])
        event.target.value = ''
      }} />
      <div>
        <button type="button" disabled={busy || saving} onClick={() => mobile ? input.current.click() : setCamera(true)}>
          <svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
            <path d="M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2Z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          {busy ? 'Preparando…' : hasPhoto ? 'Trocar foto' : 'Tirar foto'}
        </button>
        {hasPhoto && <button type="button" disabled={busy || saving} onClick={() => {
          setError('')
          onChange(null)
        }}>Remover foto</button>}
      </div>
    </div>
    {camera && <Camera onSelect={select} onClose={() => setCamera(false)} />}
    {error && <p role="alert">{error}</p>}
  </>
}
