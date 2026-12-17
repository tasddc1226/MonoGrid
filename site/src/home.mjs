import { esc, facts, link, shots, page, mail, SITE, VISION, THREADS, INSTAGRAM } from './common.mjs';

const VALUES = [
  ['하나만 잘합니다', 'MonoGrid는 습관을 세 개까지만 받습니다.'],
  ['바로 씁니다', '웹 도구에는 가입도 설치도 없습니다. 열면 바로 쓰는 칸이 나옵니다.'],
  ['다시 열고 싶게 만듭니다', '매일 보는 화면이니 조용하고 아름다워야 합니다.'],
  ['데이터는 쓰는 사람의 것입니다', '습관 기록은 내 기기와 내 iCloud에만 남습니다. 웹 도구에 적은 글과 숫자는 브라우저 밖으로 나가지 않습니다.'],
  ['듣고, 오래 돌봅니다', '내놓은 뒤에도 반응을 듣고 고칩니다.'],
];

// products.json 의 cell.try 값마다 하나씩. 없는 서비스는 체험 없이 소개만 나온다.
const TRY = {
  grass: `<div class="try" data-try="grass">
    <div class="checks" role="group" aria-label="오늘의 습관">
      <button type="button" aria-pressed="false" data-h="0"><span>책 읽기</span><i></i></button>
      <button type="button" aria-pressed="false" data-h="1"><span>산책</span><i></i></button>
      <button type="button" aria-pressed="false" data-h="2"><span>물 마시기</span><i></i></button>
    </div>
    <p class="note" role="status">오늘 칸이 비어 있습니다. 하나 눌러 보세요.</p></div>`,
  text: `<div class="try" data-try="text">
    <label for="t">여기에 적어 보세요</label>
    <textarea id="t" rows="3" spellcheck="false" autocomplete="off">오늘도 한 줄이면 충분합니다. 짧게 적은 하루가 오래 남습니다.</textarea>
    <p class="note"><strong data-o="n">35</strong>자 <span>공백 빼고 <b data-o="m">27</b>자</span> <span><b data-o="b">85</b>바이트</span></p></div>`,
  percent: `<div class="try" data-try="percent">
    <div class="pair"><div><label for="price">정가 (원)</label><input id="price" type="text" inputmode="numeric" value="89,000" autocomplete="off"></div>
    <div><label for="rate">할인율 (%)</label><input id="rate" type="number" inputmode="numeric" min="0" max="100" value="23" autocomplete="off"></div></div>
    <input id="slide" type="range" min="0" max="100" value="23" aria-label="할인율 조절" autocomplete="off">
    <p class="note"><strong data-o="p">68,530</strong>원 <span><b data-o="d">20,470</b>원 덜 냅니다</span></p></div>`,
  season: `<div class="try" data-try="season">
    <div class="picks" role="group" aria-label="이번 시즌의 선택"><button type="button" data-c="0"><i></i>훈련</button><button type="button" data-c="1"><i></i>이적</button><button type="button" data-c="2"><i></i>도전</button></div>
    <p class="note" role="status">스물두 살까지 뛰었습니다. 다음 시즌은 무엇을 고를까요.</p>
    <button type="button" class="plain" data-reset hidden>처음부터 다시</button></div>`,
};

const scene = (p) => {
  const c = p.cell || {};
  const main = p.primaryUrl || p.detailUrl;
  return `<section class="scene" id="${esc(p.slug)}" data-scene="${esc(TRY[c.try] ? c.try : 'one')}">
  <div class="panel">
    <h2>${esc(c.line || p.name)}</h2>
    <p class="who">${c.line ? `<strong>${esc(p.name)}</strong>` : ''}${esc(p.tagline)}</p>
    ${TRY[c.try] || ''}
  </div>
  <div class="panel real">
    ${shots(p.images)}
    ${p.description ? `<p>${esc(p.description)}</p>` : ''}
    <p class="facts">${esc(facts(p))}</p>
    <p class="go">${link(main, p.primaryLabel || '보러 가기', 'btn')}${p.detailUrl && p.detailUrl !== main ? link(p.detailUrl, `${p.name} 자세히`) : ''}</p>
  </div>
</section>`;
};

const years = (history) => Object.entries(Object.groupBy(history, (h) => h.date.slice(0, 4))).map(([y, list]) => {
  const on = new Set(list.map((h) => Number(h.date.slice(5, 7))));
  return `<div class="year"><h3>${y}년</h3>
    <ol class="months" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<li${on.has(i + 1) ? ' class="on"' : ''}>${i + 1}</li>`).join('')}</ol>
    <dl>${list.map((h) => `<div><dt><time datetime="${h.date}">${Number(h.date.slice(5, 7))}월</time></dt><dd><strong>${esc(h.title)}</strong>${esc(h.text)}</dd></div>`).join('')}</dl></div>`;
}).join('');

export default ({ products, history }) => page({
  home: true, path: '/', title: '모노랩스 | 매일의 작은 번거로움을 덜어 주는 도구', desc: VISION, script: 'home.js',
  nav: [['#products', '도구'], ['#values', '지키는 것'], ['#record', '기록'], ['#contact', '연락']],
  ld: { '@type': 'Organization', name: '모노랩스', alternateName: 'Monolabs', url: `${SITE}/`, logo: `${SITE}/apple-touch-icon.png`, description: VISION, sameAs: [THREADS, INSTAGRAM] },
  body: `<div class="cells">
  <div class="track" aria-hidden="true"><div class="stage"><canvas></canvas></div></div>
  <section class="hero" data-scene="hero">
    <div><h1>모노는 <span>하나라는 뜻입니다.</span></h1>
    <p>매일의 작은 번거로움을 덜어 주는, <span>조용하고 아름다운 도구를 한 칸씩 만듭니다.</span></p></div>
  </section>
  <span id="products" class="anchor"></span>
  ${products.map(scene).join('\n  ')}
</div>

<section class="wide" id="values">
  <h2>칸마다 지키는 것</h2>
  <ul class="values">${VALUES.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>
</section>

<section class="wide" id="record">
  <h2>지금까지 채운 칸</h2>
  ${years(history)}
</section>

<section class="night" id="contact">
  <div class="inner">
    <div class="windows" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
    <div>
      <h2>다음 것을 만들고 있어요.</h2>
      <p>아직 이름이 없는 한 칸입니다. 준비가 되면 이 자리에 조용히 더하겠습니다.</p>
      <p>쓰다가 불편한 점이나 매일 되풀이하는 작은 번거로움이 있다면 들려주세요.</p>
      ${mail}
      <p class="links">${link(THREADS, 'Threads')}${link(INSTAGRAM, 'Instagram')}${link('/support.html', '지원')}${link('/privacy-policy.html', '개인정보 처리방침')}</p>
      <p class="copy">© 2026 모노랩스</p>
    </div>
  </div>
</section>`,
});
