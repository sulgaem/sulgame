// 술껨 서비스 워커: 한 번 받은 페이지와 글꼴을 기기에 저장해 인터넷이 약한 곳에서도 열리게 합니다.
// 페이지는 항상 새 내용을 먼저 받아 오고, 못 받을 때만 저장분을 씁니다. 영상은 사용자가 '저장'을 누른 것만 따로 보관합니다(sulvideo-v1).
const CACHE = 'sulgame-__VERSION__';
const PAGES = __PAGES__;
const ASSETS = __ASSETS__;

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
