// 신청과 하루 합계(요청, 방문). 이메일이 기록에 남지 않도록 이 파일에서는 console 을 쓰지 않는다.
import { ANSWER_MAX, CELLS } from '../src/cells.mjs';
import { AFTER_MAIL_DAYS, KEEP_DAYS, deleteAfter } from '../src/keep.mjs';

export const PAGES = CELLS.map((c) => c.page);
const ADS = ['ad1', 'ad2'];
export const DAILY_CAP = 300;
const BODY_MAX = 2048;
const DAY = 86_400_000;

// 앱 안 브라우저(FBAN, Instagram 등)는 진짜 방문이므로 거르지 않는다. CUBOT 은 봇이 아니라 휴대폰 이름이다.
const BOT = /(?<!cu)bot(?:\b|_)|crawl|spider|slurp|preview|facebookexternalhit|facebookcatalog|meta-external|headless|lighthouse|pagespeed|curl\/|wget|python|okhttp|go-http|node|axios|java\/|phantom|scrapy|monitor|uptime/i;
const META_ASN = 32934;

const reply = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' },
});

export const adOf = (v) => (v == null || v === '' ? 'none' : ADS.includes(v) ? v : 'other');

export function emailOf(v) {
  if (typeof v !== 'string') return null;
  const s = v.trim().toLowerCase();
  if (s.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(s)) return null;
  const local = s.slice(0, s.indexOf('@'));
  return local.startsWith('.') || local.endsWith('.') || local.includes('..') ? null : s;
}

// 출시 메일을 보낸 쪽과 보낸 날("ko/monoline:2027-05-01, …"). 적히면 신청을 닫고, 한 달 뒤 그 쪽의 신청을 지운다.
// 날짜가 틀려도 닫기는 한다. 지울 날을 모르는 것은 purge 가 오류로 알린다.
const notified = (env) => new Map((env.NOTIFIED || '').split(',').filter((s) => s.trim()).map((s) => {
  const [page, day = ''] = s.split(':').map((x) => x.trim());
  return [page, /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(`${day}T00:00:00Z`) : NaN];
}));
// 끝나는 순간(UTC). 형식이 틀리면 NaN 이고, 그러면 신청을 받지 않는다.
const endOf = (env) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(env.TEST_END || '') ? Date.parse(env.TEST_END) : NaN);
/** 지금 신청을 받는 쪽인지. 받지 않으면 이유를 돌려준다. 방문도 받는 동안에만 센다. */
const shut = (env, page) => {
  const end = endOf(env);
  return Number.isNaN(end) ? 'closed' : Date.now() > end || notified(env).has(page) ? 'ended' : null;
};

const isBot = (req) => {
  const ua = req.headers.get('user-agent') || '';
  const purpose = `${req.headers.get('sec-purpose') || ''} ${req.headers.get('purpose') || ''}`;
  return !ua || BOT.test(ua) || /prefetch|prerender|preview/i.test(purpose) || req.cf?.asn === META_ASN;
};

async function bodyOf(req) {
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return null;
  if (Number(req.headers.get('content-length')) > BODY_MAX) return null;
  const text = await req.text();
  if (text.length > BODY_MAX) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; }
}

// IPv6 는 앞의 네 마디(/64)를 한 곳으로 본다.
export const netOf = (ip) => {
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('::').map((s) => (s ? s.split(':') : []));
  return (tail ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail] : head).slice(0, 4).join(':');
};
// IP 는 1분짜리 횟수 제한의 열쇠로만 넘기고 저장하지 않는다. 한 칸이 붐벼도 다른 칸의 수가 줄지 않게 쪽마다 따로 센다.
const allowed = async (limiter, req, what, page) => !limiter || (await limiter.limit({ key: `${what}:${page}:${netOf(req.headers.get('cf-connecting-ip') || 'local')}` })).success;

const today = () => new Date().toISOString().slice(0, 10);

/** 여섯 쪽의 HTML. 파일을 그대로 돌려주고, 세는 일은 응답을 늦추지 않도록 뒤에서 한다. 세지 못해도 쪽은 뜬다. */
async function open(req, env, ctx, page, ad) {
  if (req.method === 'GET') ctx.waitUntil(count(req, env, page, ad).catch(() => {}));
  return env.ASSETS.fetch(req);
}
async function count(req, env, page, ad) {
  if (shut(env, page) || !(await allowed(env.VISIT_LIMIT, req, 'open', page))) return;
  const bot = Number(isBot(req));
  await env.DB.prepare('INSERT INTO requests (day, page, ad, count, bots) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (day, page, ad) DO UPDATE SET count = count + ?4, bots = bots + ?5')
    .bind(today(), page, adOf(ad), 1 - bot, bot).run();
}

async function visit(req, env, b) {
  if (isBot(req) || shut(env, b.page) || !(await allowed(env.VISIT_LIMIT, req, 'visit', b.page))) return;
  await env.DB.prepare('INSERT INTO visits (day, page, ad, count) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, page, ad) DO UPDATE SET count = count + 1')
    .bind(today(), b.page, adOf(b.ad)).run();
}

async function join(req, env, b) {
  const why = shut(env, b.page);
  if (why) return reply(why === 'closed' ? 503 : 410, { error: why });
  // 형식이 틀린 이메일은 저장하지 않으므로 횟수에 넣지 않는다
  const email = emailOf(b.email);
  if (!email) return reply(400, { error: 'email' });
  // 동의 없이는 저장하지 않는다. 그래서 저장된 줄과 시각이 곧 동의한 기록이다.
  if (b.agree !== true) return reply(400, { error: 'agree' });
  if (!(await allowed(env.JOIN_LIMIT, req, 'join', b.page))) return reply(429, { error: 'slow' });
  // 숨은 칸을 채운 자동 신청에는 성공한 척 답하고 저장하지 않는다.
  if (b.blank) return reply(200, { ok: true });
  // 봇처럼 보이는 요청은 사람일 수도 있으니 되지 않았다고 알린다.
  if (isBot(req)) return reply(403, { error: 'other' });
  const now = new Date().toISOString();
  // 상한 확인과 저장을 한 문장으로 해서 동시에 와도 넘치지 않는다. 이미 있는 이메일은 그대로 둔다.
  const r = await env.DB.prepare(`INSERT INTO signups (page, email, ad, created_at)
    SELECT ?1, ?2, ?3, ?4 WHERE (SELECT count(*) FROM signups WHERE page = ?1 AND created_at >= ?5) < ?6
    ON CONFLICT (page, email) DO NOTHING`).bind(b.page, email, adOf(b.ad), `${now.slice(0, 19)}Z`, now.slice(0, 10), DAILY_CAP).run();
  // 이미 신청했는지는 알려 주지 않는다. 상한에 닿은 날에는 이미 있는 이메일에도 똑같이 답한다.
  if (!r.meta.changes) {
    const { n } = await env.DB.prepare('SELECT count(*) AS n FROM signups WHERE page = ?1 AND created_at >= ?2').bind(b.page, now.slice(0, 10)).first();
    if (n >= DAILY_CAP) return reply(429, { error: 'slow' });
  }
  return reply(200, { ok: true });
}

async function answer(req, env, b) {
  if (!(await allowed(env.JOIN_LIMIT, req, 'answer', b.page))) return reply(429, { error: 'slow' });
  const email = emailOf(b.email);
  const text = typeof b.answer === 'string' ? b.answer.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim() : '';
  if (!email || !text || [...text].length > ANSWER_MAX) return reply(400, { error: 'answer' });
  // 첫 답만 남는다. 남의 이메일로 답을 덮어쓸 수 없다.
  await env.DB.prepare('UPDATE signups SET answer = ?3 WHERE page = ?1 AND email = ?2 AND answer IS NULL').bind(b.page, email, text).run();
  return reply(200, { ok: true });
}

/** 하루 한 번. 출시를 알린 쪽은 한 달 뒤, 나머지는 보관 기간이 다 되면 지운다. 지운 쪽을 돌려준다. */
export async function purge(env, now = Date.now(), keep = KEEP_DAYS) {
  const end = endOf(env), sent = [...notified(env)], wait = deleteAfter(keep) * DAY;
  // 끝나는 날을 모르면 신청한 날부터 센다. 신청은 끝나기 전에만 받으므로 약속보다 늦어지지 않는다.
  if (Number.isNaN(end)) await env.DB.prepare('DELETE FROM signups WHERE created_at < ?1').bind(new Date(now - wait).toISOString()).run();
  const gone = now > end + wait ? PAGES : sent.filter(([p, day]) => PAGES.includes(p) && now > day + (AFTER_MAIL_DAYS + 1) * DAY).map(([p]) => p);
  for (const page of gone) await env.DB.prepare('DELETE FROM signups WHERE page = ?1').bind(page).run();
  // 지울 것을 지운 뒤에 알린다. 예약 실행 목록에 실패로 남는다.
  if (sent.some(([p, day]) => !PAGES.includes(p) || Number.isNaN(day))) throw new Error('NOTIFIED 는 "쪽:YYYY-MM-DD" 로 적는다');
  return gone;
}

export async function handle(req, env, ctx) {
  const { pathname, origin, searchParams } = new URL(req.url);
  if (PAGES.includes(pathname.slice(1))) return open(req, env, ctx, pathname.slice(1), searchParams.get('a'));
  const run = { '/api/visit': visit, '/api/join': join, '/api/answer': answer }[pathname];
  if (!run) return reply(404, { error: 'not-found' });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  if (req.headers.get('origin') !== origin) return reply(403, { error: 'origin' });
  try {
    const b = await bodyOf(req);
    if (!b || !PAGES.includes(b.page)) return reply(400, { error: 'request' });
    return (await run(req, env, b)) || new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  } catch {
    return reply(500, { error: 'server' });
  }
}
