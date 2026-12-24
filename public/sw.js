// Shows the alerts the server sends, even when the site is closed.
// It doesn't cache pages, so visitors always get the latest version of the site.

self.addEventListener('push', event => {
  const { title, body, url } = event.data.json()
  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    data: { url },
  }))
})

// Goes to the booking. Other open tabs are left alone: they could have a form half filled in
self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = new URL(event.notification.data.url, self.location.origin).href
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windows => {
    const open = windows.find(client => client.url === url)
    return open ? open.focus() : self.clients.openWindow(url)
  }))
})
