/* 술껨 화면 동작. 게임 데이터는 assets/data.js(src/games.json에서 생성)에 있습니다.
   영상이 준비된 게임은 games.json에 "video": "/video/nunchi.mp4"처럼 경로를 넣으면 자막 미리보기 대신 재생됩니다. */
(function () {
  const { SITS, LEVEL, GEN, GAMES, DECKS, KINDS } = window.SULGAME;
  const SITE = 'https://sulgame.com/';
  const $ = s => document.querySelector(s);
  const page = document.body.dataset.page;
  { const nr = document.getElementById('new-row'); if (nr && Date.now() > Date.parse(nr.dataset.until + 'T00:00:00+09:00')) nr.hidden = true; }   // 때가 지난 '새로 나온 게임' 줄은 숨김
  // 그림이 못 떴을 때(인터넷이 잠깐 끊긴 순간에 불러온 경우 등): 두 번까지 다시 받아 보고,
  // 그래도 안 되면 깨진 그림 표시 대신 빈 칸으로 둡니다. 인터넷이 돌아오거나 화면으로 돌아오면 한 번 더 받아 봅니다.
  const reloadImg = (img, n) => { try { const u = new URL(img.getAttribute('src'), location.href); u.searchParams.set('r', n); img.src = u.pathname + u.search; } catch (e) { /* 무시 */ } };
  document.addEventListener('error', e => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    const src = img.getAttribute('src') || '';
    if (!src || /^(data|blob):/.test(src)) return;
    const n = +(img.dataset.retry || 0);
    if (n >= 2) { img.classList.add('img-failed'); return; }
    img.dataset.retry = n + 1;
    setTimeout(() => reloadImg(img, n + 1), 1200 * (n + 1));
  }, true);
  document.addEventListener('load', e => { const img = e.target; if (img && img.tagName === 'IMG') img.classList.remove('img-failed'); }, true);
  let lastAgain = 0;
  const imgsAgain = () => {
    if (Date.now() - lastAgain < 5000) return; lastAgain = Date.now();
    document.querySelectorAll('img.img-failed').forEach(img => { img.dataset.retry = 0; reloadImg(img, 9); });
  };
  window.addEventListener('online', imgsAgain);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) imgsAgain(); });
  // 목록에는 가벼운 정보만 있고, 지금 보는 게임의 상세 내용은 페이지에 함께 실려 옵니다.
  const listed = GAMES.find(g => g.id === document.body.dataset.game) || null;
  const current = listed ? Object.assign({}, listed, window.SULGAME_GAME || {}) : null;
  const state = { sit: 'family', size: 'all', gen: 'all', kind: 'all', nonalc: false, q: '', deck: 'soft', drawn: 0, set: [], big: false, mode: '', fav: [], sets: [] };

  // 예전 시안의 #game-이름 주소로 들어온 경우 새 주소로 보냅니다.
  const old = location.hash.match(/^#game-([a-z0-9-]+)$/);
  if (old && GAMES.some(g => g.id === old[1])) { location.replace('/game/' + old[1] + '/'); return; }

  try {
    const s = JSON.parse(localStorage.getItem('sulkkem-set') || '[]');
    if (Array.isArray(s)) state.set = s.filter(id => GAMES.some(g => g.id === id));
    const fv = JSON.parse(localStorage.getItem('sulgame-fav') || '[]'); if (Array.isArray(fv)) state.fav = fv.filter(id => GAMES.some(g => g.id === id));
    const ss = JSON.parse(localStorage.getItem('sulgame-sets') || '[]');
    if (Array.isArray(ss)) state.sets = ss.filter(x => x && typeof x.n === 'string' && Array.isArray(x.g)).map(x => ({ n: x.n.slice(0, 20), g: x.g.filter(id => GAMES.some(g => g.id === id)).slice(0, 12) })).filter(x => x.g.length).slice(0, 12);
    state.big = localStorage.getItem('sulkkem-big') === '1';
    state.mode = localStorage.getItem('sulgame-mode') || '';
    const lastSit = localStorage.getItem('sulgame-sit'); if (lastSit && SITS.some(x => x.id === lastSit)) state.sit = lastSit;   // 지난번에 고른 자리로 엽니다
    const f = JSON.parse(sessionStorage.getItem('sulgame-filters') || 'null');
    if (f && typeof f === 'object') {
      for (const k of ['sit', 'size', 'gen', 'kind', 'q']) if (typeof f[k] === 'string') state[k] = f[k];
      if (typeof f.nonalc === 'boolean') state.nonalc = f.nonalc;
      if (!SITS.some(x => x.id === state.sit)) state.sit = 'family';
      if (state.kind !== 'all' && !KINDS.some(k => k.id === state.kind)) state.kind = 'all';
    }
  } catch (e) { /* 저장소를 못 쓰는 환경에서는 기본값으로 동작 */ }

  function save() {
    try {
      localStorage.setItem('sulkkem-set', JSON.stringify(state.set));
      localStorage.setItem('sulgame-fav', JSON.stringify(state.fav)); localStorage.setItem('sulgame-sets', JSON.stringify(state.sets));
      localStorage.setItem('sulkkem-big', state.big ? '1' : '0');
      if (state.mode) localStorage.setItem('sulgame-mode', state.mode);
      localStorage.setItem('sulgame-sit', state.sit);
      sessionStorage.setItem('sulgame-filters', JSON.stringify({ sit: state.sit, size: state.size, gen: state.gen, kind: state.kind, nonalc: state.nonalc, q: state.q }));
    } catch (e) { /* 무시 */ }
  }

  const people = g => g.max >= 99 ? g.min + '명 이상' : g.min + '~' + g.max + '명';
  const norm = t => t.replace(/\s/g, '').toLowerCase();
  const url = g => SITE + 'game/' + g.id + '/';
  const setURL = ids => SITE + 'set/?g=' + ids.join(',');
  const setLinkText = items => '[술껨] 오늘의 게임 세트 ' + items.length + '개: ' + items.map(g => g.name).join(', ') + '\n' + setURL(items.map(g => g.id));

  function match(g) {
    if (!g.sit.includes(state.sit)) return false;
    if (state.size === 's' && g.min > 4) return false;
    if (state.size === 'm' && !(g.min <= 8 && g.max >= 5)) return false;
    if (state.size === 'l' && g.max < 9) return false;
    if (state.gen !== 'all' && g.gen !== 'both' && g.gen !== state.gen) return false;
    if (state.kind !== 'all' && g.kind !== state.kind) return false;
    if (state.nonalc && !g.nonalc) return false;
    return true;
  }
  // 찾기: 이름과 한 줄 설명, 규칙 글, 초성(ㅂㄴ), 그리고 "2명", "5분", "술 없이", "쉬운", 자리·종류 이름 같은 조건을 함께 알아듣습니다.
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const cho = t => Array.from(t).map(ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c <= 11171 ? CHO[Math.floor(c / 588)] : ch; }).join('');
  const WORDS = {};
  KINDS.forEach(k => k.name.split('·').concat(k.short).forEach(w => { if (w.length >= 2) WORDS[w] = g => g.kind === k.id; }));
  Object.entries({ 가족: 'family', 명절: 'family', 아이: 'kids', 어린이: 'kids', 키즈: 'kids', 대학: 'campus', mt: 'campus', 엠티: 'campus', 친구: 'friends', 연인: 'couple', 커플: 'couples', 회식: 'work', 동창회: 'reunion', 동창: 'reunion', 계모임: 'reunion' }).forEach(([w, id]) => { WORDS[w] = g => g.sit.includes(id); });
  function search(raw) {
    let t = ' ' + raw.toLowerCase() + ' '; const conds = [];
    const take = (re, fn) => { t = t.replace(re, (...m) => { conds.push(fn(m)); return ' '; }); };
    take(/(\d+)\s*(?:명|인)(?:이서)?/g, m => { const n = +m[1]; return g => g.min <= n && g.max >= n; });
    take(/둘이서?/g, () => g => g.min <= 2);
    take(/(\d+)\s*분/g, m => g => (parseInt(g.time, 10) || 99) <= +m[1]);
    take(/술\s*없이|논알콜|무알콜|안\s*마시는?/g, () => g => g.nonalc);
    take(/쉬운|쉬움|간단한?/g, () => g => g.level === 1);
    const words = t.split(/\s+/).filter(Boolean), names = [];
    words.forEach(w => {
      const jamo = /^[ㄱ-ㅎ]+$/.test(w), text = g => norm(g.name + g.one + g.cards.join('')).includes(norm(w)) || (jamo && cho(norm(g.name)).includes(w));
      names.push(g => norm(g.name).includes(norm(w)) || (jamo && cho(norm(g.name)).includes(w)));
      conds.push(WORDS[w] ? g => WORDS[w](g) || text(g) : text);
    });
    const hit = GAMES.filter(g => conds.every(c => c(g))), first = g => names.length && names.every(n => n(g));
    return hit.filter(first).concat(hit.filter(g => !first(g)));
  }
  function found() {
    if (state.q.trim()) { clearTimeout(found.t); const q = state.q.trim(); found.t = setTimeout(() => track('search', { search_term: q }), 1500); return search(state.q); }
    // 고른 자리를 첫 번째로 꼽은 게임이 먼저 나옵니다.
    const hit = GAMES.filter(match);
    return hit.filter(g => g.sit[0] === state.sit).concat(hit.filter(g => g.sit[0] !== state.sit));
  }
  function metaHTML(g) {
    return '<span>' + people(g) + '</span><span>' + g.time + '</span><span>난이도 ' + LEVEL[g.level] + '</span><span>' + GEN[g.gen] + '</span>' + (g.nonalc ? '<span class="soft">' + (g.kid ? '아이와 함께' : '술 없이도 가능') + '</span>' : '') + (g.video && !ALLVID ? '<span class="vid">영상</span>' : '');
  }
  const ICON = window.SULGAME.ICON || '/assets/icons.svg';
  const KIND_SHORT = Object.fromEntries(KINDS.map(k => [k.id, k.short]));
  const ALLVID = GAMES.every(g => g.video);
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 C5 15.5 3 12 3 8.8 C3 6 5.1 4 7.7 4 C9.5 4 11 4.9 12 6.4 C13 4.9 14.5 4 16.3 4 C18.9 4 21 6 21 8.8 C21 12 19 15.5 12 20.5 Z"/></svg>';
  const favHTML = g => '<button class="fav" type="button" data-fav="' + g.id + '" aria-pressed="false" aria-label="' + g.name + ' 찜하기">' + HEART + '</button>';
  function cardHTML(g) {
    return '<article class="g k-' + g.kind + '"><span class="pae" aria-hidden="true"><svg class="pic" viewBox="0 0 48 48"><use href="' + ICON + '#i-' + g.id + '"/></svg><i>' + KIND_SHORT[g.kind] + '</i></span><a href="/game/' + g.id + '/"><h3>' + g.name + '</h3><p>' + g.one + '</p></a>'
      + '<div class="gfoot"><span class="gmeta"><b>' + people(g) + '</b><span>' + g.time + '</span><span>' + LEVEL[g.level] + '</span>'
      + (g.nonalc ? '<i class="tag soft">' + (g.kid ? '아이와 함께' : '술 없이 가능') + '</i>' : '') + (g.video && !ALLVID ? '<i class="tag vid">영상</i>' : '') + '</span>' + favHTML(g)
      + '<button class="add" type="button" data-add="' + g.id + '" aria-label="' + g.name + ' 세트에 담기"></button></div></article>';
  }

  function renderList() {
    if (page !== 'home') return;
    document.querySelectorAll('#tabs .tab').forEach(t => {
      const on = t.dataset.sit === state.sit; t.setAttribute('aria-pressed', on);
      if (on) { const box = $('#tabs'), r = t.getBoundingClientRect(), q = box.getBoundingClientRect(); if (r.left < q.left || r.right > q.right - 30) box.scrollLeft += r.left - q.left - 16; }
    });
    document.querySelectorAll('#filters .chip').forEach(c => {
      const on = c.dataset.k === 'nonalc' ? state.nonalc : state[c.dataset.k] === c.dataset.v;
      c.setAttribute('aria-pressed', on);
    });
    const used = (state.size !== 'all') + (state.gen !== 'all') + (state.kind !== 'all') + (state.nonalc ? 1 : 0);
    const fc = $('#fcount'); if (fc) fc.textContent = used ? used + '개 적용 중' : '인원 · 구성 · 종류';
    const list = found();
    const sit = SITS.find(s => s.id === state.sit);
    const q = state.q.trim();
    $('#count').textContent = q ? '모든 자리에서 찾은 게임 ' + list.length + '개' : sit.name + ' 게임 ' + list.length + '개';
    // 첫 화면이 길어지지 않게 여덟 개쯤만 먼저 보여 주고, 찾기나 조건을 쓸 때는 전부 보여 줍니다.
    // 마지막 줄이 비지 않게 한 줄에 들어가는 칸 수의 배수로 맞춥니다(세 칸이면 아홉 개).
    const cols = Math.max(1, getComputedStyle($('#grid')).gridTemplateColumns.split(' ').filter(Boolean).length), first = Math.ceil(8 / cols) * cols;
    const key = state.sit; if (renderList.key !== key) { renderList.key = key; renderList.all = false; }
    const cut = !q && !used && !renderList.all && list.length > first + 2 ? first : list.length;
    $('#grid').innerHTML = list.length ? list.slice(0, cut).map(cardHTML).join('') + (cut < list.length ? '<button class="morebtn" type="button" id="more">' + sit.name + ' 게임 ' + (list.length - cut) + '개 더 보기</button>' : '')
      : '<div class="empty">' + (q ? '찾는 게임이 아직 없어요. 초성(ㅂㄴ)이나 "2명", "술 없이" 같은 조건으로도 찾을 수 있어요.' : '조건에 맞는 게임이 아직 없어요.') + '<button type="button" id="reset">' + (q ? '검색 지우기' : '필터 모두 풀기') + '</button></div>';
    renderTray();
  }

  const setItems = () => state.set.map(id => GAMES.find(g => g.id === id)).filter(Boolean);
  function renderTray() {
    const items = setItems();
    $('#tray').hidden = !items.length;
    document.body.classList.toggle('has-tray', !!items.length);
    $('#tray-count').textContent = '오늘의 세트 ' + items.length + '개';
    $('#tray-names').textContent = items.map(g => g.name).join(', ');
    $('#set-link').textContent = '세트 링크 복사';
    $('#set-copy').textContent = '규칙 글 복사';
    $('#set-fallback').hidden = true;
    document.querySelectorAll('[data-add]').forEach(b => {
      const on = state.set.includes(b.dataset.add);
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? '담았어요' : '담기';
    });
    const d = $('#d-add');
    if (d && current) {
      const on = state.set.includes(current.id);
      d.setAttribute('aria-pressed', on);
      d.textContent = on ? '세트에서 빼기' : '세트에 담기';
    }
    paintFav();
  }
  function paintFav() {
    document.querySelectorAll('[data-fav]').forEach(b => {
      const on = state.fav.includes(b.dataset.fav); b.setAttribute('aria-pressed', on);
      if (b.hasAttribute('data-fav-text')) b.textContent = on ? '찜했어요' : '찜하기';
    });
    const row = $('#favrow');
    if (row) {
      const list = state.fav.map(id => GAMES.find(g => g.id === id)).filter(Boolean);
      $('#fav-tiles').innerHTML = list.map((g, n) => '<a class="tile c' + (n % 7 + 1) + '" href="/game/' + g.id + '/"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="' + ICON + '#i-' + g.id + '"/></svg><b>' + g.name + '</b><span>' + people(g) + ' · ' + g.time + '</span></a>').join('');
      row.hidden = !list.length;
    }
  }
  function toggleFav(id) {
    const i = state.fav.indexOf(id);
    if (i >= 0) state.fav.splice(i, 1); else { state.fav.unshift(id); toast('찜했어요. 내 세트에서 모아 볼 수 있어요.'); track('fav_add', { game: id }); }
    save(); paintFav(); if (page === 'set') paintMine();
  }
  // 지금 담은 세트를 이름 붙여 저장해 둡니다. 같은 구성은 한 번만 저장합니다.
  function keepSet(ids, name) {
    ids = ids.slice(0, 12); if (!ids.length) return;
    if (state.sets.some(x => x.g.join() === ids.join())) { toast('이미 저장한 세트예요.'); return; }
    if (state.sets.length >= 12) { toast('세트는 12개까지 저장할 수 있어요. 안 쓰는 세트를 지워 주세요.'); return; }
    let k = state.sets.length + 1; while (state.sets.some(x => x.n === '세트 ' + k)) k++;
    state.sets.unshift({ n: name || '세트 ' + k, g: ids }); save();
    toast('내 세트에 저장했어요. 이름은 내 세트에서 바꿀 수 있어요.'); if (page === 'set') paintMine();
  }
  function paintMine() {
    const box = $('#mine'); if (!box) return;
    const names = ids => ids.map(id => (GAMES.find(g => g.id === id) || {}).name).filter(Boolean).join(', ');
    const sets = state.sets.map((x, i) => '<article class="myset"><input type="text" value="' + esc(x.n) + '" maxlength="20" data-setname="' + i + '" aria-label="세트 이름"><p>' + esc(names(x.g)) + '</p>'
      + '<div class="actions"><a class="btn" href="/play/?g=' + x.g.join(',') + '">진행 모드로 시작</a><a class="btn line" href="/set/?g=' + x.g.join(',') + '">규칙 보기</a><button class="tray-clear" type="button" data-setdel="' + i + '">지우기</button></div></article>').join('');
    const favs = state.fav.map(id => GAMES.find(g => g.id === id)).filter(Boolean);
    box.innerHTML = '<h2>저장한 세트</h2>' + (sets || '<p class="lead">아직 없어요. 게임을 담은 뒤 아래 줄의 "저장"을 누르면 여기에 모여요.</p>')
      + '<h2>찜한 게임</h2>' + (favs.length ? '<ul class="quick">' + favs.map(g => '<li><a href="/game/' + g.id + '/">' + esc(g.name) + '</a></li>').join('') + '</ul>'
        + '<div class="actions"><a class="btn line" href="/play/?g=' + favs.slice(0, 12).map(g => g.id).join(',') + '">찜한 게임으로 진행 모드</a></div>' : '<p class="lead">게임 카드의 하트를 누르면 여기에 모여요.</p>');
    box.hidden = false;
  }
  // 방문 통계: 측정 도구가 켜져 있을 때만 '어떤 기능을 썼는지'를 보냅니다. 이름이나 적은 글은 보내지 않습니다.
  const track = (name, params) => { try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) { /* 무시 */ } };
  function toggleSet(id) {
    const i = state.set.indexOf(id);
    if (i >= 0) state.set.splice(i, 1); else { state.set.push(id); track('set_add', { game: id }); }
    save(); renderTray();
  }

  function rulesText(g) {
    const n = ['①', '②', '③', '④', '⑤'];
    return g.name + '\n' + g.one + '\n' + people(g) + ' · ' + g.time + ' · 난이도 ' + LEVEL[g.level] + '\n\n' + g.cards.map((c, i) => n[i] + ' ' + c).join('\n') + '\n\n우리 모임 룰: ' + g.variant;
  }
  const shareText = g => '[술껨] ' + rulesText(g) + '\n\n영상과 카드로 보기: ' + url(g);
  function setText() {
    const items = setItems();
    return '[술껨] 오늘의 게임 세트 ' + items.length + '개\n' + setURL(items.map(g => g.id)) + '\n\n' + items.map((g, i) => (i + 1) + '. ' + rulesText(g)).join('\n\n');
  }
  function copyText(text, btn, okLabel, box, area) {
    const fail = () => { box.hidden = false; area.value = text; area.focus(); area.select(); };
    try { navigator.clipboard.writeText(text).then(() => { btn.textContent = okLabel; }, fail); } catch (err) { fail(); }
  }

  function applyBig() {
    document.documentElement.classList.toggle('big', state.big);
    const b = $('#big'); if (b) b.setAttribute('aria-pressed', state.big);   // 큰 글씨는 설정 화면에서 켜고 끕니다
  }

  // 벌칙 뽑기: 덱의 카드에 지금 보는 게임의 전용 벌칙을 섞고, 한 바퀴를 다 돌 때까지 같은 카드가 다시 나오지 않게 합니다.
  const MODE_NAME = { mild: '순한맛', standard: '기본맛', comic: '병맛', flirt: '설렘맛' };
  const DECK_MODE = { soft: 'mild', drink: 'standard', comic: 'comic', flirt: 'flirt' };
  const bags = {};
  // 덱 묶음: 맛(게임에서 고른 맛과 짝), 자리(누구와 하느냐), 특별한 날(명절과 기념일)
  const GROUPS = [['taste', '맛'], ['sit', '자리'], ['day', '특별한 날'], ['mine', '내 카드']], groupDeck = {};
  // 내 카드: 직접 적은 벌칙. 이 휴대폰에만 저장하고, 한 줄에 한 장, 60장까지.
  const MINE_KEY = 'sulgame-mycards';
  function cleanMine(text) {
    const seen = {};
    return String(text).split(/\n/).map(t => t.replace(/\s+/g, ' ').trim().slice(0, 40)).filter(t => t && !seen[t] && (seen[t] = 1)).slice(0, 60);
  }
  function loadMine() { try { const v = JSON.parse(localStorage.getItem(MINE_KEY) || '[]'); return Array.isArray(v) ? cleanMine(v.join('\n')) : []; } catch (e) { return []; } }
  DECKS.mine = { name: '우리 모임 카드', short: '내 카드', group: 'mine', ico: 'd-mine', desc: '우리 모임에서 직접 적은 벌칙이에요.', items: loadMine() };
  function saveMine() {
    const items = cleanMine($('#mine-text').value), msg = $('#mine-msg');
    try { if (items.length) localStorage.setItem(MINE_KEY, JSON.stringify(items)); else localStorage.removeItem(MINE_KEY); } catch (e) { msg.textContent = '저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.'; return; }
    DECKS.mine.items = items; bags.mine = null; state.card = ''; $('#mine-text').value = items.join('\n');
    msg.textContent = items.length ? items.length + '장 저장했어요.' : '카드를 모두 지웠어요.'; renderDraw(true);
    track('mycards_save', { cards: items.length });
  }
  function monthDay() { const n = new Date(); return window.__md || String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }
  function inSeason(d) { const md = monthDay(); return !!(d && d.when && d.when.some(w => w[0] <= md && md <= w[1])); }
  // 한 묶음의 덱 목록. 제철인 덱을 앞에 두고, 기간이 짧은 것(크리스마스)이 긴 것(송년회)보다 먼저 옵니다.
  function span(d) { return d.when ? Math.min.apply(null, d.when.map(w => (+w[1].slice(0, 2) * 31 + +w[1].slice(3)) - (+w[0].slice(0, 2) * 31 + +w[0].slice(3)))) : 999; }
  // 아이와 함께 하는 자리와 게임에서는 술 벌칙(기본맛)과 설렘맛 덱을 보여 주지 않습니다.
  function kidCtx() {
    return current ? !!current.kid : (location.pathname.indexOf('/for/kids/') === 0 || (document.body.dataset.page === 'home' && state.sit === 'kids'));
  }
  function kidDeck() { if (kidCtx() && (state.deck === 'drink' || state.deck === 'flirt')) { state.deck = 'soft'; state.card = ''; } }
  function groupKeys(g) {
    const kid = g === 'taste' && kidCtx();
    const keys = Object.keys(DECKS).filter(k => (DECKS[k].group || 'taste') === g && !(kid && (k === 'drink' || k === 'flirt')));
    return keys.filter(k => inSeason(DECKS[k])).sort((a, b) => span(DECKS[a]) - span(DECKS[b])).concat(keys.filter(k => !inSeason(DECKS[k])));
  }
  // 묶음을 누르면 그 묶음에서 가장 어울리는 덱을 고릅니다: 방금 쓰던 덱, 고른 자리의 덱, 제철 덱 순서.
  function pickGroup(g) {
    const keys = groupKeys(g); if (!keys.length) return;
    let k = groupDeck[g];
    if (!k && g === 'taste') k = current ? MODES[curMode].deck : 'soft';
    if (!k && g === 'sit') k = keys.find(x => (DECKS[x].sits || []).indexOf(state.sit) >= 0);
    pickDeck(k || keys[0]);
  }
  function pickDeck(k) {
    const m = DECK_MODE[k];
    // 게임 페이지에서는 맛 덱을 고르면 그 게임의 맛도 같이 바뀝니다.
    if (current && m && !(current.kid && (m === 'standard' || m === 'flirt')) && (m === 'standard' || (current.modes && current.modes[m]))) setMode(m, true);
    else { state.deck = k; state.card = ''; renderDraw(true); }
  }
  function deckPool(key) {
    // 게임 전용 벌칙은 순한맛, 기본맛, 병맛에만 섞습니다. 설렘맛과 자리·특별한 날 미션은 그 덱의 카드만 나옵니다.
    const own = (key === 'soft' || key === 'drink' || key === 'comic') && current && current.penalties ? current.penalties : [];
    return DECKS[key].items.map(t => ({ t: t, own: false })).concat(own.map(t => ({ t: t, own: true })));
  }
  function nextCard(key) {
    const pool = deckPool(key);
    if (!pool.length) return { t: '', own: false };
    if (!bags[key] || !bags[key].length) {
      const bag = pool.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = bag[i]; bag[i] = bag[j]; bag[j] = x; }
      if (bag.length > 1 && pool[bag[bag.length - 1]].t === state.card) bag.unshift(bag.pop());
      bags[key] = bag;
    }
    return pool[bags[key].pop()];
  }
  function renderDraw(flip, draw) {
    if (!$('#draw')) return;
    kidDeck();
    const d = DECKS[state.deck], grp = d.group || 'taste';
    groupDeck[grp] = state.deck;
    // 묶음(맛, 자리, 특별한 날)을 먼저 고르고, 그 묶음의 덱만 보여 줍니다. 제철인 덱은 맨 앞에 "지금"을 달아요.
    $('#decks').innerHTML = '<div class="deck-tabs" role="group" aria-label="카드 묶음">' + GROUPS.map(g => '<button class="deck-tab" type="button" data-deck-group="' + g[0] + '" aria-pressed="' + (g[0] === grp) + '">' + g[1] + (g[0] === 'day' && groupKeys('day').some(k => inSeason(DECKS[k])) ? '<i aria-hidden="true"></i>' : '') + '</button>').join('') + '</div>'
      + '<div class="deck-row"' + (grp === 'mine' ? ' hidden' : '') + '>' + groupKeys(grp).map(k => '<button class="deck" type="button" data-deck="' + k + '" aria-pressed="' + (k === state.deck) + '">' + (DECKS[k].short || DECKS[k].name) + (inSeason(DECKS[k]) ? '<em>지금</em>' : '') + '</button>').join('') + '</div>';
    if (draw || !state.card) { const c = nextCard(state.deck); state.card = c.t; state.cardOwn = c.own; }
    const n = deckPool(state.deck).length, ed = $('#mine-edit'), all = $('#draw-all');
    // 내 카드 편집기는 그 묶음일 때만 보이고, 적던 글이 지워지지 않게 열릴 때만 채웁니다.
    if (ed) { if (grp === 'mine' && ed.hidden) { $('#mine-text').value = d.items.join('\n'); $('#mine-msg').textContent = ''; } ed.hidden = grp !== 'mine'; }
    if (all) { all.hidden = grp === 'mine'; all.href = '/cards/' + state.deck + '/'; all.textContent = d.name + ' ' + n + '장 모두 보기'; }
    $('#draw-btn').disabled = !n;
    if ($('#draw-share')) $('#draw-share').hidden = !state.card;
    { const ic = $('#draw-ico use'); if (ic && d.ico) ic.setAttribute('href', window.SULGAME.ICON + '#' + d.ico); }
    $('#draw-deck').textContent = d.name + (state.cardOwn ? ' · 이 게임 전용' : '');
    $('#draw-desc').textContent = n ? d.desc + ' 모두 ' + n + '장.' + (grp === 'mine' ? ' 이 휴대폰에만 저장돼요.' : '') : '한 줄에 한 장씩 적고 "카드 저장"을 누르면 이 덱으로 뽑을 수 있어요. 적은 카드는 이 휴대폰에만 저장돼요.';
    $('#draw-text').textContent = state.card || '카드를 먼저 적어 주세요';
    if (flip) { const r = $('#result'); r.classList.remove('flip'); void r.offsetWidth; r.classList.add('flip'); }
  }

  // 맛(모드): 같은 게임을 자리 분위기에 맞게 바꿔 줍니다. 고른 맛에 맞는 벌칙 덱도 함께 바뀝니다.
  const MODES = {
    mild: { deck: 'soft', pen: '걸린 사람이 순한맛 벌칙을 한 장 뽑아요.' },
    standard: { deck: 'drink', pen: '걸린 사람이 한 잔. 못 마시는 사람은 순한맛 벌칙을 한 장 뽑아요.' },
    comic: { deck: 'comic', pen: '걸린 사람이 병맛 벌칙을 한 장 뽑아요.' },
    flirt: { deck: 'flirt', pen: '걸린 사람이 설렘맛 미션을 한 장 뽑아요. 곤란하면 언제든 넘어가도 돼요.' }
  };
  let curMode = 'standard', lastPen = -1;
  // 지금 고른 맛의 벌칙 덱에 이 게임 전용 벌칙을 섞어 한 장 뽑습니다.
  function drawPenalty() {
    const card = nextCard(MODES[curMode].deck);
    const c = $('#pen-card'); c.textContent = card.t; c.hidden = false; showNext();
    c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
    return card.t;
  }
  // 떠 있는 "걸렸다" 버튼: 규칙을 지나 내려가서 원래 버튼이 화면 밖에 있을 때만 보입니다. 뽑은 벌칙은 그 자리에서 작은 카드로 보여 줍니다.
  function penFab() {
    const fab = $('#penfab'), base = $('#pen-draw'); if (!fab || !base || !current) return;
    let seen = true;
    // 아래 메뉴와 세트 띠 위에 얹습니다. 띠 높이는 담은 게임 수에 따라 달라서 그때그때 잽니다.
    const place = () => { const tb = $('.tabbar'), tray = $('#tray'); let b = tb && getComputedStyle(tb).display !== 'none' ? tb.offsetHeight + 12 : 22; if (tray && !tray.hidden) b += tray.offsetHeight; fab.style.bottom = b + 'px'; };
    const paint = () => { const on = !seen && window.scrollY > 260; if (on) place(); if (fab.hidden === on) { fab.hidden = !on; if (!on) $('#penfab-card').hidden = true; } };
    // 위쪽 고정 메뉴에 가려진 부분은 안 보이는 것으로 칩니다.
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; paint(); }, { rootMargin: '-120px 0px 0px 0px' }).observe(base);
    else seen = false;
    window.addEventListener('scroll', paint, { passive: true }); paint();
    fab.addEventListener('click', e => {
      const t = e.target.closest('[data-penfab]'); if (!t) return;
      if (t.dataset.penfab === 'close') { $('#penfab-card').hidden = true; return; }
      // 위쪽에 벌칙 카드가 펼쳐지면서 보던 글이 밀리지 않게, 밀린 만큼 되돌립니다.
      const ref = $('#sec-judge'), y0 = ref ? ref.getBoundingClientRect().top : 0;
      const text = drawPenalty(), chip = document.querySelector('#modes .chip[aria-pressed="true"]'), box = $('#penfab-card');
      if (ref) { const dy = ref.getBoundingClientRect().top - y0; if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: 'instant' }); }
      $('#penfab-mode').textContent = (chip ? chip.textContent.trim() + ' ' : '') + '벌칙'; $('#penfab-text').textContent = text;
      box.hidden = false; box.classList.remove('flip'); void box.offsetWidth; box.classList.add('flip');
      track('penalty_draw', { game: current.id, from: 'fab' });
    });
  }
  // 우리 모임 국룰: 고른 답을 이 기기에만 기억합니다.
  function setPoll(v, saveIt) {
    if (!current || !current.poll) return;
    document.querySelectorAll('#poll .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.poll === v));
    $('#poll-note').textContent = v ? '우리 모임 룰: ' + current.poll[v] : '시작 전에 하나로 정해 두면 다툴 일이 없어요.';
    if (saveIt) { try { localStorage.setItem('sulgame-rule-' + current.id, v); } catch (e) { /* 무시 */ } }
  }
  // 바로 쓰는 카드: 넘기는 카드(deck), 정답 가리기(quiz), 역할 확인(secret)
  let order = [], ti = 0, shown = false, lastWord = '';
  const sec = { phase: 'setup', n: 5, i: 0, max: 50 };
  const rand = n => Math.floor(Math.random() * n);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 누구와 하는지에 따라 고르는 카드 묶음(연인, 친구, 가족 등). 묶음이 있는 게임은 맛보다 묶음이 먼저입니다.
  let curPack = '', covered = false;
  function packOf() { const t = current.tool; return t.packs ? (t.packs.find(p => p.id === curPack) || t.packs[0]) : null; }
  function pickPack() {
    const t = current && current.tool; if (!t || !t.packs) return;
    let saved = ''; try { saved = localStorage.getItem('sulgame-pack-' + current.id) || ''; } catch (e) { /* 무시 */ }
    const bySit = t.packs.find(p => p.sit && p.sit.includes(state.sit));
    curPack = t.packs.some(p => p.id === saved) ? saved : (bySit || t.packs[0]).id;
  }
  function setPack(id) {
    curPack = id; try { localStorage.setItem('sulgame-pack-' + current.id, id); } catch (e) { /* 무시 */ }
    resetTool(true);
  }
  function toolItems() { const t = current.tool, pk = packOf(); return pk ? pk.items : (t.byMode && t.byMode[curMode]) || t.items; }
  function resetTool(mix) {
    const t = current && current.tool; if (!t) return;
    if (t.type === 'secret') { paintSecret(false); return; }
    order = toolItems().map((_, i) => i);
    if (mix) for (let i = order.length - 1; i > 0; i--) { const j = rand(i + 1); const x = order[i]; order[i] = order[j]; order[j] = x; }
    ti = 0; shown = false; covered = false; paintTool();
  }
  function paintTool() {
    const t = current.tool, items = toolItems(), it = items[order[ti]];
    $('#tool-count').textContent = (ti + 1) + ' / ' + items.length;
    const pk = packOf();
    $('#tool-pack').textContent = '지금 묶음: ' + (pk ? pk.name : t.byMode ? (t.byMode[curMode] ? MODE_NAME[curMode] + ' 전용' : '기본') : '모든 맛 공통') + ' ' + items.length + '장';
    if (pk) document.querySelectorAll('#tool-packs .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.pack === pk.id));
    if (t.type === 'deck') {
      const card = $('#tool-card');
      // 넘겨 가며 하는 게임: 답한 뒤에는 질문을 가리고, 받은 사람이 눌러서 엽니다.
      card.textContent = t.pass && covered ? '휴대폰을 옆 사람에게 넘겨요' : it; card.classList.toggle('cover', !!(t.pass && covered));
      if (t.pass) $('#tool [data-tool="next"]').textContent = covered ? '받았어요 · 질문 보기' : '답했어요 · 넘기기';
      return;
    }
    $('#tool-tag').textContent = it.tag; $('#tool-q').textContent = it.q;
    const w = t.words || { show: '정답 보기', hide: '정답 가리기', shut: '정답은 가려져 있어요' };
    const a = $('#tool-a'); a.textContent = shown ? it.a : w.shut; a.classList.toggle('shut', !shown);
    $('#tool-reveal').textContent = shown ? w.hide : w.show;
  }
  const tbtn = (a, label, cls) => '<button class="tbtn wide' + (cls ? ' ' + cls : '') + '" type="button" data-tool="' + a + '">' + label + '</button>';
  const roleCard = (small, big, text, cls) => '<div class="tool-card role' + (cls ? ' ' + cls : '') + '"><small>' + esc(small) + '</small><b>' + esc(big) + '</b><span>' + esc(text) + '</span></div>';
  const mixed = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  // 왕게임(왕과 번호 나눠 주기)과 금지어 게임(본인만 모르는 금지어 정하기)
  function paintParty(guard) {
    const t = current.tool, king = t.sub === 'king'; let h = '';
    if (sec.phase === 'setup') {
      h = '<p class="tool-q">몇 명이 하나요?</p><div class="tool-nav"><button class="tbtn" type="button" data-tool="minus" aria-label="한 명 줄이기">−</button><b class="tool-n">' + sec.n + '명</b><button class="tbtn" type="button" data-tool="plus" aria-label="한 명 늘리기">+</button></div>' + tbtn('deal', king ? '역할 나눠 주기' : '금지어 정하기', 'main') + (king ? '<p class="beat-help share-help">휴대폰 한 대를 돌리기 번거로우면 링크를 단톡방에 올려요. 각자 자기 휴대폰에서 겹치지 않게 뽑아요.</p>' + tbtn('share', '단톡방 링크로 각자 뽑기') : '');
    } else if (sec.phase === 'pass') {
      h = king
        ? '<p class="tool-q"><b>' + (sec.i + 1) + '번째 사람</b> 차례예요.</p><p class="beat-help">' + (sec.i ? '화면을 가렸어요. 다음 사람에게 넘겨 주세요. ' : '') + '휴대폰을 받아 혼자만 보이게 한 뒤 눌러요.</p>' + tbtn('peek', '내 역할 보기', 'main')
        : '<p class="tool-q"><b>' + (sec.i + 1) + '번째 사람</b>은 눈을 감아요.</p><p class="beat-help">옆 사람이 휴대폰을 들고 눌러서 나머지 사람에게만 보여 줘요.</p>' + tbtn('peek', '금지어 보여 주기', 'main');
    } else if (sec.phase === 'show') {
      h = king
        ? (sec.i === sec.king ? roleCard('당신의 역할', '왕', '모두 확인한 뒤 손을 들고 명령을 내려요.', 'liar') : roleCard('당신의 번호', sec.nums[sec.i] + '번', '왕이 부를 때까지 번호를 숨겨요.')) + tbtn('hide', '확인했어요, 화면 가리기', 'main')
        : roleCard((sec.i + 1) + '번째 사람의 금지어', sec.words[sec.i], '본인에게는 비밀이에요.') + tbtn('hide', '다 봤어요, 화면 가리기', 'main');
    } else if (sec.phase === 'done') {
      h = king
        ? '<p class="tool-q">모두 확인했어요. 왕은 손을 들어 주세요.</p><p class="beat-help">왕이 번호를 불러 명령해요. 명령이 안 떠오르면 카드를 뽑아요. 곤란한 명령은 누구든 거절할 수 있어요.</p>' + (sec.cmd ? '<p class="tool-card">' + esc(sec.cmd) + '</p>' : '') + tbtn('cmd', '명령 카드 뽑기', 'main') + tbtn('again', '새 판 시작')
        : '<p class="tool-q">금지어가 모두 정해졌어요.</p><p class="beat-help">이제 자유롭게 대화해요. 자기 금지어를 말한 사람이 걸려요.</p>' + tbtn('answer', '끝! 금지어 공개', 'main') + tbtn('again', '새 판 시작');
    } else {
      h = '<div class="tool-card role list"><small>오늘의 금지어</small>' + sec.words.map((w, i) => '<span>' + (i + 1) + '번째 사람 · <b>' + esc(w) + '</b></span>').join('') + '</div>' + tbtn('again', '새 판 시작', 'main');
    }
    const box = $('#tool-body'); box.innerHTML = h;
    if (guard) { const b = box.querySelector('[data-tool="peek"]'); if (b) { b.disabled = true; setTimeout(() => { b.disabled = false; }, 900); } }
  }
  function partyAct(a) {
    const t = current.tool, king = t.sub === 'king'; let guard = false;
    if (a === 'minus') sec.n = Math.max(3, sec.n - 1);
    else if (a === 'plus') sec.n = Math.min(12, sec.n + 1);
    else if (a === 'deal') {
      if (king) {
        sec.king = rand(sec.n); sec.cmd = '';
        const nums = mixed(Array.from({ length: sec.n - 1 }, (_, i) => i + 1)); let k = 0;
        sec.nums = Array.from({ length: sec.n }, (_, i) => (i === sec.king ? 0 : nums[k++]));
      } else sec.words = mixed(t.items).slice(0, sec.n);
      sec.i = 0; sec.phase = 'pass';
    }
    else if (a === 'peek') sec.phase = 'show';
    else if (a === 'hide') { guard = true; sec.i++; sec.phase = sec.i >= sec.n ? 'done' : 'pass'; }
    else if (a === 'cmd') { const two = mixed(Array.from({ length: sec.n - 1 }, (_, i) => i + 1)); let c = sec.cmd; while (c === sec.cmd) c = t.items[rand(t.items.length)].replace('{a}', two[0]).replace('{b}', two[1]); sec.cmd = c; }
    else if (a === 'answer') sec.phase = 'answer';
    else if (a === 'again') sec.phase = 'setup';
    paintParty(guard);
  }
  // 단톡방 링크로 각자 뽑기: 서버 없이, 링크에 담긴 값과 자리 번호만으로 모든 휴대폰이 같은 배정을 계산합니다.
  // 그래서 번호와 왕(또는 라이어)이 겹치지 않고, 각자 화면에는 자기 역할만 나옵니다.
  let room = null;
  function seededRand(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    let a = (h ^= h >>> 16) >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function readRoom() {
    const t = current && current.tool;
    if (!t || t.type !== 'secret' || (t.sub !== 'king' && t.sub !== 'liar')) return;
    const q = new URLSearchParams(location.search), r = q.get('r') || '', n = +q.get('n');
    if (!/^[a-z0-9]{4,12}$/.test(r) || !(n >= 3 && n <= 12)) return;
    room = { seed: r, n: n, round: 1, seat: 0, peeked: 0, open: false, answer: false, cmd: '' };
    try { const sv = JSON.parse(localStorage.getItem('sulgame-room') || 'null'); if (sv && sv.id === current.id + ':' + r + ':' + n) { room.round = sv.round || 1; room.seat = sv.seat || 0; room.peeked = sv.peeked || 0; } } catch (e) { /* 무시 */ }
  }
  function saveRoom() { try { localStorage.setItem('sulgame-room', JSON.stringify({ id: current.id + ':' + room.seed + ':' + room.n, round: room.round, seat: room.seat, peeked: room.peeked })); } catch (e) { /* 무시 */ } }
  function roomDeal() {
    const t = current.tool, r = seededRand(current.id + ':' + room.seed + ':' + room.n + ':' + room.round), n = room.n;
    const seats = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = seats[i]; seats[i] = seats[j]; seats[j] = x; }
    if (t.sub === 'king') return { roles: seats };   // 0이면 왕, 나머지는 그 숫자가 번호
    const c = t.words[Math.floor(r() * t.words.length)];
    return { cat: c.cat, word: c.items[Math.floor(r() * c.items.length)], liar: seats[0] };
  }
  function roomText() {
    return current.name + ' ' + room.n + '명 방이에요. 각자 열어서 자기 자리 번호를 누르면 역할이 겹치지 않게 나와요.\n' + location.origin + location.pathname + '?r=' + room.seed + '&n=' + room.n;
  }
  function copyRoom() { copyText(roomText(), $('[data-tool="invite"]'), '복사했어요. 단톡방에 붙여 넣으세요', $('#copy-fallback'), $('#copy-text')); }
  function paintRoom() {
    const king = current.tool.sub === 'king', d = roomDeal();
    let h = '<p class="tool-q"><b>' + room.n + '명 방 · ' + room.round + '번째 판</b></p>';
    if (!room.seat) {
      h += '<p class="beat-help">앉은 순서대로 자리 번호를 정한 뒤, 자기 자리 번호를 눌러요. 고르면 이 휴대폰은 그 자리로 고정돼요.</p><div class="seats">'
        + Array.from({ length: room.n }, (_, i) => '<button class="tbtn" type="button" data-tool="seat-' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div>';
    } else if (room.answer) {
      h += roleCard('주제 · ' + d.cat, d.word, '라이어는 자리 ' + (d.liar + 1) + '번이에요.') + tbtn('next', '다음 판 (모두 같이 눌러요)', 'main');
    } else if (room.open) {
      const mine = king ? d.roles[room.seat - 1] : 0;
      h += (king
        ? (mine === 0 ? roleCard('내 자리 ' + room.seat + '번', '왕', '모두 확인하면 손을 들고 명령을 내려요.', 'liar') : roleCard('내 자리 ' + room.seat + '번', mine + '번', '왕이 부를 때까지 번호를 숨겨요.'))
        : (d.liar === room.seat - 1 ? roleCard('주제 · ' + d.cat, '당신은 라이어', '제시어를 몰라요. 들키지 않게 설명하세요.', 'liar') : roleCard('주제 · ' + d.cat, d.word, '라이어가 눈치채지 못하게 설명하세요.')))
        + tbtn('hide', '확인했어요, 화면 가리기', 'main');
    } else {
      h += '<p class="beat-help">내 자리는 ' + room.seat + '번이에요. 다른 사람이 못 보게 한 뒤 눌러요. 모두 같은 판 번호인지 확인하세요.</p>' + tbtn('peek', '내 역할 보기', 'main')
        + (king ? (room.cmd ? '<p class="tool-card">' + esc(room.cmd) + '</p>' : '') + tbtn('cmd', '명령 카드 뽑기 (왕만)') : tbtn('answer', '투표 끝! 정답 공개'))
        + tbtn('next', '다음 판 (모두 같이 눌러요)')
        + (room.peeked === room.round ? '' : tbtn('reseat', '자리 번호 다시 고르기'));
    }
    h += '<div class="room-foot">' + tbtn('invite', '방 링크 복사') + tbtn('leave', '방 나가기') + '</div>';
    $('#tool-body').innerHTML = h;
  }
  function startRoom() {
    const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; let seed = '';
    for (let i = 0; i < 6; i++) seed += abc[rand(abc.length)];
    room = { seed: seed, n: sec.n, round: 1, seat: 0, peeked: 0, open: false, answer: false, cmd: '' };
    history.replaceState(null, '', location.pathname + '?r=' + seed + '&n=' + sec.n);
    saveRoom(); paintRoom(); copyRoom();
  }
  function roomAct(a) {
    if (a.indexOf('seat-') === 0) { const k = +a.slice(5); if (k >= 1 && k <= room.n) room.seat = k; }
    else if (a === 'peek') { room.open = true; room.peeked = room.round; }
    else if (a === 'hide') room.open = false;
    else if (a === 'next') { room.round++; room.open = false; room.answer = false; room.cmd = ''; }
    else if (a === 'reseat') room.seat = 0;
    else if (a === 'answer') room.answer = true;
    else if (a === 'cmd') { const two = mixed(Array.from({ length: room.n - 1 }, (_, i) => i + 1)), items = current.tool.items; let c = room.cmd; while (c === room.cmd) c = items[rand(items.length)].replace('{a}', two[0]).replace('{b}', two[1]); room.cmd = c; }
    else if (a === 'invite') { copyRoom(); return; }
    else if (a === 'leave') { room = null; history.replaceState(null, '', location.pathname); sec.phase = 'setup'; paintSecret(false); return; }
    saveRoom(); paintRoom();
  }
  function paintSecret(guard) {
    if (room) { paintRoom(); return; }
    if (current.tool.sub === 'king' || current.tool.sub === 'taboo') { paintParty(guard); return; }
    const t = current.tool, liar = t.sub === 'liar';
    const btn = (a, label, cls) => '<button class="tbtn wide' + (cls ? ' ' + cls : '') + '" type="button" data-tool="' + a + '">' + label + '</button>';
    const role = (small, big, text, cls) => '<div class="tool-card role' + (cls ? ' ' + cls : '') + '"><small>' + esc(small) + '</small><b>' + esc(big) + '</b><span>' + esc(text) + '</span></div>';
    let h = '';
    if (sec.phase === 'setup') {
      h = liar
        ? '<p class="tool-q">몇 명이 하나요?</p><div class="tool-nav"><button class="tbtn" type="button" data-tool="minus" aria-label="한 명 줄이기">−</button><b class="tool-n">' + sec.n + '명</b><button class="tbtn" type="button" data-tool="plus" aria-label="한 명 늘리기">+</button></div>' + btn('deal', '역할 나눠 주기', 'main') + '<p class="beat-help share-help">휴대폰 한 대를 돌리기 번거로우면 링크를 단톡방에 올려요. 각자 자기 휴대폰에서 겹치지 않게 뽑아요.</p>' + btn('share', '단톡방 링크로 각자 뽑기')
        : '<p class="tool-q">숫자 범위를 골라요.</p><div class="tool-nav">' + [50, 100].map(m => '<button class="tbtn" type="button" data-tool="r' + m + '" aria-pressed="' + (sec.max === m) + '">1부터 ' + m + '</button>').join('') + '</div>' + btn('deal', '숫자 뽑기', 'main');
    } else if (sec.phase === 'pass') {
      h = liar
        ? '<p class="tool-q"><b>' + (sec.i + 1) + '번째 사람</b> 차례예요.</p><p class="beat-help">' + (sec.i ? '화면을 가렸어요. 다음 사람에게 넘겨 주세요. ' : '') + '휴대폰을 받아 혼자만 보이게 한 뒤 눌러요.</p>' + btn('peek', '내 역할 보기', 'main')
        : '<p class="tool-q">숫자를 뽑았어요.</p><p class="beat-help">진행자만 보세요. 다른 사람은 화면을 보지 않아요.</p>' + btn('peek', '숫자 보기', 'main') + btn('again', '새 숫자 뽑기');
    } else if (sec.phase === 'show') {
      h = liar
        ? (sec.i === sec.liar ? role('주제 · ' + sec.cat, '당신은 라이어', '제시어를 몰라요. 들키지 않게 설명하세요.', 'liar') : role('주제 · ' + sec.cat, sec.word, '라이어가 눈치채지 못하게 설명하세요.')) + btn('hide', '확인했어요, 화면 가리기', 'main')
        : role('1부터 ' + sec.max + ' 사이', String(sec.num), '정답이 더 크면 "업", 더 작으면 "다운"', 'num') + btn('hide', '화면 가리기', 'main');
    } else if (sec.phase === 'done') {
      h = '<p class="tool-q">모두 확인했어요.</p><p class="beat-help">첫 사람부터 한 마디씩 설명하고, 라이어라고 생각하는 사람에게 투표해요.</p>' + btn('answer', '투표 끝! 정답 공개', 'main') + btn('again', '새 판 시작');
    } else {
      h = role('주제 · ' + sec.cat, sec.word, '라이어는 ' + (sec.liar + 1) + '번째로 확인한 사람이에요.') + btn('again', '새 판 시작', 'main');
    }
    const box = $('#tool-body'); box.innerHTML = h;
    // 화면을 가린 직후 같은 자리를 연달아 눌러 다음 사람 역할이 열리는 일을 막습니다.
    if (guard) { const b = box.querySelector('[data-tool="peek"]'); if (b) { b.disabled = true; setTimeout(() => { b.disabled = false; }, 900); } }
  }
  function secretAct(a) {
    const t = current.tool; let guard = false;
    if (room) { roomAct(a); return; }
    if (a === 'share') { startRoom(); return; }
    if (t.sub === 'king' || t.sub === 'taboo') { partyAct(a); return; }
    if (a === 'minus') sec.n = Math.max(3, sec.n - 1);
    else if (a === 'plus') sec.n = Math.min(12, sec.n + 1);
    else if (a === 'r50') sec.max = 50;
    else if (a === 'r100') sec.max = 100;
    else if (a === 'deal') {
      if (t.sub === 'liar') {
        do { const c = t.words[rand(t.words.length)]; sec.cat = c.cat; sec.word = c.items[rand(c.items.length)]; } while (sec.word === lastWord);
        lastWord = sec.word; sec.liar = rand(sec.n);
      } else sec.num = 1 + rand(sec.max);
      sec.i = 0; sec.phase = 'pass';
    }
    else if (a === 'peek') sec.phase = 'show';
    else if (a === 'hide') { guard = true; if (t.sub === 'liar') { sec.i++; sec.phase = sec.i >= sec.n ? 'done' : 'pass'; } else sec.phase = 'pass'; }
    else if (a === 'answer') sec.phase = 'answer';
    else if (a === 'again') sec.phase = 'setup';
    paintSecret(guard);
  }
  function toolAct(a) {
    const t = current && current.tool; if (!t) return;
    if (t.type === 'secret') { secretAct(a); return; }
    const n = toolItems().length;
    if (a === 'shuffle') { resetTool(true); return; }
    if (a === 'next') { if (t.pass && covered) covered = false; else { ti = (ti + 1) % n; covered = !!t.pass; } shown = false; }
    else if (a === 'prev') { ti = (ti - 1 + n) % n; shown = false; covered = false; }
    else if (a === 'reveal') shown = !shown;
    paintTool();
  }
  function setMode(m, picked) {
    if (!current) return;
    // 아이와 함께 하는 게임(kid)은 순한맛이 기본이고, 술이 걸린 기본맛과 설렘맛이 없습니다.
    const base = current.kid ? 'mild' : 'standard';
    if (current.kid && (m === 'standard' || m === 'flirt')) m = base;
    if (m !== 'standard' && !(current.modes && current.modes[m])) m = base;
    document.querySelectorAll('#modes .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.mode === m));
    $('#mode-text').textContent = m === 'standard' ? current.variant : current.modes[m];
    $('#d-penalty').textContent = (current.pens && current.pens[m]) || MODES[m].pen;
    const modeChanged = curMode !== m;
    curMode = m; lastPen = -1; $('#pen-card').hidden = true; $('#pen-next').hidden = true;
    if (current.tool && current.tool.type !== 'secret' && (modeChanged || !order.length)) resetTool(true);
    state.deck = MODES[m].deck; state.card = '';
    if (picked) { state.mode = m; save(); renderDraw(true); }
  }

  // 자막 미리보기: 게임 이름, 규칙 네 컷, 걸리는 순간을 20초 동안 넘깁니다.
  let frames = [], fi = 0, timer = null;
  const FRAME_MS = 3300;
  function paintFrame() {
    const f = frames[fi]; if (!f) return;
    $('#ani-step').textContent = f.s; $('#ani-text').textContent = f.t;
    $('#ani-bar').style.width = (timer || fi > 0 ? (fi + 1) / frames.length * 100 : 0) + '%';
  }
  function stopAni() { clearInterval(timer); timer = null; }
  function toggleAni() {
    const b = $('#ani-toggle');
    if (timer) { stopAni(); b.textContent = '이어서 재생'; return; }
    if (fi >= frames.length - 1) fi = 0;
    b.textContent = '멈춤';
    timer = setInterval(() => {
      if (fi >= frames.length - 1) { stopAni(); b.textContent = '다시 보기'; return; }
      fi++; paintFrame();
    }, FRAME_MS);
    paintFrame();
  }
  function setupGame() {
    if (!current) return;
    pickPack();
    frames = [{ s: people(current) + ' · ' + current.time, t: current.name }]
      .concat(current.cards.map((c, i) => ({ s: '규칙 ' + (i + 1), t: c })), [{ s: '걸리면', t: '벌칙 한 장 뽑기' }]);
    const vid = $('#vid');
    if (current.video) {
      if (vid.getAttribute('src') !== current.video) vid.src = current.video;
      if (current.poster && !vid.getAttribute('poster')) vid.poster = current.poster;
      vid.hidden = false; $('#ani').hidden = true; $('#ai-badge').hidden = false;
    }
    else paintFrame();
    setMode(state.mode || (current.kid || state.sit === 'kids' || current.sit[0] === 'family' ? 'mild' : 'standard'), false);
    readRoom(); readCourse();
    if (current.timer) { tm.left = current.timer.sec; paintTimer(); }
    if (current.tool && !order.length) resetTool(true);
    if (room) setTimeout(() => $('#tool').scrollIntoView({ block: 'start' }), 60);
    vid.addEventListener('play', () => { if (!vid.dataset.seen) { vid.dataset.seen = '1'; track('video_play', { game: current.id }); } });
    if ($('#cuts')) { vid.addEventListener('timeupdate', markCut); vid.addEventListener('seeked', markCut); }
    if (current.poll) { let v = ''; try { v = localStorage.getItem('sulgame-rule-' + current.id) || ''; } catch (e) { /* 무시 */ } if (v === 'a' || v === 'b') setPoll(v, false); }
    $('#rules').addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.currentTarget.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 222, behavior: 'smooth' }); }
    });
  }

  // 세트 페이지: 주소의 ?g=이름,이름 으로 받은 게임을 보여 주고, 없으면 내가 담아 둔 세트를 보여 줍니다.
  let pageSet = [];
  // 컷 바로 가기: 누른 컷의 시작 시각으로 옮겨 재생합니다.
  function seekCut(sec, scroll) {
    const v = $('#vid'); if (!v || v.hidden) return;
    try { v.currentTime = sec; } catch (e) { /* 아직 영상 정보를 못 읽은 경우 */ }
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    if (scroll) v.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function markCut() {
    const v = $('#vid'), chips = document.querySelectorAll('#cuts .chip'); let on = -1;
    chips.forEach((c, i) => { if (v.currentTime + 0.05 >= +c.dataset.cut) on = i; });
    chips.forEach((c, i) => c.setAttribute('aria-pressed', i === on));
  }
  // 오늘 모임 3코스: 지금 고른 자리와 필터에 맞는 게임에서 몸풀기(쉬움), 본게임(보통 이상), 마무리(5분 이하)를 하나씩 고릅니다.
  function goCourse() {
    const pool = GAMES.filter(match), mins = g => parseInt(g.time, 10) || 0, picked = [];
    const pick = tests => {
      for (const test of tests) {
        const c = pool.filter(g => !picked.includes(g) && test(g));
        if (c.length) { picked.push(c[Math.floor(Math.random() * c.length)]); return; }
      }
    };
    pick([g => g.level === 1 && mins(g) <= 5, g => g.level === 1, () => true]);
    pick([g => g.level === 2, g => g.level === 3, () => true]);
    pick([g => mins(g) <= 5 && g.level <= 2, g => mins(g) <= 10, () => true]);
    if (!picked.length) { const b = $('#course'); b.textContent = '조건에 맞는 게임이 없어요. 필터를 풀어 보세요'; setTimeout(() => { b.textContent = '오늘 모임 3코스 추천'; }, 2200); return; }
    location.href = '/set/?g=' + picked.map(g => g.id).join(',') + '&course=1';
  }
  // 타이머: 시간제 게임에서 씁니다. 끝나면 진동과 짧은 소리로 알려 줍니다.
  const tm = { left: 0, end: 0, id: null };
  function buzz() {
    try { if (navigator.vibrate) navigator.vibrate([250, 120, 250]); } catch (e) { /* 무시 */ }
    try {
      const C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain();
      o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = 0.15; o.start(); o.stop(c.currentTime + 0.6);
    } catch (e) { /* 소리를 못 내는 기기 */ }
  }
  function paintTimer() {
    const left = Math.max(0, Math.ceil(tm.left));
    $('#timer-time').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    $('#timer-go').textContent = tm.id ? '멈춤' : tm.left <= 0 ? '다시 시작' : tm.left < current.timer.sec ? '이어서' : '시작';
    $('#timer').classList.toggle('done', tm.left <= 0);
  }
  function timerAct(a) {
    const sec = current.timer.sec;
    if (a === 'reset') { clearInterval(tm.id); tm.id = null; tm.left = sec; }
    else if (tm.id) { clearInterval(tm.id); tm.id = null; }
    else {
      if (tm.left <= 0) tm.left = sec;
      tm.end = Date.now() + tm.left * 1000;
      tm.id = setInterval(() => {
        tm.left = (tm.end - Date.now()) / 1000;
        if (tm.left <= 0) { tm.left = 0; clearInterval(tm.id); tm.id = null; buzz(); }
        paintTimer();
      }, 200);
    }
    paintTimer();
  }
  // 초 맞히기: 시작을 누르면 숫자를 가리고, 멈추면 기록과 목표와의 차이를 보여 줍니다. 기록은 이 화면에만 쌓입니다.
  const sw = { t0: 0, log: [] };
  function paintStop() {
    const box = $('#stopw'), sec = +box.dataset.sec, run = !!sw.t0, last = sw.log[sw.log.length - 1];
    $('#stopw-time').textContent = run ? '?.??' : last ? last.toFixed(2) : '0.00';
    $('#stopw-go').textContent = run ? '멈춰!' : sw.log.length ? '다음 사람 시작' : '시작';
    box.classList.toggle('run', run);
    let far = -1;
    if (sw.log.length > 1) sw.log.forEach((t, i) => { if (far < 0 || Math.abs(t - sec) > Math.abs(sw.log[far] - sec)) far = i; });
    $('#stopw-msg').textContent = run ? '속으로 세요. ' + sec + '초가 됐다 싶을 때 멈춰요.'
      : last ? sec + '초와 ' + Math.abs(last - sec).toFixed(2) + '초 차이예요.' + (far >= 0 ? ' 지금까지 가장 먼 기록은 ' + (far + 1) + '번째예요.' : ' 휴대폰을 다음 사람에게 넘겨요.')
      : '"시작"을 누르면 숫자가 가려져요. ' + sec + '초가 됐다 싶을 때 멈춰요.';
    $('#stopw-log').innerHTML = sw.log.map((t, i) => '<li' + (i === far ? ' class="far"' : '') + '><b>' + (i + 1) + '번째</b> ' + t.toFixed(2) + '초 <i>' + (t >= sec ? '+' : '−') + Math.abs(t - sec).toFixed(2) + '</i></li>').join('');
  }
  function stopAct(a) {
    if (a === 'reset') { sw.t0 = 0; sw.log = []; }
    else if (sw.t0) { sw.log.push(Math.min(99.99, (performance.now() - sw.t0) / 1000)); sw.t0 = 0; if (sw.log.length > 12) sw.log.shift(); }
    else sw.t0 = performance.now();
    paintStop();
  }
  // 걸린 횟수판: 누가 몇 번 걸렸는지 이 기기에만 적어 둡니다. 게임을 옮겨 다녀도 이어집니다.
  const board = { n: 4, names: [], counts: [] };
  try { const b = JSON.parse(localStorage.getItem('sulgame-board') || 'null'); if (b && b.n >= 2 && b.n <= 12) { board.n = b.n; board.names = (b.names || []).slice(0, 12).map(x => (x == null ? '' : String(x))); board.counts = (b.counts || []).slice(0, 12).map(x => Math.max(0, x | 0)); } } catch (e) { /* 무시 */ }
  function saveBoard() { for (let i = 0; i < board.n; i++) { board.names[i] = board.names[i] || ''; board.counts[i] = board.counts[i] || 0; } try { localStorage.setItem('sulgame-board', JSON.stringify(board)); } catch (e) { /* 무시 */ } }
  function boardLead() {
    const counts = Array.from({ length: board.n }, (_, i) => board.counts[i] || 0), max = Math.max.apply(null, counts);
    const who = counts.map((c, i) => (c === max ? (board.names[i] || (i + 1) + '번') : null)).filter(Boolean);
    $('#board-lead').textContent = max > 0 ? '지금 가장 많이 걸린 사람: ' + who.join(', ') + ' (' + max + '번)' : '걸릴 때마다 눌러요. 이름은 이 휴대폰에만 저장돼요.';
    document.querySelectorAll('#board-body .brow').forEach((r, i) => { r.classList.toggle('lead', max > 0 && counts[i] === max); r.querySelector('b').textContent = counts[i]; });
    const bs = $('#board-shot'); if (bs) bs.hidden = !(max > 0);
  }
  function paintBoard() {
    const box = $('#board-body'); if (!box) return;
    box.innerHTML = Array.from({ length: board.n }, (_, i) =>
      '<div class="brow"><input class="bname" type="text" data-bi="' + i + '" value="' + esc(board.names[i] || '') + '" placeholder="' + (i + 1) + '번" maxlength="8" aria-label="' + (i + 1) + '번 이름">'
      + '<b>0</b><button class="tbtn" type="button" data-board="minus-' + i + '" aria-label="한 번 빼기">−</button><button class="tbtn main" type="button" data-board="plus-' + i + '">걸렸다</button></div>').join('')
      + '<div class="tool-nav"><button class="tbtn" type="button" data-board="less">인원 −</button><span class="tool-n">' + board.n + '명</span><button class="tbtn" type="button" data-board="more">인원 +</button></div>'
      + '<button class="tbtn wide" type="button" data-board="clear">횟수 지우고 새로 시작</button>'
      + (page === 'result' ? '' : '<a class="tbtn wide main" id="board-shot" href="/result/" hidden>결과 카드 만들어 단톡방에 올리기</a>');
    boardLead();
    // 적어 둔 이름이나 횟수가 있으면 펼쳐서 보여 줍니다.
    const fold = $('#board'); if (fold && fold.tagName === 'DETAILS' && ((board.counts || []).some(c => c > 0) || (board.names || []).some(n => n))) fold.open = true;
  }
  function boardAct(a) {
    const m = a.match(/^(plus|minus)-(\d+)$/);
    if (m) { const i = +m[2]; board.counts[i] = Math.max(0, (board.counts[i] || 0) + (m[1] === 'plus' ? 1 : -1)); saveBoard(); boardLead(); return; }
    if (a === 'less') board.n = Math.max(2, board.n - 1);
    else if (a === 'more') board.n = Math.min(12, board.n + 1);
    else if (a === 'clear') board.counts = [];
    saveBoard(); paintBoard();
  }
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.classList && t.classList.contains('bname')) { board.names[+t.dataset.bi] = t.value.slice(0, 8); saveBoard(); boardLead(); }
  });
  // 코스 진행: 세트를 순서대로 넘기며 놉니다. 주소의 ?c=게임들&i=순서 로 이어집니다.
  let course = null;
  function readCourse() {
    const q = new URLSearchParams(location.search), ids = (q.get('c') || '').split(',').filter(id => GAMES.some(g => g.id === id)).slice(0, 12), i = +q.get('i');
    if (ids.length < 2 || !(i >= 0 && i < ids.length) || !current || ids[i] !== current.id) return;
    course = { ids: ids, i: i };
    const link = k => '/game/' + ids[k] + '/?c=' + ids.join(',') + '&i=' + k, name = k => GAMES.find(g => g.id === ids[k]).name;
    const bar = document.createElement('div'); bar.className = 'coursebar';
    bar.innerHTML = '<div class="wrap"><b>오늘 코스 ' + (i + 1) + ' / ' + ids.length + '</b>'
      + (i > 0 ? '<a href="' + link(i - 1) + '">← 이전</a>' : '')
      + (i < ids.length - 1 ? '<a class="go" href="' + link(i + 1) + '">다음: ' + esc(name(i + 1)) + ' →</a>' : '<a class="go" href="/set/?g=' + ids.join(',') + '">코스 끝! 목록으로</a>') + '</div>';
    document.querySelector('main').prepend(bar);
    document.documentElement.style.setProperty('--bar-h', bar.offsetHeight + 'px');
  }
  function showNext() {
    const box = $('#pen-next'); if (!box) return;
    let href = '', label = '';
    if (course && course.i < course.ids.length - 1) { const k = course.i + 1; href = '/game/' + course.ids[k] + '/?c=' + course.ids.join(',') + '&i=' + k; label = '다음 코스: ' + GAMES.find(g => g.id === course.ids[k]).name; }
    else if (current.next && current.next.length) { const g = GAMES.find(x => x.id === current.next[0]); if (g) { href = '/game/' + g.id + '/'; label = '다음 게임: ' + g.name; } }
    box.innerHTML = '<button class="tbtn" type="button" id="pen-again">한 판 더</button>' + (href ? '<a class="tbtn main" href="' + href + '">' + esc(label) + ' →</a>' : '');
    box.hidden = false;
  }
  function setupSetPage() {
    const q = new URLSearchParams(location.search).get('g') || '';
    let ids = [...new Set(q.split(',').filter(id => GAMES.some(g => g.id === id)))].slice(0, 12);
    const shared = ids.length > 0;
    if (!shared) ids = state.set.slice();
    pageSet = ids.map(id => GAMES.find(g => g.id === id));
    const course = shared && new URLSearchParams(location.search).get('course') === '1';
    $('#set-title').textContent = course ? '오늘 모임 ' + pageSet.length + '코스' : pageSet.length ? '오늘의 게임 세트 ' + pageSet.length + '개' : '아직 담은 게임이 없어요';
    $('#set-lead').textContent = course ? '몸풀기, 본게임, 마무리 순서로 골랐어요. 마음에 안 들면 첫 화면에서 다시 뽑아 보세요.' : shared ? '함께할 게임을 미리 보고 오세요. 게임 이름을 누르면 예시와 영상을 볼 수 있어요.'
      : pageSet.length ? '내가 담아 둔 게임이에요. 링크를 복사해 단톡방에 공유하세요.' : '첫 화면에서 게임을 담으면 여기에 모여요.';
    $('#set-list').innerHTML = pageSet.map((g, i) => '<article class="setitem"><h2><a href="/game/' + g.id + '/">' + (i + 1) + '. ' + g.name + '</a></h2><p class="lead">' + g.one + '</p><div class="meta">' + metaHTML(g) + '</div><ol>' + g.cards.map(c => '<li>' + c + '</li>').join('') + '</ol></article>').join('');
    $('#set-share').hidden = !pageSet.length;
    $('#set-run').hidden = pageSet.length < 2;
    $('#set-save').hidden = !shared;
    if ($('#set-play')) $('#set-play').hidden = !pageSet.length;
    if ($('#set-keep')) $('#set-keep').hidden = !pageSet.length;
    if (!shared) paintMine();
  }

  // 소개 영상: 첫 화면에 처음 들어오면 소리 없이 한 번 뜨고, 상단 버튼으로 다시 볼 수 있습니다.
  const intro = $('#intro');
  const introVideo = $('#intro-video');
  function openIntro(auto) {
    if (!intro || intro.open) return;
    introVideo.muted = !!auto;
    $('#intro-sound').hidden = !auto;
    $('#intro-close').textContent = auto ? '건너뛰기' : '닫기';
    try { intro.showModal(); } catch (e) { return; }
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!(auto && calm)) { const p = introVideo.play(); if (p && p.catch) p.catch(() => {}); }
  }
  if (intro) {
    intro.addEventListener('close', () => { introVideo.pause(); try { localStorage.setItem('sulgame-intro-seen', '1'); } catch (e) { /* 무시 */ } });
    intro.addEventListener('click', e => { if (e.target === intro) intro.close(); });
    introVideo.addEventListener('ended', () => { $('#intro-close').textContent = '게임 보러 가기'; });
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.id === 'intro-open') openIntro(false);
    else if (t.id === 'intro-close') intro.close();
    else if (t.id === 'intro-sound') { introVideo.muted = false; t.hidden = true; const p = introVideo.play(); if (p && p.catch) p.catch(() => {}); }
    else if (t.dataset.sit) { state.sit = t.dataset.sit; state.q = ''; $('#q').value = ''; save(); renderList(); renderDraw(false); }
    else if (t.dataset.mode) setMode(t.dataset.mode, true);
    else if (t.dataset.pack) setPack(t.dataset.pack);
    else if (t.id === 'chant-play') { chantPlay(); if (current) track('chant_play', { game: current.id }); }
    else if (t.id === 'share' && current) shareGame(t);
    else if (t.id === 'page-share') {   // 모음 페이지를 통째로 보내기
      const data = { title: t.dataset.title + ' · 술껨', text: t.dataset.text, url: location.origin + location.pathname };
      track('share_page', { path: location.pathname });
      if (navigator.share) navigator.share(data).catch(() => {});
      else { const no = () => toast('복사하지 못했어요. 주소 창의 주소를 복사해 주세요.'); try { navigator.clipboard.writeText(data.text + '\n' + data.url).then(() => toast('주소를 복사했어요. 단톡방에 붙여 넣어 보세요.'), no); } catch (e) { no(); } }
    }
    else if (t.id === 'today-next') { todayShift++; paintToday(); }
    else if (t.dataset.poll) setPoll(t.getAttribute('aria-pressed') === 'true' ? '' : t.dataset.poll, true);
    else if (t.id === 'pen-draw' && current) { drawPenalty(); track('penalty_draw', { game: current.id }); }
    else if (t.dataset.tool) toolAct(t.dataset.tool);
    else if (t.dataset.add) toggleSet(t.dataset.add);
    else if (t.id === 'd-add' && current) toggleSet(current.id);
    else if (t.id === 'set-link') copyText(setLinkText(setItems()), t, '복사했어요', $('#set-fallback'), $('#set-text'));
    else if (t.id === 'set-copy') copyText(setText(), t, '복사했어요', $('#set-fallback'), $('#set-text'));
    else if (t.id === 'set-share' && pageSet.length) copyText(setLinkText(pageSet), t, '복사했어요. 단톡방에 붙여 넣으세요', $('#page-fallback'), $('#page-text'));
    else if (t.id === 'set-save' && pageSet.length) { state.set = pageSet.map(g => g.id); save(); renderTray(); t.textContent = '내 세트에 담았어요'; }
    else if (t.id === 'set-clear') { state.set = []; save(); renderTray(); }
    else if (t.id === 'more') { renderList.all = true; renderList(); }
    else if (t.dataset.fav) toggleFav(t.dataset.fav);
    else if (t.dataset.vkeep) { const g = GAMES.find(x => x.id === t.dataset.vkeep); t.textContent = '저장하는 중…'; keepVideo(g, true).then(on => { toast(on ? '영상을 받아 뒀어요. 인터넷이 없어도 이 게임 영상이 나와요.' : '받아 둔 영상을 지웠어요.'); paintKeep(); const v = $('#vid'); if (v && v.paused) { try { v.load(); } catch (e) { /* 무시 */ } } }, () => { toast('저장하지 못했어요. 인터넷 연결을 확인해 주세요.'); paintKeep(); }); }
    else if (t.id === 'set-vkeep' && pageSet.length) { t.textContent = '받는 중…'; Promise.all(pageSet.filter(g => g.video).map(g => keepVideo(g, false).catch(() => null))).then(() => { toast('세트의 영상을 받아 뒀어요.'); paintKeep(); }); }
    else if (t.id === 'tray-keep') keepSet(state.set);
    else if (t.id === 'set-keep' && pageSet.length) keepSet(pageSet.map(g => g.id));
    else if (t.id === 'set-play' && pageSet.length) location.href = '/play/?g=' + pageSet.map(g => g.id).join(',');
    else if (t.dataset.setdel) { state.sets.splice(+t.dataset.setdel, 1); save(); paintMine(); }
    else if (t.id === 'big') { state.big = !state.big; save(); applyBig(); }
    else if (t.id === 'ani-toggle') toggleAni();
    else if (t.dataset.k) {
      if (t.dataset.k === 'nonalc') state.nonalc = !state.nonalc; else state[t.dataset.k] = t.dataset.v;
      save(); renderList();
    }
    else if (t.id === 'reset') { state.size = 'all'; state.gen = 'all'; state.kind = 'all'; state.nonalc = false; state.q = ''; $('#q').value = ''; save(); renderList(); }
    else if (t.dataset.cut) seekCut(+t.dataset.cut, !!t.dataset.scroll);
    else if (t.dataset.timer && current && current.timer) timerAct(t.dataset.timer);
    else if (t.dataset.stopw && $('#stopw')) stopAct(t.dataset.stopw);
    else if (t.dataset.board) boardAct(t.dataset.board);
    else if (t.id === 'pen-again') { $('#pen-card').hidden = true; $('#pen-next').hidden = true; $('#rules').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    else if (t.id === 'set-run' && pageSet.length) location.href = '/game/' + pageSet[0].id + '/?c=' + pageSet.map(g => g.id).join(',') + '&i=0';
    else if (t.id === 'course') goCourse();
    else if (t.id === 'random') {
      const pool = found(); const list = pool.length ? pool : GAMES;
      location.href = '/game/' + list[Math.floor(Math.random() * list.length)].id + '/';
    }
    else if (t.dataset.seasonDeck) { pickDeck(t.dataset.seasonDeck); $('#draw').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    else if (t.dataset.deckGroup) pickGroup(t.dataset.deckGroup);
    else if (t.id === 'mine-save') saveMine();
    else if (t.id === 'draw-share') shareCard();
    else if (t.dataset.deck) pickDeck(t.dataset.deck);
    else if (t.id === 'draw-btn') renderDraw(true, true);
    else if (t.id === 'prev' || t.id === 'next') $('#rules').scrollBy({ left: (t.id === 'next' ? 1 : -1) * 222, behavior: 'smooth' });
    else if (t.id === 'copy' && current) copyText(shareText(current), t, '복사했어요. 단톡방에 붙여 넣으세요', $('#copy-fallback'), $('#copy-text'));
  });

  if (page === 'home') {
    $('#q').value = state.q;
    $('#q').addEventListener('input', e => { state.q = e.target.value; save(); renderList(); });
    renderList();
  }
  if (page === 'game') setupGame();
  if (page === 'set') setupSetPage();
  applyBig();
  if (intro && page === 'home') {
    let seen = true;
    try { seen = localStorage.getItem('sulgame-intro-seen') === '1'; } catch (e) { /* 저장소를 못 쓰면 자동으로 띄우지 않음 */ }
    let inside = false;   // 사이트 안에서 넘어왔거나 벌칙 카드처럼 바로 갈 곳이 있는 사람은 가로막지 않음
    try { inside = !!location.hash || (document.referrer && new URL(document.referrer).origin === location.origin); } catch (e) { /* 무시 */ }
    if (!seen && !inside) openIntro(true);
  }
  { const ds = $('#draw') && $('#draw').dataset.start; if (ds && DECKS[ds]) state.deck = ds; }   // 덱 페이지에서는 그 덱으로 시작
  // 왼쪽 메뉴에서 지금 보는 페이지를 표시합니다.
  document.querySelectorAll('.lnb a').forEach(a => { if (a.getAttribute('href') === location.pathname) a.setAttribute('aria-current', 'page'); });
  renderDraw(false);
  renderTray();
  paintBoard(); penFab();

  // 시작 구호 듣기: 휴대폰의 읽어 주기 음성으로 한 칸씩 읽고, 읽는 칸에 불을 켭니다.
  // 음성이 없는 브라우저에서는 박자 소리와 불빛만 보여 줍니다.
  let chantOn = false, chantTimer = 0, chantSweep = 0, chantMode = '', actx = null;
  function tickSound(strong) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), now = actx.currentTime;
      o.frequency.value = strong ? 1100 : 800; g.gain.setValueAtTime(.16, now); g.gain.exponentialRampToValueAtTime(.001, now + .07);
      o.connect(g); g.connect(actx.destination); o.start(now); o.stop(now + .08);
    } catch (e) { /* 소리를 못 내는 환경에서는 불빛만 */ }
  }
  function chantStop() {
    chantOn = false; chantMode = ''; clearTimeout(chantTimer); clearInterval(chantSweep);
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* 무시 */ }
    document.querySelectorAll('#beats span').forEach(c => c.classList.remove('on'));
    const b = $('#chant-play'); if (b) { b.textContent = '구호 듣기'; b.setAttribute('aria-pressed', 'false'); }
  }
  function chantPlay() {
    const cells = Array.from(document.querySelectorAll('#beats span')), b = $('#chant-play'), help = $('#chant-help');
    if (!cells.length) return;
    if (chantOn) { chantStop(); return; }
    chantOn = true; b.textContent = '멈추기'; b.setAttribute('aria-pressed', 'true');
    const mark = i => cells.forEach((c, k) => c.classList.toggle('on', k === i));
    const beatOnly = why => {
      chantMode = 'beat'; if (why) help.textContent = why;
      let i = 0; const step = () => { if (!chantOn) return; if (i >= cells.length) { chantStop(); return; } mark(i); tickSound(i === 0); i++; chantTimer = setTimeout(step, 620); };
      step();
    };
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance !== 'function') { beatOnly('이 브라우저는 음성을 지원하지 않아 박자만 들려 드려요.'); return; }
    let voices = []; try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
    const ko = voices.find(v => /^ko/i.test(v.lang));
    if (voices.length && !ko) { beatOnly('이 기기에는 한국어 음성이 없어 박자만 들려 드려요.'); return; }
    chantMode = 'voice'; let started = false;
    try { synth.cancel(); } catch (e) { /* 무시 */ }
    // 박자마다 끊지 않고, 사람들이 한 호흡에 외치는 덩어리째로 읽습니다. 마지막 덩어리는 조금 더 높게 외칩니다.
    let phrases = []; try { phrases = JSON.parse($('#beats').dataset.phrases || '[]'); } catch (e) { phrases = []; }
    if (!phrases.length) phrases = cells.map(c => [c.dataset.say || c.textContent, 1]);
    let base = 0;
    phrases.forEach(([text, n], pi) => {
      const first = base; base += n;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = 1.08; u.pitch = pi === phrases.length - 1 ? 1.35 : 1.2; if (ko) u.voice = ko;
      u.onstart = () => {
        if (!chantOn || chantMode !== 'voice') return;
        started = true; mark(first); clearInterval(chantSweep);
        // 말하는 길이를 어림해 그 덩어리의 칸을 차례로 밝힙니다.
        const per = Math.max(240, text.replace(/[^가-힣]/g, '').length * 190 / u.rate / n); let k = 1;
        if (n > 1) chantSweep = setInterval(() => { if (!chantOn || k >= n) { clearInterval(chantSweep); return; } mark(first + k++); }, per);
      };
      u.onend = () => { clearInterval(chantSweep); if (pi === phrases.length - 1 && chantOn && chantMode === 'voice') chantStop(); };
      synth.speak(u);
    });
    // 음성이 끝내 시작되지 않으면 박자만 들려줍니다.
    chantTimer = setTimeout(() => { if (chantOn && !started) { chantMode = 'beat'; try { synth.cancel(); } catch (e) { /* 무시 */ } beatOnly('이 브라우저에서는 음성이 나오지 않아 박자만 들려 드려요.'); } }, 1800);
  }
  try { window.speechSynthesis && window.speechSynthesis.getVoices(); } catch (e) { /* 음성 목록을 미리 불러 둡니다 */ }

  // 뽑은 카드 보내기: 단톡방에 벌칙을 그대로 붙일 수 있게 덱 이름, 카드 내용, 그 덱의 주소를 보냅니다.
  function shareCard() {
    if (!state.card) return;
    const d = DECKS[state.deck], link = SITE + (d.group === 'mine' ? 'cards/' : 'cards/' + state.deck + '/');
    const data = { title: d.name + ' · 술껨', text: '[술껨 ' + d.name + '] ' + state.card, url: link };
    track('share_card', { deck: state.deck });
    if (navigator.share) { navigator.share(data).catch(() => {}); return; }
    const no = () => toast('복사하지 못했어요. 카드를 길게 눌러 복사해 주세요.');
    try { navigator.clipboard.writeText(data.text + '\n' + link).then(() => toast('카드를 복사했어요. 단톡방에 붙여 넣어 보세요.'), no); } catch (e) { no(); }
  }

  // 공유하기: 휴대폰의 공유 창을 띄우고, 없으면 주소를 복사합니다.
  function shareGame(btn) {
    track('share', { game: current.id });
    const data = { title: current.name + ' · 술껨', text: current.name + ' - ' + current.one, url: url(current) };
    if (navigator.share) { navigator.share(data).catch(() => {}); return; }
    copyText(data.text + '\n' + data.url, btn, '주소를 복사했어요', $('#copy-fallback'), $('#copy-text'));
  }

  // 오늘의 한 판과 오늘의 질문: 한국 날짜가 바뀌면 같이 바뀝니다. 최근에 본 게임은 이 기기에만 적어 둡니다.
  let todayShift = 0;
  const dayNo = Math.floor((Date.now() + 9 * 3600000) / 86400000);
  const mixNo = n => (Math.imul(n, 2654435761) >>> 0);
  function paintToday() {
    const box = $('#today'); if (!box) return;
    const pool = GAMES.filter(g => g.level <= 2), g = pool[mixNo(dayNo) % pool.length], qs = window.SULGAME_TODAY || [];
    $('#today-game').href = '/game/' + g.id + '/'; $('#today-name').textContent = g.name; $('#today-mark').setAttribute('href', ICON + '#i-' + g.id); $('#today-kind').textContent = KIND_SHORT[g.kind]; $('#today-game').className = 'today-card pick k-' + g.kind; $('#today-one').textContent = g.one + ' · ' + people(g) + ' · ' + g.time;
    if (qs.length) $('#today-q').textContent = qs[(mixNo(dayNo + 17) + todayShift) % qs.length];
    box.hidden = false;
    let recent = []; try { recent = JSON.parse(localStorage.getItem('sulgame-recent') || '[]'); } catch (e) { recent = []; }
    const seen = (Array.isArray(recent) ? recent : []).map(id => GAMES.find(x => x.id === id)).filter(Boolean);
    if (seen.length) { $('#recent-list').innerHTML = seen.map(x => '<a href="/game/' + x.id + '/">' + esc(x.name) + '</a>').join(''); $('#recent').hidden = false; }
  }
  // 지금 시기에 맞는 게임 모음: 날짜(월-일)로 고릅니다
  function paintSeason() {
    const box = $('#season'), list = window.SULGAME.SEASONS || []; if (!box || !list.length) return;
    const d = new Date(), md = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const s = list.find(x => x.from <= md && md <= x.to); if (!s) return;
    const gs = s.ids.map(id => GAMES.find(g => g.id === id)).filter(Boolean);
    $('#season-name').textContent = s.name + '에 하기 좋은 게임'; $('#season-lead').textContent = s.lead;
    if (s.more) { const m = document.createElement('a'); m.href = s.more.href; m.textContent = s.more.label; m.className = 'season-more'; $('#season-lead').append(' ', m); }
    // 이 시기에 맞는 미션 덱이 있으면 바로 뽑으러 갈 수 있게 합니다.
    const dk = groupKeys('day').find(k => inSeason(DECKS[k])), sb = $('#season-deck');
    if (dk && sb && $('#draw')) { sb.dataset.seasonDeck = dk; sb.textContent = DECKS[dk].name + ' 카드 ' + DECKS[dk].items.length + '장 뽑기'; sb.hidden = false; }
    $('#season-play').href = '/play/?g=' + gs.slice(0, 5).map(g => g.id).join(',');
    $('#season-tiles').innerHTML = gs.map((g, n) => '<a class="tile c' + (n % 7 + 1) + '" href="/game/' + g.id + '/"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="' + ICON + '#i-' + g.id + '"/></svg><b>' + g.name + '</b><span>' + people(g) + ' · ' + g.time + '</span></a>').join('');
    box.hidden = false;
  }
  // 영상 받아 두기: 인터넷이 약한 술집에서도 나오게 기기에 저장합니다. 설치 여부와 상관없이 됩니다.
  const VCACHE = 'sulvideo-v1', vpath = g => g.video.split('?')[0], canKeep = 'caches' in window && 'serviceWorker' in navigator;
  async function paintKeep() {
    if (!canKeep) return;
    try {
      const c = await caches.open(VCACHE);
      for (const b of document.querySelectorAll('[data-vkeep]')) { const g = GAMES.find(x => x.id === b.dataset.vkeep); const on = !!(await c.match(vpath(g))); b.hidden = false; b.setAttribute('aria-pressed', on); b.textContent = on ? '받아 둔 영상 지우기' : '인터넷 없이도 보게 저장'; }
      const all = $('#set-vkeep');
      if (all && pageSet.length) { let n = 0; for (const g of pageSet) if (g.video && await c.match(vpath(g))) n++; all.hidden = false; all.textContent = n === pageSet.length ? '영상 ' + n + '편 받아 뒀어요' : '영상 미리 받아 두기 (' + n + '/' + pageSet.length + ')'; }
    } catch (e) { /* 저장소를 못 쓰는 환경 */ }
  }
  async function keepVideo(g, toggle) {
    const c = await caches.open(VCACHE), has = await c.match(vpath(g));
    if (has && toggle) { await c.delete(vpath(g)); return false; }
    if (!has) await c.add(vpath(g));
    return true;
  }
  if (page === 'home') {
    paintToday(); paintSeason();
    const fb = $('#fbox');
    if (fb && (window.matchMedia('(min-width:720px)').matches || state.size !== 'all' || state.gen !== 'all' || state.kind !== 'all' || state.nonalc)) fb.open = true;
  }
  if (page === 'game' && current) {
    try {
      let recent = JSON.parse(localStorage.getItem('sulgame-recent') || '[]'); if (!Array.isArray(recent)) recent = [];
      recent = [current.id].concat(recent.filter(id => id !== current.id)).slice(0, 6);
      localStorage.setItem('sulgame-recent', JSON.stringify(recent));
    } catch (e) { /* 무시 */ }
  }

  // 아래 메뉴와 첫 화면 바로가기 타일
  function toast(msg) {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('on'), 2600);
  }
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-sitgo]');
    if (go && page === 'home') {       // 자리 타일: 그 자리의 게임 목록으로 내려갑니다
      e.preventDefault(); state.sit = go.dataset.sitgo; state.q = ''; $('#q').value = ''; save(); renderList(); renderDraw(false);
      $('#games').scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
    }
    const tab = e.target.closest('.tabbar [data-tab]'); if (!tab) return;
    const key = tab.dataset.tab;
    if (key === 'set') { location.href = '/set/'; return; }
    const here = key === 'draw' ? $('#draw') : key === 'games' && page === 'home' ? $('#games') : key === 'home' && page === 'home' ? document.body : null;
    if (here) { e.preventDefault(); here.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.setname) { const x = state.sets[+t.dataset.setname]; if (x) { x.n = t.value.trim().slice(0, 20) || x.n; save(); toast('이름을 바꿨어요.'); } } });
  paintFav(); paintKeep();
  // 화면을 누르면(컴퓨터에서는 클릭하면) 그 자리에 작은 소주잔이 톡 튀어나옵니다. 설정에서 끌 수 있어요.
  (function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const PIC = '<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M5 4 H27 L24 32 H8 Z" fill="#FFFDF8" stroke="#1C1B19" stroke-width="2.4" stroke-linejoin="round"/><path d="M7.4 16 H24.6 L23.2 30 H8.8 Z" fill="#F2B826"/></svg>';
    let last = 0;
    document.addEventListener('pointerdown', ev => {
      if (!ev.isPrimary || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      try { if (localStorage.getItem('sulgame-tap') === '0') return; } catch (e) { /* 저장소를 못 쓰면 그냥 보여 줍니다 */ }
      if (ev.target.closest && ev.target.closest('input,textarea,select,.finger')) return;
      const now = Date.now(); if (now - last < 140) return; last = now;
      const el = document.createElement('i'); el.className = 'tap-pop'; el.setAttribute('aria-hidden', 'true');
      el.style.left = ev.clientX + 'px'; el.style.top = ev.clientY + 'px'; el.style.setProperty('--tr', Math.round(Math.random() * 36 - 18) + 'deg'); el.innerHTML = PIC;
      document.body.appendChild(el); setTimeout(() => el.remove(), 720);
    }, { passive: true });
  })();

  // 넓은 화면: 한 줄 타일을 화살표로 넘깁니다. 넘칠 때만 화살표가 보입니다.
  document.querySelectorAll('.rows .row').forEach(row => {
    const t = row.querySelector('.tiles'); if (!t) return;
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mk = (dir, label) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'row-nav ' + (dir < 0 ? 'prev' : 'next'); b.setAttribute('aria-label', label); b.textContent = dir < 0 ? '←' : '→'; b.hidden = true;
      b.addEventListener('click', () => t.scrollBy({ left: dir * t.clientWidth, behavior: calm ? 'auto' : 'smooth' })); row.appendChild(b); return b;
    };
    const name = (row.querySelector('h2') || {}).textContent || '목록', prev = mk(-1, name + ' 이전 보기'), next = mk(1, name + ' 더 보기');
    const paint = () => { const max = t.scrollWidth - t.clientWidth; prev.hidden = t.scrollLeft < 8; next.hidden = max < 8 || t.scrollLeft > max - 8; };
    t.addEventListener('scroll', paint, { passive: true }); window.addEventListener('resize', paint);
    if (window.ResizeObserver) new ResizeObserver(paint).observe(t);
    if (window.MutationObserver) new MutationObserver(paint).observe(t, { childList: true });
    paint();
  });

  // 게임 도장: 해 본 게임을 이 휴대폰에만 적어 둡니다
  const stamps = () => { try { const m = JSON.parse(localStorage.getItem('sulgame-stamps') || '{}'); return m && typeof m === 'object' ? m : {}; } catch (e) { return {}; } };
  function stamp(id, on) {
    const m = stamps(); if (on === undefined) on = !m[id];
    if (on) m[id] = m[id] || Date.now(); else delete m[id];
    try { localStorage.setItem('sulgame-stamps', JSON.stringify(m)); } catch (e) { /* 저장하지 못해도 화면은 그대로 */ }
    paintStamps(); return on;
  }
  function paintStamps() {
    const m = stamps(), n = GAMES.filter(g => m[g.id]).length;
    document.querySelectorAll('[data-stamp]').forEach(b => { const on = !!m[b.dataset.stamp]; b.setAttribute('aria-pressed', on); b.textContent = on ? '도장 찍었어요' : '해 봤어요, 도장 찍기'; });
    document.querySelectorAll('[data-stamp-id]').forEach(a => { const on = !!m[a.dataset.stampId]; a.classList.toggle('on', on); a.setAttribute('aria-label', a.textContent.trim() + (on ? ', 해 봤어요' : ', 아직 안 해 봤어요')); });
    document.querySelectorAll('[data-stamp-count]').forEach(el => { el.textContent = n; });
    document.querySelectorAll('[data-stamp-kind]').forEach(el => { const all = GAMES.filter(g => g.kind === el.dataset.stampKind), k = all.filter(g => m[g.id]).length; el.querySelector('span').textContent = k + ' / ' + all.length; el.classList.toggle('full', k === all.length); });
    const tile = document.querySelector('a.tile[href="/stamps/"] span'); if (tile && n) tile.textContent = GAMES.length + '개 중 ' + n + '개';
    const word = $('#stamp-word'); if (word) word.textContent = n === 0 ? '첫 도장을 찍어 볼까요?' : n === GAMES.length ? '전부 모았어요. 술자리 고수!' : n >= 30 ? '고수가 다 됐어요.' : n >= 10 ? '절반이 보여요.' : '좋은 출발이에요.';
    const link = document.querySelector('.stamp-link span'); if (link) link.hidden = !n;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-stamp]');
    if (b) { const on = stamp(b.dataset.stamp); toast(on ? '도장을 찍었어요.' : '도장을 지웠어요.'); if (on) track('stamp_add', { game: b.dataset.stamp }); return; }
    if (ev.target.closest('#stamp-reset')) { if (!Object.keys(stamps()).length) { toast('지울 도장이 없어요.'); return; } if (window.confirm('찍어 둔 도장을 모두 지울까요? 되돌릴 수 없어요.')) { try { localStorage.removeItem('sulgame-stamps'); } catch (e) { /* 무시 */ } paintStamps(); toast('도장을 모두 지웠어요.'); } }
  });
  paintStamps();

  window.SUL = { toggleBig: () => { state.big = !state.big; save(); applyBig(); }, inSeason: inSeason, groupKeys: groupKeys, stamp: stamp, stamps: stamps, toggleSet: toggleSet, toggleFav: toggleFav, hasSet: id => state.set.includes(id), hasFav: id => state.fav.includes(id), toast: toast, people: people, track: track,
    copy: (text, btn, ok) => { const no = () => toast('복사하지 못했어요. 브라우저의 공유 메뉴를 써 주세요.'); try { navigator.clipboard.writeText(text).then(() => { btn.textContent = ok; }, no); } catch (e) { no(); } } };

  // 술자리 도구: 한 명 뽑기, 순서 정하기, 팀 나누기. 이름은 이 기기에만 적어 둡니다.
  if (page === 'tools') {
    const area = $('#tl-names'); let tn = 4, teams = 2, spin = 0;
    try {
      const saved = localStorage.getItem('sulgame-names');
      const fromBoard = (JSON.parse(localStorage.getItem('sulgame-board') || '{}').names || []).filter(Boolean);
      area.value = saved !== null ? saved : fromBoard.join(', ');
      tn = Math.min(20, Math.max(2, +localStorage.getItem('sulgame-tools-n') || 4));
    } catch (e) { /* 무시 */ }
    const names = () => area.value.split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, 30);
    const crowd = () => { const a = names(); return a.length >= 2 ? a : Array.from({ length: tn }, (_, i) => (i + 1) + '번'); };
    const keep = () => { try { localStorage.setItem('sulgame-names', area.value); localStorage.setItem('sulgame-tools-n', tn); } catch (e) { /* 무시 */ } };
    const paintCount = () => { const typed = names().length >= 2; $('#tl-n').textContent = crowd().length + '명'; document.querySelectorAll('#tl-count .tbtn').forEach(b => { b.disabled = typed; }); };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const act = a => {
      const people = crowd();
      if (a === 'plus' || a === 'minus') { tn = Math.min(20, Math.max(2, tn + (a === 'plus' ? 1 : -1))); keep(); paintCount(); return; }
      if (a === 'pick') {
        const out = $('#tl-pick-out'), who = people[rand(people.length)]; clearInterval(spin); out.classList.remove('done');
        if (still) { out.textContent = who; out.classList.add('done'); return; }
        let k = 0; spin = setInterval(() => { out.textContent = people[k++ % people.length]; if (k > 14) { clearInterval(spin); out.textContent = who; out.classList.add('done'); } }, 80);
        return;
      }
      if (a === 'order') { $('#tl-order-out').innerHTML = mixed(people).map(x => '<li>' + esc(x) + '</li>').join(''); return; }
      if (/^t[234]$/.test(a)) { teams = +a.slice(1); document.querySelectorAll('#tl-teams .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.tl === a)); return; }
      if (a === 'team') {
        const m = mixed(people), n = Math.min(teams, m.length), groups = Array.from({ length: n }, () => []);
        m.forEach((x, i) => groups[i % n].push(x));
        $('#tl-team-out').innerHTML = groups.map((g, i) => '<div class="tl-team"><b>' + (i + 1) + '팀</b><span>' + g.map(esc).join(', ') + '</span></div>').join('');
      }
    };
    document.addEventListener('click', e => { const t = e.target.closest('[data-tl]'); if (t) act(t.dataset.tl); });
    area.addEventListener('input', () => { keep(); paintCount(); });
    paintCount();
  }

  // 새 버전 확인: 기기에 남은 옛 화면을 보고 있으면 새 내용으로 바꿉니다.
  // 아직 아무것도 누르지 않았으면 바로 새로 받고, 쓰는 중이면 알림 줄만 보여 줍니다.
  const BUILD = document.documentElement.dataset.build || '';
  let touched = false, lastCheck = 0;
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { touched = true; }, { capture: true, passive: true }));
  function freshBar(v) {
    if ($('#fresh')) return;
    const bar = document.createElement('div'); bar.id = 'fresh'; bar.className = 'fresh'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<span>새 내용이 올라왔어요.</span><button type="button">새로 고침</button>';
    bar.querySelector('button').addEventListener('click', () => { try { sessionStorage.setItem('sulgame-build-tried', v); } catch (e) { /* 무시 */ } location.reload(); });
    document.body.appendChild(bar);
  }
  function checkBuild() {
    if (!BUILD || navigator.onLine === false || Date.now() - lastCheck < 60000) return;
    lastCheck = Date.now();
    fetch('/build.txt?t=' + lastCheck, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(v => {
      v = v.trim(); if (!/^[0-9a-f]{10}$/.test(v) || v === BUILD) return;
      let tried = null, canStore = true;
      try { tried = sessionStorage.getItem('sulgame-build-tried'); } catch (e) { canStore = false; }
      if (tried === v) return;                       // 이미 한 번 새로 받았는데도 같으면 되풀이하지 않습니다.
      if (touched || !canStore) { freshBar(v); return; }
      try { sessionStorage.setItem('sulgame-build-tried', v); } catch (e) { freshBar(v); return; }
      location.reload();
    }).catch(() => {});
  }
  checkBuild();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkBuild(); });
  window.addEventListener('pageshow', e => { if (e.persisted) checkBuild(); });

  // 앱처럼 설치하기: 서비스 워커를 등록하고, 설치할 수 있는 브라우저에서는 설치 버튼을 보여 줍니다.
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
  // 앱 설치 버튼: 설치 창을 띄울 수 있는 브라우저에서는 한 번 눌러 바로 설치합니다.
  // 앱 안의 브라우저(네이버, 카카오톡 등)에서는 크롬으로 넘겨 주고, 아이폰처럼 설치 창이 없는 곳에서는 방법을 보여 줍니다.
  const UA = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(UA), isAndroid = /Android/.test(UA);
  const inApp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(UA);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const installBox = $('#install'), installTop = $('#install-open'), guide = $('#install-dialog');
  let deferred = null;
  function installHelp() {
    const help = $('#install-help'); if (!help) return;
    help.textContent = deferred ? '버튼을 한 번 누르면 바로 설치돼요.'
      : isAndroid && inApp ? '버튼을 누르면 크롬으로 넘어가요. 거기서 한 번 더 누르면 설치돼요.'
      : isIOS ? '아이폰은 애플 정책상 두 단계가 필요해요. 버튼을 누르면 방법을 보여 드려요.'
      : isAndroid ? '버튼을 누르면 설치 방법을 보여 드려요.'
      : '컴퓨터에서는 주소창 오른쪽의 설치 아이콘으로 설치해요. 버튼을 누르면 방법을 보여 드려요.';
  }
  function installFlow() {
    if (deferred) { const d = deferred; deferred = null; d.prompt(); d.userChoice.then(installHelp, installHelp); return; }
    if (isAndroid && inApp) {
      location.href = 'intent://' + location.host + '/?install=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(location.origin + '/') + ';end';
      return;
    }
    const steps = isIOS
      ? (inApp ? ['화면 아래나 위의 메뉴(점 세 개 또는 공유 모양)에서 "Safari로 열기"를 눌러요.'] : []).concat(['사파리 아래쪽 가운데의 공유 버튼(네모에서 화살표가 올라가는 모양)을 눌러요.', '목록을 내려 "홈 화면에 추가"를 눌러요.', '오른쪽 위 "추가"를 누르면 홈 화면에 술껨 아이콘이 생겨요.'])
      : isAndroid ? ['브라우저의 메뉴(점 세 개 또는 줄 세 개)를 눌러요.', '"홈 화면에 추가" 또는 "앱 설치"를 눌러요.', '"설치"를 누르면 홈 화면에 술껨 아이콘이 생겨요.']
      : ['주소창 오른쪽 끝의 설치 아이콘(모니터에 화살표 모양)을 눌러요.', '아이콘이 없으면 브라우저 메뉴에서 "술껨 설치"나 "앱으로 설치"를 찾아요.', '휴대폰에서는 sulgame.com을 열고 "앱 설치"를 누르면 돼요.'];
    $('#install-steps').innerHTML = steps.map(x => '<li>' + x + '</li>').join('');
    try { guide.showModal(); } catch (e) { guide.setAttribute('open', ''); }
  }
  if (standalone) { if (installBox) installBox.hidden = true; }
  else {
    if (installTop) installTop.hidden = false;
    installHelp();
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; installHelp(); });
    window.addEventListener('appinstalled', () => { if (installBox) installBox.hidden = true; if (installTop) installTop.hidden = true; });
    document.addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.install) installFlow();
      else if (t.id === 'install-close') guide.close();
    });
    // 앱 안의 브라우저에서 크롬으로 넘어온 경우: 설치 칸으로 내려가 버튼을 눈에 띄게 합니다.
    if (installBox && new URLSearchParams(location.search).get('install') === '1') {
      installBox.classList.add('ready');
      setTimeout(() => installBox.scrollIntoView({ block: 'center' }), 300);
    }
  }
})();
