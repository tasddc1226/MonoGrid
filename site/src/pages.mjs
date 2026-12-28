import { brief, link, mail, mailTo, page, shots, SITE, BRAND, OFFSIDE_PRIVACY } from './common.mjs';

// 처리방침을 고치면 이 날짜도 함께 고친다
const POLICY_DATE = '2026년 12월 28일';
const POLICY_BEFORE = '2026년 12월 18일';

const row = (title, html) => `<section class="row"><h2>${title}</h2><div>${html}</div></section>`;
const steps = (items) => `<ol class="steps">${items.map(([lead, text]) => `<li><strong>${lead}</strong> ${text}</li>`).join('')}</ol>`;
const ul = (items) => `<ul class="dots">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const app = (type, name, path, description, extra) => ({ '@type': type, name, url: `${SITE}${path}`, description, inLanguage: 'ko', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, publisher: { '@type': 'Organization', name: BRAND, url: `${SITE}/` }, ...extra });

// 처리방침의 항목 번호는 적힌 순서대로 매긴다. 서비스를 끼워 넣어도 뒤 번호를 고칠 필요가 없다
let partNo = 0;
const part = (title, html) => row(`${++partNo}. ${title}`, html);
const privacy = page({
  path: '/privacy-policy.html', title: `개인정보 처리방침 | ${BRAND}`, desc: '모노랩스 스튜디오 웹사이트와 MonoGrid, MonoText, MonoCalc, MonoGoal, MonoSheet의 개인정보 처리방침입니다.',
  body: `<header class="lead"><h1>개인정보 처리방침</h1><p>시행일: ${POLICY_DATE}<br>이전 시행일: ${POLICY_BEFORE}</p></header>
${part('개요', '<p>모노랩스 스튜디오는 한 사람이 유용하고 심플한 웹/앱을 만드는 곳입니다. 개인정보를 필요한 만큼만 다루고, 제품별로 수집 범위를 최소화하는 것을 원칙으로 합니다.</p><p>시험 페이지(try.monolabs.kr)는 그 페이지의 처리방침에서 따로 안내합니다.</p>')}
${part('수집하는 정보', `<p>모노랩스 스튜디오 웹사이트는 회원가입을 제공하지 않으며, 방문자 개인을 직접 식별하기 위한 정보를 요구하지 않습니다.</p>
<p>개별 앱 또는 웹 도구는 기능 제공을 위해 다음과 같은 정보를 기기 또는 사용자의 개인 클라우드에 저장할 수 있습니다.</p>
${ul(['사용자가 직접 입력한 콘텐츠와 설정', '앱 기능 제공을 위한 로컬 사용 기록', '문의 시 사용자가 직접 제공하는 이메일 주소와 문의 내용'])}`)}
${part('MonoGrid 데이터 처리', '<p>MonoGrid는 습관 이름, 아이콘, 완료 기록, 설정 정보를 사용자의 기기와 개인 iCloud 계정에 저장합니다. 모노랩스 스튜디오 서버로 습관 데이터를 전송하거나 저장하지 않습니다.</p>')}
${part('MonoText 데이터 처리', '<p>MonoText에 입력한 텍스트는 글자수와 바이트 계산을 위해 현재 브라우저 안에서만 처리됩니다. 입력 내용은 모노랩스 스튜디오 서버로 전송되거나 저장되지 않습니다.</p>')}
${part('MonoCalc 데이터 처리', '<p>MonoCalc에 입력한 숫자는 퍼센트, 증감률, 할인가, 부가세 계산을 위해 현재 브라우저 안에서만 처리됩니다. 입력한 숫자와 계산 결과는 모노랩스 스튜디오 서버로 전송되거나 저장되지 않습니다.</p>')}
${part('MonoGoal 데이터 처리', '<p>MonoGoal(만다라트 만들기)에 적은 목표와 연도는 다시 열었을 때 이어 쓸 수 있도록 현재 브라우저의 저장 공간(localStorage)에만 저장됩니다. 이미지 저장과 인쇄도 브라우저 안에서 만들어지며, 적은 내용은 모노랩스 스튜디오 서버로 전송되거나 저장되지 않습니다. 표를 비우거나 브라우저의 사이트 데이터를 지우면 함께 지워집니다.</p>')}
${part('MonoSheet 데이터 처리', '<p>MonoSheet(습관 기록표 만들기)에 적은 습관 이름은 다시 열었을 때 이어 쓸 수 있도록 현재 브라우저의 저장 공간(localStorage)에만 저장됩니다. 표 이미지와 인쇄용 종이도 브라우저 안에서 만들어지며, 적은 내용은 모노랩스 스튜디오 서버로 전송되거나 저장되지 않습니다.</p>')}
${part('오프사이드', `<p>오프사이드(offside-lab.com)는 별도로 운영하는 서비스이며, 개인정보 처리는 이 문서가 아니라 오프사이드의 개인정보처리방침을 따릅니다.</p><p>${link(OFFSIDE_PRIVACY, '오프사이드 개인정보처리방침')}</p>`)}
${part('웹사이트 접속 정보', `<p>모노랩스 스튜디오 홈페이지와 웹 도구는 Cloudflare를 통해 제공됩니다. 페이지를 전송하고 보호하는 과정에서 IP 주소, 브라우저 종류, 접속 시각 같은 접속 정보가 Cloudflare에서 처리될 수 있습니다. 모노랩스 스튜디오는 이 정보로 이용자를 추적하거나 분석하지 않습니다.</p><p>${link('https://www.cloudflare.com/ko-kr/privacypolicy/', 'Cloudflare 개인정보 처리방침')}</p>`)}
${part('제3자 제공', '<p>모노랩스 스튜디오는 사용자의 개인정보를 판매하지 않으며, 법령상 요구되는 경우를 제외하고 개인정보를 제3자에게 제공하지 않습니다.</p>')}
${part('데이터 삭제', '<p>앱을 삭제하면 기기에 저장된 데이터가 삭제됩니다. 웹 도구가 브라우저에 저장한 내용은 도구 안의 비우기 단추나 브라우저의 사이트 데이터 삭제로 지울 수 있습니다. iCloud에 동기화된 데이터는 사용자의 Apple ID iCloud 저장 공간 관리 화면에서 삭제할 수 있습니다.</p>')}
${part('아동 개인정보', '<p>모노랩스 스튜디오는 13세 미만 아동의 개인정보를 의도적으로 수집하지 않습니다.</p>')}
${part('변경 사항', '<p>본 개인정보 처리방침은 제품 추가, 법령 변경, 운영 방식 변경에 따라 업데이트될 수 있습니다. 중요한 변경 사항은 본 페이지를 통해 안내합니다.</p>')}
${part('문의', `<p>개인정보 처리에 관한 문의는 아래 이메일로 보내주세요.</p>${mail}`)}`,
});

const pick = (products, slug) => {
  const p = products.find((x) => x.slug === slug);
  if (!p) throw new Error(`products.json: ${slug} 를 쓰는 쪽이 있는데 항목이 없습니다`);
  return p;
};
const detail = (products, slug, label) => link(`/${pick(products, slug).detailUrl}`, label);

const support = ({ products }) => page({
  path: '/support.html', title: `지원 | ${BRAND}`, desc: 'MonoGrid, MonoText, MonoCalc, MonoGoal, MonoSheet, 오프사이드를 쓰다가 막혔을 때 확인할 것과 문의하는 방법입니다.',
  body: `<header class="lead"><h1>지원</h1><p>모노랩스 스튜디오 제품을 쓰다가 문제가 생겼거나, 새로운 제품 아이디어를 제안하고 싶다면 아래 안내를 확인해 주세요.</p></header>
${row('MonoGrid', `${ul(['iCloud 동기화는 동일한 Apple ID와 iCloud 활성화 상태를 확인해 주세요.', '위젯은 iOS 정책에 따라 업데이트 주기가 제한될 수 있습니다.', '과거 날짜 기록은 앱 안의 그리드에서 수정할 수 있습니다.'])}<p>${detail(products, 'monogrid', 'MonoGrid 자세히')}</p>`)}
${row('MonoText', `${ul(['입력한 텍스트는 서버로 전송되지 않습니다.', '복사가 되지 않으면 브라우저의 클립보드 권한을 확인해 주세요.', '바이트 계산은 UTF-8 기준입니다.'])}<p>${detail(products, 'monotext', 'MonoText 바로 쓰기')}</p>`)}
${row('MonoCalc', `${ul(['입력한 숫자는 서버로 전송되지 않습니다.', '결과 숫자를 누르면 복사됩니다. 복사가 되지 않으면 브라우저의 클립보드 권한을 확인해 주세요.', '부가세는 10%, 원 단위 반올림 기준입니다.'])}<p>${detail(products, 'monocalc', 'MonoCalc 바로 쓰기')}</p>`)}
${row('MonoGoal', `${ul(['적은 내용은 서버로 전송되지 않고 이 브라우저에만 저장됩니다. 다른 기기나 다른 브라우저에서는 보이지 않습니다.', '사생활 보호 모드에서는 저장되지 않을 수 있습니다. 닫기 전에 이미지로 남겨 주세요.', '인쇄가 두 장으로 나오면 인쇄 창에서 용지를 A4, 배율을 100%로 맞춰 주세요.', '아이폰에서는 이미지 저장을 누른 뒤 공유 창에서 이미지 저장을 고르면 사진 앱에 들어갑니다.'])}<p>${detail(products, 'monogoal', '만다라트 만들기 바로 쓰기')}</p>`)}
${row('MonoSheet', `${ul(['습관 이름은 서버로 전송되지 않고 이 브라우저에만 저장됩니다.', '인쇄가 두 장으로 나오거나 잘리면 인쇄 창에서 용지를 A4, 배율을 100%로 맞춰 주세요.', '굿노트 같은 필기 앱에는 저장한 이미지를 불러오거나, 인쇄 창에서 PDF로 저장해 넣으면 됩니다.', '공휴일은 표시하지 않습니다. 토요일과 일요일만 옅게 구분합니다.'])}<p>${detail(products, 'monosheet', '습관 기록표 만들기 바로 쓰기')}</p>`)}
${row('오프사이드', `<p>게임 문의와 오류 제보는 오프사이드에서 따로 받습니다.</p><p>${link('https://offside-lab.com/faq/', '오프사이드 자주 묻는 질문')}</p><p>${mailTo('contact@offside-lab.com')}</p>`)}
${row('앱에 문제가 있을 때', ul(['최신 버전으로 업데이트', '앱 재실행', '기기 재시작', '네트워크와 iCloud 상태 확인']))}
${row('연락하기', `<p>제품명, 사용 기기, iOS/브라우저 버전, 문제 상황을 함께 보내 주시면 더 빠르게 확인할 수 있습니다.</p><p>반복해서 겪는 불편함, 하루 한 번 쓰고 싶은 작은 도구, 기존 제품의 개선점도 보내 주세요.</p>${mail}`)}`,
});

const monogrid = (p) => page({
  path: '/products/monogrid.html', title: `MonoGrid | 습관 세 개만 기록하는 iOS 앱 | ${BRAND}`, desc: '핵심 습관 세 개만 기록하는 iOS 습관 앱입니다. 하루를 한 칸으로 적고, 위젯과 시리로 앱을 열지 않고도 기록합니다.',
  ld: app('MobileApplication', 'MonoGrid', '/products/monogrid.html', '핵심 습관 세 개만 기록하는 iOS 습관 앱', { operatingSystem: p.platforms.join(', '), applicationCategory: 'LifestyleApplication', installUrl: p.primaryUrl }),
  body: `<header class="lead"><h1>MonoGrid</h1><p>핵심 습관 세 개만 기록하는 iOS 앱입니다. 매일의 기록이 잔디처럼 쌓이고, 앱을 열지 않아도 빠르게 체크합니다.</p>
<p class="go">${link(p.primaryUrl, p.primaryLabel, 'btn')}<span class="facts">${brief(p)}</span></p></header>
${shots(p.images)}
${row('습관은 세 개까지', '<p>기록할 습관을 의도적으로 세 개로 제한합니다. 중요한 습관만 남기고, 더 오래 유지하게 돕습니다.</p>')}
${row('한 해가 한눈에', '<p>하루하루의 기록이 365일 그리드에 칸으로 쌓입니다. 연속 기록, 달성률, 기간별 기록도 과하지 않게 보여 줍니다.</p>')}
${row('앱을 열지 않고', `<p>위젯, 시리, 제어 센터로 바로 기록할 수 있습니다.</p><figure class="one"><img src="/assets/img/monogrid-widget.webp" width="1068" height="510" loading="lazy" decoding="async" alt="MonoGrid 위젯. 책 읽기와 산책은 완료, 물 마시기는 아직이다."><figcaption>위젯에서 바로 누릅니다. 예시 기록입니다.</figcaption></figure>`)}
${row('기록은 내 것', `<p>습관 이름, 완료 기록, 설정 정보는 사용자의 기기와 개인 iCloud 계정에 저장됩니다. 습관 데이터는 모노랩스 스튜디오 서버에 저장하지 않습니다. 회원가입도 소셜 기능도 없습니다.</p><p>${link('/privacy-policy.html', '개인정보 처리방침')}</p>`)}
${row('동기화가 안 될 때', ul(['동일한 Apple ID로 로그인되어 있는지 확인', 'iCloud에서 MonoGrid 사용이 활성화되어 있는지 확인', '네트워크 연결 후 앱을 다시 실행']))}
${row('위젯이 늦게 바뀔 때', '<p>iOS는 배터리 절약을 위해 위젯 업데이트 빈도를 제한할 수 있습니다. 위젯을 탭하거나 앱을 열면 최신 상태를 확인할 수 있습니다.</p>')}
${row('문의', `<p>문제가 계속되면 사용 기기, iOS 버전, 상황을 함께 보내 주세요.</p>${mail}`)}`,
});

const NOJS = '<noscript><p class="nojs">이 도구는 브라우저 안에서 계산하기 때문에 JavaScript를 켜야 쓸 수 있습니다.</p></noscript>';
const stat = (id, label) => `<div><dt>${label}</dt><dd id="${id}">0</dd></div>`;

const monotext = page({
  path: '/products/monotext.html', script: 'text.js', title: `MonoText | 글자수 세기, 바이트 계산 | ${BRAND}`, desc: '자기소개서, 앱스토어 설명, SNS 문구를 붙여 넣으면 글자수, 공백 제외 글자수, UTF-8 바이트, 단어수, 줄수를 바로 세는 무료 웹 도구입니다.',
  ld: app('WebApplication', 'MonoText', '/products/monotext.html', '글자수와 바이트를 바로 세는 무료 웹 도구', { operatingSystem: 'Web', applicationCategory: 'UtilitiesApplication' }),
  body: `<header class="lead"><h1>MonoText</h1><p>붙여 넣으면 글자 수와 바이트를 바로 셉니다.</p></header>
${NOJS}
<section class="tool text" aria-label="글자 수 세기">
  <div>
    <label for="text">세어 볼 글</label>
    <textarea id="text" rows="6" spellcheck="false" autocomplete="off" placeholder="여기에 글을 붙여 넣으세요."></textarea>
    <div class="bar"><label class="check"><input type="checkbox" id="trim">앞뒤 공백 빼고 세기</label><span><button type="button" class="soft" id="copy">복사</button><button type="button" class="soft" id="clear">지우기</button></span></div>
    <p class="said" id="said" role="status"></p>
  </div>
  <div>
    <p class="sum"><strong id="chars">0</strong>자</p>
    <dl class="stats">${stat('nospace', '공백 제외')}${stat('bytes', 'UTF-8 바이트')}${stat('words', '단어')}${stat('lines', '줄')}${stat('paras', '문단')}${stat('time', '예상 읽기 시간')}</dl>
    <div class="goal"><label for="limit">목표 글자수</label><input id="limit" type="number" inputmode="numeric" min="1" step="1" value="1000" autocomplete="off">
    <div class="meter" id="meter" aria-hidden="true">${'<i></i>'.repeat(20)}</div><p id="left">0 / 1,000자</p></div>
  </div>
</section>
${row('이럴 때 씁니다', ul(['자기소개서, 과제, 지원서의 글자수 제한을 확인할 때', '앱스토어, 플레이스토어 설명문의 길이를 점검할 때', 'UTF-8 바이트 제한이 있는 입력 칸을 채울 때', '앞뒤 공백을 정리해 바로 복사할 때']))}
${row('글은 여기에만', '<p>입력한 텍스트는 서버로 전송되지 않습니다. 모든 계산은 지금 이 브라우저 안에서만 이루어지고, 페이지를 닫으면 남지 않습니다.</p>')}`,
});

const field = (id, label, hint) => `<div><label for="${id}">${label}</label><input id="${id}" type="number" step="any" inputmode="decimal" placeholder="${hint}" autocomplete="off"></div>`;
const out = (id, label, labelId = '') => `<p><span${labelId ? ` id="${labelId}"` : ''}>${label}</span><button type="button" class="out" id="${id}" disabled>–</button></p>`;
const calc = (job, title, desc, fields, outs) => `<section class="calc" data-job="${job}"><div><h2>${title}</h2><p>${desc}</p></div><div class="fields">${fields}</div><div class="outs">${outs}</div></section>`;

const monocalc = page({
  path: '/products/monocalc.html', script: 'calc.js', title: `MonoCalc | 퍼센트 계산기, 할인율, 증감률, 부가세 | ${BRAND}`, desc: '전체의 몇 퍼센트, 백분율, 증감률, 할인가, 부가세 10%를 숫자를 넣는 즉시 계산하는 무료 웹 도구입니다. 설치와 가입 없이 브라우저에서 바로 씁니다.',
  ld: app('WebApplication', 'MonoCalc', '/products/monocalc.html', '퍼센트, 백분율, 증감률, 할인가, 부가세를 즉시 계산하는 무료 웹 도구', { operatingSystem: 'Web', applicationCategory: 'UtilitiesApplication' }),
  body: `<header class="lead"><h1>MonoCalc</h1><p>숫자를 넣으면 퍼센트를 바로 셈합니다. 결과를 누르면 복사됩니다.</p></header>
${NOJS}
<div class="calcs">
${calc('dc', '할인가', '89,000원에서 23% 할인하면?', field('dcPrice', '정가', '89000') + field('dcRate', '할인율 (%)', '23'), out('dcResult', '할인가') + out('dcSaved', '아낀 금액'))}
${calc('pv', '전체의 몇 퍼센트', '1,500,000원의 15%는 얼마?', field('pvBase', '기준값', '1500000') + field('pvPercent', '퍼센트 (%)', '15'), out('pvResult', '결과'))}
${calc('pr', '몇 퍼센트인지', '30은 240의 몇 %?', field('prPart', '부분값', '30') + field('prWhole', '전체값', '240'), out('prResult', '결과'))}
${calc('ch', '증감률', '85,000원이 102,000원이 되면 몇 % 변한 걸까?', field('chBefore', '이전값', '85000') + field('chAfter', '이후값', '102000'), out('chResult', '변화율') + out('chDiff', '차이'))}
${calc('vat', '부가세 10%', '공급가액에 부가세를 붙이거나, 합계에서 거꾸로 뗍니다. 원 단위 반올림 기준입니다. 세금계산서를 발행할 때는 회계 기준을 확인하세요.', `<fieldset class="seg"><legend class="sr">계산 방향</legend><label><input type="radio" name="vat" value="add" checked><span>부가세 붙이기</span></label><label><input type="radio" name="vat" value="extract"><span>부가세 떼기</span></label></fieldset><div class="full"><label for="vatAmount" id="vatIn">공급가액</label><input id="vatAmount" type="number" step="any" inputmode="decimal" placeholder="1000000" autocomplete="off"></div>`, out('vatResult', '합계 금액', 'vatOut') + out('vatTax', '부가세'))}
</div>
<p class="said float" id="said" role="status"></p>
${row('이럴 때 씁니다', ul(['세일 가격, 쿠폰 할인율이 맞는지 확인할 때', '매출이나 조회수의 증감률을 보고서에 쓸 때', '견적서의 부가세 포함, 제외 금액을 계산할 때', '시험 점수, 목표 달성률 등 백분율이 필요할 때']))}
${row('숫자는 여기에만', '<p>입력한 숫자는 서버로 전송되지 않습니다. 모든 계산은 지금 이 브라우저 안에서만 이루어지고, 페이지를 닫으면 남지 않습니다.</p>')}`,
});

// MonoGoal: 가운데 블록이 맨 앞에 온다. 같은 data-k 를 가진 칸은 같은 글을 보여 준다 (static/assets/goal.js)
const AROUND = [0, 1, 2, 3, 5, 6, 7, 8];
const cell = (k, name, cls = '', more = '') => `<label class="c${cls}"><textarea rows="1" maxlength="40" data-k="${k}" aria-label="${name}" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="next"${more}></textarea></label>`;
const block = (t) => `<div class="blk" role="group" aria-label="${t < 0 ? '가운데 표: 핵심 목표와 세부 목표 여덟 개' : `세부 목표 ${t + 1}의 표`}">${Array.from({ length: 9 }, (_, p) => {
  const a = AROUND.indexOf(p);
  if (t < 0) return p === 4 ? cell('g', '핵심 목표', ' core', ' placeholder="올해의 목표"') : cell(`t${a}`, `세부 목표 ${a + 1}`, ' theme');
  return p === 4 ? cell(`t${t}`, `세부 목표 ${t + 1}. 가운데 표의 같은 칸과 함께 바뀝니다`, ' theme') : cell(`a${t}-${a}`, `세부 목표 ${t + 1}의 실천 ${a + 1}`);
}).join('')}</div>`;
const EXAMPLE = ['몸', '잠', '먹는 것', '일', '나를 돌보는 한 해', '배움', '사람', '돈', '쉼'];

const monogoal = ({ products }) => page({
  path: '/products/monogoal.html', script: 'goal.js', title: `만다라트 만들기 | 바로 쓰는 만다라트 양식·계획표 MonoGoal | ${BRAND}`, desc: '빈 만다라트 양식에 바로 적는 무료 만다라트 만들기 도구입니다. 가운데 목표와 여덟 갈래를 쓰면 81칸 만다라트 계획표가 채워지고, 이미지 저장과 A4 인쇄, 휴대폰 잠금화면 크기 저장까지 됩니다. 가입 없이 이 브라우저에만 저장합니다.',
  ld: app('WebApplication', 'MonoGoal', '/products/monogoal.html', '빈 만다라트 양식에 바로 적고 이미지와 A4로 내보내는 무료 만다라트 만들기 도구', { alternateName: '만다라트 만들기', operatingSystem: 'Web', applicationCategory: 'ProductivityApplication' }),
  body: `<section class="tool mg fit" aria-label="만다라트 만들기">
  <header class="lead"><h1>만다라트 만들기</h1><p>가운데에 목표 하나, 둘레에 여덟 갈래. <span>적는 대로 계획표가 됩니다.</span></p></header>
  ${NOJS}
  <div class="board" id="board">${[-1, 0, 1, 2, 3, 4, 5, 6, 7].map(block).join('')}</div>
  <div class="side">
    <div class="nav"><div class="map" id="map" role="group" aria-label="블록 고르기">${Array.from({ length: 9 }, (_, B) => `<button type="button" data-go="${B === 4 ? 0 : AROUND.indexOf(B) + 1}" aria-label="${B === 4 ? '가운데 표' : `세부 목표 ${AROUND.indexOf(B) + 1}의 표`}"></button>`).join('')}</div><div><p class="hint" id="hint" role="status"></p><button type="button" class="soft" id="all" aria-pressed="false">전체 보기</button></div></div>
    <div class="acts"><button type="button" class="btn" id="png">이미지 저장</button><button type="button" class="soft" id="lock">잠금화면용 저장</button><button type="button" class="soft" id="print">A4 인쇄</button></div>
    <div class="bar"><span class="yr"><label for="year">연도</label><input id="year" type="text" inputmode="numeric" maxlength="4" value="2027" autocomplete="off"></span><button type="button" class="plain" id="clear">비우기</button></div>
    <p class="said" id="said" role="status"></p>
    <p class="next" id="next" hidden>매일 할 행동 3개만 골라 MonoGrid에서 체크해 보세요. ${link(pick(products, 'monogrid').primaryUrl, 'App Store에서 MonoGrid 보기')}</p>
  </div>
</section>
${row('만다라트란', '<p>만다라트는 목표 하나를 여든한 칸으로 풀어 쓰는 계획표입니다. 가운데에 이루고 싶은 것을 적고, 둘레 여덟 칸에 그 목표로 가는 길을 적습니다. 여덟 갈래는 다시 바깥 표의 가운데가 되고, 그 둘레에 실천할 일을 여덟 개씩 적습니다.</p><p>새해 계획, 시험과 취업 준비, 한 해 돌아보기에 많이 씁니다. 큰 목표가 오늘 할 수 있는 작은 일로 바뀌는 것이 좋은 점입니다.</p>')}
${row('쓰는 법', `${steps([['가운데 칸에 목표 하나.', '올해 가장 이루고 싶은 것을 짧게 적습니다.'], ['둘레 여덟 칸에 갈래.', '목표를 이루는 데 필요한 것을 나눠 적습니다. 적는 대로 바깥 표의 가운데에 옮겨집니다.'], ['갈래마다 실천 여덟 개.', '오늘 바로 할 수 있을 만큼 작게 적습니다. 다 채우지 않아도 괜찮습니다.']])}<p>다 적었으면 이미지로 저장하거나 A4로 인쇄해 잘 보이는 곳에 둡니다. 만다라트 양식 파일을 내려받을 필요 없이 여기서 바로 채우고 내보냅니다.</p>`)}
${row('예시', `<div class="mini" role="img" aria-label="만다라트 예시. 가운데 목표는 나를 돌보는 한 해, 둘레 여덟 갈래는 ${EXAMPLE.filter((_, i) => i !== 4).join(', ')}.">${EXAMPLE.map((t, i) => `<span${i === 4 ? ' class="core"' : ''}>${t}</span>`).join('')}</div><p>‘몸’이라는 갈래 아래에는 아침 스트레칭 5분, 주 3회 30분 걷기처럼 실천할 일을 적습니다.</p><p><button type="button" class="soft" id="sample">예시로 채워 보기</button></p>`)}
${row('적은 것은 여기에만', `<p>적은 목표는 서버로 전송되지 않습니다. 이 브라우저에만 저장되어 다음에 열면 그대로 이어 쓸 수 있고, 비우기를 누르면 지워집니다. 가입도 광고도 없습니다.</p><p>${link('/privacy-policy.html', '개인정보 처리방침')}</p>`)}`,
});

// MonoSheet: 습관 칸은 열 개를 미리 두고 쓰는 만큼만 보인다 (static/assets/sheet.js)
const HABIT_HINTS = ['책 읽기', '산책', '물 마시기'];
const monosheet = ({ products }) => page({
  path: '/products/monosheet.html', script: 'sheet.js', title: `습관 기록표 만들기 | 달마다 뽑는 해빗 트래커 양식·습관 체크표 MonoSheet | ${BRAND}`, desc: '달과 습관 이름을 넣으면 날짜와 요일이 맞는 A4 한 장짜리 습관 체크표가 바로 나오는 무료 습관 기록표 만들기 도구입니다. 해빗 트래커 양식을 내려받지 않고 여기서 인쇄하거나 이미지로 저장합니다. 가입 없이 이 브라우저에만 저장합니다.',
  ld: app('WebApplication', 'MonoSheet', '/products/monosheet.html', '달과 습관 이름을 넣으면 A4 한 장짜리 월간 습관 체크표를 만들어 주는 무료 웹 도구', { alternateName: '습관 기록표 만들기', operatingSystem: 'Web', applicationCategory: 'ProductivityApplication' }),
  body: `<section class="tool ms fit" aria-label="습관 기록표 만들기">
  <header class="lead"><h1>습관 기록표 만들기</h1><p>달과 습관을 적으면 한 달 체크표가 됩니다.</p></header>
  ${NOJS}
  <div class="side">
    <div class="month"><button type="button" class="soft" id="prev" aria-label="이전 달">‹</button><p id="when" aria-live="polite">2027년 1월</p><button type="button" class="soft" id="later" aria-label="다음 달">›</button></div>
    <ol class="habits" id="habits">${Array.from({ length: 10 }, (_, i) => `<li${i > 2 ? ' hidden' : ''}><input type="text" maxlength="20" aria-label="습관 ${i + 1}"${HABIT_HINTS[i] ? ` placeholder="${HABIT_HINTS[i]}"` : ''} autocomplete="off" spellcheck="false" enterkeyhint="next"><button type="button" aria-label="습관 ${i + 1} 빼기">×</button></li>`).join('')}</ol>
    <button type="button" class="soft" id="add">습관 더하기</button>
    <div class="acts"><button type="button" class="btn" id="print">A4 인쇄</button><button type="button" class="soft" id="png">이미지 저장</button></div>
    <p class="said" id="said" role="status"></p>
  </div>
  <div class="paper" id="paper"></div>
  <p class="next">종이 대신 앱에서 3개만. MonoGrid는 습관을 세 개까지만 받고, 하루를 한 칸으로 적습니다. ${link(pick(products, 'monogrid').primaryUrl, 'App Store에서 MonoGrid 보기')}</p>
</section>
${row('이런 표가 나옵니다', ul(['고른 달의 날짜 수와 요일이 그대로 들어갑니다. 토요일과 일요일은 옅게 구분합니다.', '습관 이름이 맨 위에 인쇄됩니다. 이름을 비워 두면 손으로 적을 줄이 생깁니다.', '습관이 적으면 날마다 한 줄 메모를 적을 자리가 함께 나옵니다.', 'A4 한 장에 맞춰 나오고, 같은 비율의 이미지로도 저장됩니다.']))}
${row('쓰는 법', `${steps([['달을 고릅니다.', '화살표로 앞뒤 달로 옮깁니다.'], ['습관을 적습니다.', '세 개로 시작해 열 개까지 더할 수 있습니다. 적을수록 오래 갑니다.'], ['인쇄하거나 저장합니다.', '잘 보이는 곳에 붙이고 하루에 한 칸씩 채웁니다.']])}<p>해빗 트래커 양식 파일을 찾아 내려받을 필요 없이, 달마다 여기서 새로 뽑으면 됩니다. 굿노트 같은 필기 앱에는 저장한 이미지를 불러와 쓰면 됩니다.</p>`)}
${row('적은 것은 여기에만', `<p>습관 이름은 서버로 전송되지 않습니다. 이 브라우저에만 저장되어 다음 달에 다시 열면 그대로 남아 있습니다. 가입도 광고도 없습니다.</p><p>${link('/privacy-policy.html', '개인정보 처리방침')}</p>`)}`,
});

const lost = page({
  title: `빈 칸입니다 | ${BRAND}`, desc: '찾으시는 페이지가 없습니다.',
  body: `<section class="lost"><div class="grid9" aria-hidden="true">${'<i></i>'.repeat(9)}</div><h1>여기는 빈 칸입니다.</h1><p>찾으시는 페이지가 없거나 자리를 옮겼습니다.</p><p class="go">${link('/', '처음으로', 'btn')}${link('/support.html', '지원')}</p></section>`,
});

export default (data) => ({
  'privacy-policy.html': privacy,
  'support.html': support(data),
  'products/monogrid.html': monogrid(pick(data.products, 'monogrid')),
  'products/monotext.html': monotext,
  'products/monocalc.html': monocalc,
  'products/monogoal.html': monogoal(data),
  'products/monosheet.html': monosheet(data),
  '404.html': lost,
});
