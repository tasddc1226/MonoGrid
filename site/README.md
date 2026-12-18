# 모노랩스 스튜디오 홈페이지

`https://monolabs.kr` 에 올릴 정적 사이트입니다. 배포하는 폴더는 `public/` 하나입니다.
`public/` 은 빌드 결과라서 직접 고치지 않습니다.

```
node site/build.mjs
```

| 자리 | 내용 |
| --- | --- |
| `products.json` | 서비스와 기록 |
| `src/` | 쪽 틀, 문구, 스타일 |
| `static/` | 그대로 복사되는 파일(스크립트, 이미지, 아이콘) |
| `fonts/`, `fonts.py` | 담아 둔 글꼴 조각과 만드는 방법 |
| `wrangler.jsonc` | Cloudflare Workers 정적 자산 설정 |

## 서비스 추가

`products.json` 의 `products` 에 한 항목을 넣고 빌드합니다. 꼭 필요한 값은 네 개입니다.
이어서 `src/pages.mjs` 의 **처리방침**과 **지원** 두 쪽에 새 서비스를 적습니다. 한 곳이라도 빠지면 빌드가 멈춥니다.

```json
{ "slug": "sample", "name": "이름", "tagline": "한 줄 소개", "primaryUrl": "https://..." }
```

`nameKo`(두 쪽에 한글 이름으로 적을 때), `description`, `kind`, `platforms`, `releaseDate`, `price`, `images`, `cell` 은 필요할 때 넣습니다.
이미지는 `static/assets/img/` 에 넣고 실제 픽셀 크기를 `width`, `height` 에 적습니다.
`detailUrl` 은 `src/pages.mjs` 가 만드는 쪽, `cell.try` 는 `src/home.mjs` 의 `TRY` 에 있는 이름만 쓸 수 있습니다.

## 종이로 내보내는 도구

MonoGoal, MonoSheet 처럼 이미지 저장과 A4 인쇄가 있는 도구는 `static/assets/paper.js` 를 함께 씁니다(브라우저 저장, 캔버스에 글 그리기, PNG 저장, 인쇄).
인쇄는 화면을 그대로 찍지 않고 A4 그림 한 장을 만들어 종이에 올립니다(`src/style.css` 의 `.printout`).
CSP 가 `style-src 'self'` 라서 HTML 에 `style="..."` 속성은 쓸 수 없습니다. 스크립트에서 `el.style` 로 바꾸는 것은 됩니다.

## 글꼴

Wanted Sans 가변 글꼴이며 SIL OFL 1.1 입니다. 사용 조건은 `static/assets/OFL-wanted.txt` 로 같이 배포합니다.
문구가 크게 바뀌면 조각을 다시 만듭니다. 만들지 않아도 글자는 보이고, 내려받는 양만 늘 수 있습니다.

## 미리보기

```
cd site && npx wrangler dev
```

`.html` 주소를 그대로 쓰려면 Workers 정적 자산으로 올려야 합니다. Cloudflare Pages 는 `/support.html` 을 `/support` 로 돌립니다.
