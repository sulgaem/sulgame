"""모든 대본을 0.1초 간격으로 돌려 글상자 겹침, 화면 밖으로 나감, 글자가 너무 작아짐을 찾는다."""
import sys, json
sys.path.insert(0, '/home/claude/video/gen')
from playwright.sync_api import sync_playwright
import scripts
ids = sys.argv[1:] or list(scripts.S)
MIN = {'bubble': 44, 'label': 30, 'board': 50, 'cap': 52}
def inter(a, b): return max(0, min(a['x1'], b['x1']) - max(a['x0'], b['x0'])) * max(0, min(a['y1'], b['y1']) - max(a['y0'], b['y0']))
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/video/gen/engine.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300); total = 0
    for gid in ids:
        pg.evaluate('s => setScript(s)', scripts.get(gid)); seen = set()
        for i in range(0, 200):
            t = i / 10; pg.evaluate(f'renderAt({t})'); bx = pg.evaluate('audit()')
            for n, a in enumerate(bx):
                if a['kind'] in MIN and a.get('fs', 99) < MIN[a['kind']]: seen.add(f"작은 글자 {a['kind']} {a['txt']!r} {a['fs']:.0f}px")
                if a['kind'] != 'cap' and (a['x0'] < 0 or a['x1'] > 1080 or a['y0'] < 170): seen.add(f"화면 밖 {a['kind']} {a['txt']!r} t={t}")
                for c in bx[n + 1:]:
                    if 'cap' in (a['kind'], c['kind']) or {a['kind'], c['kind']} == {'board', 'tag'} or a['kind'] == c['kind'] == 'stamp': continue
                    if inter(a, c) > 600: seen.add(f"겹침 {a['kind']} {a['txt']!r} × {c['kind']} {c['txt']!r} t≈{int(t)}")
        for sline in sorted(seen): print(gid, '|', sline)
        total += len(seen)
    print('scripts', len(ids), 'issues', total, 'errors', errs); b.close()
