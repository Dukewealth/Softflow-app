// Imported by the generated service worker: a tap on a Softflow notification focuses the app and opens its screen (data.route)
self.addEventListener('notificationclick', e => {
  e.notification.close(); const route = (e.notification.data && e.notification.data.route) || '/'
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => new URL(x.url).origin === self.location.origin)
    if (c) { c.postMessage({ type: 'sf-go', route }); return c.focus() }
    return self.clients.openWindow(route)
  }))
})
