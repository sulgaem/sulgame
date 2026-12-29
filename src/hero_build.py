#!/usr/bin/env python3
"""첫 화면의 움직이는 마스코트(assets/hero.js)를 만든다. 실행: python3 src/hero_build.py
그림 그리는 코드는 게임 영상 장면(src/video/tofu-scene.html)의 것을 그대로 쓰고, 12초짜리 끊김 없는 되풀이 대본만 새로 붙인다."""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / 'src/video/tofu-scene.html').read_text(encoding='utf-8')
js = src[src.index('<script>') + 8:src.index('</script>')]
js = js[:js.index('/* ---------- 위아래 고정 영역')]                       # 자막·로고·대본은 뺀다
a, b = js.index('/* ---------- 배경: 어두운 스튜디오'), js.index('/* ---------- 마스코트')
js = js[:a] + js[b:]                                                        # 배경도 뺀다(첫 화면의 초록 판 위에 그린다)
js = js.replace("const S = document.getElementById('s');", "const S = document.createElementNS(NS, 'svg');\nS.setAttribute('viewBox', '0 270 1080 1130'); S.setAttribute('class', 'hero-live'); S.setAttribute('aria-hidden', 'true');")
js = js.replace("'g' + (gid++)", "'hg' + (gid++)").replace("id: 'sh'", "id: 'hsh'").replace("id: 'soft'", "id: 'hsoft'")
js = re.sub(r",?\s*filter: 'url\(#sh\)'", '', js)                           # 매 장면 그림자 계산은 휴대폰에 무겁다
assert 'url(#sh)' not in js and "getElementById('s')" not in js
loop = r'''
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
'''
out = ('/* 술껨 첫 화면: 술게임 하는 마스코트 다섯. src/hero_build.py 가 만든 파일이라 직접 고치지 않는다. */\n'
       "(function () {\n'use strict';\nconst host = document.querySelector('.hero-art');\n"
       "if (!host || !window.requestAnimationFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n"
       + js + loop + '})();\n')
(ROOT / 'assets/hero.js').write_text(out, encoding='utf-8')
print('hero.js', len(out), 'bytes')
