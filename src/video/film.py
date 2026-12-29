import os, subprocess, time
from playwright.sync_api import sync_playwright
FPS=30; OUT='/home/claude/video/nunchi/out'; os.makedirs(OUT,exist_ok=True)
t0=time.time()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1080,'height':1920})
    pg.goto('file:///home/claude/video/nunchi/scene.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    cuts=pg.evaluate('window.CUTS'); files=[]
    for i in range(len(cuts)-1):
        final=f'{OUT}/scene{i}.mp4'; tmp=f'{OUT}/scene{i}.tmp.mp4'
        ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-r',str(FPS),tmp],stdin=subprocess.PIPE)
        f0=round(cuts[i]*FPS); f1=round(cuts[i+1]*FPS)
        for f in range(f0,f1):
            pg.evaluate(f'renderAt({f/FPS})')
            ff.stdin.write(pg.screenshot(type='jpeg',quality=92))
        ff.stdin.close(); rc=ff.wait()
        assert rc==0,rc
        os.replace(tmp,final); files.append(final); print('scene',i,f1-f0,'frames',round(time.time()-t0),'s',flush=True)
    b.close()
with open(f'{OUT}/list.txt','w') as fh:
    for f in files: fh.write(f"file '{f}'\n")
subprocess.check_call(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',f'{OUT}/list.txt','-c','copy','-movflags','+faststart',f'{OUT}/nunchi.tmp.mp4'])
os.replace(f'{OUT}/nunchi.tmp.mp4',f'{OUT}/nunchi.mp4')
print('done',round(time.time()-t0),'s')
