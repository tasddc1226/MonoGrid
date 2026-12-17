// 칸 100개가 장면마다 자리를 옮긴다. 첫 장면에서는 모두 모여 한 칸이 된다.
// Safari 는 CSS 를 다 받기 전에 이 파일을 실행할 때가 있다. 색과 크기를 CSS 에서 읽으므로 기다린다
const sheet = document.querySelector('link[rel=stylesheet]');
if (!sheet.sheet) await new Promise((ok) => { sheet.addEventListener('load', ok); sheet.addEventListener('error', ok); });

const N = 100;
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const scenes = [...document.querySelectorAll('[data-scene]')];
const layout = matchMedia('(min-width:900px),(min-width:640px) and (max-height:500px) and (orientation:landscape)'); // style.css 의 넓은 화면과 같은 조건
const still = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, el = document) => el.querySelector(s);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, max = 1) => Math.max(0, Math.min(max, v));
const ease = (t) => t * t * (3 - 2 * t);
// 칸마다 고정된 어긋남. 습관 세 개가 STRIDE 씩 떨어진 자리를 쓴다
const STRIDE = 211;
const NOISE = Float64Array.from({ length: STRIDE * 3 }, (_, n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); });

const heroText = document.querySelector('.hero > div');
let W = 0, H = 0, wide = false, C = {};
const colors = () => {
  const css = getComputedStyle(document.documentElement);
  for (const k of ['bg', 'ink', 'soft', 'empty', 'green', 'blue', 'amber', 'pitch', 'gold', 'red']) {
    const h = css.getPropertyValue(`--${k}`).trim().slice(1);
    C[k] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
};

// 도구마다 지금 상태
const state = {
  habit: 0, done: [false, false, false],
  text: [], rate: 23,
  career: [0, 0, 1, 0, 2],
};
const HABIT = ['green', 'blue', 'amber'];
const CHOICE = ['pitch', 'gold', 'red'];
const weekday = (new Date().getDay() + 6) % 7; // 월요일이 맨 위
const TODAY = 13 * 7 + weekday;

// 장면: 칸 번호 → 자리, 크기, 색, 글자
const spot = () => wide
  ? { x: W / 2 - Math.min(W, 1200) * 0.245, y: H * 0.5, side: Math.min(W * 0.4, 500, H * 0.66) }
  : { x: W / 2, y: H * 0.5 + 24, side: Math.min(W - 48, H - 92) };
const heroBox = () => wide
  ? { x: W / 2, y: H * 0.36, s: Math.min(W * 0.26, H * 0.38) }
  : { x: W / 2, y: H * 0.56, s: Math.min(W * 0.52, H * 0.6) };
const grid = (i, cols, rows, width, o) => {
  const step = width / cols;
  return { x: o.x + (i % cols - (cols - 1) / 2) * step, y: o.y + (Math.floor(i / cols) - (rows - 1) / 2) * step, s: step * 0.86, a: 1 };
};
const whole = (i, o) => {
  const u = heroBox().s / 10;
  return { x: o.x + (i % 10 - 4.5) * u, y: o.y + (Math.floor(i / 10) - 4.5) * u, s: u + 0.8, a: 1, c: C.ink, flat: true };
};
const place = {
  hero(i) { return whole(i, heroBox()); },
  one(i) { return whole(i, spot()); },
  grass(i) {
    const o = spot();
    const width = wide ? Math.min(W * 0.42, 540) : Math.min(W - 48, (H - 92) * 2);
    const col = Math.floor(i / 7), row = i % 7;
    const p = grid(row * 14 + col, 14, 7, width, o);
    if (i >= 98 || i > TODAY) return { ...p, ...(i >= 98 ? { x: o.x, y: o.y } : {}), a: 0, c: C.empty };
    const on = i === TODAY ? state.done[state.habit] : NOISE[i + state.habit * STRIDE] > 0.24 - col * 0.006;
    return { ...p, c: on ? C[HABIT[state.habit]] : C.empty, ring: i === TODAY && !on };
  },
  text(i) {
    const p = grid(i, 10, 10, spot().side, spot());
    const from = Math.max(0, Math.ceil((state.text.length - N) / 10) * 10);
    const ch = state.text[from + i];
    if (ch === undefined) return { ...p, c: C.empty };
    const blank = /\s/.test(ch);
    return { ...p, c: blank ? mix(C.empty, C.amber, 0.45) : C.amber, ch: blank ? '' : ch };
  },
  percent(i) {
    return { ...grid(i, 10, 10, spot().side, spot()), c: mix(C.empty, C.blue, clamp(state.rate - i)) };
  },
  season(i) {
    const k = Math.floor(i / 5), o = spot();
    const p = grid(k, 5, 4, Math.min(o.side * 1.12, wide ? 560 : W - 48), o);
    const pick = state.career[k];
    return { ...p, a: i % 5 ? 0 : 1, c: pick === undefined ? C.empty : C[CHOICE[pick]], ch: i % 5 ? '' : String(18 + k), dim: pick === undefined, ring: k === state.career.length };
  },
};
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

const shown = new Array(N).fill(null); // 화면에 보이는 색. 천천히 따라간다
let at = 0, goal = 0, faded = '', intro = still.matches ? 1 : 0, start = 0, raf = 0;

const measure = () => {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
  if (r.width === W && r.height === H && canvas.width === w && canvas.height === h && wide === layout.matches) return;
  W = r.width; H = r.height; wide = layout.matches;
  canvas.width = w; canvas.height = h; // 크기를 바꾸면 그림이 지워진다
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scroll(); wake();
};
const scroll = () => {
  const vh = innerHeight, from = wide ? vh * 0.95 : vh, to = wide ? vh * 0.2 : vh * 0.5;
  let next = 0;
  scenes.forEach((s, i) => { if (i) next += clamp((from - s.getBoundingClientRect().top) / (from - to)); });
  if (still.matches) next = Math.round(next);
  // 넓은 화면에서는 첫 문장이 칸과 겹치기 전에 물러난다
  const fade = wide ? clamp(1.15 - scrollY / (vh * 0.2)) : '';
  if (next === goal && fade === faded) return;
  goal = next; faded = fade;
  heroText.style.opacity = fade;
  wake();
};
const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

const box = (x, y, s, r) => {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - s / 2, y - s / 2, s, s, Math.max(0, r)); else ctx.rect(x - s / 2, y - s / 2, s, s);
};
const label = (ch, x, y, s, color, a) => {
  ctx.globalAlpha = a; ctx.fillStyle = `rgb(${color})`;
  ctx.font = `600 ${s * 0.52}px "Wanted Sans", -apple-system, "Apple SD Gothic Neo", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch, x, y + s * 0.03);
};

function frame(now) {
  raf = 0;
  start ||= now;
  if (intro < 1) intro = clamp((now - start) / 2600);
  at = still.matches ? goal : Math.abs(goal - at) < 0.002 ? goal : lerp(at, goal, 0.14);

  const k = Math.min(Math.floor(at), scenes.length - 1), t = at - k;
  const from = place[scenes[k].dataset.scene] || place.one;
  const next = scenes[Math.min(k + 1, scenes.length - 1)];
  const to = place[next.dataset.scene] || place.one;
  ctx.clearRect(0, 0, W, H);

  // 모두 모였을 때는 둥근 한 칸으로 그린다
  const leaving = from(0).flat ? clamp(1 - t / 0.08) : 0;
  const coming = to(0).flat ? clamp((t - 0.92) / 0.08) : 0;
  const round = Math.max(leaving, coming);
  if ((k > 0 || intro >= 1) && round > 0) {
    const on = leaving ? from : to;
    const b = { x: (on(0).x + on(9).x) / 2, y: (on(0).y + on(90).y) / 2, s: heroBox().s };
    const breath = still.matches ? 0 : Math.sin((now - start) / 1500) * 0.008;
    ctx.globalAlpha = 1; ctx.fillStyle = `rgb(${C.ink})`;
    box(b.x, b.y, b.s * (1 + breath * round), b.s * 0.225 * ease(round)); ctx.fill();
    shown.fill(null);
    if (at !== goal || (on === place.hero && !still.matches && !document.hidden)) wake();
    return;
  }

  let moving = at !== goal || intro < 1;
  for (let i = 0; i < N; i++) {
    const lag = NOISE[i + 7] * 0.3;
    const e = ease(clamp((t - lag) / 0.7));
    let a = from(i), b = to(i);
    let p = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), s: lerp(a.s, b.s, e), a: lerp(a.a, b.a, e) };
    let color = mix(a.c, b.c, e);
    let r = lerp(a.flat ? 0 : 0.22, b.flat ? 0 : 0.22, clamp(e * 4)) * p.s;
    if (intro < 1 && k === 0) { // 흩어진 칸들이 하나로 모인다
      const g = ease(clamp((intro - 0.12 - NOISE[i] * 0.22) / 0.66));
      const span = wide ? Math.min(W * 0.8, H * 1.5) : W * 1.04;
      const f = { x: W / 2 + (i % 10 - 4.5) * span / 10, y: H * 0.5 + (Math.floor(i / 10) - 4.5) * H / 10.5, s: p.s * 0.62 };
      p = { x: lerp(f.x, p.x, g), y: lerp(f.y, p.y, g), s: lerp(f.s, p.s, g), a: clamp(intro * 9) };
      color = mix(C.empty, C.ink, g); r = p.s * 0.22 * (1 - g);
    }
    const was = shown[i];
    if (was && t === 0 && !still.matches) {
      color = mix(was, color, 0.2);
      const target = a.c;
      if (Math.abs(color[0] - target[0]) + Math.abs(color[1] - target[1]) + Math.abs(color[2] - target[2]) > 2) moving = true; else color = target;
    }
    shown[i] = color;
    if (p.a < 0.01) continue;
    ctx.globalAlpha = p.a;
    ctx.fillStyle = `rgb(${color.map(Math.round)})`;
    box(p.x, p.y, p.s, r); ctx.fill();
    const near = e < 0.5 ? a : b, seen = Math.abs(e - 0.5) * 2;
    if (near.ring) { ctx.globalAlpha = seen; ctx.strokeStyle = `rgb(${C.ink})`; ctx.lineWidth = 2; box(p.x, p.y, p.s - 2, r); ctx.stroke(); }
    if (near.ch) label(near.ch, p.x, p.y, p.s, near.dim ? C.soft : [15, 17, 20], seen * p.a);
  }
  if (moving) wake();
}

// 잔디
const say = (el, html) => { $('.note', el).textContent = html; };
for (const el of document.querySelectorAll('[data-try=grass]')) {
  const buttons = [...el.querySelectorAll('button')];
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    state.habit = i; state.done[i] = !state.done[i];
    b.setAttribute('aria-pressed', state.done[i]);
    const name = b.textContent.trim();
    say(el, state.done.every(Boolean) ? '세 칸을 모두 채웠습니다. 오늘은 이만하면 됐습니다.' : state.done[i] ? `${name}, 오늘 한 칸을 채웠습니다.` : `${name}, 오늘 칸을 비웠습니다.`);
    wake();
  }));
}

// 글자
const fmt = new Intl.NumberFormat('ko-KR');
for (const el of document.querySelectorAll('[data-try=text]')) {
  const input = $('textarea', el);
  const count = () => {
    state.text = Array.from(input.value);
    $('[data-o=n]', el).textContent = fmt.format(state.text.length);
    $('[data-o=m]', el).textContent = fmt.format(state.text.filter((c) => !/\s/.test(c)).length);
    $('[data-o=b]', el).textContent = fmt.format(new TextEncoder().encode(input.value).length);
    wake();
  };
  input.addEventListener('input', count); count();
}

// 퍼센트
for (const el of document.querySelectorAll('[data-try=percent]')) {
  const price = $('#price', el), rate = $('#rate', el), slide = $('#slide', el);
  const calc = () => {
    const won = Number(price.value.replace(/\D/g, '')) || 0;
    state.rate = clamp(Number(rate.value) || 0, 100);
    slide.value = state.rate;
    const off = Math.round(won * state.rate / 100);
    $('[data-o=p]', el).textContent = fmt.format(won - off);
    $('[data-o=d]', el).textContent = fmt.format(off);
    wake();
  };
  price.addEventListener('input', () => {
    const n = price.value.replace(/\D/g, '').slice(0, 12);
    price.value = n ? fmt.format(Number(n)) : '';
    calc();
  });
  rate.addEventListener('input', calc);
  rate.addEventListener('change', () => { rate.value = state.rate; });
  slide.addEventListener('input', () => { rate.value = slide.value; calc(); });
  calc();
}

// 시즌
for (const el of document.querySelectorAll('[data-try=season]')) {
  const picks = [...el.querySelectorAll('[data-c]')], reset = $('[data-reset]', el);
  const first = '열여덟 살, 첫 시즌입니다. 무엇을 고를까요.';
  picks.forEach((b) => b.addEventListener('click', () => {
    state.career.push(Number(b.dataset.c));
    const age = 17 + state.career.length, end = state.career.length === 20;
    say(el, end ? '서른여덟, 은퇴합니다. 남은 무늬가 이 선수의 한 생입니다.' : `${age}살에는 ${b.textContent.trim()}을 골랐습니다.`);
    reset.hidden = false;
    if (end) { picks.forEach((x) => { x.disabled = true; }); reset.focus({ preventScroll: true }); }
    wake();
  }));
  reset.addEventListener('click', () => {
    state.career = []; picks.forEach((x) => { x.disabled = false; });
    say(el, first); picks[0].focus({ preventScroll: true }); reset.hidden = true; wake();
  });
}

// 밤이 되면 불이 하나씩 꺼지고 한 칸만 남는다
const windows = $('.windows');
if (still.matches) windows.classList.add('late');
else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { windows.classList.add('late'); io.disconnect(); } }, { threshold: 0.6 }).observe(windows);

const repaint = () => { colors(); shown.fill(null); wake(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint);
still.addEventListener('change', () => { intro = 1; scroll(); wake(); });
document.addEventListener('visibilitychange', wake);
document.fonts.addEventListener('loadingdone', wake);
addEventListener('scroll', scroll, { passive: true });
new ResizeObserver(measure).observe(canvas);
colors();
measure();
if (scrollY > innerHeight * 0.3) { intro = 1; at = goal; }
