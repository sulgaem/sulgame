/* 술껨 미니게임: 폰 하나로 바로 하는 폭탄 돌리기, 손가락 뽑기, 룰렛, 주사위·동전, 사다리 타기, 봉투 뽑기.
   이름은 술자리 도구에 적어 둔 것을 같이 쓰고, 아무것도 서버로 보내지 않습니다. */
(function () {
  'use strict';
  const box = document.getElementById('mini'); if (!box) return;
  const stage = box.querySelector('.mini-stage'), SUL = window.SUL || {};
  const rand = n => Math.floor(Math.random() * n), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  const names = max => { const a = get('sulgame-names', '').split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, max || 12); if (a.length >= 2) return a; const n = Math.min(max || 12, Math.max(2, +get('sulgame-tools-n', 4) || 4)); return Array.from({ length: n }, (_, i) => (i + 1) + '번'); };
  const COL = ['#D62A2A', '#F2B826', '#2B5FA8', '#EE7B22', '#C4366C', '#3E8A4E', '#8A5A2E', '#7A5AC8', '#16A0A0', '#FFFDF8', '#56665C', '#E86FA0'];
  const off = k => get(k, '1') === '0';   // 설정에서 끈 것
  const buzz = p => { try { if (navigator.vibrate && !off('sulgame-vib')) navigator.vibrate(p); } catch (e) { /* 무시 */ } };
  let actx = null;
  function beep(freq, dur, type, gain, slide) {
    if (off('sulgame-sfx')) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(gain || .15, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + .02);
    } catch (e) { /* 소리를 못 내는 환경 */ }
  }
  let lock = null;
  async function hold(on) { try { if (on && !lock && navigator.wakeLock && !off('sulgame-awake')) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; } }
  let stop = () => {}, kind = '';
  const chips = (key, list, cur) => '<div class="modes">' + list.map(([v, l]) => '<button class="chip" type="button" data-opt="' + key + '" data-v="' + v + '" aria-pressed="' + (String(v) === String(cur)) + '">' + l + '</button>').join('') + '</div>';
  const opt = { len: 'mid', pick: 1, dice: 1, hits: 1, wheel: 'names' };

  /* ---------- 폭탄 돌리기 ---------- */
  const TOPICS = ['과일 이름', '동물 이름', '나라 이름', '분식집 메뉴', '편의점에서 파는 것', '세 글자 낱말', '채소 이름', '악기 이름', '운동 종목', '빵 이름', '바다에 사는 것', '학교에 있는 것', '주방에 있는 것', '빨간색인 것', '동그란 것', '탈것', '직업', '꽃 이름', '겨울 하면 떠오르는 것', '중국집 메뉴'];
  const LEN = { short: [8, 20], mid: [15, 40], long: [30, 70] };
  let topic = TOPICS[rand(TOPICS.length)];
  const BOMB = '<svg class="bomb-pic" viewBox="0 0 120 120" aria-hidden="true"><path d="M74 34 Q84 14 100 20" fill="none" stroke="#F3F7F1" stroke-width="6" stroke-linecap="round"/><circle cx="102" cy="19" r="7" fill="#F2B826"/><rect x="60" y="30" width="24" height="16" rx="4" fill="#16211B"/><circle cx="58" cy="74" r="40" fill="#16211B"/><ellipse cx="44" cy="58" rx="12" ry="7" fill="#fff" opacity=".28" transform="rotate(-30 44 58)"/></svg>';
  function bomb() {
    let timers = [];
    stop = () => { timers.forEach(clearTimeout); timers = []; box.classList.remove('boom', 'ticking'); };
    const ready = () => {
      stop(); stop = () => { timers.forEach(clearTimeout); timers = []; box.classList.remove('boom', 'ticking'); };
      stage.innerHTML = '<h2>폭탄 돌리기</h2><p class="mini-lead">시작을 누르고 휴대폰을 옆 사람에게 넘겨요. 넘기기 전에 주제에 맞는 말을 하나씩 해요. 터질 때 들고 있는 사람이 걸려요.</p>'
        + '<div class="note"><h3>터지는 시간</h3>' + chips('len', [['short', '짧게'], ['mid', '보통'], ['long', '길게']], opt.len) + '<p class="beat-help">언제 터질지는 아무도 몰라요.</p></div>'
        + '<div class="note"><h3>주제</h3><p class="bomb-topic" id="bomb-topic">' + esc(topic) + '</p><button class="tbtn" type="button" data-m="topic">다른 주제</button></div>'
        + '<button class="btn p-wide" type="button" data-m="go">시작</button>';
    };
    const run = () => {
      const fast = window.__miniFast, r = fast ? [1.2, 1.6] : LEN[opt.len], total = (r[0] + Math.random() * (r[1] - r[0])) * 1000, t0 = performance.now();
      box.classList.add('ticking');
      stage.innerHTML = '<div class="bomb">' + BOMB + '<b>넘겨요!</b><p>주제 · ' + esc(topic) + '</p></div>';
      const tick = () => { const k = Math.min(1, (performance.now() - t0) / total); beep(k > .8 ? 1200 : 900, .05, 'square', .12); timers.push(setTimeout(tick, 720 - 560 * k * k)); };
      tick();
      timers.push(setTimeout(() => {
        timers.forEach(clearTimeout); timers = []; box.classList.remove('ticking'); box.classList.add('boom');
        beep(160, .7, 'sawtooth', .35, 40); beep(90, .9, 'square', .25, 30); buzz([250, 80, 500]);
        stage.innerHTML = '<div class="bomb done"><b>펑!</b><p>지금 들고 있는 사람이 걸렸어요.</p></div><button class="btn p-wide" type="button" data-m="go">한 번 더</button><div class="actions"><button class="btn line" type="button" data-m="ready">시간·주제 바꾸기</button><a class="btn line" href="/#draw">벌칙 뽑기</a></div>';
        if (SUL.track) SUL.track('mini_play', { mini: 'bomb' });
      }, total));
    };
    act = a => { if (a === 'go') { box.classList.remove('boom'); run(); } else if (a === 'ready') ready(); else if (a === 'topic') { topic = TOPICS[rand(TOPICS.length)]; const el = document.getElementById('bomb-topic'); if (el) el.textContent = topic; } };
    ready();
  }

  /* ---------- 손가락 뽑기 ---------- */
  function finger() {
    stage.innerHTML = '<h2>손가락 뽑기</h2><p class="mini-lead">모두 손가락 하나씩 아래 판에 올리고 기다려요. 3초 뒤에 걸릴 사람을 골라 줘요.</p>'
      + '<div class="note"><h3>몇 명을 뽑을까요?</h3>' + chips('pick', [[1, '한 명'], [2, '두 명']], opt.pick) + '</div>'
      + '<div class="finger" id="finger"><p id="finger-msg">여기에 손가락을 올려요</p></div>';
    const pad = document.getElementById('finger'), msg = document.getElementById('finger-msg'), pts = new Map(); let timer = 0, done = false, n = 0;
    const place = (p, e) => { const r = pad.getBoundingClientRect(); p.el.style.left = (e.clientX - r.left) + 'px'; p.el.style.top = (e.clientY - r.top) + 'px'; };
    const reset = () => { pts.forEach(p => p.el.remove()); pts.clear(); done = false; pad.classList.remove('picked'); };
    const arm = () => {
      clearTimeout(timer); pad.classList.remove('arming');
      if (pts.size >= 2) { msg.textContent = '그대로 3초만!'; void pad.offsetWidth; pad.classList.add('arming'); timer = setTimeout(pick, window.__miniFast ? 500 : 3000); }
      else msg.textContent = pts.size ? '한 명 더 올려요' : '여기에 손가락을 올려요';
    };
    const pick = () => {
      done = true; pad.classList.remove('arming'); pad.classList.add('picked');
      const ids = mix(Array.from(pts.keys())), k = Math.min(opt.pick, ids.length - 1) || 1;
      ids.forEach((id, i) => pts.get(id).el.classList.add(i < k ? 'win' : 'lose'));
      msg.textContent = '걸렸어요!'; beep(520, .12, 'triangle', .2); setTimeout(() => beep(780, .3, 'triangle', .2), 130); buzz([120, 60, 300]);
      if (SUL.track) SUL.track('mini_play', { mini: 'finger', people: ids.length });
    };
    const down = e => { e.preventDefault(); if (done) reset(); if (pts.has(e.pointerId) || pts.size >= 10) return; const el = document.createElement('i'); el.style.background = COL[n++ % COL.length]; pad.appendChild(el); const p = { el: el }; pts.set(e.pointerId, p); place(p, e); arm(); };
    const move = e => { const p = pts.get(e.pointerId); if (p && !done) place(p, e); };
    const up = e => { const p = pts.get(e.pointerId); if (!p || done) return; p.el.remove(); pts.delete(e.pointerId); arm(); };
    pad.addEventListener('pointerdown', down); pad.addEventListener('pointermove', move); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('contextmenu', e => e.preventDefault());
    stop = () => { clearTimeout(timer); };
    act = () => {};
  }

  /* ---------- 룰렛 ---------- */
  const PEN = ['통과', '벌칙 카드 한 장', '왼쪽 사람과 같이', '한 번 더 돌리기', '모두 박수 세 번', '벌칙 카드 두 장', '오른쪽 사람이 대신', '다음 판 술래'];
  function wheel() {
    let items = [], rot = 0, busy = false, t = 0;
    const draw = () => {
      items = opt.wheel === 'pen' ? PEN : names(12); const n = items.length, a = 360 / n; let g = '';
      items.forEach((label, i) => {
        const a0 = (i * a - 90) * Math.PI / 180, a1 = ((i + 1) * a - 90) * Math.PI / 180, mid = i * a + a / 2;
        g += '<path d="M150 150 L' + (150 + 140 * Math.cos(a0)).toFixed(1) + ' ' + (150 + 140 * Math.sin(a0)).toFixed(1) + ' A140 140 0 0 1 ' + (150 + 140 * Math.cos(a1)).toFixed(1) + ' ' + (150 + 140 * Math.sin(a1)).toFixed(1) + ' Z" fill="' + COL[i % 9] + '" stroke="#16211B" stroke-width="2"/>'
          + '<text x="150" y="150" transform="rotate(' + (mid - 90) + ' 150 150) translate(84 5)" text-anchor="middle" font-size="' + (label.length > 6 ? 11 : 14) + '" font-weight="700" fill="' + (i % 9 === 1 ? '#2A2203' : '#fff') + '">' + esc(label.slice(0, 10)) + '</text>';
      });
      stage.innerHTML = '<h2>룰렛</h2><p class="mini-lead">돌려서 멈춘 칸이 오늘의 주인공이에요.</p>' + chips('wheel', [['names', '이름'], ['pen', '벌칙 룰렛']], opt.wheel)
        + '<div class="wheel"><svg viewBox="0 0 300 300" id="wheel-svg" style="transform:rotate(' + rot + 'deg)" aria-hidden="true">' + g + '<circle cx="150" cy="150" r="16" fill="#FFFDF8" stroke="#16211B" stroke-width="3"/></svg><span class="wheel-pin"></span></div>'
        + '<p class="mini-result" id="wheel-out" aria-live="polite">&nbsp;</p><button class="btn p-wide" type="button" data-m="spin">돌리기</button>';
    };
    act = a => {
      if (a !== 'spin' || busy) return; busy = true;
      const n = items.length, slice = 360 / n, idx = rand(n), el = document.getElementById('wheel-svg'), out = document.getElementById('wheel-out'), fast = window.__miniFast;
      rot = Math.ceil(rot / 360) * 360 + 360 * (fast ? 1 : 5) + (360 - (idx + .5) * slice);
      el.style.transition = 'transform ' + (fast ? .4 : 4.2) + 's cubic-bezier(.12,.62,.1,1)'; el.style.transform = 'rotate(' + rot + 'deg)'; out.innerHTML = '&nbsp;';
      t = setTimeout(() => { busy = false; out.textContent = items[idx]; beep(700, .25, 'triangle', .2); buzz(200); if (SUL.track) SUL.track('mini_play', { mini: 'wheel' }); }, fast ? 450 : 4300);
    };
    stop = () => clearTimeout(t); redraw = draw; draw();
  }

  /* ---------- 주사위와 동전 ---------- */
  const DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const face = v => '<span class="die" data-v="' + v + '">' + Array.from({ length: 9 }, (_, i) => '<i' + (DOTS[v].includes(i) ? ' class="on"' : '') + '></i>').join('') + '</span>';
  function dice() {
    let t = 0;
    const draw = () => {
      stage.innerHTML = '<h2>주사위와 동전</h2><p class="mini-lead">순서를 정하거나 벌칙 횟수를 정할 때 굴려요.</p>' + chips('dice', [[1, '주사위 한 개'], [2, '주사위 두 개']], opt.dice)
        + '<div class="dice" id="dice">' + Array.from({ length: opt.dice }, () => face(1)).join('') + '</div><p class="mini-result" id="dice-out" aria-live="polite">&nbsp;</p><button class="btn p-wide" type="button" data-m="roll">굴리기</button>'
        + '<div class="note"><h3>동전 던지기</h3><p class="mini-result coin" id="coin-out" aria-live="polite">앞? 뒤?</p><button class="tbtn wide main" type="button" data-m="coin">던지기</button></div>';
    };
    act = a => {
      if (a === 'roll') {
        const el = document.getElementById('dice'), out = document.getElementById('dice-out'); let k = 0; clearInterval(t);
        const final = Array.from({ length: opt.dice }, () => 1 + rand(6));
        t = setInterval(() => { k++; const last = k >= (window.__miniFast ? 2 : 9); el.innerHTML = final.map(v => face(last ? v : 1 + rand(6))).join(''); beep(500 + k * 40, .03, 'square', .08); if (last) { clearInterval(t); out.textContent = opt.dice === 2 ? final[0] + ' + ' + final[1] + ' = ' + (final[0] + final[1]) : final[0] + '!'; buzz(80); } }, 80);
      } else if (a === 'coin') { const out = document.getElementById('coin-out'); out.textContent = '...'; clearTimeout(dice.c); dice.c = setTimeout(() => { out.textContent = rand(2) ? '앞면' : '뒷면'; beep(880, .12, 'triangle', .15); buzz(60); }, window.__miniFast ? 60 : 500); }
    };
    stop = () => { clearInterval(t); clearTimeout(dice.c); }; redraw = draw; draw();
  }

  /* ---------- 사다리 타기 ---------- */
  function ladder() {
    let who = [], rungs = [], ends = [], shown = [];
    const ROWS = 9, W = 64, TOP = 46, STEP = 34, H = TOP + STEP * (ROWS + 1);
    const make = () => {
      who = names(8); const n = who.length; shown = who.map(() => false);
      rungs = Array.from({ length: ROWS }, () => { const r = []; for (let c = 0; c < n - 1; c++) if (!r.includes(c - 1) && Math.random() < .5) r.push(c); return r; });
      for (let c = 0; c < n - 1; c++) if (!rungs.some(r => r.includes(c))) { const row = rungs[rand(ROWS)]; if (!row.includes(c - 1) && !row.includes(c + 1)) row.push(c); }
      const hits = Math.min(opt.hits, n - 1); ends = mix(who.map((_, i) => i < hits ? '걸림' : '통과'));
    };
    const walk = c => { const pts = [[c, 0]]; for (let r = 0; r < ROWS; r++) { const y = r + 1; pts.push([c, y]); if (rungs[r].includes(c)) { c++; pts.push([c, y]); } else if (rungs[r].includes(c - 1)) { c--; pts.push([c, y]); } } pts.push([c, ROWS + 1]); return { end: c, pts: pts }; };
    const X = c => 32 + c * W, Y = y => TOP + y * STEP;
    const draw = () => {
      const n = who.length, width = 64 + (n - 1) * W; let g = '';
      for (let c = 0; c < n; c++) g += '<line x1="' + X(c) + '" y1="' + Y(0) + '" x2="' + X(c) + '" y2="' + Y(ROWS + 1) + '" stroke="#F3F7F1" stroke-width="4" stroke-linecap="round" opacity=".85"/>';
      rungs.forEach((r, i) => r.forEach(c => { g += '<line x1="' + X(c) + '" y1="' + Y(i + 1) + '" x2="' + X(c + 1) + '" y2="' + Y(i + 1) + '" stroke="#F3F7F1" stroke-width="4" stroke-linecap="round" opacity=".85"/>'; }));
      stage.innerHTML = '<h2>사다리 타기</h2><p class="mini-lead">이름을 누르면 사다리를 타고 내려가요. 누가 걸릴지는 내려가 봐야 알아요.</p>' + chips('hits', [[1, '한 명 걸림'], [2, '두 명 걸림']], opt.hits)
        + '<div class="ladder"><div class="ladder-in" style="width:' + width + 'px"><div class="ladder-top">' + who.map((w, i) => '<button type="button" data-lad="' + i + '" style="left:' + X(i) + 'px;border-color:' + COL[i % 9] + '">' + esc(w.slice(0, 4)) + '</button>').join('') + '</div>'
        + '<svg viewBox="0 0 ' + width + ' ' + (H + 6) + '" width="' + width + '" height="' + (H + 6) + '" id="lad-svg" aria-hidden="true">' + g + '</svg>'
        + '<div class="ladder-end">' + who.map((_, i) => '<span data-end="' + i + '" style="left:' + X(i) + 'px">?</span>').join('') + '</div></div></div>'
        + '<p class="mini-result" id="lad-out" aria-live="polite">&nbsp;</p><div class="actions"><button class="btn line" type="button" data-m="all">모두 열기</button><button class="btn line" type="button" data-m="again">다시 섞기</button></div>';
    };
    const reveal = (i, quiet) => {
      if (shown[i]) return; shown[i] = true;
      const w = walk(i), svg = document.getElementById('lad-svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      p.setAttribute('points', w.pts.map(q => X(q[0]) + ',' + Y(q[1])).join(' ')); p.setAttribute('fill', 'none'); p.setAttribute('stroke', COL[i % 9]); p.setAttribute('stroke-width', 6); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p); const len = p.getTotalLength(), dur = quiet || window.__miniFast ? 0 : 1300;
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len; void p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset ' + dur + 'ms linear'; p.style.strokeDashoffset = 0;
      setTimeout(() => { const e = stage.querySelector('[data-end="' + w.end + '"]'); if (!e) return; e.textContent = ends[w.end]; e.classList.add(ends[w.end] === '걸림' ? 'hit' : 'ok'); if (!quiet) { document.getElementById('lad-out').textContent = who[i] + ' · ' + ends[w.end] + (ends[w.end] === '걸림' ? '!' : ''); if (ends[w.end] === '걸림') { beep(300, .3, 'sawtooth', .2, 120); buzz([150, 60, 250]); } else beep(800, .12, 'triangle', .15); } }, dur + 30);
    };
    act = a => { if (a === 'all') { who.forEach((_, i) => reveal(i, true)); if (SUL.track) SUL.track('mini_play', { mini: 'ladder' }); } else if (a === 'again') { make(); draw(); } };
    lad = i => reveal(i, false);
    redraw = () => { make(); draw(); }; make(); draw();
  }

  /* ---------- 봉투 뽑기 ---------- */
  // 어른이 봉투에 넣을 것을 적어 두면, 섞어서 번호만 보여 줍니다. 한 사람씩 하나를 골라 엽니다. 적은 내용은 이 휴대폰에만 남습니다.
  const ENV_SETS = {
    money: ['천 원', '천 원', '이천 원', '오천 원', '만 원', '덕담 한마디 듣기', '어깨 주무르기 열 번', '꽝! 대신 안아 주기'],
    mission: ['덕담 한마디 하기', '어깨 주무르기 열 번', '노래 한 소절', '설거지 돕기', '가족사진 찍어 주기', '칭찬 세 가지 말하기', '윷 던지기 시범', '꽝! 한 번 더 뽑기']
  };
  const envClean = t => String(t).split('\n').map(x => x.trim().slice(0, 20)).filter(Boolean).slice(0, 12);
  function envelope() {
    let items = []; try { const v = JSON.parse(get('sulgame-envelopes', '[]')); if (Array.isArray(v)) items = envClean(v.join('\n')); } catch (e) { items = []; }
    let editing = items.length < 2, deck = [], opened = [], last = -1, draft = (items.length ? items : ENV_SETS.money).join('\n'), msg = '';
    const shuffle = () => { deck = mix(items); opened = []; last = -1; };
    const draw = () => {
      if (editing) {
        stage.innerHTML = '<h2>봉투 뽑기</h2><p class="mini-lead">봉투에 넣을 것을 한 줄에 하나씩 적어요. 세뱃돈 금액이나 미션, 무엇이든 좋아요. 적는 동안에는 화면을 가려 주세요.</p>'
          + '<div class="modes"><button class="chip" type="button" data-m="set-money">세뱃돈 섞은 보기</button><button class="chip" type="button" data-m="set-mission">미션만 보기</button></div>'
          + '<textarea class="env-edit" id="env-text" rows="9" maxlength="300" aria-label="봉투에 넣을 것, 한 줄에 하나씩">' + esc(draft) + '</textarea>'
          + '<p class="mini-lead env-msg" id="env-msg" aria-live="polite">' + esc(msg || '봉투는 두 개부터 열두 개까지, 한 줄은 스무 자까지예요.') + '</p>'
          + '<button class="btn p-wide" type="button" data-m="env-start">봉투 섞어서 시작</button>';
        return;
      }
      const left = deck.length - opened.length;
      stage.innerHTML = '<h2>봉투 뽑기</h2><p class="mini-lead">' + (left ? '한 사람씩 봉투 하나를 골라 눌러요. 남은 봉투 ' + left + '개.' : '봉투를 모두 열었어요.') + '</p>'
        + '<p class="mini-result" id="env-out" aria-live="polite">' + (last >= 0 ? esc(deck[last]) : '&nbsp;') + '</p>'
        + '<div class="env-grid">' + deck.map((t, i) => opened.includes(i)
          ? '<div class="env open' + (i === last ? ' now' : '') + '"><span>' + esc(t) + '</span></div>'
          : '<button class="env" type="button" data-m="env-' + i + '" aria-label="' + (i + 1) + '번 봉투 열기"><b>' + (i + 1) + '</b></button>').join('') + '</div>'
        + '<div class="actions"><button class="btn line" type="button" data-m="env-again">다시 섞기</button><button class="btn line" type="button" data-m="env-edit">내용 고치기</button></div>';
    };
    act = a => {
      const ta = document.getElementById('env-text');
      if (a === 'set-money' || a === 'set-mission') { draft = ENV_SETS[a.slice(4)].join('\n'); msg = ''; draw(); }
      else if (a === 'env-start') {
        const list = envClean(ta ? ta.value : draft); draft = ta ? ta.value : draft;
        if (list.length < 2) { msg = '봉투가 두 개는 있어야 해요. 한 줄에 하나씩 적어 주세요.'; draw(); return; }
        items = list; msg = ''; try { localStorage.setItem('sulgame-envelopes', JSON.stringify(items)); } catch (e) { /* 저장하지 못해도 이번 판은 됩니다 */ }
        editing = false; shuffle(); draw(); beep(660, .1, 'triangle', .12);
      }
      else if (a === 'env-again') { shuffle(); draw(); beep(520, .08, 'triangle', .1); }
      else if (a === 'env-edit') { editing = true; draft = items.join('\n'); draw(); }
      else if (/^env-\d+$/.test(a)) { const i = +a.slice(4); if (i < deck.length && !opened.includes(i)) { opened.push(i); last = i; draw(); beep(880, .14, 'triangle', .15); buzz(70); } }
    };
    redraw = null; if (!editing) shuffle(); draw();
  }

  /* ---------- 당번 정하기 ---------- */
  // 사람과 할 일을 적으면 섞어서 나눠 줍니다. 할 일이 사람보다 적으면 남는 사람은 쉬고, 많으면 돌아가며 하나씩 더 맡습니다. 적은 내용은 이 휴대폰에만 남습니다.
  const CHORES = ['설거지', '청소기 돌리기', '걸레질', '화장실 청소', '분리수거', '빨래 개기', '창문 닦기', '상 차리기', '신발장 정리', '먼지 털기', '쓰레기 버리기'];
  const REST = '쉬기';
  const dutyClean = (t, n) => String(t).split('\n').map(x => x.trim().slice(0, n)).filter(Boolean).slice(0, 12);
  function duty() {
    let people = [], tasks = [];
    try { const v = JSON.parse(get('sulgame-duty', '{}')); if (v && Array.isArray(v.people) && Array.isArray(v.tasks)) { people = dutyClean(v.people.join('\n'), 8); tasks = dutyClean(v.tasks.join('\n'), 14); } } catch (e) { people = []; tasks = []; }
    let editing = people.length < 2 || !tasks.length, dp = (people.length ? people : ['엄마', '아빠', '첫째', '둘째']).join('\n'), dt = (tasks.length ? tasks : ['설거지']).join('\n'), msg = '', deal = [], shown = [], last = -1;
    const share = () => {   // 사람마다 맡을 일 목록
      const order = mix(people.map((_, i) => i)), got = people.map(() => []);
      mix(tasks).forEach((t, k) => got[order[k % people.length]].push(t));
      deal = got.map(g => g.length ? g.join(', ') : REST); shown = []; last = -1;
    };
    const draw = () => {
      if (editing) {
        stage.innerHTML = '<h2>당번 정하기</h2><p class="mini-lead">설거지 당번, 대청소 역할, 심부름. 사람과 할 일을 한 줄에 하나씩 적으면 섞어서 나눠 드려요.</p>'
          + '<div class="modes"><button class="chip" type="button" data-m="duty-one">한 명만 걸리기</button><button class="chip" type="button" data-m="duty-rest">한 명만 쉬기</button><button class="chip" type="button" data-m="duty-all">모두 하나씩</button></div>'
          + '<div class="duty-cols"><label><span>사람</span><textarea class="env-edit duty-edit" id="duty-people" rows="6" maxlength="120" aria-label="사람, 한 줄에 한 명씩">' + esc(dp) + '</textarea></label>'
          + '<label><span>할 일</span><textarea class="env-edit duty-edit" id="duty-tasks" rows="6" maxlength="200" aria-label="할 일, 한 줄에 하나씩">' + esc(dt) + '</textarea></label></div>'
          + '<p class="mini-lead env-msg" id="duty-msg" aria-live="polite">' + esc(msg || '할 일이 사람보다 적으면 남는 사람은 쉬어요. 많으면 돌아가며 하나씩 더 맡아요.') + '</p>'
          + '<button class="btn p-wide" type="button" data-m="duty-start">섞어서 정하기</button>';
        return;
      }
      const left = people.length - shown.length;
      stage.innerHTML = '<h2>당번 정하기</h2><p class="mini-lead">' + (left ? '자기 이름을 눌러 확인해요. 남은 사람 ' + left + '명.' : '모두 정해졌어요. 바꾸기 없기!') + '</p>'
        + '<p class="mini-result" id="duty-out" aria-live="polite">' + (last >= 0 ? esc(people[last] + ' · ' + deal[last]) : '&nbsp;') + '</p>'
        + '<div class="duty-list">' + people.map((n, i) => shown.includes(i)
          ? '<div class="duty open' + (deal[i] === REST ? ' rest' : '') + (i === last ? ' now' : '') + '"><b>' + esc(n) + '</b><span>' + esc(deal[i]) + '</span></div>'
          : '<button class="duty" type="button" data-m="duty-' + i + '" aria-label="' + esc(n) + ' 확인하기"><b>' + esc(n) + '</b><span>눌러서 확인</span></button>').join('') + '</div>'
        + '<div class="actions">' + (left ? '<button class="btn line" type="button" data-m="duty-show">한 번에 보기</button>' : '') + '<button class="btn line" type="button" data-m="duty-again">다시 정하기</button><button class="btn line" type="button" data-m="duty-edit">고치기</button></div>';
    };
    const read = () => { const a = document.getElementById('duty-people'), b = document.getElementById('duty-tasks'); if (a) dp = a.value; if (b) dt = b.value; };
    act = a => {
      if (a === 'duty-one' || a === 'duty-rest' || a === 'duty-all') {
        read(); const n = Math.max(2, dutyClean(dp, 8).length);
        dt = (a === 'duty-one' ? ['설거지'] : CHORES.slice(0, a === 'duty-rest' ? n - 1 : n)).join('\n'); msg = ''; draw();
      }
      else if (a === 'duty-start') {
        read(); const pl = dutyClean(dp, 8), tl = dutyClean(dt, 14);
        if (pl.length < 2) { msg = '사람은 두 명부터예요. 한 줄에 한 명씩 적어 주세요.'; draw(); return; }
        if (!tl.length) { msg = '할 일을 하나는 적어 주세요.'; draw(); return; }
        people = pl; tasks = tl; msg = ''; try { localStorage.setItem('sulgame-duty', JSON.stringify({ people: people, tasks: tasks })); } catch (e) { /* 저장하지 못해도 이번 판은 됩니다 */ }
        editing = false; share(); draw(); beep(660, .1, 'triangle', .12); if (SUL.track) SUL.track('mini_play', { mini: 'duty' });
      }
      else if (a === 'duty-again') { share(); draw(); beep(520, .08, 'triangle', .1); }
      else if (a === 'duty-edit') { editing = true; dp = people.join('\n'); dt = tasks.join('\n'); draw(); }
      else if (a === 'duty-show') { shown = people.map((_, i) => i); last = -1; draw(); beep(880, .14, 'triangle', .15); }
      else if (/^duty-\d+$/.test(a)) { const i = +a.slice(5); if (i < people.length && !shown.includes(i)) { shown.push(i); last = i; draw(); if (deal[i] === REST) beep(880, .14, 'triangle', .15); else { beep(300, .25, 'sawtooth', .16, 120); buzz([120, 50, 160]); } } }
    };
    redraw = null; if (!editing) share(); draw();
  }

  let act = () => {}, redraw = null, lad = () => {};
  const GAMES = { bomb: bomb, finger: finger, wheel: wheel, dice: dice, ladder: ladder, envelope: envelope, duty: duty };
  function open(k) { if (!GAMES[k]) return; stop(); stop = () => {}; redraw = null; kind = k; box.hidden = false; box.dataset.kind = k; box.classList.remove('boom', 'ticking'); document.body.classList.add('mini-on'); GAMES[k](); hold(true); box.scrollTop = 0; if (location.hash !== '#' + k) history.replaceState(null, '', '#' + k); }
  function close() { stop(); stop = () => {}; kind = ''; box.hidden = true; box.classList.remove('boom', 'ticking'); document.body.classList.remove('mini-on'); stage.innerHTML = ''; hold(false); history.replaceState(null, '', location.pathname); }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-mini]'); if (o) { e.preventDefault(); open(o.dataset.mini); return; }
    if (box.hidden) return;
    if (e.target.closest('#mini-close')) { close(); return; }
    const c = e.target.closest('[data-opt]'); if (c) { const k = c.dataset.opt; opt[k] = /^\d+$/.test(c.dataset.v) ? +c.dataset.v : c.dataset.v; if (redraw) redraw(); else c.parentNode.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c)); return; }
    const l = e.target.closest('[data-lad]'); if (l) { lad(+l.dataset.lad); return; }
    const m = e.target.closest('[data-m]'); if (m) act(m.dataset.m);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !box.hidden) hold(true); });
  const fromHash = () => { const h = location.hash.slice(1); if (GAMES[h] && h !== kind) open(h); };
  window.addEventListener('hashchange', fromHash); fromHash();
})();
