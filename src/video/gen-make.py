"""게임 영상 만들기: python3 make.py <게임 id> [frames|film]
frames: 주요 순간 12장을 한 장으로 붙여 검수용 그림을 만든다. film: 영상, 소리, 대표 그림, 작은 그림까지 만든다."""
import json, os, subprocess, sys, time
sys.path.insert(0, '/home/claude/video/gen'); sys.path.insert(0, '/home/claude/sulgame/src/video')
from playwright.sync_api import sync_playwright
from PIL import Image
import scripts, theme, sound
GEN = '/home/claude/video/gen'; OUT = GEN + '/out'; FPS = 30
def open_page(pw, gid):
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'file://{GEN}/engine.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    pg.evaluate('s => setScript(s)', scripts.get(gid)); pg.evaluate('renderAt(0)')
    return b, pg, errs
def frames(gid, ts=None):
    sc = scripts.get(gid); ts = ts or sc.get('check') or [4.9, 7.9, 10.4, 12.3, 14.9, 15.9]
    with sync_playwright() as pw:
        b, pg, errs = open_page(pw, gid); ims = []
        for t in ts:
            pg.evaluate(f'renderAt({t})'); p = f'/tmp/gf_{gid}_{t}.jpg'; pg.screenshot(path=p, type='jpeg', quality=80); ims.append(Image.open(p).crop((0, 168, 1080, 1800)).resize((238, 360), Image.LANCZOS))
        b.close()
    c = Image.new('RGB', (238 * len(ims), 360), '#000')
    for i, im in enumerate(ims): c.paste(im, (238 * i, 0))
    c.save(f'{OUT}/{gid}-check.jpg', quality=84); print(gid, 'frames', c.size, 'errors', errs)
def film(gid):
    t0 = time.time(); d = f'{OUT}/{gid}'; os.makedirs(d, exist_ok=True)
    with sync_playwright() as pw:
        b, pg, errs = open_page(pw, gid); cuts = pg.evaluate('window.CUTS'); events = pg.evaluate('window.EVENTS'); files = []
        for i in range(len(cuts) - 1):
            final = f'{d}/scene{i}.mp4'; tmp = f'{d}/scene{i}.tmp.mp4'
            ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
            for f in range(round(cuts[i] * FPS), round(cuts[i + 1] * FPS)):
                pg.evaluate(f'renderAt({f / FPS})'); ff.stdin.write(pg.screenshot(type='jpeg', quality=92))
            ff.stdin.close(); assert ff.wait() == 0
            os.replace(tmp, final); files.append(final)
        pg.evaluate(f'renderAt({scripts.get(gid).get("poster", 10.6)})'); pg.screenshot(path=f'{d}/poster.png')
        b.close(); assert not errs, errs
    with open(f'{d}/list.txt', 'w') as fh:
        for f in files: fh.write(f"file '{f}'\n")
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{d}/list.txt', '-c', 'copy', f'{d}/silent.tmp.mp4']); os.replace(f'{d}/silent.tmp.mp4', f'{d}/silent.mp4')
    # 소리: 게임마다 새로 지은 가락과 효과음
    g = scripts.game(gid); sound.THEMES[gid] = theme.make(gid, g['kind'])
    import wave
    buf = sound.build([tuple(e) for e in events], theme=gid); wav = f'{d}/a.wav'
    with wave.open(wav, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(sound.SR); w.writeframes((buf * 32767).astype('<i2').tobytes())
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{d}/silent.mp4', '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', f'{d}/{gid}.tmp.mp4'])
    os.replace(f'{d}/{gid}.tmp.mp4', f'{d}/{gid}.mp4'); os.remove(wav)
    json.dump({'events': events, 'theme': sound.THEMES[gid]}, open(f'{d}/sound.json', 'w'), ensure_ascii=False)
    im = Image.open(f'{d}/poster.png').convert('RGB'); im.resize((720, 1280), Image.LANCZOS).save(f'{d}/{gid}.jpg', quality=86)
    im.crop((0, 168, 1080, 1400)).crop((78, 0, 1002, 1232)).resize((300, 400), Image.LANCZOS).save(f'{d}/{gid}-thumb.webp', quality=82)
    print(gid, 'done', round(time.time() - t0), 's', os.path.getsize(f'{d}/{gid}.mp4') // 1024, 'KB', flush=True)
def sheet(ids, name):
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
        pg = b.new_page(viewport={'width': 1080, 'height': 1920}); pg.goto(f'file://{GEN}/engine.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
        c = Image.new('RGB', (238 * 6, 360 * len(ids)), '#000')
        for r, gid in enumerate(ids):
            sc = scripts.get(gid); pg.evaluate('s => setScript(s)', sc)
            for i, t in enumerate(sc.get('check') or [4.9, 7.9, 10.4, 12.3, 14.9, 15.9]):
                pg.evaluate(f'renderAt({t})'); p = '/tmp/sheet.jpg'; pg.screenshot(path=p, type='jpeg', quality=85)
                c.paste(Image.open(p).crop((0, 168, 1080, 1800)).resize((238, 360), Image.LANCZOS), (238 * i, 360 * r))
        b.close()
    c.save(f'{OUT}/{name}.jpg', quality=86); print(name, c.size)

if __name__ == '__main__':
    if sys.argv[1] == 'sheets':
        ids = list(scripts.S)
        for n in range(0, len(ids), 4): sheet(ids[n:n + 4], f'sheet{n // 4:02d}')
    else:
        gid = sys.argv[1]; mode = sys.argv[2] if len(sys.argv) > 2 else 'frames'
        (film if mode == 'film' else frames)(gid)
