import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function BloomDialog({ title, id, onClose, children, description }) {
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])

  function cancelOutside(event) {
    if (event.target !== event.currentTarget) return
    const { left, right, top, bottom } = dialog.current.getBoundingClientRect()
    const { clientX: x, clientY: y } = event
    if (x < left || x > right || y < top || y > bottom) dialog.current.close()
  }

  return createPortal(
    <dialog ref={dialog} aria-labelledby={id} aria-describedby={description}
      onClose={event => { event.stopPropagation(); onClose() }} onClick={cancelOutside}>
      <h2 id={id}>{title}</h2>
      {children(() => dialog.current.close())}
    </dialog>, document.body)
}

export function DeleteDialog({ item, onClose, onConfirm }) {
  return <BloomDialog title="Excluir produto?" id="delete-title" description="delete-name" onClose={onClose}>
    {close => <>
      <p id="delete-name">Deseja excluir <strong>“{item.name}”</strong> do seu armário?</p>
      <div className="dialog-actions">
        <button type="button" onClick={close}>Cancelar</button>
        <button type="button" className="primary" onClick={() => {
          close()
          onConfirm()
        }}>Excluir</button>
      </div>
    </>}
  </BloomDialog>
}
