// pwa-v3 — يجعل التطبيق قابلاً للتثبيت. لا يخزّن شيئاً، فالطلبات تذهب دائماً إلى الخادم.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => { e.respondWith(fetch(e.request)) })
