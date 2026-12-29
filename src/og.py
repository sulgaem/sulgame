#!/usr/bin/env python3
"""카톡 등 링크 미리보기 이미지를 만든다. 실행: python3 src/og.py (크롬과 playwright 필요)"""
import html, json, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((ROOT / 'src/games.json').read_text(encoding='utf-8'))
CSS = '''html,body{margin:0}body{width:1200px;height:630px;background:#1E5A43;color:#F3F7F1;font-family:"Noto Sans CJK KR","Noto Sans KR",sans-serif;display:flex;align-items:center;gap:60px;padding:0 84px;box-sizing:border-box;overflow:hidden}
.t{flex:1;min-width:0}.brand{display:flex;align-items:center;gap:14px;font-size:40px;font-weight:900;color:#F2B826}
.brand i{width:26px;height:36px;border-radius:5px;background:#FFFDF8;border:5px solid #D62A2A;transform:rotate(-10deg);box-sizing:border-box}
.name{font-weight:900;line-height:1.08;margin-top:26px;word-break:keep-all}.one{font-size:40px;font-weight:700;line-height:1.3;margin-top:22px;word-break:keep-all}
.chips{display:flex;gap:12px;margin-top:30px;font-size:30px;font-weight:700}.chips span{border:3px solid rgba(243,247,241,.6);border-radius:999px;padding:6px 22px}
.fan{position:relative;width:300px;height:420px;flex:none}
.c{position:absolute;left:80px;top:70px;width:150px;height:215px;background:#FFFDF8;border:9px solid #D62A2A;border-radius:16px;box-shadow:0 10px 26px rgba(0,0,0,.3);transform-origin:50% 100%;color:#D62A2A;font-size:64px;font-weight:900;padding:8px 16px;box-sizing:border-box}'''
def people(g): return f"{g['min']}명 이상" if g['max'] >= 99 else f"{g['min']}~{g['max']}명"
def page(g):
    n = len(g['name']); size = 150 if n <= 5 else 122 if n <= 7 else 98
    return f'''<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>{CSS}</style><body><div class="t">
<div class="brand"><i></i>술껨</div><div class="name" style="font-size:{size}px">{html.escape(g['name'])}</div>
<div class="one">{html.escape(g['one'])}</div><div class="chips"><span>{people(g)}</span><span>{g['time']}</span><span>규칙 카드 4장</span></div></div>
<div class="fan"><div class="c" style="transform:translateX(-92px) rotate(-10deg)">1</div><div class="c" style="transform:rotate(0deg)">2</div><div class="c" style="transform:translateX(92px) rotate(10deg)">3</div></div></body></html>'''
(ROOT / 'og').mkdir(exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for g in D['GAMES']:
        pg.set_content(page(g)); pg.wait_for_timeout(120)
        pg.screenshot(path=str(ROOT / 'og' / f"{g['id']}.png"))
    b.close()
print('og images:', len(D['GAMES']))
