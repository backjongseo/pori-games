// 한 번 연 뒤에는 빨리 열리고, 인터넷이 끊겨도 할 수 있게 합니다.
// 화면과 코드는 늘 새것을 먼저 받고, 못 받을 때만 저장해 둔 것을 씁니다. 큰 파일(소리, 라이브러리)은 저장해 둔 것을 먼저 씁니다.
const NAME = 'fori-v11', BIG = /\/(lib|sound|img\/comic)\//;
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('fori-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  const net = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(q => q.put(e.request, c))); } return r; });
  e.respondWith(caches.match(e.request).then(hit => u.origin !== location.origin || BIG.test(u.pathname) ? hit || net() : net().catch(() => hit || Promise.reject(new Error('offline')))));
});
