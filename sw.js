// 술껨 서비스 워커: 한 번 받은 페이지와 글꼴을 기기에 저장해 인터넷이 약한 곳에서도 열리게 합니다.
// 페이지는 항상 새 내용을 먼저 받아 오고, 못 받을 때만 저장분을 씁니다. 영상은 사용자가 '저장'을 누른 것만 따로 보관합니다(sulvideo-v1).
const CACHE = 'sulgame-47d65746e2';
const PAGES = ["/", "/set/", "/tools/", "/shorts/", "/play/", "/stamps/", "/about/", "/cards/", "/result/", "/seollal/", "/for/family/", "/for/kids/", "/for/campus/", "/for/friends/", "/for/couple/", "/for/couples/", "/for/work/", "/for/reunion/", "/game/nunchi/", "/game/three-six-nine/", "/game/generation-quiz/", "/game/intro-quiz/", "/game/yut-mission/", "/game/fold-finger/", "/game/balance/", "/game/telepathy/", "/game/initials/", "/game/toast-relay/", "/game/bunny/", "/game/strawberry/", "/game/game-of-death/", "/game/subway/", "/game/apartment/", "/game/image/", "/game/hunminjeongeum/", "/game/liar/", "/game/that-year/", "/game/baskin-31/", "/game/zero-zero-seven/", "/game/frying-pan/", "/game/up-down/", "/game/cap-flick/", "/game/love-you/", "/game/market/", "/game/fish-tree-bird/", "/game/perfect-pitch/", "/game/tofu/", "/game/cleopatra/", "/game/titanic/", "/game/zero/", "/game/roll-call/", "/game/truth-or-dare/", "/game/charades/", "/game/four-letters/", "/game/king/", "/game/forbidden-word/", "/game/question-cards/", "/game/what-if/", "/game/know-me/", "/game/who-more/", "/game/staring/", "/game/cham-cham-cham/", "/game/muk-jji-ppa/", "/game/twenty-questions/", "/game/five-seconds/", "/game/word-chain/", "/game/odd-even/", "/game/mafia/", "/game/indian-poker/", "/game/i-am-ground/", "/game/hongsam/", "/game/catch-mouse/", "/game/gugudan/", "/game/of-course/", "/game/same-voice/", "/game/simon-says/", "/game/mountain/", "/game/coco/", "/game/flags/", "/game/minus-one/", "/game/kung-kung-tta/", "/game/red-light/", "/game/electric/", "/game/riddles/", "/game/number-baseball/", "/game/bingo/", "/game/speed-quiz/", "/game/ten-seconds/", "/game/acrostic/", "/game/silent-shout/", "/game/two-truths/", "/game/proverbs/", "/game/blind-drawing/", "/game/in-this-room/", "/game/bill-guess/", "/game/menu-initials/", "/game/what-time/", "/game/palm-push/", "/game/thumb-war/", "/game/spoon-grab/", "/game/no-laugh/", "/game/wink-killer/", "/game/hidden-coin/", "/game/lose-rps/", "/game/coin-cup/", "/game/tissue-blow/", "/game/cup-tower/", "/game/peanut-move/", "/game/forehead-snack/", "/game/reverse-word/", "/game/home-shopping/", "/game/three-letters/", "/game/no-yes-no/", "/game/tongue-twister/", "/game/what-changed/", "/game/what-sound/", "/game/whisper-chain/", "/game/smallest-number/"];
const ASSETS = ["/assets/app.css?v=8eee8636", "/assets/fonts.css?v=240969c0", "/assets/data.js?v=634f66d0", "/assets/app.js?v=5c5f0c43", "/assets/shorts.js?v=33691a83", "/assets/play.js?v=c2317b17", "/assets/mini.js?v=2ab663ad", "/assets/settings.js?v=332b07c7", "/assets/result.js?v=9960bf44", "/assets/fonts/bhs-korean.4d121e32.woff2", "/assets/fonts/bhs-latin.cf228e19.woff2", "/assets/fonts/jua-korean.59a167ec.woff2", "/assets/fonts/plex-400-korean.44bbe89e.woff2", "/assets/fonts/plex-400-latin.2fa11620.woff2", "/assets/fonts/plex-700-korean.082f524e.woff2", "/assets/fonts/plex-700-latin.fbb1ce6c.woff2", "/icons/icon-192.png", "/assets/hero-mascots.webp", "/assets/icons.svg?v=68abb9d4", "/assets/hero.js?v=90c013fd"];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    Promise.all(ASSETS.concat(PAGES).map(url => cache.add(new Request(url, { cache: 'reload' })).catch(() => null)))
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
  if (url.pathname.startsWith('/video/') && url.pathname.endsWith('.mp4')) { event.respondWith(video(req, url)); return; }
  if (url.pathname.startsWith('/video/') && /\.(webp|jpg)$/.test(url.pathname)) { event.respondWith(picture(req, url)); return; }
  if (url.pathname.startsWith('/video/') || req.headers.has('range') || url.pathname === '/sw.js' || url.pathname === '/build.txt') return;
  if (req.mode === 'navigate') {
    // 페이지: 새 내용 먼저. 실패하면 저장분(주소 뒤의 ?값은 무시), 그것도 없으면 첫 화면.
    // 브라우저에 남은 옛 사본을 쓰지 않도록 서버에 새 내용이 있는지 매번 확인합니다.
    let fresh = req;
    try { fresh = new Request(req, { cache: 'no-cache' }); } catch (e) { fresh = req; }
    event.respondWith(fetch(fresh).then(res => {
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

// 받아 둔 영상: 통째로 저장해 두었다가, 재생기가 요청하는 구간만 잘라 돌려줍니다. 받아 둔 적이 없으면 그대로 인터넷에서 받습니다.
async function video(req, url) {
  try {
    const cache = await caches.open('sulvideo-v1'), hit = await cache.match(url.pathname);
    if (!hit) return fetch(req);
    const buf = await hit.arrayBuffer(), size = buf.byteLength, range = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
    if (!range) return new Response(buf, { headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } });
    const start = Math.min(+range[1], size - 1), end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
    return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  } catch (e) { return fetch(req); }
}

// 영상 대표 그림: 한 번 받은 그림은 기기에 두고 바로 보여 주며, 뒤에서 새로 받아 둡니다(sulimg-v1).
// 인터넷이 잠깐 끊기거나 서버에 닿지 않는 순간에도 그림이 깨져 보이지 않습니다.
async function picture(req, url) {
  const v = url.searchParams.get('v'), key = url.pathname + (v ? '?v=' + v : '');
  let cache = null, hit = null;
  try { cache = await caches.open('sulimg-v1'); hit = await cache.match(key); } catch (e) { /* 저장소를 못 쓰면 그대로 인터넷에서 */ }
  const fresh = fetch(req).then(res => { if (res.ok && cache) cache.put(key, res.clone()).catch(() => {}); return res; });
  if (hit) { fresh.catch(() => {}); return hit; }
  return fresh;
}
