# 수요 시험용 랜딩 (try.monolabs.kr)

`site/` 의 홈페이지와 따로 움직이는 Cloudflare Worker 입니다. 홈페이지에서 잇지 않고 검색에도 잡히지 않게 합니다.
아이디어 2 × 언어 3 = 여섯 칸을 따로 셉니다: `/monoline`, `/habit-lock`, `/ko/…`, `/ja/…`

```
node landing/build.mjs                       # src + static → public
node --test 'landing/test/*.test.mjs'        # 저장 규칙, 여섯 쪽이 같은 조건인지
cd landing
npx wrangler d1 migrations apply DB --local
npx wrangler dev --var TEST_END:2027-02-28T14:59:59Z   # 처리방침은 /privacy, /ko/privacy, /ja/privacy
```

| 자리 | 내용 |
| --- | --- |
| `src/cells.mjs` | 여섯 칸의 목록. 저장하는 구분값이 곧 주소다 |
| `src/content.mjs` | 쪽과 장면의 모든 문구(영어, 한국어, 일본어, 일본어의 한국어 뜻) |
| `src/privacy.mjs` | 처리방침 세 언어 |
| `src/page.mjs`, `src/style.css` | 여섯 쪽이 함께 쓰는 틀 하나. 한쪽만 다르게 만들지 않는다 |
| `src/client/line.js`, `lock.js` | 첫 화면 장면(14.6초) |
| `worker/signup.mjs` | 신청, 답, 요청과 방문의 하루 합계, 지우기 |
| `results.sql` | 결과 보기: 칸별, 아이디어별, 광고별, 시간대별 |
| `art/` | 예시 그림과 글꼴을 만드는 스크립트 |

- 언어 전환 링크나 자동 이동을 넣지 않습니다. 넣으면 칸이 섞입니다.
- 동의 칸은 처음에 비어 있고 세 언어에 똑같이 있습니다. 서버도 동의 없는 신청은 저장하지 않습니다.
- `TEST_END` 가 비어 있으면 신청을 받지 않습니다. 지나면 닫습니다. UTC 로 `2027-02-28T14:59:59Z` 처럼 적습니다.
- 이메일 보관 기간은 `src/keep.mjs` 의 `KEEP_DAYS` 한 줄로 정합니다(기본 365, 90도 됩니다). 바꾸고 빌드하면 세 언어의 동의 문구, 첫 질문의 답, 처리방침, 자동 삭제일이 함께 바뀝니다. D1 되돌리기 30일까지 기간 안에 들도록 32일 앞서 지웁니다.
- 출시 메일을 보낸 뒤에는 `NOTIFIED` 에 쪽 이름과 보낸 날을 넣고 배포합니다(`ko/monoline:2027-05-01`). 신청을 바로 닫고 31일이 지나면 그 쪽의 신청을 지웁니다.
- 여섯 쪽의 HTML 은 첫 요청을 세려고 Worker 를 거칩니다. 화면이 뜬 뒤에 세는 방문과 견주어 어디서 빠지는지 봅니다. 마이그레이션을 먼저 적용하고 배포합니다.
- `worker/signup.mjs` 에서는 `console` 을 쓰지 않습니다. 이메일이 기록에 남지 않게 하려는 것입니다.
- 주소 뒤의 `?a=ad1`, `?a=ad2` 는 어디서 왔는지 나누는 짧은 구분값입니다.
- 한국어나 일본어 제목을 고치면 `art/fonts.sh` 로 글꼴을 다시 만듭니다. 빠진 글자가 있으면 테스트가 실패합니다.
- 글꼴은 모두 SIL OFL 1.1 입니다: Newsreader, Gowun Batang, Shippori Mincho(`static/assets/OFL-*.txt`).
