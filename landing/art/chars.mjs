// 글꼴에 담을 글자 목록을 art/*.txt 로 쓴다
import { writeFileSync } from 'node:fs';
import { headChars } from '../src/privacy.mjs';
const put = (n, s) => writeFileSync(new URL(`${n}.txt`, import.meta.url), s);
for (const l of ['ko', 'ja']) put(`head-${l}`, headChars(l));
