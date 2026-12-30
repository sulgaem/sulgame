#!/usr/bin/env python3
"""카톡 등 링크 미리보기 이미지를 만든다. 실행: python3 src/og.py (크롬과 playwright 필요)
글꼴은 src/fonts/ 의 파일을 쓴다(미리보기 이미지를 만들 때만 쓰며 사이트는 Google Fonts에서 불러온다)."""
import html, json, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
F = (ROOT / 'src/fonts').as_uri()
D = json.loads((ROOT / 'src/games.json').read_text(encoding='utf-8'))
MARK = ('<svg viewBox="0 0 150 180"><path d="M14 14 L136 14 L116 166 L34 166 Z" fill="#FFFDF8" stroke="#FFFDF8" stroke-width="16" stroke-linejoin="round"/>'
        '<path d="M27 62 L123 62 L111 160 L39 160 Z" fill="#F2B826" stroke="#F2B826" stroke-width="6" stroke-linejoin="round"/>'
        '<path d="M62 84 L100 111 L62 138 Z" fill="#16211B" stroke="#16211B" stroke-width="8" stroke-linejoin="round"/></svg>')
CSS = f'''@font-face{{font-family:Jua;src:url("{F}/jua-korean-400-normal.woff2")}}
@font-face{{font-family:Plex;font-weight:700;src:url("{F}/ibm-plex-sans-kr-korean-700-normal.woff2")}}
html,body{{margin:0}}body{{width:1200px;height:630px;background:#1E5A43;color:#F3F7F1;font-family:Plex,"Noto Sans CJK KR",sans-serif;font-weight:700;display:flex;align-items:center;gap:60px;padding:0 84px;box-sizing:border-box;overflow:hidden}}
.t{{flex:1;min-width:0}}.brand{{display:flex;align-items:center;gap:12px;font:400 50px/1 Jua,sans-serif;color:#FFFDF8}}.brand svg{{height:52px}}
.name{{font-family:"Noto Sans CJK KR",sans-serif;font-weight:900;line-height:1.08;margin-top:26px;word-break:keep-all}}.one{{font-size:40px;line-height:1.3;margin-top:22px;word-break:keep-all}}
.chips{{display:flex;gap:12px;margin-top:30px;font-size:30px}}.chips span{{border:3px solid rgba(243,247,241,.6);border-radius:999px;padding:6px 22px}}
.fan{{position:relative;width:300px;height:420px;flex:none}}
.c{{position:absolute;left:80px;top:70px;width:150px;height:215px;background:#FFFDF8;border:9px solid #D62A2A;border-radius:16px;box-shadow:0 10px 26px rgba(0,0,0,.3);transform-origin:50% 100%;color:#D62A2A;font:900 64px/1.2 "Noto Sans CJK KR",sans-serif;padding:8px 16px;box-sizing:border-box}}
.home{{justify-content:center;flex-direction:column;gap:34px;background:#D62A2A}}.home .lock{{display:flex;align-items:center;gap:30px;font:400 230px/1 Jua,sans-serif;color:#FFFDF8}}.home .lock svg{{height:230px}}
.home .tag{{font-size:46px}}.home .url{{font-size:34px;color:#FFE08A}}'''
def people(g): return f"{g['min']}명 이상" if g['max'] >= 99 else f"{g['min']}~{g['max']}명"
def page(g):
    n = len(g['name']); size = 150 if n <= 5 else 122 if n <= 7 else 98
    return f'''<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>{CSS}</style><body><div class="t">
<div class="brand">{MARK}술껨</div><div class="name" style="font-size:{size}px">{html.escape(g['name'])}</div>
<div class="one">{html.escape(g['one'])}</div><div class="chips"><span>{people(g)}</span><span>{g['time']}</span><span>규칙 카드 4장</span></div></div>
<div class="fan"><div class="c" style="transform:translateX(-92px) rotate(-10deg)">1</div><div class="c" style="transform:rotate(0deg)">2</div><div class="c" style="transform:translateX(92px) rotate(10deg)">3</div></div></body></html>'''
import sys
sys.path.insert(0, str(ROOT / 'src'))
import game_icons
GROUP = {'taste': '맛별 벌칙 카드', 'sit': '자리별 미션 카드', 'day': '특별한 날 미션 카드'}
DCSS = '''.pen{position:relative;flex:none;width:330px;height:430px;box-sizing:border-box;background:#FFFDF8;border:11px solid #D62A2A;border-radius:26px;box-shadow:0 16px 34px rgba(0,0,0,.32);transform:rotate(4deg);padding:28px 30px;display:flex;flex-direction:column;justify-content:space-between;color:#1C1B19}
.pen svg{width:150px;height:150px}.pen p{margin:0;font-size:35px;line-height:1.32;word-break:keep-all}
.back{position:absolute;right:120px;top:120px;width:330px;height:430px;border-radius:26px;background:#F2B826;transform:rotate(-7deg);box-shadow:0 10px 24px rgba(0,0,0,.25)}
.kind{font-size:30px;color:#FFE08A;margin-top:26px}.kind+.name{margin-top:6px}'''
def icon(k): return f'<svg viewBox="0 0 48 48">{game_icons.EXTRA[game_icons.DECK_ICON[k]]}</svg>'
def deck_page(k):
    d = D['DECKS'][k]; n = len(d['name']); size = 124 if n <= 6 else 104 if n <= 8 else 88
    sample = min((t for t in d['items'][:8] if len(t) <= 16), key=lambda t: -len(t), default=d['items'][0])
    return f'''<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>{CSS}{DCSS}</style><body><div class="t">
<div class="brand">{MARK}술껨</div><div class="kind">{GROUP[d['group']]}</div><div class="name" style="font-size:{size}px">{html.escape(d['name'])}</div>
<div class="chips"><span>카드 {len(d['items'])}장</span><span>한 장씩 뽑기</span></div></div>
<div class="back"></div><div class="pen">{icon(k)}<p>{html.escape(sample)}</p></div></body></html>'''
def decks_page():
    total = sum(len(d['items']) for d in D['DECKS'].values()); fan = ''.join(f'<div class="mini" style="transform:translate({x}px,{y}px) rotate({r}deg)">{icon(k)}</div>' for k, x, y, r in (('money', -150, 30, -12), ('yearend', 0, -10, 0), ('couple', 150, 30, 12), ('comic', -75, 230, -5), ('birthday', 78, 232, 6)))
    return f'''<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>{CSS}{DCSS}
.fan2{{position:relative;width:470px;height:470px;flex:none}}.mini{{position:absolute;left:150px;top:20px;width:170px;height:210px;box-sizing:border-box;background:#FFFDF8;border:8px solid #D62A2A;border-radius:18px;box-shadow:0 10px 24px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center}}.mini svg{{width:110px;height:110px}}</style><body><div class="t">
<div class="brand">{MARK}술껨</div><div class="name" style="font-size:92px;white-space:nowrap">벌칙·미션<br>카드 {total}장</div>
<div class="one">설날, 추석, 송년회, 회식, MT, 커플까지</div><div class="chips"><span>{len(D['DECKS'])}덱</span><span>한 장씩 뽑기</span></div></div>
<div class="fan2">{fan}</div></body></html>'''
def seollal_page():
    gi = lambda k: f'<svg viewBox="0 0 48 48">{game_icons.ICONS[k]}</svg>'
    fan = ''.join(f'<div class="mini" style="transform:translate({x}px,{y}px) rotate({r}deg)">{ic}</div>' for ic, x, y, r in (
        (gi('yut-mission'), -150, 30, -12), (icon('money'), 0, -10, 0), (gi('acrostic'), 150, 30, 12), (gi('coco'), -75, 230, -5), (gi('proverbs'), 78, 232, 6)))
    return f'''<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>{CSS}{DCSS}
.fan2{{position:relative;width:470px;height:470px;flex:none}}.mini{{position:absolute;left:150px;top:20px;width:170px;height:210px;box-sizing:border-box;background:#FFFDF8;border:8px solid #D62A2A;border-radius:18px;box-shadow:0 10px 24px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center}}.mini svg{{width:110px;height:110px}}</style><body><div class="t">
<div class="brand">{MARK}술껨</div><div class="name" style="font-size:104px;white-space:nowrap">설날<br>가족 게임</div>
<div class="one">윷놀이 미션, 세뱃돈 미션 카드, 아이와 함께</div><div class="chips"><span>술 없이</span><span>20초 영상</span></div></div>
<div class="fan2">{fan}</div></body></html>'''
ART = (ROOT / 'assets' / 'hero-mascots.webp').as_uri()
HOME = f'''<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>{CSS}
.share{{background:radial-gradient(90% 120% at 80% 62%,#2C7558 0%,#1E5A43 60%);padding:0 0 0 70px;gap:10px;align-items:center}}
.share .t{{flex:none;width:520px}}.share .lock{{display:flex;align-items:center;gap:22px;font:400 150px/1 Jua,sans-serif;color:#FFFDF8}}.share .lock svg{{height:150px}}
.share .tag{{font-size:50px;line-height:1.3;margin-top:34px}}.share .url{{font-size:34px;color:#FFE08A;margin-top:22px}}
.share img{{width:600px;align-self:flex-end;filter:drop-shadow(0 18px 24px rgba(0,0,0,.3))}}</style><body class="share">
<div class="t"><div class="lock">{MARK}술껨</div><div class="tag">술게임 규칙,<br>20초면 끝</div><div class="url">sulgame.com</div></div><img src="{ART}"></body></html>'''
(ROOT / 'og').mkdir(exist_ok=True)
tmp = ROOT / 'src' / '_og.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    cards = [(decks_page(), ROOT / 'og' / 'cards.png')] + [(deck_page(k), ROOT / 'og' / f'cards-{k}.png') for k in D['DECKS']]
    # 인자: home은 첫 화면만, cards는 벌칙 카드만, 없으면 모두
    seol = [(seollal_page(), ROOT / 'og' / 'seollal.png')]
    jobs = seol if 'seollal' in sys.argv[1:] else [(HOME, ROOT / 'og.png')] if 'home' in sys.argv[1:] else cards if 'cards' in sys.argv[1:] else [(HOME, ROOT / 'og.png')] + [(page(g), ROOT / 'og' / f"{g['id']}.png") for g in D['GAMES']] + cards + seol
    for doc, out in jobs:
        tmp.write_text(doc, encoding='utf-8')
        pg.goto(tmp.as_uri()); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(150)
        pg.screenshot(path=str(out))
        # 색 수를 줄여 용량을 낮춥니다. 평면 색 위주라 눈에 띄는 차이는 없습니다.
        from PIL import Image
        Image.open(out).convert('RGB').quantize(colors=255 if out.name == 'og.png' else 128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(out, optimize=True)
    b.close()
tmp.unlink()
print('og images:', len(jobs))
