"""올라간 영상과 엔진 화면을 말풍선·알림판·이름표마다 대조: python3 compare.py [id...]  다르면 이름을 찍는다."""
import sys,json,io,subprocess; sys.path.insert(0,'/home/claude/video/gen'); sys.path.insert(0,'/home/claude/sulgame/src/video')
import scripts, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from playwright.sync_api import sync_playwright
ids=sys.argv[1:] or [g['id'] for g in json.load(open('/home/claude/sulgame/src/games.json'))['GAMES']]
def vid(i,fr):
    sel='+'.join(f'eq(n\\,{f})' for f in fr)
    d=subprocess.run(['ffmpeg','-v','error','-i',f'/home/claude/sulgame/video/{i}.mp4','-vf',f"select='{sel}',crop=1080:900:0:168,scale=270:225",'-fps_mode','vfr','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(d,np.uint8).reshape(-1,225,270,3).astype(int)
bad={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']); pg=b.new_page(viewport={'width':1080,'height':1920},device_scale_factor=.5); pg.goto('file:///home/claude/video/gen/engine.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    for i in ids:
        sc=scripts.get(i); pg.evaluate('s=>setScript(s)',sc); T=set()
        for k,a,z in (('bubbles',2,3),('boards',1,2),('labels',2,3)):
            for e in sc.get(k,[]): T.add(round((e[a]+e[z])/2*30))
        T=sorted({1,*T,548}); V=vid(i,T); r=[]
        for n,f in enumerate(T):
            pg.evaluate(f'renderAt({f/30})'); im=Image.open(io.BytesIO(pg.screenshot(type='png',clip={'x':0,'y':168,'width':1080,'height':900}))).convert('RGB').resize((270,225),Image.BOX)
            d=np.abs(np.asarray(im).astype(int)-V[n]).max(2); c=int((d>70).sum())
            if c>60: r.append((round(f/30,1),c))
        if r: bad[i]=r
    b.close()
print('different',len(bad),'of',len(ids)); json.dump(bad,open('/tmp/cmp.json','w'))
for k,v in bad.items(): print(k,v[:7])
