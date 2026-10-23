// Imported by the generated service worker.
// push: a daily check-in from /api/push/send-due. Her name is filled in here from this device ('sf-local' cache); the server never has it.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {} } catch { d = { b: e.data && e.data.text() } }
  e.waitUntil((async () => {
    let name = ''; try { const c = await caches.open('sf-local'); const r = await c.match('/__sf/name'); name = r ? (await r.text()).trim() : '' } catch {}
    const title = String(d.t || 'Softflow').replace('{name}', name || d.love || 'love')
    await self.registration.showNotification(title, { body: d.b || '', icon: '/icon-192.png', badge: '/badge-96.png', tag: d.tag || 'sf-daily', renotify: false, data: { route: d.r || '/' } })
  })())
})
// a tap on a Softflow notification focuses the app and opens its screen (data.route)
self.addEventListener('notificationclick', e => {
  e.notification.close(); const route = (e.notification.data && e.notification.data.route) || '/'
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => new URL(x.url).origin === self.location.origin)
    if (c) { c.postMessage({ type: 'sf-go', route }); return c.focus() }
    return self.clients.openWindow(route)
  }))
})
// the browser rotated the push address: re-register on next open (the app re-syncs on launch)
self.addEventListener('pushsubscriptionchange', () => {})
