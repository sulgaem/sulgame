// 술껨 서비스 워커: 한 번 받은 페이지와 글꼴을 기기에 저장해 인터넷이 약한 곳에서도 열리게 합니다.
// 페이지는 항상 새 내용을 먼저 받아 오고, 못 받을 때만 저장분을 씁니다. 영상은 저장하지 않습니다.
const CACHE = 'sulgame-c2c78bff57';
const PAGES = ["/", "/set/", "/about/", "/for/family/", "/for/campus/", "/for/friends/", "/for/work/", "/for/reunion/", "/game/nunchi/", "/game/three-six-nine/", "/game/generation-quiz/", "/game/intro-quiz/", "/game/yut-mission/", "/game/fold-finger/", "/game/balance/", "/game/telepathy/", "/game/initials/", "/game/toast-relay/", "/game/bunny/", "/game/strawberry/", "/game/game-of-death/", "/game/subway/", "/game/apartment/", "/game/image/", "/game/hunminjeongeum/", "/game/liar/", "/game/that-year/", "/game/baskin-31/", "/game/zero-zero-seven/", "/game/frying-pan/", "/game/up-down/", "/game/cap-flick/", "/game/love-you/", "/game/market/", "/game/fish-tree-bird/", "/game/perfect-pitch/", "/game/tofu/", "/game/cleopatra/", "/game/titanic/", "/game/zero/", "/game/roll-call/", "/game/truth-or-dare/", "/game/charades/", "/game/four-letters/", "/game/king/", "/game/forbidden-word/"];
const ASSETS = ["/assets/app.css?v=dd36d695", "/assets/fonts.css?v=a711c6ba", "/assets/data.js?v=bcc0b011", "/assets/app.js?v=0fd69948", "/assets/fonts/bhs-korean.9909365e.woff2", "/assets/fonts/bhs-latin.cf228e19.woff2", "/assets/fonts/jua-korean.59a167ec.woff2", "/assets/fonts/plex-400-korean.fb0cea8a.woff2", "/assets/fonts/plex-400-latin.78dbe40e.woff2", "/assets/fonts/plex-500-korean.0fae1e7e.woff2", "/assets/fonts/plex-500-latin.81089c2f.woff2", "/assets/fonts/plex-600-korean.82b0858b.woff2", "/assets/fonts/plex-600-latin.ea186ef4.woff2", "/assets/fonts/plex-700-korean.e336bfcd.woff2", "/assets/fonts/plex-700-latin.7f6fa280.woff2", "/icons/icon-192.png"];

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
