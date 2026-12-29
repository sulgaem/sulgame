/* 술껨 진행 모드: 코스를 짜고, 큰 글씨로 규칙 → 걸린 사람 → 벌칙 → 다음 게임을 한 화면에서 진행합니다.
   진행 상황은 이 탭에만 적어 두고(sessionStorage), 진행하는 동안에는 화면이 꺼지지 않게 합니다. */
(function () {
  'use strict';
  const root = document.getElementById('party'), D = window.SULGAME, SUL = window.SUL;
  if (!root || !D || !SUL) return;
  const GAMES = D.GAMES, SITS = D.SITS, DECKS = D.DECKS, box = root.querySelector('.wrap');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const game = id => GAMES.find(g => g.id === id), rand = n => Math.floor(Math.random() * n);
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  const S = { step: 'setup', sit: 'friends', n: 4, deck: 'soft', count: 3, ids: [], i: 0, namesText: '', hits: {}, who: '', card: '', nth: 0, video: false, queue: {} };
  const q = new URLSearchParams(location.search);
  const fromLink = [...new Set((q.get('g') || '').split(',').filter(id => game(id)))].slice(0, 12);
  S.namesText = get('sulgame-names', ''); const lastSit = get('sulgame-sit', ''); if (SITS.some(x => x.id === lastSit)) S.sit = lastSit;
  S.n = Math.min(20, Math.max(2, +get('sulgame-tools-n', 4) || 4));
  try {   // 새로 고쳐도 하던 판을 이어 갑니다
    const old = JSON.parse(sessionStorage.getItem('sulgame-party') || 'null');
    if (old && Array.isArray(old.ids) && old.ids.every(game) && (!fromLink.length || old.ids.join() === fromLink.join())) Object.assign(S, old);
    else if (fromLink.length) { S.ids = fromLink; S.step = 'course'; }
  } catch (e) { if (fromLink.length) { S.ids = fromLink; S.step = 'course'; } }
  const names = () => { const a = S.namesText.split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, 20); return a.length >= 2 ? a : Array.from({ length: S.n }, (_, i) => (i + 1) + '번'); };
  const keep = () => { try { sessionStorage.setItem('sulgame-party', JSON.stringify(S)); localStorage.setItem('sulgame-names', S.namesText); localStorage.setItem('sulgame-tools-n', S.n); } catch (e) { /* 무시 */ } };

  // 화면 꺼짐 막기: 지원하는 브라우저에서만, 진행하는 동안만
  let lock = null;
  async function hold(on) {
    try {
      if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
      else if (!on && lock) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !['setup', 'course', 'end'].includes(S.step)) hold(true); });

  // 코스 짜기: 쉬운 몸풀기로 시작해서 종류가 겹치지 않게 고르고, 짧은 게임으로 끝냅니다
  const mins = g => parseInt(g.time, 10) || 0;
  function pool() {
    const n = names().length, fit = g => g.min <= n && (g.max >= 99 || g.max >= n);
    let p = GAMES.filter(g => g.sit.includes(S.sit) && fit(g)); if (p.length < S.count) p = GAMES.filter(fit); if (p.length < S.count) p = GAMES.slice(); return p;
  }
  function plan() {
    const p = pool(), out = [];
    const pick = tests => { for (const t of tests) { const c = p.filter(g => !out.includes(g) && t(g)); if (c.length) { out.push(c[rand(c.length)]); return; } } };
    pick([g => g.level === 1 && mins(g) <= 5, g => g.level === 1, () => true]);
    while (out.length < S.count - 1) pick([g => !out.some(o => o.kind === g.kind) && g.level <= 2, g => !out.some(o => o.kind === g.kind), () => true]);
    pick([g => mins(g) <= 5 && g.level <= 2 && !out.some(o => o.kind === g.kind), g => mins(g) <= 10, () => true]);
    S.ids = out.map(g => g.id);
  }
  function draw() {
    let d = S.queue[S.deck]; if (!d || !d.length) d = S.queue[S.deck] = mix(DECKS[S.deck].items.map((_, i) => i));
    S.card = DECKS[S.deck].items[d.pop()];
  }
  const chips = (key, list, cur) => list.map(([v, label]) => '<button class="chip" type="button" data-set="' + key + '" data-v="' + v + '" aria-pressed="' + (String(cur) === String(v)) + '">' + esc(label) + '</button>').join('');
  const top = g => '<div class="p-top"><b>' + (S.i + 1) + ' / ' + S.ids.length + '</b><span>' + esc(g.name) + '</span><button type="button" data-a="quit">그만하기</button></div>';
  function view() {
    const g = game(S.ids[S.i]);
    if (S.step === 'setup') return '<h1>술자리 진행 모드</h1><p class="lead">자리와 인원만 고르면 게임 코스를 짜 드려요. 규칙, 걸린 사람, 벌칙까지 이 화면에서 진행해요.</p>'
      + '<div class="note"><h2>누구와 하나요?</h2><div class="modes">' + chips('sit', SITS.map(x => [x.id, x.name]), S.sit) + '</div></div>'
      + '<div class="note"><h2>함께하는 사람</h2><p class="beat-help">이름을 쉼표로 나눠 적어요. 비워 두면 1번, 2번으로 불러요.</p><textarea id="p-names" rows="2" placeholder="민지, 준호, 서연, 도윤" aria-label="함께하는 사람 이름">' + esc(S.namesText) + '</textarea>'
      + '<div class="tool-nav"><button class="tbtn" type="button" data-a="minus" aria-label="한 명 줄이기">−</button><b class="tool-n" id="p-n">' + names().length + '명</b><button class="tbtn" type="button" data-a="plus" aria-label="한 명 늘리기">+</button></div></div>'
      + '<div class="note"><h2>벌칙은 어떤 맛으로?</h2><div class="modes">' + chips('deck', Object.keys(DECKS).map(k => [k, DECKS[k].name]), S.deck) + '</div><p class="beat-help">' + esc(DECKS[S.deck].desc) + '</p></div>'
      + '<div class="note"><h2>몇 게임 할까요?</h2><div class="modes">' + chips('count', [[3, '세 게임'], [5, '다섯 게임']], S.count) + '</div></div>'
      + '<button class="btn p-wide" type="button" data-a="plan">코스 짜기</button>';
    if (S.step === 'course') return '<h1>오늘의 코스 ' + S.ids.length + '게임</h1><p class="lead">순서대로 진행해요. 마음에 안 드는 게임은 바꿀 수 있어요.</p>'
      + '<ol class="p-course">' + S.ids.map((id, i) => { const x = game(id); return '<li><div><b>' + esc(x.name) + '</b><span>' + esc(x.one) + ' · ' + SUL.people(x) + ' · ' + esc(x.time) + '</span></div><button class="tray-clear" type="button" data-swap="' + i + '">바꾸기</button></li>'; }).join('') + '</ol>'
      + '<button class="btn p-wide" type="button" data-a="begin">시작하기</button><div class="actions"><button class="btn line" type="button" data-a="setup">조건 바꾸기</button><button class="btn line" type="button" data-a="share">코스 링크 복사</button></div>';
    if (S.step === 'rules') return top(g) + '<h1 class="p-name">' + esc(g.name) + '</h1><p class="lead">' + esc(g.one) + '</p><ol class="p-rules">' + g.cards.map(c => '<li>' + esc(c) + '</li>').join('') + '</ol>'
      + (S.video && g.video ? '<video class="p-video" src="' + g.video + '" controls playsinline autoplay></video>' : '')
      + '<button class="btn p-wide" type="button" data-a="start">시작! 걸리면 누르기</button><div class="actions">' + (g.video ? '<button class="btn line" type="button" data-a="video">' + (S.video ? '영상 닫기' : '20초 영상 보기') + '</button>' : '') + '<a class="btn line" href="/game/' + g.id + '/">예시와 판정 보기</a><button class="btn line" type="button" data-a="next">이 게임 건너뛰기</button></div>';
    if (S.step === 'playing') return top(g) + '<h1 class="p-name">' + esc(g.name) + '</h1><p class="lead">게임 중이에요. 누가 걸리면 아래를 눌러요.</p>'
      + '<button class="p-hit" type="button" data-a="hit">걸렸다!</button><div class="actions"><button class="btn line" type="button" data-a="rules">규칙 다시 보기</button><button class="btn line" type="button" data-a="next">' + (S.i < S.ids.length - 1 ? '다음 게임으로' : '코스 끝내기') + '</button></div>';
    if (S.step === 'who') return top(g) + '<h1 class="p-name">누가 걸렸나요?</h1><div class="p-who">' + names().map(n => '<button type="button" data-who="' + esc(n) + '">' + esc(n) + (S.hits[n] ? '<i>' + S.hits[n] + '번</i>' : '') + '</button>').join('') + '</div>'
      + '<div class="actions"><button class="btn line" type="button" data-a="start">아무도 안 걸렸어요</button></div>';
    if (S.step === 'penalty') return top(g) + '<p class="p-sub">' + esc(S.who) + ' · ' + S.nth + '번째 걸림</p><div class="p-card"><span>' + esc(DECKS[S.deck].name) + '</span><b>' + esc(S.card) + '</b></div>'
      + '<button class="btn p-wide" type="button" data-a="start">한 판 더</button><div class="actions"><button class="btn line" type="button" data-a="redraw">다른 벌칙 뽑기</button><button class="btn line" type="button" data-a="next">' + (S.i < S.ids.length - 1 ? '다음 게임으로' : '코스 끝내기') + '</button></div>';
    const rank = Object.keys(S.hits).sort((a, b) => S.hits[b] - S.hits[a]);
    return '<h1>오늘의 결과</h1><p class="lead">' + (rank.length ? '가장 많이 걸린 사람은 ' + esc(rank[0]) + ', ' + S.hits[rank[0]] + '번이에요.' : '아무도 안 걸리고 끝났어요.') + '</p>'
      + (rank.length ? '<ol class="p-rank">' + rank.map(n => '<li><b>' + esc(n) + '</b><span>' + S.hits[n] + '번</span></li>').join('') + '</ol>' : '')
      + '<button class="btn p-wide" type="button" data-a="again">같은 코스로 한 바퀴 더</button><div class="actions"><button class="btn line" type="button" data-a="fresh">새 코스 짜기</button>' + (rank.length ? '<button class="btn line" type="button" data-a="result">결과 복사</button>' : '') + '<a class="btn line" href="/">첫 화면으로</a></div>';
  }
  function render(scroll) {
    const live = !['setup', 'course', 'end'].includes(S.step);
    document.body.classList.toggle('party-on', live); root.dataset.step = S.step; box.innerHTML = view(); keep(); hold(live);
    if (scroll !== false) window.scrollTo(0, 0);
  }
  const go = step => { S.step = step; render(); };
  function next() { S.video = false; if (S.i < S.ids.length - 1) { S.i++; go('rules'); } else { SUL.track('party_end', { games: S.ids.length, hits: Object.values(S.hits).reduce((x, y) => x + y, 0) }); go('end'); } }
  root.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.set) { const k = t.dataset.set; S[k] = k === 'count' ? +t.dataset.v : t.dataset.v; if (k === 'sit') { try { localStorage.setItem('sulgame-sit', S.sit); } catch (err) { /* 무시 */ } } render(false); return; }
    if (t.dataset.swap) { const i = +t.dataset.swap, c = pool().filter(g => !S.ids.includes(g.id)); if (c.length) { S.ids[i] = c[rand(c.length)].id; render(false); } else SUL.toast('바꿀 수 있는 다른 게임이 없어요.'); return; }
    if (t.dataset.who) { S.who = t.dataset.who; S.hits[S.who] = (S.hits[S.who] || 0) + 1; S.nth = S.hits[S.who]; draw(); go('penalty'); return; }
    const a = t.dataset.a; if (!a) return;
    if (a === 'plus' || a === 'minus') { S.n = Math.min(20, Math.max(2, S.n + (a === 'plus' ? 1 : -1))); render(false); }
    else if (a === 'plan') { plan(); S.i = 0; go('course'); }
    else if (a === 'setup' || a === 'fresh') { if (a === 'fresh') { S.hits = {}; S.ids = []; } S.i = 0; history.replaceState(null, '', '/play/'); go('setup'); }
    else if (a === 'begin' || a === 'again') { S.i = 0; S.video = false; SUL.track('party_start', { games: S.ids.length, people: names().length, deck: S.deck }); go('rules'); }
    else if (a === 'start') go('playing');
    else if (a === 'rules') go('rules');
    else if (a === 'video') { S.video = !S.video; render(false); }
    else if (a === 'hit') go('who');
    else if (a === 'redraw') { draw(); render(false); }
    else if (a === 'next') next();
    else if (a === 'quit') go(Object.keys(S.hits).length ? 'end' : 'course');
    else if (a === 'share') SUL.copy('[술껨] 오늘의 코스: ' + S.ids.map(id => game(id).name).join(', ') + '\nhttps://sulgame.com/play/?g=' + S.ids.join(','), t, '복사했어요');
    else if (a === 'result') SUL.copy('[술껨] 오늘의 결과\n' + Object.keys(S.hits).sort((x, y) => S.hits[y] - S.hits[x]).map((n, i) => (i + 1) + '. ' + n + ' ' + S.hits[n] + '번').join('\n') + '\nhttps://sulgame.com/play/', t, '복사했어요');
  });
  root.addEventListener('input', e => { if (e.target.id === 'p-names') { S.namesText = e.target.value; keep(); const n = document.getElementById('p-n'); if (n) n.textContent = names().length + '명'; } });
  render(false);
})();
