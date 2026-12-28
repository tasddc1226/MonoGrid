// 시험의 여섯 칸: 아이디어 2 × 언어(시장) 3. 저장할 때의 구분값이 곧 주소다. 영어는 앞에 아무것도 붙지 않는다.
export const IDEAS = ['monoline', 'habit-lock'];
export const LANGS = ['en', 'ko', 'ja'];
export const under = (lang) => (lang === 'en' ? '' : `${lang}/`);
export const CELLS = LANGS.flatMap((lang) => IDEAS.map((idea) => ({ lang, idea, page: under(lang) + idea })));
/** 질문의 답 길이. 문구(content.mjs 의 hint)에도 적혀 있다. */
export const ANSWER_MAX = 200;
