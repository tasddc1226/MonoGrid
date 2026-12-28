-- 결과 보기. 하나씩 돌린다: npx wrangler d1 execute DB --remote --command "<아래 한 문장>"
-- requests: 화면이 뜨기 전에 서버가 받은 요청(새로 고침 포함), bots: 그중 자동으로 보여 뺀 것, visits: 화면이 실제로 보인 수, joins: 신청.
-- 브라우저가 쪽을 미리 불러온 요청은 bots 에 들어간다. 그 뒤 사람이 열면 visits 만 늘 수 있어 shown 이 100 을 넘기도 한다.
-- shown = visits / requests. 새로 고침이 요청에만 들어가 100보다 조금 낮은 것이 보통이다. percent = joins / visits.

-- 1. 여섯 칸: 아이디어 × 언어
WITH cells(page, idea, market) AS (VALUES
  ('monoline', 'monoline', 'en'), ('ko/monoline', 'monoline', 'ko'), ('ja/monoline', 'monoline', 'ja'),
  ('habit-lock', 'habit-lock', 'en'), ('ko/habit-lock', 'habit-lock', 'ko'), ('ja/habit-lock', 'habit-lock', 'ja')),
  a AS (SELECT page, count AS requests, bots, 0 AS visits, 0 AS joins, 0 AS answers FROM requests UNION ALL SELECT page, 0, 0, count, 0, 0 FROM visits UNION ALL SELECT page, 0, 0, 0, 1, answer IS NOT NULL FROM signups)
SELECT idea, market, COALESCE(SUM(requests), 0) AS requests, COALESCE(SUM(bots), 0) AS bots, COALESCE(SUM(visits), 0) AS visits, COALESCE(SUM(joins), 0) AS joins, COALESCE(SUM(answers), 0) AS answers,
  ROUND(100.0 * SUM(visits) / NULLIF(SUM(requests), 0), 1) AS shown, ROUND(100.0 * SUM(joins) / NULLIF(SUM(visits), 0), 1) AS percent
FROM cells LEFT JOIN a USING (page) GROUP BY page ORDER BY idea DESC, instr('en ko ja', market);

-- 2. 아이디어별 합계(세 언어를 더함). 언어마다 방문 수가 다르면 비율이 치우치므로 1번을 먼저 본다.
WITH a AS (SELECT page, count AS requests, bots, 0 AS visits, 0 AS joins, 0 AS answers FROM requests UNION ALL SELECT page, 0, 0, count, 0, 0 FROM visits UNION ALL SELECT page, 0, 0, 0, 1, answer IS NOT NULL FROM signups)
SELECT CASE WHEN page LIKE '%monoline' THEN 'monoline' ELSE 'habit-lock' END AS idea, SUM(requests) AS requests, SUM(bots) AS bots, SUM(visits) AS visits, SUM(joins) AS joins, SUM(answers) AS answers,
  ROUND(100.0 * SUM(visits) / NULLIF(SUM(requests), 0), 1) AS shown, ROUND(100.0 * SUM(joins) / NULLIF(SUM(visits), 0), 1) AS percent
FROM a GROUP BY 1 ORDER BY 1 DESC;

-- 3. 칸과 광고별. 한 표에만 있는 줄도 빠지지 않게 세 표를 이어 붙여 더한다.
WITH a AS (SELECT page, ad, count AS requests, bots, 0 AS visits, 0 AS joins FROM requests UNION ALL SELECT page, ad, 0, 0, count, 0 FROM visits UNION ALL SELECT page, ad, 0, 0, 0, 1 FROM signups)
SELECT page, ad, SUM(requests) AS requests, SUM(bots) AS bots, SUM(visits) AS visits, SUM(joins) AS joins,
  ROUND(100.0 * SUM(visits) / NULLIF(SUM(requests), 0), 1) AS shown, ROUND(100.0 * SUM(joins) / NULLIF(SUM(visits), 0), 1) AS percent
FROM a GROUP BY page, ad ORDER BY page, ad;

-- 4. 답 읽기(이메일 없이)
SELECT page, answer FROM signups WHERE answer IS NOT NULL ORDER BY page, created_at;

-- 5. 칸별, 시간대별 신청 수(한국 시각). 한 칸에 갑자기 몰린 때를 본다. 저장된 신청 시각만 쓴다.
SELECT page, strftime('%Y-%m-%d %H:00', created_at, '+9 hours') AS hour_kst, COUNT(*) AS joins, COUNT(answer) AS answers
FROM signups GROUP BY page, hour_kst ORDER BY hour_kst DESC, joins DESC;
