// 여섯 쪽이 같은 조건인지, 하지 않기로 한 것이 없는지 본다. 먼저 node landing/build.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { CELLS, LANGS, under } from '../src/cells.mjs';
import { COMMON, PAGES, SCENE, STUDIO } from '../src/content.mjs';
import { KEEP_DAYS, keepText } from '../src/keep.mjs';
import { POLICY_DATE, TEXT, headChars } from '../src/privacy.mjs';

const pub = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
const html = Object.fromEntries(CELLS.map((c) => [c.page, pub(`${c.page}.html`)]));
const words = (s) => s.replace(/<span class="w">([^<]*)<\/span>/g, '$1');
const tags = (s) => [...words(s).replaceAll('<wbr>', '').replaceAll('<br>', '').matchAll(/<([a-z0-9]+)((?:\s[^>]*)?)>/g)].map((x) => `${x[1]}.${/class="([^"]*)"/.exec(x[2])?.[1] ?? ''}`).filter((x) => !/^(html|body)\./.test(x));
const plain = (s) => words(s).replace(/<wbr>|<br>/g, '').replaceAll('\u00a0', ' ').replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ');
// 영어는 낱말, 한국어와 일본어는 글자로 잰다
const size = [(s) => s.split(/\s+/).length, (s) => s.length, (s) => s.length];
const near = (a, b, by, what) => LANGS.forEach((lang, i) => { const [x, y] = [size[i](a[i]), size[i](b[i])], ok = i ? Math.max(by * 3, 7) : by; assert.ok(Math.abs(x - y) <= ok, `${what} ${lang}: ${x} / ${y}`); });
const every = (f) => { const walk = (v, k) => { if (Array.isArray(v) && typeof v[0] === 'string') f(v, k); else if (v && typeof v === 'object') for (const [q, x] of Object.entries(v)) walk(x, `${k}.${q}`); }; Object.entries({ STUDIO, COMMON, SCENE, PAGES }).forEach(([k, v]) => walk(v, k)); };
const sentences = (s) => (s.replace(/\bInc\./g, '').match(/[。？！]|[.?!](?=\s|$|[^.\d\s])/g) || []).length;

test('여섯 쪽의 구성이 같다', () => { const first = tags(html.monoline); for (const [k, s] of Object.entries(html)) assert.deepEqual(tags(s), first, k); });
test('같은 언어에서 두 아이디어의 문구 길이가 비슷하다', () => {
  const [a, b] = Object.values(PAGES);
  /* 큰 제목은 글자 수 대신 줄 수가 같은지 화면에서 잰다 */ near(a.sub, b.sub, 4, '보조'); near(a.close, b.close, 3, '마무리');
  a.points.forEach((p, i) => { near(p[0], b.points[i][0], 2, '설명 제목'); near(p[1], b.points[i][1], 3, '설명'); });
  assert.deepEqual(a.faq[0], b.faq[0]); assert.deepEqual(a.faq[2], b.faq[2]);
});
test('모든 문구가 세 언어로 있고 문장 수가 같다', () => {
  every((v, k) => {
    if (typeof v[1] !== 'string') return;
    assert.equal(v.length, 4, k); assert.match(v[3], /[가-힣]/, k);
    if (!/STUDIO|COMMON\.by/.test(k)) { assert.match(v[1], /[가-힣]/, k); assert.match(v[2], /[ぁ-んァ-ヶ一-龠]/, k); }
    assert.ok(!/[가-힣]/.test(v[2]), k); assert.ok(!/[ぁ-んァ-ヶ一-龠]/.test(v[1]), k);
    // 일본어 쪽의 "지금은 일본어를 지원하지 않습니다" 한 문장만 더 있다. 제목은 언어마다 문장부호가 다르다.
    if (/title|points\.\d\.0|close/.test(k)) return;
    const n = v.slice(0, 3).map(sentences), more = k === 'PAGES.habit-lock.faq.1.1' ? 1 : 0;
    assert.equal(n[1], n[0], `${k} 한국어`); assert.equal(n[2], n[0] + more, `${k} 일본어`);
  });
});
test('실제로 없는 것을 약속하지 않고, 쓰지 않기로 한 말이 없다', () => {
  const banned = [/addict|hurry|limited|last chance|only \d|free\b|download|install|!/i, /중독|무료|마감|서두르|다운로드|설치|한정|!/, /中毒|依存|無料|締め切|締切|限定|今だけ|ダウンロード|インストール|！|!/];
  for (const c of CELLS) {
    const s = html[c.page], i = LANGS.indexOf(c.lang);
    assert.ok(!/instagram|tiktok|youtube|facebook|twitter|snapchat|인스타|유튜브|インスタ|ユーチューブ/i.test(s));
    assert.ok(!banned[i].test(plain(s)), c.page);
    assert.ok(!/apps\.apple\.com|https?:\/\//.test(s), '밖으로 나가는 주소'); assert.match(s, /name="robots" content="noindex/); assert.ok(!/ style="/.test(s));
    assert.equal(plain(s).split(COMMON.sample[i]).length - 1, 1, '예시 화면이라고 눈에 보이게 적는다');
    assert.match(plain(s), [/We haven’t built it yet/, /아직 만들기 전입니다/, /まだ開発前です/][i]);
  }
  assert.match(plain(html['habit-lock']), /a feature we plan to add to MonoGrid/); assert.match(plain(html['ko/habit-lock']), /모노그리드에 더할 예정인 기능/);
  assert.match(plain(html['ja/habit-lock']), /加える予定の機能です。モノグリッドは、今のところ日本語に対応していません。/); assert.match(pub('_headers'), /X-Robots-Tag: noindex/);
  assert.match(pub('_headers'), /^\/\*\n(  .*\n)*  Cache-Control: .*no-transform/, 'HTML 에 스크립트를 끼워 넣지 못하게 한다');
});
test('쪽마다 언어가 맞고, 다른 언어로 보내거나 자동으로 옮기지 않는다', () => {
  for (const c of CELLS) {
    const s = html[c.page]; assert.match(s, new RegExp(`<html lang="${c.lang}">`)); assert.ok(s.includes(`data-page="${c.page}"`));
    const links = new Set([...s.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1])); assert.deepEqual([...links].sort(), ['#main', `/${under(c.lang)}privacy`], c.page);
    assert.ok(!/hreflang|http-equiv/.test(s));
  }
  for (const f of ['../src/client/page.js', '../worker/signup.mjs']) assert.ok(!/navigator\.language|accept-language|cf\.country|Response\.redirect|location\.(href|assign|replace)/i.test(readFileSync(new URL(f, import.meta.url), 'utf8')), f);
});
test('동의 칸은 여섯 쪽 모두 비어 있는 채로 두 자리에 있고, 광고성 정보임을 밝힌다', () => {
  for (const c of CELLS) { const boxes = html[c.page].match(/<input name="agree"[^>]*>/g); assert.equal(boxes.length, 2); for (const b of boxes) { assert.ok(!/checked/.test(b)); assert.match(b, /required/); } }
  assert.match(COMMON.agree[0], /promotional/); assert.match(COMMON.agree[1], /광고성 정보/); assert.match(COMMON.agree[2], /広告・宣伝/);
});
test('보관 기간이 세 언어의 동의 문구, 첫 답, 처리방침에서 같다', () => {
  const other = keepText(KEEP_DAYS === 365 ? 90 : 365), keep = keepText(KEEP_DAYS);
  LANGS.forEach((lang, i) => {
    for (const c of CELLS.filter((x) => x.lang === lang)) assert.equal(plain(html[c.page]).split(keep[i]).length - 1, 3, `${c.page}: 동의 둘, 답 하나`);
    assert.equal(plain(pub(`${under(lang)}privacy.html`)).split(keep[i]).length - 1, 2, lang);
    for (const f of [...CELLS.filter((x) => x.lang === lang).map((x) => x.page), `${under(lang)}privacy`]) assert.ok(!plain(pub(`${f}.html`)).includes(other[i]), f);
  });
});
test('처리방침 세 언어의 항목, 목록, 문장 수가 같다', () => {
  const shape = (lang) => TEXT[lang][3].map(([, b]) => `${(b.match(/<li>/g) || []).length}/${(b.match(/<p>/g) || []).length}/${sentences(plain(b).replace(/[\w.]+@[\w.]+/g, ''))}`);
  assert.deepEqual(shape('ko'), shape('en')); assert.deepEqual(shape('ja'), shape('en'));
});
test('제목 글꼴에 쓰는 글자가 모두 담겨 있다', () => {
  for (const lang of ['ko', 'ja']) { const had = new Set(readFileSync(new URL(`../art/head-${lang}.txt`, import.meta.url), 'utf8')); assert.deepEqual([...headChars(lang)].filter((c) => !had.has(c)), [], `${lang}: art/fonts.sh 를 다시 돌린다`); }
});
test('홈페이지에서 이 쪽들로 잇지 않고, 처리방침이 따로 있다고만 적는다', () => {
  const site = new URL('../../site/public/', import.meta.url);
  for (const f of readdirSync(site, { recursive: true }).filter((n) => /\.(html|xml|txt|js)$|_redirects$/.test(n))) {
    const s = readFileSync(new URL(f, site), 'utf8'); assert.ok(!/monoline|habit-lock|(href|src)="[^"]*try\.monolabs/i.test(s), f);
    assert.equal(s.split('try.monolabs').length - 1, f === 'privacy-policy.html' ? 1 : 0, f);
  }
});
test('배포 설정: 끝나는 순간이 바른 형식이고, 기록을 남기지 않는다', () => {
  const s = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'), end = /"TEST_END": "([^"]*)"/.exec(s)[1];
  assert.match(end, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/); assert.ok(!Number.isNaN(Date.parse(end)));
  for (const x of /"NOTIFIED": "([^"]*)"/.exec(s)[1].split(',').filter((v) => v.trim())) { const [page, day] = x.split(':').map((v) => v.trim()); assert.ok(CELLS.some((c) => c.page === page), x); assert.match(day, /^\d{4}-\d\d-\d\d$/, x); }
  for (const c of CELLS) assert.ok(/"run_worker_first": \[([^\]]*)\]/.exec(s)[1].includes(`"/${c.page}"`), `${c.page}: 첫 요청을 센다`);
  assert.match(s, /"observability": \{ "enabled": false/); assert.match(s, /"workers_dev": false/); assert.match(s, /"preview_urls": false/);
});
test('처리방침에 초안 표시가 없고 시행일이 있다', () => {
  LANGS.forEach((lang, i) => { const s = plain(pub(`${under(lang)}privacy.html`)); assert.ok(!/draft|초안|下書き/i.test(s)); assert.ok(s.includes(POLICY_DATE[i]), lang); });
});
