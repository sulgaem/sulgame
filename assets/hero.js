/* 술껨 첫 화면: 술게임 하는 마스코트 다섯. src/hero_build.py 가 만든 파일이라 직접 고치지 않는다. */
(function () {
'use strict';
const host = document.querySelector('.hero-art');
if (!host || !window.requestAnimationFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

/* 술껨 게임 영상 장면. window.renderAt(초)로 원하는 순간을 그린다. 장면 내용은 window.SCRIPT 로 바꾼다. */
const NS = 'http://www.w3.org/2000/svg';
const S = document.createElementNS(NS, 'svg');
S.setAttribute('viewBox', '0 180 1080 1220'); S.setAttribute('class', 'hero-live'); S.setAttribute('aria-hidden', 'true');
host.insertBefore(S, host.firstChild);
function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  (parent || S).appendChild(e);
  return e;
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, x) => a + (b - a) * x;
const prog = (t, t0, d) => clamp((t - t0) / d, 0, 1);
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const backOut = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function mix(hex, to, a) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(hex), B = p(to);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], a)).toString(16).padStart(2, '0')).join('');
}

const defs = el('defs', {});
let gid = 0;
function radial(color, light = .38, dark = .16) {
  const id = 'hg' + (gid++);
  const g = el('radialGradient', { id, cx: '36%', cy: '30%', r: '80%' }, defs);
  el('stop', { offset: '0', 'stop-color': mix(color, '#ffffff', light) }, g);
  el('stop', { offset: '.55', 'stop-color': color }, g);
  el('stop', { offset: '1', 'stop-color': mix(color, '#000000', dark) }, g);
  return 'url(#' + id + ')';
}
function linear(c1, c2, x2 = 0, y2 = 1) {
  const id = 'hg' + (gid++);
  const g = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs);
  el('stop', { offset: '0', 'stop-color': c1 }, g);
  el('stop', { offset: '1', 'stop-color': c2 }, g);
  return 'url(#' + id + ')';
}
const shadow = el('filter', { id: 'hsh', x: '-30%', y: '-30%', width: '160%', height: '170%' }, defs);
el('feDropShadow', { dx: 0, dy: 10, stdDeviation: 12, 'flood-color': '#000', 'flood-opacity': .28 }, shadow);
const soft = el('filter', { id: 'hsoft', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
el('feGaussianBlur', { stdDeviation: 14 }, soft);

/* ---------- 마스코트: 강아지, 토끼, 곰, 고양이 ---------- */
const CAST = [
  { key: 'dog', x: 122, y: 968, sc: .84, color: '#F3F0EA', dark: '#DDD8CF', ear: 20 },
  { key: 'bunny', x: 331, y: 968, sc: .84, color: '#F6C2C9', dark: '#EFA6B1', ear: 150 },
  { key: 'bear', x: 540, y: 968, sc: .84, color: '#E3B77F', dark: '#C99A5E', ear: 30 },
  { key: 'cat', x: 749, y: 968, sc: .84, color: '#A9ADB3', dark: '#8C9097', ear: 40 },
  // 다섯 번째: 반달곰. 짙은 밤색 털에 가슴의 흰 반달
  { key: 'moon', x: 958, y: 968, sc: .84, color: '#7D5846', dark: '#5F4234', ear: 30 }
];
const INK = '#2A2220';
const stage = el('g', {});
const chars = {};
function buildChar(c) {
  // 의자는 일어나도 제자리에 남는다
  const stool = el('g', { transform: `translate(${c.x} ${c.y}) scale(${c.sc})` }, stage);
  el('rect', { x: -70, y: 6, width: 22, height: 250, rx: 8, fill: '#6E4424' }, stool);
  el('rect', { x: 48, y: 6, width: 22, height: 250, rx: 8, fill: '#6E4424' }, stool);
  el('ellipse', { cx: 0, cy: 8, rx: 98, ry: 26, fill: linear('#B37A45', '#8A5A2E') }, stool);
  const root = el('g', {}, stage);
  const o = { c, root };
  o.ring = el('ellipse', { cx: 0, cy: 10, rx: 124, ry: 36, fill: 'none', stroke: '#F04A40', 'stroke-width': 10, opacity: 0 }, root);
  const fill = radial(c.color, .5, .14), fillD = radial(c.dark, .3, .12);
  o.legs = el('g', {}, root);
  o.legL = el('rect', { x: -64, y: 0, width: 56, height: 4, rx: 26, fill: fillD }, o.legs);
  o.legR = el('rect', { x: 8, y: 0, width: 56, height: 4, rx: 26, fill: fillD }, o.legs);
  o.upper = el('g', {}, root);
  if (c.key === 'dog') el('ellipse', { cx: -92, cy: -40, rx: 22, ry: 34, fill: fillD, transform: 'rotate(-30 -92 -40)' }, o.upper); // 꼬리
  o.armL = el('g', {}, o.upper); o.armR = el('g', {}, o.upper);
  el('rect', { x: -86, y: -170, width: 172, height: 182, rx: 80, fill }, o.upper);
  [o.armL, o.armR].forEach(a => el('ellipse', { cx: 0, cy: 44, rx: 31, ry: 56, fill }, a));
  if (c.key === 'moon') el('path', { d: 'M-56 -124 Q0 -52 56 -124 Q0 -92 -56 -124 Z', fill: '#FFF3DC' }, o.upper);
  o.head = el('g', {}, o.upper);
  const h = o.head;
  if (c.key === 'dog') {
    el('ellipse', { cx: -116, cy: -6, rx: 36, ry: 74, fill: fillD, transform: 'rotate(16 -116 -6)' }, h);
    el('ellipse', { cx: 116, cy: -6, rx: 36, ry: 74, fill: fillD, transform: 'rotate(-16 116 -6)' }, h);
  } else if (c.key === 'bunny') {
    [[-48, -7], [48, 7]].forEach(([x, r]) => {
      el('ellipse', { cx: x, cy: -158, rx: 33, ry: 92, fill, transform: `rotate(${r} ${x} -90)` }, h);
      el('ellipse', { cx: x, cy: -152, rx: 15, ry: 64, fill: fillD, transform: `rotate(${r} ${x} -90)` }, h);
    });
  } else if (c.key === 'bear' || c.key === 'moon') {
    [-88, 88].forEach(x => { el('circle', { cx: x, cy: -76, r: 42, fill }, h); el('circle', { cx: x, cy: -76, r: 22, fill: fillD }, h); });
  } else {
    el('path', { d: 'M-112 -34 L-92 -140 L-30 -92 Z', fill, 'stroke-linejoin': 'round', stroke: c.color, 'stroke-width': 14 }, h);
    el('path', { d: 'M112 -34 L92 -140 L30 -92 Z', fill, 'stroke-linejoin': 'round', stroke: c.color, 'stroke-width': 14 }, h);
    el('path', { d: 'M-92 -58 L-84 -112 L-54 -88 Z', fill: fillD }, h);
    el('path', { d: 'M92 -58 L84 -112 L54 -88 Z', fill: fillD }, h);
  }
  el('ellipse', { cx: 0, cy: 0, rx: 120, ry: 106, fill }, h);
  if (c.key === 'bear') el('ellipse', { cx: 0, cy: 38, rx: 50, ry: 38, fill: radial('#F0D2A6', .4, .08) }, h);
  if (c.key === 'moon') el('ellipse', { cx: 0, cy: 38, rx: 52, ry: 40, fill: radial('#E2C19A', .4, .08) }, h);
  el('ellipse', { cx: -70, cy: 34, rx: 18, ry: 11, fill: '#FF8F8F', opacity: c.key === 'bunny' ? .35 : .28 }, h);
  el('ellipse', { cx: 70, cy: 34, rx: 18, ry: 11, fill: '#FF8F8F', opacity: c.key === 'bunny' ? .35 : .28 }, h);
  o.eyes = el('g', {}, h);
  o.eyeOpen = el('g', {}, o.eyes); o.eyeClosed = el('g', {}, o.eyes); o.eyeWide = el('g', {}, o.eyes);
  [-48, 48].forEach(x => {
    el('ellipse', { cx: x, cy: 2, rx: 14, ry: 16, fill: '#1B1716' }, o.eyeOpen);
    el('circle', { cx: x - 4, cy: -4, r: 4.5, fill: '#fff', opacity: .9 }, o.eyeOpen);
    el('path', { d: `M${x - 15} 8 Q${x} -10 ${x + 15} 8`, fill: 'none', stroke: '#1B1716', 'stroke-width': 7, 'stroke-linecap': 'round' }, o.eyeClosed);
    el('circle', { cx: x, cy: 2, r: 21, fill: '#fff' }, o.eyeWide);
    el('circle', { cx: x, cy: 2, r: 10, fill: '#1B1716' }, o.eyeWide);
  });
  // 코
  if (c.key === 'dog') el('ellipse', { cx: 0, cy: 28, rx: 16, ry: 12, fill: '#1B1716' }, h);
  else if (c.key === 'bear' || c.key === 'moon') el('ellipse', { cx: 0, cy: 24, rx: 15, ry: 11, fill: c.key === 'moon' ? '#2B1B16' : '#4A2E22' }, h);
  else if (c.key === 'bunny') el('path', { d: 'M-9 24 L9 24 L0 34 Z', fill: '#E88A98', stroke: '#E88A98', 'stroke-width': 4, 'stroke-linejoin': 'round' }, h);
  else el('path', { d: 'M-8 26 L8 26 L0 35 Z', fill: '#5B5F66', stroke: '#5B5F66', 'stroke-width': 4, 'stroke-linejoin': 'round' }, h);
  // 입
  o.mSmile = el('path', { d: 'M-17 44 Q-8 57 0 44 Q8 57 17 44', fill: 'none', stroke: INK, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, h);
  o.mOpen = el('g', {}, h); el('ellipse', { cx: 0, cy: 54, rx: 15, ry: 17, fill: '#7A2E2E' }, o.mOpen); el('ellipse', { cx: 0, cy: 62, rx: 9, ry: 6, fill: '#E8746A' }, o.mOpen);
  o.mLaugh = el('g', {}, h); el('path', { d: 'M-24 44 Q0 82 24 44 Z', fill: '#7A2E2E', stroke: '#7A2E2E', 'stroke-width': 4, 'stroke-linejoin': 'round' }, o.mLaugh); el('path', { d: 'M-11 62 Q0 72 11 62 Q0 66 -11 62 Z', fill: '#E8746A' }, o.mLaugh);
  o.mShock = el('ellipse', { cx: 0, cy: 56, rx: 10, ry: 12, fill: '#7A2E2E' }, h);
  o.mSad = el('path', { d: 'M-16 58 Q0 44 16 58', fill: 'none', stroke: INK, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, h);
  el('ellipse', { cx: -44, cy: -58, rx: 40, ry: 16, fill: '#fff', opacity: .22, transform: 'rotate(-22 -44 -58)' }, h);
  o.sweat = el('path', { d: 'M132 -50 C118 -24 120 -4 132 -4 C144 -4 146 -24 132 -50 Z', fill: '#8FD0F2', opacity: 0 }, h);
  chars[c.key] = o;
}
CAST.forEach(buildChar);
CAST.forEach(c => {
  const o = chars[c.key], fill = radial(c.color, .5, .14);
  o.paws = el('g', { opacity: 0 }, o.upper);
  o.pawL = el('ellipse', { cx: 0, cy: -58, rx: 30, ry: 62, fill }, o.paws);
  o.pawR = el('ellipse', { cx: 0, cy: -58, rx: 30, ry: 62, fill }, o.paws);
});
function setPaws(o, k, wob) {
  if (k <= 0.01) { o.paws.setAttribute('opacity', 0); return; }
  const rise = lerp(120, 0, clamp(k, 0, 1)), far = o.c.key === 'bunny' ? 116 : 78;
  o.pawL.setAttribute('transform', `translate(${-far} ${-300 + rise}) rotate(${-16 + wob})`);
  o.pawR.setAttribute('transform', `translate(${far} ${-300 + rise}) rotate(${16 + wob})`);
  o.paws.setAttribute('opacity', clamp(k * 3, 0, 1));
}

function setChar(o, st) {
  const c = o.c, s = st.s || 0, legH = 104 * s;
  const up = legH + (st.bounce || 0);
  o.root.setAttribute('transform', `translate(${c.x + (st.shake || 0)} ${c.y}) scale(${c.sc})`);
  o.legL.setAttribute('y', -legH); o.legL.setAttribute('height', legH + 8);
  o.legR.setAttribute('y', -legH); o.legR.setAttribute('height', legH + 8);
  o.legs.setAttribute('opacity', s > .02 ? 1 : 0);
  const sq = st.squash || 0;
  o.upper.setAttribute('transform', `translate(0 ${-up}) scale(${1 + sq * .06} ${1 - sq * .08})`);
  o.armL.setAttribute('transform', `translate(-80 -128) rotate(${st.armL || 14})`);
  o.armR.setAttribute('transform', `translate(80 -128) rotate(${-(st.armR || 14)})`);
  o.head.setAttribute('transform', `translate(0 -246) rotate(${st.tilt || 0})`);
  const look = st.look || [0, 0];
  o.eyes.setAttribute('transform', `translate(${look[0]} ${look[1]})`);
  const eyes = st.eyes || 'open';
  o.eyeOpen.setAttribute('display', eyes === 'open' ? '' : 'none');
  o.eyeClosed.setAttribute('display', eyes === 'closed' ? '' : 'none');
  o.eyeWide.setAttribute('display', eyes === 'wide' ? '' : 'none');
  const m = st.mouth || 'smile';
  o.mSmile.setAttribute('display', m === 'smile' ? '' : 'none');
  o.mOpen.setAttribute('display', m === 'open' ? '' : 'none');
  o.mLaugh.setAttribute('display', m === 'laugh' ? '' : 'none');
  o.mShock.setAttribute('display', m === 'shock' ? '' : 'none');
  o.mSad.setAttribute('display', m === 'sad' ? '' : 'none');
  o.sweat.setAttribute('opacity', st.sweat || 0);
  o.ring.setAttribute('opacity', st.ring || 0);
  o.ring.setAttribute('rx', 124 + (st.ringPulse || 0) * 10);
  o.topY = c.y - (up + 246 + 106 + c.ear) * c.sc;
}

/* ---------- 둥근 나무 상 ---------- */
const table = el('g', {});
el('rect', { x: 250, y: 1150, width: 38, height: 230, rx: 14, fill: '#6E4424' }, table);
el('rect', { x: 792, y: 1150, width: 38, height: 230, rx: 14, fill: '#6E4424' }, table);
el('path', { d: 'M140 1106 A400 104 0 0 0 940 1106 L940 1146 A400 104 0 0 1 140 1146 Z', fill: '#7B4E28' }, table);
el('ellipse', { cx: 540, cy: 1106, rx: 400, ry: 104, fill: linear('#C48B52', '#A66E38') }, table);
el('ellipse', { cx: 540, cy: 1102, rx: 366, ry: 88, fill: 'none', stroke: '#D9A56C', 'stroke-width': 4, opacity: .5 }, table);
function glass(x, y) {
  const g = el('g', { transform: `translate(${x} ${y})` }, table);
  el('ellipse', { cx: 0, cy: 6, rx: 24, ry: 7, fill: '#000', opacity: .18 }, g);
  el('path', { d: 'M-22 -44 L22 -44 L17 4 L-17 4 Z', fill: '#DDEAF0', opacity: .32, stroke: '#F4FAFC', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
  el('ellipse', { cx: 0, cy: -44, rx: 22, ry: 6, fill: 'none', stroke: '#F4FAFC', 'stroke-width': 3, opacity: .8 }, g);
}
glass(222, 1094); glass(388, 1068); glass(690, 1068); glass(858, 1094); glass(616, 1132);
const bottle = el('g', { transform: 'translate(540 1100)' }, table);
el('ellipse', { cx: 0, cy: 6, rx: 36, ry: 9, fill: '#000', opacity: .22 }, bottle);
el('path', { d: 'M-30 0 L-30 -120 C-30 -150 -13 -156 -13 -184 L-13 -222 L13 -222 L13 -184 C13 -156 30 -150 30 -120 L30 0 Z', fill: linear('#3E8A4E', '#2A6638', 1, 0) }, bottle);
el('rect', { x: -15, y: -232, width: 30, height: 14, rx: 5, fill: '#2A6638' }, bottle);
el('rect', { x: -22, y: -116, width: 9, height: 96, rx: 4, fill: '#fff', opacity: .28 }, bottle);
const deck = el('g', { transform: 'translate(742 1126) rotate(-8)' }, table);
[8, 4, 0].forEach(d => { el('rect', { x: -36, y: -26 + d, width: 72, height: 50, rx: 8, fill: '#FFFDF8', stroke: '#D62A2A', 'stroke-width': 6 }, deck); });

/* ---------- 말풍선, 도장, 카드 ---------- */
const fx = el('g', {});
function makeBubble() {
  const g = el('g', { opacity: 0 }, fx);
  const body = el('g', { }, g);
  const tail = el('path', { d: '', fill: '#FFFDF8' }, body);
  const rect = el('rect', { rx: 44, fill: '#FFFDF8' }, body);
  const text = el('text', { 'text-anchor': 'middle', 'font-size': 86, fill: '#D62A2A' }, g);
  return { g, rect, tail, text };
}
function setBubble(b, o, str, k, big) {
  if (k <= 0) { b.g.setAttribute('opacity', 0); return; }
  const fs = big ? 96 : 62, w = Math.max(150, str.length * fs * (big ? .62 : .9) + 80), hgt = big ? 138 : 118;
  const cx = clamp(o.c.x, w / 2 + 28, 1052 - w / 2), by = Math.min(o.topY - 28 - (window.LABEL_UP || 0), window.BUBBLE_CEIL || 1e9);
  b.rect.setAttribute('x', -w / 2); b.rect.setAttribute('y', -hgt); b.rect.setAttribute('width', w); b.rect.setAttribute('height', hgt);
  const tx = clamp(o.c.x - cx, -w / 2 + 50, w / 2 - 50);
  b.tail.setAttribute('d', `M${tx - 24} -6 L${tx} 30 L${tx + 24} -6 Z`);
  b.text.textContent = str; b.text.setAttribute('font-size', fs); b.text.setAttribute('y', -hgt / 2 + fs * .34);
  const sc = backOut(clamp(k, 0, 1));
  b.g.setAttribute('transform', `translate(${cx} ${by}) scale(${sc})`);
  b.g.setAttribute('opacity', clamp(k * 3, 0, 1));
}
function makeStamp() {
  const g = el('g', { opacity: 0 }, fx);
  el('rect', { x: -112, y: -52, width: 224, height: 104, rx: 22, fill: '#D62A2A' }, g);
  el('rect', { x: -100, y: -40, width: 200, height: 80, rx: 14, fill: 'none', stroke: '#FFFDF8', 'stroke-width': 5 }, g);
  el('text', { 'text-anchor': 'middle', y: 24, 'font-size': 68, fill: '#FFFDF8' }, g).textContent = '걸림!';
  return g;
}
function setStamp(g, o, k, rot) {
  if (k <= 0) { g.setAttribute('opacity', 0); return; }
  const sc = lerp(2.2, 1, easeOut(clamp(k, 0, 1)));
  const cx = clamp(o.c.x, 150, 930);
  g.setAttribute('transform', `translate(${cx} ${o.topY - 30}) rotate(${rot}) scale(${sc})`);
  g.setAttribute('opacity', clamp(k * 2.5, 0, 1));
}
const bubbles = [0, 1, 2, 3, 4, 5].map(makeBubble);
/* 넘기는 방향 화살표와 당근 */
const arrow = el('g', { opacity: 0 }, fx);
const arrowLine = el('path', { d: '', fill: 'none', stroke: '#F2B826', 'stroke-width': 18, 'stroke-linecap': 'round' }, arrow);
const arrowHead = el('path', { d: 'M0 -34 L52 0 L0 34 Z', fill: '#F2B826', stroke: '#F2B826', 'stroke-width': 8, 'stroke-linejoin': 'round' }, arrow);
function setArrow(from, to, k, y0) {
  if (k <= 0) { arrow.setAttribute('opacity', 0); return; }
  const x1 = from.c.x + Math.sign(to.c.x - from.c.x) * 70, x2 = to.c.x - Math.sign(to.c.x - from.c.x) * 40, y = y0, cy = y0 - 150;
  const P = u => [(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * (x1 + x2) / 2 + u * u * x2, (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * (y + 30)];
  const kk = clamp(k, 0.02, 1); let d = '';
  for (let i = 0; i <= 24; i++) { const p = P(kk * i / 24); d += (i ? ' L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  const e = P(kk), e0 = P(Math.max(0, kk - .04)), ang = Math.atan2(e[1] - e0[1], e[0] - e0[0]) * 180 / Math.PI;
  arrowLine.setAttribute('d', d);
  arrowHead.setAttribute('transform', `translate(${e[0]} ${e[1]}) rotate(${ang})`);
  arrow.setAttribute('opacity', 1);
}
function makeCarrot() {
  const g = el('g', { opacity: 0 }, fx);
  el('path', { d: 'M-8 -58 Q-30 -96 -6 -104 Q2 -82 0 -58 Z', fill: '#4E9A4A' }, g);
  el('path', { d: 'M8 -58 Q30 -96 6 -104 Q-2 -82 0 -58 Z', fill: '#5DB357' }, g);
  el('path', { d: 'M-34 -56 Q0 -74 34 -56 Q22 30 0 66 Q-22 30 -34 -56 Z', fill: linear('#FF9A3D', '#F07A1F') }, g);
  el('path', { d: 'M-18 -30 L-4 -26 M6 -6 L20 -10 M-12 14 L0 18', stroke: '#D9641A', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, g);
  return g;
}
const carrots = [makeCarrot(), makeCarrot(), makeCarrot(), makeCarrot()];
function setCarrot(g, o, side, k, wob) {
  if (k <= 0) { g.setAttribute('opacity', 0); return; }
  const sc = backOut(clamp(k, 0, 1)) * .95;
  g.setAttribute('transform', `translate(${o.c.x + side * 118} ${o.topY + 210 + (wob || 0)}) rotate(${side * 18}) scale(${sc})`);
  g.setAttribute('opacity', 1);
}
const stamps = [makeStamp(), makeStamp(), makeStamp()];
// 몇 모인지 알려 주는 이름표
const labels = CAST.map(() => { const g = el('g', { opacity: 0 }, fx); const r = el('rect', { x: -90, y: -38, width: 180, height: 76, rx: 38, fill: '#F2B826' }, g); const t = el('text', { class: 'plex', 'text-anchor': 'middle', y: 16, 'font-size': 44, fill: '#2A2203' }, g); return { g, r, t }; });
function setLabel(L, o, text, k, hot) {
  if (k <= 0) { L.g.setAttribute('opacity', 0); return; }
  L.t.textContent = text; L.r.setAttribute('fill', hot ? '#D62A2A' : '#F2B826'); L.t.setAttribute('fill', hot ? '#FFFDF8' : '#2A2203');
  L.g.setAttribute('transform', `translate(${o.c.x} ${o.topY - 46}) scale(${k > 1 ? k : backOut(clamp(k, 0, 1))})`); L.g.setAttribute('opacity', clamp(k * 3, 0, 1));
}
// 벌칙 카드
const card = el('g', { opacity: 0 }, fx);
const cardBody = el('g', { }, card);
el('rect', { x: -190, y: -250, width: 380, height: 500, rx: 34, fill: '#FFFDF8', stroke: '#D62A2A', 'stroke-width': 22 }, cardBody);
const cardLabel = el('text', { 'text-anchor': 'middle', y: -130, 'font-size': 60, fill: '#D62A2A' }, card);
const cardL1 = el('text', { class: 'plex', 'text-anchor': 'middle', y: 6, 'font-size': 46, fill: '#16211B' }, card);
const cardL2 = el('text', { class: 'plex', 'text-anchor': 'middle', y: 70, 'font-size': 46, fill: '#16211B' }, card);
const cardL3 = el('text', { class: 'plex', 'text-anchor': 'middle', y: 134, 'font-size': 46, fill: '#16211B' }, card);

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
const boardRect = el('rect', { rx: 34, fill: '#FFFDF8', stroke: '#F2B826', 'stroke-width': 10 }, board);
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
  const g = el('g', { opacity: 0 }, tokLayer);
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
const setScript = function (s) {
  SC = Object.assign({ bubbles: [], labels: [], boards: [], passes: [], stands: [], ears: [], carrots: [], shocks: [], cheers: [], raises: [], laughs: [], faces: [], turns: [], toks: [], chant: null, spin: null, losers: [], failAt: 15.6 }, s);
  if (typeof SC.losers === 'string') SC.losers = [SC.losers];
  bottle.setAttribute('opacity', SC.spin || SC.noBottle || SC.kid ? 0 : 1);
  // 아이와 함께 하는 게임은 병과 잔 없이 빈 탁자로 그립니다.
  [...table.children].forEach(c => { if (c.tagName === 'g' && c.querySelector(':scope > ellipse[rx="24"]')) c.setAttribute('opacity', SC.kid ? 0 : 1); });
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
};
const renderAt = function (t) {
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
};

/* ---------- 한 판씩 이어 하기: 구호부터 걸리는 순간까지 보여 주고, 다음 게임을 뽑는다 ---------- */
const ACTS = [{"bubbles":[["dog","1!",3.4,5.2,1],["bear","2!",6.3,8.2,1],["cat","3!",9.4,10.7,1],["bunny","4!",13.3,14.5,1],["moon","4!",13.3,14.5,1],["all","눈치게임 시작!",0.9,2.8,false]],"boards":[["남은 사람은 둘",10.9,12.8,"눈치 싸움"],["동시에 외쳤어요",14.6,16.0,"둘 다 걸림"]],"stands":[["dog",3.4,16.2],["bear",6.3,16.2],["cat",9.4,16.2],["bunny",13.3,16.2],["moon",13.3,16.2]],"faces":[["bunny",10.9,13.2,null,null,true],["moon",10.9,13.2,null,null,true]],"chant":[0.9,2.9],"losers":["bunny","moon"],"bg":["#2F3B55","#161C2B"],"failAt":14.0,"id":"nunchi","name":"눈치게임"},{"bubbles":[["dog","1!",3.4,4.2,1],["bunny","2!",4.4,5.2,1],["cat","4!",6.3,7.0,1],["moon","5!",7.2,7.9,1],["bear","7!",13.3,14.0,1],["cat","8!",14.2,14.9,1],["moon","9!",15.1,16.0,1],["all","삼육구 삼육구!",0.9,2.8,false]],"labels":[["bear","짝!",5.3,5.95,1],["dog","짝!",8.0,8.8,1],["bunny","짝! 짝!",10.2,12.4,1]],"boards":[["33",9.3,12.7,"이번 숫자"]],"cheers":[["bear",5.3,5.95],["dog",8.0,8.8],["bunny",10.2,12.4]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3A3C40","#1E1F21"],"id":"three-six-nine","name":"3·6·9"},{"bubbles":[["cat","별이 다섯 줄?",7.0,8.6,false],["dog","별걸 다 줄인다!",9.3,10.8,false],["bunny","따뜻한 봉지?",13.3,14.6,false],["all","세대 공감 퀴즈 시작!",0.9,2.8,false]],"labels":[[["dog","bunny"],"젊은 팀",3.5,5.8,false],[["cat","moon"],"어른 팀",3.5,5.8,1],["bear","진행",3.5,5.8,false]],"boards":[["\"별다줄\"의 뜻은?",6.2,8.8,"젊은 팀이 낸 문제"],["\"따봉\"의 뜻은?",11.0,14.4,"어른 팀이 낸 문제"],["젊은 팀 1 : 어른 팀 3",14.6,16.2,"점수"]],"chant":[0.9,2.9],"losers":["dog","bunny"],"bg":["#3B3562","#1A1731"],"id":"generation-quiz","name":"세대 공감 퀴즈"},{"bubbles":[["dog","음음음~ 음~",3.4,5.7,false],["bunny","이 노래다!",6.4,7.6,false],["dog","땡!",7.8,8.8,1],["dog","음음~ 음음음~",9.3,10.8,false],["cat","알았다!",11.0,12.0,1],["dog","정답!",12.1,12.9,1],["all","콧노래 노래 퀴즈 시작!",0.9,2.8,false]],"labels":[["dog","2개",13.4,15.9,false],["bunny","0개",13.4,15.9,1],["bear","1개",13.4,15.9,false],["cat","3개",13.4,15.9,false],["moon","1개",13.4,15.9,false]],"boards":[["맞힌 개수",13.2,16.0,"끝났을 때"]],"raises":[["bunny",6.3,7.5,"R"],["cat",10.9,12.0,"R"]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#3B3562","#1A1731"],"id":"intro-quiz","name":"콧노래 노래 퀴즈"},{"bubbles":[["dog","윷이야!",6.5,8.5,1],["bunny","우리 팀 최고!",10.2,12.4,false],["cat","안 돼!",14.0,15.6,1],["all","윷놀이 미션판 시작!",0.9,2.8,false]],"labels":[[["dog","bunny","bear"],"청팀",3.5,5.8,false],[["cat","moon"],"홍팀",3.5,5.8,1]],"boards":[["미션 칸 · 팀 구호 외치기",9.3,12.7,"말이 멈춘 곳"],["홍팀 말이 잡혔어요",13.2,15.6,""]],"cheers":[[["bunny","bear"],6.8,8.6],[["dog","bear"],10.4,12.4]],"toks":[["yut","dog","dog",6.3,8.8]],"chant":[0.9,2.9],"losers":["cat","moon"],"bg":["#4B3A2B","#231A13"],"id":"yut-mission","name":"윷놀이 미션판"},{"bubbles":[["dog","아침 먹은 사람 접어!",6.3,8.0,false],["bear","늦잠 잔 사람 접어!",9.3,10.8,false],["bunny","다 접었다...",14.4,15.9,false],["all","손병호 게임 시작!",0.9,2.8,false]],"labels":[["all","5개",3.5,7.9,false],[["bunny","cat"],"4개",8.0,10.7,1],[["dog","bear","moon"],"5개",8.0,10.7,false],["bunny","3개",10.8,12.9,1],["moon","4개",10.8,12.9,1],["cat","4개",10.8,12.9,false],[["dog","bear"],"5개",10.8,12.9,false],["bunny","0개",13.5,15.95,1],["dog","3개",13.5,15.9,false],["bear","2개",13.5,15.9,false],["cat","1개",13.5,15.9,false],["moon","2개",13.5,15.9,false]],"boards":[["몇 판 뒤",13.2,14.4,""]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#40492C","#1D2114"],"id":"fold-finger","name":"손병호 게임"},{"bubbles":[["dog","둘 중 하나만 골라!",3.6,5.6,false],["all","하나, 둘, 셋!",6.3,7.4,false],["moon","나만 짬뽕이야?",13.4,15.6,false],["all","밸런스 게임 시작!",0.9,2.8,false]],"labels":[[["bunny","bear","cat"],"짜장면",7.5,12.8,false],["moon","짬뽕",7.5,15.4,1]],"boards":[["짜장면 대 짬뽕",3.4,9.2,"둘 중 하나"],["짜장면 3 : 짬뽕 1",9.4,12.8,"결과"]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#40492C","#1D2114"],"id":"balance","name":"밸런스 게임"},{"bubbles":[["dog","명절 음식 하면?",6.3,8.5,false],["all","하나, 둘, 셋!",9.3,10.4,false],["bunny","떡국!",10.6,12.0,1],["bear","떡국!",10.6,12.0,1],["dog","여름 과일 하면?",13.2,14.2,false],["cat","수박!",14.3,15.8,1],["moon","참외!",14.3,15.8,1],["all","텔레파시 게임 시작!",0.9,2.8,false]],"labels":[[["bunny","bear"],"짝",3.5,5.8,false]],"boards":[["통과!",12.05,12.9,"같은 답"]],"cheers":[[["bunny","bear"],12.0,12.9]],"turns":[["bunny",1,3.5,5.8],["bear",-1,3.5,5.8]],"chant":[0.9,2.9],"losers":["cat","moon"],"bg":["#40492C","#1D2114"],"id":"telepathy","name":"텔레파시 게임"},{"bubbles":[["dog","가수!",6.3,7.1,1],["moon","감사!",7.2,8.0,1],["cat","고생!",8.1,8.9,1],["bunny","기사!",9.4,10.4,1],["bear","...국수!",13.6,15.2,false],["all","초성 게임 시작!",0.9,2.8,false]],"labels":[["bear","어... 어...",10.6,13.4,false]],"boards":[["ㄱ ㅅ",3.4,14.5,"초성"],["가장 늦었어요",14.6,16.1,""]],"faces":[["bear",10.6,13.5,"closed","sad",1]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#28484B","#122325"],"id":"initials","name":"초성 게임"},{"bubbles":[["bunny","새: 새로운 한 해",6.3,8.6,false],["bunny","해: 해처럼 밝게",9.3,10.8,false],["bunny","복: 복 많이 받자!",11.0,12.5,false],["bear","한: 한... 한...",13.6,15.6,false],["all","건배사 릴레이 시작!",0.9,2.8,false]],"labels":[["bear","5초 끝",15.0,16.0,1]],"boards":[["새 해 복",3.4,12.8,"제시어"],["한 가 위",13.2,15.5,"다음 제시어"]],"cheers":[["all",12.0,12.9]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#28484B","#122325"],"id":"toast-relay","name":"건배사 릴레이"},{"bubbles":[["moon","바니바니",3.5,5.5,false],["bunny","바니바니",6.4,8.6,false],["dog","당근당근",6.8,8.6,false],["bear","당근당근",6.8,8.6,false],["cat","바니바니",9.5,12.4,false],["bear","당근당근",9.9,12.4,false],["moon","당근당근",9.9,12.4,false],["dog","바니바니",13.4,15.2,false],["bunny","당근당근",13.8,15.2,false],["moon","어?",15.2,16.0,1],["all","하늘에서 내려온 토끼가 하는 말!",0.9,2.8,false]],"boards":[["설기의 양옆은 앵두와 반달",13.3,15.0,"둥근 식탁"]],"passes":[["moon","bunny",5.0,5.9,false],["bunny","cat",8.0,8.9,false],["cat","dog",12.0,12.9,false]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3A3C40","#1E1F21"],"failAt":15.3,"ears":[["moon",3.4,5.7],["bunny",6.3,8.8],["cat",9.4,12.7],["dog",13.3,15.4]],"carrots":[["dog",6.6,8.8],["bear",6.6,8.8],["bear",9.7,12.7],["moon",9.7,12.7],["bunny",13.6,15.4]],"id":"bunny","name":"바니바니"},{"bubbles":[["dog","딸기!",4.0,5.6,1],["bunny","딸기 딸기!",6.4,8.6,false],["bear","딸기 딸기 딸기!",9.5,12.5,false],["cat","딸기 딸기 딸기!",13.5,15.5,false],["all","딸기가 좋아!",0.9,2.8,false]],"labels":[["dog","한 번",4.0,5.6,false],["bunny","두 번",6.4,8.6,false],["bear","세 번",9.5,12.5,false],["cat","세 번?",14.6,15.95,1]],"boards":[["네 번 외칠 차례",13.2,15.5,"후추"]],"cheers":[["all",3.3,5.8]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3A3C40","#1E1F21"],"id":"strawberry","name":"딸기 게임"},{"bubbles":[["dog","셋!",6.4,8.4,1],["moon","나야?",15.3,16.05,false],["all","더 게임 오브 데스!",0.9,2.8,false]],"labels":[["dog","→호두",3.5,15.4,false],["bunny","→반달",3.5,15.4,false],["bear","→앵두",3.5,15.4,false],["cat","→설기",3.5,15.4,false],["moon","→후추",3.5,15.4,false]],"boards":[["하나",9.4,10.9,"설기 → 호두"],["둘",11.0,12.8,"호두 → 앵두"],["셋",13.2,15.4,"앵두 → 반달"]],"passes":[["dog","bear",3.5,5.7,1],["bunny","moon",3.5,5.7,1],["bear","bunny",3.5,5.7,1],["cat","dog",3.5,5.7,1],["moon","cat",3.5,5.7,1],["dog","bear",9.5,10.9,false],["bear","bunny",11.1,12.8,false],["bunny","moon",13.3,15.3,false]],"raises":[["dog",6.4,8.4,"R"]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#2F3B55","#161C2B"],"id":"game-of-death","name":"더 게임 오브 데스"},{"bubbles":[["dog","강남!",6.3,7.1,1],["bunny","잠실!",7.2,8.0,1],["bear","홍대입구!",8.1,8.9,false],["cat","신촌!",9.4,10.4,1],["moon","사당!",10.6,11.6,1],["dog","건대입구!",11.7,12.7,false],["bunny","서울역!",13.4,15.2,1],["all","지하철 지하철!",0.9,2.8,false]],"boards":[["2호선",3.4,14.3,"이번 호선"],["서울역은 2호선이 아니에요",14.4,16.1,"다른 호선"]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#28484B","#122325"],"id":"subway","name":"지하철 게임"},{"bubbles":[["bear","7층!",6.4,8.4,1],["bunny","내 손이야?",13.6,15.6,false],["all","아파트 아파트!",0.9,2.8,false]],"labels":[["dog","1층",3.6,9.6,false],["bunny","2층",4.0,11.2,false],["bear","3층",4.4,15.4,false],["cat","4층",4.8,15.4,false],["moon","5층",5.2,15.4,false],["dog","6층",9.7,15.4,1],["bunny","7층",11.3,16.0,1]],"boards":[["맨 아래 손이 위로",9.3,12.8,"층 세기"]],"passes":[["dog","bear",3.4,5.8,1],["bunny","bear",3.4,5.8,1],["cat","bear",3.4,5.8,1],["moon","bear",3.4,5.8,1]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#4B3A2B","#231A13"],"id":"apartment","name":"아파트 게임"},{"bubbles":[["dog","가장 잘 웃는 사람은?",3.4,5.7,false],["all","하나, 둘, 셋!",6.3,7.4,false],["bear","나야?",13.4,15.4,1],["all","이미지 게임 시작!",0.9,2.8,false]],"labels":[[["dog","bunny","cat","moon"],"→호두",7.5,12.8,false],["bear","→앵두",7.5,12.8,false]],"boards":[["호두 4표",9.4,12.8,"가장 많이 지목"]],"passes":[["dog","bear",7.5,8.8,1],["bunny","bear",7.5,8.8,1],["cat","bear",7.5,8.8,1],["moon","bear",7.5,8.8,1],["bear","bunny",7.5,8.8,1]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#40492C","#1D2114"],"id":"image","name":"이미지 게임"},{"bubbles":[["dog","오늘 뭐 먹었어?",6.3,8.6,false],["bunny","국수 먹었어.",9.3,10.7,false],["bear","난 김밥!",10.9,12.5,false],["cat","난 햄버거!",13.4,15.0,false],["dog","외래어!",15.0,16.0,1],["all","훈민정음 시작!",0.9,2.8,false]],"boards":[["지금부터 30분",3.4,5.8,"외래어 금지"]],"passes":[["dog","cat",15.0,16.0,false]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"id":"hunminjeongeum","name":"훈민정음"},{"bubbles":[["dog","매워요.",6.3,7.4,false],["bunny","분식집에 있어요.",7.6,8.8,false],["cat","자주... 먹어요.",9.3,10.8,false],["moon","빨간색이에요.",11.0,12.6,false],["all","하나, 둘, 셋!",13.2,14.0,false],["all","라이어 게임 시작!",0.9,2.8,false]],"labels":[["cat","라이어",4.2,5.8,1],["cat","라이어",14.2,16.0,1]],"boards":[["제시어 · 떡볶이",3.4,5.8,"라이어만 몰라요"]],"passes":[["dog","cat",14.1,15.6,1],["bunny","cat",14.1,15.6,1],["bear","cat",14.1,15.6,1],["moon","cat",14.1,15.6,1]],"faces":[["cat",9.3,13.2,null,null,1]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#47292C","#1F1214"],"id":"liar","name":"라이어 게임"},{"bubbles":[["dog","월드컵!",6.3,7.4,1],["bunny","붉은 악마!",7.6,8.8,false],["bear","꿈은 이루어진다!",9.3,11.0,false],["cat","길거리 응원!",11.2,12.7,false],["moon","스마트폰!",13.4,15.2,1],["all","그때 그 시절 퀴즈 시작!",0.9,2.8,false]],"boards":[["2002년",3.4,14.4,"이번 해"],["스마트폰은 한참 뒤예요",14.5,16.2,"다른 해"]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3B3562","#1A1731"],"id":"that-year","name":"그때 그 시절 퀴즈"},{"bubbles":[["dog","1, 2",3.4,4.5,false],["bunny","3, 4, 5",4.7,5.8,false],["bear","6",6.3,7.1,1],["cat","7, 8, 9",7.3,8.7,false],["cat","28, 29, 30!",10.2,12.4,false],["moon","...31",14.0,16.0,1],["all","배스킨라빈스 써리원!",0.9,2.8,false]],"boards":[["27까지 왔어요",9.3,12.7,"잠시 뒤"]],"faces":[["moon",11.0,15.6,"wide","sad",1]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#2F3B55","#161C2B"],"id":"baskin-31","name":"배스킨라빈스 31"},{"bubbles":[["dog","공!",3.5,5.5,1],["cat","공!",6.3,8.4,1],["bunny","칠!",9.4,10.7,1],["moon","빵!",11.2,12.6,1],["bunny","으악!",13.3,14.6,1],["cat","...으악?",15.0,16.0,false],["all","공공칠빵!",0.9,2.8,false]],"labels":[["bear","맞았다!",11.8,12.9,1]],"boards":[["양옆은 앵두와 후추",13.2,14.9,"호두가 맞았어요"]],"passes":[["dog","cat",3.6,5.7,false],["cat","bunny",6.4,8.6,false],["bunny","moon",9.4,10.9,false],["moon","bear",11.2,12.8,false]],"shocks":[["bunny",13.3,14.8]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3A3C40","#1E1F21"],"failAt":15.2,"id":"zero-zero-seven","name":"공공칠빵"},{"bubbles":[["dog","앵두 셋!",6.3,8.3,false],["bunny","앵두 앵두 앵두!",9.4,11.0,false],["bunny","후추 둘!",11.3,12.8,false],["cat","후추 후추 후추!",13.4,15.5,false],["all","팅팅탱탱 프라이팬 놀이!",0.9,2.8,false]],"labels":[["cat","세 번?",14.6,15.95,1]],"passes":[["dog","bunny",6.5,8.3,false],["bunny","cat",11.4,12.8,false]],"cheers":[["all",3.3,5.8]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3A3C40","#1E1F21"],"id":"frying-pan","name":"프라이팬 놀이"},{"bubbles":[["bunny","40!",6.3,7.2,1],["dog","다운!",7.4,8.6,1],["bear","15!",9.3,10.2,1],["dog","업!",10.4,11.3,1],["cat","27!",13.4,15.0,1],["dog","정답!",15.1,16.0,1],["all","업다운 시작!",0.9,2.8,false]],"boards":[["정답은 27",3.5,5.8,"진행자만 알아요"],["16 ~ 39",11.5,12.8,"남은 범위"]],"toks":[["cap","dog","dog",3.3,15.6]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#2F3B55","#161C2B"],"id":"up-down","name":"업다운"},{"bubbles":[["cat","통과!",10.8,12.4,1],["bear","으악!",13.6,15.2,1],["moon","으악!",13.6,15.2,1],["all","병뚜껑 치기 시작!",0.9,2.8,false]],"labels":[["dog","툭!",6.4,7.0,false],["bunny","툭!",7.8,8.4,false],["bear","툭!",9.1,9.6,false],["cat","끊었다!",10.6,12.6,1]],"cheers":[["cat",10.8,12.6]],"toks":[["cap","dog","dog",3.4,7.0],["cap","dog","bunny",7.0,7.7],["cap","bunny","bunny",7.7,8.3],["cap","bunny","bear",8.3,9.0],["cap","bear","bear",9.0,9.6],["cap","bear","cat",9.6,10.2],["cap","cat","cat",10.2,12.8]],"chant":[0.9,2.9],"losers":["bear","moon"],"bg":["#4B3A2B","#231A13"],"failAt":13.6,"id":"cap-flick","name":"병뚜껑 치기"},{"bubbles":[["dog","사랑해.",3.4,5.5,false],["bunny","뭐라고?",6.3,7.4,false],["dog","사랑해!",7.6,8.8,false],["bunny","사랑해.",9.4,11.0,false],["bear","푸흡!",13.4,15.4,1],["all","사랑해 게임 시작!",0.9,2.8,false]],"labels":[["bear","참는 중",10.6,12.8,false]],"passes":[["dog","bunny",3.5,5.5,false],["bunny","bear",9.5,11.0,false]],"laughs":[[["bear"],13.4,15.5]],"faces":[["bear",10.6,13.3,"closed","sad",false]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#4B3046","#23151F"],"id":"love-you","name":"사랑해 게임"},{"bubbles":[["dog","사과도 있고",3.4,5.6,false],["bunny","사과, 배추도 있고",6.3,8.6,false],["bear","사과, 배추, 생선도 있고",9.3,12.6,false],["cat","사과, 생선... 어?",13.4,15.6,false],["all","시장에 가면~",0.9,2.8,false]],"boards":[["빠뜨린 것 · 배추",14.6,16.1,""]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"id":"market","name":"시장에 가면"},{"bubbles":[["dog","조!",6.4,7.4,1],["cat","참새!",7.6,8.7,1],["dog","목!",9.4,10.4,1],["bunny","소나무!",10.6,12.0,1],["dog","어!",13.3,14.2,1],["moon","독수리!",14.4,15.8,1],["all","어목조 게임 시작!",0.9,2.8,false]],"boards":[["어 물고기 · 목 나무 · 조 새",3.4,5.8,"약속"],["어는 물고기예요",15.1,16.2,""]],"passes":[["dog","cat",6.3,7.5,false],["dog","bunny",9.4,10.5,false],["dog","moon",13.2,14.3,false]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#28484B","#122325"],"id":"fish-tree-bird","name":"어목조 게임"},{"bubbles":[["dog","[간]장공장장",6.3,8.6,false],["bunny","간[장]공장장",9.3,10.9,false],["bear","간장[공]장장",11.1,12.8,false],["cat","[간]장공장장?",13.4,15.6,false],["all","절대음감 시작!",0.9,2.8,false]],"labels":[["dog","첫 글자",6.3,8.6,false],["bunny","둘째",9.3,10.9,false],["bear","셋째",11.1,12.8,false],["cat","넷째인데",14.5,16.0,1]],"boards":[["간장공장장",3.3,5.9,"제시어"]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3A3C40","#1E1F21"],"id":"perfect-pitch","name":"절대음감"},{"bubbles":[["bear","두부, 네 모!",6.3,8.5,false],["bunny","두부, 한 모!",9.7,12.0,false],["cat","두부, 두 모!",13.5,14.8,false],["moon","어? 나야?",15.2,16.0,false],["all","두부 두부 두부!",0.9,2.8,false]],"labels":[["bear","세 모",3.4,8.9,1],["cat","두 모",3.5,8.9,false],["bunny","네 모",3.5,8.9,false],["moon","한 모",3.6,8.9,false],["dog","다섯 모",3.6,8.9,false],["bunny","세 모",9.3,12.9,1],["bear","두 모",9.4,12.9,false],["dog","네 모",9.4,12.9,false],["cat","한 모",9.5,12.9,false],["moon","다섯 모",9.5,12.9,false],["cat","세 모",13.2,15.9,1],["moon","두 모",13.3,15.9,false],["bear","네 모",13.3,15.9,false],["dog","한 모",13.4,15.9,false],["bunny","다섯 모",13.4,15.9,false]],"passes":[["bear","bunny",6.5,8.6,false],["bunny","cat",9.9,12.2,false],["cat","moon",13.6,14.9,false]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3A3C40","#1E1F21"],"failAt":15.4,"id":"tofu","name":"두부 게임"},{"bubbles":[["dog","안녕, 클레오파트라~",3.4,5.7,false],["bunny","세상에서 제일가는~",6.3,8.7,false],["bear","포테이토칩!",9.4,12.4,1],["cat","안녕, 클레오... 켁!",13.4,15.8,false],["all","안녕, 클레오파트라!",0.9,2.8,false]],"labels":[["dog","낮은 음",3.4,5.7,false],["bunny","더 높게",6.3,8.7,false],["bear","더 높게!",9.4,12.4,1],["cat","삑!",15.0,16.0,1]],"stands":[["bear",9.4,12.6],["cat",13.4,15.5]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3A3C40","#1E1F21"],"id":"cleopatra","name":"클레오파트라"},{"bubbles":[["all","타이타닉 시작!",0.9,2.8,false]],"labels":[["dog","쪼르륵",6.4,7.4,false],["bunny","한 방울",7.6,8.7,false],["cat","조심조심",9.5,10.9,false],["moon","쪼르륵",11.1,12.5,false],["dog","쪼륵...",13.4,14.8,false]],"boards":[["잔이 점점 가라앉아요",9.3,12.7,""],["퐁당!",14.9,16.0,"가라앉았어요"]],"toks":[["cup","bear","bear",3.3,16.0]],"chant":[0.9,2.9],"losers":["dog"],"bg":["#4B3A2B","#231A13"],"noBottle":true,"failAt":15.0,"id":"titanic","name":"타이타닉"},{"bubbles":[["dog","제로 제로 셋!",6.3,7.5,false],["bunny","제로 제로 둘!",9.3,10.5,false],["all","제로 제로!",0.9,2.8,false]],"labels":[["dog","엄지 1",7.4,8.85,false],["bunny","엄지 0",7.4,8.85,false],["bear","엄지 2",7.4,8.85,false],["cat","엄지 1",7.4,8.85,false],["moon","엄지 0",7.4,8.85,false],["dog","엄지 0",10.4,12.8,false],["bunny","엄지 1",10.4,12.8,1],["bear","엄지 0",10.4,12.8,false],["cat","엄지 1",10.4,12.8,1],["moon","엄지 0",10.4,12.8,false],["dog","탈출",13.4,15.5,false],["bunny","탈출",13.7,15.5,false],["bear","탈출",14.0,15.5,false],["cat","탈출",14.3,15.5,false],["moon","손 남음",14.6,16.0,1]],"boards":[["엄지 4개 · 땡!",7.7,8.9,""],["엄지 2개 · 정답!",10.8,12.8,""],["몇 판 뒤",13.2,15.5,""]],"passes":[["dog","bear",3.4,5.8,1],["bunny","bear",3.4,5.8,1],["cat","bear",3.4,5.8,1],["moon","bear",3.4,5.8,1]],"cheers":[["bunny",11.2,12.6]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#2F3B55","#161C2B"],"id":"zero","name":"제로 게임"},{"bubbles":[["dog","호두!",3.7,5.0,1],["bear","네!",5.2,5.95,1],["bear","반달!",6.5,7.6,1],["moon","네!",7.8,8.8,1],["moon","후추!",9.8,11.4,1],["bunny","네!",13.3,14.5,1],["cat","나였는데?",14.7,16.0,false],["all","출석부 출석부!",0.9,2.8,false]],"boards":[["손은 앵두, 이름은 후추",9.3,12.8,"속임수"]],"passes":[["dog","cat",3.5,5.2,false],["bear","dog",6.4,7.7,false],["moon","bunny",9.6,12.6,false]],"raises":[["bear",5.2,5.95,"R"],["moon",7.8,8.8,"R"],["bunny",13.3,14.5,"R"]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#3A3C40","#1E1F21"],"id":"roll-call","name":"출석부 게임"},{"bubbles":[["cat","진실!",6.5,7.9,1],["dog","요즘 가장 큰 고민은?",9.3,11.2,false],["cat","음... 비밀!",11.4,12.8,false],["all","진실 혹은 도전 시작!",0.9,2.8,false]],"boards":[["진실 · 도전",6.2,8.8,"하나를 골라요"],["답을 못 했어요",13.2,15.6,""]],"faces":[["cat",13.2,15.6,"closed","sad",1]],"spin":[3.5,5.6,"cat"],"chant":[0.9,2.9],"losers":["cat"],"bg":["#40492C","#1D2114"],"id":"truth-or-dare","name":"진실 혹은 도전"},{"bubbles":[["dog","오리?",9.4,10.4,false],["bunny","펭귄!",10.8,12.2,1],["all","몸으로 말해요 시작!",0.9,2.8,false]],"labels":[["bear","뒤뚱뒤뚱",6.6,8.8,false],[["dog","bunny","bear"],"2개",13.5,15.6,1],[["cat","moon"],"4개",13.5,15.6,false]],"boards":[["제시어 · 펭귄",3.4,5.8,"호두만 봐요"],["정답!",11.4,12.8,""],["시간 끝",13.2,16.0,"1분"]],"stands":[["bear",6.2,12.8]],"cheers":[["bear",6.4,8.8],["bear",9.4,10.6]],"chant":[0.9,2.9],"losers":["dog","bunny","bear"],"bg":["#4B3046","#23151F"],"id":"charades","name":"몸으로 말해요"},{"bubbles":[["dog","동문…",3.6,5.4,1],["bear","서답!",6.3,7.5,1],["bear","작심…",9.6,11.0,1],["moon","삼일!",11.2,12.5,1],["moon","이심…",13.3,14.5,1],["bunny","이심... 이심...",14.6,16.0,false],["all","네 글자 이어말하기 시작!",0.9,2.8,false]],"boards":[["동문서답 · 정답!",7.4,8.8,""],["3초 끝!",15.3,16.2,""]],"passes":[["dog","bear",3.5,5.6,false],["bear","moon",9.5,11.0,false],["moon","bunny",13.2,14.6,false]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#28484B","#122325"],"id":"four-letters","name":"네 글자 이어말하기"},{"bubbles":[["dog","내가 왕!",6.4,8.2,1],["dog","2번이 4번에게 덕담!",9.3,10.9,false],["bear","올해도 건강해!",11.1,12.7,false],["dog","1번은 노래 한 곡!",13.2,14.6,false],["bunny","거절! 카드로!",14.8,16.2,false],["all","왕게임 시작!",0.9,2.8,false]],"labels":[["dog","왕",3.6,16.2,1],["bunny","1번",3.6,5.8,false],["bear","2번",3.6,5.8,false],["cat","3번",3.6,5.8,false],["moon","4번",3.6,5.8,false],["bear","2번",10.6,12.9,1],["moon","4번",10.6,12.9,1],["bunny","1번",14.0,16.2,1]],"raises":[["dog",6.3,8.8,"R"]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#47292C","#1F1214"],"soft":true,"id":"king","name":"왕게임"},{"bubbles":[["dog","어제 뭐 했어?",6.3,8.4,false],["bunny","집에 있었어.",9.3,10.8,false],["moon","영화 봤는데 재밌더라.",11.0,12.7,false],["cat","대박!",13.4,15.0,1],["all","금지어 게임 시작!",0.9,2.8,false]],"labels":[["dog","진짜",3.5,15.6,false],["bunny","아니",3.5,15.6,false],["bear","근데",3.5,15.6,false],["cat","대박",3.5,13.4,false],["moon","맞아",3.5,15.6,false],["cat","대박",13.4,16.0,1]],"boards":[["내 금지어는 나만 몰라요",3.4,5.8,""],["금지어를 말했어요",15.0,16.2,""]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#47292C","#1F1214"],"id":"forbidden-word","name":"금지어 게임"},{"bubbles":[["dog","최근에 크게 웃은 일은?",3.5,5.7,false],["dog","어제 본 강아지 영상!",6.3,8.4,false],["bunny","학창 시절 별명은?",9.8,11.2,false],["bunny","당근 도둑!",11.4,12.7,false],["bear","음... 패스!",14.2,15.8,1],["all","질문 카드 시작!",0.9,2.8,false]],"toks":[["phone","dog","dog",3.3,8.7],["phone","dog","bunny",8.7,9.6],["phone","bunny","bunny",9.6,13.0],["phone","bunny","bear",13.0,13.8],["phone","bear","bear",13.8,16.2]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#40492C","#1D2114"],"id":"question-cards","name":"질문 카드"},{"bubbles":[["dog","만약에 복권에 당첨되면?",3.4,5.7,false],["bear","부모님 집부터!",6.3,8.4,false],["bear","만약에 하늘을 난다면?",9.4,11.2,false],["moon","어... 음...",11.4,12.8,false],["moon","몰라!",14.7,15.9,1],["all","만약에 게임 시작!",0.9,2.8,false]],"boards":[["3초",13.2,14.0,"남은 시간"],["2초",14.0,14.799999999999999,"남은 시간"],["1초",14.799999999999999,15.6,"남은 시간"],["끝!",15.6,16.3,"남은 시간"]],"passes":[["dog","bear",3.5,5.7,false],["bear","moon",9.5,11.2,false]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#40492C","#1D2114"],"id":"what-if","name":"만약에 게임"},{"bubbles":[["bunny","내가 좋아하는 음식은?",3.5,5.7,false],["bear","떡볶이!",9.4,11.0,1],["bear","어?!",14.4,15.8,1],["all","나를 맞혀 봐 시작!",0.9,2.8,false]],"labels":[["bunny","적는 중",6.4,8.8,false]],"boards":[["적어 둔 답 · 마라탕",13.2,16.0,"뒤집어 보니"]],"toks":[["phone","bunny","bunny",3.3,6.0],["card","bunny","bunny",6.3,13.0]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#3B3562","#1A1731"],"id":"know-me","name":"나를 맞혀 봐"},{"bubbles":[["all","하나, 둘, 셋!",6.3,7.4,false],["all","하나, 둘, 셋!",13.2,14.0,false],["all","누가 더 게임 시작!",0.9,2.8,false]],"labels":[["bunny","호두!",7.5,9.2,false],["bear","나!",7.5,9.2,false],["bunny","호두!",14.1,16.0,1],["bear","앵두!",14.1,16.0,1]],"boards":[["누가 더 먼저 사과해?",3.4,9.2,"질문"],["통과!",9.4,10.3,"같은 사람"],["누가 더 늦잠을 자?",10.5,15.5,"다음 질문"]],"chant":[0.9,2.9],"losers":["bunny","bear"],"bg":["#40492C","#1D2114"],"failAt":14.6,"id":"who-more","name":"누가 더 게임"},{"bubbles":[["dog","웃겨 봐!",6.5,8.4,false],["cat","코가 벌렁거려!",9.6,11.6,false],["bunny","푸흡!",13.4,15.3,1],["all","하나, 둘, 셋!",0.9,2.8,false]],"labels":[["bunny","부들부들",10.2,12.8,false]],"boards":[["10초",6.3,8.8,"버티는 중"],["20초",9.3,12.7,"버티는 중"]],"laughs":[[["bunny"],13.4,15.5]],"faces":[[["bunny","bear"],3.4,13.3,"wide","smile",false]],"turns":[["bunny",1,3.4,13.3],["bear",-1,3.4,16.0]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#4B3046","#23151F"],"id":"staring","name":"눈싸움"},{"bubbles":[["bunny","참, 참, 참!",6.3,7.8,1],["bear","참, 참, 참!",10.5,11.9,1],["bunny","아...",13.6,15.2,false],["all","가위 바위 보!",0.9,2.8,false]],"labels":[["bunny","왼쪽",7.7,8.85,false],["bear","오른쪽",7.7,8.85,false],["bear","오른쪽",11.8,12.9,1],["bunny","오른쪽",11.8,12.9,1]],"boards":[["앵두가 공격, 호두가 수비",3.5,5.8,""],["피했어요 · 이제 호두가 공격",9.3,10.4,""],["같은 쪽!",13.2,15.5,""]],"passes":[["bunny","dog",7.6,8.8,1],["bear","cat",11.7,12.9,1]],"turns":[["bear",1,7.6,8.85],["bunny",1,11.7,13.3]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#4B3046","#23151F"],"id":"cham-cham-cham","name":"참참참"},{"bubbles":[["bunny","빠!",6.4,7.5,1],["bear","묵!",9.4,10.5,1],["bunny","따라 냈다...",13.4,15.4,false],["all","가위 바위 보!",0.9,2.8,false]],"labels":[["bunny","주먹",3.5,5.8,false],["bear","가위",3.5,5.8,false],["bunny","보",6.5,8.7,false],["bear","가위",6.5,8.7,false],["bear","주먹",9.5,12.7,1],["bunny","주먹",9.5,12.7,1]],"boards":[["앵두가 공격",4.5,5.8,"주먹이 가위를 이겨요"],["이번엔 호두가 공격",7.7,8.8,"가위가 보를 이겨요"],["같은 모양!",10.8,12.7,"공격한 호두의 승리"]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#4B3A2B","#231A13"],"id":"muk-jji-ppa","name":"묵찌빠"},{"bubbles":[["bunny","매워요?",6.3,7.3,false],["dog","아니요.",7.5,8.6,false],["bear","겨울에 먹어요?",9.3,10.6,false],["dog","네!",10.8,11.5,1],["cat","길에서 팔아요?",11.6,12.8,false],["dog","네!",13.2,13.9,1],["moon","붕어빵!",14.0,15.4,1],["dog","정답...",15.4,16.2,false],["all","스무고개 시작!",0.9,2.8,false]],"boards":[["주제 · 음식",3.8,14.0,"답은 설기만 알아요"]],"toks":[["card","dog","dog",3.4,15.4]],"chant":[0.9,2.9],"losers":["dog"],"bg":["#3B3562","#1A1731"],"id":"twenty-questions","name":"스무고개"},{"bubbles":[["dog","과일 세 가지!",3.4,5.6,false],["bunny","사과, 배, 귤!",6.4,8.4,false],["bunny","우리나라 산 세 가지!",9.3,11.2,false],["bear","한라산, 지리산...",11.4,12.9,false],["bear","어... 어...",13.4,15.6,false],["all","5초 게임 시작!",0.9,2.8,false]],"boards":[["5초",6.2,8.9,"남은 시간"],["3초",13.2,14.0,"남은 시간"],["2초",14.0,14.799999999999999,"남은 시간"],["1초",14.799999999999999,15.6,"남은 시간"],["끝!",15.6,16.3,"남은 시간"]],"passes":[["dog","bunny",3.5,5.6,false],["bunny","bear",9.4,11.2,false]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#28484B","#122325"],"id":"five-seconds","name":"5초 게임"},{"bubbles":[["dog","기차!",3.4,4.4,1],["bunny","차표!",4.6,5.7,1],["bear","표범!",6.3,7.3,1],["cat","범인!",7.5,8.6,1],["moon","인사!",9.4,10.4,1],["dog","사과!",10.6,11.6,1],["bunny","과... 과...",13.3,15.6,false],["all","끝말잇기 시작!",0.9,2.8,false]],"boards":[["\"과\"로 시작하는 낱말",11.7,12.9,"앵두 차례"],["3초",13.2,14.0,"남은 시간"],["2초",14.0,14.799999999999999,"남은 시간"],["1초",14.799999999999999,15.6,"남은 시간"],["끝!",15.6,16.3,"남은 시간"]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#28484B","#122325"],"id":"word-chain","name":"끝말잇기"},{"bubbles":[["bunny","홀이게 짝이게?",6.3,8.6,false],["bear","짝!",9.4,10.6,1],["bunny","홀이야!",13.3,14.5,1],["bear","두 개인 줄...",14.7,16.0,false],["all","홀짝 시작!",0.9,2.8,false]],"boards":[["쥔 개수는 세 개",3.6,5.8,"앵두만 알아요"],["하나, 둘, 셋 · 홀!",11.0,12.8,"펴 보니"]],"toks":[["fist","bunny","bunny",3.4,10.9]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#2F3B55","#161C2B"],"id":"odd-even","name":"홀짝"},{"bubbles":[["dog","후추가 조용했어.",11.0,12.8,false],["all","하나, 둘, 셋!",13.2,14.0,false],["all","마피아 게임 시작!",0.9,2.8,false]],"labels":[["cat","마피아",3.6,5.8,1],["dog","시민",3.6,5.8,false],["bunny","시민",3.6,5.8,false],["bear","사회자",3.6,16.2,false],["moon","시민",3.6,5.8,false],["cat","마피아",6.6,8.9,1],["cat","마피아",14.2,16.0,1]],"boards":[["밤이 되었습니다",6.3,8.9,"사회자"],["낮 · 앵두가 나갔어요",9.3,10.9,"사회자"]],"passes":[["cat","bunny",7.0,8.8,1],["dog","cat",14.1,15.6,1],["moon","cat",14.1,15.6,1]],"faces":[["dog",6.3,8.9,"closed",null,false],["bunny",6.3,8.9,"closed",null,false],["moon",6.3,8.9,"closed",null,false],["cat",11.0,13.2,null,null,1]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#47292C","#1F1214"],"id":"mafia","name":"마피아 게임"},{"bubbles":[["bunny","반달, 좋은데?",6.4,8.6,false],["dog","나는 포기.",9.4,10.8,false],["bunny","승부!",11.0,12.6,1],["moon","나도 승부!",13.3,14.6,1],["all","인디언 포커!",0.9,2.8,false]],"labels":[["dog","7",3.6,16.2,false],["bunny","9",3.6,16.2,false],["cat","5",3.6,16.2,false],["moon","2",3.6,16.2,1]],"boards":[["내 카드만 못 봐요",3.4,5.8,"이마에 댄 카드"],["9 대 2",14.7,16.0,"카드 확인"]],"faces":[["moon",6.4,8.9,null,"smile",false]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#47292C","#1F1214"],"failAt":14.9,"id":"indian-poker","name":"인디언 포커"},{"bubbles":[["dog","과일 이름 대기!",6.4,8.6,false],["bunny","사과!",9.4,10.4,1],["bear","포도!",10.8,11.8,1],["cat","수박!",12.0,12.9,1],["moon","사과!",13.4,14.8,1],["all","아이엠 그라운드!",0.9,2.8,false]],"labels":[["moon","또 나왔어요",14.6,15.95,1]],"boards":[["과일 이름 대기",6.3,12.8,"주제"]],"cheers":[["all",3.3,5.8]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3A3C40","#1E1F21"],"id":"i-am-ground","name":"아이엠그라운드"},{"bubbles":[["dog","아싸, 너!",3.5,5.5,false],["bear","아싸, 너!",6.3,8.4,false],["cat","아싸, 너!",9.4,11.2,false],["dog","아싸 홍삼!",13.3,14.8,false],["bunny","아싸 홍삼!",13.3,14.8,false],["moon","어?",15.0,16.0,1],["all","아싸 홍삼, 에브리바디 홍삼!",0.9,2.8,false]],"boards":[["후추가 호두를 되가리켰어요",11.5,12.9,"홍삼!"]],"passes":[["dog","bear",3.6,5.7,false],["bear","cat",6.4,8.6,false],["cat","bear",9.5,11.4,false]],"cheers":[["dog",13.3,14.9],["bunny",13.3,14.9],["bear",13.3,14.9],["cat",13.3,14.9]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3A3C40","#1E1F21"],"failAt":15.2,"id":"hongsam","name":"홍삼 게임"},{"bubbles":[["dog","몇 마리?",3.5,4.6,false],["bunny","두 마리!",4.8,5.9,1],["bear","잡았다!",6.4,7.5,1],["cat","놓쳤다!",7.7,8.8,false],["moon","잡았다!",9.4,10.8,1],["all","쥐를 잡자, 찍찍찍!",11.2,12.7,false],["dog","잡았다!",13.4,14.8,1],["all","쥐를 잡자, 찍찍찍!",0.9,2.8,false]],"labels":[["bear","한 마리",6.4,8.8,false],["moon","두 마리",9.4,12.8,1],["dog","또 잡았다?",14.6,15.95,1]],"boards":[["두 마리",6.2,16.0,"잡을 쥐"]],"chant":[0.9,2.9],"losers":["dog"],"bg":["#3A3C40","#1E1F21"],"id":"catch-mouse","name":"쥐를 잡자"},{"bubbles":[["dog","삼 육?",3.5,5.0,1],["bunny","십팔!",6.3,7.6,1],["bunny","칠 팔?",9.4,10.9,1],["moon","오십... 사?",13.4,15.0,false],["all","구구단을 외자!",0.9,2.8,false]],"boards":[["3 × 6 = 18",7.7,8.9,"정답"],["7 × 8 = ?",11.2,12.9,"문제"],["7 × 8 = 56",15.0,16.0,"정답"]],"passes":[["dog","bunny",3.6,5.6,false],["bunny","moon",9.5,11.6,false]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#2F3B55","#161C2B"],"failAt":15.2,"id":"gugudan","name":"구구단을 외자"},{"bubbles":[["bunny","내 과자 먹었지?",3.6,5.6,false],["cat","당연하지!",6.3,8.0,1],["cat","너 내 팬이지?",8.2,8.95,false],["bunny","당연하지!",9.4,10.8,1],["bunny","오늘 네가 쏘지?",11.0,12.8,false],["cat","다... 푸하하!",13.4,15.2,false],["all","당연하지 게임!",0.9,2.8,false]],"labels":[["cat","웃었어요",14.8,15.95,1]],"faces":[["cat",13.6,15.4,"closed","laugh",false]],"turns":[["bunny",1,3.3,16.2],["cat",-1,3.3,16.2]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"id":"of-course","name":"당연하지 게임"},{"bubbles":[["dog","떡!",6.4,8.4,1],["bunny","볶!",6.4,8.4,1],["bear","이!",6.4,8.4,1],["cat","집!",6.4,8.4,1],["moon","한 번만 더!",9.4,10.6,false],["dog","떡!",11.0,12.7,1],["bunny","볶!",11.0,12.7,1],["bear","이!",11.0,12.7,1],["cat","집!",11.0,12.7,1],["moon","떡갈비집?",13.4,15.0,false],["all","이구동성!",0.9,2.8,false]],"labels":[["dog","떡",3.6,5.8,false],["bunny","볶",3.6,5.8,false],["bear","이",3.6,5.8,false],["cat","집",3.6,5.8,false],["moon","맞히는 사람",3.6,16.2,false]],"boards":[["정답은 떡볶이집",15.0,16.0,"세 번째도 실패"]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#28484B","#122325"],"failAt":15.2,"id":"same-voice","name":"이구동성"},{"bubbles":[["bear","가라사대 박수!",3.6,5.6,false],["bear","가라사대 손 들어!",6.3,8.4,false],["bear","일어나!",9.4,11.0,1],["bear","가라사대 안 했는데?",13.9,15.8,false],["all","가라사대 게임!",0.9,2.8,false]],"labels":[["bear","진행자",3.6,16.2,false],["cat","일어났어요",13.6,15.95,1]],"boards":[["\"가라사대\"가 없어요",11.1,12.9,"함정"]],"stands":[["cat",13.3,15.6]],"cheers":[["dog",4.4,5.8],["bunny",4.4,5.8],["cat",4.4,5.8],["moon",4.4,5.8]],"raises":[["dog",7.0,8.9,"R"],["bunny",7.0,8.9,"R"],["cat",7.0,8.9,"R"],["moon",7.0,8.9,"R"]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3046","#23151F"],"id":"simon-says","name":"가라사대"},{"bubbles":[["all","산 넘어 산!",0.9,2.8,false]],"boards":[["손뼉",3.4,5.8,"동작 하나"],["손뼉 → 엄지 척",6.3,8.9,"동작 둘"],["손뼉 → 엄지 척 → 으쓱",9.3,12.9,"동작 셋"],["손뼉 → 으쓱?",13.2,14.7,"후추 차례"],["엄지 척을 빼먹었어요",14.8,16.0,"순서"]],"passes":[["dog","bunny",3.8,5.6,false],["bunny","bear",6.6,8.6,false],["bear","cat",9.6,12.6,false],["cat","moon",13.5,14.6,false]],"cheers":[["dog",3.6,5.6],["bunny",6.4,7.4],["bear",9.4,10.4],["cat",13.3,14.4]],"raises":[["bunny",7.5,8.6,"R"],["bear",10.5,11.5,"R"]],"faces":[["bear",11.6,12.6,null,"smile",false]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3046","#23151F"],"failAt":15.0,"id":"mountain","name":"산 넘어 산"},{"bubbles":[["bear","코코코 눈!",3.6,5.6,1],["bear","코코코 입!",6.3,8.2,1],["bear","코코코 귀!",9.4,11.2,1],["bear","귀라고 했는데?",13.9,15.8,false],["all","코코코!",0.9,2.8,false]],"labels":[["bear","진행자",3.6,16.2,false],["cat","속았어요",13.4,15.95,1]],"boards":[["진행자는 턱을 짚어요",11.3,12.9,"함정"]],"raises":[["dog",4.6,5.8,"R"],["bunny",4.6,5.8,"R"],["cat",4.6,5.8,"R"],["moon",4.6,5.8,"R"],["dog",7.2,8.6,"R"],["bunny",7.2,8.6,"R"],["cat",7.2,8.6,"R"],["moon",7.2,8.6,"R"]],"faces":[["cat",13.4,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3046","#23151F"],"kid":true,"id":"coco","name":"코코코"},{"bubbles":[["bear","청기 올려!",3.6,5.4,1],["bear","백기 올려!",6.3,8.0,1],["bear","청기 올리지 마!",9.4,11.4,1],["bear","올리지 말랬는데?",13.9,15.8,false],["all","청기 백기!",0.9,2.8,false]],"labels":[["bear","진행자",3.6,16.2,false],["bunny","올렸어요",13.6,15.95,1]],"boards":[["움직이면 안 돼요",11.5,12.9,"함정"]],"raises":[["dog",4.4,5.8,"R"],["bunny",4.4,5.8,"R"],["cat",4.4,5.8,"R"],["moon",4.4,5.8,"R"],["dog",7.0,8.6,"L"],["bunny",7.0,8.6,"L"],["cat",7.0,8.6,"L"],["moon",7.0,8.6,"L"],["bunny",13.3,15.6,"R"]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#4B3046","#23151F"],"kid":true,"id":"flags","name":"청기 백기"},{"bubbles":[["bunny","가위바위보!",3.6,5.4,1],["cat","하나 빼기 일!",9.4,11.2,1],["all","하나 빼기!",0.9,2.8,false]],"labels":[["cat","졌어요",13.6,15.95,1]],"boards":[["앵두: 가위와 보",5.6,7.2,"두 손"],["후추: 바위와 보",7.3,8.9,"두 손"],["앵두는 보, 후추는 바위",11.3,12.9,"남은 손"],["보가 바위를 이겨요",13.2,14.6,"승부"]],"cheers":[["bunny",13.4,15.8]],"turns":[["bunny",1,3.3,16.2],["cat",-1,3.3,16.2]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"kid":true,"failAt":14.0,"id":"minus-one","name":"하나 빼기"},{"bubbles":[["dog","고양이, 쿵쿵따!",3.5,5.4,1],["bunny","이야기, 쿵쿵따!",6.3,8.2,1],["bear","기러기, 쿵쿵따!",9.4,11.2,1],["cat","기... 기차!",13.4,15.0,false],["all","쿵쿵따!",0.9,2.8,false]],"boards":[["기 → ?",11.9,12.9,"후추 차례"],["\"기차\"는 두 글자",15.0,16.0,"세 글자만"]],"passes":[["dog","bunny",4.6,5.8,false],["bunny","bear",7.4,8.7,false],["bear","cat",10.4,11.8,false]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"kid":true,"failAt":15.2,"id":"kung-kung-tta","name":"쿵쿵따"},{"bubbles":[["moon","무궁화 꽃이...",3.6,5.8,false],["moon","피었습니다!",9.4,11.0,1],["moon","앵두 움직였어!",13.9,15.8,false],["all","무궁화 꽃이 피었습니다!",0.9,2.8,false]],"labels":[["moon","술래",3.6,16.2,false],["bunny","움직였어요",13.6,15.95,1]],"boards":[["외치는 동안만 움직여요",6.0,8.9,"살금살금"],["모두 얼음!",11.1,12.9,"멈춤"]],"cheers":[["dog",4.2,5.8],["bunny",4.2,5.8],["bunny",13.3,14.4]],"turns":[["moon",1,3.6,8.9]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#4B3046","#23151F"],"kid":true,"id":"red-light","name":"무궁화 꽃이 피었습니다"},{"bubbles":[["bear","후추!",13.4,14.8,1],["all","전기 게임!",0.9,2.8,false]],"labels":[["bear","술래",3.6,16.2,false],["cat","들켰어요",13.8,15.95,1]],"boards":[["설기 → 앵두",3.6,5.8,"전기 출발"],["앵두 → 후추",6.3,8.9,"몰래 전달"],["후추 → 반달 → 후추",9.3,12.9,"되돌리기"]],"passes":[["dog","bunny",3.8,5.6,false],["bunny","cat",6.6,8.4,false],["cat","moon",9.6,10.8,false],["moon","cat",11.0,12.4,false]],"faces":[["cat",13.6,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#47292C","#1F1214"],"kid":true,"failAt":14.2,"id":"electric","name":"전기 게임"},{"bubbles":[["dog","깎을수록 커지는 것은?",3.5,5.8,false],["bunny","연필?",9.4,10.6,false],["cat","구멍!",11.7,12.9,1],["all","수수께끼 대결!",0.9,2.8,false]],"boards":[["깎을수록 커지는 것은?",6.2,8.9,"문제"],["땡!",10.7,11.5,"오답"],["정답은 구멍",13.2,14.6,"후추 1점"],["반달 0점",14.8,16.0,"가장 낮은 점수"]],"raises":[["bunny",6.6,8.6,"R"],["cat",10.8,11.6,"R"]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3B3562","#1A1731"],"kid":true,"failAt":15.0,"id":"riddles","name":"수수께끼 대결"},{"bubbles":[["bunny","123!",3.8,5.4,1],["cat","1스트라이크!",6.3,8.0,false],["bunny","247!",9.4,10.8,1],["cat","1스트라이크 2볼!",11.0,12.9,false],["bunny","427!",13.3,14.6,1],["all","숫자 야구!",0.9,2.8,false]],"boards":[["4 2 7",3.4,5.6,"후추의 숫자"],["2가 제자리",8.1,8.9,"1 2 3"],["3스트라이크",14.7,16.0,"앵두 승리"]],"turns":[["bunny",1,3.3,16.2],["cat",-1,3.3,16.2]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#2F3B55","#161C2B"],"kid":true,"failAt":15.0,"id":"number-baseball","name":"숫자 야구"},{"bubbles":[["dog","사과!",3.8,5.4,1],["bunny","수박!",6.3,7.8,1],["bear","포도!",9.4,10.8,1],["cat","빙고!",11.2,12.9,1],["all","빙고!",0.9,2.8,false]],"labels":[["moon","빙고 실패",13.6,15.95,1]],"boards":[["과일",3.4,5.6,"주제"],["있으면 지워요",7.9,8.9,"내 빙고판"],["마지막 사람이 걸려요",13.2,16.0,"결과"]],"cheers":[["bunny",4.6,5.8],["cat",4.6,5.8],["dog",6.9,8.6],["cat",11.2,12.9]],"faces":[["moon",13.4,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#28484B","#122325"],"kid":true,"failAt":14.0,"id":"bingo","name":"빙고"},{"bubbles":[["dog","음식을 차갑게 두는 거!",3.8,5.8,false],["bunny","냉장고!",6.3,7.8,1],["dog","목이 아주 긴 동물!",9.4,11.2,false],["bunny","기린!",11.4,12.9,1],["all","스피드 퀴즈!",0.9,2.8,false]],"labels":[["dog","설명",3.6,12.9,false],["moon","진 편",13.6,15.95,1]],"boards":[["냉장고",3.4,5.6,"제시어"],["정답 하나",7.9,8.9,"설기 편"],["설기 편 2 · 반달 편 1",13.2,16.0,"시간 끝"]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#3B3562","#1A1731"],"kid":true,"failAt":14.0,"id":"speed-quiz","name":"스피드 퀴즈"},{"bubbles":[["dog","시작!",3.6,5.0,1],["bunny","셋, 여덟, 다섯!",6.6,8.6,false],["dog","멈춰!",9.4,10.6,1],["all","10초 맞히기!",0.9,2.8,false]],"labels":[["dog","차례",3.6,12.9,false],["cat","걸렸어요",13.6,15.95,1]],"boards":[["?.??초",5.1,5.9,"가려진 시간"],["속으로만 세요",6.2,8.9,"소리 금지"],["10.42초",10.8,12.9,"설기의 기록"],["후추 12.30초",13.2,16.0,"가장 먼 기록"]],"faces":[["cat",13.4,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#2F3B55","#161C2B"],"failAt":14.0,"id":"ten-seconds","name":"10초 맞히기"},{"bubbles":[["bear","제시어는 세뱃돈!",3.8,5.6,false],["bunny","세!",9.3,10.2,1],["dog","세상에서 제일 좋은 날!",10.4,12.9,false],["all","삼행시 대결!",0.9,2.8,false]],"labels":[["moon","걸렸어요",13.8,15.95,1]],"boards":[["세뱃돈",3.4,5.8,"제시어"],["30초",6.2,8.9,"생각할 시간"],["짝짝짝",13.2,14.4,"박수로 심사"],["반달: 박수 한 번",14.6,16.0,"가장 적은 박수"]],"cheers":[["bunny",13.2,14.4],["bear",13.2,14.4]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#28484B","#122325"],"failAt":14.8,"id":"acrostic","name":"삼행시 대결"},{"bubbles":[["dog","고! 구! 마!",6.3,8.2,1],["bunny","코끼리?",9.4,10.8,false],["bunny","코! 끼! 리!",11.0,12.6,1],["all","고요 속의 외침!",0.9,2.8,false]],"labels":[["dog","첫 사람",3.6,8.9,false],["bunny","걸렸어요",13.8,15.95,1]],"boards":[["고구마",3.4,5.8,"제시어"],["\"코끼리!\"",13.2,14.4,"마지막 답"],["정답은 고구마",14.6,16.0,"앵두부터 틀림"]],"passes":[["dog","bunny",7.4,8.7,false],["bunny","bear",11.6,12.9,false]],"faces":[["bunny",13.6,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#3B3562","#1A1731"],"failAt":14.8,"id":"silent-shout","name":"고요 속의 외침"},{"bubbles":[["dog","강아지를 세 마리 키워",3.8,5.6,false],["bunny","강아지 이름이 뭐야?",6.3,8.0,false],["dog","어... 콩이?",8.1,8.9,false],["bear","하나 둘 셋!",9.4,10.8,1],["dog","거짓은 2번!",13.3,14.6,1],["all","진실 둘 거짓 하나!",0.9,2.8,false]],"labels":[["dog","차례",3.6,12.9,false],["cat","틀렸어요",13.8,15.95,1]],"boards":[["진실 둘, 거짓 하나",3.4,5.8,"세 가지 이야기"],["거짓 번호를 들어요",11.0,12.9,"손가락"],["후추만 1번",14.7,16.0,"틀린 사람"]],"raises":[["bunny",10.6,12.6,"R"],["bear",10.6,12.6,"R"],["cat",10.6,12.6,"R"],["moon",10.6,12.6,"R"]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#40492C","#1D2114"],"failAt":14.8,"id":"two-truths","name":"진실 둘 거짓 하나"},{"bubbles":[["bear","가는 말이 고와야",3.6,5.6,false],["bunny","오는 말이 곱다!",6.3,8.0,1],["bear","낮말은 새가 듣고",9.4,11.0,false],["cat","밤말은 고양이?",11.2,12.9,false],["all","속담 이어 말하기!",0.9,2.8,false]],"labels":[["bear","출제자",3.6,16.2,false],["cat","틀렸어요",13.6,15.95,1]],"boards":[["앵두 1점",8.1,8.9,"정답"],["밤말은 쥐가 듣는다",13.2,14.6,"정답"],["후추 0점",14.8,16.0,"가장 낮은 점수"]],"raises":[["bunny",4.8,5.8,"R"]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3B3562","#1A1731"],"failAt":13.4,"id":"proverbs","name":"속담 이어 말하기"},{"bubbles":[["bunny","시작!",3.6,5.2,1],["bunny","종이 보지 마!",9.4,11.2,false],["bear","하나 둘 셋, 공개!",13.2,14.4,1],["all","안 보고 그리기!",0.9,2.8,false]],"labels":[["cat","걸렸어요",13.8,15.95,1]],"boards":[["30초",6.2,8.9,"그리는 시간"],["눈이 얼굴 밖에",14.5,16.0,"후추의 그림"]],"faces":[["cat",9.4,12.9,null,null,true]],"turns":[["bunny",1,3.3,12.9],["cat",-1,3.3,12.9]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"failAt":14.6,"id":"blind-drawing","name":"안 보고 그리기"},{"bubbles":[["bear","하나 정했어!",3.7,5.6,false],["bear","힌트, 동그란 것!",6.3,8.6,1],["bunny","접시?",9.3,10.3,false],["bear","땡!",10.4,11.1,false],["dog","시계?",11.2,12.1,false],["all","이 안에 있다!",0.9,2.8,false]],"labels":[["bear","출제자",3.6,16.2,false],["cat","걸렸어요",13.8,15.95,1]],"boards":[["설기 정답",12.1,12.9,"맞히면 빠져요"],["정답은 벽시계",13.2,14.6,"공개"],["후추만 못 맞힘",14.8,16.0,"마지막 한 사람"]],"faces":[["cat",13.6,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3B3562","#1A1731"],"failAt":14.8,"id":"in-this-room","name":"이 안에 있다"},{"bubbles":[["dog","6만 원!",6.3,7.4,false],["bunny","8만 2천 원!",7.5,8.9,false],["cat","11만 원?",9.3,10.6,false],["all","영수증 맞히기!",0.9,2.8,false]],"labels":[["cat","걸렸어요",13.6,15.95,1]],"boards":[["계산서는 덮어 둬요",3.4,5.8,"시작 전"],["7만 9천 원",10.9,12.9,"실제 금액"],["후추 3만 1천 원 차이",13.2,16.0,"가장 먼 사람"]],"faces":[["cat",13.4,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#2F3B55","#161C2B"],"failAt":14.0,"id":"bill-guess","name":"영수증 맞히기"},{"bubbles":[["bunny","계란말이!",6.3,8.0,1],["bunny","ㅇㅁㅌ!",9.4,10.8,false],["cat","어묵탕!",11.0,12.4,1],["all","메뉴판 초성!",0.9,2.8,false]],"labels":[["bear","출제자",3.6,8.9,false],["bunny","출제자",9.2,12.9,false],["moon","걸렸어요",13.6,15.95,1]],"boards":[["ㄱㄹㅁㅇ",3.4,5.8,"초성"],["앵두 1점",8.1,8.9,"정답"],["반달 0점",13.2,16.0,"다섯 문제 뒤"]],"chant":[0.9,2.9],"losers":["moon"],"bg":["#28484B","#122325"],"failAt":14.0,"id":"menu-initials","name":"메뉴판 초성"},{"bubbles":[["dog","10시 20분!",6.3,7.5,false],["bunny","10시 45분쯤?",7.6,8.9,false],["cat","11시 30분!",9.3,10.6,false],["all","지금 몇 시?",0.9,2.8,false]],"labels":[["cat","걸렸어요",13.6,15.95,1]],"boards":[["시계 보기 금지",3.4,5.8,"시작 전"],["10시 52분",10.9,12.9,"실제 시각"],["후추 38분 차이",13.2,16.0,"가장 먼 사람"]],"faces":[["cat",13.4,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#2F3B55","#161C2B"],"failAt":14.0,"id":"what-time","name":"지금 몇 시"},{"bubbles":[["bear","밀기!",6.3,7.4,1],["bear","어어어!",13.3,14.8,1],["all","손바닥 밀치기!",0.9,2.8,false]],"labels":[["bunny","쏙!",7.6,8.9,1],["bear","발 뗐어요",14.8,15.95,1]],"boards":[["두 발은 모으고",3.4,5.8,"준비"],["어깨 밀기 · 손 잡기",9.3,12.7,"반칙"]],"stands":[[["bunny","bear"],3.3,16.2]],"cheers":[[["bunny","bear"],3.4,5.9]],"raises":[["bear",6.3,7.6,"L"]],"faces":[["bear",13.3,15.9,"wide",null,true]],"turns":[["bunny",1,3.3,16.0],["bear",-1,3.3,16.0]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#4B3A2B","#231A13"],"failAt":13.8,"id":"palm-push","name":"손바닥 밀치기"},{"bubbles":[["bear","시작!",6.3,7.4,1],["bunny","빠져나왔다!",11.4,12.9,false],["all","엄지 씨름!",0.9,2.8,false]],"labels":[["bunny","엄지 척",3.6,5.8,false],["bear","엄지 척",3.6,5.8,false],["bunny","눌렸어요",13.8,15.95,1]],"boards":[["팔꿈치는 상 위에",7.6,8.9,""],["하나, 둘...",9.3,11.2,"다 같이"],["하나, 둘, 셋!",13.2,16.0,"다 같이"]],"raises":[["bunny",3.6,5.8,"R"],["bear",3.6,5.8,"L"]],"faces":[[["bunny","bear"],6.3,8.9,null,null,true],["bunny",13.3,15.9,"closed","sad",true]],"turns":[["bunny",1,3.3,16.0],["bear",-1,3.3,16.0]],"chant":[0.9,2.9],"losers":["bunny"],"bg":["#4B3A2B","#231A13"],"failAt":14.6,"id":"thumb-war","name":"엄지 씨름"},{"bubbles":[["bear","숟가락!",6.3,7.8,1],["bear","숟가방!",9.4,10.8,false],["bear","숟가락!",13.2,14.2,1],["cat","내 거 없어!",14.4,15.95,false],["all","숟가락 잡기!",0.9,2.8,false]],"labels":[["bear","진행자",3.6,12.9,false],["cat","움찔",10.4,12.7,false],["cat","빈손",14.0,15.95,1]],"boards":[["다섯 명, 숟가락 네 개",3.4,5.8,"준비"]],"cheers":[["all",7.0,8.6],[["dog","bunny","bear","moon"],13.6,15.6]],"faces":[["cat",10.4,12.7,"wide",null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"failAt":14.2,"id":"spoon-grab","name":"숟가락 잡기"},{"bubbles":[["bear","저는 사실...",7.4,8.9,false],["bear","감자입니다.",9.4,11.4,1],["cat","푸하하!",13.3,15.2,1],["all","웃음 참기!",0.9,2.8,false]],"labels":[["bear","웃기는 사람",3.6,5.8,false],["cat","참는 중",10.4,12.9,false],["cat","웃었어요",14.0,15.95,1]],"boards":[["30초",6.2,7.3,"남은 시간"]],"laughs":[[["cat"],13.3,15.9]],"faces":[[["dog","bunny","cat","moon"],3.4,13.2,null,"flat",false],["cat",10.4,13.2,"closed","sad",true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3046","#23151F"],"failAt":13.8,"id":"no-laugh","name":"웃음 참기"},{"bubbles":[["bunny","으악!",9.4,10.8,1],["dog","범인은 후추!",13.2,14.8,1],["all","윙크 암살자!",0.9,2.8,false]],"labels":[["cat","톡!",4.4,5.8,1],["cat","암살자",6.4,8.9,1],["bunny","찡긋?",7.4,8.9,false],["cat","들켰어요",14.0,15.95,1]],"boards":[["모두 눈을 감아요",3.4,5.8,"사회자"],["앵두가 빠졌어요",11.0,12.9,""]],"passes":[["cat","bunny",7.0,8.8,1],["dog","cat",13.3,14.8,false]],"faces":[["all",3.4,5.8,"closed",null,false],["bunny",9.4,15.9,"closed","sad",false],["cat",13.6,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#47292C","#1F1214"],"failAt":14.4,"id":"wink-killer","name":"윙크 암살자"},{"bubbles":[["moon","그만!",6.3,7.5,1],["cat","설기는 빈손!",9.4,10.9,false],["cat","앵두도 빈손!",13.2,14.3,false],["bunny","여기 있지롱!",14.4,15.95,1],["all","동전 어디 있나!",0.9,2.8,false]],"labels":[["dog","숨기는 팀",3.5,5.9,false],["dog","빈손",11.0,12.8,false],["bunny","동전!",14.4,15.95,1]],"boards":[["동전 하나",3.4,5.8,"상 밑에서"]],"raises":[[["dog","bunny","bear"],7.4,8.9,"R"]],"faces":[[["cat","moon"],14.3,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat","moon"],"bg":["#47292C","#1F1214"],"failAt":14.5,"id":"hidden-coin","name":"동전 어디 있나"},{"bubbles":[["bunny","가위!",6.3,7.5,1],["dog","가위!",9.6,10.8,1],["cat","보! ...어?",13.2,14.8,1],["all","지는 가위바위보!",0.9,2.8,false]],"labels":[["bear","진행자",3.5,16.0,false],["bunny","졌다!",7.6,8.9,false],["dog","졌다!",11.0,12.8,false],["cat","이겼어요",14.9,15.95,1]],"boards":[["진행자는 바위",3.6,5.8,""],["지면 성공",9.3,12.8,"거꾸로 생각해요"]],"cheers":[["bunny",7.6,8.9],["dog",11.0,12.6]],"faces":[["cat",14.0,15.9,null,null,true]],"toks":[["fist","bear","bear",4.0,5.9]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"failAt":14.4,"id":"lose-rps","name":"지는 가위바위보"},{"bubbles":[["cat","아, 벽!",14.2,15.95,1],["all","동전 골인!",0.9,2.8,false]],"labels":[["dog","쏙!",7.7,8.9,false],["bunny","또 쏙!",10.7,12.8,false],["cat","0점",14.4,15.95,1]],"boards":[["두 뼘 거리에서",3.5,5.8,"준비"]],"cheers":[["dog",7.7,8.9],["bunny",10.7,12.6]],"faces":[["cat",14.2,15.9,null,null,true]],"toks":[["ecup","bear","bear",3.3,16.0],["coin","dog","bear",6.4,7.6],["coin","bunny","bear",9.4,10.6],["coin","cat","moon",13.2,14.2]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"failAt":14.3,"id":"coin-cup","name":"동전 골인"},{"bubbles":[["dog","간다!",3.5,4.8,1],["bunny","후!",6.3,7.3,1],["moon","후우!",9.3,10.3,1],["all","떨어진다!",13.2,14.4,false],["all","휴지 불기!",0.9,2.8,false]],"labels":[["cat","헉헉",11.6,12.9,false],["cat","걸렸어요",14.6,15.95,1]],"faces":[["cat",11.4,15.9,null,null,true]],"toks":[["tissue","dog","bunny",3.6,5.8],["tissue","bunny","moon",6.5,8.8],["tissue","moon","cat",9.6,11.4],["tissue","cat","cat",11.4,15.9]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"failAt":14.5,"id":"tissue-blow","name":"휴지 불기"},{"bubbles":[["dog","벌써 4층!",6.8,8.7,false],["all","와르르!",13.6,15.0,1],["all","종이컵 탑!",0.9,2.8,false]],"labels":[["cat","조심조심",9.6,12.8,false],["cat","무너졌어요",15.0,15.95,1]],"boards":[["종이컵 열 개",3.4,5.8,"준비"],["하나, 둘...",11.0,12.8,"다 같이"]],"faces":[["cat",9.4,13.3,null,null,true],["cat",13.6,15.9,"wide",null,true]],"toks":[["tower","bunny","bunny",6.3,8.9],["tower","cat","cat",9.3,13.6]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"failAt":13.7,"id":"cup-tower","name":"종이컵 탑"},{"bubbles":[["bunny","하나, 둘, 셋!",7.5,8.9,false],["cat","왜 미끄러워!",11.0,12.9,false],["all","땅콩 옮기기!",0.9,2.8,false]],"labels":[["cat","꼴찌",13.8,15.95,1]],"boards":[["땅콩 스무 알",3.4,5.8,"준비"],["30초",6.2,7.4,"남은 시간"],["앵두 열두 알",9.3,10.8,"기록"],["후추 세 알",13.2,16.0,"기록"]],"cheers":[["bunny",9.3,10.8]],"faces":[["cat",10.9,13.2,null,null,true],["cat",13.3,15.9,"wide","sad",true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3A2B","#231A13"],"failAt":14.0,"id":"peanut-move","name":"땅콩 옮기기"},{"bubbles":[["bear","준비, 시작!",3.6,5.6,false],["bunny","냠, 성공!",9.3,10.9,1],["moon","나도 성공!",11.1,12.9,false],["cat","안 내려와!",13.2,15.0,1],["all","이마 과자!",0.9,2.8,false]],"labels":[["bunny","실룩",6.5,8.8,false],["cat","실룩",6.7,8.8,false],["moon","실룩",6.6,8.8,false],["cat","아직 눈썹",15.0,15.95,1]],"cheers":[["bunny",9.3,10.9],["moon",11.1,12.8]],"faces":[[["bunny","cat","moon"],6.3,8.9,"closed",null,false],["cat",13.2,15.9,"closed","sad",true]],"toks":[["snack","cat","cat",3.4,8.9],["snack","cat","cat",13.1,16.1]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#4B3046","#23151F"],"failAt":14.4,"id":"forehead-snack","name":"이마 과자"},{"bubbles":[["bear","소나기!",3.8,5.7,1],["bunny","기나소!",6.3,7.6,1],["bear","냉장고!",9.3,10.6,false],["dog","고장냉!",10.8,12.0,1],["bear","떡볶이!",13.2,14.1,false],["cat","이... 떡볶?",14.2,15.95,1],["all","거꾸로 말하기!",0.9,2.8,false]],"labels":[["bear","출제자",3.5,6.0,false],["bunny","통과",7.7,8.9,false],["dog","통과",12.0,12.9,false],["cat","땡!",14.6,15.95,1]],"cheers":[["bunny",7.7,8.8]],"faces":[["cat",14.1,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"failAt":14.8,"id":"reverse-word","name":"거꾸로 말하기"},{"bubbles":[["dog","평생 쓰는 컵!",6.3,7.9,1],["cat","이 병뚜껑은...",9.3,10.8,false],["cat","동그랗습니다.",11.0,12.8,false],["all","홈쇼핑 게임!",0.9,2.8,false]],"labels":[["dog","쇼호스트",3.6,5.8,false],["cat","걸렸어요",14.8,15.95,1]],"boards":[["주문 폭주",7.9,8.9,"생방송"],["후추 0표",14.4,16.0,"투표 결과"]],"passes":[["bunny","dog",13.2,14.4,false],["moon","dog",13.3,14.4,false]],"cheers":[["dog",7.9,8.9]],"faces":[["cat",9.4,12.9,null,null,true],["cat",14.4,15.9,"closed","sad",true]],"toks":[["ecup","dog","dog",3.4,5.9],["cap","cat","cat",9.3,12.9]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#40492C","#1D2114"],"failAt":14.8,"id":"home-shopping","name":"홈쇼핑 게임"},{"bubbles":[["dog","배고파?",3.6,5.7,1],["bunny","먹었어.",6.3,7.5,1],["bunny","너는왜?",7.7,8.9,false],["bear","참는중.",9.3,10.6,1],["bear","후추야!",10.9,12.6,false],["cat","나는 괜찮아.",13.2,14.6,1],["all","세글자!",0.9,2.8,false]],"labels":[["cat","걸렸어요",14.8,15.95,1]],"boards":[["다섯 글자",14.7,16.0,"몇 글자?"]],"passes":[["dog","bunny",3.8,5.6,false],["bunny","bear",7.7,8.8,false],["bear","cat",11.0,12.6,false]],"faces":[["cat",14.6,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"failAt":14.8,"id":"three-letters","name":"세 글자 대화"},{"bubbles":[["dog","버스 탔어요?",6.3,7.5,false],["cat","걸어왔습니다.",7.6,8.9,false],["bunny","집이 멀어요?",9.3,10.7,false],["cat","가깝습니다.",10.9,12.7,false],["moon","와, 잘하죠?",13.2,14.3,false],["cat","네!",14.4,15.95,1],["all","네, 아니요 금지!",0.9,2.8,false]],"labels":[["cat","답하는 사람",3.5,5.9,false],["cat","걸렸어요",14.8,15.95,1]],"boards":[["네 · 아니요",3.4,5.8,"금지어"]],"faces":[["cat",10.9,12.7,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"failAt":14.7,"id":"no-yes-no","name":"네·아니요 금지"},{"bubbles":[["dog","간장 공장 공장장!",6.3,8.6,false],["bunny","간장 공장 공장장!",9.3,11.6,false],["cat","간장 콩장 콩장장!",13.2,15.0,1],["all","발음 대결!",0.9,2.8,false]],"labels":[["dog","세 번 성공",8.0,8.9,false],["bunny","성공",11.7,12.9,false],["cat","꼬였어요",15.0,15.95,1]],"boards":[["간장 공장 공장장",3.4,12.9,"오늘의 문장"]],"cheers":[["bunny",11.6,12.8]],"faces":[["cat",14.0,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#28484B","#122325"],"failAt":14.6,"id":"tongue-twister","name":"발음 대결"},{"bubbles":[["dog","잘 봐 둬!",3.6,5.7,false],["bear","컵이 옮겨졌어!",9.4,11.4,1],["cat","난 전혀...",13.2,14.8,false],["all","뭐가 바뀌었게?",0.9,2.8,false]],"labels":[["bear","정답",11.5,12.9,false],["cat","못 찾았어요",14.9,15.95,1]],"boards":[["모두 눈 감기",6.2,8.8,""]],"cheers":[["bear",11.5,12.8]],"faces":[[["bunny","bear","cat","moon"],6.3,8.9,"closed",null,false],["cat",13.3,15.9,"wide",null,true]],"toks":[["ecup","dog","dog",3.4,6.2],["ecup","dog","bunny",6.6,7.8],["ecup","bunny","bunny",7.8,16.0]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3B3562","#1A1731"],"failAt":14.4,"id":"what-changed","name":"뭐가 바뀌었게"},{"bubbles":[["bear","눈 감아!",3.7,5.6,false],["cat","종소리?",9.3,10.6,false],["dog","컵이다!",10.8,12.4,1],["all","무슨 소리게?",0.9,2.8,false]],"labels":[["bear","출제자",3.5,5.9,false],["dog","정답",12.4,13.0,false],["cat","걸렸어요",13.8,15.95,1]],"boards":[["땡, 땡",6.2,8.9,"무슨 소리?"],["후추 0점",13.2,16.0,"다섯 문제 뒤"]],"faces":[[["dog","bunny","cat","moon"],3.4,13.0,"closed",null,false],["cat",13.3,15.9,null,null,true]],"toks":[["ecup","bear","bear",6.2,12.9]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#3B3562","#1A1731"],"failAt":14.0,"id":"what-sound","name":"무슨 소리게"},{"bubbles":[["moon","만두가 의사를 샀다!",13.2,14.8,1],["all","귓속말 전달!",0.9,2.8,false]],"labels":[["dog","소곤소곤",6.4,7.5,false],["bunny","소곤소곤",7.7,8.9,false],["bear","만두...?",9.4,10.8,1],["cat","소곤소곤",11.0,12.8,false],["bear","범인 발견",14.9,15.95,1]],"boards":[["앵두가 우산을 샀다",3.4,5.8,"첫 문장"]],"passes":[["dog","bunny",6.3,7.5,1],["bunny","bear",7.7,8.9,1],["bear","cat",9.3,10.8,1],["cat","moon",11.0,12.8,1]],"faces":[["bear",14.6,15.9,null,null,true]],"toks":[["card","dog","dog",3.3,5.9]],"chant":[0.9,2.9],"losers":["bear"],"bg":["#3B3562","#1A1731"],"failAt":14.9,"id":"whisper-chain","name":"귓속말 전달"},{"bubbles":[["all","가장 작은 수!",0.9,2.8,false]],"labels":[["dog","1",6.8,12.9,false],["bunny","1",6.8,12.9,false],["bear","2",6.8,12.9,false],["cat","4",6.8,12.9,false],["moon","3",6.8,12.9,false],["cat","걸렸어요",13.8,15.95,1]],"boards":[["1 2 3 4 5",3.4,5.8,"하나만 골라요"],["1은 겹쳐서 지워요",9.3,10.9,""],["호두의 2가 이겨요",11.1,12.9,""],["후추만 남았어요",13.2,16.0,"몇 판 뒤"]],"cheers":[["bear",11.2,12.8]],"raises":[["all",6.4,8.9,"R"]],"faces":[["cat",13.3,15.9,null,null,true]],"chant":[0.9,2.9],"losers":["cat"],"bg":["#2F3B55","#161C2B"],"failAt":14.0,"id":"smallest-number","name":"가장 작은 수"}];
const T0 = .6, T1 = 16.98, now = document.getElementById('hero-now');
let bag = [], act = null, t = T0, last = 0, seen = true;
function nextAct() {
  if (!bag.length) { bag = ACTS.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (act && ACTS[bag[bag.length - 1]] === act) bag.unshift(bag.pop()); }
  act = ACTS[bag.pop()]; setScript(act); t = T0; host.dataset.act = act.name;
  if (now) { now.textContent = '지금 하는 게임 · ' + act.name; now.href = '/game/' + act.id + '/'; now.hidden = false; }
}
nextAct(); renderAt(t); host.classList.add('live');
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitEpoch++; });
// 보일 때만, 초당 30장까지만 그린다
if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(host);
function frame(ts) {
  requestAnimationFrame(frame);
  if (!last) last = ts;
  const dt = ts - last;
  if (!seen || document.hidden) { last = ts; return; }
  if (dt < 32) return;
  last = ts; t += Math.min(dt, 100) / 1000;
  if (t >= T1) nextAct();
  renderAt(t);
}
requestAnimationFrame(frame);
})();
