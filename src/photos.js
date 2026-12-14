// A foto é gravada antes de vincular seu identificador ao produto.
function access(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('bloom.fotos', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('photos')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      try {
        const tx = db.transaction('photos', mode)
        const request = run(tx.objectStore('photos'))
        tx.oncomplete = () => resolve(request.result)
        tx.onabort = () => reject(tx.error)
      } catch (error) {
        reject(error)
      } finally {
        db.close()
      }
    }
  })
}

export const readPhoto = id => access('readonly', store => store.get(id))
export const writePhoto = (id, blob) => access('readwrite', store => store.put(blob, id))
export const deletePhoto = id => access('readwrite', store => store.delete(id))

export async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file)
  const image = new Image()
  try {
    image.src = url
    await image.decode()
    const scale = Math.min(1, 800 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error()), 'image/jpeg', 0.78)
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}
