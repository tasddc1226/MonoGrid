// 숫자는 이 브라우저 안에서만 셈한다. 저장하거나 보내지 않는다.
const $ = (id) => document.getElementById(id);
const fmt = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });
const said = $('said');
let timer;

const read = (id) => { const v = $(id).value.trim(); const n = Number(v); return v === '' || !Number.isFinite(n) ? null : n; };
const show = (id, value, unit = '') => {
  const el = $(id);
  const ok = typeof value === 'number';
  el.textContent = ok ? `${fmt.format(value)}${unit}` : value || '–';
  el.disabled = !ok;
  el.classList.toggle('word', Boolean(value) && !ok);
};

const jobs = {
  pv() { const a = read('pvBase'), b = read('pvPercent'); show('pvResult', a === null || b === null ? null : a * b / 100); },
  pr() {
    const a = read('prPart'), b = read('prWhole');
    show('prResult', b === 0 ? '전체값은 0이 될 수 없습니다' : a === null || b === null ? null : a / b * 100, '%');
  },
  ch() {
    const a = read('chBefore'), b = read('chAfter');
    const ok = a !== null && b !== null && a !== 0;
    show('chResult', a === 0 ? '이전값은 0이 될 수 없습니다' : ok ? (b - a) / Math.abs(a) * 100 : null, '%');
    show('chDiff', ok ? b - a : null);
    if (ok && b > a) $('chResult').textContent = `+${$('chResult').textContent}`;
  },
  dc() {
    const a = read('dcPrice'), b = read('dcRate');
    const ok = a !== null && b !== null;
    show('dcResult', ok ? a - a * b / 100 : null); show('dcSaved', ok ? a * b / 100 : null);
  },
  vat() {
    const a = read('vatAmount');
    const add = document.querySelector('[name=vat]:checked').value === 'add';
    $('vatIn').textContent = add ? '공급가액' : '합계 금액';
    $('vatOut').textContent = add ? '합계 금액' : '공급가액';
    if (a === null) { show('vatResult', null); show('vatTax', null); return; }
    const tax = add ? Math.round(a * 0.1) : a - Math.round(a / 1.1);
    show('vatResult', add ? a + tax : a - tax); show('vatTax', tax);
  },
};

for (const el of document.querySelectorAll('.calc input')) {
  const job = jobs[el.name || el.id.match(/^[a-z]+/)[0]];
  el.addEventListener('input', job);
}
Object.values(jobs).forEach((job) => job());

for (const el of document.querySelectorAll('.out')) {
  el.addEventListener('click', async () => {
    const text = el.textContent;
    try { await navigator.clipboard.writeText(text); said.textContent = `${text} 복사했습니다.`; } catch { said.textContent = '복사하지 못했습니다.'; }
    clearTimeout(timer); timer = setTimeout(() => { said.textContent = ''; }, 2000);
  });
}
