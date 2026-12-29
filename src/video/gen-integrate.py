"""완성된 영상을 사이트에 연결한다: 파일 복사, games.json에 영상·대표 그림·컷 정보 넣기, 제작 소스 보관."""
import json, pathlib, shutil, subprocess, sys
sys.path.insert(0, '/home/claude/video/gen')
import scripts
ROOT = pathlib.Path('/home/claude/sulgame'); OUT = pathlib.Path('/home/claude/video/gen/out')
CHANGED = set(open('/home/claude/video/gen/changed.txt').read().split())
REMADE = {'nunchi': 6, 'bunny': 6, 'zero-zero-seven': 6, 'tofu': 6}
# 장면 이름과, 그 장면에서 불이 들어올 규칙 카드 번호
NAMES = {'nunchi': [('시작', 1), ('일어나며 "1!"', 2), ('다음 숫자', 2), ('눈치 싸움', 2), ('동시에 외치면', 3), ('벌칙', 4)],
         'bunny': [('시작 구호', 0), ('"바니바니"', 1), ('넘기기', 2), ('양옆은 "당근당근"', 3), ('놓치면 걸려요', 4), ('벌칙', 0)],
         'zero-zero-seven': [('시작 구호', 0), ('"공!"', 1), ('또 "공!"', 2), ('"칠!"과 "빵!"', 3), ('"으악!" 늦으면', 4), ('벌칙', 0)],
         'tofu': [('시작 구호', 0), ('차례인 사람이 "세 모"', 1), ('"두부, 몇 모"', 2), ('새 "세 모"', 3), ('놓치면 걸려요', 4), ('벌칙', 0)]}
P = ROOT / 'src/games.json'; D = json.loads(P.read_text(encoding='utf-8')); n = 0
for g in D['GAMES']:
    gid = g['id']
    if gid not in scripts.S: continue
    mp4 = OUT / gid / f'{gid}.mp4'; jpg = OUT / gid / f'{gid}.jpg'
    if not (mp4.exists() and jpg.exists()): print('아직 없음', gid); continue
    info = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height', '-of', 'json', str(mp4)]))
    codecs = [s['codec_name'] for s in info['streams']]; v = next(s for s in info['streams'] if s['codec_name'] == 'h264')
    assert abs(float(info['format']['duration']) - 20) < .05 and codecs == ['h264', 'aac'] and (v['width'], v['height']) == (1080, 1920), (gid, info)
    shutil.copy(mp4, ROOT / 'video' / f'{gid}.mp4'); shutil.copy(jpg, ROOT / 'video' / f'{gid}.jpg')
    ver = REMADE.get(gid, 2 if gid in CHANGED else 1)   # 다시 만든 네 편은 예전 주소보다 큰 번호를 써서 새 영상이 바로 보이게 한다
    g['video'] = f'/video/{gid}.mp4?v={ver}'; g['poster'] = f'/video/{gid}.jpg?v={ver}'
    last = scripts.S[gid]['caps'][5]['l'][0]
    g['cuts'] = [{'t': 0, 'n': '시작'}, {'t': 3, 'n': '첫째 규칙', 'card': 1}, {'t': 6, 'n': '둘째 규칙', 'card': 2}, {'t': 9, 'n': '셋째 규칙', 'card': 3}, {'t': 13, 'n': '걸리는 순간', 'card': 4}, {'t': 17, 'n': '벌칙'}]
    if gid in NAMES: g['cuts'] = [dict(t=t, n=nm, **({'card': c} if c else {})) for t, (nm, c) in zip((0, 3, 6, 9, 13, 17), NAMES[gid])]
    n += 1
P.write_text(json.dumps(D, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
# 제작 소스도 저장소에 남긴다
for f in ('build_engine.py', 'scripts.py', 'make.py', 'theme.py', 'audit.py'): shutil.copy(f'/home/claude/video/gen/{f}', ROOT / 'src/video' / f'gen-{f}')
print('연결한 영상', n, '| 영상 있는 게임', sum(1 for g in D['GAMES'] if g.get('video')), '/', len(D['GAMES']))
