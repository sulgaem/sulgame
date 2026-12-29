"""사이트에 실제로 쓰인 글자만 남긴 글꼴 파일을 만듭니다.

원본(src/fonts-src, Fontsource 배포본, SIL Open Font License)에서 필요한 글자만 추려
assets/fonts/ 에 내용 해시가 붙은 이름으로 저장하고, @font-face 를 assets/fonts.css 로 씁니다.
build.py 가 페이지를 쓰기 전에 make(chars) 를 부릅니다.
"""
import hashlib, io, pathlib
from fontTools.ttLib import TTFont
from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'fonts-src'
OUT = ROOT / 'assets' / 'fonts'
LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212,U+2215,U+FEFF,U+FFFD'
# (CSS 글꼴 이름, 굵기, 원본 한글 파일, 원본 라틴 파일 또는 None, 고정 글자 또는 None)
FACES = [
    ('IBM Plex Sans KR', 400, 'plex-400-korean', 'plex-400-latin', None),
    ('IBM Plex Sans KR', 500, 'plex-500-korean', 'plex-500-latin', None),
    ('IBM Plex Sans KR', 600, 'plex-600-korean', 'plex-600-latin', None),
    ('IBM Plex Sans KR', 700, 'plex-700-korean', 'plex-700-latin', None),
    ('Black Han Sans', 400, 'bhs-korean', 'bhs-latin', None),
    ('Jua', 400, 'jua-korean', None, '술껨'),   # 로고에만 씁니다.
]


def _cut(name, chars):
    font = TTFont(SRC / f'{name}.woff2', recalcTimestamp=False)
    opt = subset.Options()
    opt.flavor = 'woff2'
    opt.layout_features = ['*']
    opt.notdef_outline = True
    sub = subset.Subsetter(opt)
    sub.populate(unicodes=sorted(ord(c) for c in chars))
    sub.subset(font)
    buf = io.BytesIO()
    font.save(buf)
    return buf.getvalue()


def make(chars):
    """chars: 사이트에 나오는 모든 글자. 돌려주는 값: 미리 불러올 글꼴 주소 목록."""
    chars = {c for c in chars if ord(c) >= 32}
    OUT.mkdir(parents=True, exist_ok=True)
    keep, css, preload = set(), [], []
    for family, weight, korean, latin, fixed in FACES:
        for src, rng in ((korean, None), (latin, LATIN)):
            if not src:
                continue
            data = _cut(src, set(fixed) if fixed else chars)
            fname = f'{src}.{hashlib.sha1(data).hexdigest()[:8]}.woff2'
            keep.add(fname)
            path = OUT / fname
            if not path.exists():
                path.write_bytes(data)
            css.append(f'@font-face{{font-family:"{family}";font-style:normal;font-weight:{weight};font-display:swap;'
                       f'src:url(/assets/fonts/{fname}) format("woff2")' + (f';unicode-range:{rng}' if rng else '') + '}')
            if not rng and (family, weight) in (('IBM Plex Sans KR', 400), ('Black Han Sans', 400)):
                preload.append(f'/assets/fonts/{fname}')
    for old in OUT.glob('*.woff2'):
        if old.name not in keep:
            old.unlink()
    (ROOT / 'assets' / 'fonts.css').write_text('\n'.join(css) + '\n', encoding='utf-8')
    return preload
