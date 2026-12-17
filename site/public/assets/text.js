// 글은 이 브라우저 안에서만 센다. 저장하거나 보내지 않는다.
const $ = (id) => document.getElementById(id);
const input = $('text'), trim = $('trim'), limit = $('limit'), said = $('said');
const fmt = new Intl.NumberFormat('ko-KR');
const encoder = new TextEncoder();
const cells = [...$('meter').children];
let timer;

const current = () => (trim.checked ? input.value.trim() : input.value);
const words = (t) => (t.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)*/g) || []).length + (t.match(/[가-힣]+/g) || []).length;
const reading = (n) => {
  if (!n) return '0초';
  const s = Math.max(1, Math.ceil(n / 8));
  return s < 60 ? `${s}초` : `${Math.floor(s / 60)}분${s % 60 ? ` ${s % 60}초` : ''}`;
};
const say = (text) => { said.textContent = text; clearTimeout(timer); timer = setTimeout(() => { said.textContent = ''; }, 2500); };

function count() {
  const t = current();
  const n = Array.from(t).length;
  $('chars').textContent = fmt.format(n);
  $('nospace').textContent = fmt.format(Array.from(t.replace(/\s/g, '')).length);
  $('bytes').textContent = fmt.format(encoder.encode(t).length);
  $('words').textContent = fmt.format(words(t));
  $('lines').textContent = fmt.format(t ? t.split('\n').length : 0);
  $('paras').textContent = fmt.format(t.trim().split(/\n\s*\n/).filter(Boolean).length);
  $('time').textContent = reading(n);
  const max = Math.max(1, Number.parseInt(limit.value || '1', 10));
  const over = n > max;
  cells.forEach((c, i) => c.classList.toggle('on', n > 0 && n / max > i / cells.length));
  $('meter').classList.toggle('over', over);
  $('left').textContent = `${fmt.format(n)} / ${fmt.format(max)}자${over ? `, ${fmt.format(n - max)}자 넘었습니다` : ''}`;
}

$('copy').addEventListener('click', async () => {
  const t = current();
  if (!t) return say('복사할 글이 없습니다.');
  try { await navigator.clipboard.writeText(t); say('복사했습니다.'); } catch { input.select(); say('글을 골라 두었습니다. 직접 복사해 주세요.'); }
});
$('clear').addEventListener('click', () => { input.value = ''; input.focus(); count(); });
for (const el of [input, trim, limit]) el.addEventListener('input', count);
count();
