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
js = js.replace("const S = document.getElementById('s');", "const S = document.createElementNS(NS, 'svg');\nS.setAttribute('viewBox', '0 300 1080 1100'); S.setAttribute('class', 'hero-live'); S.setAttribute('aria-hidden', 'true');")
js = js.replace("'g' + (gid++)", "'hg' + (gid++)").replace("id: 'sh'", "id: 'hsh'").replace("id: 'soft'", "id: 'hsoft'")
js = re.sub(r",?\s*filter: 'url\(#sh\)'", '', js)                           # 매 장면 그림자 계산은 휴대폰에 무겁다
assert 'url(#sh)' not in js and "getElementById('s')" not in js
loop = r'''
/* ---------- 첫 화면 되풀이 대본: 공공칠빵 한 판, 12초마다 처음 모습으로 돌아온다 ---------- */
const L = 12, TAU = Math.PI * 2;
const BUBBLES = [['dog', '공!', .6, 1.5, true], ['cat', '공!', 1.7, 2.6, true], ['bunny', '칠!', 2.8, 3.7, true], ['moon', '빵!', 3.9, 4.9, true],
  ['bunny', '으악!', 5.0, 6.5, false], ['cat', '으악!', 5.0, 6.5, false], ['bear', '한 판 더!', 9.0, 10.8, false]];
const PASSES = [['dog', 'cat', .55, 1.55], ['cat', 'bunny', 1.65, 2.65], ['bunny', 'moon', 2.75, 3.75], ['moon', 'bear', 3.85, 4.95]];
const SHOCKS = [['bunny', 4.95, 6.6], ['cat', 4.95, 6.6]];
const BLINKS = { dog: [3.2, 7.9, 11.2], bunny: [1.1, 8.6], bear: [2.2, 7.2], cat: [4.4, 9.6], moon: [1.9, 6.1, 10.4] };
const X = Object.fromEntries(CAST.map(c => [c.key, c.x]));
const lookAt = (key, target) => [clamp((X[target] - X[key]) / 60, -9, 9), 0];
const span = (t, t0, t1, i = .22, o = .22) => (t < t0 || t > t1 ? 0 : Math.min(easeOut(prog(t, t0, i)), 1 - easeInOut(prog(t, t1 - o, o))));
function renderAt(t) {
  const st = {};
  CAST.forEach((c, i) => { st[c.key] = { s: 0, bounce: 4 + 4 * Math.sin(TAU * t * 10 / L + i * 1.3), mouth: 'smile', eyes: 'open', look: [0, 0], armL: 14, armR: 14, squash: 0 }; });
  CAST.forEach(c => { if (BLINKS[c.key].some(b => t >= b && t < b + .13)) st[c.key].eyes = 'closed'; });
  // 말하는 동안 입을 벌리고, 나머지는 말하는 쪽을 본다
  BUBBLES.forEach(([key, , t0, t1]) => { if (t >= t0 && t < t1) { if (Math.sin((t - t0) * 14) > -.3) st[key].mouth = 'open'; CAST.forEach(c => { if (c.key !== key) st[c.key].look = lookAt(c.key, key); }); } });
  // 가리키기
  let arrowK = 0, arrowFrom = null, arrowTo = null;
  PASSES.forEach(([key, to, t0, t1]) => {
    const k = span(t, t0, t1, .2, .2); if (k <= 0) return;
    const right = X[to] > X[key];
    st[key][right ? 'armR' : 'armL'] = lerp(14, 104 + 6 * Math.sin((t - t0) * 9), k); st[key][right ? 'armL' : 'armR'] = lerp(14, 60, k);
    st[key].tilt = (right ? 7 : -7) * k; st[key].look = lookAt(key, to); st[to].look = lookAt(to, key); if (t > t0 + .4) st[to].eyes = 'wide';
    arrowK = t > t1 - .16 ? 0 : prog(t, t0 + .1, .45); arrowFrom = chars[key]; arrowTo = chars[to];
  });
  // "빵" 맞은 곰은 눈이 동그래지고, 양옆은 두 손을 번쩍
  if (t >= 4.2 && t < 6.5) { st.bear.eyes = 'wide'; st.bear.mouth = 'open'; }
  SHOCKS.forEach(([key, t0, t1]) => { const k = span(t, t0, t1, .16, .22); if (k > 0) { const w = 7 * Math.sin((t - t0) * 16); st[key].armL = lerp(14, 158 + w, k); st[key].armR = lerp(14, 158 - w, k); st[key].eyes = 'wide'; st[key].mouth = 'shock'; st[key].bounce += 9 * k * Math.abs(Math.sin((t - t0) * 7)); } });
  // 다 같이 웃는다
  if (t >= 6.7 && t < 8.4) CAST.forEach((c, i) => { st[c.key].mouth = 'laugh'; st[c.key].eyes = 'closed'; st[c.key].bounce += 10 * span(t, 6.7, 8.4, .2, .3) * Math.abs(Math.sin((t - 6.7) * 9 + i)); });
  // 다음 판을 기다리며 박자를 탄다. 끝에서는 처음 자세로 돌아온다
  const beat = span(t, 8.5, 11.8, .5, .6);
  if (beat > 0) CAST.forEach((c, i) => { const w = Math.sin(TAU * t * 10 / L + i * 1.3); st[c.key].armL = lerp(14, 52 + 22 * w, beat); st[c.key].armR = lerp(14, 52 - 22 * w, beat); });
  const more = span(t, 9.0, 10.8, .25, .3);
  if (more > 0) { st.bear.armR = lerp(st.bear.armR, 150, more); st.bear.bounce += 6 * more; }
  CAST.forEach(c => setChar(chars[c.key], st[c.key]));
  CAST.forEach(c => { let k = 0, w = 0; SHOCKS.forEach(([key, t0, t1]) => { if (key === c.key) { const v = span(t, t0, t1, .16, .22); if (v > k) { k = v; w = 7 * Math.sin((t - t0) * 16); } } }); setPaws(chars[c.key], k, w); });
  const pop = (t0, t1) => t < t0 || t > t1 ? 0 : Math.min(prog(t, t0, .2), 1 - prog(t, t1 - .14, .14));
  let slot = 0;
  BUBBLES.forEach(([key, text, t0, t1, big]) => { const k = pop(t0, t1); if (k > 0 && slot < bubbles.length) setBubble(bubbles[slot++], chars[key], text, k, big); });
  for (; slot < bubbles.length; slot++) setBubble(bubbles[slot], chars.dog, '', 0);
  if (arrowFrom) setArrow(arrowFrom, arrowTo, arrowK, 470); else setArrow(chars.dog, chars.bear, 0, 470);
}
deck.setAttribute('display', 'none');
renderAt(0);
host.appendChild(S); host.classList.add('live');
// 보일 때만, 초당 30장까지만 그린다
let seen = true, last = 0, start = performance.now();
if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(host);
function frame(now) {
  requestAnimationFrame(frame);
  if (!seen || document.hidden || now - last < 32) return;
  last = now; renderAt(((now - start) / 1000) % L);
}
requestAnimationFrame(frame);
'''
out = ('/* 술껨 첫 화면: 술게임 하는 마스코트 다섯. src/hero_build.py 가 만든 파일이라 직접 고치지 않는다. */\n'
       "(function () {\n'use strict';\nconst host = document.querySelector('.hero-art');\n"
       "if (!host || !window.requestAnimationFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n"
       + js + loop + '})();\n')
(ROOT / 'assets/hero.js').write_text(out, encoding='utf-8')
print('hero.js', len(out), 'bytes')
