# 게임 100개 페이지에서 영상을 실제로 재생하고, 끝부분으로 건너뛰어 본다
import json
from playwright.sync_api import sync_playwright
G=json.load(open('/home/claude/sulgame/src/games.json'))['GAMES']; bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); cx=b.new_context(viewport={'width':390,'height':844},service_workers='block'); pg=cx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    for g in G:
        pg.goto(f"http://127.0.0.1:8765/game/{g['id']}/"); 
        r=pg.evaluate("""async()=>{const v=document.querySelector('main video');v.muted=true;await Promise.race([v.play().catch(e=>0),new Promise(r=>setTimeout(r,4000))]);await new Promise(r=>setTimeout(r,500));const a=v.currentTime;await new Promise(r=>{v.onseeked=r;v.currentTime=17.2;setTimeout(r,3000)});await new Promise(r=>setTimeout(r,250));return {a,c:v.currentTime,d:v.duration,e:v.error&&v.error.code,w:v.videoWidth,src:v.currentSrc.split('/').pop(),cuts:document.querySelectorAll('[data-t]').length}}""")
        if not(r['a']>.1 and r['c']>=17.2 and abs(r['d']-20)<.1 and not r['e'] and r['w']==1080 and g['video'].split('/')[-1]==r['src']): bad.append((g['id'],r))
    b.close()
print('played',len(G),'bad',bad,'errs',errs[:3]); assert not bad and not errs
