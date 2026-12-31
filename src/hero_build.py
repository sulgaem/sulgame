#!/usr/bin/env python3
"""첫 화면의 움직이는 마스코트(assets/hero.js)를 만든다. 실행: python3 src/hero_build.py
게임 영상과 같은 엔진(src/video/engine.html)과 같은 대본(src/video/gen-scripts.py)을 쓴다.
영상이 있는 모든 게임을 한 판씩, 순서는 그때그때 뽑아서 이어 보여 준다."""
import importlib.util, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('scripts', ROOT / 'src/video/gen-scripts.py'); scripts = importlib.util.module_from_spec(spec); spec.loader.exec_module(scripts)
D, B, R, C, M, ALL = 'dog', 'bunny', 'bear', 'cat', 'moon', 'all'
# 따로 만든 영상 네 편(눈치게임, 바니바니, 공공칠빵, 두부)은 첫 화면용 대본을 여기 둔다
EXTRA = {
    'nunchi': dict(intro='눈치게임 시작!', losers=[B, M], failAt=14.0,
                   stands=[[D, 3.4, 16.2], [R, 6.3, 16.2], [C, 9.4, 16.2], [[B, M], 13.3, 16.2]],
                   bubbles=[[D, '1!', 3.4, 4.4, 1], [R, '2!', 6.3, 7.3, 1], [C, '3!', 9.4, 10.4, 1], [B, '4!', 13.3, 14.5, 1], [M, '4!', 13.3, 14.5, 1]],
                   boards=[['동시에 외쳤어요', 14.6, 16.0, '']]),
    'bunny': dict(intro='하늘에서 내려온 토끼가 하는 말!', losers=[M], failAt=15.3,
                  ears=[[M, 3.4, 5.7], [B, 6.3, 8.8], [C, 9.4, 12.7], [D, 13.3, 15.4]],
                  carrots=[[D, 6.6, 8.8], [R, 6.6, 8.8], [R, 9.7, 12.7], [M, 9.7, 12.7], [B, 13.6, 15.4]],
                  bubbles=[[M, '바니바니', 3.5, 5.5, 0], [B, '바니바니', 6.4, 8.6, 0], [D, '당근당근', 6.8, 8.6, 0], [R, '당근당근', 6.8, 8.6, 0], [C, '바니바니', 9.5, 12.4, 0], [R, '당근당근', 9.9, 12.4, 0], [M, '당근당근', 9.9, 12.4, 0],
                           [D, '바니바니', 13.4, 15.2, 0], [B, '당근당근', 13.8, 15.2, 0], [M, '어?', 15.2, 16.0, 1]],
                  passes=[[M, B, 5.0, 5.9, 0], [B, C, 8.0, 8.9, 0], [C, D, 12.0, 12.9, 0]]),
    'zero-zero-seven': dict(intro='공공칠빵!', losers=[C], failAt=15.2,
                            bubbles=[[D, '공!', 3.5, 4.5, 1], [C, '공!', 6.3, 7.3, 1], [B, '칠!', 9.4, 10.4, 1], [M, '빵!', 11.4, 12.4, 1], [B, '으악!', 13.3, 14.6, 1], [C, '...으악?', 15.0, 16.0, 0]],
                            passes=[[D, C, 3.5, 4.7, 0], [C, B, 6.3, 7.5, 0], [B, M, 9.4, 10.6, 0], [M, R, 11.4, 12.7, 0]], shocks=[[B, 13.3, 14.8]]),
    'tofu': dict(intro='두부 두부 두부!', losers=[M], failAt=15.4,
                 labels=[[R, '세 모', 3.4, 8.9, 1], [C, '두 모', 3.5, 8.9, 0], [B, '네 모', 3.5, 8.9, 0], [M, '한 모', 3.6, 8.9, 0], [D, '다섯 모', 3.6, 8.9, 0],
                         [B, '세 모', 9.3, 12.9, 1], [R, '두 모', 9.4, 12.9, 0], [D, '네 모', 9.4, 12.9, 0], [C, '한 모', 9.5, 12.9, 0], [M, '다섯 모', 9.5, 12.9, 0],
                         [C, '세 모', 13.2, 15.9, 1], [M, '두 모', 13.3, 15.9, 0], [R, '네 모', 13.3, 15.9, 0], [D, '한 모', 13.4, 15.9, 0], [B, '다섯 모', 13.4, 15.9, 0]],
                 bubbles=[[R, '두부, 네 모!', 6.3, 8.5, 0], [B, '두부, 한 모!', 9.7, 12.0, 0], [C, '두부, 두 모!', 13.5, 14.8, 0], [M, '어? 나야?', 15.2, 16.0, 0]],
                 passes=[[R, B, 6.5, 8.6, 0], [B, C, 9.9, 12.2, 0], [C, M, 13.6, 14.9, 0]]),
}
acts = []
for g in scripts.GAMES.values():
    gid = g['id']
    if gid in scripts.S: sc = {k: v for k, v in scripts.S[gid].items() if k not in ('caps', 'card', 'check', 'poster') and v not in ([], None)}
    elif gid in EXTRA:
        sc = dict(EXTRA[gid]); sc['chant'] = [.9, 2.9]; sc.setdefault('bubbles', []).append([ALL, sc.pop('intro'), .9, 2.8, 0])
    else: continue
    sc['id'] = gid; sc['name'] = g['name']; acts.append(sc)

src = (ROOT / 'src/video/engine.html').read_text(encoding='utf-8')
js = src[src.index('<script>') + 8:src.index('</script>')]
def cut(js, a, b, keep=''):
    i, j = js.index(a), js.index(b); return js[:i] + keep + js[j:]
js = cut(js, '/* ---------- 배경: 어두운 스튜디오', '/* ---------- 마스코트')            # 첫 화면의 초록 판 위에 그린다
js = cut(js, '/* ---------- 위아래 고정 영역', '/* ---------- 공용 재생기')                # 로고와 자막은 뺀다
js = cut(js, '  // 자막\n', 'window.audit = function', '};\n')                         # 자막 그리는 부분
js = js[:js.index('window.audit = function')]
js = js.replace("const S = document.getElementById('s');", "const S = document.createElementNS(NS, 'svg');\nS.setAttribute('viewBox', '0 180 1080 1220'); S.setAttribute('class', 'hero-live'); S.setAttribute('aria-hidden', 'true');\nhost.insertBefore(S, host.firstChild);")
js = js.replace("'g' + (gid++)", "'hg' + (gid++)").replace("id: 'sh'", "id: 'hsh'").replace("id: 'soft'", "id: 'hsoft'")
js = re.sub(r",?\s*filter: 'url\(#sh\)'", '', js)                                       # 매 장면 그림자 계산은 휴대폰에 무겁다
import re as _re
js, _n = _re.subn(r"  \{ const bgRect = document\.querySelector\('svg rect'\);[^\n]*\n", '', js); assert _n == 1   # 영상용 배경색 줄: 첫 화면에서는 로고 그림을 물들이므로 뺀다
js = js.replace('window.setScript = function', 'const setScript = function').replace('window.renderAt = function', 'const renderAt = function').replace('  window.EVENTS = EVENTS;\n', '')
assert 'url(#sh)' not in js and "getElementById('s')" not in js and 'capL1' not in js and 'window.renderAt =' not in js and 'window.setScript =' not in js
loop = r'''
/* ---------- 한 판씩 이어 하기: 구호부터 걸리는 순간까지 보여 주고, 다음 게임을 뽑는다 ---------- */
const ACTS = __ACTS__;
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
'''.replace('__ACTS__', json.dumps(acts, ensure_ascii=False, separators=(',', ':')))
out = ('/* 술껨 첫 화면: 술게임 하는 마스코트 다섯. src/hero_build.py 가 만든 파일이라 직접 고치지 않는다. */\n'
       "(function () {\n'use strict';\nconst host = document.querySelector('.hero-art');\n"
       "if (!host || !window.requestAnimationFrame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n"
       + js + loop + '})();\n')
(ROOT / 'assets/hero.js').write_text(out, encoding='utf-8')
print('hero.js', len(out.encode()), 'bytes |', len(acts), 'games')
