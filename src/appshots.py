# 설치 창 미리보기 그림과 앱 아이콘 바로가기 그림을 만든다 (매니페스트용)
from playwright.sync_api import sync_playwright
from PIL import Image
import re, pathlib
B='http://127.0.0.1:8765'; OUT=pathlib.Path('/home/claude/sulgame/icons')
icon_url=re.search(r'/assets/icons\.svg\?v=[0-9a-f]+', open('/home/claude/sulgame/index.html',encoding='utf-8').read()).group(0)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    cx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,service_workers='block'); cx.add_init_script("try{localStorage.setItem('sulgame-intro-seen','1')}catch(e){}")
    pg=cx.new_page()
    def shot(name,url,prep=None,wait=900):
        pg.goto(B+url); pg.wait_for_timeout(wait)
        if prep: prep(); pg.wait_for_timeout(400)
        p=f'/tmp/shot-{name}.png'; pg.screenshot(path=p); im=Image.open(p).convert('RGB'); assert im.size==(780,1688), im.size; im.save(OUT/f'shot-{name}.jpg',quality=84,optimize=True); print(name,(OUT/f'shot-{name}.jpg').stat().st_size//1024,'KB')
    shot('home','/',wait=2500)
    shot('game','/game/nunchi/')
    shot('shorts','/shorts/?g=bunny',wait=2500)
    def course():
        pg.fill('#p-names','민지, 준호, 서연, 도윤'); pg.locator('[data-a="plan"]').evaluate('e=>e.click()')
    pg.evaluate("sessionStorage.clear()"); shot('play','/play/',course)
    shot('tools','/tools/')
    # 바로가기 그림
    for k,sym,bg in (('play','t-play','#FFFDF8'),('draw','t-draw','#FFFDF8'),('shorts','t-lucky','#FFFDF8'),('tools','t-bomb','#FFFDF8')):
        pg.set_viewport_size({'width':96,'height':96})
        pg.goto(B+'/404.html'); pg.set_content(f'<body style="margin:0;background:{bg}"><svg viewBox="0 0 48 48" width="68" height="68" style="position:absolute;left:14px;top:14px"><use href="{B}{icon_url}#{sym}"/></svg></body>'); pg.wait_for_timeout(300)
    cx.close()
    cx=b.new_context(viewport={'width':96,'height':96},device_scale_factor=1,service_workers='block'); pg=cx.new_page(); pg.goto(B+'/about/'); pg.wait_for_timeout(300)
    for k,sym in (('play','t-play'),('draw','t-draw'),('shorts','t-video'),('tools','t-bomb')):
        ok=pg.evaluate("""async ([u,sym])=>{const t=await (await fetch(u)).text();const has=t.includes('id="'+sym+'"');document.body.innerHTML='<div style="position:fixed;inset:0;background:#FFFDF8;z-index:99999"><svg viewBox="0 0 48 48" width="68" height="68" style="position:absolute;left:14px;top:14px"><use href="'+u+'#'+sym+'"/></svg></div>';return has}""",[icon_url,sym])
        pg.wait_for_timeout(250); pg.screenshot(path=str(OUT/f'shortcut-{k}.png')); print('shortcut',k,sym,'symbol exists',ok)
    cx.close()
    cx=b.new_context(viewport={'width':1280,'height':800},device_scale_factor=1,service_workers='block'); cx.add_init_script("try{localStorage.setItem('sulgame-intro-seen','1')}catch(e){}"); pg=cx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/shot-wide.png'); Image.open('/tmp/shot-wide.png').convert('RGB').save(OUT/'shot-wide.jpg',quality=84,optimize=True); print('wide',(OUT/'shot-wide.jpg').stat().st_size//1024,'KB')
    b.close()
ims=[Image.open(OUT/f'shot-{n}.jpg').resize((260,563)) for n in ('home','game','shorts','play','tools')]
o=Image.new('RGB',(260*5+96*4+40,563),'#888')
for i,im in enumerate(ims): o.paste(im,(260*i,0))
for i,k in enumerate(('play','draw','shorts','tools')): o.paste(Image.open(OUT/f'shortcut-{k}.png').convert('RGB'),(1310+100*i,20))
o.save('/home/claude/shots/appshots-look.png')
