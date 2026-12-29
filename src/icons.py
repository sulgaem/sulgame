"""앱 아이콘을 만듭니다. 로고(빨간 바탕, 잔과 재생 버튼)를 크기별 PNG로 저장합니다. 디자인이 바뀔 때만 다시 돌립니다."""
import pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
def svg(scale):  # scale: 그림이 차지하는 비율. 마스크용 아이콘은 가장자리가 잘려도 되게 작게 그립니다.
    s = 64 * scale; o = (64 - s) / 2
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#D62A2A"/>
<g transform="translate({o} {o}) scale({scale})"><path d="M19 15h26l-4 34H23z" fill="#FFFDF8" stroke="#FFFDF8" stroke-width="5" stroke-linejoin="round"/>
<path d="M28 25l11 7-11 7z" fill="#D62A2A" stroke="#D62A2A" stroke-width="3" stroke-linejoin="round"/></g></svg>'''
JOBS = [('icon-192.png', 192, 1.0), ('icon-512.png', 512, 1.0), ('maskable-512.png', 512, 0.72), ('apple-touch-icon.png', 180, 0.92)]
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, size, scale in JOBS:
        pg = b.new_page(viewport={'width': size, 'height': size})
        pg.set_content(f'<body style="margin:0">{svg(scale).replace("<svg ", f"<svg width={size} height={size} ")}</body>')
        pg.screenshot(path=str(ROOT / 'icons' / name)); pg.close()
    b.close()
print('icons:', len(JOBS))
