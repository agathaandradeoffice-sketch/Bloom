import React, { useEffect, useRef, useState } from 'react'
import BloomDialog from './BloomDialog.jsx'

export default function Camera({ onClose, onSelect }) {
  const video = useRef(null)
  const file = useRef(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const player = video.current
    let closed = false
    let stream
    function stop() {
      closed = true
      stream?.getTracks().forEach(track => track.stop())
      player.srcObject = null
    }
    function unavailable(error) {
      if (closed) return
      stop()
      setReady(false)
      setError(error.name === 'NotAllowedError'
        ? 'O acesso à câmera não foi permitido. Você pode escolher uma imagem do computador.'
        : 'Câmera indisponível. Verifique se está conectada e livre ou escolha uma imagem do computador.')
    }
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        // A permissão pode chegar depois de a janela ter sido fechada.
        if (closed) return stop()
        stream.getVideoTracks()[0].addEventListener('ended', unavailable)
        player.srcObject = stream
        await player.play()
        if (!closed) setReady(true)
      } catch (error) {
        unavailable(error)
      }
    }
    start()
    window.addEventListener('pagehide', stop)
    return () => {
      window.removeEventListener('pagehide', stop)
      stop()
    }
  }, [])

  return <BloomDialog title="Tirar foto" id="camera-title" onClose={onClose}>
    {close => <>
      <video className="webcam" hidden={!!error} ref={video} muted playsInline aria-label="Imagem ao vivo da câmera" />
      {error ? <p role="alert">{error}</p> : !ready && <p role="status">Aguardando acesso à câmera…</p>}
      <input hidden type="file" accept="image/*" ref={file} onChange={event => {
        const image = event.target.files[0]
        if (image) {
          onSelect(image)
          close()
        }
      }} />
      <div className="dialog-actions">
        <button type="button" onClick={() => file.current.click()}>Escolher arquivo</button>
        {!error && <button type="button" className="primary" disabled={!ready} onClick={() => {
          onSelect(video.current)
          close()
        }}>Capturar</button>}
      </div>
      <button type="button" onClick={close}>Cancelar</button>
    </>}
  </BloomDialog>
}
