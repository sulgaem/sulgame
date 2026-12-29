"""게임마다 다른 그림 아이콘(직접 그린 SVG). 목록 카드와 게임 페이지의 '패'에 들어갑니다.
viewBox는 0 0 48 48. 색은 사이트의 빨강·노랑·초록과 먹색만 씁니다."""
import math

R, G, F, K, W = '#D62A2A', '#F2B826', '#1E5A43', '#1C1B19', '#FFFDF8'
S = f'stroke="{K}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"'
SKIN = '#F6D7B8'


def star(cx, cy, r1, r2, n):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        a = math.pi * i / n - math.pi / 2
        pts.append(f'{cx + r * math.cos(a):.1f} {cy + r * math.sin(a):.1f}')
    return 'M' + ' L'.join(pts) + ' Z'


def T(x, y, s, size=14, fill='#fff'):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="sans-serif" font-size="{size}" font-weight="800" fill="{fill}">{s}</text>'


ICONS = {
    'nunchi': f'<path d="M6 9 L18 6 M30 6 L42 9" fill="none" {S}/><ellipse cx="14" cy="26" rx="10" ry="12" fill="{W}" {S}/><ellipse cx="34" cy="26" rx="10" ry="12" fill="{W}" {S}/><circle cx="18" cy="28" r="4.6" fill="{K}"/><circle cx="38" cy="28" r="4.6" fill="{K}"/>',
    'three-six-nine': f'<circle cx="14" cy="15" r="10.5" fill="{R}" {S}/><circle cx="34" cy="15" r="10.5" fill="{G}" {S}/><circle cx="24" cy="34" r="10.5" fill="{F}" {S}/>' + T(14, 20, 3) + T(34, 20, 6, fill=K) + T(24, 39, 9),
    'generation-quiz': f'<path d="M7 5 H27 Q31 5 31 9 V19 Q31 23 27 23 H16 L10 29 V23 H7 Q3 23 3 19 V9 Q3 5 7 5 Z" fill="{G}" {S}/><path d="M21 20 H41 Q45 20 45 24 V34 Q45 38 41 38 H39 V44 L33 38 H21 Q17 38 17 34 V24 Q17 20 21 20 Z" fill="{R}" {S}/>' + T(17, 19, '?', 13, K) + f'<circle cx="25" cy="29" r="2" fill="#fff"/><circle cx="31" cy="29" r="2" fill="#fff"/><circle cx="37" cy="29" r="2" fill="#fff"/>',
    'intro-quiz': f'<path d="M18 35 V11 L38 6 V30" fill="none" {S}/><path d="M18 18 L38 13" fill="none" {S}/><ellipse cx="12.5" cy="36" rx="7" ry="5.5" fill="{R}" {S}/><ellipse cx="32.5" cy="31" rx="7" ry="5.5" fill="{R}" {S}/>',
    'yut-mission': ''.join(f'<rect x="{x}" y="6" width="8.5" height="36" rx="4.2" fill="{"#8A5A2E" if i == 3 else "#D9A56C"}" {S}/>' + ('' if i == 3 else ''.join(f'<path d="M{x + 2.4} {y} l3.7 3.7 m0 -3.7 l-3.7 3.7" fill="none" stroke="{K}" stroke-width="1.6" stroke-linecap="round"/>' for y in (13, 22, 31))) for i, x in enumerate((3, 14.5, 26, 37.5))),
    'fold-finger': f'<rect x="12" y="6" width="6" height="24" rx="3" fill="{SKIN}" {S}/><rect x="18.5" y="3" width="6" height="27" rx="3" fill="{SKIN}" {S}/><rect x="25" y="5" width="6" height="25" rx="3" fill="{SKIN}" {S}/><rect x="31.5" y="17" width="6" height="13" rx="3" fill="{R}" {S}/><rect x="3" y="24" width="13" height="6.5" rx="3.2" fill="{SKIN}" {S} transform="rotate(28 9 27)"/><rect x="11" y="24" width="27" height="19" rx="8" fill="{SKIN}" {S}/>',
    'balance': f'<path d="M24 23 L32 42 H16 Z" fill="{F}" {S}/><path d="M5 26 L43 18" fill="none" stroke="{K}" stroke-width="3.6" stroke-linecap="round"/><circle cx="10" cy="16.5" r="7" fill="{R}" {S}/><circle cx="38" cy="10.5" r="7" fill="{G}" {S}/>',
    'telepathy': f'<circle cx="10.5" cy="28" r="8.5" fill="{G}" {S}/><circle cx="37.5" cy="28" r="8.5" fill="{R}" {S}/><circle cx="8" cy="27" r="1.4" fill="{K}"/><circle cx="13" cy="27" r="1.4" fill="{K}"/><circle cx="35" cy="27" r="1.4" fill="{K}"/><circle cx="40" cy="27" r="1.4" fill="{K}"/><path d="M27 4 L20 15 H28 L21 27" fill="none" stroke="{F}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
    'initials': f'<rect x="3" y="9" width="19.5" height="30" rx="4" fill="{W}" {S}/><rect x="25.5" y="9" width="19.5" height="30" rx="4" fill="{W}" {S}/><path d="M8 18 H17.5 V31" fill="none" stroke="{R}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M35.2 17 L30 31 M35.2 17 L40.5 31" fill="none" stroke="{R}" stroke-width="3.6" stroke-linecap="round"/>',
    'toast-relay': f'<path d="M24 2 V8 M16 4 L19.5 9 M32 4 L28.5 9" fill="none" stroke="{R}" stroke-width="2.8" stroke-linecap="round"/><g transform="rotate(-12 15 28)"><path d="M8 14 H22 L20.5 41 H9.5 Z" fill="#E4F1F5" {S}/><path d="M9 27 H21 L20.3 40 H9.7 Z" fill="{G}"/></g><g transform="rotate(12 33 28)"><path d="M26 14 H40 L38.5 41 H27.5 Z" fill="#E4F1F5" {S}/><path d="M27 27 H39 L38.3 40 H27.7 Z" fill="{G}"/></g>',
    'bunny': f'<ellipse cx="16.5" cy="13" rx="5.5" ry="12" fill="#F6C2C9" {S}/><ellipse cx="31.5" cy="13" rx="5.5" ry="12" fill="#F6C2C9" {S}/><circle cx="24" cy="31" r="14" fill="#F6C2C9" {S}/><circle cx="18.5" cy="29" r="2" fill="{K}"/><circle cx="29.5" cy="29" r="2" fill="{K}"/><path d="M22 34 L26 34 L24 36.5 Z" fill="{R}"/>',
    'strawberry': f'<path d="M24 45 C10 37 5 25 9 16 C13 10 35 10 39 16 C43 25 38 37 24 45 Z" fill="{R}" {S}/><path d="M24 15 L15 7 L21.5 9.5 L24 3 L26.5 9.5 L33 7 Z" fill="{F}" {S}/>' + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="1.3" ry="2" fill="{W}"/>' for x, y in ((17, 22), (24, 25), (31, 22), (20, 31), (28, 32), (24, 38))),
    'game-of-death': f'<path d="M24 4 C12 4 6 12 6 22 C6 29 10 32 13 34 V41 H35 V34 C38 32 42 29 42 22 C42 12 36 4 24 4 Z" fill="{W}" {S}/><circle cx="17" cy="22" r="5" fill="{K}"/><circle cx="31" cy="22" r="5" fill="{K}"/><path d="M24 27 L21.5 31 H26.5 Z" fill="{K}"/><path d="M19 35 V41 M24 35 V41 M29 35 V41" fill="none" stroke="{K}" stroke-width="2" stroke-linecap="round"/>',
    'subway': f'<path d="M15 39 L10 45 M33 39 L38 45" fill="none" {S}/><rect x="8" y="4" width="32" height="35" rx="8" fill="{F}" {S}/><rect x="13" y="10" width="22" height="13" rx="3" fill="#DDEFF5" {S}/><circle cx="16" cy="31" r="2.8" fill="{G}"/><circle cx="32" cy="31" r="2.8" fill="{G}"/>',
    'apartment': f'<rect x="9" y="5" width="30" height="39" rx="3" fill="#B9BDC4" {S}/>' + ''.join(f'<rect x="{x}" y="{y}" width="5.5" height="5.5" rx="1" fill="{G if (i + j) % 2 == 0 else W}"/>' for i, x in enumerate((13.5, 21.2, 29)) for j, y in enumerate((10, 18.5, 27))) + f'<rect x="20.5" y="36" width="7" height="8" fill="{K}"/>',
    'image': f'<path d="M4 7 L11 13 M44 7 L37 13 M24 1 V7" fill="none" stroke="{R}" stroke-width="3.2" stroke-linecap="round"/><path d="M9 45 Q9 31 24 31 Q39 31 39 45 Z" fill="{G}" {S}/><circle cx="24" cy="20" r="8.5" fill="{G}" {S}/>',
    'hunminjeongeum': f'<circle cx="24" cy="24" r="19" fill="{W}" stroke="{R}" stroke-width="4"/><path d="M16 33 L24 13 L32 33 M19 27 H29" fill="none" stroke="{K}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 10.5 L37.5 37.5" fill="none" stroke="{R}" stroke-width="4" stroke-linecap="round"/>',
    'liar': f'<path d="M4 13 Q24 5 44 13 Q46 31 35 35 Q28 37 24 30 Q20 37 13 35 Q2 31 4 13 Z" fill="{R}" {S}/><ellipse cx="15" cy="21" rx="5.5" ry="3.8" fill="{W}"/><ellipse cx="33" cy="21" rx="5.5" ry="3.8" fill="{W}"/><path d="M37 37 L44 45" fill="none" {S}/>',
    'that-year': f'<rect x="6" y="9" width="36" height="35" rx="5" fill="{W}" {S}/><path d="M6 14 Q6 9 11 9 H37 Q42 9 42 14 V20 H6 Z" fill="{R}" {S}/><path d="M15 4 V13 M33 4 V13" fill="none" {S}/><path d="M24 26 L15 32 L24 38 Z M34 26 L25 32 L34 38 Z" fill="{K}"/>',
    'baskin-31': f'<path d="M14 24 L24 46 L34 24 Z" fill="#D9A56C" {S}/><path d="M18 28 L28 37 M30 28 L21 37" fill="none" stroke="{K}" stroke-width="1.4"/><circle cx="24" cy="16" r="11.5" fill="#F6A6B8" {S}/><circle cx="24" cy="4.5" r="3.2" fill="{R}" stroke="{K}" stroke-width="1.6"/>',
    'zero-zero-seven': f'<path d="{star(24, 24, 22, 12.5, 9)}" fill="{G}" {S}/><path d="M24 13 V26" fill="none" stroke="{R}" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="33.5" r="2.9" fill="{R}"/>',
    'frying-pan': f'<path d="M31 16 L44 5" fill="none" stroke="{K}" stroke-width="6.5" stroke-linecap="round"/><circle cx="19" cy="27" r="16" fill="{K}"/><path d="M10 27 Q9 17 19 18.5 Q29 16 29 26 Q30.5 36 20 35.5 Q10 37 10 27 Z" fill="{W}"/><circle cx="19" cy="27" r="5" fill="{G}"/>',
    'up-down': f'<path d="M14 42 V10 M4 20 L14 7 L24 20" fill="none" stroke="{R}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 6 V38 M24 28 L34 41 L44 28" fill="none" stroke="{F}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>',
    'cap-flick': f'<path d="{star(20, 21, 16.5, 13.6, 14)}" fill="#C9CDD2" {S}/><circle cx="20" cy="21" r="9" fill="#EEF0F2" stroke="{K}" stroke-width="1.6"/><path d="M33 31 Q43 33 39 41 Q36 46 31 42" fill="none" {S}/><path d="M40 8 L45 5 M41 15 H46" fill="none" stroke="{R}" stroke-width="2.6" stroke-linecap="round"/>',
    'love-you': f'<path d="M24 43 C8 31 3 21 7 13 C11 6 21 7 24 14 C27 7 37 6 41 13 C45 21 40 31 24 43 Z" fill="{R}" {S}/><path d="M12 15 Q14 11 18 12" fill="none" stroke="{W}" stroke-width="2.6" stroke-linecap="round"/>',
    'market': f'<circle cx="18" cy="15" r="6" fill="{R}" {S}/><circle cx="29" cy="15" r="6" fill="{G}" {S}/><path d="M13 21 Q24 -2 35 21" fill="none" {S}/><path d="M5 21 H43 L39 43 H9 Z" fill="#D9A56C" {S}/><path d="M16 22 L17.5 42 M24 22 V42 M32 22 L30.5 42" fill="none" stroke="{K}" stroke-width="1.5"/>',
    'fish-tree-bird': f'<path d="M3 14 Q13 4 25 14 Q13 24 3 14 Z" fill="#6FB6D9" {S}/><path d="M25 14 L32 8 V20 Z" fill="#6FB6D9" {S}/><circle cx="9" cy="13" r="1.5" fill="{K}"/><path d="M12 45 V39" fill="none" {S}/><path d="M12 25 L4 39 H20 Z" fill="{F}" {S}/><path d="M26 37 Q31 29 36 37 Q41 29 46 37" fill="none" stroke="{K}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    'perfect-pitch': f'<rect x="4" y="31" width="8.5" height="12" rx="2" fill="{F}" {S}/><rect x="14.5" y="24" width="8.5" height="19" rx="2" fill="{F}" {S}/><rect x="25" y="16" width="8.5" height="27" rx="2" fill="{G}" {S}/><rect x="35.5" y="6" width="8.5" height="37" rx="2" fill="{R}" {S}/>',
    'tofu': f'<path d="M24 8 L43 17.5 L24 27 L5 17.5 Z" fill="#FFFFFF" {S}/><path d="M5 17.5 L24 27 V44 L5 34.5 Z" fill="#F1E9D2" {S}/><path d="M43 17.5 L24 27 V44 L43 34.5 Z" fill="#E2D6B6" {S}/><path d="M17 3 Q15 6 17 9 M24 1 Q22 4 24 7 M31 3 Q29 6 31 9" fill="none" stroke="{K}" stroke-width="1.8" stroke-linecap="round"/>',
    'cleopatra': f'<circle cx="36" cy="11" r="6.5" fill="{G}" {S}/><path d="M3 43 L21 12 L39 43 Z" fill="#E3B77F" {S}/><path d="M21 12 L27 43" fill="none" stroke="{K}" stroke-width="1.8"/>',
    'titanic': f'<g transform="rotate(-12 24 28)"><rect x="17" y="9" width="5.5" height="10" fill="{K}"/><rect x="26" y="9" width="5.5" height="10" fill="{K}"/><rect x="13" y="18" width="22" height="9" fill="{W}" {S}/><path d="M3 27 H45 L39 38 H9 Z" fill="{R}" {S}/></g><path d="M1 42 Q7 36 13 42 T25 42 T37 42 T49 42" fill="none" stroke="#3F8FBF" stroke-width="3.2" stroke-linecap="round"/>',
    'zero': f'<rect x="15" y="5" width="10" height="22" rx="5" fill="{SKIN}" {S}/><rect x="12" y="22" width="27" height="21" rx="8" fill="{SKIN}" {S}/><path d="M26 29 H39 M26 35.5 H39" fill="none" stroke="{K}" stroke-width="1.8" stroke-linecap="round"/>',
    'roll-call': f'<rect x="8" y="7" width="32" height="38" rx="4" fill="{W}" {S}/><rect x="17" y="3" width="14" height="8" rx="3" fill="{K}"/><path d="M13 20 L16 23 L21 17 M13 30 L16 33 L21 27" fill="none" stroke="{F}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.5 37 L20 42.5 M20 37 L13.5 42.5" fill="none" stroke="{R}" stroke-width="3" stroke-linecap="round"/><path d="M26 20 H35 M26 30 H35 M26 40 H35" fill="none" stroke="{K}" stroke-width="2.2" stroke-linecap="round"/>',
    'truth-or-dare': f'<g transform="rotate(-24 24 22)"><path d="M5 16 H24 Q28 16 30 19 H43 V25 H30 Q28 28 24 28 H5 Z" fill="#3E8A4E" {S}/></g><path d="M8 37 Q24 47 40 37" fill="none" stroke="{R}" stroke-width="3" stroke-linecap="round"/><path d="M40 37 L33 37.5 M40 37 L37.5 43.5" fill="none" stroke="{R}" stroke-width="3" stroke-linecap="round"/>',
    'charades': f'<path d="M24 15 V30 M24 20 L10 11 M24 20 L38 27 M24 30 L14 44 M24 30 L36 42" fill="none" stroke="{K}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="9" r="6.5" fill="{G}" {S}/>',
    'four-letters': f'<rect x="4" y="4" width="18.5" height="18.5" rx="4" fill="{R}" {S}/><rect x="25.5" y="4" width="18.5" height="18.5" rx="4" fill="{R}" {S}/><rect x="4" y="25.5" width="18.5" height="18.5" rx="4" fill="{W}" {S}/><rect x="25.5" y="25.5" width="18.5" height="18.5" rx="4" fill="{W}" {S}/>' + T(13.2, 40, '?', 14, K) + T(34.8, 40, '?', 14, K),
    'king': f'<path d="M5 37 L7 13 L17 25 L24 7 L31 25 L41 13 L43 37 Z" fill="{G}" {S}/><rect x="5" y="37" width="38" height="7" rx="2" fill="{G}" {S}/><circle cx="24" cy="30" r="3" fill="{R}"/><circle cx="7" cy="12" r="2.6" fill="{R}"/><circle cx="24" cy="6" r="2.6" fill="{R}"/><circle cx="41" cy="12" r="2.6" fill="{R}"/>',
    'forbidden-word': f'<path d="M8 5 H40 Q45 5 45 10 V29 Q45 34 40 34 H22 L13 43 V34 H8 Q3 34 3 29 V10 Q3 5 8 5 Z" fill="{W}" {S}/><path d="M17 12.5 L31 26.5 M31 12.5 L17 26.5" fill="none" stroke="{R}" stroke-width="4.6" stroke-linecap="round"/>',
    'question-cards': f'<rect x="14" y="6" width="26" height="36" rx="4" fill="{G}" {S} transform="rotate(10 27 24)"/><rect x="8" y="7" width="26" height="36" rx="4" fill="{W}" {S} transform="rotate(-6 21 25)"/>' + T(20.5, 33, '?', 24, R),
    'what-if': f'<path d="M14 31 Q5 31 6 23 Q6 16 13 16 Q15 7 24 8 Q33 7 35 16 Q43 16 42 24 Q42 31 34 31 Z" fill="{W}" {S}/><circle cx="14" cy="38" r="3.2" fill="{W}" {S}/><circle cx="8" cy="44" r="2" fill="{W}" stroke="{K}" stroke-width="2"/><path d="{star(24, 20, 8, 3.2, 4)}" fill="{G}" stroke="{K}" stroke-width="1.6" stroke-linejoin="round"/>',
}


# 자리와 도구 아이콘 (첫 화면의 바로가기 타일용)
# 둘이서 하는 게임 아홉 개
ICONS.update({
    'know-me': f'<path d="M24 42 C10 31 4 23 4 15 C4 8 9 4 15 4 C19 4 22 6 24 10 C26 6 29 4 33 4 C39 4 44 8 44 15 C44 23 38 31 24 42 Z" fill="{R}" {S}/>' + T(24, 28, '?', 20),
    'who-more': f'<path d="M4 10 H24 V4 L36 14 L24 24 V18 H4 Z" fill="{G}" {S}/><path d="M44 30 H24 V24 L12 34 L24 44 V38 H44 Z" fill="{R}" {S}/>',
    'staring': f'<path d="M3 24 Q24 4 45 24 Q24 44 3 24 Z" fill="{W}" {S}/><circle cx="24" cy="24" r="9" fill="{F}" {S}/><circle cx="24" cy="24" r="3.6" fill="{K}"/><circle cx="27.5" cy="20.5" r="2" fill="{W}"/><path d="M9 9 L12 13 M24 4 V9 M39 9 L36 13" fill="none" {S}/>',
    'cham-cham-cham': f'<circle cx="24" cy="29" r="14" fill="{SKIN}" {S}/><circle cx="16" cy="27" r="2.2" fill="{K}"/><circle cx="25" cy="27" r="2.2" fill="{K}"/><path d="M16 35 Q20 38 25 35" fill="none" {S}/><path d="M10 9 H38 M10 9 L15 4.5 M10 9 L15 13.5 M38 9 L33 4.5 M38 9 L33 13.5" fill="none" stroke="{R}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    'muk-jji-ppa': f'<circle cx="12" cy="15" r="8.5" fill="{R}" {S}/><rect x="27" y="6" width="16" height="18" rx="4" fill="{W}" {S}/><path d="M31 11 H39 M31 15 H39 M31 19 H36" fill="none" stroke="{K}" stroke-width="1.8" stroke-linecap="round"/><path d="M17 42 L22 27 M31 42 L26 27" fill="none" stroke="{K}" stroke-width="8" stroke-linecap="round"/><path d="M17 42 L22 27 M31 42 L26 27" fill="none" stroke="{G}" stroke-width="3.6" stroke-linecap="round"/>',
    'twenty-questions': f'<circle cx="21" cy="26" r="17" fill="{F}" {S}/>' + T(21, 32, 20, 17) + f'<circle cx="38" cy="11" r="8.5" fill="{G}" {S}/>' + T(38, 15.5, '?', 13, K),
    'five-seconds': f'<rect x="20" y="2" width="8" height="6" rx="2" fill="{K}"/><path d="M37 11 L41 7" fill="none" {S}/><circle cx="24" cy="27" r="17" fill="{W}" {S}/><path d="M24 27 V14 A13 13 0 0 1 37 27 Z" fill="{G}"/>' + T(24, 35, 5, 20, R),
    'word-chain': f'<rect x="3" y="15" width="24" height="18" rx="9" fill="none" stroke="{K}" stroke-width="8.4"/><rect x="3" y="15" width="24" height="18" rx="9" fill="none" stroke="{R}" stroke-width="3.6"/><rect x="21" y="15" width="24" height="18" rx="9" fill="none" stroke="{K}" stroke-width="8.4"/><rect x="21" y="15" width="24" height="18" rx="9" fill="none" stroke="{G}" stroke-width="3.6"/><path d="M21 24 Q21 15 27 15" fill="none" stroke="{K}" stroke-width="8.4"/><path d="M21 25 Q21 15 28 15" fill="none" stroke="{R}" stroke-width="3.6"/>',
    'odd-even': f'<rect x="3" y="12" width="19" height="24" rx="5" fill="{R}" {S}/><circle cx="12.5" cy="24" r="3.4" fill="{W}"/><rect x="26" y="12" width="19" height="24" rx="5" fill="{F}" {S}/><circle cx="35.5" cy="18.5" r="3.2" fill="{W}"/><circle cx="35.5" cy="29.5" r="3.2" fill="{W}"/>',
})

EXTRA = {
    's-family': f'<path d="M5 23 L24 6 L43 23" fill="none" {S}/><path d="M9 21 V43 H39 V21 L24 8 Z" fill="{W}" {S}/><path d="M24 37 C17 32 15 28 17 25 C19 22 23 23 24 26 C25 23 29 22 31 25 C33 28 31 32 24 37 Z" fill="{R}" stroke="{K}" stroke-width="1.8" stroke-linejoin="round"/>',
    's-campus': f'<path d="M24 6 L44 42 H4 Z" fill="{G}" {S}/><path d="M24 20 L33 42 H15 Z" fill="{F}" {S}/><path d="M24 6 V2 L31 4 L24 6" fill="{R}" stroke="{K}" stroke-width="1.8" stroke-linejoin="round"/>',
    's-friends': f'<circle cx="16" cy="24" r="12" fill="{G}" {S}/><circle cx="33" cy="26" r="12" fill="#F6C2C9" {S}/><circle cx="12" cy="22" r="1.6" fill="{K}"/><circle cx="19" cy="22" r="1.6" fill="{K}"/><path d="M11.5 27 Q15.5 31 19.5 27" fill="none" stroke="{K}" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="24" r="1.6" fill="{K}"/><circle cx="37" cy="24" r="1.6" fill="{K}"/><path d="M29.5 29 Q33.5 33 37.5 29" fill="none" stroke="{K}" stroke-width="2" stroke-linecap="round"/>',
    's-couple': f'<path d="M17 38 C5 29 2 22 5 16 C8 11 15 12 17 17 C19 12 26 11 29 16 C32 22 29 29 17 38 Z" fill="{R}" {S}/><path d="M33 42 C25 36 23 31 25 27 C27 24 31.5 24.5 33 28 C34.5 24.5 39 24 41 27 C43 31 41 36 33 42 Z" fill="#F6A6B8" {S}/>',
    's-couples': ''.join(f'<circle cx="{x}" cy="{y}" r="6.5" fill="{c}" {S}/><path d="M{x - 9} {y + 21} Q{x - 9} {y + 9} {x} {y + 9} Q{x + 9} {y + 9} {x + 9} {y + 21} Z" fill="{c}" {S}/>' for x, y, c in ((11, 11, G), (26, 11, '#F6C2C9'), (22, 22, '#BFE3F2'), (37, 22, F))),
    's-work': f'<path d="M17 14 V9 Q17 6 20 6 H28 Q31 6 31 9 V14" fill="none" {S}/><rect x="5" y="14" width="38" height="27" rx="5" fill="#C48B52" {S}/><path d="M5 26 H43" fill="none" {S}/><rect x="20" y="22.5" width="8" height="7" rx="2" fill="{G}" {S}/>',
    's-reunion': f'<path d="M24 8 L46 18 L24 28 L2 18 Z" fill="{K}" stroke="{K}" stroke-width="2" stroke-linejoin="round"/><path d="M11 23 V33 Q24 42 37 33 V23 L24 29 Z" fill="{F}" {S}/><path d="M42 20 V33" fill="none" stroke="{G}" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="36" r="3" fill="{G}"/>',
    't-pick': f'<circle cx="24" cy="24" r="19" fill="{W}" {S}/><circle cx="24" cy="24" r="12" fill="{R}" {S}/><circle cx="24" cy="24" r="5" fill="{W}" {S}/><path d="M24 24 L41 7 M41 7 L41 13 M41 7 L35 7" fill="none" stroke="{K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    't-order': ''.join(f'<circle cx="10" cy="{y}" r="6.5" fill="{c}" {S}/><path d="M21 {y} H43" fill="none" stroke="{K}" stroke-width="3.4" stroke-linecap="round"/>' for y, c in ((10, R), (24, G), (38, F))) + T(10, 13.8, 1, 10) + T(10, 27.8, 2, 10, K) + T(10, 41.8, 3, 10),
    't-team': f'<circle cx="11" cy="14" r="6" fill="{R}" {S}/><circle cx="11" cy="34" r="6" fill="{R}" {S}/><circle cx="37" cy="14" r="6" fill="{F}" {S}/><circle cx="37" cy="34" r="6" fill="{F}" {S}/><path d="M24 4 V44" fill="none" stroke="{K}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 5"/>',
    't-draw': f'<rect x="13" y="5" width="26" height="38" rx="5" fill="{G}" {S} transform="rotate(9 26 24)"/><rect x="8" y="5" width="26" height="38" rx="5" fill="{W}" stroke="{R}" stroke-width="3.4"/><path d="M21 14 V26" fill="none" stroke="{R}" stroke-width="4.6" stroke-linecap="round"/><circle cx="21" cy="33" r="2.7" fill="{R}"/>',
}


def sprite():
    return ('<svg xmlns="http://www.w3.org/2000/svg">'
            + ''.join(f'<symbol id="i-{k}" viewBox="0 0 48 48">{v}</symbol>' for k, v in ICONS.items())
            + ''.join(f'<symbol id="{k}" viewBox="0 0 48 48">{v}</symbol>' for k, v in EXTRA.items()) + '</svg>\n')
