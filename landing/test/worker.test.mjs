// node --test landing/test/   (D1 자리에는 node:sqlite 를 끼운다)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, test } from 'node:test';
import * as entry from '../worker/index.mjs';
import { AFTER_MAIL_DAYS, BACKUP_DAYS, KEEP_DAYS, deleteAfter } from '../src/keep.mjs';
import { DAILY_CAP, PAGES, adOf, emailOf, netOf, purge } from '../worker/signup.mjs';

const sql = ['0001_init', '0002_requests'].map((n) => readFileSync(new URL(`../migrations/${n}.sql`, import.meta.url), 'utf8')).join('\n');
const source = readFileSync(new URL('../worker/signup.mjs', import.meta.url), 'utf8');
const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0.0.0 [FBAN/FBIOS]';
const far = `${new Date(Date.now() + 30 * 86400e3).toISOString().slice(0, 19)}Z`;
const worker = entry.default;
let db, env;

const d1 = (s) => ({ prepare: (q) => ({ bind: (...a) => { const st = s.prepare(q); return {
  run: async () => ({ meta: { changes: Number(st.run(...a).changes) } }), first: async () => st.get(...a) ?? null }; },
  run: async () => ({ meta: { changes: Number(s.prepare(q).run().changes) } }) }) });
const post = (path, body, { headers = {}, cf, method = 'POST' } = {}) => {
  const r = new Request(`https://try.example.com/api/${path}`, { method, headers: { 'content-type': 'application/json', origin: 'https://try.example.com', 'user-agent': PHONE, 'cf-connecting-ip': '192.0.2.1', ...headers }, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined });
  if (cf) Object.defineProperty(r, 'cf', { value: cf });
  return worker.fetch(r, env);
};
const get = async (path, { headers = {}, cf, method = 'GET' } = {}) => {
  const r = new Request(`https://try.example.com/${path}`, { method, headers: { 'user-agent': PHONE, 'cf-connecting-ip': '192.0.2.1', ...headers } }), after = [];
  if (cf) Object.defineProperty(r, 'cf', { value: cf });
  const out = await worker.fetch(r, env, { waitUntil: (p) => after.push(p) }); await Promise.all(after); return out;
};
const query = (q) => db.prepare(q).all().map((r) => ({ ...r }));
const rows = (t) => query(`SELECT * FROM ${t}`);
const results = () => readFileSync(new URL('../results.sql', import.meta.url), 'utf8').split(';').slice(0, 5).map(query);
const joined = { page: 'monoline', email: 'a@example.com', ad: 'ad1', agree: true };

beforeEach(() => { db = new DatabaseSync(':memory:'); db.exec(sql); env = { DB: d1(db), TEST_END: far, ASSETS: { fetch: async (r) => new Response(`file ${new URL(r.url).pathname}`) } }; });

test('신청하면 정한 다섯 가지만 저장한다', async () => {
  assert.equal((await post('join', { ...joined, email: ' A@Example.com ', extra: 'x' })).status, 200);
  const [r] = rows('signups');
  assert.deepEqual(Object.keys(r).sort(), ['ad', 'answer', 'created_at', 'email', 'page']);
  assert.equal(r.email, 'a@example.com'); assert.equal(r.ad, 'ad1'); assert.match(r.created_at, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  assert.ok(!JSON.stringify([...rows('signups'), ...rows('visits')]).includes('192.0.2.1'));
});
test('같은 이메일은 한 번만 남고, 답은 처음과 똑같다', async () => {
  const one = await post('join', joined); const two = await post('join', { ...joined, email: 'A@EXAMPLE.COM', ad: 'ad2' });
  assert.equal(await one.text(), await two.text()); assert.equal(rows('signups').length, 1); assert.equal(rows('signups')[0].ad, 'ad1');
  await post('join', { ...joined, page: 'habit-lock' }); assert.equal(rows('signups').length, 2);
});
test('잘못된 이메일은 받지 않는다', async () => {
  for (const e of ['', 'a', 'a@b', 'a b@example.com', 'a@example', '@example.com', 'a@@example.com', 'a@-x.com', '.a@example.com', 'a..b@example.com', 'a@example.com\nbcc:x@example.com', `${'a'.repeat(65)}@example.com`, 1, null, {}]) {
    assert.equal(emailOf(e), null, String(e)); assert.equal((await post('join', { ...joined, email: e })).status, 400);
  }
  assert.equal(emailOf('first.last+tag@mail.example.com'), 'first.last+tag@mail.example.com'); assert.equal(rows('signups').length, 0);
});
test('여섯 칸이 따로 저장되고 결과 SQL 이 칸별, 아이디어별로 나온다', async () => {
  assert.deepEqual(PAGES, ['monoline', 'habit-lock', 'ko/monoline', 'ko/habit-lock', 'ja/monoline', 'ja/habit-lock']);
  for (const [i, page] of PAGES.entries()) {
    for (let n = 0; n < 20; n++) await get(`${page}?a=ad1`);
    for (let n = 0; n < 10; n++) await post('visit', { page, ad: 'ad1' });
    for (let n = 0; n <= i; n++) assert.equal((await post('join', { ...joined, page, email: `u${n}@example.com` })).status, 200);
    await post('answer', { page, email: 'u0@example.com', answer: page });
  }
  const [cells, ideas, ads, answers] = results();
  assert.deepEqual(cells.map((r) => [r.idea, r.market, r.visits, r.joins, r.answers, r.percent]), [['monoline', 'en', 10, 1, 1, 10], ['monoline', 'ko', 10, 3, 1, 30], ['monoline', 'ja', 10, 5, 1, 50], ['habit-lock', 'en', 10, 2, 1, 20], ['habit-lock', 'ko', 10, 4, 1, 40], ['habit-lock', 'ja', 10, 6, 1, 60]]);
  assert.deepEqual(ideas.map((r) => [r.idea, r.visits, r.joins, r.answers, r.percent]), [['monoline', 30, 9, 3, 30], ['habit-lock', 30, 12, 3, 40]]);
  for (const r of cells) assert.deepEqual([r.requests, r.bots, r.shown], [20, 0, 50]);
  for (const r of ideas) assert.deepEqual([r.requests, r.shown], [60, 50]);
  assert.equal(ads.length, 6); assert.deepEqual([ads[0].requests, ads[0].visits], [20, 10]); assert.deepEqual(answers.map((r) => r.answer).sort(), [...PAGES].sort()); assert.ok(!('email' in answers[0]));
  assert.throws(() => db.prepare("INSERT INTO signups VALUES ('fr/monoline','a@example.com','ad1','x',NULL)").run());
});
test('동의하지 않으면 저장하지 않는다', async () => {
  for (const agree of [undefined, false, 'true', 1]) { const r = await post('join', { ...joined, agree }); assert.equal(r.status, 400); assert.deepEqual(await r.json(), { error: 'agree' }); }
  assert.equal(rows('signups').length, 0);
});
test('답은 한 번, 200자까지, 신청한 이메일에만', async () => {
  await post('join', joined);
  assert.equal((await post('answer', { ...joined, answer: 'x'.repeat(201) })).status, 400);
  assert.equal((await post('answer', { ...joined, answer: '   ' })).status, 400);
  assert.equal((await post('answer', { ...joined, answer: '🌙'.repeat(200) })).status, 200);
  await post('answer', { ...joined, answer: 'overwrite' });
  await post('answer', { ...joined, email: 'nobody@example.com', answer: 'x' });
  assert.equal(rows('signups').length, 1); assert.equal([...rows('signups')[0].answer].length, 200);
});
test('숨은 칸을 채우거나 봇이면 저장하지 않는다', async () => {
  assert.equal((await post('join', { ...joined, blank: 'x' })).status, 200);
  assert.equal((await post('join', joined, { headers: { 'user-agent': 'python-requests/2' } })).status, 403, '사람일 수도 있으니 성공한 척하지 않는다');
  assert.equal(rows('signups').length, 0);
});
test('횟수 제한과 하루 상한', async () => {
  env.JOIN_LIMIT = { limit: async ({ key }) => ({ success: !key.startsWith('join') }) };
  assert.equal((await post('join', joined)).status, 429); delete env.JOIN_LIMIT;
  const ins = db.prepare('INSERT INTO signups VALUES (?,?,?,?,NULL)');
  for (let i = 0; i < DAILY_CAP; i++) ins.run('monoline', `u${i}@example.com`, 'ad1', new Date().toISOString());
  assert.equal((await post('join', joined)).status, 429);
  assert.equal((await post('join', { ...joined, email: 'u1@example.com' })).status, 429, '상한에 닿으면 이미 있는 이메일도 똑같이 답한다');
  for (const page of PAGES.slice(1)) assert.equal((await post('join', { ...joined, page })).status, 200, page);
  // 횟수도 칸마다 따로 센다: 한 칸이 막혀도 다른 칸은 된다
  const seen = {}; env.JOIN_LIMIT = env.VISIT_LIMIT = { limit: async ({ key }) => ({ success: (seen[key] = (seen[key] || 0) + 1) <= 2 }) };
  for (const page of PAGES) { const codes = []; for (let i = 0; i < 3; i++) { codes.push((await post('join', { ...joined, page, email: 'u1@example.com' })).status); await post('visit', { page }); } if (page !== 'monoline') assert.deepEqual(codes, [200, 200, 429], page); }
  assert.deepEqual(rows('visits').map((r) => r.count), PAGES.map(() => 2));
});
test('다른 사이트, 다른 형식, 없는 주소는 막는다', async () => {
  assert.equal((await post('join', joined, { headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await post('join', joined, { headers: { 'content-type': 'text/plain' } })).status, 400);
  assert.equal((await post('join', '{')).status, 400);
  assert.equal((await post('join', { ...joined, page: 'other' })).status, 400);
  assert.equal((await post('join', { ...joined, pad: 'x'.repeat(3000) })).status, 400);
  assert.equal((await post('join', null, { method: 'GET' })).status, 405);
  assert.equal((await post('list', joined)).status, 404);
});
test('방문은 하루 합계로만 센다', async () => {
  for (const ad of ['ad1', 'ad1', 'ad2', '', 'zzz']) assert.equal((await post('visit', { page: 'monoline', ad })).status, 204);
  assert.deepEqual(Object.fromEntries(rows('visits').map((r) => [r.ad, r.count])), { ad1: 2, ad2: 1, none: 1, other: 1 });
  assert.equal(adOf('ad1; DROP'), 'other');
});
test('봇과 미리보기 방문은 세지 않고, 앱 안 브라우저는 센다', async () => {
  for (const ua of ['facebookexternalhit/1.1', 'meta-externalagent/1.1', 'Googlebot/2.1', 'Mozilla/5.0 HeadlessChrome/143', 'curl/8', '']) await post('visit', { page: 'monoline' }, { headers: { 'user-agent': ua } });
  await post('visit', { page: 'monoline' }, { headers: { 'sec-purpose': 'prefetch;prerender' } });
  await post('visit', { page: 'monoline' }, { cf: { asn: 32934 } });
  assert.equal(rows('visits').length, 0);
  await post('visit', { page: 'monoline' }); assert.equal(rows('visits')[0].count, 1);
});
test('쪽을 달라는 첫 요청을 광고별 하루 합계로 세고, 자동 요청은 따로 센다', async () => {
  assert.equal(await (await get('ko/monoline?a=ad1&fbclid=secret')).text(), 'file /ko/monoline');
  await get('ko/monoline?a=ad1'); await get('ko/monoline'); await get('ko/monoline?a=ad1', { cf: { asn: 32934 } }); await get('ko/monoline?a=ad1', { headers: { 'user-agent': 'facebookexternalhit/1.1' } });
  await get('ko/monoline?a=ad1', { method: 'HEAD' });
  assert.deepEqual(rows('requests').map((r) => [r.page, r.ad, r.count, r.bots]), [['ko/monoline', 'ad1', 2, 2], ['ko/monoline', 'none', 1, 0]]);
  assert.deepEqual(Object.keys(rows('requests')[0]).sort(), ['ad', 'bots', 'count', 'day', 'page']); assert.ok(!/secret|192\.0/.test(JSON.stringify(rows('requests'))));
});
test('첫 요청을 세지 못하거나 시험이 끝나도 쪽은 그대로 뜨고, 세는 일을 기다리지 않는다', async () => {
  env.TEST_END = '2020-01-01T14:59:59Z'; assert.equal((await get('monoline')).status, 200); assert.equal(rows('requests').length, 0);
  env.TEST_END = far; env.VISIT_LIMIT = { limit: async () => ({ success: false }) }; assert.equal((await get('monoline')).status, 200); assert.equal(rows('requests').length, 0); delete env.VISIT_LIMIT;
  env.DB = { prepare() { throw new Error('down'); } }; assert.equal((await get('monoline')).status, 200);
  env.DB = { prepare: () => ({ bind: () => ({ run: () => new Promise(() => {}) }) }) };
  assert.equal((await worker.fetch(new Request('https://try.example.com/monoline', { headers: { 'user-agent': PHONE } }), env, { waitUntil() {} })).status, 200);
});
test('끝나는 날이 없으면 받지 않고, 지나면 닫는다', async () => {
  env.TEST_END = ''; assert.equal((await post('join', joined)).status, 503);
  for (const typo of ['2027-02-28', '2027-02-28T23:59:59+09:00', 'soon']) { env.TEST_END = typo; assert.equal((await post('join', joined)).status, 503, typo); }
  env.TEST_END = '2020-01-01T14:59:59Z'; assert.equal((await post('join', joined)).status, 410);
  await post('visit', { page: 'monoline' }); assert.equal(rows('visits').length, 0);
});
for (const keep of new Set([KEEP_DAYS, 90, 365])) test(`보관 ${keep}일: 백업까지 기간 안에 사라지게 지우고 합계는 둔다`, async () => {
  await post('join', joined); await post('join', { ...joined, page: 'habit-lock' }); await post('visit', { page: 'monoline' });
  const end = Date.parse(far), day = 86400e3, last = deleteAfter(keep);
  assert.ok(last + 1 + BACKUP_DAYS < keep, '지우는 날 + 하루 한 번의 틈 + 되돌리기 30일이 기간을 넘지 않는다');
  assert.deepEqual(await purge(env, end + (last - 1) * day, keep), []); assert.equal(rows('signups').length, 2);
  assert.equal((await purge(env, end + (last + 1) * day, keep)).length, PAGES.length); assert.equal(rows('signups').length, 0); assert.equal(rows('visits').length, 1);
});
test('출시를 알린 쪽은 바로 닫고 한 달 뒤에 지우며, 다른 쪽은 그대로 둔다', async () => {
  for (const page of ['monoline', 'habit-lock', 'ko/monoline']) await post('join', { ...joined, page });
  const ago = (n) => new Date(Date.now() - n * 86400e3).toISOString().slice(0, 10);
  env.NOTIFIED = `monoline:${ago(AFTER_MAIL_DAYS)}`; await entry.default.scheduled({}, env); assert.equal(rows('signups').length, 3, '한 달이 되기 전');
  env.NOTIFIED = `ko/monoline:${ago(3)}, monoline:${ago(AFTER_MAIL_DAYS + 2)}`; await entry.default.scheduled({}, env);
  assert.deepEqual(rows('signups').map((r) => r.page).sort(), ['habit-lock', 'ko/monoline']);
  assert.equal((await post('join', { ...joined, page: 'ko/monoline', email: 'c@example.com' })).status, 410);
  assert.equal((await post('join', joined)).status, 410); assert.equal((await post('join', { ...joined, page: 'habit-lock', email: 'b@example.com' })).status, 200);
  env.NOTIFIED = 'typo:2020-01-01,habit-lock,ko/monoline:'; env.TEST_END = ''; await assert.rejects(purge(env), /NOTIFIED/); assert.equal(rows('signups').length, 3);
});
test('끝나는 날이 비어 있어도 보관 기간 안에 지운다', async () => {
  await post('join', joined); env.TEST_END = ''; const day = 86400e3, last = deleteAfter(KEEP_DAYS);
  await purge(env, Date.now() + (last - 1) * day); assert.equal(rows('signups').length, 1);
  await purge(env, Date.now() + (last + 1) * day); assert.equal(rows('signups').length, 0);
});
test('출시를 알린 날이 틀리면 신청은 닫고, 다른 쪽을 지운 뒤 오류로 알린다', async () => {
  await post('join', joined); await post('join', { ...joined, page: 'habit-lock' });
  env.NOTIFIED = 'monoline:2020-1-1, habit-lock : 2020-01-01';
  assert.equal((await post('join', joined)).status, 410); await assert.rejects(purge(env), /NOTIFIED/);
  assert.deepEqual(rows('signups').map((r) => r.page), ['monoline']);
  await post('visit', { page: 'monoline' }); assert.equal(rows('visits').length, 0, '닫힌 쪽의 방문은 세지 않는다');
});
test('CUBOT 휴대폰은 봇이 아니고, IPv6 는 앞 네 마디로 센다', async () => {
  assert.equal((await post('join', joined, { headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 11; CUBOT NOTE 20) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36' } })).status, 200);
  assert.equal(rows('signups').length, 1);
  assert.equal(netOf('2001:db8:1:2:3:4:5:6'), '2001:db8:1:2'); assert.equal(netOf('2001:db8::6'), '2001:db8:0:0'); assert.equal(netOf('192.0.2.1'), '192.0.2.1');
});
test('방문이 세지지 않은 신청도 광고별 결과에 나온다', async () => {
  await post('join', { ...joined, page: 'ja/monoline', ad: 'ad2' });
  const [, ideas, ads] = results();
  assert.equal(ideas[0].joins, 1); assert.deepEqual(ads, [{ page: 'ja/monoline', ad: 'ad2', requests: 0, bots: 0, visits: 0, joins: 1, shown: null, percent: null }]);
});
test('시간대별 신청 수가 한국 시각으로 나온다', () => {
  const ins = db.prepare('INSERT INTO signups VALUES (?,?,?,?,NULL)');
  for (const [i, at] of ['2027-01-01T14:59:59Z', '2027-01-01T15:00:00Z', '2027-01-01T15:30:00Z'].entries()) ins.run('ko/monoline', `u${i}@example.com`, 'ad1', at);
  assert.deepEqual(results()[4], [{ page: 'ko/monoline', hour_kst: '2027-01-02 00:00', joins: 2, answers: 0 }, { page: 'ko/monoline', hour_kst: '2027-01-01 23:00', joins: 1, answers: 0 }]);
});
test('오류가 나도 이메일이 답이나 기록에 남지 않는다', async (t) => {
  const seen = []; for (const k of ['log', 'error', 'warn', 'info']) t.mock.method(console, k, (...a) => seen.push(a));
  env.DB = { prepare() { throw new Error('a@example.com'); } };
  const r = await post('join', joined); assert.equal(r.status, 500); assert.ok(!(await r.text()).includes('@')); assert.equal(seen.length, 0);
  assert.ok(!/console\.\w/.test(source));
});
test('진입 파일은 default 만 내보낸다(다른 값이 있으면 Workers 에서 뜨지 않는다)', () => { assert.deepEqual(Object.keys(entry), ['default']); });
