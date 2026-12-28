-- 결과 보기. 하나씩 돌린다: npx wrangler d1 execute DB --remote --command "<아래 한 문장>"

-- 1. 여섯 칸: 아이디어 × 언어
WITH cells(page, idea, market) AS (VALUES
  ('monoline', 'monoline', 'en'), ('ko/monoline', 'monoline', 'ko'), ('ja/monoline', 'monoline', 'ja'),
  ('habit-lock', 'habit-lock', 'en'), ('ko/habit-lock', 'habit-lock', 'ko'), ('ja/habit-lock', 'habit-lock', 'ja'))
SELECT idea, market,
  (SELECT COALESCE(SUM(count), 0) FROM visits v WHERE v.page = c.page) AS visits,
  (SELECT COUNT(*) FROM signups s WHERE s.page = c.page) AS joins,
  (SELECT COUNT(answer) FROM signups s WHERE s.page = c.page) AS answers,
  ROUND(100.0 * (SELECT COUNT(*) FROM signups s WHERE s.page = c.page) / (SELECT SUM(count) FROM visits v WHERE v.page = c.page), 1) AS percent
FROM cells c;

-- 2. 아이디어별 합계(세 언어를 더함). 언어마다 방문 수가 다르면 비율이 치우치므로 1번을 먼저 본다.
WITH v AS (SELECT CASE WHEN page LIKE '%monoline' THEN 'monoline' ELSE 'habit-lock' END AS idea, SUM(count) AS visits FROM visits GROUP BY 1),
  s AS (SELECT CASE WHEN page LIKE '%monoline' THEN 'monoline' ELSE 'habit-lock' END AS idea, COUNT(*) AS joins, COUNT(answer) AS answers FROM signups GROUP BY 1)
SELECT v.idea, v.visits, COALESCE(s.joins, 0) AS joins, COALESCE(s.answers, 0) AS answers, ROUND(100.0 * COALESCE(s.joins, 0) / v.visits, 1) AS percent
FROM v LEFT JOIN s USING (idea) ORDER BY v.idea DESC;

-- 3. 칸과 광고별
SELECT v.page, v.ad, v.visits, COALESCE(s.joins, 0) AS joins, ROUND(100.0 * COALESCE(s.joins, 0) / v.visits, 1) AS percent
FROM (SELECT page, ad, SUM(count) AS visits FROM visits GROUP BY page, ad) v
LEFT JOIN (SELECT page, ad, COUNT(*) AS joins FROM signups GROUP BY page, ad) s USING (page, ad) ORDER BY v.page, v.ad;

-- 4. 답 읽기(이메일 없이)
SELECT page, answer FROM signups WHERE answer IS NOT NULL ORDER BY page, created_at;
