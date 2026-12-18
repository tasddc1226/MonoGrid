// 적은 목표는 이 브라우저(localStorage)에만 남는다. 어디로도 보내지 않는다.
import { $, touch, SITE, A4, store, sayer, fonts, sheet, box, label, fitText, saveButton, printButton } from './paper.js';

const board = $('board'), hint = $('hint'), year = $('year'), next = $('next'), all = $('all');
const say = sayer($('said'));
const db = store('monogoal');
const blocks = [...board.children];
const cells = [...board.querySelectorAll('textarea')];
const dots = [...$('map').children];
const wide = matchMedia('(min-width:700px)'); // style.css 의 넓은 화면과 같은 조건
const AROUND = [0, 1, 2, 3, 5, 6, 7, 8];
const PLACE = [4, ...AROUND]; // 블록이 놓인 순서 → 표에서의 자리. 가운데 블록이 맨 앞이다

// 같은 열쇠(data-k)를 가진 칸은 같은 글을 보여 준다: 가운데 블록의 둘레 칸과 바깥 블록의 가운데 칸
const peers = {};
for (const c of cells) (peers[c.dataset.k] ||= []).push(c);
const data = { year: year.value, cells: {} };
const value = (k) => data.cells[k] || '';

// 화살표로 옮겨 다닐 때 쓰는 9×9 자리표
const at = Array.from({ length: 9 }, () => []);
const where = new Map();
blocks.forEach((b, i) => [...b.querySelectorAll('textarea')].forEach((c, p) => {
  const row = Math.floor(PLACE[i] / 3) * 3 + Math.floor(p / 3), col = (PLACE[i] % 3) * 3 + (p % 3);
  at[row][col] = c; where.set(c, [row, col]);
}));
// 엔터로 넘어가는 순서: 목표, 여덟 갈래, 갈래마다 실천 여덟 개
const order = ['g', ...AROUND.map((_, t) => `t${t}`), ...AROUND.flatMap((_, t) => AROUND.map((__, a) => `a${t}-${a}`))].map((k) => peers[k][0]);

// 글이 칸에 들어갈 때까지 글자 크기를 한 단계씩 줄인다
const fit = (c) => {
  const cell = c.parentNode;
  if (!c.value) { cell.dataset.s = 0; c.style.height = ''; return; } // 빈 칸은 잴 것이 없다
  for (let s = 0; s < 4; s++) {
    cell.dataset.s = s;
    c.style.height = '0';
    const h = c.scrollHeight;
    c.style.height = `${Math.min(h, cell.clientHeight)}px`;
    if (h <= cell.clientHeight) break;
  }
};
const fitAll = () => cells.forEach(fit);
// 지금 타자 중인 칸(from)의 값은 건드리지 않는다. 한글 조합이 깨지지 않게.
// 여러 칸을 한꺼번에 바꿀 때는 bulk 로 넘기고 끝에 fitAll 을 한 번만 부른다
const set = (k, v, from, bulk) => {
  if (v.trim()) data.cells[k] = v; else delete data.cells[k];
  for (const c of peers[k]) {
    if (c !== from) c.value = v;
    c.parentNode.classList.toggle('on', Boolean(v.trim()));
    if (!bulk) fit(c);
  }
};

const dotOf = blocks.map((_, i) => dots.find((d) => Number(d.dataset.go) === i));
const persist = () => { if (!db.set({ v: 1, ...data })) say('이 브라우저에는 저장할 수 없습니다. 닫기 전에 이미지로 남겨 주세요.'); };
let ready = false, timer;
const wave = (el, ms) => { el.classList.add('wave'); setTimeout(() => el.classList.remove('wave'), ms); };
const progress = () => {
  const filled = cells.filter((c) => c.value.trim()).length;
  const themes = AROUND.filter((_, t) => value(`t${t}`)).length;
  blocks.forEach((b, i) => {
    const n = [...b.querySelectorAll('textarea')].filter((c) => c.value.trim()).length;
    if (ready && n === 9 && !b.classList.contains('whole') && filled < 81) wave(b, 1100);
    b.classList.toggle('whole', n === 9);
    dotOf[i].classList.toggle('some', n > 0); dotOf[i].classList.toggle('whole', n === 9);
  });
  if (ready && filled === 81 && !board.classList.contains('done')) wave(board, 2200);
  board.classList.toggle('done', filled === 81);
  next.hidden = Object.keys(data.cells).filter((k) => k[0] === 'a').length < 8;
  hint.textContent = filled === 81 ? '여든한 칸을 모두 채웠습니다. 이제 한 칸씩 해 나가면 됩니다.'
    : !value('g') ? (filled ? '가운데 칸에 이루고 싶은 것 하나를 적어 보세요.' : '가운데 칸에 올해 이루고 싶은 것 하나를 적어 보세요.')
    : themes < 8 ? `둘레 여덟 칸에 목표로 가는 길을 적어 보세요. 여덟 칸 중 ${themes}칸.`
    : `바깥 표마다 실천할 일을 여덟 개씩 적습니다. 81칸 중 ${filled}칸.`;
};
const keep = () => {
  clearTimeout(timer);
  timer = setTimeout(() => { persist(); progress(); }, 350);
};

board.addEventListener('input', (e) => {
  const c = e.target;
  // 붙여 넣은 줄바꿈만 고친다. 조합 중에는 값을 바꾸지 않는다
  if (!e.isComposing && c.value.includes('\n')) c.value = c.value.replace(/\s*\n\s*/g, ' ');
  set(c.dataset.k, c.value, c);
  keep();
});

// 휴대폰: 블록 하나씩 옆으로 넘긴다. 전체 보기에서는 블록을 눌러 그 블록으로 들어간다
const narrowAll = () => !wide.matches && board.classList.contains('all');
const pitch = () => blocks[1].offsetLeft - blocks[0].offsetLeft; // 블록 하나의 너비와 사이 틈
const shown = () => Math.round(board.scrollLeft / pitch());
let marked;
const mark = () => {
  const now = wide.matches || board.classList.contains('all') ? -1 : shown();
  if (now === marked) return;
  marked = now;
  dotOf.forEach((d, i) => d.setAttribute('aria-current', i === now));
};
const go = (i, smooth = true) => board.scrollTo({ left: i * pitch(), behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
const mode = (on) => {
  board.classList.toggle('all', on);
  all.setAttribute('aria-pressed', on);
  all.textContent = on ? '한 블록씩 보기' : '전체 보기';
  const locked = narrowAll();
  for (const c of cells) { c.readOnly = locked; c.tabIndex = locked ? -1 : 0; }
  mark();
};
const focus = (c) => {
  if (narrowAll()) { mode(false); fitAll(); }
  c.focus(); c.setSelectionRange(c.value.length, c.value.length);
};
all.addEventListener('click', () => { const i = Math.max(0, marked); mode(!board.classList.contains('all')); fitAll(); if (!narrowAll()) go(i, false); });
board.addEventListener('click', (e) => {
  if (!narrowAll()) return;
  const i = blocks.indexOf(e.target.closest('.blk'));
  if (i < 0) return;
  mode(false); fitAll(); go(i, false);
});
for (const d of dots) d.addEventListener('click', () => { if (narrowAll()) { mode(false); fitAll(); } go(Number(d.dataset.go)); });
let ticking = false;
board.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; mark(); }); } }, { passive: true });

// 키보드: 화살표로 옆 칸, 엔터로 다음 칸. 한글을 조합하는 동안에는 가로채지 않는다
board.addEventListener('keydown', (e) => {
  const c = e.target;
  if (e.isComposing || e.keyCode === 229 || c.tagName !== 'TEXTAREA' || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    const mirror = c !== peers[c.dataset.k][0]; // 바깥 블록의 가운데 칸에서는 그 블록의 첫 실천으로
    const to = mirror && !e.shiftKey ? peers[`a${c.dataset.k.slice(1)}-0`][0] : order[order.indexOf(peers[c.dataset.k][0]) + (e.shiftKey ? -1 : 1)];
    if (to) focus(to);
    return;
  }
  const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
  if (!step || e.shiftKey) return;
  const [row, col] = where.get(c);
  const start = c.selectionStart === 0 && c.selectionEnd === 0, end = c.selectionStart === c.value.length;
  const oneLine = c.scrollHeight < parseFloat(getComputedStyle(c).fontSize) * 2.2;
  const edge = step[1] ? (step[1] < 0 ? start : end) : oneLine || (step[0] < 0 ? start : end);
  const to = edge && at[row + step[0]]?.[col + step[1]];
  if (to) { e.preventDefault(); focus(to); }
});

// 한 번 더 눌러야 실행되는 단추
const twice = (btn, ask, run, needed = () => true) => {
  const label0 = btn.textContent;
  let armed;
  const rest = () => { clearTimeout(armed); armed = 0; btn.textContent = label0; };
  btn.addEventListener('click', () => {
    if (needed() && !armed) { btn.textContent = ask; armed = setTimeout(rest, 4000); return; }
    rest(); run();
  });
  btn.addEventListener('blur', rest);
};
const any = () => Object.keys(data.cells).length > 0;
const fill = (map) => { for (const k of Object.keys(peers)) set(k, map[k] || '', null, true); fitAll(); persist(); progress(); };
twice($('clear'), '한 번 더 누르면 비웁니다', () => { fill({}); say('표를 비웠습니다.'); if (!touch) focus(peers.g[0]); }, any);

const SAMPLE = ['나를 돌보는 한 해',
  ['몸', '아침 스트레칭 5분', '주 3회 30분 걷기', '계단으로 오르기', '물 여섯 잔', '한 달에 한 번 산', '자기 전 폼롤러', '건강검진 받기', '1시간마다 일어서기'],
  ['잠', '12시 전에 눕기', '침대에서 휴대폰 안 보기', '오후 3시 뒤 커피 끊기', '같은 시각에 일어나기', '자기 전 조명 낮추기', '주말 늦잠은 1시간만', '낮잠은 20분', '자기 전 내일 할 일 적기'],
  ['먹는 것', '아침 거르지 않기', '채소 먼저 먹기', '야식은 주 1회만', '도시락 주 2회', '단 음료 줄이기', '천천히 씹기', '장 볼 때 목록 쓰기', '주말에 반찬 만들기'],
  ['일', '아침 1시간은 중요한 일', '할 일은 세 개만', '회의 전 5분 준비', '금요일에 한 주 돌아보기', '메일은 하루 세 번', '퇴근 전 책상 정리', '분기마다 이력 정리', '모르면 바로 묻기'],
  ['배움', '하루 20쪽 읽기', '한 달에 책 두 권', '영어 문장 하루 세 개', '읽은 것 한 줄로 남기기', '강의 하나 끝까지', '주말 1시간 글쓰기', '배운 것 설명해 보기', '자격증 하나'],
  ['사람', '부모님께 주 1회 전화', '고마운 일 바로 말하기', '한 달에 한 번 친구', '생일 챙기기', '먼저 안부 묻기', '식사 때 휴대폰 내려놓기', '끝까지 듣고 말하기', '약속 10분 먼저 가기'],
  ['돈', '월급날 저축 먼저', '가계부 주 1회', '안 쓰는 구독 끊기', '비상금 석 달 치', '사기 전 하루 기다리기', '커피는 집에서', '연말정산 미리 챙기기', '한 달에 한 번 자산 보기'],
  ['쉼', '일요일 저녁 비워 두기', '하루 10분 멍하니', '한 달에 한 번 낯선 동네', '사진 한 장 남기기', '분기마다 짧은 여행', '좋아하는 음악 틀기', '주 1회 화면 없는 저녁', '계절마다 한 번 바다']];
twice($('sample'), '지금 적은 것이 바뀝니다. 한 번 더 누르면 채웁니다', () => {
  const map = { g: SAMPLE[0] };
  SAMPLE.slice(1).forEach(([theme, ...acts], t) => { map[`t${t}`] = theme; acts.forEach((a, i) => { map[`a${t}-${i}`] = a; }); });
  fill(map); say('예시로 채웠습니다. 고쳐 쓰셔도 됩니다.');
  board.scrollIntoView({ block: 'center', behavior: 'auto' });
}, any);

year.addEventListener('input', () => { data.year = year.value.trim().slice(0, 4); keep(); });

// 내보내기: 화면을 찍지 않고 캔버스에 새로 그린다
const LOOK = {
  light: { bg: '#f3f4f5', empty: '#e3e6e9', act: '#ffffff', theme: '#cdd1d6', goal: '#0f1114', ink: '#0f1114', onGoal: '#f4f5f6', soft: '#6b7078' },
  dark: { bg: '#0f1114', empty: '#191c21', act: '#272b31', theme: '#474d56', goal: '#f4f5f6', ink: '#f4f5f6', onGoal: '#0f1114', soft: '#8b9099' },
  paper: { bg: '#ffffff', empty: '#ffffff', act: '#ffffff', theme: '#e6e8eb', goal: '#0f1114', ink: '#0f1114', onGoal: '#ffffff', soft: '#6b7078', line: '#c2c6cb' },
};
const grid = (ctx, x, y, size, look) => {
  const far = size * 0.02, gap = size * 0.006, cell = (size - 2 * far - 6 * gap) / 9, pad = cell * 0.08;
  const spot = (n) => Math.floor(n / 3) * (3 * cell + 2 * gap + far) + (n % 3) * (cell + gap); // 한 줄(0~8) 안의 자리
  for (let row = 0; row < 9; row++) for (let col = 0; col < 9; col++) {
    const k = at[row][col].dataset.k, text = value(k).trim();
    const kind = k === 'g' ? 'goal' : k[0] === 't' ? 'theme' : 'act';
    const cx = x + spot(col), cy = y + spot(row);
    box(ctx, cx, cy, cell, cell, cell * 0.14, kind === 'act' ? (text ? look.act : look.empty) : look[kind], kind === 'goal' ? null : look.line);
    fitText(ctx, text, cx + pad, cy + pad, cell - pad * 2, cell - pad * 2, { weight: kind === 'goal' ? 700 : kind === 'theme' ? 600 : 500, color: kind === 'goal' ? look.onGoal : look.ink, max: cell * (kind === 'act' ? 0.19 : 0.22), min: cell * 0.105 });
  }
};
const draw = (kind) => {
  const y = data.year;
  if (kind === 'lock') { // 시계가 놓이는 위쪽은 비워 둔다
    const [canvas, ctx] = sheet(1290, 2796, LOOK.dark.bg);
    label(ctx, y, 94, 1136, { size: 58, weight: 700, color: LOOK.dark.ink });
    grid(ctx, 90, 1176, 1110, LOOK.dark);
    label(ctx, SITE, 1200, 2344, { size: 28, weight: 500, color: LOOK.dark.soft, align: 'right' });
    return canvas;
  }
  if (kind === 'a4') {
    const [canvas, ctx] = sheet(...A4, LOOK.paper.bg);
    label(ctx, y, 224, 520, { size: 120, weight: 700, color: LOOK.paper.ink });
    grid(ctx, 220, 640, 2040, LOOK.paper);
    label(ctx, SITE, 2260, 3290, { size: 40, weight: 500, color: LOOK.paper.soft, align: 'right' });
    return canvas;
  }
  const [canvas, ctx] = sheet(2160, 2160, LOOK.light.bg);
  label(ctx, y, 144, 150, { size: 68, weight: 700, color: LOOK.light.ink });
  label(ctx, SITE, 2020, 150, { size: 34, weight: 500, color: LOOK.light.soft, align: 'right' });
  grid(ctx, 140, 200, 1880, LOOK.light);
  return canvas;
};
const letters = () => `${Object.values(data.cells).join('')}${data.year}${SITE}`;
const name = (suffix) => () => `mandalart-${data.year || 'plan'}${suffix}.png`;
saveButton($('png'), { say, letters, draw: () => draw('square'), name: name('') });
saveButton($('lock'), { say, letters, draw: () => draw('lock'), name: name('-lockscreen') });
printButton($('print'), { letters, draw: () => draw('a4') });

// 시작
const saved = db.get();
// 11월부터는 다음 해의 계획을 세운다고 본다
const today = new Date();
data.year = String(today.getFullYear() + (today.getMonth() >= 10 ? 1 : 0));
if (saved && typeof saved.cells === 'object' && saved.cells) {
  for (const [k, v] of Object.entries(saved.cells)) if (peers[k] && typeof v === 'string') set(k, v.slice(0, 40), null, true);
  data.year = String(saved.year ?? data.year).slice(0, 4);
}
year.value = data.year;
mode(false);
progress();
ready = true;
wide.addEventListener('change', () => mode(board.classList.contains('all')));
// 글자 크기는 블록 너비(cqw)를 따르므로 너비가 바뀔 때만 다시 잰다. 처음 한 번은 여기서 잰다
let width = 0;
new ResizeObserver(([e]) => { if (e.contentRect.width !== width) { width = e.contentRect.width; fitAll(); } }).observe(board);
document.fonts.ready.then(() => { fitAll(); fonts(letters()); });
if (!touch && wide.matches) peers.g[0].focus({ preventScroll: true });
