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
  const S = { step: 'setup', sit: 'friends', n: 4, deck: 'soft', count: 3, ids: [], i: 0, namesText: '', hits: {}, who: '', card: '', nth: 0, video: false, queue: {}, mode: 'solo', goal: 3, teams: [[], []], score: [0, 0], wins: [0, 0], teamPen: false, won: 0, first: '', done: [] };
  const TEAM = ['빨강 팀', '초록 팀'];
  const q = new URLSearchParams(location.search);
  const fromLink = [...new Set((q.get('g') || '').split(',').filter(id => game(id)))].slice(0, 12);
  S.namesText = get('sulgame-names', ''); const lastSit = get('sulgame-sit', ''); if (SITS.some(x => x.id === lastSit)) S.sit = lastSit;
  S.n = Math.min(20, Math.max(2, +get('sulgame-tools-n', 4) || 4));
  try {   // 새로 고쳐도 하던 판을 이어 갑니다
    const old = JSON.parse(sessionStorage.getItem('sulgame-party') || 'null');
    if (old && Array.isArray(old.ids) && old.ids.every(game) && (!fromLink.length || old.ids.join() === fromLink.join())) Object.assign(S, old);
    else if (fromLink.length) { S.ids = fromLink; S.step = 'course'; }
    else if (q.get('lucky')) S.step = 'luckygo';
  } catch (e) { if (fromLink.length) { S.ids = fromLink; S.step = 'course'; } }
  const names = () => { const a = S.namesText.split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, 20); return a.length >= 2 ? a : Array.from({ length: S.n }, (_, i) => (i + 1) + '번'); };
  const keep = () => { try { sessionStorage.setItem('sulgame-party', JSON.stringify(S)); localStorage.setItem('sulgame-names', S.namesText); localStorage.setItem('sulgame-tools-n', S.n); } catch (e) { /* 무시 */ } };

  // 화면 꺼짐 막기: 지원하는 브라우저에서만, 진행하는 동안만
  let lock = null;
  async function hold(on) {
    try {
      if (on && !lock && navigator.wakeLock && get('sulgame-awake', '1') !== '0') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
      else if (!on && lock) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !['setup', 'course', 'end', 'lucky'].includes(S.step)) hold(true); });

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
  function makeTeams() { const m = mix(names()); S.teams = [m.filter((_, i) => i % 2 === 0), m.filter((_, i) => i % 2 === 1)]; }
  function lucky() {
    const p = pool(), g = p[rand(p.length)], n = names();
    const decks = suited();
    S.ids = [g.id]; S.i = 0; S.deck = decks[rand(decks.length)]; S.first = n[rand(n.length)]; S.mode = 'solo'; S.hits = {}; S.wins = [0, 0]; S.done = [];
  }
  // 고른 자리에 어울리는 덱: 맛 덱, 그 자리의 미션 덱, 지금 제철인 특별한 날 덱
  function suited() {
    const fits = k => !DECKS[k].sits || DECKS[k].sits.indexOf(S.sit) >= 0;
    const base = S.sit === 'family' || S.sit === 'kids' ? ['soft', 'comic'] : S.sit === 'couple' || S.sit === 'couples' ? ['soft', 'comic', 'flirt'] : ['soft', 'drink', 'comic'];
    return base.concat(SUL.groupKeys('sit').filter(k => DECKS[k].sits.indexOf(S.sit) >= 0), SUL.groupKeys('day').filter(k => SUL.inSeason(DECKS[k]) && fits(k)));
  }
  // 설정 화면에 보일 덱: 맛 네 가지와 어울리는 덱을 먼저, 나머지는 "더 보기"로
  function deckChips() {
    const label = k => [k, (DECKS[k].short || DECKS[k].name) + (SUL.inSeason(DECKS[k]) ? ' · 지금' : '')];
    // 아이와 함께 하는 자리에서는 술이 걸린 기본맛과 설렘맛 덱을 보여 주지 않습니다.
    const kid = S.sit === 'kids'; if (kid && (S.deck === 'drink' || S.deck === 'flirt')) S.deck = 'soft';
    const first = SUL.groupKeys('taste').filter(k => !kid || (k !== 'drink' && k !== 'flirt')).concat(suited().filter(k => DECKS[k].group !== 'taste'), DECKS.mine && DECKS.mine.items.length ? ['mine'] : []);
    if (first.indexOf(S.deck) < 0) first.push(S.deck);
    const rest = Object.keys(DECKS).filter(k => first.indexOf(k) < 0 && DECKS[k].items.length && !(kid && (k === 'drink' || k === 'flirt')));
    return chips('deck', first.map(label), S.deck) + (S.more ? chips('deck', rest.map(label), S.deck) : rest.length ? '<button class="chip deck-more" type="button" data-a="more-decks">다른 미션 ' + rest.length + '개</button>' : '');
  }
  function draw() {
    if (!DECKS[S.deck] || !DECKS[S.deck].items.length) S.deck = 'soft';   // 내 카드를 지운 뒤에도 멈추지 않게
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
      + '<div class="note"><h2>벌칙 카드는 어떤 걸로?</h2><div class="modes">' + deckChips() + '</div><p class="beat-help"><b>' + esc(DECKS[S.deck].name) + '</b> · ' + esc(DECKS[S.deck].desc) + ' 모두 ' + DECKS[S.deck].items.length + '장.</p></div>'
      + '<div class="note"><h2>몇 게임 할까요?</h2><div class="modes">' + chips('count', [[3, '세 게임'], [5, '다섯 게임']], S.count) + '</div></div>'
      + '<div class="note"><h2>어떻게 겨룰까요?</h2><div class="modes">' + chips('mode', [['solo', '각자'], ['team', '두 팀으로']], S.mode) + '</div>'
      + (S.mode === 'team' ? '<div class="modes">' + chips('goal', [[3, '먼저 3점'], [5, '먼저 5점']], S.goal) + '</div><p class="beat-help">점수를 낸 팀을 누르면 점수판이 올라가요. 진 팀이 벌칙을 받아요.</p>' : '<p class="beat-help">걸린 사람이 벌칙 카드를 뽑아요.</p>') + '</div>'
      + '<button class="btn p-wide" type="button" data-a="plan">코스 짜기</button><div class="actions"><button class="btn line" type="button" data-a="lucky">고르기 귀찮아요, 복불복 한 판</button></div>';
    if (S.step === 'lucky') return '<h1>복불복 한 판</h1><p class="lead">게임, 첫 술래, 벌칙 맛을 한 번에 뽑았어요.</p>'
      + '<div class="p-lucky"><div><span>오늘의 게임</span><b>' + esc(g.name) + '</b><i>' + esc(g.one) + '</i></div><div><span>첫 술래</span><b>' + esc(S.first) + '</b></div><div><span>벌칙</span><b>' + esc(DECKS[S.deck].name) + '</b></div></div>'
      + '<button class="btn p-wide" type="button" data-a="begin">바로 시작</button><div class="actions"><button class="btn line" type="button" data-a="lucky">다시 뽑기</button><button class="btn line" type="button" data-a="setup">조건 바꾸기</button></div>';
    if (S.step === 'course') return '<h1>오늘의 코스 ' + S.ids.length + '게임</h1><p class="lead">순서대로 진행해요. 마음에 안 드는 게임은 바꿀 수 있어요.</p>'
      + '<ol class="p-course">' + S.ids.map((id, i) => { const x = game(id); return '<li><div><b>' + esc(x.name) + '</b><span>' + esc(x.one) + ' · ' + SUL.people(x) + ' · ' + esc(x.time) + '</span></div><button class="tray-clear" type="button" data-swap="' + i + '">바꾸기</button></li>'; }).join('') + '</ol>'
      + (S.mode === 'team' ? '<div class="p-teams">' + [0, 1].map(t => '<div class="t' + t + '"><b>' + TEAM[t] + '</b><span>' + esc(S.teams[t].join(', ')) + '</span></div>').join('') + '</div><button class="tray-clear" type="button" data-a="reteam">팀 다시 나누기</button>' : '')
      + '<button class="btn p-wide" type="button" data-a="begin">시작하기</button><div class="actions"><button class="btn line" type="button" data-a="setup">조건 바꾸기</button><button class="btn line" type="button" data-a="share">코스 링크 복사</button></div>';
    if (S.step === 'rules') return top(g) + '<h1 class="p-name">' + esc(g.name) + '</h1><p class="lead">' + esc(g.one) + '</p>' + (S.first && S.i === 0 ? '<p class="p-first">첫 술래는 ' + esc(S.first) + '</p>' : '') + '<ol class="p-rules">' + g.cards.map(c => '<li>' + esc(c) + '</li>').join('') + '</ol>'
      + (S.video && g.video ? '<video class="p-video" src="' + g.video + '" controls playsinline autoplay></video>' : '')
      + '<button class="btn p-wide" type="button" data-a="start">시작! 걸리면 누르기</button><div class="actions">' + (g.video ? '<button class="btn line" type="button" data-a="video">' + (S.video ? '영상 닫기' : '20초 영상 보기') + '</button>' : '') + '<a class="btn line" href="/game/' + g.id + '/">예시와 판정 보기</a><button class="btn line" type="button" data-a="next">이 게임 건너뛰기</button></div>';
    if (S.step === 'playing' && S.mode === 'team') return top(g) + '<h1 class="p-name">' + esc(g.name) + '</h1><p class="lead">먼저 ' + S.goal + '점을 내는 팀이 이겨요. 점수를 낸 팀을 눌러요.</p>'
      + '<div class="p-score">' + [0, 1].map(t => '<button type="button" class="t' + t + '" data-point="' + t + '"><span>' + TEAM[t] + '</span><b>' + S.score[t] + '</b><i>' + esc(S.teams[t].join(', ')) + '</i></button>').join('') + '</div>'
      + '<div class="actions"><button class="btn line" type="button" data-a="undo">점수 되돌리기</button><button class="btn line" type="button" data-a="hit">한 명만 벌칙</button><button class="btn line" type="button" data-a="rules">규칙 다시 보기</button><button class="btn line" type="button" data-a="next">' + (S.i < S.ids.length - 1 ? '다음 게임으로' : '코스 끝내기') + '</button></div>';
    if (S.step === 'playing') return top(g) + '<h1 class="p-name">' + esc(g.name) + '</h1><p class="lead">게임 중이에요. 누가 걸리면 아래를 눌러요.</p>'
      + '<button class="p-hit" type="button" data-a="hit">걸렸다!</button><div class="actions"><button class="btn line" type="button" data-a="rules">규칙 다시 보기</button><button class="btn line" type="button" data-a="next">' + (S.i < S.ids.length - 1 ? '다음 게임으로' : '코스 끝내기') + '</button></div>';
    if (S.step === 'who') return top(g) + '<h1 class="p-name">누가 걸렸나요?</h1><div class="p-who">' + names().map(n => '<button type="button" data-who="' + esc(n) + '">' + esc(n) + (S.hits[n] ? '<i>' + S.hits[n] + '번</i>' : '') + '</button>').join('') + '</div>'
      + '<div class="actions"><button class="btn line" type="button" data-a="start">아무도 안 걸렸어요</button></div>';
    if (S.step === 'penalty') return top(g) + '<p class="p-sub">' + (S.teamPen ? TEAM[S.won] + ' 승리! ' + TEAM[1 - S.won] + ' 벌칙' : esc(S.who) + ' · ' + S.nth + '번째 걸림') + '</p><div class="p-card">' + (DECKS[S.deck].ico ? '<svg class="p-ico" viewBox="0 0 48 48" aria-hidden="true"><use href="' + D.ICON + '#' + DECKS[S.deck].ico + '"/></svg>' : '') + '<span>' + esc(DECKS[S.deck].name) + '</span><b>' + esc(S.card) + '</b></div>'
      + '<button class="btn p-wide" type="button" data-a="start">한 판 더</button><div class="actions"><button class="btn line" type="button" data-a="redraw">다른 벌칙 뽑기</button><button class="btn line" type="button" data-a="next">' + (S.i < S.ids.length - 1 ? '다음 게임으로' : '코스 끝내기') + '</button></div>';
    const rank = Object.keys(S.hits).sort((a, b) => S.hits[b] - S.hits[a]), played = S.wins[0] + S.wins[1];
    const lead = S.mode === 'team' && played ? (S.wins[0] === S.wins[1] ? '두 팀이 ' + S.wins[0] + '승씩, 비겼어요.' : TEAM[S.wins[0] > S.wins[1] ? 0 : 1] + '이 ' + Math.max(S.wins[0], S.wins[1]) + '승 ' + Math.min(S.wins[0], S.wins[1]) + '패로 이겼어요.')
      : rank.length ? '가장 많이 걸린 사람은 ' + esc(rank[0]) + ', ' + S.hits[rank[0]] + '번이에요.' : '아무도 안 걸리고 끝났어요.';
    return '<h1>오늘의 결과</h1><p class="lead">' + lead + '</p>'
      + '<div class="p-shot" id="p-shot"><p class="beat-help">결과 카드를 그리는 중이에요.</p></div>'
      + (rank.length ? '<ol class="p-rank">' + rank.map(n => '<li><b>' + esc(n) + '</b><span>' + S.hits[n] + '번</span></li>').join('') + '</ol>' : '')
      + (S.done.length ? '<p class="p-stamped">이번 코스로 도장 ' + S.done.length + '개를 찍었어요. <a href="/stamps/">도장판 보기</a></p>' : '')
      + '<button class="btn p-wide" type="button" data-a="again">같은 코스로 한 바퀴 더</button><div class="actions"><button class="btn line" type="button" data-a="fresh">새 코스 짜기</button>' + (rank.length || played ? '<button class="btn line" type="button" data-a="result">결과 글로 복사</button>' : '') + '<a class="btn line" href="/">첫 화면으로</a></div>';
  }

  // 결과 카드: 단톡방에 올릴 한 장짜리 그림을 이 휴대폰에서 바로 그립니다
  const NAMEFONT = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans CJK KR",sans-serif';
  const img = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  function fit(c, text, max, size, font) { do { c.font = font.replace('%', size); size -= 4; } while (c.measureText(text).width > max && size > 28); }
  let shot = null;
  async function paintShot() {
    const holder = document.getElementById('p-shot'); if (!holder) return;
    const rank = Object.keys(S.hits).sort((a, b) => S.hits[b] - S.hits[a]), played = S.wins[0] + S.wins[1], team = S.mode === 'team' && played > 0;
    try { await Promise.all([document.fonts.load('400 80px "Black Han Sans"', '오늘의 벌칙왕'), document.fonts.load('400 60px "Jua"', '술껨')]); } catch (e) { /* 기본 글꼴로 그립니다 */ }
    const pal = await img('/assets/friends/' + ['dog', 'bunny', 'bear', 'cat', 'moon'][rand(5)] + '.webp');
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d'), D2 = '400 %px "Black Han Sans",' + NAMEFONT, N2 = '700 %px ' + NAMEFONT;
    c.fillStyle = '#1E5A43'; c.fillRect(0, 0, 1080, 1350);
    c.fillStyle = '#FFFDF8'; c.beginPath(); if (c.roundRect) c.roundRect(60, 190, 960, 960, 44); else c.rect(60, 190, 960, 960); c.fill();
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '400 74px "Jua",' + NAMEFONT; c.fillText('술껨', 70, 130);
    const d = new Date(), day = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    c.textAlign = 'right'; c.fillStyle = '#CFE0D6'; c.font = '600 36px ' + NAMEFONT; c.fillText(day, 1010, 126);
    c.textAlign = 'center';
    const tie = team && S.wins[0] === S.wins[1], top1 = S.wins[0] > S.wins[1] ? 0 : 1;
    const title = team ? (tie ? '오늘은 무승부' : '오늘의 승리 팀') : rank.length ? '오늘의 벌칙왕' : '아무도 안 걸린 밤';
    c.fillStyle = '#D62A2A'; c.font = D2.replace('%', 70); c.fillText(title, 540, 310);
    const big = team ? (tie ? S.wins[0] + ' 대 ' + S.wins[1] : TEAM[top1]) : rank.length ? rank[0] : '전원 통과';
    c.fillStyle = '#16211B'; fit(c, big, 840, 190, team || !rank.length ? D2 : '800 %px ' + NAMEFONT); c.fillText(big, 540, 520);
    const sub = team ? (tie ? '두 팀이 비겼어요' : S.wins[top1] + '승 ' + S.wins[1 - top1] + '패') : rank.length ? S.hits[rank[0]] + '번 걸렸어요' : '오늘은 모두가 고수';
    c.fillStyle = '#1E5A43'; c.font = D2.replace('%', 62); c.fillText(sub, 540, 620);
    c.strokeStyle = '#D8DED6'; c.lineWidth = 3; c.beginPath(); c.moveTo(130, 680); c.lineTo(950, 680); c.stroke();
    let y = 760;
    const rows = team ? S.teams.map((m, t) => [TEAM[t], S.wins[t] + '승', m.join(', ')]) : rank.slice(1, 4).map((n, i) => [(i + 2) + '위  ' + n, S.hits[n] + '번', '']);
    rows.forEach(r => {
      c.textAlign = 'left'; c.fillStyle = '#16211B'; fit(c, r[0], 600, 50, N2); c.fillText(r[0], 130, y);
      c.textAlign = 'right'; c.fillStyle = '#D62A2A'; c.font = D2.replace('%', 50); c.fillText(r[1], 950, y);
      if (r[2]) { c.textAlign = 'left'; c.fillStyle = '#56665C'; fit(c, r[2], 820, 34, '500 %px ' + NAMEFONT); c.fillText(r[2], 130, y + 48); y += 48; }
      y += 78;
    });
    const list = S.ids.map(id => game(id).name).join(', '); c.textAlign = 'left'; c.fillStyle = '#56665C'; c.font = '600 32px ' + NAMEFONT; c.fillText('오늘 한 게임', 130, 1050);
    c.fillStyle = '#16211B'; fit(c, list, pal ? 600 : 820, 40, N2); c.fillText(list, 130, 1102);
    if (pal) { const h = 250, w = h * pal.width / pal.height; c.drawImage(pal, 1000 - w, 1040, w, h); }
    c.textAlign = 'center'; c.fillStyle = '#F2B826'; c.font = D2.replace('%', 54); c.fillText('sulgame.com', 540, 1262);
    const blob = await new Promise(res => cv.toBlob(res, 'image/png')); if (!blob || S.step !== 'end' || !holder.isConnected) return;
    if (shot) URL.revokeObjectURL(shot.url); shot = { blob: blob, url: URL.createObjectURL(blob) };
    let can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [new File([blob], 'sulkkem-result.png', { type: 'image/png' })] })); } catch (e) { can = false; }
    holder.innerHTML = '<img src="' + shot.url + '" width="1080" height="1350" alt="오늘의 결과 카드. ' + esc(title) + ' ' + esc(big) + ', ' + esc(sub) + '"><div class="actions">' + (can ? '<button class="btn" type="button" data-a="shotshare">결과 카드 공유</button>' : '') + '<a class="btn' + (can ? ' line' : '') + '" href="' + shot.url + '" download="sulkkem-result.png">사진으로 저장</a></div>';
  }
  function render(scroll) {
    const live = !['setup', 'course', 'end', 'lucky'].includes(S.step);
    document.body.classList.toggle('party-on', live); root.dataset.step = S.step; box.innerHTML = view(); keep(); hold(live); if (S.step === 'end') paintShot();
    if (scroll !== false) window.scrollTo(0, 0);
  }
  const go = step => { S.step = step; render(); };
  function next() { S.video = false; S.score = [0, 0]; if (S.i < S.ids.length - 1) { S.i++; go('rules'); } else { SUL.track('party_end', { games: S.ids.length, hits: Object.values(S.hits).reduce((x, y) => x + y, 0) }); go('end'); } }
  root.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.set) { const k = t.dataset.set; S[k] = k === 'count' || k === 'goal' ? +t.dataset.v : t.dataset.v; if (k === 'sit') { try { localStorage.setItem('sulgame-sit', S.sit); } catch (err) { /* 무시 */ } } render(false); return; }
    if (t.dataset.swap) { const i = +t.dataset.swap, c = pool().filter(g => !S.ids.includes(g.id)); if (c.length) { S.ids[i] = c[rand(c.length)].id; render(false); } else SUL.toast('바꿀 수 있는 다른 게임이 없어요.'); return; }
    if (t.dataset.who) { S.teamPen = false; S.who = t.dataset.who; S.hits[S.who] = (S.hits[S.who] || 0) + 1; S.nth = S.hits[S.who]; draw(); go('penalty'); return; }
    if (t.dataset.point) {
      const p = +t.dataset.point; S.score[p]++; S.lastPoint = p;
      if (S.score[p] >= S.goal) { S.wins[p]++; S.won = p; S.teamPen = true; S.score = [0, 0]; draw(); go('penalty'); } else render(false);
      return;
    }
    const a = t.dataset.a; if (!a) return;
    if (a === 'more-decks') { S.more = true; render(false); }
    else if (a === 'plus' || a === 'minus') { S.n = Math.min(20, Math.max(2, S.n + (a === 'plus' ? 1 : -1))); render(false); }
    else if (a === 'plan') { if (S.mode === 'team' && names().length < 4) { SUL.toast('팀전은 네 명부터 할 수 있어요.'); return; } plan(); S.i = 0; S.first = ''; if (S.mode === 'team') makeTeams(); go('course'); }
    else if (a === 'lucky') { lucky(); SUL.track('party_lucky', { people: names().length }); go('lucky'); }
    else if (a === 'reteam') { makeTeams(); render(false); }
    else if (a === 'undo') { const p = S.lastPoint; if (p !== undefined && p !== null && S.score[p] > 0) { S.score[p]--; S.lastPoint = null; render(false); } else SUL.toast('되돌릴 점수가 없어요.'); }
    else if (a === 'shotshare') { if (shot) navigator.share({ files: [new File([shot.blob], 'sulkkem-result.png', { type: 'image/png' })], text: '[술껨] 오늘의 결과 https://sulgame.com/play/' }).catch(() => {}); }
    else if (a === 'setup' || a === 'fresh') { if (a === 'fresh') { S.hits = {}; S.ids = []; S.wins = [0, 0]; S.done = []; S.first = ''; } S.i = 0; history.replaceState(null, '', '/play/'); go('setup'); }
    else if (a === 'begin' || a === 'again') { S.i = 0; S.video = false; S.score = [0, 0]; if (S.mode === 'team' && (S.teams[0].length + S.teams[1].length !== names().length)) makeTeams(); SUL.track('party_start', { games: S.ids.length, people: names().length, deck: S.deck }); go('rules'); }
    else if (a === 'start') { const id = S.ids[S.i]; if (!S.done.includes(id)) { S.done.push(id); if (SUL.stamp) SUL.stamp(id, true); } go('playing'); }
    else if (a === 'rules') go('rules');
    else if (a === 'video') { S.video = !S.video; render(false); }
    else if (a === 'hit') go('who');
    else if (a === 'redraw') { draw(); render(false); }
    else if (a === 'next') next();
    else if (a === 'quit') go(Object.keys(S.hits).length || S.wins[0] + S.wins[1] ? 'end' : S.first ? 'setup' : 'course');
    else if (a === 'share') SUL.copy('[술껨] 오늘의 코스: ' + S.ids.map(id => game(id).name).join(', ') + '\nhttps://sulgame.com/play/?g=' + S.ids.join(','), t, '복사했어요');
    else if (a === 'result') SUL.copy('[술껨] 오늘의 결과\n' + (S.mode === 'team' && S.wins[0] + S.wins[1] ? TEAM[0] + ' ' + S.wins[0] + '승, ' + TEAM[1] + ' ' + S.wins[1] + '승\n' : '') + Object.keys(S.hits).sort((x, y) => S.hits[y] - S.hits[x]).map((n, i) => (i + 1) + '. ' + n + ' ' + S.hits[n] + '번').join('\n') + '\nhttps://sulgame.com/play/', t, '복사했어요');
  });
  root.addEventListener('input', e => { if (e.target.id === 'p-names') { S.namesText = e.target.value; keep(); const n = document.getElementById('p-n'); if (n) n.textContent = names().length + '명'; } });
  if (S.step === 'luckygo') { lucky(); S.step = 'lucky'; history.replaceState(null, '', '/play/'); }
  render(false);
})();
