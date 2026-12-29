// 술껨 서비스 워커: 한 번 받은 페이지와 글꼴을 기기에 저장해 인터넷이 약한 곳에서도 열리게 합니다.
// 페이지는 항상 새 내용을 먼저 받아 오고, 못 받을 때만 저장분을 씁니다. 영상은 저장하지 않습니다.
const CACHE = 'sulgame-__VERSION__';
const PAGES = __PAGES__;
const ASSETS = __ASSETS__;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    Promise.all(ASSETS.concat(PAGES).map(url => cache.add(url).catch(() => null)))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('sulgame-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/video/') || req.headers.has('range') || url.pathname === '/sw.js') return;
  if (req.mode === 'navigate') {
    // 페이지: 새 내용 먼저. 실패하면 저장분(주소 뒤의 ?값은 무시), 그것도 없으면 첫 화면.
    event.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copy)); }
      return res;
    }).catch(() => caches.match(url.pathname, { ignoreSearch: true }).then(hit => hit || caches.match('/'))));
    return;
  }
  // 그 밖의 파일: 저장분이 있으면 바로 쓰고, 뒤에서 새로 받아 둡니다.
  event.respondWith(caches.match(req).then(hit => {
    const fresh = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || fresh;
  }));
});
