// node site/build.mjs : products.json + src → public (배포할 폴더)
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOT, SITE, ratio } from './src/common.mjs';
import home, { TRY } from './src/home.mjs';
import pages from './src/pages.mjs';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const put = (p, s) => { mkdirSync(dirname(at(`public/${p}`)), { recursive: true }); writeFileSync(at(`public/${p}`), s); };
const data = JSON.parse(readFileSync(at('products.json'), 'utf8'));

for (const p of data.products) {
  for (const k of ['slug', 'name', 'tagline']) if (!p[k]) throw new Error(`products.json: ${p.slug || p.name || '이름 없는 항목'} 에 ${k} 가 없습니다`);
  if (!p.primaryUrl && !p.detailUrl) throw new Error(`products.json: ${p.slug} 에 primaryUrl 이 없습니다`);
  if (p.cell?.try && !Object.hasOwn(TRY, p.cell.try)) throw new Error(`products.json: ${p.slug} 의 cell.try "${p.cell.try}" 는 없는 장면입니다 (${Object.keys(TRY).join(', ')})`);
}

const html = { 'index.html': home(data), ...pages(data) };
for (const p of data.products) {
  if (p.detailUrl && !html[p.detailUrl]) throw new Error(`products.json: ${p.slug} 의 detailUrl "${p.detailUrl}" 쪽이 없습니다`);
  for (const [name, label] of [['privacy-policy.html', '처리방침'], ['support.html', '지원']]) {
    const main = html[name].slice(html[name].indexOf('<main'));
    if (![p.name, p.nameKo].some((n) => n && main.includes(n))) throw new Error(`${label} 쪽(${name})에 ${p.name} 이야기가 없습니다. src/pages.mjs 에 적어 주세요`);
  }
}

rmSync(at('public'), { recursive: true, force: true });
cpSync(at('static'), at('public'), { recursive: true });

// 글꼴: 내용이 바뀌면 이름도 바뀌게 해서 오래 캐시한다
let faces = readFileSync(at('fonts/fonts.css'), 'utf8');
let core = '';
for (const f of readdirSync(at('fonts')).filter((n) => n.endsWith('.woff2'))) {
  const bytes = readFileSync(at(`fonts/${f}`));
  const name = f.replace('.woff2', `.${createHash('sha256').update(bytes).digest('hex').slice(0, 10)}.woff2`);
  put(`assets/fonts/${name}`, bytes);
  faces = faces.replace(f, `/assets/fonts/${name}`);
  if (f.includes('core')) core = `/assets/fonts/${name}`;
}
const ratios = [...new Set(data.products.flatMap((p) => p.images || []).map(ratio))].map((r) => `.w${r}{flex:${r} 1 0}`).join('');
put('assets/style.css', `${faces}${readFileSync(at('src/style.css'), 'utf8')}${ratios}\n`);

for (const [name, s] of Object.entries(html)) put(name, s.replace('{{font}}', core));

// 검색
const listed = Object.keys(html).filter((n) => n !== '404.html').map((n) => `${SITE}/${n === 'index.html' ? '' : n}`);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// Cloudflare
const hash = createHash('sha256').update(BOOT).digest('base64');
const csp = ["default-src 'none'", `script-src 'self' 'sha256-${hash}'`, "style-src 'self'", "img-src 'self' data:", "font-src 'self'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].join('; ');
put('_headers', `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=(), usb=()

/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable

https://:name.:account.workers.dev/*
  X-Robots-Tag: noindex
`);
// html_handling 이 none 이면 첫 주소(/)를 직접 이어 줘야 한다
put('_redirects', '/ /index.html 200\n');
console.log(`public/ 완성: ${Object.keys(html).length}쪽, 서비스 ${data.products.length}개`);
