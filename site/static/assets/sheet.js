// 달과 습관 이름으로 A4 한 장을 그린다. 적은 이름은 이 브라우저(localStorage)에만 남는다.
import { $, SITE, A4, store, sayer, fonts, sheet, box, label, fitText, saveButton, printButton } from './paper.js';

const db = store('monosheet');
const say = sayer($('said'));
const rows = [...$('habits').children];
const inputs = rows.map((r) => r.querySelector('input'));
const paper = $('paper'), when = $('when'), add = $('add');
const MAX = rows.length;
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

// 20일이 지나면 다음 달 표를 먼저 보여 준다. 2027년 1월보다 앞서지는 않는다
const today = new Date();
let first = new Date(today.getFullYear(), today.getMonth() + (today.getDate() > 20 ? 1 : 0), 1);
if (first < new Date(2027, 0, 1)) first = new Date(2027, 0, 1);
let count = rows.filter((r) => !r.hidden).length;
const names = () => inputs.slice(0, count).map((i) => i.value.trim());
const title = () => `${first.getFullYear()}년 ${first.getMonth() + 1}월`;

const INK = '#0f1114', SOFT = '#6b7078', LINE = '#c2c6cb';
const [W, H] = A4, X = 200, TOP = 600, PITCH = 86, DATE = 230, CELL = 58;
/** A4 한 장. scale 을 줄이면 같은 그림을 작게 그린다. 미리보기는 쓰던 캔버스(reuse)에 다시 그린다. */
const draw = (scale = 1, reuse) => {
  const [canvas, ctx] = sheet(W * scale, H * scale, '#fff', reuse);
  ctx.scale(scale, scale);
  const list = names(), y = first.getFullYear(), m = first.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const room = W - X * 2 - DATE, col = Math.min(300, room / list.length), memo = room - col * list.length;
  label(ctx, title(), X, 340, { size: 116, weight: 700, color: INK });
  label(ctx, '습관 기록표', W - X, 340, { size: 40, weight: 500, color: SOFT, align: 'right' });
  list.forEach((name, i) => {
    const x = X + DATE + i * col;
    if (name) fitText(ctx, name, x + 10, TOP - 160, col - 20, 136, { weight: 600, color: INK, max: 40, min: 22 });
    else box(ctx, x + col * 0.2, TOP - 44, col * 0.6, 2, 0, LINE); // 이름이 비면 손으로 적을 줄
  });
  const memoX = X + DATE + list.length * col + 30, hasMemo = memo >= 420; // 습관이 적어 자리가 남을 때만
  if (hasMemo) label(ctx, '메모', memoX, TOP - 90, { size: 34, weight: 500, color: SOFT, base: 'middle' });
  for (let d = 1; d <= days; d++) {
    const y0 = TOP + (d - 1) * PITCH, mid = y0 + PITCH / 2, day = new Date(y, m, d).getDay();
    if (day === 0 || day === 6) box(ctx, X - 24, y0 + 3, W - X * 2 + 48, PITCH - 6, 16, '#f1f2f4');
    label(ctx, String(d), X + 84, mid + 2, { size: 40, weight: 600, color: INK, align: 'right', base: 'middle' });
    label(ctx, DAYS[day], X + 108, mid + 2, { size: 32, weight: 500, color: day === 0 ? '#d9573f' : day === 6 ? '#3b7fe6' : SOFT, base: 'middle' });
    list.forEach((_, i) => box(ctx, X + DATE + i * col + (col - CELL) / 2, mid - CELL / 2, CELL, CELL, 14, '#fff', LINE, 2.5));
    if (hasMemo) box(ctx, memoX, y0 + PITCH - 20, W - X - memoX, 2, 0, '#dfe2e5');
  }
  label(ctx, SITE, W - X, H - 150, { size: 36, weight: 500, color: SOFT, align: 'right' });
  return canvas;
};

const preview = document.createElement('canvas');
preview.setAttribute('role', 'img');
paper.append(preview);
const letters = () => `${names().join('')}${title()}습관 기록표메모${DAYS.join('')}${SITE}0123456789`;
let turnNo = 0, saving;
/** 화면을 지금 상태에 맞춘다. 글꼴을 기다리는 사이 더 새로운 요청이 오면 그리지 않는다. */
const render = async () => {
  const mine = ++turnNo, list = names().filter(Boolean);
  rows.forEach((r, i) => { r.hidden = i >= count; r.querySelector('button').disabled = count === 1; });
  add.hidden = count === MAX;
  when.textContent = title();
  await fonts(letters());
  if (mine !== turnNo) return;
  draw(0.5, preview);
  preview.setAttribute('aria-label', `${title()} 습관 기록표 미리보기. ${list.length ? `습관: ${list.join(', ')}.` : `습관 ${count}개, 이름은 비어 있습니다.`}`);
};
// 이름이 바뀌었을 때만, 타자가 잠깐 멈춘 뒤에 적어 둔다
const changed = () => { clearTimeout(saving); saving = setTimeout(() => db.set({ v: 1, habits: names() }), 350); render(); };
const addRow = () => { count++; changed(); };

$('habits').addEventListener('input', changed);
$('habits').addEventListener('click', (e) => {
  const i = rows.indexOf(e.target.closest('button')?.parentNode);
  if (i < 0) return;
  for (let k = i; k < count - 1; k++) inputs[k].value = inputs[k + 1].value; // 아래 이름을 한 줄씩 올린다
  inputs[count - 1].value = ''; count--;
  changed(); inputs[Math.min(i, count - 1)].focus();
});
$('habits').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229 || e.target.tagName !== 'INPUT') return;
  const i = inputs.indexOf(e.target);
  if (i === count - 1 && count < MAX) addRow();
  inputs[Math.min(i + 1, count - 1)].focus();
});
add.addEventListener('click', () => { addRow(); inputs[count - 1].focus(); });
// 달을 넘길 때만 종이가 살짝 떠오른다. 이름을 적는 동안에는 움직이지 않는다
const turn = (by) => {
  first = new Date(first.getFullYear(), first.getMonth() + by, 1);
  paper.classList.add('turn'); setTimeout(() => paper.classList.remove('turn'), 500);
  render();
};
$('prev').addEventListener('click', () => turn(-1));
$('later').addEventListener('click', () => turn(1));

const name = () => `habit-tracker-${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}.png`;
saveButton($('png'), { say, letters, draw, name });
printButton($('print'), { letters, draw });

const saved = db.get();
if (Array.isArray(saved?.habits) && saved.habits.length) {
  count = Math.min(MAX, saved.habits.length);
  saved.habits.slice(0, MAX).forEach((v, i) => { inputs[i].value = String(v).slice(0, 20); });
}
render();
