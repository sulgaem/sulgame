/* 술껨 화면 동작. 게임 데이터는 assets/data.js(src/games.json에서 생성)에 있습니다.
   영상이 준비된 게임은 games.json에 "video": "/video/nunchi.mp4"처럼 경로를 넣으면 자막 미리보기 대신 재생됩니다. */
(function () {
  const { SITS, LEVEL, GEN, GAMES, DECKS } = window.SULGAME;
  const SITE = 'https://sulgame.com/';
  const $ = s => document.querySelector(s);
  const page = document.body.dataset.page;
  // 목록에는 가벼운 정보만 있고, 지금 보는 게임의 상세 내용은 페이지에 함께 실려 옵니다.
  const listed = GAMES.find(g => g.id === document.body.dataset.game) || null;
  const current = listed ? Object.assign({}, listed, window.SULGAME_GAME || {}) : null;
  const state = { sit: 'family', size: 'all', gen: 'all', nonalc: false, q: '', deck: 'money', drawn: 0, set: [], big: false, mode: '' };

  // 예전 시안의 #game-이름 주소로 들어온 경우 새 주소로 보냅니다.
  const old = location.hash.match(/^#game-([a-z0-9-]+)$/);
  if (old && GAMES.some(g => g.id === old[1])) { location.replace('/game/' + old[1] + '/'); return; }

  try {
    const s = JSON.parse(localStorage.getItem('sulkkem-set') || '[]');
    if (Array.isArray(s)) state.set = s.filter(id => GAMES.some(g => g.id === id));
    state.big = localStorage.getItem('sulkkem-big') === '1';
    state.mode = localStorage.getItem('sulgame-mode') || '';
    const f = JSON.parse(sessionStorage.getItem('sulgame-filters') || 'null');
    if (f && typeof f === 'object') {
      for (const k of ['sit', 'size', 'gen', 'q']) if (typeof f[k] === 'string') state[k] = f[k];
      if (typeof f.nonalc === 'boolean') state.nonalc = f.nonalc;
      if (!SITS.some(x => x.id === state.sit)) state.sit = 'family';
    }
  } catch (e) { /* 저장소를 못 쓰는 환경에서는 기본값으로 동작 */ }

  function save() {
    try {
      localStorage.setItem('sulkkem-set', JSON.stringify(state.set));
      localStorage.setItem('sulkkem-big', state.big ? '1' : '0');
      if (state.mode) localStorage.setItem('sulgame-mode', state.mode);
      sessionStorage.setItem('sulgame-filters', JSON.stringify({ sit: state.sit, size: state.size, gen: state.gen, nonalc: state.nonalc, q: state.q }));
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
    if (state.nonalc && !g.nonalc) return false;
    return true;
  }
  function found() {
    const q = norm(state.q);
    return q ? GAMES.filter(g => norm(g.name).includes(q) || norm(g.one).includes(q)) : GAMES.filter(match);
  }
  function metaHTML(g) {
    return '<span>' + people(g) + '</span><span>' + g.time + '</span><span>난이도 ' + LEVEL[g.level] + '</span><span>' + GEN[g.gen] + '</span>' + (g.nonalc ? '<span class="soft">술 없이도 가능</span>' : '') + (g.video ? '<span class="vid">영상</span>' : '');
  }
  function cardHTML(g) {
    return '<article class="g"><a href="/game/' + g.id + '/"><h3>' + g.name + '</h3><p>' + g.one + '</p><div class="meta">' + metaHTML(g) + '</div></a><button class="add" type="button" data-add="' + g.id + '"></button></article>';
  }

  function renderList() {
    if (page !== 'home') return;
    document.querySelectorAll('#tabs .tab').forEach(t => t.setAttribute('aria-pressed', t.dataset.sit === state.sit));
    document.querySelectorAll('#filters .chip').forEach(c => {
      const on = c.dataset.k === 'nonalc' ? state.nonalc : state[c.dataset.k] === c.dataset.v;
      c.setAttribute('aria-pressed', on);
    });
    const list = found();
    const sit = SITS.find(s => s.id === state.sit);
    const q = state.q.trim();
    $('#count').textContent = q ? '모든 자리에서 찾은 게임 ' + list.length + '개' : sit.name + ' 게임 ' + list.length + '개';
    $('#grid').innerHTML = list.length ? list.map(cardHTML).join('')
      : '<div class="empty">' + (q ? '그 이름의 게임은 아직 없어요.' : '조건에 맞는 게임이 아직 없어요.') + '<button type="button" id="reset">' + (q ? '검색 지우기' : '필터 모두 풀기') + '</button></div>';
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
      b.textContent = on ? '담았어요' : '세트에 담기';
    });
    const d = $('#d-add');
    if (d && current) {
      const on = state.set.includes(current.id);
      d.setAttribute('aria-pressed', on);
      d.textContent = on ? '세트에서 빼기' : '세트에 담기';
    }
  }
  function toggleSet(id) {
    const i = state.set.indexOf(id);
    if (i >= 0) state.set.splice(i, 1); else state.set.push(id);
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
    $('#big').setAttribute('aria-pressed', state.big);
  }

  function renderDraw(flip) {
    if (!$('#draw')) return;
    $('#decks').innerHTML = Object.keys(DECKS).map(k => '<button class="deck" type="button" data-deck="' + k + '" aria-pressed="' + (k === state.deck) + '">' + DECKS[k].name + '</button>').join('');
    const d = DECKS[state.deck];
    $('#draw-deck').textContent = d.name;
    $('#draw-text').textContent = d.items[state.drawn % d.items.length];
    if (flip) { const r = $('#result'); r.classList.remove('flip'); void r.offsetWidth; r.classList.add('flip'); }
  }

  // 맛(모드): 같은 게임을 자리 분위기에 맞게 바꿔 줍니다. 고른 맛에 맞는 벌칙 덱도 함께 바뀝니다.
  const MODES = {
    mild: { deck: 'soft', pen: '걸린 사람이 술 없이 벌칙이나 세뱃돈 미션을 한 장 뽑아요.' },
    standard: { deck: 'drink', pen: '걸린 사람이 한 잔. 못 마시는 사람은 술 없이 벌칙을 한 장 뽑아요.' },
    comic: { deck: 'comic', pen: '걸린 사람이 병맛 벌칙을 한 장 뽑아요.' },
    flirt: { deck: 'flirt', pen: '걸린 사람이 설렘 미션을 한 장 뽑아요. 곤란하면 언제든 넘어가도 돼요.' }
  };
  let curMode = 'standard', lastPen = -1;
  // 지금 고른 맛의 벌칙 덱에 이 게임 전용 벌칙을 섞어 한 장 뽑습니다.
  function drawPenalty() {
    const pool = DECKS[MODES[curMode].deck].items.concat(current.penalties || []);
    let i = lastPen;
    while (pool.length > 1 && i === lastPen) i = Math.floor(Math.random() * pool.length);
    lastPen = i;
    const c = $('#pen-card'); c.textContent = pool[i]; c.hidden = false;
    c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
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
  function toolItems() { const t = current.tool; return (t.byMode && t.byMode[curMode]) || t.items; }
  function resetTool(mix) {
    const t = current && current.tool; if (!t) return;
    if (t.type === 'secret') { paintSecret(false); return; }
    order = toolItems().map((_, i) => i);
    if (mix) for (let i = order.length - 1; i > 0; i--) { const j = rand(i + 1); const x = order[i]; order[i] = order[j]; order[j] = x; }
    ti = 0; shown = false; paintTool();
  }
  function paintTool() {
    const t = current.tool, items = toolItems(), it = items[order[ti]];
    $('#tool-count').textContent = (ti + 1) + ' / ' + items.length;
    if (t.type === 'deck') { $('#tool-card').textContent = it; return; }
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
      h = '<p class="tool-q">몇 명이 하나요?</p><div class="tool-nav"><button class="tbtn" type="button" data-tool="minus" aria-label="한 명 줄이기">−</button><b class="tool-n">' + sec.n + '명</b><button class="tbtn" type="button" data-tool="plus" aria-label="한 명 늘리기">+</button></div>' + tbtn('deal', king ? '역할 나눠 주기' : '금지어 정하기', 'main');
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
  function paintSecret(guard) {
    if (current.tool.sub === 'king' || current.tool.sub === 'taboo') { paintParty(guard); return; }
    const t = current.tool, liar = t.sub === 'liar';
    const btn = (a, label, cls) => '<button class="tbtn wide' + (cls ? ' ' + cls : '') + '" type="button" data-tool="' + a + '">' + label + '</button>';
    const role = (small, big, text, cls) => '<div class="tool-card role' + (cls ? ' ' + cls : '') + '"><small>' + esc(small) + '</small><b>' + esc(big) + '</b><span>' + esc(text) + '</span></div>';
    let h = '';
    if (sec.phase === 'setup') {
      h = liar
        ? '<p class="tool-q">몇 명이 하나요?</p><div class="tool-nav"><button class="tbtn" type="button" data-tool="minus" aria-label="한 명 줄이기">−</button><b class="tool-n">' + sec.n + '명</b><button class="tbtn" type="button" data-tool="plus" aria-label="한 명 늘리기">+</button></div>' + btn('deal', '역할 나눠 주기', 'main')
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
    if (a === 'next') { ti = (ti + 1) % n; shown = false; }
    else if (a === 'prev') { ti = (ti - 1 + n) % n; shown = false; }
    else if (a === 'reveal') shown = !shown;
    paintTool();
  }
  function setMode(m, picked) {
    if (!current) return;
    if (m !== 'standard' && !(current.modes && current.modes[m])) m = 'standard';
    document.querySelectorAll('#modes .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.mode === m));
    $('#mode-text').textContent = m === 'standard' ? current.variant : current.modes[m];
    $('#d-penalty').textContent = (current.pens && current.pens[m]) || MODES[m].pen;
    const modeChanged = curMode !== m;
    curMode = m; lastPen = -1; $('#pen-card').hidden = true;
    if (current.tool && current.tool.type === 'deck' && (modeChanged || !order.length)) resetTool(false);
    state.deck = MODES[m].deck; state.drawn = 0;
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
    frames = [{ s: people(current) + ' · ' + current.time, t: current.name }]
      .concat(current.cards.map((c, i) => ({ s: '규칙 ' + (i + 1), t: c })), [{ s: '걸리면', t: '벌칙 한 장 뽑기' }]);
    const vid = $('#vid');
    if (current.video) {
      if (vid.getAttribute('src') !== current.video) vid.src = current.video;
      if (current.poster && !vid.getAttribute('poster')) vid.poster = current.poster;
      vid.hidden = false; $('#ani').hidden = true; $('#ai-badge').hidden = false;
    }
    else paintFrame();
    setMode(state.mode || (current.sit[0] === 'family' ? 'mild' : 'standard'), false);
    if (current.tool && !order.length) resetTool(false);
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
    $('#set-save').hidden = !shared;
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
    else if (t.dataset.sit) { state.sit = t.dataset.sit; state.q = ''; $('#q').value = ''; save(); renderList(); }
    else if (t.dataset.mode) setMode(t.dataset.mode, true);
    else if (t.dataset.poll) setPoll(t.getAttribute('aria-pressed') === 'true' ? '' : t.dataset.poll, true);
    else if (t.id === 'pen-draw' && current) drawPenalty();
    else if (t.dataset.tool) toolAct(t.dataset.tool);
    else if (t.dataset.add) toggleSet(t.dataset.add);
    else if (t.id === 'd-add' && current) toggleSet(current.id);
    else if (t.id === 'set-link') copyText(setLinkText(setItems()), t, '복사했어요', $('#set-fallback'), $('#set-text'));
    else if (t.id === 'set-copy') copyText(setText(), t, '복사했어요', $('#set-fallback'), $('#set-text'));
    else if (t.id === 'set-share' && pageSet.length) copyText(setLinkText(pageSet), t, '복사했어요. 단톡방에 붙여 넣으세요', $('#page-fallback'), $('#page-text'));
    else if (t.id === 'set-save' && pageSet.length) { state.set = pageSet.map(g => g.id); save(); renderTray(); t.textContent = '내 세트에 담았어요'; }
    else if (t.id === 'set-clear') { state.set = []; save(); renderTray(); }
    else if (t.id === 'big') { state.big = !state.big; save(); applyBig(); }
    else if (t.id === 'ani-toggle') toggleAni();
    else if (t.dataset.k) {
      if (t.dataset.k === 'nonalc') state.nonalc = !state.nonalc; else state[t.dataset.k] = t.dataset.v;
      save(); renderList();
    }
    else if (t.id === 'reset') { state.size = 'all'; state.gen = 'all'; state.nonalc = false; state.q = ''; $('#q').value = ''; save(); renderList(); }
    else if (t.dataset.cut) seekCut(+t.dataset.cut, !!t.dataset.scroll);
    else if (t.id === 'course') goCourse();
    else if (t.id === 'random') {
      const pool = found(); const list = pool.length ? pool : GAMES;
      location.href = '/game/' + list[Math.floor(Math.random() * list.length)].id + '/';
    }
    else if (t.dataset.deck) { state.deck = t.dataset.deck; state.drawn = 0; renderDraw(true); }
    else if (t.id === 'draw-btn') {
      const n = DECKS[state.deck].items.length; let i = state.drawn;
      while (n > 1 && i === state.drawn) i = Math.floor(Math.random() * n);
      state.drawn = i; renderDraw(true);
    }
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
    if (!seen) openIntro(true);
  }
  renderDraw(false);
  renderTray();
})();
