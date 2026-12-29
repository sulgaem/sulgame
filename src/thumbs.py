#!/usr/bin/env python3
"""게임 영상 포스터에서 첫 화면 타일용 작은 그림을 만든다. 실행: python3 src/thumbs.py"""
import json, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
for g in json.loads((ROOT / 'src/games.json').read_text(encoding='utf-8'))['GAMES']:
    if not g.get('poster'): continue
    src = ROOT / 'video' / f"{g['id']}.jpg"
    im = Image.open(src).convert('RGB'); k = im.size[0] / 1080          # 포스터 크기가 달라도 같은 자리를 자른다
    im = im.crop((round(60 * k), round(170 * k), round(1020 * k), round(1450 * k))).resize((300, 400), Image.LANCZOS)
    out = ROOT / 'video' / f"{g['id']}-thumb.webp"; im.save(out, quality=78, method=6); print(out.name, out.stat().st_size)
