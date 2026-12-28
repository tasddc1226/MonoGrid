// 장면 재생, 방문 한 번 세기, 신청. 쿠키와 저장소를 쓰지 않는다.
const main = document.querySelector('main');
const { page, scene: sceneName } = main.dataset;
const T = JSON.parse(main.dataset.text);
const ad = new URLSearchParams(location.search).get('a') || '';
// 광고 서비스가 붙이는 식별자(fbclid 등)는 주소에서 지운다
if (location.search) history.replaceState(null, '', location.pathname + (ad ? `?a=${encodeURIComponent(ad)}` : '') + location.hash);

const post = (path, body) => fetch(`/api/${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page, ad, ...body }), credentials: 'omit', keepalive: true });

// 화면에 실제로 보일 때 한 번. 새로 고침과 뒤로 가기는 세지 않는다.
const how = performance.getEntriesByType('navigation')[0]?.type;
if (!navigator.webdriver && how !== 'reload' && how !== 'back_forward') {
  const seen = () => { if (document.visibilityState !== 'visible') return; document.removeEventListener('visibilitychange', seen); post('visit').catch(() => {}); };
  document.addEventListener('visibilitychange', seen); seen();
}

// 신청
const joins = [...document.querySelectorAll('[data-join]')];
const show = (box, name) => {
  for (const [k, sel] of [['open', '[data-open]'], ['open', '[data-note]'], ['form', '[data-form]'], ['answer', '[data-answer]'], ['done', '[data-done]']]) box.querySelector(sel).hidden = k !== name;
  box.querySelector('[data-open]').setAttribute('aria-expanded', String(name === 'form'));
};
const busy = (form, on) => { for (const b of form.querySelectorAll('button')) b.disabled = on; };
const messageFor = async (r) => { const { error } = await r.json().catch(() => ({})); return T[error] || T.other; };
let email = '';

for (const box of joins) {
  const form = box.querySelector('[data-form]'), ask = box.querySelector('[data-answer]');
  const field = form.elements.email, err = form.querySelector('.err');
  const text = ask.elements.answer, askErr = ask.querySelector('.err'), count = ask.querySelector('[data-count]');
  const finish = () => { for (const b of joins) show(b, 'done'); box.querySelector('[data-done]').focus(); };

  box.querySelector('[data-open]').addEventListener('click', () => { show(box, 'form'); field.focus(); });
  form.elements.agree.addEventListener('change', () => { if (!field.hasAttribute('aria-invalid')) err.textContent = ''; });
  field.addEventListener('input', () => { err.textContent = ''; field.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); err.textContent = '';
    const fail = (m, bad) => { err.textContent = m; if (bad) { field.setAttribute('aria-invalid', 'true'); field.focus(); } };
    // 전각으로 적힌 영문 주소(ａ＠…)도 받는다
    const value = field.value = field.value.normalize('NFKC').trim(), yes = form.elements.agree;
    if (!value || !field.checkValidity()) return fail(T.email, true);
    if (!yes.checked) { yes.focus(); return fail(T.agree); }
    busy(form, true);
    try {
      const r = await post('join', { email: value, agree: true, blank: form.elements.blank.value });
      if (!r.ok) return fail(await messageFor(r), r.status === 400);
      email = value;
      for (const b of joins) show(b, b === box ? 'answer' : 'done');
      box.querySelector('[data-joined]').focus();
    } catch { fail(T.other); } finally { busy(form, false); }
  });

  const max = Number(text.dataset.max);
  const cut = () => { const c = [...text.value]; if (c.length > max) text.value = c.slice(0, max).join(''); count.textContent = `${Math.min(c.length, max)}/${max}`; };
  text.addEventListener('input', (e) => { askErr.textContent = ''; if (!e.isComposing) cut(); });
  text.addEventListener('compositionend', cut);
  ask.querySelector('[data-skip]').addEventListener('click', finish);
  ask.addEventListener('submit', async (e) => {
    e.preventDefault(); cut(); askErr.textContent = '';
    if (!text.value.trim()) return finish();
    busy(ask, true);
    try {
      const r = await post('answer', { email, answer: text.value });
      if (r.ok) finish(); else askErr.textContent = await messageFor(r);
    } catch { askErr.textContent = T.other; } finally { busy(ask, false); }
  });
}

// 장면: 14초를 한 번 보여 주고 멈춘다. 움직임 줄이기에서는 완성된 그림만 보인다.
// 장면이 뜨지 않아도 신청은 되도록 맨 뒤에서 따로 돌린다.
(async () => {
  const { default: scene } = await import(`./${sceneName}.js`);
  const canvas = document.querySelector('canvas');
  Object.assign(scene.words, T.scene, { serif: getComputedStyle(document.documentElement).getPropertyValue('--serif') });
  const control = document.querySelector('[data-motion]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let time = 0, last = 0, playing = !calm.matches, onScreen = true, raf = 0;
  const paint = () => {
    const { width, height } = canvas.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 3);
    const w = Math.round(width * dpr), h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const c = canvas.getContext('2d'); c.setTransform(w / 360, 0, 0, h / 300, 0, 0); c.clearRect(0, 0, 360, 300);
    scene.draw(c, calm.matches && !playing && !time ? scene.still : time);
  };
  const label = () => { control.textContent = playing ? T.pause : time >= scene.length || !time ? T.again : T.play; };
  const tick = (now) => {
    raf = 0; if (!playing || !onScreen || document.hidden) { last = 0; return; }
    if (last) time = Math.min(scene.length, time + Math.min(now - last, 100) / 1000);
    last = now; paint();
    if (time >= scene.length) { playing = false; last = 0; label(); } else raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  control.addEventListener('click', () => { if (!playing && time >= scene.length) time = 0; playing = !playing; label(); wake(); });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; wake(); }).observe(canvas);
  new ResizeObserver(paint).observe(canvas);
  calm.addEventListener('change', () => { playing = false; time = calm.matches ? 0 : scene.length; label(); paint(); });
  document.fonts?.ready.then(paint);
  scene.onReady?.(paint); // 그림이 늦게 와도 멈춘 화면에 나타나게
  control.hidden = false; label(); paint(); wake();
})().catch(() => { document.querySelector('[data-motion]').hidden = true; });
