/* 술껨 첫 화면: 술게임 하는 마스코트 다섯. src/hero_build.py 가 만든 파일이라 직접 고치지 않는다. */
(function () {
'use strict';
const host = document.querySelector('.hero-art');
if (!host || !window.requestAnimationFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

/* 술껨 게임 영상 장면. window.renderAt(초)로 원하는 순간을 그린다. 장면 내용은 window.SCRIPT 로 바꾼다. */
const NS = 'http://www.w3.org/2000/svg';
const S = document.createElementNS(NS, 'svg');
S.setAttribute('viewBox', '0 270 1080 1130'); S.setAttribute('class', 'hero-live'); S.setAttribute('aria-hidden', 'true');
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
const bubbles = [makeBubble(), makeBubble(), makeBubble()];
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
const stamps = [makeStamp(), makeStamp()];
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


/* ---------- 첫 화면 되풀이: 영상이 있는 게임을 한 판씩, 순서는 그때그때 뽑는다 ----------
   판마다 처음과 끝이 같은 앉은 자세라서 어떤 순서로 이어도 끊기지 않는다. 새 영상이 생기면 ACTS에 한 판을 더한다. */
const TAU = Math.PI * 2;
const ORDER = CAST.map(c => c.key);
const X = Object.fromEntries(CAST.map(c => [c.key, c.x]));
const lookAt = (key, target) => [clamp((X[target] - X[key]) / 60, -9, 9), 0];
const span = (t, t0, t1, i = .22, o = .22) => (t < t0 || t > t1 ? 0 : Math.min(easeOut(prog(t, t0, i)), 1 - easeInOut(prog(t, t1 - o, o))));
const NAMES = { 1: '한 모', 2: '두 모', 3: '세 모', 4: '네 모', 5: '다섯 모' };
const moOf = (center, key) => { const n = ORDER.length, d = ((ORDER.indexOf(key) - ORDER.indexOf(center)) % n + n) % n; return [3, 2, 1, 5, 4][d]; };
const others = k => ORDER.filter(x => x !== k);
const ACTS = [
  { name: '공공칠빵', L: 12,
    bubbles: [['dog', '공!', .6, 1.5, true], ['cat', '공!', 1.7, 2.6, true], ['bunny', '칠!', 2.8, 3.7, true], ['moon', '빵!', 3.9, 4.9, true], ['bunny', '으악!', 5.0, 6.5], ['cat', '으악!', 5.0, 6.5], ['bear', '한 판 더!', 9.0, 10.8]],
    passes: [['dog', 'cat', .55, 1.55], ['cat', 'bunny', 1.65, 2.65], ['bunny', 'moon', 2.75, 3.75], ['moon', 'bear', 3.85, 4.95]],
    shocks: [['bunny', 4.95, 6.6], ['cat', 4.95, 6.6]], laugh: [[ORDER, 6.7, 8.4]], sway: [8.5, 11.8],
    extra(t, st) { if (t >= 4.2 && t < 6.5) { st.bear.eyes = 'wide'; st.bear.mouth = 'open'; } const k = span(t, 9.0, 10.8, .25, .3); if (k > 0) { st.bear.armR = lerp(st.bear.armR, 150, k); st.bear.bounce += 6 * k; } } },
  { name: '눈치게임', L: 10.8,
    bubbles: [['cat', '눈치게임 시작!', .5, 1.7], ['dog', '1!', 2.1, 3.0, true], ['bear', '2!', 3.4, 4.3, true], ['bunny', '3!', 5.0, 6.1, true], ['moon', '3!', 5.0, 6.1, true]],
    stands: [['dog', 2.0, 7.7], ['bear', 3.3, 7.7], ['bunny', 4.9, 7.7], ['moon', 4.9, 7.7]],
    stamps: [['bunny', 6.25, 7.5, -7], ['moon', 6.25, 7.5, 6]], laugh: [[['dog', 'bear', 'cat'], 6.4, 7.7]], sway: [8.3, 10.6],
    extra(t, st) { if (t >= 6.1 && t < 7.6) ['bunny', 'moon'].forEach(k => { st[k].eyes = 'wide'; st[k].mouth = 'shock'; st[k].sweat = clamp((t - 6.1) * 3, 0, .9) * (1 - prog(t, 7.3, .3)); }); } },
  { name: '바니바니', L: 12,
    bubbles: [['moon', '바니바니', .6, 1.75], ['moon', '바니바니!', 1.9, 2.9], ['bunny', '바니바니', 3.1, 5.0], ['dog', '당근당근', 3.4, 5.0], ['bear', '당근당근', 3.4, 5.0], ['bunny', '바니바니!', 5.3, 6.3], ['cat', '바니바니', 6.5, 8.3], ['bear', '당근당근', 6.8, 8.3], ['moon', '당근당근', 6.8, 8.3]],
    ears: [['moon', .5, 1.85], ['bunny', 3.0, 5.2], ['cat', 6.4, 8.4]],
    passes: [['moon', 'bunny', 1.9, 2.95], ['bunny', 'cat', 5.3, 6.3]],
    carrots: [['dog', 3.35, 5.1], ['bear', 3.35, 5.1], ['bear', 6.75, 8.4], ['moon', 6.75, 8.4]], laugh: [[ORDER, 8.7, 10.1]], sway: [10.2, 11.8] },
  { name: '두부 게임', L: 12,
    turns: [[.5, 3.15, 'bear'], [3.3, 5.75, 'bunny'], [5.9, 10.4, 'cat']],
    bubbles: [['bear', '두부, 네 모!', 1.6, 3.0], ['bunny', '두부, 한 모!', 4.2, 5.6], ['cat', '두부, 두 모!', 6.6, 8.0], ['moon', '어? 나야?', 8.3, 9.3]],
    passes: [['bear', 'bunny', 1.8, 3.05], ['bunny', 'cat', 4.4, 5.65], ['cat', 'moon', 6.8, 8.05]], laugh: [[others('moon'), 9.4, 10.5]], sway: [10.6, 11.8],
    extra(t, st) { if (t >= 6.9 && t < 8.3) { st.moon.eyes = 'closed'; st.moon.look = [0, -3]; } if (t >= 8.3 && t < 9.4) { st.moon.eyes = 'wide'; st.moon.mouth = t < 9.0 ? 'open' : 'shock'; st.moon.sweat = clamp((t - 8.3) * 3, 0, .9); const k = span(t, 8.3, 9.4); st.moon.armL = lerp(14, 110, k); st.moon.armR = lerp(14, 110, k); } } },
];
function renderAct(A, t, T) {
  const st = {};
  CAST.forEach((c, i) => { st[c.key] = { s: 0, bounce: 4 + 4 * Math.sin(TAU * T / 1.2 + i * 1.3), mouth: 'smile', eyes: 'open', look: [0, 0], armL: 14, armR: 14, squash: 0 }; });
  CAST.forEach((c, i) => { if ((T + i * 1.37) % 4.3 < .13) st[c.key].eyes = 'closed'; });                    // 가끔 눈을 깜빡인다
  (A.bubbles || []).forEach(([key, , t0, t1]) => { if (t >= t0 && t < t1) { if (Math.sin((t - t0) * 14) > -.3) st[key].mouth = 'open'; CAST.forEach(c => { if (c.key !== key) st[c.key].look = lookAt(c.key, key); }); } });
  (A.stands || []).forEach(([key, t0, t1]) => { const k = span(t, t0, t1, .25, .35); if (k > 0) { st[key].s = k; st[key].armL = lerp(14, 40, k); st[key].armR = lerp(14, 40, k); } });
  (A.ears || []).forEach(([key, t0, t1]) => { const k = span(t, t0, t1); if (k > 0) { const w = 10 * Math.sin((t - t0) * 11); st[key].armL = lerp(14, 163 + w, k); st[key].armR = lerp(14, 163 - w, k); st[key].bounce += 6 * k * Math.abs(Math.sin((t - t0) * 5.5)); } });
  let arrowK = 0, arrowFrom = null, arrowTo = null;
  (A.passes || []).forEach(([key, to, t0, t1]) => {
    const k = span(t, t0, t1, .2, .2); if (k <= 0) return;
    const right = X[to] > X[key];
    st[key][right ? 'armR' : 'armL'] = lerp(14, 104 + 6 * Math.sin((t - t0) * 9), k); st[key][right ? 'armL' : 'armR'] = lerp(14, 60, k);
    st[key].tilt = (right ? 7 : -7) * k; st[key].look = lookAt(key, to); st[to].look = lookAt(to, key);
    arrowK = t > t1 - .16 || (A.turns && Math.abs(X[to] - X[key]) < 260) ? 0 : prog(t, t0 + .1, .45); arrowFrom = chars[key]; arrowTo = chars[to];
  });
  (A.carrots || []).forEach(([key, t0, t1]) => { const k = span(t, t0, t1); if (k > 0) { const w = Math.sin((t - t0) * 10); st[key].armL = lerp(14, 128 + 16 * w, k); st[key].armR = lerp(14, 128 - 16 * w, k); st[key].bounce += 5 * k * Math.abs(w); } });
  (A.shocks || []).forEach(([key, t0, t1]) => { const k = span(t, t0, t1, .16, .22); if (k > 0) { const w = 7 * Math.sin((t - t0) * 16); st[key].armL = lerp(14, 158 + w, k); st[key].armR = lerp(14, 158 - w, k); st[key].eyes = 'wide'; st[key].mouth = 'shock'; st[key].bounce += 9 * k * Math.abs(Math.sin((t - t0) * 7)); } });
  (A.laugh || []).forEach(([keys, t0, t1]) => { if (t >= t0 && t < t1) keys.forEach((k, i) => { st[k].mouth = 'laugh'; st[k].eyes = 'closed'; st[k].bounce += 10 * span(t, t0, t1, .2, .3) * Math.abs(Math.sin((t - t0) * 9 + i)); }); });
  if (A.sway) { const k = span(t, A.sway[0], A.sway[1], .5, .6); if (k > 0) CAST.forEach((c, i) => { const w = Math.sin(TAU * T / 1.2 + i * 1.3); st[c.key].armL = lerp(st[c.key].armL, 52 + 22 * w, k); st[c.key].armR = lerp(st[c.key].armR, 52 - 22 * w, k); }); }
  if (A.extra) A.extra(t, st);
  CAST.forEach(c => setChar(chars[c.key], st[c.key]));
  CAST.forEach(c => { let k = 0, w = 0; (A.ears || []).concat(A.shocks || []).forEach(([key, t0, t1]) => { if (key === c.key) { const v = span(t, t0, t1, .16, .22); if (v > k) { k = v; w = 8 * Math.sin((t - t0) * 12); } } }); setPaws(chars[c.key], k, w); });
  const pop = (t0, t1) => t < t0 || t > t1 ? 0 : Math.min(prog(t, t0, .2), 1 - prog(t, t1 - .14, .14));
  // 두부 게임의 이름표
  let up = 0;
  CAST.forEach((c, i) => {
    let k = 0, text = '', hot = false;
    (A.turns || []).forEach(([t0, t1, center]) => { const mo = moOf(center, c.key), wait = Math.abs(mo - 3) * .12; const v = t < t0 + wait || t > t1 ? 0 : Math.min(prog(t, t0 + wait, .22), 1 - prog(t, t1 - .12, .12)); if (v > k) { k = v; text = NAMES[mo]; hot = mo === 3; } });
    let pulse = 0; if (A.turns) A.passes.forEach(([, to, p0, p1]) => { if (to === c.key && t >= p0 && t < p1) pulse = Math.abs(Math.sin((t - p0) * 7)); });
    setLabel(labels[i], chars[c.key], text, k * (1 + .22 * pulse), hot || pulse > 0); up = Math.max(up, Math.min(k, 1));
  });
  window.LABEL_UP = 88 * up; window.BUBBLE_CEIL = up > 0 ? Math.min(...CAST.map(c => chars[c.key].topY)) - 46 - 38 - 18 : 1e9;
  let slot = 0;
  (A.bubbles || []).forEach(([key, text, t0, t1, big]) => { const k = pop(t0, t1); if (k > 0 && slot < bubbles.length) setBubble(bubbles[slot++], chars[key], text, k, !!big); });
  for (; slot < bubbles.length; slot++) setBubble(bubbles[slot], chars.dog, '', 0);
  let ss = 0;
  (A.stamps || []).forEach(([key, t0, t1, rot]) => { const k = pop(t0, t1); if (k > 0 && ss < stamps.length) setStamp(stamps[ss++], chars[key], k, rot); });
  for (; ss < stamps.length; ss++) setStamp(stamps[ss], chars.dog, 0, 0);
  let cs = 0;
  (A.carrots || []).forEach(([key, t0, t1]) => { const k = pop(t0, t1); if (k > 0 && cs < carrots.length - 1) { const w = 10 * Math.sin((t - t0) * 10); setCarrot(carrots[cs++], chars[key], -1, k, w); setCarrot(carrots[cs++], chars[key], 1, k, -w); } });
  for (; cs < carrots.length; cs++) setCarrot(carrots[cs], chars.dog, 1, 0);
  if (arrowFrom) setArrow(arrowFrom, arrowTo, arrowK, 470); else setArrow(chars.dog, chars.bear, 0, 470);
}
deck.setAttribute('display', 'none');
let act = ACTS[Math.floor(Math.random() * ACTS.length)], actT = 0, total = 0, last = 0, seen = true;
const nextAct = () => { let n; do { n = ACTS[Math.floor(Math.random() * ACTS.length)]; } while (ACTS.length > 1 && n === act); return n; };
renderAct(act, 0, 0);
host.appendChild(S); host.classList.add('live'); host.dataset.act = act.name;
// 보일 때만, 초당 30장까지만 그린다. 한 판이 끝나면 다음 판을 뽑는다
if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(host);
function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  const dt = now - last;
  if (!seen || document.hidden) { last = now; return; }
  if (dt < 32) return;
  last = now; const step = Math.min(dt, 100) / 1000; actT += step; total += step;
  if (actT >= act.L) { actT -= act.L; act = nextAct(); host.dataset.act = act.name; }
  renderAct(act, actT, total);
}
requestAnimationFrame(frame);
})();
