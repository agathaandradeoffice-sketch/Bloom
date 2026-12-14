const prefix = 'bloom:' + self.registration.scope + ':'
const current = prefix + version

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(current)
    // O HTML precisa apontar para os arquivos desta publicação.
    const requests = files.map(file => new Request(file, { cache: 'reload' }))
    await cache.addAll(requests)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== current) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const key = request.mode === 'navigate' ? './index.html' : request
  event.respondWith(caches.open(current).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ))
})
