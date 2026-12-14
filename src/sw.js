const prefix = 'bloom:' + self.registration.scope + ':'
const current = prefix + version

self.addEventListener('install', event => {
  event.waitUntil(caches.open(current).then(cache => cache.addAll(files)))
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
