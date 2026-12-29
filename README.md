# 술껨

술자리 게임 규칙을 20초 영상과 규칙 카드로 알려 주는 웹서비스입니다. https://sulgame.com

## 글꼴

글꼴은 외부에서 불러오지 않고 사이트에 직접 싣습니다. `src/fonts.py`가 `src/fonts-src/`의 원본(Fontsource 배포본, SIL Open Font License 1.1)에서
사이트에 실제로 나오는 글자만 남겨 `assets/fonts/`와 `assets/fonts.css`를 만듭니다. `python3 src/build.py`를 돌리면 함께 다시 만들어집니다.
필요한 도구: `pip install fonttools brotli`.

## 배포

`main` 브랜치에 올리면 Cloudflare가 자동으로 sulgame.com에 반영합니다(약 1~2분). 설정은 `wrangler.jsonc`, 사이트로 내보내지 않을 파일은 `.assetsignore`에 있습니다. 반영 여부는 `https://sulgame.com/build.txt`의 값으로 확인합니다.
