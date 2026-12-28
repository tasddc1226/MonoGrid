export const SITE = 'https://monolabs.kr';
// 밖으로 보이는 브랜드 이름. 사업자 상호(모노랩스)와 도메인은 따로다.
export const BRAND = '모노랩스 스튜디오';
export const BRAND_EN = 'Monolabs Studio';
export const VISION = '매일의 작은 번거로움을 덜어 주는, 조용하고 아름다운 도구를 만듭니다.';
const MAIL = 'hello@monolabs.kr';
export const THREADS = 'https://www.threads.com/@monolabs.kr';
export const INSTAGRAM = 'https://www.instagram.com/monolabs.kr/';
export const OFFSIDE_PRIVACY = 'https://offside-lab.com/legal/privacy/';

// <head> 맨 앞에서 도는 유일한 인라인 스크립트. 해시는 빌드가 _headers 에 적는다.
export const BOOT = "document.documentElement.classList.add('js')";

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const month = (d) => { const [y, m] = d.split('-'); return `${y}년 ${Number(m)}월`; };
const dots = (list) => list.filter(Boolean).join(' · ');
export const brief = (p) => dots([(p.platforms || []).join(', '), p.price]);
export const facts = (p) => dots([p.kind, brief(p), p.releaseDate && `${month(p.releaseDate)}부터`]);

export const link = (url, label, cls = '') =>
  `<a${cls ? ` class="${cls}"` : ''} href="${esc(url)}"${/^https?:/.test(url) ? ' rel="noopener"' : ''}>${esc(label)}</a>`;

// Cloudflare 가 메일 주소를 스크립트로 바꾸지 않도록 email_off 로 감싼다
export const mailTo = (addr) => `<!--email_off--><a href="mailto:${addr}">${addr}</a><!--/email_off-->`;
export const mail = `<p class="mail">${mailTo(MAIL)}</p>`;

// 그림의 가로세로 비율을 클래스로 적는다. 크기는 빌드가 만드는 .w숫자 규칙이 정한다.
export const ratio = (i) => Math.round((i.width / i.height) * 100);
export const shots = (images = []) => images.length
  ? `<div class="shots">${images.slice(0, 2).map((i) => `<figure class="w${ratio(i)}"><img src="/assets/img/${esc(i.src)}" width="${i.width}" height="${i.height}" alt="${esc(i.alt)}" decoding="async" loading="lazy"><figcaption>${esc(i.caption)}</figcaption></figure>`).join('')}</div>` : '';

const logo = `<svg class="logo" viewBox="0 0 54 54" aria-hidden="true">${[0, 1, 2].flatMap((y) => [0, 1, 2].map((x) =>
  `<rect x="${x * 19}" y="${y * 19}" width="16" height="16" rx="3.6"${x === 1 && y === 1 ? ' class="on"' : ''}/>`)).join('')}</svg>`;

const SUB_NAV = [['/#products', '도구'], ['/support.html', '지원'], ['/privacy-policy.html', '개인정보']];

const footer = `<footer class="foot"><div>${link('/', BRAND)}${link('/support.html', '지원')}${link('/privacy-policy.html', '개인정보 처리방침')}${link(THREADS, 'Threads')}${link(INSTAGRAM, 'Instagram')}</div><p>© 2026 ${BRAND}</p></footer>`;

/** 모든 페이지의 틀. path 가 없으면(404) 검색에 올리지 않는다. */
export const page = ({ path, title, desc, body, nav = SUB_NAV, script, ld, home = false }) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>${BOOT}</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="naver-site-verification" content="f9aeeaef40a545a9addc154f83967abd333a9000" />
${path ? `<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="모노는 하나라는 뜻입니다. ${BRAND}">
<meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'}
<meta name="color-scheme" content="light dark">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f3f4f5">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0f1114">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/assets/img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="{{font}}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
${script ? `<script type="module" src="/assets/${script}"></script>\n` : ''}${ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...ld }).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body${home ? '' : ' class="sub"'}>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="top">
  <a class="brand" href="/"${home ? ' aria-current="page"' : ''}>${logo}<span>${BRAND}</span></a>
  <nav aria-label="주요 메뉴">${nav.map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</header>
<main id="main" tabindex="-1">
${body}
</main>
${home ? '' : footer}
</body>
</html>
`;
