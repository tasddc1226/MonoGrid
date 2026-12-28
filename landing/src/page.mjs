import { ANSWER_MAX, CELLS, LANGS, under } from './cells.mjs';
import { COMMON, PAGES, SCENE, STUDIO } from './content.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** 여러 언어 문구에서 한 언어를 꺼낸다. 줄바꿈 표시는 지운다. */
export const say = (words, lang) => words[LANGS.indexOf(lang)].replace(/\n/g, lang === 'ja' ? '' : ' ');
// 일본어는 띄어쓰기가 없어 낱말 가운데서 줄이 바뀐다. 조사 뒤처럼 말이 끊기는 곳에만 바꿀 자리(<wbr>)를 둔다.
const GLUE = /受け取|受け付|お知らせ|立ち寄|もう一度|取り扱|混み合|動き出|書いてお送|繰り返|習慣ロック|取り消|訪れた場所|IPアドレス|ブラウザ名/g;
const joinUp = (s) => s.replace(GLUE, (m) => [...m].join('\u2060'));
const phrases = (s) => joinUp(s).replace(/(?<=[ぁ-ん、。）」・])(?<!お|ご|この|その|受け)(?!か?月)(?=[一-龠ァ-ヶA-Za-z0-9「（])|(?<=[、。])(?=[ぁ-ん])|(?<=を)(?=[おご])/g, '<wbr>'); // 사파리는 keep-all에서 、。 뒤도 끊지 않아 직접 넣는다
// 한국어는 "세 개"가 두 줄로 나뉘지 않게 붙인다.
export const soft = (s, lang) => (lang === 'ko' ? s.replace(/([한두세네]) (?=[개번잔])/g, '$1\u00a0') : lang === 'en' ? s : phrases(s).replaceAll('\u2060', ''));
/** 설명, 답, 동의, 처리방침처럼 긴 글. 일본어는 폭을 채워 흐르게 하고 가타카나 낱말, 숫자와 단위, 문장 끝만 묶는다(.w). */
export const long = (s, lang) => (lang !== 'ja' ? soft(s, lang) : s.replace(/[ァ-ヶー]{2,8}|\d+(?:か月|日|歳|通|分|つ|文字)|[ぁ-ん]{1,3}。/g, '<span class="w">$&</span>'));
const FONT = { en: 'newsreader', ko: 'head-ko', ja: 'head-ja' };

export const shell = ({ lang, theme, title, desc, body, scripts = '' }) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="format-detection" content="telephone=no">
<meta name="theme-color" content="${theme === 'night' ? '#12151d' : '#f4f2ee'}">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/${FONT[lang]}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
${scripts}</head>
<body class="${theme}">
${body}
</body>
</html>
`;

// 신청 칸. 두 쪽, 위아래 두 자리에서 같은 것을 쓴다.
const join = (id, t, body, C, lang) => `<div class="join" data-join>
  <button class="btn" type="button" data-open aria-expanded="false" aria-controls="${id}-form">${t(C.cta)}</button>
  <p class="small" data-note>${t(C.note)}</p>
  <form id="${id}-form" data-form novalidate hidden>
    <label for="${id}-email">${t(C.emailLabel)}</label>
    <input id="${id}-email" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254" placeholder="name@example.com" required aria-describedby="${id}-err">
    <div class="web" aria-hidden="true"><label for="${id}-web">${t(C.trap)}</label><input id="${id}-web" name="blank" type="text" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true" data-bwignore></div>
    <label class="agree"><input name="agree" type="checkbox" required aria-describedby="${id}-consent"><span>${t(C.agree)}</span></label>
    <p class="small" id="${id}-consent">${body(C.consent)} <a href="/${under(lang)}privacy" target="_blank" rel="noopener">${t(C.privacy)}</a></p>
    <p class="err" id="${id}-err" role="alert"></p>
    <button class="btn" type="submit">${t(C.cta)}</button>
  </form>
  <form data-answer novalidate hidden>
    <p class="ask" tabindex="-1" data-joined>${t(C.joined)}</p>
    <label for="${id}-q">${t(C.question)}</label>
    <textarea id="${id}-q" name="answer" rows="3" data-max="${ANSWER_MAX}" aria-describedby="${id}-hint ${id}-qerr"></textarea>
    <p class="count"><span id="${id}-hint">${t(C.hint)}</span><span data-count>0/${ANSWER_MAX}</span></p>
    <p class="err" id="${id}-qerr" role="alert"></p>
    <div class="row"><button class="btn" type="submit">${t(C.send)}</button><button class="quiet" type="button" data-skip>${t(C.skip)}</button></div>
  </form>
  <p class="ask" tabindex="-1" data-done hidden>${t(C.done)}</p>
  <noscript><p class="small">${t(C.noscript)}</p></noscript>
</div>`;

function landing({ lang, idea, page }) {
  const p = PAGES[idea], C = COMMON, plain = (words) => say(words, lang), a = (words) => esc(plain(words));
  const body = (words) => long(esc(words[LANGS.indexOf(lang)]), lang);
  const t = (words) => soft(words[LANGS.indexOf(lang)].split('\n').map(esc).join('<br>'), lang);
  const text = { pause: C.pause, play: C.play, again: C.again, email: C.errEmail, agree: C.errAgree, slow: C.errSlow, ended: C.errEnded, closed: C.errEnded, other: C.errOther };
  const all = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, plain(v)]));
  return shell({
  lang, theme: p.theme, title: `${plain(p.name)} | ${plain(STUDIO)}`, desc: plain(p.sub),
  scripts: `<script type="module" src="/assets/page.js"></script>\n<link rel="modulepreload" href="/assets/${p.scene}.js">\n`,
  body: `<a class="skip" href="#main">${t(C.jump)}</a>
<header class="wrap top"><span>${t(p.name)}</span><span>${t(C.by)}</span></header>
<main id="main" class="wrap" data-page="${page}" data-scene="${p.scene}" data-text="${esc(JSON.stringify({ ...all(text), scene: all(SCENE) }))}">
<section class="hero">
<h1>${t(p.title)}</h1>
<p class="sub">${t(p.sub)}</p>
<div class="scene"><canvas role="img" aria-label="${a(p.sceneAlt)}"></canvas><button type="button" data-motion hidden>${t(C.pause)}</button><p>${t(C.sample)}</p></div>
${join('top', t, body, C, lang)}
</section>
<ul class="points">
${p.points.map(([h, d]) => `<li><strong>${t(h)}</strong><p>${body(d)}</p></li>`).join('\n')}
</ul>
<section class="faq">
<h2>${t(C.faqTitle)}</h2>
${p.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${t(q)}</summary><p>${body(a)}</p></details>`).join('\n')}
</section>
<section class="close">
<h2>${t(p.close)}</h2>
${join('end', t, body, C, lang)}
</section>
</main>
<footer class="wrap"><span>${t(C.footer)}</span><a href="/${under(lang)}privacy">${t(C.privacy)}</a></footer>`,
  });
}

export const landings = Object.fromEntries(CELLS.map((c) => [`${c.page}.html`, landing(c)]));
