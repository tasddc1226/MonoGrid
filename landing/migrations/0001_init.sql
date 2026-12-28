-- 신청: 이메일, 쪽(언어가 앞에 붙는다), 광고 구분값, 시각, 답. 이 다섯 가지 말고는 저장하지 않는다.
CREATE TABLE signups (
  page TEXT NOT NULL CHECK (page IN ('monoline', 'habit-lock', 'ko/monoline', 'ko/habit-lock', 'ja/monoline', 'ja/habit-lock')),
  email TEXT NOT NULL,
  ad TEXT NOT NULL,
  created_at TEXT NOT NULL,
  answer TEXT,
  PRIMARY KEY (page, email)
) WITHOUT ROWID;

-- 방문: 하루 합계만. 한 줄이 한 사람이 되는 일이 없다.
CREATE TABLE visits (
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  ad TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, page, ad)
) WITHOUT ROWID;
