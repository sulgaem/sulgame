#!/usr/bin/env python3
"""술껨 사이트 생성기.

src/games.json 을 읽어 첫 화면, 게임별 페이지, 안내 페이지, 사이트 지도를 만든다.
실행: python3 src/build.py   (저장소 맨 위 폴더에서)
게임 미리보기 이미지는 src/og.py 가 따로 만든다.
"""
import datetime
import hashlib
import html
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((ROOT / 'src/games.json').read_text(encoding='utf-8'))
# 빌드 번호: 내용이 바뀌면 달라집니다. 기기에 남은 옛 화면을 알아채는 데 씁니다.
BUILD = hashlib.sha1(b''.join((ROOT / f).read_bytes() for f in ('src/games.json', 'src/build.py', 'src/game_icons.py', 'src/sw.js', 'assets/app.js', 'assets/app.css', 'assets/hero.js', 'assets/shorts.js', 'assets/play.js', 'assets/mini.js', 'assets/settings.js'))).hexdigest()[:10]
SITS, LEVEL, GEN, GAMES, DECKS = D['SITS'], D['LEVEL'], D['GEN'], D['GAMES'], D['DECKS']
SITE = 'https://sulgame.com'
TODAY = datetime.date.today().isoformat()
NAVER_VERIFY = '7842c04527d806ae07b2d9a482256d955dfa1f54'
GOOGLE_VERIFY = ''
CONTACT_EMAIL = 'youadokgon@naver.com'
# 방문 통계: 구글 애널리틱스 측정 ID(G-로 시작)를 넣으면 켜진다. 비워 두면 아무것도 불러오지 않는다.
GA_ID = ''
# 클라우드플레어 방문 통계: 대시보드에서 켜면 자동으로 붙는다. 켰으면 True로 두어 개인정보처리방침에 알린다.
# 자동으로 안 붙을 때는 CF_BEACON에 사이트 토큰을 넣으면 직접 붙인다.
CF_STATS = True
CF_BEACON = ''
# 술껨 친구들: 마스코트 다섯의 이름과 소개
FRIENDS = (('dog', '설기', '흰 강아지', '시작 구호 담당이에요. 목소리가 제일 커요.'),
           ('bunny', '앵두', '분홍 토끼', '박자 게임의 고수예요. 바니바니는 진 적이 없대요.'),
           ('bear', '호두', '곰', '규칙 설명 담당이에요. 헷갈리면 호두를 보세요.'),
           ('cat', '후추', '회색 고양이', '눈치 싸움의 달인이에요. 표정으로는 아무것도 알 수 없어요.'),
           ('moon', '반달', '반달곰', '제일 자주 걸려요. 그래도 제일 크게 웃어요.'))
FRIENDS_HTML = '<div class="friends">' + ''.join(
    f'<div class="friend f-{k}"><img src="/assets/friends/{k}.webp" alt="" width="220" height="300" loading="lazy"><b>{n}</b><i>{sp}</i><p>{d}</p></div>' for k, n, sp, d in FRIENDS) + '</div>'
# 소개(인트로) 영상. 파일을 video/intro.mp4 로 넣고 아래 경로를 채우면 첫 화면에 처음 들어온 사람에게 한 번 뜨고,
# 상단의 '소개 영상' 버튼으로 언제든 다시 볼 수 있다. 비워 두면 버튼과 창이 모두 나오지 않는다.
import os
INTRO_VIDEO = os.environ.get('SULGAME_INTRO', '/video/intro.mp4?v=2')
INTRO_POSTER = '/video/intro.jpg?v=2'
INTRO_IS_AI = True
e = html.escape
MODE_LABELS = {'mild': '순한맛', 'standard': '기본맛', 'comic': '병맛', 'flirt': '설렘맛'}

ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E"
        "%3Crect width='64' height='64' rx='15' fill='%23D62A2A'/%3E"
        "%3Cpath d='M19 15h26l-4 34H23z' fill='%23FFFDF8' stroke='%23FFFDF8' stroke-width='5' stroke-linejoin='round'/%3E"
        "%3Cpath d='M28 25l11 7-11 7z' fill='%23D62A2A' stroke='%23D62A2A' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E")

LOGO_MARK = ('<svg aria-hidden="true" viewBox="0 0 150 180">'
             '<path d="M14 14 L136 14 L116 166 L34 166 Z" fill="#FFFDF8" stroke="#FFFDF8" stroke-width="16" stroke-linejoin="round"/>'
             '<clipPath id="logo-glass"><path d="M18 18 L132 18 L113 162 L37 162 Z"/></clipPath>'
             '<g clip-path="url(#logo-glass)"><rect class="pour" x="0" y="0" width="150" height="180" fill="#F2B826"/></g>'
             '<path d="M58 70 L108 104 L58 138 Z" fill="#D62A2A" stroke="#D62A2A" stroke-width="8" stroke-linejoin="round"/></svg>')


def people(g):
    return f"{g['min']}명 이상" if g['max'] >= 99 else f"{g['min']}~{g['max']}명"


def meta_html(g):
    out = (f"<span>{people(g)}</span><span>{e(g['time'])}</span>"
           f"<span>난이도 {LEVEL[str(g['level'])]}</span><span>{GEN[g['gen']]}</span>")
    if g['nonalc']:
        out += '<span class="soft">' + ('아이와 함께' if g.get('kid') else '술 없이도 가능') + '</span>'
    if g.get('video') and not all(x.get('video') for x in GAMES):
        out += '<span class="vid">영상</span>'
    return out


# 글꼴: 사이트에 나오는 글자만 남겨 직접 싣습니다. 글자는 이 파일의 문구, 게임 데이터, 스크립트에서 모읍니다.
import fonts
_site_chars = set()
for _f in (pathlib.Path(__file__), ROOT / 'src' / 'games.json', ROOT / 'assets' / 'app.js', ROOT / 'assets' / 'hero.js', ROOT / 'assets' / 'shorts.js', ROOT / 'assets' / 'play.js', ROOT / 'assets' / 'mini.js', ROOT / 'assets' / 'settings.js'):
    _site_chars |= set(_f.read_text(encoding='utf-8'))
_site_chars |= set('←→↑↓○●·…©−×')   # 문구에 엔티티로 들어가 원문에 안 보이는 기호
FONT_PRELOAD = ''.join(f'<link rel="preload" href="{u}" as="font" type="font/woff2" crossorigin>\n' for u in fonts.make(_site_chars))


def stamp(rel):
    data = (ROOT / rel).read_bytes()
    return hashlib.sha1(data).hexdigest()[:8]


# 게임 아이콘 묶음 파일을 먼저 써 두고, 주소에 내용 지문을 붙입니다.
import game_icons
(ROOT / 'assets' / 'icons.svg').write_text(game_icons.sprite(), encoding='utf-8')
ICON_URL = f'/assets/icons.svg?v={stamp("assets/icons.svg")}'
CF_SNIPPET = ("<script defer src=\"https://static.cloudflareinsights.com/beacon.min.js\" data-cf-beacon='{\"token\": \"" + CF_BEACON + "\"}'></script>\n") if CF_BEACON else ''


# 방문 통계 스크립트: 측정 ID가 있을 때만 들어간다
GA_SNIPPET = (f'<script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>\n'
              f"<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','{GA_ID}');</script>\n") if GA_ID else ''


def head(title, desc, path, image='/og.png', extra=''):
    url = SITE + path
    return f'''<!DOCTYPE html>
<html lang="ko" data-build="{BUILD}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="술껨">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{extra}<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="shortcut icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icons/favicon-192.png">
<link rel="alternate" type="application/rss+xml" title="술껨 새 게임" href="/rss.xml">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#1E5A43">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="술껨">
{FONT_PRELOAD}<link rel="stylesheet" href="/assets/fonts.css?v={stamp('assets/fonts.css')}">
<link rel="stylesheet" href="/assets/app.css?v={stamp('assets/app.css')}">
{GA_SNIPPET}{CF_SNIPPET}</head>
'''


INTRO_BUTTON = ('<button class="gear" type="button" id="intro-open" aria-label="소개 영상 보기" title="소개 영상 보기"><svg viewBox="0 0 24 24" aria-hidden="true">'
                '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M10 8.2 L16.2 12 L10 15.8 Z" fill="currentColor"/></svg></button>') if INTRO_VIDEO else ''
INTRO_HTML = (f'''<dialog class="intro" id="intro" aria-label="술껨 소개 영상">
  <div class="intro-frame">
    <video id="intro-video" src="{INTRO_VIDEO}" {('poster="' + INTRO_POSTER + '" ') if INTRO_POSTER else ''}playsinline controls preload="metadata"></video>
    {'<span class="ai-badge">AI로 만든 영상</span>' if INTRO_IS_AI else ''}
  </div>
  <div class="intro-bar">
    <button type="button" class="intro-sound" id="intro-sound" hidden>소리 켜기</button>
    <button type="button" class="btn" id="intro-close">건너뛰기</button>
  </div>
</dialog>
''' if INTRO_VIDEO else '')

# 첫 화면 배경에 떠다니는 작은 그림: 소주잔, 병뚜껑, 반짝이. 장식이라 화면 읽기 도구에는 숨깁니다.
_GLASS = '<svg viewBox="0 0 32 36"><path d="M5 4 H27 L24 32 H8 Z" fill="none" stroke="#FFFDF8" stroke-width="2.4" stroke-linejoin="round"/><path d="M7.6 17 H24.4 L23 30 H9 Z" fill="#F2B826"/></svg>'
_CAP = '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="6.5" fill="#FFFDF8" stroke="#1C1B19" stroke-width="2.2"/><circle cx="11" cy="11" r="2.6" fill="#D62A2A"/><circle cx="16" cy="16" r="2.6" fill="#D62A2A"/><circle cx="21" cy="21" r="2.6" fill="#D62A2A"/></svg>'   # 주사위
_CARD = '<svg viewBox="0 0 30 38"><rect x="3" y="3" width="24" height="32" rx="5" fill="#FFFDF8" stroke="#D62A2A" stroke-width="2.8"/><path d="M15 10 V21" stroke="#D62A2A" stroke-width="3.4" stroke-linecap="round"/><circle cx="15" cy="27.5" r="2.1" fill="#D62A2A"/></svg>'   # 벌칙 카드
_SPARK = '<svg viewBox="0 0 32 32"><path d="M16 3 C17 11 21 15 29 16 C21 17 17 21 16 29 C15 21 11 17 3 16 C11 15 15 11 16 3Z" fill="#F2B826"/></svg>'
_BOTTLE = '<svg viewBox="0 0 24 44"><path d="M9 3 H15 V12 C15 16 20 17 20 23 V38 a3 3 0 0 1-3 3 H7 a3 3 0 0 1-3-3 V23 C4 17 9 16 9 12 Z" fill="#3E8A4E" stroke="#FFFDF8" stroke-width="2.2" stroke-linejoin="round"/><rect x="6.4" y="25" width="11.2" height="8" rx="1.5" fill="#FFFDF8"/></svg>'
FLOATIES = '<div class="floaties" aria-hidden="true">' + ''.join(
    f'<i style="--x:{x}%;--y:{y}%;--mx:{mx}%;--my:{my}%;--w:{w}px;--r:{r}deg;--d:{d}s;--o:{o}">{pic}</i>'
    # 그림, 넓은 화면 위치(x, y), 휴대폰 위치(mx, my), 크기, 기울기, 한 번 오가는 시간, 진하기
    for pic, x, y, mx, my, w, r, d, o in (
        (_GLASS, 49, 3, 86, 5, 38, 12, 7, .8), (_CAP, 31, 2, 4, 60, 28, 10, 9, .85), (_SPARK, 56, 24, 93, 46, 22, 0, 5, .9),
        (_BOTTLE, 95, 12, 90, 66, 34, 16, 10, .75), (_GLASS, 3, 22, 3, 84, 44, -14, 8, .7), (_SPARK, 7, 3, 12, 70, 20, 0, 6, .85),
        (_CARD, 75, 3, 50, 50, 28, -8, 8, .85), (_GLASS, 93, 62, 50, 50, 42, 10, 9, .7), (_SPARK, 88, 38, 50, 50, 22, 0, 7, .85),
        (_CARD, 5, 70, 50, 50, 30, 14, 10, .8))) + '</div>'

# 넓은 화면(1240px 이상)에서만 보이는 왼쪽 메뉴. 좁은 화면에서는 위쪽 메뉴와 아래 탭이 그 일을 합니다.
def _ico(ref): return f'<svg class="pic" viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#{ref}"/></svg>'


SIDE = ('<aside class="lnb"><div class="lnb-in"><nav aria-label="전체 메뉴">'
        '<ul class="lnb-main">' + ''.join(f'<li><a href="{h}"><span>{t}</span></a></li>' for h, ic, t in (
            ('/#games', 'i-nunchi', '게임 찾기'), ('/shorts/', 'm-video', '20초 영상'), ('/play/', 't-play', '진행 모드'),
            ('/cards/', 't-draw', '벌칙 카드'), ('/tools/', 't-dice', '미니게임'), ('/stamps/', 't-stamp', '도장판'))) + '</ul>'
        '<p class="lnb-h">자리로 찾기</p><ul class="lnb-list">' + ''.join(f'<li><a href="/for/{x["id"]}/"><span>{x["name"]}</span></a></li>' for x in SITS) + '</ul>'
        '<p class="lnb-h">인원으로 찾기</p><ul class="lnb-chips">' + ''.join(f'<li><a href="/guide/{x["id"]}/">{x["short"]}</a></li>' for x in D['GUIDES'] if x['group'] == 'people') + '</ul>'
        '<p class="lnb-h">상황으로 찾기</p><ul class="lnb-chips">' + ''.join(f'<li><a href="/guide/{x["id"]}/">{x["short"]}</a></li>' for x in D['GUIDES'] if x['group'] == 'topic') + '<li><a href="/seollal/">설날</a></li></ul>'
        '</nav></div></aside>\n')

HEADER = f'''<header class="top">
  <div class="wrap">
    <a class="logo" href="/">{LOGO_MARK}술껨</a>
    <nav class="topnav" aria-label="주요 메뉴"><a href="/#games">게임 찾기</a><a href="/shorts/">영상</a><a href="/play/">진행 모드</a><a href="/#draw">벌칙 카드</a><a href="/tools/">미니게임</a></nav>
    <div class="top-right">{INTRO_BUTTON}<a class="gear" href="/poster/" aria-label="QR 포스터 받기" title="QR 포스터 받기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4 H10.4 V10.4 H4 Z M13.6 4 H20 V10.4 H13.6 Z M4 13.6 H10.4 V20 H4 Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13.4 13.4 H16 V16 H13.4 Z M17.4 17.4 H20 V20 H17.4 Z M17.6 13.4 H20 V15.6 H17.6 Z M13.4 17.6 H15.6 V20 H13.4 Z M6.4 6.4 H8 V8 H6.4 Z M16 6.4 H17.6 V8 H16 Z M6.4 16 H8 V17.6 H6.4 Z" fill="currentColor"/></svg></a><button class="gear" type="button" id="install-open" data-install="1" aria-label="앱 설치" title="앱으로 설치" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5 V13.5 M9.2 11 L12 13.8 L14.8 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 17.6 H14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><a class="gear" href="/settings/" aria-label="설정"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.6-1.5L14.1 2.5H9.9l-.4 2.5a7.6 7.6 0 0 0-2.6 1.5l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4.2l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.3.9 2-3.4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></a></div>
  </div>
</header>
{SIDE}'''

DRAW = '''<section class="draw" id="draw">
  <div class="wrap">
    <div>
      <h2>벌칙은 뽑기로 정해요</h2>
      <p>걸린 사람이 한 장 뽑아요. 맛으로 고르거나, 자리와 특별한 날에 맞는 미션으로 바꿔 보세요. 술을 안 마시는 사람은 순한맛으로 뽑아요.</p>
      <div class="decks" id="decks"></div>
      <p class="draw-desc" id="draw-desc"></p>
      <div class="mine-edit" id="mine-edit" hidden>
        <textarea id="mine-text" rows="5" maxlength="2600" placeholder="한 줄에 한 장씩 적어요&#10;다음 모임 총무 맡기&#10;단톡방 이름 정하기" aria-label="내 벌칙 카드, 한 줄에 한 장"></textarea>
        <div class="mine-acts"><button class="mine-save" type="button" id="mine-save">카드 저장</button><span id="mine-msg" role="status"></span></div>
      </div>
      <div class="draw-acts"><button class="btn" type="button" id="draw-btn">한 장 뽑기</button><button class="draw-share" type="button" id="draw-share">카드 보내기</button><a class="draw-all" id="draw-all" href="/cards/">카드 모두 보기</a></div>
    </div>
    <div class="hw result" id="result" aria-live="polite">
      <svg class="draw-ico" id="draw-ico" viewBox="0 0 48 48" aria-hidden="true"><use href=""/></svg>
      <b id="draw-deck">순한맛 벌칙</b>
      <span id="draw-text">다음 판 진행 맡기</span>
    </div>
  </div>
</section>
'''

TABBAR = '''<nav class="tabbar" aria-label="아래 메뉴">
  <a href="/" data-tab="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg><span>홈</span></a>
  <a href="/#games" data-tab="games"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="10.5" height="14.5" rx="2" transform="rotate(-8 8.7 12.2)"/><rect x="10" y="4.5" width="10.5" height="14.5" rx="2" transform="rotate(8 15.2 11.7)"/></svg><span>게임</span></a>
  <a class="tab-main" href="/shorts/" data-tab="shorts"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5 L18 12 L9 17.5 Z"/></svg><span>영상</span></a>
  <a href="/#draw" data-tab="draw"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M12 8 V13.5 M12 16.8 V17"/></svg><span>벌칙</span></a>
  <button type="button" id="tab-set" data-tab="set"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 H17 V20 L12 16 L7 20 Z"/></svg><span>내 세트</span></button>
</nav>
'''

TRAY = TABBAR + '''<div class="tray" id="tray" hidden>
  <div class="wrap">
    <div class="tray-info"><b id="tray-count"></b><span id="tray-names"></span></div>
    <div class="tray-act">
      <button class="btn" type="button" id="set-link">세트 링크 복사</button>
      <button class="tray-clear" type="button" id="tray-keep">저장</button>
      <button class="tray-clear" type="button" id="set-copy">규칙 글 복사</button>
      <button class="tray-clear" type="button" id="set-clear">비우기</button>
    </div>
    <div id="set-fallback" hidden>
      <p class="copy-help">자동 복사가 막혀 있어요. 아래 글을 길게 눌러 복사하세요.</p>
      <textarea id="set-text" readonly aria-label="오늘의 게임 세트 규칙 글"></textarea>
    </div>
  </div>
</div>
'''


INSTALL = '''<section class="install" id="install">
  <div class="wrap">
    <h2>앱처럼 설치해서 쓰기</h2>
    <p>홈 화면에 술껨 아이콘을 추가하면 앱처럼 바로 열려요. 한 번 본 게임은 인터넷이 약한 곳에서도 열립니다. 설치는 무료이고 따로 가입하지 않아요.</p>
    <button class="btn with-ico" type="button" id="install-btn" data-install="1"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5 V13.5 M9.2 11 L12 13.8 L14.8 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 17.6 H14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>앱으로 설치</button>
    <p class="install-help" id="install-help"></p>
  </div>
</section>
'''


def footer():
    contact = (f'<a href="mailto:{CONTACT_EMAIL}">문의 {CONTACT_EMAIL}</a>' if CONTACT_EMAIL else '')
    return f'''<footer>
  <div class="wrap">
    <nav class="flinks" aria-label="안내">
      <a href="/about/">서비스 소개</a>
      <a href="/terms/">이용약관</a>
      <a href="/privacy/">개인정보처리방침</a>
      <a href="/tools/">미니게임</a>
      <a href="/cards/">벌칙 카드 모음</a>
      <a href="/poster/">QR 포스터</a>
      <a href="/#install">앱처럼 설치</a>
      <a href="/settings/">설정</a>
      {contact}
    </nav>
    <p>규칙은 널리 알려진 기본 룰 기준이라 모임마다 다를 수 있습니다.{'' if ALL_VIDEO else ' 게임 영상은 순서대로 올라옵니다.'}</p>
    <p>게임은 온 가족이 함께, 술 벌칙은 성인만. 미성년자나 못 마시는 사람은 술 없이 벌칙으로 즐겨 주세요. 지나친 음주는 건강에 해롭습니다.</p>
    <p>© 술껨</p>
  </div>
</footer>
<dialog class="guide" id="install-dialog" aria-labelledby="install-title">
  <h2 id="install-title">술껨을 홈 화면에 추가하기</h2>
  <ol id="install-steps"></ol>
  <button class="btn" type="button" id="install-close">닫기</button>
</dialog>
'''


def scripts():
    return (f'<script src="/assets/data.js?v={stamp("assets/data.js")}"></script>\n'
            f'<script src="/assets/app.js?v={stamp("assets/app.js")}"></script>\n')


KINDS = D['KINDS']
ALL_VIDEO = all(g.get('video') for g in GAMES)
FEATURED_VIDEO = ('nunchi', 'three-six-nine', 'bunny', 'baskin-31', 'zero-zero-seven', 'liar', 'tofu', 'cham-cham-cham', 'strawberry', 'king')
KIND = {k['id']: k['name'] for k in KINDS}
KIND_SHORT = {k['id']: k['short'] for k in KINDS}
KIND_CHIPS = '\n'.join(f'        <button class="chip" type="button" data-k="kind" data-v="{k["id"]}" aria-pressed="false">{k["name"]}</button>' for k in KINDS)


def pic_of(g):
    return (f'<svg class="pic" viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#i-{g["id"]}"/></svg>' if g['id'] in game_icons.ICONS else '<i class="pic"></i>')


def pae(g, extra=''):
    # 게임 패: 화투패처럼 생긴 작은 카드. 게임 이름 첫 글자와 종류를 보여 줍니다.
    pic = (f'<svg class="pic" viewBox="0 0 48 48"><use href="{ICON_URL}#i-{g["id"]}"/></svg>' if g['id'] in game_icons.ICONS
           else f'<b>{e(g["name"].strip()[0])}</b>')
    return f'<span class="pae{extra}" aria-hidden="true">{pic}<i>{KIND_SHORT[g["kind"]]}</i></span>'


HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 C5 15.5 3 12 3 8.8 C3 6 5.1 4 7.7 4 C9.5 4 11 4.9 12 6.4 C13 4.9 14.5 4 16.3 4 C18.9 4 21 6 21 8.8 C21 12 19 15.5 12 20.5 Z"/></svg>'


def card(g):
    # 목록 카드: 제목과 한 줄 설명, 아래에 인원·시간·난이도와 담기 버튼. 카드 어디를 눌러도 게임으로 갑니다.
    tags = (('<i class="tag soft">' + ('아이와 함께' if g.get('kid') else '술 없이 가능') + '</i>') if g['nonalc'] else '') + ('<i class="tag vid">영상</i>' if g.get('video') and not ALL_VIDEO else '')
    return (f'<article class="g k-{g["kind"]}">{pae(g)}<a href="/game/{g["id"]}/"><h3>{e(g["name"])}</h3><p>{e(g["one"])}</p></a>'
            f'<div class="gfoot"><span class="gmeta"><b>{people(g)}</b><span>{e(g["time"])}</span><span>{LEVEL[str(g["level"])]}</span>{tags}</span>'
            f'<button class="fav" type="button" data-fav="{g["id"]}" aria-pressed="false" aria-label="{e(g["name"])} 찜하기">{HEART}</button>'
            f'<button class="add" type="button" data-add="{g["id"]}" aria-pressed="false" aria-label="{e(g["name"])} 세트에 담기">담기</button></div></article>')


def home():
    # 오늘의 질문: 질문 카드의 친구 묶음에서 날짜에 따라 한 장을 고릅니다.
    qs = next(pk['items'] for g in GAMES if g['id'] == 'question-cards' for pk in g['tool']['packs'] if pk['id'] == 'friend')
    use = lambda sym: f'<svg viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#{sym}"/></svg>'
    starter = ''.join(f'<a class="tile c{n % 7 + 1}" href="/game/{g["id"]}/">{use("i-" + g["id"])}<b>{e(g["name"])}</b><span>{people(g)} · {e(g["time"])}</span></a>'
                      for n, g in enumerate(next(x for x in GAMES if x['id'] == i) for i in ('nunchi', 'three-six-nine', 'baskin-31', 'balance', 'question-cards', 'liar', 'king')))
    sit_tiles = ''.join(f'<a class="tile c{n + 1}" href="/for/{x["id"]}/" data-sitgo="{x["id"]}" title="{e(SIT_PAGES[x["id"]][0])}">{use("s-" + x["id"])}<b>{e(x["name"])}</b><span>게임 {sum(1 for g in GAMES if x["id"] in g["sit"])}개</span></a>'
                        for n, x in enumerate(SITS))
    video_tiles = ''.join(f'<a class="tile vid" href="/game/{g["id"]}/"><img src="/video/{g["id"]}-thumb.webp?v={g["video"].split("v=")[-1]}" width="300" height="400" loading="lazy" alt=""><em>20초</em><b>{e(g["name"])}</b></a>' for g in (next(x for x in GAMES if x['id'] == i) for i in FEATURED_VIDEO) if g.get('video'))
    # 새로 나온 게임: 다음에 게임을 넣으면 이 목록과 아래 줄의 data-until(이날이 지나면 줄을 숨김)을 바꾼다
    fresh = ('lose-rps tissue-blow three-letters no-laugh home-shopping wink-killer reverse-word cup-tower spoon-grab what-changed tongue-twister coin-cup '
             'thumb-war smallest-number whisper-chain no-yes-no forehead-snack hidden-coin what-sound palm-push peanut-move').split()
    new_tiles = ''.join(f'<a class="tile c{(3, 1, 2, 4)[n % 4]}" href="/game/{g["id"]}/">{use("i-" + g["id"])}<b>{e(g["name"])}</b><span>{people(g)} · {e(g["time"])}</span></a>'
                        for n, g in enumerate(next(x for x in GAMES if x['id'] == i) for i in fresh))
    # 미니게임을 앞에, 진행 모드와 복불복은 뒤에
    tool_tiles = ''.join(f'<a class="tile c{c}" href="{h}">{use(sym)}<b>{t}</b><span>{d}</span></a>' for c, h, sym, t, d in (
        (2, '/tools/#bomb', 't-bomb', '폭탄 돌리기', '터지면 걸려요'), (1, '/tools/#finger', 't-finger', '손가락 뽑기', '화면에 올리면 뽑아요'), (3, '/tools/#wheel', 't-wheel', '룰렛', '돌려서 정하기'),
        (4, '/tools/#ladder', 't-ladder', '사다리 타기', '내려가 봐야 알아요'), (1, '/tools/#duty', 't-duty', '당번 정하기', '설거지·청소 나누기'), (2, '/tools/#envelope', 't-envelope', '봉투 뽑기', '세뱃돈·미션 봉투'),
        (3, '/tools/#dice', 't-dice', '주사위와 동전', '굴리고 던지기'), (4, '/play/?lucky=1', 't-lucky', '복불복 한 판', '게임·술래·벌칙 한 번에'), (1, '/play/', 't-play', '진행 모드', '코스 짜서 한 판씩')))
    kind_groups = ''.join(
        f'<details class="kgroup k-{k["id"]}"><summary><svg class="pic" viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#i-{k["icon"]}"/></svg>'
        f'<span class="kg-t"><b>{k["name"]}</b><em>{sum(1 for g in GAMES if g["kind"] == k["id"])}개</em></span>'
        f'<span class="kg-d">{e(k["desc"])}</span><span class="kg-e">{" · ".join(e(next(g["name"] for g in GAMES if g["id"] == i)) for i in k["eg"])} 등</span></summary><ul>'
        + ''.join(f'<li><a href="/game/{g["id"]}/">{pic_of(g)}<b>{e(g["name"])}</b><span>{e(g["one"])}</span></a></li>' for g in GAMES if g['kind'] == k['id']) + '</ul></details>'
        for k in KINDS)
    today_script = '<script>window.SULGAME_TODAY=' + json.dumps(qs, ensure_ascii=False).replace('</', '<\\/') + ';</script>\n'
    verify = ''
    if NAVER_VERIFY:
        verify += f'<meta name="naver-site-verification" content="{NAVER_VERIFY}">\n'
    if GOOGLE_VERIFY:
        verify += f'<meta name="google-site-verification" content="{GOOGLE_VERIFY}">\n'
    # 검색엔진에 사이트 이름과 로고를 알려 줍니다.
    site_ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebSite', '@id': SITE + '/#site', 'name': '술껨', 'alternateName': ['술껨 술게임', 'sulgame'], 'url': SITE + '/', 'inLanguage': 'ko',
         'description': '술게임 규칙을 20초 만에 보고, 벌칙 카드와 역할 카드까지 한곳에서 쓰는 서비스'},
        {'@type': 'Organization', '@id': SITE + '/#org', 'name': '술껨', 'url': SITE + '/', 'logo': SITE + '/icons/icon-512.png'}]}
    verify += '<script type="application/ld+json">' + json.dumps(site_ld, ensure_ascii=False, separators=(',', ':')) + '</script>\n'
    tabs = ''.join(
        f'<button class="tab" type="button" data-sit="{s["id"]}" aria-pressed="{"true" if s["id"] == "family" else "false"}">'
        f'{s["name"]}{"<small>" + s["note"] + "</small>" if s.get("note") else ""}</button>' for s in SITS)
    family = [g for g in GAMES if 'family' in g['sit']]
    grid = ''.join(card(g) for g in family)
    index = ''.join(f'<li><a href="/game/{g["id"]}/">{e(g["name"])}</a></li>' for g in GAMES)
    sits = ''.join(f'<li><a href="/for/{s["id"]}/">{SIT_PAGES[s["id"]][0]}</a></li>' for s in SITS)
    return head('술껨 · 술게임 규칙, 20초면 끝',
                '술자리 게임 규칙을 20초 영상과 카드 네 장으로 알려 드려요. 가기 전에 단톡방에 공유하세요.',
                '/', extra=verify) + f'''<body data-page="home">
{HEADER}<main>
<section class="hero">
  <div class="wrap">
    {FLOATIES}
    <div>
      <p class="eyebrow">술게임 {len(GAMES)}종 · 규칙부터 벌칙 카드까지 한곳에서</p>
      <h1>규칙 설명하다 식는 술자리, 20초면 끝.</h1>
      <p>영상 한 번, 카드 네 장. 가기 전에 단톡방에 던져 두면 모두가 규칙을 알고 옵니다.</p>
      <div class="cta">
        <button class="btn" id="course" type="button">오늘 모임 3코스 추천</button>
        <button class="btn ghost" id="random" type="button">아무거나 한 판 뽑기</button>
        <a class="btn ghost" href="/tools/">미니게임 하기</a>
      </div>
      <ul class="hero-facts"><li>게임 {len(GAMES)}종</li><li>벌칙·미션 카드 {sum(len(v["items"]) for v in D["DECKS"].values())}장</li><li>게임 영상 {sum(1 for g in GAMES if g.get("video"))}편</li><li>가입 없이 무료</li></ul>
    </div>
    <div class="hero-art"><img src="/assets/hero-mascots.webp" width="900" height="701" alt="탁자에 둘러앉은 술껨 마스코트 다섯" fetchpriority="high"><a class="hero-now" id="hero-now" href="#games" hidden></a></div>
  </div>
</section>
<section class="rows">
  <div class="wrap">
    <div class="row">
      <div class="row-h"><h2>어떤 자리인가요?</h2><a href="#games">전체 게임 {len(GAMES)}개</a></div>
      <div class="tiles">{sit_tiles}</div>
    </div>
    <div class="row" id="mini-row">
      <div class="row-h"><h2>폰으로 하는 미니게임</h2><a href="/tools/">모두 보기</a></div>
      <div class="tiles">{tool_tiles}</div>
    </div>
    <div class="row" id="new-row" data-until="2027-03-15">
      <div class="row-h"><h2>새로 나온 게임</h2><span class="row-n">{len(fresh)}개</span></div>
      <div class="tiles">{new_tiles}</div>
    </div>
    <div class="row season" id="season" hidden>
      <div class="row-h"><h2 id="season-name"></h2><a id="season-play" href="/play/">이 코스로 진행 모드</a></div>
      <p class="season-lead" id="season-lead"></p>
      <button class="season-deck" type="button" id="season-deck" hidden></button>
      <div class="tiles" id="season-tiles"></div>
    </div>
    <div class="row" id="favrow" hidden>
      <div class="row-h"><h2>찜한 게임</h2><a href="/set/">내 세트</a></div>
      <div class="tiles" id="fav-tiles"></div>
    </div>
    <div class="recent" id="recent" hidden><span>최근에 본 게임</span><div id="recent-list"></div></div>
  </div>
</section>
<section class="games" id="games">
  <div class="wrap">
    <div class="ghead"><h2>게임 찾기</h2><input type="search" id="q" placeholder="이름, 초성(ㅂㄴ), 2명, 술 없이" aria-label="게임 찾기: 이름, 초성, 인원, 조건" autocomplete="off"></div>
    <div class="tabs" id="tabs">{tabs}</div>
    <details class="fbox" id="fbox"><summary><span>조건으로 좁히기</span><b id="fcount"></b></summary>
    <div class="filters" id="filters">
      <div class="fgroup"><span>인원</span>
        <button class="chip" type="button" data-k="size" data-v="all" aria-pressed="true">전체</button>
        <button class="chip" type="button" data-k="size" data-v="s" aria-pressed="false">2~4명</button>
        <button class="chip" type="button" data-k="size" data-v="m" aria-pressed="false">5~8명</button>
        <button class="chip" type="button" data-k="size" data-v="l" aria-pressed="false">9명 이상</button>
      </div>
      <div class="fgroup"><span>구성</span>
        <button class="chip" type="button" data-k="gen" data-v="all" aria-pressed="true">전체</button>
        <button class="chip" type="button" data-k="gen" data-v="peer" aria-pressed="false">또래끼리</button>
        <button class="chip" type="button" data-k="gen" data-v="mixed" aria-pressed="false">세대 혼합</button>
      </div>
      <div class="fgroup"><span>종류</span>
        <button class="chip" type="button" data-k="kind" data-v="all" aria-pressed="true">전체</button>
{KIND_CHIPS}
      </div>
      <div class="fgroup">
        <button class="chip" type="button" data-k="nonalc" data-v="toggle" aria-pressed="false">술 없이도 가능</button>
      </div>
    </div>
    </details>
    <p class="count" id="count">가족·명절 게임 {len(family)}개</p>
    <div class="grid" id="grid">{grid}</div>
    <nav class="kindlist" aria-label="전체 게임">
      <h3>전체 게임 {len(GAMES)}개</h3>
      <p class="kind-help">종류를 누르면 그 종류의 게임이 한 줄 설명과 함께 펼쳐져요.</p>
      <div class="kgrid">{kind_groups}</div>
    </nav>
    {guide_nav()}
  </div>
</section>
<section class="rows rows-more" aria-label="더 둘러보기">
  <div class="wrap">
    <div class="row">
      <div class="row-h"><h2>영상으로 배우는 게임</h2><a href="/shorts/">{sum(1 for g in GAMES if g.get("video"))}편 넘겨 보기</a></div>
      <div class="tiles vids">{video_tiles}</div>
    </div>
    <div class="row" id="today" hidden>
      <div class="row-h"><h2>오늘의 추천</h2></div>
      <div class="today-grid">
        <a class="today-card pick" id="today-game" href="/">
          <span class="pae big" aria-hidden="true"><svg class="pic" viewBox="0 0 48 48"><use id="today-mark" href="#"/></svg><i id="today-kind"></i></span>
          <span class="today-body"><small>오늘의 한 판</small><b id="today-name"></b><span id="today-one"></span><em>규칙 보고 바로 시작</em></span>
        </a>
        <div class="today-card ask">
          <small>오늘의 질문</small><b id="today-q"></b>
          <div class="today-act"><button class="tbtn" type="button" id="today-next">다른 질문</button><a class="tbtn" href="/game/question-cards/">질문 카드로 이어 하기</a></div>
        </div>
      </div>
    </div>
  </div>
</section>
</main>
{DRAW}{INSTALL}{footer()}{TRAY}{INTRO_HTML}{today_script}{scripts()}<script src="/assets/hero.js?v={stamp('assets/hero.js')}" defer></script>
</body>
</html>
'''


def game(g):
    gid = g['id']
    title = f"{g['name']} 하는 법, 규칙 정리 · 술껨"
    extras = '규칙 카드 네 장, 실전 대화' + (f", 바로 쓰는 {g['tool']['label']}" if g.get('tool') else '') + ', 판정 기준까지 한 번에 봐요.'
    desc = f"{g['one']}. {people(g)}, {g['time']}. {extras}"
    # 다음 코스: 같은 자리에서 할 수 있는 게임 중 난이도가 한 단계 높은 것, 같은 것 순으로 두 개.
    # 목록에서 이 게임 뒤에 오는 것부터 골라 페이지마다 추천이 겹치지 않게 합니다.
    at = GAMES.index(g)
    order = GAMES[at + 1:] + GAMES[:at]
    cand = [x for x in order if set(x['sit']) & set(g['sit'])]
    rank = lambda x: 0 if x['level'] == g['level'] + 1 else 1 if x['level'] == g['level'] else 2
    related = sorted(cand, key=rank)[:2]
    # 검색엔진용 구조화 데이터: 화면에 보이는 규칙 카드와 판정 문답을 그대로 담습니다.
    minutes = int(''.join(ch for ch in g['time'] if ch.isdigit()) or 5)
    graph = [{
        '@type': 'HowTo', 'name': f"{g['name']} 하는 법", 'description': g['one'], 'totalTime': f'PT{minutes}M',
        'inLanguage': 'ko', 'url': f"{SITE}/game/{gid}/", 'image': f"{SITE}/og/{gid}.png",
        'step': [{'@type': 'HowToStep', 'position': i + 1, 'name': f'규칙 {i + 1}', 'text': c} for i, c in enumerate(g['cards'])],
    }]
    if g.get('var'):
        graph.append({'@type': 'FAQPage', 'inLanguage': 'ko', 'mainEntity': [
            {'@type': 'Question', 'name': v['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': v['a']}} for v in g['var']]})
    graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': '술껨', 'item': SITE + '/'},
        {'@type': 'ListItem', 'position': 2, 'name': g['name'], 'item': f"{SITE}/game/{gid}/"}]})
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    own = json.dumps(dict(g, next=[x['id'] for x in related]), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    head_extra = f'<script type="application/ld+json">{ld}</script>\n'
    own_script = f'<script>window.SULGAME_GAME={own};</script>\n'
    cuts = g.get('cuts') if g.get('video') else None
    cut_of = {c['card']: c for c in cuts or [] if c.get('card')}
    def cut_btn(i):
        c = cut_of.get(i)
        return f'<button class="cutbtn" type="button" data-cut="{c["t"]}" data-scroll="1" aria-label="영상에서 이 규칙 보기, 0:{c["t"]:02d}">영상 보기 · 0:{c["t"]:02d}</button>' if c else ''
    rules = ''.join(f'<div class="hw"><b>{i + 1}</b><span>{e(c)}</span>{cut_btn(i + 1)}</div>' for i, c in enumerate(g['cards']))
    cuts_html = ''
    if cuts:
        chips = ''.join(f'<button class="chip" type="button" data-cut="{c["t"]}"><b>0:{c["t"]:02d}</b> {e(c["n"])}</button>' for c in cuts)
        cuts_html = f'''        <div class="cuts" id="cuts">
          <h2>컷 바로 가기</h2>
          <div class="cutlist">{chips}</div>
        </div>
'''
    ex = ''.join(f'<li>{e(x)}</li>' for x in g['ex'])
    penalty = (g['pens']['mild'] if g.get('kid') else g.get('pens', {}).get('standard', '걸린 사람이 한 잔. 못 마시는 사람은 술 없이 벌칙을 한 장 뽑아요.'))
    if g.get('talk'):
        rows = ''.join(f'<p><b>{e(t["who"])}</b><span>{e(t["say"])}</span></p>' for t in g['talk'])
        example_html = f'<h3>실전 대화</h3>\n          <div class="talk">{rows}</div>'
    else:
        example_html = f'<h3>예시 한 판</h3>\n          <ol id="d-ex">{ex}</ol>'
    poll_html = ''
    if g.get('poll'):
        pl = g['poll']
        poll_html = f'''        <div class="note">
          <h3>우리 모임 국룰 정하기</h3>
          <p class="poll-q">{e(pl["q"])}</p>
          <div class="poll" id="poll"><button class="chip" type="button" data-poll="a" aria-pressed="false">{e(pl["a"])}</button><button class="chip" type="button" data-poll="b" aria-pressed="false">{e(pl["b"])}</button></div>
          <p class="beat-help" id="poll-note">시작 전에 하나로 정해 두면 다툴 일이 없어요.</p>
        </div>
'''
    tool_html = ''
    t = g.get('tool')
    if t:
        nav = ('<div class="tool-nav"><button class="tbtn" type="button" data-tool="prev">이전</button>'
               '<span id="tool-count"></span><button class="tbtn main" type="button" data-tool="next">다음 카드</button></div>\n'
               '          <button class="tbtn wide" type="button" data-tool="shuffle">섞기</button>')
        if t.get('pass'):
            nav = nav.replace('>다음 카드<', '>답했어요 · 넘기기<')
        if t.get('packs'):
            packs_html = ('<div class="packs" id="tool-packs"><span>누구와 하나요?</span>'
                          + ''.join(f'<button class="chip" type="button" data-pack="{e(pk["id"])}" aria-pressed="false">{e(pk["name"])}</button>' for pk in t['packs']) + '</div>\n          ')
        else:
            packs_html = ''
        if t['type'] == 'deck':
            inner = packs_html + '<p class="tool-card" id="tool-card" aria-live="polite"></p>\n          ' + nav
        elif t['type'] == 'quiz':
            inner = ('<div class="tool-card quiz" aria-live="polite"><small id="tool-tag"></small><b id="tool-q"></b><span id="tool-a" class="shut"></span></div>\n'
                     f'          <button class="tbtn wide main" type="button" data-tool="reveal" id="tool-reveal">{e(t.get("words", {}).get("show", "정답 보기"))}</button>\n          ' + nav.replace('tbtn main', 'tbtn'))
        else:
            inner = '<div id="tool-body" aria-live="polite"></div>'
        tool_html = f'''        <div class="note tool" id="tool">
          <h3>바로 쓰는 카드 · {e(t["label"])}</h3>
          <p class="beat-help">{e(t["help"])}</p>
          {'' if t['type'] == 'secret' else '<p class="tool-pack" id="tool-pack"></p>'}
          {inner}
        </div>
'''
    how = g.get('how') or HOW.get((g.get('tool') or {}).get('sub')) or HOW[g['play']]
    how_html = ('        <div class="note how">\n          <h3>이렇게 진행해요</h3>\n          <ul class="howlist">'
                + ''.join(f'<li><b>{e(h["tag"])}</b><span>{e(h["text"])}</span></li>' for h in how) + '</ul>\n        </div>\n')
    info_html = ''
    if g.get('info'):
        nf = g['info']
        pairs = ''.join(f'<dt>{e(a)}</dt><dd>{e(b)}</dd>' for a, b in nf['rows'])
        info_html = f'''        <div class="note info">
          <h3>{e(nf["title"])}</h3>
          <p class="beat-help">{e(nf["help"])}</p>
          <dl class="pairs">{pairs}</dl>
        </div>
'''
    timer_html = ''
    if g.get('timer'):
        tm = g['timer']
        timer_html = f'''        <div class="note timer" id="timer">
          <h3>타이머 · {e(tm["label"])}</h3>
          <p class="timer-time" id="timer-time" aria-live="off">{tm["sec"] // 60}:{tm["sec"] % 60:02d}</p>
          <div class="tool-nav"><button class="tbtn main" type="button" data-timer="go" id="timer-go">시작</button><button class="tbtn" type="button" data-timer="reset">처음으로</button></div>
        </div>
'''
    if g.get('stop'):
        st = g['stop']
        timer_html += f'''        <div class="note timer stopw" id="stopw" data-sec="{st["sec"]}">
          <h3>초 맞히기 · {e(st["label"])}</h3>
          <p class="timer-time" id="stopw-time" aria-live="polite">0.00</p>
          <p class="beat-help" id="stopw-msg">"시작"을 누르면 숫자가 가려져요. {st["sec"]}초가 됐다 싶을 때 멈춰요.</p>
          <div class="tool-nav"><button class="tbtn main" type="button" data-stopw="go" id="stopw-go">시작</button><button class="tbtn" type="button" data-stopw="reset">기록 지우기</button></div>
          <ol class="stopw-log" id="stopw-log" aria-label="이번 판 기록"></ol>
        </div>
'''
    modes = g.get('modes', {}); base_mode = 'mild' if g.get('kid') else 'standard'
    mode_btns = ''.join(
        f'<button class="chip" type="button" data-mode="{m}" aria-pressed="{"true" if m == base_mode else "false"}">{MODE_LABELS[m]}</button>'
        # 아이와 함께 하는 게임(kid)은 술이 걸린 기본맛과 설렘맛 없이 순한맛과 병맛만 보여 줍니다.
        for m in ('mild', 'standard', 'comic', 'flirt') if (m in modes if g.get('kid') else (m == 'standard' or m in modes)))
    var_html = ''.join(f'<dt>{e(v["q"])}</dt><dd>{e(v["a"])}</dd>' for v in g.get('var', []))
    chant_html = ''
    SAY = {'시~': '시이', '두~부': '두우부', '빵!': '빵', '작!': '작', '숫자!': '숫자'}
    if g.get('chant'):
        beats = ''.join(f'<span data-say="{e(SAY.get(b, b.replace("~", "").replace("○○", "뭐뭐")))}">{e(b)}</span>' for b in g['chant'])
        chant_html = f'''        <div class="note">
          <h3>시작 구호</h3>
          <div class="beats" id="beats" data-phrases="{e(json.dumps(g.get('chantSay') or [], ensure_ascii=False))}">{beats}</div>
          <button class="tbtn" type="button" id="chant-play" aria-pressed="false">구호 듣기</button>
          <p class="beat-help" id="chant-help">다 같이 한 호흡에 외쳐요. 구호 듣기는 실제로 외치는 흐름대로 이어서 들려줘요. 목소리는 휴대폰의 읽어 주기 음성이라 기기마다 조금 달라요.</p>
        </div>
'''
    sit_links = ' · '.join(f'<a href="/for/{s["id"]}/">{s["name"]}</a>' for s in SITS if s['id'] in g['sit'])
    has_video = bool(g.get('video'))
    vid_attr = (f' src="{g["video"]}"' + (f' poster="{g["poster"]}"' if g.get('poster') else '')) if has_video else ' hidden'
    
    rel = ''.join(card(x) for x in related)
    # 이 게임을 하는 자리에 맞는 미션 덱 (자리 덱 먼저, 그다음 명절 덱)
    fit = [k for k, d in DECKS.items() if set(d.get('sits', [])) & set(g['sit'])]
    deck_links = ''.join(f'<li><a href="/cards/{k}/">{e(DECKS[k]["name"])} {len(DECKS[k]["items"])}장</a></li>' for k in sorted(fit, key=lambda k: DECKS[k]['group'] != 'sit'))
    return head(title, desc, f'/game/{gid}/', image=f'/og/{gid}.png', extra=head_extra) + f'''<body data-page="game" data-game="{gid}">
{HEADER}<main>
<section class="detail" id="detail">
  <div class="wrap">
    <a class="back" href="/#games">← 게임 목록</a>
    <div class="d-head k-{g['kind']}">{pae(g, ' big')}<div><h1 id="d-name">{e(g['name'])}</h1>
    <p class="lead" id="d-one">{e(g['one'])}</p></div></div>
    <div class="meta" id="d-meta">{meta_html(g)}</div>
    <div class="d-body{"" if has_video else " novid"}">
      <div class="vwrap{" has-video" if has_video else ""}">
        <div class="video" id="player">
          <video id="vid"{vid_attr} playsinline controls preload="metadata"></video>
          <span class="ai-badge" id="ai-badge"{"" if has_video else " hidden"}>AI로 만든 영상</span>
          <div class="ani" id="ani"{" hidden" if has_video else ""}>
            <small>자막 미리보기 · 영상 준비 중</small>
            <div class="ani-mid" aria-live="polite"><b id="ani-step">{people(g)} · {e(g['time'])}</b><strong id="ani-text">{e(g['name'])}</strong></div>
            <div>
              <div class="bar" aria-hidden="true"><i id="ani-bar"></i></div>
              <button type="button" class="ani-btn" id="ani-toggle">20초 미리보기 재생</button>
            </div>
          </div>
        </div>
{cuts_html}{f'''        <div class="vact">
          <a href="{g["video"].split("?")[0]}" download="술껨-{e(g["name"])}.mp4">영상 내려받기</a>
          <button type="button" data-vkeep="{g["id"]}" hidden>인터넷 없이도 보게 저장</button>
          <a href="/shorts/?g={g["id"]}">영상 넘겨 보기</a>
        </div>
''' if g.get("video") else ""}        <div class="shots">
          <h2>이런 자리에 좋아요</h2>
          <p class="sits">{sit_links}</p>
        </div>
      </div>
      <div class="side">
        <nav class="jump" aria-label="이 페이지에서 바로 가기">
          <a href="#sec-learn">규칙</a><a href="#sec-play">놀이 도구</a><a href="#sec-judge">판정·국룰</a><a href="#draw">벌칙 카드</a>
        </nav>
        <div class="sec" id="sec-learn">
        <div>
          <div class="rules-head">
            <h2>{e(g['name'])} 규칙</h2>
            <div class="nav">
              <button type="button" id="prev" aria-label="이전 카드">←</button>
              <button type="button" id="next" aria-label="다음 카드">→</button>
            </div>
          </div>
          <div class="rules" id="rules" tabindex="0" aria-label="규칙 카드, 좌우 화살표로 넘기기">{rules}</div>
        </div>
{how_html}{chant_html}        <div class="note">
          {example_html}
        </div>
        </div>
        <div class="sec" id="sec-play">
        <h2 class="sec-h">바로 쓰는 놀이 도구</h2>
{tool_html}{timer_html}{info_html}        <div class="note modebox">
          <h3>어떤 맛으로 할까요?</h3>
          <div class="modes" id="modes">{mode_btns}</div>
          <p id="mode-text">{e(g['variant'])}</p>
          <p class="pen" id="d-penalty">{e(penalty)}</p>
          <button class="btn" type="button" id="pen-draw">걸렸다! 벌칙 뽑기</button>
          <p class="pen-card" id="pen-card" hidden></p>
          <div class="pen-next" id="pen-next" hidden></div>
        </div>
        <details class="note board" id="board">
          <summary><h3>걸린 횟수판</h3><span>누가 몇 번 걸렸는지 세기</span></summary>
          <p class="beat-help" id="board-lead">걸릴 때마다 눌러요. 이름은 이 휴대폰에만 저장돼요.</p>
          <div id="board-body"></div>
        </details>
        </div>
        <div class="sec" id="sec-judge">
        <h2 class="sec-h">판정과 우리 모임 룰</h2>
        <div class="note">
          <h3>판정 시비 종결</h3>
          <dl class="var">{var_html}</dl>
        </div>
{poll_html}
        </div>
        <div class="actions">
          <button class="btn" type="button" id="copy">단톡방용 규칙 복사</button>
          <button class="btn line" type="button" id="share">이 게임 공유하기</button>
          <button class="btn line" type="button" id="d-add" aria-pressed="false">세트에 담기</button>
          <button class="btn line" type="button" data-fav="{g['id']}" data-fav-text aria-pressed="false">찜하기</button>
          <button class="btn line" type="button" data-stamp="{g['id']}" aria-pressed="false">해 봤어요, 도장 찍기</button>
        </div>
        <div id="copy-fallback" hidden>
          <p class="copy-help">자동 복사가 막혀 있어요. 아래 글을 길게 눌러 복사하세요.</p>
          <textarea id="copy-text" readonly aria-label="단톡방용 규칙 글"></textarea>
        </div>
      </div>
    </div>
  </div>
</section>
<div class="penfab" id="penfab" hidden>
  <div class="penfab-card" id="penfab-card" hidden role="status"><small id="penfab-mode"></small><b id="penfab-text"></b><button type="button" class="penfab-x" data-penfab="close">닫기</button></div>
  <button class="btn" type="button" data-penfab="draw">걸렸다! 벌칙 뽑기</button>
</div>
<section class="more">
  <div class="wrap">
    <h2>다음 코스 추천</h2>
    <p class="more-lead">이 게임 다음에 이어서 하기 좋은 게임이에요.</p>
    <div class="grid two">{rel}</div>
    <nav class="allgames" aria-label="어울리는 미션 카드">
      <h3>이 게임에 어울리는 미션 카드</h3>
      <ul>{deck_links}<li><a href="/cards/">덱 {len(DECKS)}개 모두 보기</a></li></ul>
    </nav>
  </div>
</section>
</main>
{DRAW}{footer()}{TRAY}{INTRO_HTML}{own_script}{scripts()}</body>
</html>
'''


SIT_PAGES = {
    'family': ('명절 가족 술자리 게임 모음', '명절에 가족과 하기 좋은 게임', '세대가 섞여도, 술을 안 마셔도 다 같이 할 수 있는 게임을 모았어요.'),
    'kids': ('아이와 함께 하는 가족 게임 모음', '아이와 함께 하는 게임', '술도 준비물도 없이 아이와 어른이 같이 할 수 있는 게임을 모았어요. 벌칙은 순한맛 카드로 뽑아요.'),
    'campus': ('대학 MT 술게임 모음', 'MT와 개강총회에서 하는 술게임', '가기 전에 미리 보면 처음 가는 자리도 걱정 없어요.'),
    'friends': ('친구 모임 술게임 모음', '친구 모임에서 하기 좋은 술게임', '오랜만에 모인 자리를 바로 달궈 줄 게임을 모았어요.'),
    'couple': ('연인끼리 둘이서 하는 게임 모음', '연인끼리 둘이서 하기 좋은 게임', '둘만 있어도 되는 게임을 모았어요. 서로를 맞히는 퀴즈, 손으로 겨루는 대결, 질문 카드까지 있어요.'),
    'couples': ('커플 모임 게임 모음', '커플 모임에서 하기 좋은 게임', '커플 대항으로 하거나 서로의 짝을 맞혀 보는 게임을 모았어요.'),
    'work': ('회식 게임 모음', '회식 분위기를 띄우는 게임', '준비물 없이 바로 시작할 수 있고, 술을 못 마셔도 낄 수 있는 게임 위주예요.'),
    'reunion': ('동창회 모임 게임 모음', '동창회와 계모임에서 하기 좋은 게임', '규칙이 쉽고 옛 이야기가 절로 나오는 게임을 모았어요.'),
}


# 게임 종류별 기본 진행 방식. 게임에 how가 있으면 그것을 씁니다.
HOW = {
    'rhythm': [{'tag': '휴대폰 없이', 'text': '규칙 카드와 영상을 같이 본 뒤 휴대폰은 내려놓아요. 하는 동안에는 두 손이 비어야 해요.'},
               {'tag': '걸렸을 때만', 'text': '걸린 사람만 휴대폰을 집어 벌칙 한 장을 뽑고, 횟수판에서 자기 이름을 한 번 눌러요.'}],
    'deck': [{'tag': '휴대폰 하나', 'text': '휴대폰 하나를 돌려요. 자기 차례에 카드 한 장을 넘겨 읽고 옆 사람에게 건네요.'},
             {'tag': '진행자 한 명', 'text': '사람이 많으면 한 명이 진행자가 되어 카드를 읽어 줘요. 진행자는 판마다 바꿔요.'}],
    'quiz': [{'tag': '출제자 휴대폰', 'text': '출제자만 화면을 봐요. 문제를 읽어 주고, 답이 나오면 정답 보기를 눌러 확인해요.'},
             {'tag': '넘겨받기', 'text': '맞힌 사람이 휴대폰을 넘겨받아 다음 출제자가 돼요.'}],
    'secret': [{'tag': '휴대폰 하나', 'text': '한 명씩 돌려 가며 자기 것만 확인하고, 화면을 가린 뒤 옆 사람에게 넘겨요.'}],
    'king': [{'tag': '각자 휴대폰', 'text': '방을 만들어 단톡방에 링크를 올려요. 각자 자기 휴대폰에서 자리 번호를 누르면 서로 안 보이게 번호와 왕이 정해져요.'},
             {'tag': '휴대폰 하나', 'text': '한 명씩 돌려 가며 자기 것만 확인하고, 화면을 가린 뒤 옆 사람에게 넘겨요.'}],
    'liar': [{'tag': '각자 휴대폰', 'text': '방을 만들어 단톡방에 링크를 올려요. 각자 자기 휴대폰에서 자리 번호를 누르면 제시어나 라이어가 나와요.'},
             {'tag': '휴대폰 하나', 'text': '한 명씩 돌려 가며 자기 것만 확인하고, 화면을 가린 뒤 옆 사람에게 넘겨요.'}],
    'updown': [{'tag': '진행자 휴대폰', 'text': '진행자만 화면에서 숫자를 확인해요. 나머지가 숫자를 부르면 업, 다운만 말해 줘요.'},
               {'tag': '넘겨받기', 'text': '걸린 사람이 휴대폰을 넘겨받아 다음 진행자가 돼요.'}],
    'taboo': [{'tag': '휴대폰 하나', 'text': '한 명씩 눈을 감고, 옆 사람이 휴대폰을 들어 나머지에게만 그 사람의 금지어를 보여 줘요.'},
              {'tag': '그다음엔 내려놓기', 'text': '모두 정해지면 휴대폰을 내려놓고 자유롭게 대화해요. 답을 확인할 때만 다시 열어요.'}],
}


def sit_page(sit):
    title, h1, lead = SIT_PAGES[sit['id']]
    games = sorted((g for g in GAMES if sit['id'] in g['sit']), key=lambda g: g['sit'][0] != sit['id'])
    grid = ''.join(card(g) for g in games)
    others = ''.join(f'<li><a href="/for/{s["id"]}/">{s["name"]}</a></li>' for s in SITS if s['id'] != sit['id'])
    decks = ''.join(f'<li><a href="/cards/{k}/">{e(d["name"])} {len(d["items"])}장</a></li>' for k, d in DECKS.items() if sit['id'] in d.get('sits', []))
    return head(f'{title} · 술껨', f'{lead} 규칙 카드와 예시로 20초 만에 배우는 게임 {len(games)}개.', f'/for/{sit["id"]}/') + f'''<body data-page="list">
{HEADER}<main>
<section class="games">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1>{h1}</h1>
    <p class="lead">{lead}</p>
    <p class="count">{sit["name"]} 게임 {len(games)}개</p>
    <h2 class="vh">게임 목록</h2>
    <div class="grid">{grid}</div>
    <nav class="allgames" aria-label="이 자리의 벌칙 카드">
      <h3>이 자리에 맞는 벌칙 카드</h3>
      <ul>{decks}<li><a href="/cards/">덱 {len(DECKS)}개 모두 보기</a></li></ul>
    </nav>
    <nav class="allgames" aria-label="다른 자리">
      <h3>다른 자리의 게임</h3>
      <ul>{others}</ul>
    </nav>
    {guide_nav()}
  </div>
</section>
</main>
{DRAW}{footer()}{TRAY}{INTRO_HTML}{scripts()}</body>
</html>
'''


DECK_GROUPS = (('taste', '맛으로 고르기', '게임에서 고른 맛과 같은 덱을 뽑아요.'), ('sit', '자리에 맞춰', '누구와 하느냐에 맞춘 미션이에요.'), ('day', '특별한 날', '명절과 기념일에 꺼내는 미션이에요. 그 시기가 되면 뽑기 화면 맨 앞에 나와요.'))
DECK_KIND = {'taste': ('맛별 벌칙', '맛'), 'sit': ('자리별 미션', '자리'), 'day': ('특별한 날 미션', '특별한 날')}
CARD_TOTAL = sum(len(d['items']) for d in DECKS.values())


GUIDES = D['GUIDES']


def guide_games(x):
    # 이 안내의 조건에 맞는 게임 전체
    def ok(g):
        if 'n' in x and not (g['min'] <= x['n'][0] and g['max'] >= x['n'][1]): return False
        if x.get('nonalc') and not g.get('nonalc'): return False
        if 'level' in x and g['level'] != x['level']: return False
        if 'time' in x and g['time'] != x['time']: return False
        return True
    return [g for g in GAMES if ok(g)]


def guide_nav(skip=None):
    def links(group): return ''.join(f'<li><a href="/guide/{x["id"]}/">{x["short"]}</a></li>' for x in GUIDES if x['group'] == group and x['id'] != skip)
    return f'''<nav class="allgames" aria-label="인원과 상황으로 찾기">
      <h3>인원으로 찾기</h3>
      <ul>{links('people')}</ul>
    </nav>
    <nav class="allgames" aria-label="상황으로 찾기">
      <h3>상황으로 찾기</h3>
      <ul>{links('topic')}{'' if skip == 'seollal' else '<li><a href="/seollal/">설날</a></li>'}</ul>
    </nav>'''


def guide_page(x):
    by = {g['id']: g for g in GAMES}; games = guide_games(x); picked = [i for i, _ in x['picks']]
    # 인원 제한이 뚜렷한 게임을 앞에 두고 18개까지만 보여 줍니다. 나머지는 게임 찾기에서 좁혀 보게 합니다.
    rest = sorted((g for g in games if g['id'] not in picked), key=lambda g: g['max'])[:18]; more = len(games) - len(picked) - len(rest)
    picks = ''.join(f'<li><a href="/game/{i}/">{pic_of(by[i])}<b>{e(by[i]["name"])}</b><em>{people(by[i])} · {e(by[i]["time"])}</em><span>{e(why)}</span></a></li>' for i, why in x['picks'])
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'ItemList', 'name': x['h1'], 'numberOfItems': len(x['picks']),
                     'itemListElement': [{'@type': 'ListItem', 'position': n + 1, 'name': by[i]['name'], 'url': f'{SITE}/game/{i}/'} for n, (i, _) in enumerate(x['picks'])]}, ensure_ascii=False)
    desc = f'{x["lead"]} 추천 {len(x["picks"])}개와 조건에 맞는 게임 {len(games)}개를 20초 영상과 규칙 카드로 배워요.'
    return head(f'{x["title"]} · 술껨', desc, f'/guide/{x["id"]}/', extra=f'<script type="application/ld+json">{ld}</script>\n') + f'''<body data-page="list">
{HEADER}<main>
<section class="games">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1>{x["h1"]}</h1>
    <p class="lead">{x["lead"]}</p>
    <h2 class="guide-h">먼저 해 볼 게임 {len(x["picks"])}개</h2>
    <ol class="picks">{picks}</ol>
    <p class="guide-go"><a class="btn" href="/play/?g={",".join(picked[:5])}">이 순서로 진행 모드 시작</a><a class="btn line" href="#draw">벌칙 카드 뽑기</a></p>
    {f'<h2 class="guide-h">조건에 맞는 다른 게임</h2><div class="grid">{"".join(card(g) for g in rest)}</div>' if rest else ''}
    {f'<p class="guide-more">조건에 맞는 게임이 {more}개 더 있어요. <a href="/#games">게임 찾기에서 인원과 종류로 좁혀 보기</a></p>' if more > 0 else ''}
    {guide_nav(x['id'])}
    <nav class="allgames" aria-label="자리별 게임">
      <h3>자리로 찾기</h3>
      <ul>{''.join(f'<li><a href="/for/{s["id"]}/">{s["name"]}</a></li>' for s in SITS)}</ul>
    </nav>
  </div>
</section>
</main>
{DRAW}{footer()}{TRAY}{INTRO_HTML}{scripts()}</body>
</html>
'''


def deck_tiles(keys):
    return ''.join(f'<a class="deck-card" href="/cards/{k}/"><svg class="pic" viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#{game_icons.DECK_ICON[k]}"/></svg><b>{e(DECKS[k]["name"])}</b><em>{len(DECKS[k]["items"])}장</em><span>{e(DECKS[k]["desc"])}</span></a>' for k in keys)


def cards_index():
    groups = ''.join(f'<h2>{name}</h2><p class="beat-help">{lead}</p><div class="deck-grid">{deck_tiles([k for k, d in DECKS.items() if d["group"] == g])}</div>' for g, name, lead in DECK_GROUPS)
    return head(f'술자리 벌칙·미션 카드 {CARD_TOTAL}장 · 술껨', f'순한맛부터 설날 세뱃돈, 추석, 송년회, 회식, MT, 커플 미션까지. 걸린 사람이 한 장 뽑는 벌칙 카드 {len(DECKS)}덱 {CARD_TOTAL}장.', '/cards/', image='/og/cards.png') + f'''<body data-page="cards">
{HEADER}<main>
<article class="doc cards">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1>벌칙·미션 카드</h1>
    <p class="lead">걸린 사람이 한 장 뽑아요. 맛, 자리, 특별한 날에 맞는 덱을 골라 보세요. 모두 {len(DECKS)}덱 {CARD_TOTAL}장이에요.</p>
    <p><a class="btn" href="#draw">바로 한 장 뽑기</a></p>
    {groups}
    <h2>우리 모임만의 카드</h2>
    <p>뽑기 화면의 "내 카드"에 한 줄에 한 장씩 적으면 우리 모임 벌칙으로 뽑을 수 있어요. 적은 카드는 이 휴대폰에만 저장돼요.</p>
  </div>
</article>
</main>
{DRAW}{footer()}{TRAY}{scripts()}</body>
</html>
'''


def cards_page(k):
    d = DECKS[k]; n = len(d['items']); group, short = DECK_KIND[d['group']]
    items = ''.join(f'<li>{e(t)}</li>' for t in d['items'])
    same = deck_tiles([x for x, o in DECKS.items() if o['group'] == d['group'] and x != k])
    sits = ''.join(f'<li><a href="/for/{s["id"]}/">{s["name"]} 게임</a></li>' for s in SITS if s['id'] in d.get('sits', []))
    when = ''
    if d.get('when'):
        a, b = d['when'][0]; when = f'<p class="beat-help">{int(a[:2])}월 {int(a[3:])}일부터 {int(b[:2])}월 {int(b[3:])}일까지는 뽑기 화면 맨 앞에 "지금" 표시와 함께 나와요.</p>'
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'ItemList', 'name': d['name'], 'numberOfItems': n,
                     'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': t} for i, t in enumerate(d['items'])]}, ensure_ascii=False)
    return head(f'{d["name"]} 카드 {n}장 · 술껨', f'{d["desc"]} 한 장씩 뽑거나 {n}장을 한눈에 볼 수 있어요.', f'/cards/{k}/', image=f'/og/cards-{k}.png', extra=f'<script type="application/ld+json">{ld}</script>\n') + f'''<body data-page="cards">
{HEADER}<main>
<article class="doc cards">
  <div class="wrap">
    <a class="back" href="/cards/">← 벌칙·미션 카드 모음</a>
    <div class="deck-head"><svg class="pic" viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#{game_icons.DECK_ICON[k]}"/></svg><div><p class="deck-kind">{group}</p>
    <h1>{e(d["name"])}</h1></div></div>
    <p class="lead">{e(d["desc"])}</p>
    {when}
    <p><a class="btn" href="#draw">이 덱에서 한 장 뽑기</a></p>
    <h2>카드 {n}장 모두 보기</h2>
    <ol class="cardlist">{items}</ol>
    {f'<nav class="allgames" aria-label="어울리는 자리"><h3>이 카드와 어울리는 게임</h3><ul>{sits}</ul></nav>' if sits else ''}
    <h2>다른 {short} 덱</h2>
    <div class="deck-grid">{same}</div>
  </div>
</article>
</main>
{DRAW.replace('id="draw"', f'id="draw" data-start="{k}"')}{footer()}{TRAY}{scripts()}</body>
</html>
'''


def doc(title, desc, path, body):
    return head(f'{title} · 술껨', desc, path) + f'''<body data-page="doc">
{HEADER}<main>
<article class="doc">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1>{e(title)}</h1>
{body}
  </div>
</article>
</main>
{footer()}{TRAY}{INTRO_HTML}{scripts()}</body>
</html>
'''


STATS_TEXT = ('방문 통계를 내기 위해 Cloudflare Web Analytics를 씁니다. 방문한 페이지, 기기와 브라우저 종류, 대략적인 지역, 페이지가 열리는 속도 같은 정보가 Cloudflare에서 처리됩니다. '
              'Cloudflare는 이 통계가 방문자의 개인 정보를 수집하거나 사용하지 않는다고 밝히고 있으며, 술껨은 이름이나 연락처를 수집하지 않습니다.')
CONTACT_LINE = (f'문의는 <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>로 보내 주세요.'
                if CONTACT_EMAIL else '문의 창구는 준비 중이며, 마련되는 대로 이 페이지에 안내합니다.')

ABOUT = f'''    <p class="lead">술껨은 술자리 게임 규칙을 20초 영상과 규칙 카드 네 장으로 알려 주는 서비스입니다.</p>
    <h2>이렇게 쓰세요</h2>
    <ul>
      <li>술자리 가기 전에 게임 링크나 규칙 글을 단톡방에 공유해서 다 같이 미리 익혀 옵니다.</li>
      <li>자리에서 규칙이 헷갈리면 규칙 카드와 예시 한 판으로 바로 확인합니다.</li>
      <li>여러 게임을 세트로 담아 한 번에 공유하고, 벌칙은 뽑기로 정합니다.</li>
    </ul>
    <h2>이용 연령</h2>
    <p>술껨의 게임은 가족 모임에서 아이부터 어르신까지 함께 할 수 있습니다. 다만 술이 들어가는 벌칙은 성인만 해당하며, 모든 게임에 술 없이 할 수 있는 벌칙을 함께 안내합니다.</p>
    <h2>건강한 술자리를 위한 약속</h2>
    <ul>
      <li>술은 권하지 않습니다. 못 마시거나 안 마시는 사람은 음료 벌칙으로 바꿉니다.</li>
      <li>게임은 누구든 언제든 빠질 수 있습니다.</li>
      <li>술을 마신 날에는 운전하지 않습니다.</li>
    </ul>
    <h2>게임 규칙에 대하여</h2>
    <p>규칙은 널리 알려진 기본 룰을 기준으로 정리했습니다. 지역과 모임마다 다를 수 있어서 게임마다 변형 룰을 함께 적어 둡니다.</p>
    <h2 id="friends">술껨 친구들</h2>
    <p>게임 영상과 첫 화면에 나오는 마스코트 다섯이에요. 모두 술껨이 직접 만든 캐릭터입니다.</p>
    {FRIENDS_HTML}
    <h2>영상에 대하여</h2>
    <p>술껨의 게임 영상은 생성형 인공지능으로 만듭니다. 영상에 나오는 인물은 모두 가상의 인물이며, 해당 영상에는 "AI로 만든 영상" 표시가 붙습니다.{'' if ALL_VIDEO else ' 영상이 아직 없는 게임은 규칙 카드와 실전 대화로 설명합니다.'}</p>
    <h2>문의</h2>
    <p>{CONTACT_LINE}</p>
'''

TERMS = f'''    <p class="lead">시행일 {TODAY}</p>
    <h2>제1조 목적</h2>
    <p>이 약관은 술껨(이하 "서비스")이 제공하는 술자리 게임 안내 서비스의 이용 조건을 정합니다.</p>
    <h2>제2조 서비스 내용</h2>
    <p>서비스는 술자리 게임의 규칙, 예시, 영상, 벌칙 뽑기 등을 무료로 제공합니다. 회원 가입 없이 이용할 수 있습니다.</p>
    <h2>제3조 이용 연령</h2>
    <p>서비스는 누구나 이용할 수 있습니다. 술이 들어가는 벌칙은 법적으로 음주가 허용된 성인만 해당하며, 미성년자에게 술을 권하거나 마시게 해서는 안 됩니다.</p>
    <h2>제4조 이용자의 책임</h2>
    <ul>
      <li>음주 여부와 음주량은 이용자 본인이 결정하고 책임집니다.</li>
      <li>다른 사람에게 음주나 게임 참여를 강요하지 않습니다.</li>
      <li>음주 후에는 운전하지 않습니다.</li>
    </ul>
    <h2>제5조 콘텐츠</h2>
    <p>서비스가 만든 글, 이미지, 영상의 권리는 서비스에 있습니다. 이용자는 개인적인 용도로 링크와 규칙 글을 자유롭게 공유할 수 있으며, 영리 목적으로 복제하거나 배포하려면 사전 동의가 필요합니다.</p>
    <h2>제6조 인공지능으로 만든 콘텐츠</h2>
    <p>서비스의 영상 일부는 생성형 인공지능으로 제작되며, 해당 영상에는 그 사실을 표시합니다. 영상 속 인물은 가상의 인물입니다.</p>
    <h2>제7조 책임의 한계</h2>
    <p>게임 규칙은 참고용 정보입니다. 서비스는 이용자가 게임이나 음주 과정에서 입은 손해에 대해 관련 법령이 허용하는 범위에서 책임을 지지 않습니다.</p>
    <h2>제8조 약관의 변경</h2>
    <p>약관을 바꿀 때에는 시행일과 바뀐 내용을 이 페이지에 미리 알립니다.</p>
    <h2>제9조 문의</h2>
    <p>{CONTACT_LINE}</p>
'''

PRIVACY = f'''    <p class="lead">시행일 {TODAY}</p>
    <h2>수집하는 개인정보</h2>
    <p>술껨은 회원 가입이 없으며, 이름, 연락처 같은 개인정보를 직접 수집하지 않습니다.</p>
    <h2>이용자 기기에 저장되는 정보</h2>
    <p>담아 둔 게임 세트, 큰 글씨 설정, 걸린 횟수판에 적은 이름과 횟수, 고른 맛과 우리 모임 룰, 마지막으로 고른 자리와 필터, 최근에 본 게임, 찜한 게임, 해 본 게임 도장, 저장한 세트, 직접 적은 벌칙 카드, 미리 받아 둔 영상, 진행 모드의 진행 상황, 고른 질문 묶음, 미니게임 화면에 적은 이름은 이용자의 브라우저에만 저장되며 술껨 서버로 전송되지 않습니다. 한 번 본 페이지는 인터넷이 약한 곳에서도 열리도록 브라우저에 함께 저장됩니다. 브라우저의 사이트 데이터를 지우면 함께 삭제됩니다.</p>
    <h2>외부 서비스가 처리하는 정보</h2>
    <ul>
      <li>사이트는 Cloudflare를 통해 제공됩니다. 접속 과정에서 Cloudflare가 보안과 운영을 위해 접속 기록(IP 주소 등)을 처리할 수 있습니다.</li>
      <li>글꼴은 술껨 사이트에서 직접 제공하며, 글꼴을 불러올 때 다른 업체로 정보가 전달되지 않습니다.</li>
    </ul>
    <h2>방문 통계</h2>
    <p>{STATS_TEXT if CF_STATS else ('방문 통계를 내기 위해 Google Analytics를 씁니다. 방문한 페이지, 누른 기능, 기기와 브라우저 종류, 대략적인 지역 정보가 쿠키와 함께 Google에 전달되어 처리됩니다. 이름이나 연락처는 수집하지 않습니다. 브라우저에서 쿠키를 차단하거나 Google이 제공하는 차단 부가 기능을 설치하면 수집을 거부할 수 있습니다.' if GA_ID else '현재 방문 통계 도구를 쓰지 않습니다. 도입하게 되면 수집 항목과 목적을 이 방침에 먼저 반영합니다.')}</p>
    <h2>방침의 변경</h2>
    <p>방침을 바꿀 때에는 시행일과 바뀐 내용을 이 페이지에 알립니다.</p>
    <h2>문의</h2>
    <p>{CONTACT_LINE}</p>
'''

def not_found():
    return head('찾는 페이지가 없어요 · 술껨', '주소가 바뀌었거나 없는 페이지입니다.', '/404.html',
                extra='<meta name="robots" content="noindex">\n') + f'''<body data-page="doc">
{HEADER}<main>
<article class="doc">
  <div class="wrap">
    <h1>찾는 페이지가 없어요</h1>
    <p class="lead">주소가 바뀌었거나 잘못 입력된 것 같아요. 첫 화면에서 게임을 다시 찾아보세요.</p>
    <p><a class="btn" href="/">술껨 첫 화면으로</a></p>
    <h2>많이 찾는 게임</h2>
    <ul class="quick">{''.join(f'<li><a href="/game/{i}/">{e(next(g["name"] for g in GAMES if g["id"] == i))}</a></li>' for i in ('nunchi', 'three-six-nine', 'bunny', 'baskin-31', 'liar', 'king'))}</ul>
  </div>
</article>
</main>
{footer()}{TRAY}{INTRO_HTML}{scripts()}</body>
</html>
'''


MINI_LIST = (('bomb', 't-bomb', '폭탄 돌리기', '언제 터질지 모르는 폭탄을 넘겨요. 터질 때 들고 있으면 걸려요.'),
             ('finger', 't-finger', '손가락 뽑기', '모두 화면에 손가락을 올리면 걸릴 사람을 골라 줘요.'),
             ('wheel', 't-wheel', '룰렛', '이름이나 벌칙을 돌려서 정해요.'),
             ('ladder', 't-ladder', '사다리 타기', '이름을 누르면 사다리를 타고 내려가요.'),
             ('dice', 't-dice', '주사위와 동전', '주사위를 굴리고 동전을 던져요.'),
             ('envelope', 't-envelope', '봉투 뽑기', '봉투에 세뱃돈이나 미션을 넣고 하나씩 골라 열어요.'),
             ('duty', 't-duty', '당번 정하기', '설거지 당번, 대청소 역할을 섞어서 나눠요. 한 명만 쉬기도 돼요.'))
MINI_CARDS = '\n      '.join(f'<button class="mini-card" type="button" data-mini="{k}"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#{sym}"/></svg><b>{n}</b><span>{d}</span></button>' for k, sym, n, d in MINI_LIST)


def tools_page():
    return head('미니게임: 폭탄 돌리기, 손가락 뽑기, 룰렛, 사다리 타기 · 술껨', '폰 하나로 하는 폭탄 돌리기, 손가락 뽑기, 룰렛, 사다리 타기, 세뱃돈 봉투 뽑기, 주사위와 한 명 뽑기, 순서 정하기, 팀 나누기. 가입 없이 무료로 써요.', '/tools/') + f'''<body data-page="tools">
{HEADER}<main>
<article class="doc tools">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1>미니게임</h1>
    <p class="lead">폰 하나로 하는 미니게임과, 술래·순서·팀을 정하는 도구예요.</p>
    <h2 class="tl-h">폰으로 하는 미니게임</h2>
    <p class="lead">휴대폰 하나를 가운데 두거나 돌려 가며 바로 해요. 준비물이 없어요.</p>
    <div class="mini-grid">
      {MINI_CARDS}
    </div>
    <h2 class="tl-h">정하기 도구</h2>
    <div class="note">
      <h2>함께하는 사람</h2>
      <p class="beat-help">이름을 쉼표나 줄바꿈으로 나눠 적어요. 비워 두면 1번, 2번으로 불러요. 이름은 이 휴대폰에만 저장돼요.</p>
      <textarea id="tl-names" rows="2" placeholder="민지, 준호, 서연, 도윤" aria-label="함께하는 사람 이름"></textarea>
      <div class="tool-nav" id="tl-count"><button class="tbtn" type="button" data-tl="minus" aria-label="한 명 줄이기">−</button><b class="tool-n" id="tl-n">4명</b><button class="tbtn" type="button" data-tl="plus" aria-label="한 명 늘리기">+</button></div>
    </div>
    <div class="tl-grid">
      <section class="note" id="pick">
        <h2>한 명 뽑기</h2>
        <p class="beat-help">술래, 다음 진행자, 벌칙 받을 사람을 정할 때 써요.</p>
        <p class="tool-card" id="tl-pick-out" aria-live="polite">누가 될까요?</p>
        <button class="tbtn wide main" type="button" data-tl="pick">한 명 뽑기</button>
      </section>
      <section class="note" id="order">
        <h2>순서 정하기</h2>
        <p class="beat-help">시작 순서나 앉는 자리를 정할 때 써요.</p>
        <ol class="tl-list" id="tl-order-out" aria-live="polite"></ol>
        <button class="tbtn wide main" type="button" data-tl="order">순서 섞기</button>
      </section>
      <section class="note" id="team">
        <h2>팀 나누기</h2>
        <p class="beat-help">몸으로 말해요, 윷놀이처럼 팀으로 하는 게임에 써요.</p>
        <div class="modes" id="tl-teams"><button class="chip" type="button" data-tl="t2" aria-pressed="true">두 팀</button><button class="chip" type="button" data-tl="t3" aria-pressed="false">세 팀</button><button class="chip" type="button" data-tl="t4" aria-pressed="false">네 팀</button></div>
        <div class="tl-teams" id="tl-team-out" aria-live="polite"></div>
        <button class="tbtn wide main" type="button" data-tl="team">팀 나누기</button>
      </section>
    </div>
    <p class="stamp-link"><a href="/play/">진행 모드로 코스 짜기</a> <a href="/stamps/">게임 도장판 보기</a></p>
  </div>
</article>
</main>
<div class="mini" id="mini" hidden><button type="button" class="mini-close" id="mini-close">닫기</button><div class="mini-stage"></div></div>
{DRAW}{footer()}{TRAY}{INTRO_HTML}{scripts()}<script src="/assets/mini.js?v={stamp('assets/mini.js')}" defer></script></body>
</html>
'''


def shorts_page():
    n = sum(1 for g in GAMES if g.get('video'))
    links = ''.join(f'<li><a href="/game/{g["id"]}/">{e(g["name"])}</a></li>' for g in GAMES if g.get('video'))
    return head(f'술게임 영상 {n}편 넘겨 보기 · 술껨', f'술게임 규칙을 20초 영상으로 넘겨 보세요. 위아래로 밀면 다음 게임이 나와요. 모두 {n}편.', '/shorts/') + f'''<body data-page="shorts">
{HEADER}<main>
<h1 class="vh">술게임 영상 {n}편</h1>
<div class="shorts" id="shorts" tabindex="0" aria-label="게임 영상. 위아래로 넘겨 보세요."></div>
<div class="s-nav"><button type="button" id="s-prev" aria-label="이전 영상">↑</button><button type="button" id="s-next" aria-label="다음 영상">↓</button></div>
<noscript><ul class="quick">{links}</ul></noscript>
</main>
{TRAY}{scripts()}<script src="/assets/shorts.js?v={stamp('assets/shorts.js')}" defer></script></body>
</html>
'''


def stamps_page():
    use = lambda sym: f'<svg viewBox="0 0 48 48" aria-hidden="true"><use href="{ICON_URL}#{sym}"/></svg>'
    groups = ''.join(
        f'<section class="stamp-kind k-{k}"><h2 data-stamp-kind="{k}"><i></i>{KIND[k]} <span>0 / {sum(1 for g in GAMES if g["kind"] == k)}</span><em>다 모았어요</em></h2><div class="stamp-grid">'
        + ''.join(f'<a class="stamp" href="/game/{g["id"]}/" data-stamp-id="{g["id"]}">{use("i-" + g["id"])}<b>{e(g["name"])}</b></a>' for g in GAMES if g['kind'] == k)
        + '</div></section>' for k in KIND)
    return head('게임 도장판: 해 본 술게임 모으기 · 술껨', f'술껨의 게임 {len(GAMES)}개 중 해 본 게임에 도장을 찍어 모아요. 진행 모드로 한 게임은 자동으로 찍혀요.', '/stamps/') + f'''<body data-page="stamps">
{HEADER}<main>
<article class="wrap stamps">
  <a class="back" href="/">← 술껨 첫 화면</a>
  <h1>게임 도장판</h1>
  <p class="lead">해 본 게임에 도장을 찍어 모아요. 진행 모드로 한 게임은 자동으로 찍히고, 게임 페이지에서 직접 찍을 수도 있어요.</p>
  <p class="stamp-total"><b data-stamp-count>0</b><span>/ {len(GAMES)}</span><em id="stamp-word">첫 도장을 찍어 볼까요?</em></p>
  {groups}
  <p class="beat-help">도장은 이 휴대폰에만 저장돼요. 브라우저 기록을 지우면 같이 지워져요.</p>
  <div class="actions"><a class="btn" href="/play/">진행 모드로 도장 찍기</a><button class="btn line" type="button" id="stamp-reset">도장 모두 지우기</button></div>
</article>
</main>
{footer()}{TRAY}{scripts()}</body>
</html>
'''


def settings_page():
    return head('설정 · 술껨', '큰 글씨, 소리와 진동, 이 휴대폰에 저장된 기록 지우기.', '/settings/', extra='<meta name="robots" content="noindex">\n') + f'''<body data-page="settings">
{HEADER}<main>
<article class="doc settings" id="settings">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1>설정</h1>
    <p class="lead">가입이 없어서 설정과 기록은 모두 이 휴대폰에만 저장돼요.</p>
    <h2>화면과 소리</h2>
    <ul class="set-list"><li><div><b>큰 글씨</b><span>글자를 크게 보여 줘요</span></div><button class="switch" type="button" role="switch" aria-checked="false" data-flag="big" aria-label="큰 글씨"><span></span><i>끔</i></button></li><li><div><b>미니게임 효과음</b><span>폭탄, 룰렛, 주사위 소리</span></div><button class="switch" type="button" role="switch" aria-checked="false" data-flag="sfx" aria-label="미니게임 효과음"><span></span><i>끔</i></button></li><li><div><b>진동</b><span>걸렸을 때 휴대폰이 떨려요</span></div><button class="switch" type="button" role="switch" aria-checked="false" data-flag="vib" aria-label="진동"><span></span><i>끔</i></button></li><li><div><b>화면 꺼짐 막기</b><span>진행 모드와 미니게임 중에 화면을 켜 둬요</span></div><button class="switch" type="button" role="switch" aria-checked="false" data-flag="awake" aria-label="화면 꺼짐 막기"><span></span><i>끔</i></button></li><li><div><b>누르면 술잔 효과</b><span>누른 자리에 작은 술잔이 톡 튀어나와요</span></div><button class="switch" type="button" role="switch" aria-checked="false" data-flag="tap" aria-label="누르면 술잔 효과"><span></span><i>끔</i></button></li></ul>
    <h2>이 휴대폰에 저장된 것</h2>
    <ul class="set-list data"><li><div><b>함께하는 사람 이름</b><span>도구와 진행 모드에 적은 이름</span></div><em data-count="names">-</em><button class="tray-clear" type="button" data-clear="names" data-name="함께하는 사람 이름">지우기</button></li><li><div><b>찜한 게임</b><span>하트를 누른 게임</span></div><em data-count="fav">-</em><button class="tray-clear" type="button" data-clear="fav" data-name="찜한 게임">지우기</button></li><li><div><b>게임 세트</b><span>담아 둔 세트와 저장한 세트</span></div><em data-count="sets">-</em><button class="tray-clear" type="button" data-clear="sets" data-name="게임 세트">지우기</button></li><li><div><b>게임 도장</b><span>도장판에 찍힌 도장</span></div><em data-count="stamps">-</em><button class="tray-clear" type="button" data-clear="stamps" data-name="게임 도장">지우기</button></li><li><div><b>내 벌칙 카드</b><span>뽑기 화면에 직접 적은 카드</span></div><em data-count="cards">-</em><button class="tray-clear" type="button" data-clear="cards" data-name="내 벌칙 카드">지우기</button></li><li><div><b>최근에 본 게임</b><span>첫 화면에 보이는 기록</span></div><em data-count="recent">-</em><button class="tray-clear" type="button" data-clear="recent" data-name="최근에 본 게임">지우기</button></li><li><div><b>모임 룰과 횟수판</b><span>고른 맛, 우리 모임 룰, 걸린 횟수</span></div><em data-count="rules">-</em><button class="tray-clear" type="button" data-clear="rules" data-name="모임 룰과 횟수판">지우기</button></li><li><div><b>내려받은 영상</b><span>인터넷 없이 보려고 저장한 영상</span></div><em data-count="video">-</em><button class="tray-clear" type="button" data-clear="video" data-name="내려받은 영상">지우기</button></li></ul>
    <button class="btn line" type="button" id="clear-all">저장된 기록 모두 지우기</button>
    <h2>앱 정보</h2>
    <ul class="set-list">
      <li><div><b>쓰는 방식</b><span id="app-way">브라우저로 쓰는 중</span></div><a class="tray-clear" href="/#install">설치 방법</a></li>
      <li><div><b>방문 통계</b><span id="app-stats">확인하는 중</span></div></li>
      <li><div><b>버전</b><span id="app-ver">-</span></div><button class="tray-clear" type="button" id="app-refresh">최신으로 새로 고침</button></li>
    </ul>
  </div>
</article>
</main>
{footer()}{TRAY}{scripts()}<script src="/assets/settings.js?v={stamp('assets/settings.js')}" defer></script></body>
</html>
'''


SEOL = (('온 가족이 둘러앉아', (
            ('yut-mission', '윷판 모서리마다 미션을 심어 두면 평범한 윷놀이가 훨씬 시끄러워져요.'),
            ('acrostic', '"세뱃돈"으로 삼행시를 지어 보세요. 박수로 뽑으니 준비물이 없어요.'),
            ('proverbs', '어른이 유리한 게임이라 조부모님이 주인공이 돼요.'),
            ('generation-quiz', '요즘 말과 옛날 말을 서로 맞히며 세대가 섞여요.'),
            ('silent-shout', '귀를 막고 입 모양으로만 전해요. 구경하는 사람이 더 웃어요.'))),
        ('아이와 함께', (
            ('coco', '다섯 살도 바로 따라 해요. 진행자를 아이에게 맡겨도 좋아요.'),
            ('flags', '"올리지 마"에 속는 어른이 꼭 나와요.'),
            ('red-light', '거실에서 걸어서만 해도 충분해요.'),
            ('speed-quiz', '아이 편과 어른 편으로 나눠 1분씩 겨뤄요.'),
            ('bingo', '종이와 펜만 있으면 열 명도 같이 해요.'))),
        ('어른들끼리 한 판 더', (
            ('ten-seconds', '휴대폰 하나로 해요. 화면을 안 보고 10초에 멈추면 돼요.'),
            ('that-year', '졸업한 해의 유행을 누가 더 기억하는지 겨뤄요.'),
            ('intro-quiz', '콧노래만 듣고 노래 제목을 맞혀요.'),
            ('telepathy', '하나 둘 셋에 같은 답이 나와야 통과예요.'))))


def seollal_page():
    by = {g['id']: g for g in GAMES}; n = 0; secs = ''; order = []
    for h, picks in SEOL:
        lis = ''.join(f'<li><a href="/game/{i}/">{pic_of(by[i])}<b>{e(by[i]["name"])}</b><em>{people(by[i])} · {e(by[i]["time"])}</em><span>{e(why)}</span></a></li>' for i, why in picks)
        secs += f'<h2 class="guide-h">{h}</h2>\n    <ol class="picks" start="{n + 1}" style="counter-reset:p {n}">{lis}</ol>\n    '
        n += len(picks); order += [i for i, _ in picks]
    assert all(by[i]['nonalc'] for i in order)
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'ItemList', 'name': '설날 가족 게임', 'numberOfItems': n,
                     'itemListElement': [{'@type': 'ListItem', 'position': k + 1, 'name': by[i]['name'], 'url': f'{SITE}/game/{i}/'} for k, i in enumerate(order)]}, ensure_ascii=False)
    course = 'coco,acrostic,yut-mission'
    desc = f'설날에 온 가족이 술 없이 하는 게임 {n}개와 세뱃돈 미션 카드 {len(DECKS["money"]["items"])}장. 20초 영상과 규칙 카드로 바로 배워요.'
    return head('설날 가족 게임 모음: 윷놀이 미션, 세뱃돈 미션 카드 · 술껨', desc, '/seollal/', image='/og/seollal.png', extra=f'<script type="application/ld+json">{ld}</script>\n') + f"""<body data-page="list">
{HEADER}<main>
<section class="games">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1>설날 가족 게임</h1>
    <p class="lead">아이부터 어르신까지 한 상에서 하는 게임 {n}개를 골랐어요. 모두 술 없이 하고, 준비물은 휴대폰 하나면 돼요.</p>
    <p class="guide-go"><a class="btn" href="/play/?g={course}">설날 3게임 코스로 시작</a><a class="btn line" href="/tools/#envelope">세뱃돈 봉투 뽑기</a><button class="btn line" type="button" id="page-share" data-title="설날 가족 게임 모음" data-text="설날에 온 가족이 할 게임, 여기서 골라요.">가족 단톡방에 보내기</button></p>
    {secs}<h2 class="guide-h">세뱃돈과 덕담은 카드로</h2>
    <p class="lead">걸린 사람이 한 장 뽑아요. 세뱃돈 미션은 덕담, 심부름, 세뱃돈 내기를 섞은 카드예요.</p>
    <div class="deck-grid">{deck_tiles(('money', 'fam', 'kids'))}</div>
    <nav class="allgames" aria-label="자리별 게임">
      <h3>더 찾아보기</h3>
      <ul><li><a href="/for/family/">가족·명절 게임 {sum(1 for g in GAMES if 'family' in g['sit'])}개</a></li><li><a href="/for/kids/">아이와 함께 게임 {sum(1 for g in GAMES if 'kids' in g['sit'])}개</a></li><li><a href="/guide/no-alcohol/">술 없이 하는 게임</a></li><li><a href="/tools/">미니게임</a></li></ul>
    </nav>
    {guide_nav('seollal')}
  </div>
</section>
</main>
{DRAW.replace('id="draw"', 'id="draw" data-start="money"')}{footer()}{TRAY}{INTRO_HTML}{scripts()}</body>
</html>
"""


def result_page():
    return head('오늘의 결과 카드 · 술껨', '걸린 횟수판에 적어 둔 기록으로 단톡방에 올릴 결과 카드 한 장을 만들어요.', '/result/',
                extra='<meta name="robots" content="noindex">\n') + f"""<body data-page="result">
{HEADER}<main>
<article class="wrap result-page">
  <a class="back" href="/">← 술껨 첫 화면</a>
  <h1>오늘의 결과 카드</h1>
  <p class="lead">누가 몇 번 걸렸는지 그림 한 장으로 만들어 단톡방에 올려요. 그림은 이 휴대폰에서만 만들어지고 어디에도 올라가지 않아요.</p>
  <div class="p-shot" id="r-shot"></div>
  <p class="beat-help" id="r-empty" hidden>아직 걸린 기록이 없어요. 아래 횟수판에 이름을 적고, 걸릴 때마다 "걸렸다"를 누르면 카드가 만들어져요.</p>
  <h2 class="vh">기록 고치기</h2>
  <div class="note board" id="board">
    <h3>걸린 횟수판</h3>
    <p class="beat-help" id="board-lead">걸릴 때마다 눌러요. 이름은 이 휴대폰에만 저장돼요.</p>
    <div id="board-body"></div>
  </div>
  <div class="actions"><a class="btn line" href="/#games">게임 고르러 가기</a><a class="btn line" href="/play/">진행 모드로 하기</a></div>
</article>
</main>
{footer()}{TRAY}{scripts()}<script src="/assets/result.js?v={stamp('assets/result.js')}" defer></script></body>
</html>
"""


def poster_page():
    return head('QR 포스터 받기: 붙여 두면 술게임 규칙이 20초 · 술껨', '술집, 펜션, MT 숙소, 집 냉장고에 붙이는 술껨 QR 포스터와 테이블 카드. A4 한 장을 PDF나 그림으로 바로 받아요.', '/poster/', image='/poster/preview.jpg') + f"""<body data-page="poster">
{HEADER}<main>
<article class="wrap poster-page">
  <a class="back" href="/">← 술껨 첫 화면</a>
  <h1>QR 포스터</h1>
  <p class="lead">술집, 펜션, MT 숙소, 집 냉장고에 붙여 두세요. 카메라로 QR을 찍으면 술껨이 바로 열려요. A4 한 장이에요.</p>
  <div class="actions"><a class="btn" href="/poster/sulkkem-poster.pdf" download="sulkkem-poster.pdf">인쇄용 PDF 받기</a><a class="btn line" href="/poster/sulkkem-poster.png" download="sulkkem-poster.png">그림으로 받기</a></div>
  <a class="poster-view" href="/poster/sulkkem-poster.pdf"><img src="/poster/preview.jpg?v={stamp('poster/preview.jpg')}" width="720" height="1018" alt="술껨 QR 포스터. 초록 바탕에 술게임 규칙, 20초면 끝이라는 글과 술껨 친구들, 아래에 QR 코드와 sulgame.com"></a>
  <p class="beat-help">A4 용지에 맞춰 인쇄하세요. 흑백으로 뽑아도 QR은 읽혀요. 가게나 숙소에 자유롭게 붙이셔도 됩니다.</p>
  <h2 class="guide-h">테이블 카드</h2>
  <p class="lead">A4 한 장에 네 개가 들어 있어요. 점선을 따라 잘라서 테이블이나 방마다 하나씩 올려 두세요.</p>
  <div class="actions"><a class="btn" href="/poster/sulkkem-table-cards.pdf" download="sulkkem-table-cards.pdf">테이블 카드 PDF 받기</a></div>
  <a class="poster-view" href="/poster/sulkkem-table-cards.pdf"><img src="/poster/preview-table.jpg?v={stamp('poster/preview-table.jpg')}" width="720" height="1018" loading="lazy" alt="술껨 테이블 카드. A4 한 장에 같은 카드 네 개, 카드마다 QR 코드와 sulgame.com"></a>
</article>
</main>
{footer()}{TRAY}{scripts()}</body>
</html>
"""


def play_page():
    return head('술자리 진행 모드: 코스 짜서 한 판씩 · 술껨', '인원과 자리만 고르면 게임 코스를 짜 드려요. 큰 글씨로 규칙을 보고, 걸린 사람과 벌칙까지 한 화면에서 진행해요.', '/play/') + f'''<body data-page="play">
{HEADER}<main>
<article class="party" id="party">
  <div class="wrap">
    <h1>술자리 진행 모드</h1>
    <p class="lead">화면을 불러오는 중이에요.</p>
  </div>
</article>
</main>
{TRAY}{scripts()}<script src="/assets/play.js?v={stamp('assets/play.js')}" defer></script></body>
</html>
'''


def set_page():
    return head('오늘의 게임 세트 · 술껨', '함께할 술자리 게임을 미리 보고 오세요. 규칙 카드와 예시가 들어 있어요.', '/set/',
                extra='<meta name="robots" content="noindex">\n') + f'''<body data-page="set">
{HEADER}<main>
<article class="doc">
  <div class="wrap">
    <a class="back" href="/">← 술껨 첫 화면</a>
    <h1 id="set-title">오늘의 게임 세트</h1>
    <p class="lead" id="set-lead">게임을 불러오는 중이에요.</p>
    <div class="actions">
      <button class="btn" type="button" id="set-play" hidden>진행 모드로 시작</button>
      <button class="btn line" type="button" id="set-run" hidden>게임 페이지로 하나씩 보기</button>
      <button class="btn line" type="button" id="set-keep" hidden>이 세트 저장</button>
      <button class="btn line" type="button" id="set-vkeep" hidden>영상 미리 받아 두기</button>
      <button class="btn line" type="button" id="set-share" hidden>이 세트 링크 복사</button>
      <button class="btn line" type="button" id="set-save" hidden>내 세트에 담기</button>
    </div>
    <div id="page-fallback" hidden>
      <p class="copy-help">자동 복사가 막혀 있어요. 아래 글을 길게 눌러 복사하세요.</p>
      <textarea id="page-text" readonly aria-label="세트 링크 글"></textarea>
    </div>
    <div class="setlist" id="set-list"></div>
    <div class="mine" id="mine" hidden></div>
    <p class="stamp-link"><a href="/stamps/">게임 도장판 보기</a> <span>지금까지 <b data-stamp-count>0</b>개 해 봤어요</span></p>
    <div class="setboard"><div class="note board" id="board">
          <h3>걸린 횟수판</h3>
          <p class="beat-help" id="board-lead">걸릴 때마다 눌러요. 이름은 이 휴대폰에만 저장돼요.</p>
          <div id="board-body"></div>
        </div></div>
    <p><a class="btn line" href="/#games">게임 더 고르러 가기</a></p>
  </div>
</article>
</main>
{DRAW}{footer()}{TRAY}{INTRO_HTML}{scripts()}</body>
</html>
'''


def write(rel, text):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding='utf-8')


def main():
    # 목록·세트 화면에 필요한 가벼운 정보만 data.js에 싣고, 게임 한 판의 상세 내용은 그 게임 페이지에 넣습니다.
    LIGHT = ('id', 'name', 'one', 'sit', 'min', 'max', 'gen', 'level', 'nonalc', 'time', 'cards', 'variant', 'kind', 'video')
    light = dict(D, GAMES=[{k: g[k] for k in LIGHT if k in g} for g in GAMES])
    light['ICON'] = ICON_URL
    light['DECKS'] = {k: dict(d, ico=game_icons.DECK_ICON[k]) for k, d in DECKS.items()}
    data_js = 'window.SULGAME=' + json.dumps(light, ensure_ascii=False, separators=(',', ':')) + ';\n'
    write('assets/data.js', data_js)
    write('index.html', home())
    for g in GAMES:
        write(f'game/{g["id"]}/index.html', game(g))
    write('about/index.html', doc('서비스 소개', '술껨이 어떤 서비스인지, 이용 연령과 영상 제작 방식을 안내합니다.', '/about/', ABOUT))
    write('terms/index.html', doc('이용약관', '술껨 이용약관입니다.', '/terms/', TERMS))
    write('privacy/index.html', doc('개인정보처리방침', '술껨이 개인정보를 어떻게 다루는지 안내합니다.', '/privacy/', PRIVACY))
    write('404.html', not_found())
    write('set/index.html', set_page())
    write('tools/index.html', tools_page())
    write('shorts/index.html', shorts_page())
    write('play/index.html', play_page())
    write('stamps/index.html', stamps_page())
    write('seollal/index.html', seollal_page())
    write('poster/index.html', poster_page())
    write('result/index.html', result_page())
    for x in GUIDES: write(f'guide/{x["id"]}/index.html', guide_page(x))
    write('cards/index.html', cards_index())
    for k in DECKS: write(f'cards/{k}/index.html', cards_page(k))
    write('settings/index.html', settings_page())
    for sit in SITS:
        write(f'for/{sit["id"]}/index.html', sit_page(sit))
    # 앱처럼 설치하기: 안내 파일과, 한 번 받은 페이지를 인터넷 없이도 여는 서비스 워커를 씁니다.
    manifest = {'name': '술껨 · 술게임 규칙과 벌칙 카드', 'short_name': '술껨', 'description': '술게임 규칙을 20초 만에 보고, 벌칙 카드와 역할 카드까지 한곳에서.',
                'lang': 'ko', 'start_url': '/', 'scope': '/', 'display': 'standalone', 'background_color': '#1E5A43', 'theme_color': '#1E5A43',
                'icons': [{'src': '/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': '/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                          {'src': '/icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
                'id': '/', 'orientation': 'portrait', 'categories': ['entertainment', 'games', 'lifestyle'],
                'shortcuts': [{'name': n, 'short_name': sn, 'description': d, 'url': u, 'icons': [{'src': f'/icons/shortcut-{k}.png', 'sizes': '96x96', 'type': 'image/png'}]} for k, n, sn, d, u in (
                    ('play', '술자리 진행 모드', '진행 모드', '코스를 짜서 한 판씩 진행해요', '/play/'), ('draw', '벌칙 카드 뽑기', '벌칙 뽑기', '걸린 사람이 한 장 뽑아요', '/#draw'),
                    ('shorts', '게임 영상 넘겨 보기', '영상', '20초 영상으로 규칙을 봐요', '/shorts/'), ('tools', '미니게임과 도구', '미니게임', '폭탄 돌리기, 손가락 뽑기, 룰렛', '/tools/'))],
                'screenshots': [{'src': f'/icons/shot-{k}.jpg', 'sizes': '780x1688', 'type': 'image/jpeg', 'form_factor': 'narrow', 'label': lb} for k, lb in (
                    ('home', '자리에 맞는 술게임을 바로 찾아요'), ('game', '20초 영상과 규칙 카드 네 장'), ('shorts', '게임 영상을 넘겨 가며 봐요'), ('play', '진행 모드로 규칙부터 벌칙까지'), ('tools', '폰 하나로 하는 미니게임'))]
                               + [{'src': '/icons/shot-wide.jpg', 'sizes': '1280x800', 'type': 'image/jpeg', 'form_factor': 'wide', 'label': '술껨 첫 화면'}]}
    write('build.txt', BUILD + '\n')
    write('manifest.webmanifest', json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    pages = ['/', '/set/', '/tools/', '/shorts/', '/play/', '/stamps/', '/about/', '/cards/', '/result/', '/seollal/'] + [f'/for/{s["id"]}/' for s in SITS] + [f'/game/{g["id"]}/' for g in GAMES]
    assets = [f'/assets/{n}?v={stamp("assets/" + n)}' for n in ('app.css', 'fonts.css', 'data.js', 'app.js', 'shorts.js', 'play.js', 'mini.js', 'settings.js', 'result.js')]
    assets += sorted('/assets/fonts/' + f.name for f in (ROOT / 'assets' / 'fonts').glob('*.woff2')) + ['/icons/icon-192.png', '/assets/hero-mascots.webp', ICON_URL, f'/assets/hero.js?v={stamp("assets/hero.js")}']
    version = hashlib.sha1(''.join(assets + [stamp('index.html')] + [stamp(f'game/{g["id"]}/index.html') for g in GAMES]).encode()).hexdigest()[:10]
    sw = (ROOT / 'src' / 'sw.js').read_text(encoding='utf-8')
    write('sw.js', sw.replace('__VERSION__', version).replace('__PAGES__', json.dumps(pages)).replace('__ASSETS__', json.dumps(assets)))
    paths = ['/'] + [f'/for/{s["id"]}/' for s in SITS] + [f'/guide/{x["id"]}/' for x in GUIDES] + ['/cards/'] + [f'/cards/{k}/' for k in DECKS] + [f'/game/{g["id"]}/' for g in GAMES] + ['/seollal/', '/poster/', '/tools/', '/shorts/', '/play/', '/stamps/', '/settings/', '/about/', '/terms/', '/privacy/']
    urls = ''.join(f'  <url><loc>{SITE}{p}</loc><lastmod>{TODAY}</lastmod></url>\n' for p in paths)
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n')
    write('robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
    # 네이버 서치어드바이저 등에 낼 수 있는 RSS: 게임 페이지 목록
    stamp_date = datetime.datetime.strptime(TODAY, '%Y-%m-%d').strftime('%a, %d %b %Y 00:00:00 +0900')
    items = ''.join(f'<item><title>{e(g["name"])} 하는 법, 규칙 정리</title><link>{SITE}/game/{g["id"]}/</link><guid>{SITE}/game/{g["id"]}/</guid>'
                    f'<description>{e(g["one"])}. {e(" ".join(g["cards"]))}</description><pubDate>{stamp_date}</pubDate></item>\n' for g in GAMES)
    write('rss.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>술껨</title><link>{SITE}/</link>'
                     f'<description>술게임 규칙을 20초 만에. 규칙 카드, 벌칙 카드, 역할 카드를 한곳에서.</description><language>ko</language>\n{items}</channel></rss>\n')
    print('pages:', len(paths) + 1)


if __name__ == '__main__':
    main()
