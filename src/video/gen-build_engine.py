"""공용 장면 엔진: 두부 게임 장면의 그리기 코드에 '대본만 바꿔 끼우는' 재생기를 붙인다. 결과는 engine.html"""
import pathlib
src = pathlib.Path('/home/claude/sulgame/src/video/tofu-scene.html').read_text(encoding='utf-8').split('\n')
head = '\n'.join(src[:313])
head = head.replace('const bubbles = [makeBubble(), makeBubble(), makeBubble()];', 'const bubbles = [0, 1, 2, 3, 4, 5].map(makeBubble);')
head = head.replace('const stamps = [makeStamp(), makeStamp()];', 'const stamps = [makeStamp(), makeStamp(), makeStamp()];')
assert 'const bubbles = [0, 1' in head and 'makeStamp(), makeStamp(), makeStamp()' in head
ENGINE = r'''
/* ---------- 공용 재생기: window.setScript(대본) 뒤에 renderAt(초) ---------- */
const CUTS = [0, 3, 6, 9, 13, 17, 20];
const ORDER = CAST.map(c => c.key);
const X = Object.fromEntries(CAST.map(c => [c.key, c.x]));
const lookAt = (key, target) => [clamp((X[target] - X[key]) / 60, -9, 9), 0];
const span = (t, t0, t1, i = .22, o = .22) => (t < t0 || t > t1 ? 0 : Math.min(easeOut(prog(t, t0, i)), 1 - easeInOut(prog(t, t1 - o, o))));
const pop = (t, t0, t1) => t < t0 || t > t1 ? 0 : Math.min(prog(t, t0, .24), 1 - prog(t, t1 - .14, .14));
const who = w => w === 'all' ? ORDER : Array.isArray(w) ? w : [w];
// 글자 폭에 맞춰 크기를 줄인다
let fitEpoch = 0;
function fit(node, str, size, max) { const key = fitEpoch + '|' + str + '|' + size + '|' + max; if (node._fk === key) return node._fv; node._fk = key; node._fv = fit0(node, str, size, max); return node._fv; }
// 폭은 늘 제 크기인 자로 잰다. 튀어나오는 동작 중인 글자는 줄어든 상태라 폭이 틀리게 나온다
const ruler = el('text', { visibility: 'hidden', x: 0, y: 0 }, fx);
function measure(node, str, size) { const c = node.getAttribute('class'); if (c) ruler.setAttribute('class', c); else ruler.removeAttribute('class'); ruler.setAttribute('font-size', size); ruler.textContent = str; return ruler.getComputedTextLength(); }
function fit0(node, str, size, max) { node.textContent = str; node.setAttribute('font-size', size); const w = measure(node, str, size); if (w > max) { size = size * max / w; node.setAttribute('font-size', size); return [max, size]; } return [w, size]; }
// 위쪽 알림판: 주제, 제시어, 숫자
const board = el('g', { opacity: 0 }, fx);
const boardRect = el('rect', { rx: 34, fill: '#FFFDF8', stroke: '#F2B826', 'stroke-width': 10, filter: 'url(#sh)' }, board);
const boardTagBg = el('rect', { rx: 24, height: 48, fill: '#1E5A43' }, board);
const boardTag = el('text', { class: 'plex', 'text-anchor': 'middle', 'font-size': 30, fill: '#F3F7F1' }, board);
const boardText = el('text', { 'text-anchor': 'middle', 'font-size': 72, fill: '#16211B' }, board);
function setBoard(str, tag, k) {
  if (k <= 0) { board.setAttribute('opacity', 0); return; }
  const [w, fs] = fit(boardText, str, 72, 880); const bw = Math.max(260, w + 110);
  boardRect.setAttribute('x', -bw / 2); boardRect.setAttribute('y', -62); boardRect.setAttribute('width', bw); boardRect.setAttribute('height', 124);
  boardText.setAttribute('y', fs * .35);
  if (tag) { boardTag.textContent = tag; const tw = measure(boardTag, tag, 30) + 44; boardTagBg.setAttribute('x', -tw / 2); boardTagBg.setAttribute('y', -92); boardTagBg.setAttribute('width', tw); boardTag.setAttribute('y', -58); boardTagBg.setAttribute('opacity', 1); boardTag.setAttribute('opacity', 1); }
  else { boardTagBg.setAttribute('opacity', 0); boardTag.setAttribute('opacity', 0); }
  board.setAttribute('transform', `translate(540 286) scale(${backOut(clamp(k, 0, 1))})`); board.setAttribute('opacity', clamp(k * 3, 0, 1));
}
// 말풍선: 겹치면 한 줄 위로 올린다
function drawBubble(b, ax, by, str, k, big, tail, rowUp) {
  const fs0 = big ? 96 : 62, hgt = big ? 138 : 118;
  const [tw, fs] = fit(b.text, str, fs0, 900); const w = Math.max(150, tw + 84);
  const cx = clamp(ax, w / 2 + 24, 1056 - w / 2);
  b.rect.setAttribute('x', -w / 2); b.rect.setAttribute('y', -hgt); b.rect.setAttribute('width', w); b.rect.setAttribute('height', hgt);
  const tx = clamp(ax - cx, -w / 2 + 50, w / 2 - 50);
  b.tail.setAttribute('d', tail ? `M${tx - 24} -6 L${tx} ${30 + rowUp} L${tx + 24} -6 Z` : '');
  b.text.setAttribute('y', -hgt / 2 + fs * .34);
  b.g.setAttribute('transform', `translate(${cx} ${by}) scale(${Math.min(backOut(clamp(k, 0, 1)), 1.04)})`); b.g.setAttribute('opacity', clamp(k * 3, 0, 1));
  return [cx - w / 2, cx + w / 2];
}
function setLabelFit(L, o, text, k, hot) {
  if (k <= 0) { L.g.setAttribute('opacity', 0); return; }
  const [tw] = fit(L.t, text, 44, 150); const w = Math.max(104, tw + 52);
  L.r.setAttribute('x', -w / 2); L.r.setAttribute('width', w);
  L.r.setAttribute('fill', hot ? '#D62A2A' : '#F2B826'); L.t.setAttribute('fill', hot ? '#FFFDF8' : '#2A2203');
  L.g.setAttribute('transform', `translate(${o.c.x} ${o.topY - 46}) scale(${k > 1 ? k : backOut(clamp(k, 0, 1))})`); L.g.setAttribute('opacity', clamp(k * 3, 0, 1));
}
// 손에 든 물건: 병뚜껑, 휴대폰, 카드, 잔, 윷
const tokLayer = el('g', {}, fx);
function makeToken(kind) {
  const g = el('g', { opacity: 0, filter: 'url(#sh)' }, tokLayer);
  if (kind === 'cap') { el('circle', { r: 40, fill: '#C9CED6' }, g); el('circle', { r: 40, fill: 'none', stroke: '#8C9097', 'stroke-width': 7, 'stroke-dasharray': '7 7' }, g); el('circle', { r: 25, fill: '#2B5FA8' }, g); el('path', { d: 'M30 -28 q26 -22 14 -52 q-8 -18 6 -30', fill: 'none', stroke: '#C9CED6', 'stroke-width': 8, 'stroke-linecap': 'round' }, g); }
  else if (kind === 'phone') { el('rect', { x: -40, y: -70, width: 80, height: 140, rx: 15, fill: '#16211B' }, g); el('rect', { x: -32, y: -58, width: 64, height: 110, rx: 7, fill: '#FFFDF8' }, g); el('rect', { x: -22, y: -42, width: 44, height: 56, rx: 7, fill: '#D62A2A' }, g); el('rect', { x: -22, y: 24, width: 44, height: 9, rx: 4, fill: '#C9CED6' }, g); }
  else if (kind === 'card') { el('rect', { x: -44, y: -58, width: 88, height: 116, rx: 13, fill: '#FFFDF8', stroke: '#D62A2A', 'stroke-width': 10 }, g); el('text', { 'text-anchor': 'middle', y: 22, 'font-size': 64, fill: '#D62A2A' }, g).textContent = '?'; }
  else if (kind === 'cup') { el('path', { d: 'M-46 -62 L46 -62 L36 62 L-36 62 Z', fill: '#DDEAF0', opacity: .5, stroke: '#F4FAFC', 'stroke-width': 6, 'stroke-linejoin': 'round' }, g); el('path', { d: 'M-42 -8 L42 -8 L36 62 L-36 62 Z', fill: '#F2B826', opacity: .8 }, g); el('path', { d: 'M-17 -30 L17 -30 L13 6 L-13 6 Z', fill: '#F4FAFC', opacity: .9, stroke: '#fff', 'stroke-width': 3 }, g); }
  else if (kind === 'yut') { [-36, -12, 12, 36].forEach((x, i) => { el('rect', { x: x - 10, y: -62, width: 20, height: 124, rx: 10, fill: i === 3 ? '#8A5A2E' : '#D9A56C', stroke: '#6E4424', 'stroke-width': 4, transform: `rotate(${(i - 1.5) * 9} ${x} 0)` }, g); }); }
  else if (kind === 'ecup') { el('path', { d: 'M-46 -62 L46 -62 L36 62 L-36 62 Z', fill: '#DDEAF0', opacity: .62, stroke: '#F4FAFC', 'stroke-width': 6, 'stroke-linejoin': 'round' }, g); el('path', { d: 'M-28 -40 L-22 40', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .9 }, g); }
  else if (kind === 'coin') { el('circle', { r: 36, fill: '#F2B826', stroke: '#8A6410', 'stroke-width': 6 }, g); el('circle', { r: 25, fill: 'none', stroke: '#B8860B', 'stroke-width': 4 }, g); el('path', { d: 'M-4 -13 H4 V13 M-6 13 H12', fill: 'none', stroke: '#8A6410', 'stroke-width': 6, 'stroke-linecap': 'round' }, g); }
  else if (kind === 'tissue') { el('path', { d: 'M-58 -30 Q-28 -50 4 -34 T60 -36 Q50 2 62 34 Q28 24 0 38 T-60 32 Q-50 2 -58 -30 Z', fill: '#FFFFFF', stroke: '#C9D3DA', 'stroke-width': 5, 'stroke-linejoin': 'round' }, g); el('path', { d: 'M-30 -18 Q-20 4 -32 22 M8 -20 Q18 2 6 24', fill: 'none', stroke: '#DCE4E9', 'stroke-width': 5, 'stroke-linecap': 'round' }, g); }
  else if (kind === 'snack') { el('circle', { r: 36, fill: '#D9A05B', stroke: '#8A5A2E', 'stroke-width': 5 }, g); [[-13, -10], [12, -14], [0, 6], [-15, 15], [16, 12]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 5.5, fill: '#6B4022' }, g)); }
  else if (kind === 'tower') { [[0, 60], [0, 14], [0, -32], [0, -78]].forEach(([x, y], i) => { el('path', { d: `M${-24 + x} ${y - 22} H${24 + x} L${34 + x} ${y + 22} H${-34 + x} Z`, fill: i % 2 ? '#D62A2A' : '#FFFDF8', stroke: '#2A2220', 'stroke-width': 5, 'stroke-linejoin': 'round' }, g); }); }
  else if (kind === 'fist') { el('ellipse', { rx: 44, ry: 38, fill: '#F6D7B8', stroke: '#2A2220', 'stroke-width': 5 }, g); el('path', { d: 'M-22 -14 V8 M-4 -18 V8 M14 -14 V8', stroke: '#2A2220', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }, g); }
  return { g, kind };
}
const tokens = ['cap', 'phone', 'card', 'cup', 'yut', 'fist', 'ecup', 'coin', 'tissue', 'snack', 'tower'].reduce((m, k) => (m[k] = makeToken(k), m), {});
// 눕혀서 돌리는 병
const spinG = el('g', { opacity: 0 }, table);
const spinB = el('g', {}, spinG);
el('path', { d: 'M-110 -26 L30 -26 C56 -26 62 -12 86 -12 L120 -12 L120 12 L86 12 C62 12 56 26 30 26 L-110 26 Z', fill: linear('#3E8A4E', '#2A6638') }, spinB);
el('rect', { x: 118, y: -14, width: 14, height: 28, rx: 5, fill: '#2A6638' }, spinB);

fx.insertBefore(arrow, bubbles[0].g);   // 화살표는 말풍선 뒤로
let SC = null, EVENTS = [];
window.setScript = function (s) {
  SC = Object.assign({ bubbles: [], labels: [], boards: [], passes: [], stands: [], ears: [], carrots: [], shocks: [], cheers: [], raises: [], laughs: [], faces: [], turns: [], toks: [], chant: null, spin: null, losers: [], failAt: 15.6 }, s);
  if (typeof SC.losers === 'string') SC.losers = [SC.losers];
  bottle.setAttribute('opacity', SC.spin || SC.noBottle || SC.kid ? 0 : 1);
  // 아이와 함께 하는 게임은 병과 잔 없이 빈 탁자로 그립니다.
  [...table.children].forEach(c => { if (c.tagName === 'g' && c.querySelector(':scope > ellipse[rx="24"]')) c.setAttribute('opacity', SC.kid ? 0 : 1); });
  { const bgRect = document.querySelector('svg rect'); if (bgRect) bgRect.setAttribute('fill', SC.bg ? linear(SC.bg[0], SC.bg[1]) : (bgRect.dataset.base || (bgRect.dataset.base = bgRect.getAttribute('fill')))); }   // 게임 종류별 배경색
  // 소리 이벤트를 대본에서 뽑는다
  const ev = [];
  if (SC.chant) ev.push([SC.chant[0], 'up']);
  SC.bubbles.forEach(b => ev.push([b[2], b[4] ? 'up' : 'pop']));
  SC.passes.forEach(p => ev.push([p[2], 'tick']));
  SC.stands.forEach(p => ev.push([p[1], 'up']));
  SC.boards.forEach(p => ev.push([p[1], 'whoosh']));
  SC.shocks.forEach(p => ev.push([p[1], 'oops']));
  SC.toks.forEach(p => { if (p[1] !== p[2]) ev.push([p[3], 'whoosh']); });
  if (SC.spin) ev.push([SC.spin[0], 'whoosh'], [SC.spin[1], 'tick']);
  SC.laughs.forEach(p => ev.push([p[1], 'laugh']));
  if (!SC.soft) ev.push([SC.failAt, 'oops'], [16.15, 'stamp'], [16.35, 'laugh']);
  ev.push([17.45, 'card'], [18.15, 'ding'], [18.5, 'laugh']);
  EVENTS = ev.filter(e => e[0] < 19.6).sort((a, b) => a[0] - b[0]);
  // 같은 순간에 겹치는 소리는 하나만
  EVENTS = EVENTS.filter((e, i) => i === 0 || e[0] - EVENTS[i - 1][0] > .12 || e[1] !== EVENTS[i - 1][1]);
  window.EVENTS = EVENTS;
};
window.renderAt = function (t) {
  const cut = Math.max(0, CUTS.findIndex((c, i) => t >= c && t < CUTS[i + 1]));
  const st = {}, L = SC.losers, F = SC.failAt;
  CAST.forEach((c, i) => { st[c.key] = { s: 0, bounce: 3 * Math.sin(t * 2.4 + i * 1.3) + 3, mouth: 'smile', eyes: 'open', look: [0, 0], armL: 14, armR: 14, squash: 0 }; });
  CAST.forEach((c, i) => { if ((t + i * 1.37) % 4.3 < .12) st[c.key].eyes = 'closed'; });
  const everyoneLooks = (target, from, to) => { if (t >= from && t < to) CAST.forEach(c => { if (c.key !== target) st[c.key].look = lookAt(c.key, target); }); };
  const laugh = (keys, from, to) => { if (t >= from && t < to) keys.forEach((k, i) => { st[k].mouth = 'laugh'; st[k].eyes = 'closed'; st[k].bounce += 10 * Math.abs(Math.sin((t - from) * 9 + i)); }); };
  // 다 같이 구호
  if (SC.chant) { const [c0, c1] = SC.chant; if (t >= c0 && t < c1) CAST.forEach((c, i) => { st[c.key].bounce += 9 * Math.abs(Math.sin((t - c0) * 6.3)); const k = span(t, c0, c1); st[c.key].armL = lerp(14, 70 + 20 * Math.sin(t * 6.3 + i), k); st[c.key].armR = lerp(14, 70 - 20 * Math.sin(t * 6.3 + i), k); st[c.key].mouth = 'open'; }); }
  SC.bubbles.forEach(([key, , t0, t1]) => { if (t < t0 || t >= t1) return; const talk = Math.sin((t - t0) * 14) > -.3; if (key === 'all') { if (talk) ORDER.forEach(k => { st[k].mouth = 'open'; }); } else { if (talk) st[key].mouth = 'open'; everyoneLooks(key, t0, t1); } });
  SC.stands.forEach(([key, t0, t1]) => who(key).forEach(kk => { const k = span(t, t0, t1, .25, .35); if (k > 0) { st[kk].s = k; st[kk].armL = lerp(14, 40, k); st[kk].armR = lerp(14, 40, k); } }));
  SC.ears.forEach(([key, t0, t1]) => { const k = span(t, t0, t1); if (k > 0) { const w = 10 * Math.sin((t - t0) * 11); st[key].armL = lerp(14, 163 + w, k); st[key].armR = lerp(14, 163 - w, k); st[key].bounce += 6 * k * Math.abs(Math.sin((t - t0) * 5.5)); } });
  SC.cheers.forEach(([key, t0, t1]) => who(key).forEach((kk, i) => { const k = span(t, t0, t1); if (k > 0) { const w = Math.sin((t - t0) * 12 + i); st[kk].armL = lerp(14, 122 + 18 * w, k); st[kk].armR = lerp(14, 122 - 18 * w, k); st[kk].bounce += 6 * k * Math.abs(w); } }));
  SC.raises.forEach(([key, t0, t1, side]) => who(key).forEach(kk => { const k = span(t, t0, t1, .16, .22); if (k > 0) { st[kk][side === 'L' ? 'armL' : 'armR'] = lerp(14, 158 + 5 * Math.sin((t - t0) * 10), k); st[kk].bounce += 5 * k; } }));
  let arrowK = 0, arrowFrom = null, arrowTo = null;
  SC.passes.forEach(([key, to, t0, t1, noArrow]) => {
    const k = span(t, t0, t1, .25, .25); if (k <= 0) return;
    const right = X[to] > X[key];
    st[key][right ? 'armR' : 'armL'] = lerp(14, 104 + 6 * Math.sin((t - t0) * 9), k); st[key][right ? 'armL' : 'armR'] = lerp(14, 60, k);
    st[key].tilt = (right ? 7 : -7) * k; st[key].look = lookAt(key, to);
    if (!noArrow) { st[to].eyes = t > t0 + .4 ? 'wide' : st[to].eyes; st[to].look = lookAt(to, key); }
    if (!noArrow && Math.abs(X[to] - X[key]) >= 260 && t <= t1 - .18) { arrowK = prog(t, t0 + .15, .5); arrowFrom = chars[key]; arrowTo = chars[to]; }
  });
  SC.carrots.forEach(([key, t0, t1]) => { const k = span(t, t0, t1); if (k > 0) { const w = Math.sin((t - t0) * 10); st[key].armL = lerp(14, 128 + 16 * w, k); st[key].armR = lerp(14, 128 - 16 * w, k); st[key].bounce += 5 * k * Math.abs(w); } });
  SC.shocks.forEach(([key, t0, t1]) => who(key).forEach(kk => { const k = span(t, t0, t1, .16, .22); if (k > 0) { const w = 7 * Math.sin((t - t0) * 16); st[kk].armL = lerp(14, 158 + w, k); st[kk].armR = lerp(14, 158 - w, k); st[kk].eyes = 'wide'; st[kk].mouth = 'shock'; st[kk].bounce += 9 * k * Math.abs(Math.sin((t - t0) * 7)); } }));
  SC.turns.forEach(([key, dir, t0, t1]) => { const k = span(t, t0, t1, .12, .25); if (k > 0) { st[key].tilt = 16 * dir * k; st[key].look = [9 * dir * k, 0]; } });
  SC.faces.forEach(([key, t0, t1, eyes, mouth, sweat]) => { if (t >= t0 && t < t1) who(key).forEach(kk => { if (eyes) st[kk].eyes = eyes; if (mouth) st[kk].mouth = mouth; if (sweat) st[kk].sweat = .9; }); });
  SC.laughs.forEach(([keys, t0, t1]) => laugh(keys === 'all' ? ORDER : keys === 'others' ? ORDER.filter(x => !L.includes(x)) : keys, t0, t1));
  // 걸리는 순간과 벌칙 카드: 모든 영상이 같은 흐름
  if (!SC.soft) L.forEach(k => {
    if (t >= F && t < 17) { st[k].eyes = 'wide'; st[k].mouth = t < F + .5 ? 'open' : 'shock'; st[k].sweat = clamp((t - F) * 3, 0, .9); st[k].shake = 5 * Math.sin(t * 40) * (1 - prog(t, F, .5)); const a = span(t, F + .05, 16.95); st[k].armL = Math.max(st[k].armL, lerp(14, 110, a)); st[k].armR = Math.max(st[k].armR, lerp(14, 110, a)); }
    if (t >= 15.95 && t < 17) { st[k].ring = clamp((t - 15.95) * 4, 0, 1); st[k].ringPulse = Math.sin((t - 15.95) * 8); }
  });
  if (L.length) {
    const L0 = L[0], rest = ORDER.filter(x => !L.includes(x));
    if (t >= 15.95 && t < 18.2) CAST.forEach(c => { if (!L.includes(c.key)) st[c.key].look = lookAt(c.key, L0); });
    if (!SC.soft) laugh(rest, 16.25, 16.95);
    if (!SC.soft) L.forEach(k => { if (t >= 17 && t < 18.6) { st[k].mouth = 'sad'; st[k].sweat = .9; st[k].tilt = 5; } if (t >= 18.6) { st[k].mouth = 'laugh'; st[k].eyes = 'closed'; st[k].sweat = .9; } });
    st[L0].armR = Math.max(st[L0].armR, lerp(14, 80, easeOut(prog(t, 17.2, .3)) * (1 - easeInOut(prog(t, 18, .3)))));
    laugh(rest, 18.3, 20);
  }
  CAST.forEach(c => setChar(chars[c.key], st[c.key]));
  CAST.forEach(c => { let k = 0, w = 0; SC.ears.concat(SC.shocks).forEach(([key, t0, t1]) => { if (who(key).includes(c.key)) { const v = span(t, t0, t1, .16, .22); if (v > k) { k = v; w = 7 * Math.sin((t - t0) * 16); } } }); setPaws(chars[c.key], k, w); });
  // 이름표
  let up = 0;
  CAST.forEach((c, i) => { let k = 0, text = '', hot = false; SC.labels.forEach(([key, tx, t0, t1, h]) => { if (!who(key).includes(c.key)) return; const v = pop(t, t0, t1); if (v > k) { k = v; text = tx; hot = !!h; } }); setLabelFit(labels[i], chars[c.key], text, k, hot); if (k > 0) up = 1; });
  const labelUp = 88 * up, ceilY = up > 0 ? Math.min(...CAST.map(c => chars[c.key].topY)) - 46 - 38 - 18 : 1e9;
  // 알림판
  let bk = 0, bt = '', btag = ''; SC.boards.forEach(([tx, t0, t1, tag]) => { const v = pop(t, t0, t1); if (v > bk) { bk = v; bt = tx; btag = tag || ''; } }); setBoard(bt, btag, bk);
  const floor = bk > 0 ? 366 : 196;   // 말풍선 윗변이 이보다 올라가지 않게
  // 말풍선: 왼쪽부터 놓고, 옆 풍선과 겹치면 위로
  const live = SC.bubbles.map(b => ({ b, k: pop(t, b[2], b[3]) })).filter(x => x.k > 0).sort((p, q) => (p.b[0] === 'all' ? 540 : X[p.b[0]]) - (q.b[0] === 'all' ? 540 : X[q.b[0]]));
  const placed = []; let slot = 0;
  live.forEach(({ b, k }) => {
    if (slot >= bubbles.length) return;
    const [key, text, , , big] = b, hgt = big ? 138 : 118, B = bubbles[slot++];
    if (key === 'all') { const by = Math.max(floor + hgt, Math.min(470, ceilY)); const e = drawBubble(B, 540, by, text, k, big, false, 0); placed.push({ x0: e[0], x1: e[1], top: by - hgt, bot: by }); return; }
    const o = chars[key], base = Math.min(o.topY - 28 - labelUp, ceilY);
    const ext = drawBubble(B, o.c.x, base, text, k, big, true, 0);   // 폭을 먼저 잰다
    let by = base;
    for (let n = 0; n < 4; n++) { const hit = placed.find(p => ext[0] < p.x1 + 12 && ext[1] > p.x0 - 12 && by - hgt < p.bot + 10 && by > p.top - 10); if (!hit) break; by = hit.top - 16; }
    if (by - hgt < floor) by = floor + hgt;
    placed.push({ x0: ext[0], x1: ext[1], top: by - hgt, bot: by });
    drawBubble(B, o.c.x, by, text, k, big, true, Math.max(0, base - by));
  });
  for (; slot < bubbles.length; slot++) bubbles[slot].g.setAttribute('opacity', 0);
  // 도장
  let ss = 0; (SC.soft ? [] : L).forEach((k, i) => { const v = pop(t, 16.15, 16.95); if (v > 0 && ss < stamps.length) { const g = stamps[ss++], o = chars[k], many = L.length > 1, sc = lerp(2.2, 1, easeOut(clamp(v, 0, 1))) * (many ? .84 : 1); g.setAttribute('transform', `translate(${clamp(o.c.x, 150, 930)} ${o.topY - 30 - (many && i % 2 ? 128 : 0)}) rotate(${i % 2 ? 6 : -7}) scale(${sc})`); g.setAttribute('opacity', clamp(v * 2.5, 0, 1)); } });
  for (; ss < stamps.length; ss++) setStamp(stamps[ss], chars.dog, 0, 0);
  if (arrowFrom) setArrow(arrowFrom, arrowTo, arrowK, 470); else setArrow(chars.dog, chars.bear, 0, 470);
  let cs = 0; SC.carrots.forEach(([key, t0, t1]) => { const k = pop(t, t0, t1); if (k > 0 && cs < carrots.length - 1) { const w = 10 * Math.sin((t - t0) * 10); setCarrot(carrots[cs++], chars[key], -1, k, w); setCarrot(carrots[cs++], chars[key], 1, k, -w); } });
  for (; cs < carrots.length; cs++) setCarrot(carrots[cs], chars.dog, 1, 0);
  // 손에 든 물건
  Object.values(tokens).forEach(T => T.g.setAttribute('opacity', 0));
  SC.toks.forEach(([kind, a, b, t0, t1]) => { if (t < t0 || t > t1) return; const T = tokens[kind]; const u = a === b ? 0 : easeInOut(prog(t, t0 + .1, Math.max(.3, t1 - t0 - .2))); const x = lerp(X[a], X[b], u), y = (kind === 'snack' ? 690 : 905) - Math.sin(Math.PI * u) * 90 + 4 * Math.sin(t * 5); const k = pop(t, t0, t1); T.g.setAttribute('transform', `translate(${x} ${y}) rotate(${a === b ? 4 * Math.sin(t * 3) : 14 * Math.sin(Math.PI * u)}) scale(${backOut(clamp(k, 0, 1))})`); T.g.setAttribute('opacity', clamp(k * 3, 0, 1)); });
  // 돌리는 병
  if (SC.spin) { const [s0, s1, target] = SC.spin; const end = -90 + (X[target] - 540) / 418 * 62; const u = easeOut(prog(t, s0, s1 - s0)); const ang = end - 1080 * (1 - u); spinG.setAttribute('opacity', 1); spinG.setAttribute('transform', 'translate(540 1108) scale(1 .5)'); spinB.setAttribute('transform', `rotate(${t < s0 ? end - 1080 : ang})`); } else spinG.setAttribute('opacity', 0);
  // 벌칙 카드
  const ck = easeInOut(prog(t, 17.45, .75));
  if (t >= 17.45 && L.length) {
    const x = lerp(742, 470, ck), y = lerp(1126, 430, ck), sc = lerp(.16, .8, ck), rot = lerp(-8, -4, ck);
    card.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${sc})`); card.setAttribute('opacity', 1);
    const tk = prog(t, 18.15, .25), C = SC.card;
    cardLabel.textContent = C[0]; const n3 = C.length > 3; [cardL1, cardL2, cardL3].forEach((n, i) => { fit(n, C[i + 1] || '', 54, 316); n.setAttribute('y', (n3 ? 6 : 40) + i * 70); });
    [cardLabel, cardL1, cardL2, cardL3].forEach(e => e.setAttribute('opacity', tk));
  } else card.setAttribute('opacity', 0);
  // 자막
  const c = SC.caps[cut], k = backOut(prog(t, CUTS[cut], .3));
  cap.setAttribute('transform', `translate(540 1622) scale(${lerp(.9, 1, k)})`); cap.setAttribute('opacity', clamp(prog(t, CUTS[cut], .12), 0, 1));
  if (c.title) fit(capTitle, c.title, 150, 860); else capTitle.textContent = '';
  capSub.textContent = c.sub || '';
  const l = c.l || []; fit(capL1, l[0] || '', 68, 880); fit(capL2, l[1] || '', 68, 880);
  if (l.length === 1) capL1.setAttribute('y', 24); else { capL1.setAttribute('y', -22); capL2.setAttribute('y', 70); }
  dots.forEach((d, i) => { d.setAttribute('fill', i === cut ? '#F2B826' : '#F3F7F1'); d.setAttribute('opacity', i === cut ? 1 : .35); d.setAttribute('r', i === cut ? 14 : 11); });
};
window.audit = function () {
  const box = (n, kind, txt) => { const r = n.getBoundingClientRect(); return { kind, txt, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; };
  const out = [];
  bubbles.forEach(b => { if (+b.g.getAttribute('opacity') > .9) { const o = box(b.rect, 'bubble', b.text.textContent); o.fs = +b.text.getAttribute('font-size'); out.push(o); } });
  labels.forEach(L => { if (+L.g.getAttribute('opacity') > .9) { const o = box(L.r, 'label', L.t.textContent); o.fs = +L.t.getAttribute('font-size'); out.push(o); } });
  if (+board.getAttribute('opacity') > .9) { const o = box(boardRect, 'board', boardText.textContent); o.fs = +boardText.getAttribute('font-size'); out.push(o); if (+boardTag.getAttribute('opacity') > 0) out.push(box(boardTagBg, 'tag', boardTag.textContent)); }
  stamps.forEach(g => { if (+g.getAttribute('opacity') > .9) out.push(box(g, 'stamp', '')); });
  [capL1, capL2].forEach(n => { if (n.textContent) out.push({ kind: 'cap', txt: n.textContent, fs: +n.getAttribute('font-size'), x0: 0, x1: 0, y0: 0, y1: 0 }); });
  return out;
};
window.DURATION = 20; window.CUTS = CUTS;
</script>
</body>
</html>
'''
pathlib.Path('/home/claude/video/gen/engine.html').write_text(head + '\n' + ENGINE, encoding='utf-8')
print('engine', len(head) + len(ENGINE))
