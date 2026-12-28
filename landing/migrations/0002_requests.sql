-- 요청: 화면이 뜨기 전에 서버가 받은 첫 요청의 하루 합계. visits 와 견주어 어디서 빠지는지 본다.
-- count 는 사람으로 보이는 요청, bots 는 자동으로 보여 방문에서도 빠지는 요청이다. 누구인지는 저장하지 않는다.
CREATE TABLE requests (
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  ad TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  bots INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, page, ad)
) WITHOUT ROWID;
