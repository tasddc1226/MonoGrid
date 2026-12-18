// 종이로 내보내는 도구들이 함께 쓰는 것: 저장, 캔버스에 글 그리기, 이미지 저장, 인쇄.
// 그림은 이 브라우저 안에서만 만든다. 어디로도 보내지 않는다.
export const $ = (id) => document.getElementById(id);
export const touch = matchMedia('(pointer:coarse)').matches;
export const SITE = 'monolabs.kr';
const FONT = '"Wanted Sans", -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

/** localStorage 에 JSON 으로 적는다. 막혀 있으면(사생활 보호 모드 등) 조용히 넘어간다. */
export const store = (key) => ({
  get() { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
});

export const sayer = (el, ms = 3200) => {
  let timer;
  return (text) => { el.textContent = text; clearTimeout(timer); timer = setTimeout(() => { el.textContent = ''; }, ms); };
};

/** 캔버스는 이미 받아 둔 글꼴만 쓴다. 그릴 글자가 든 조각을 먼저 받는다. */
export const fonts = async (text) => {
  // 굵기 400~700 이 한 파일(가변 글꼴)이라 한 번만 청하면 된다
  try { await document.fonts.load('600 40px "Wanted Sans"', text || '가'); } catch { /* 기본 글꼴로 그린다 */ }
};

/** 바탕을 칠한 캔버스. 미리보기처럼 자주 다시 그릴 때는 쓰던 캔버스를 넘겨 다시 쓴다. */
export const sheet = (w, h, bg, canvas = document.createElement('canvas')) => {
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  return [canvas, ctx];
};

export const box = (ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) => {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
};

export const label = (ctx, text, x, y, { size, weight = 400, color, align = 'left', base = 'alphabetic' }) => {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.fillText(text, x, y);
};

// 낱말 단위로 줄을 바꾸고, 한 줄보다 긴 낱말만 글자 단위로 자른다
const wrap = (ctx, text, max) => {
  const out = [];
  let line = '';
  for (const word of text.trim().split(/\s+/)) {
    const tried = line ? `${line} ${word}` : word;
    if (ctx.measureText(tried).width <= max) { line = tried; continue; }
    if (line) out.push(line);
    line = '';
    for (const ch of word) {
      if (line && ctx.measureText(line + ch).width > max) { out.push(line); line = ch; } else line += ch;
    }
  }
  if (line) out.push(line);
  return out;
};

/** 상자 한가운데에 글을 넣는다. 넘치면 글자를 줄이고, 그래도 넘치면 끝을 줄인다. */
export const fitText = (ctx, text, x, y, w, h, { weight = 500, color, max, min, lh = 1.3 }) => {
  if (!text.trim()) return;
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let size = max, rows;
  for (;;) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    rows = wrap(ctx, text, w);
    if (rows.length * size * lh <= h || size <= min) break;
    size = Math.max(min, size * 0.92);
  }
  // 줄 수는 그대로 두고 너비를 좁혀 줄 길이를 고르게 한다 (마지막 줄에 한 글자만 남지 않게)
  if (rows.length > 1) {
    const widest = Math.max(...text.trim().split(/\s+/).map((word) => ctx.measureText(word).width)); // 낱말은 쪼개지 않는다
    for (let lo = Math.min(w, Math.max(w * 0.4, widest)), hi = w; hi - lo > 2;) {
      const mid = (lo + hi) / 2, tried = wrap(ctx, text, mid);
      if (tried.length <= rows.length) { rows = tried; hi = mid; } else lo = mid;
    }
  }
  const room = Math.max(1, Math.floor(h / (size * lh)));
  if (rows.length > room) { rows = rows.slice(0, room); rows[room - 1] = `${rows[room - 1].slice(0, -1)}…`; }
  const top = y + h / 2 - ((rows.length - 1) * size * lh) / 2;
  rows.forEach((row, i) => ctx.fillText(row, x + w / 2, top + i * size * lh + size * 0.04));
};

// 아이폰·아이패드는 내려받으면 파일 앱으로 들어가서 찾기 어렵다. 공유 시트를 열어 사진 앱에 넣게 한다
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/** PNG 로 저장한다. */
const save = async (canvas, name) => {
  const blob = await new Promise((done) => { canvas.toBlob(done, 'image/png'); });
  if (!blob) return 'failed';
  if (IOS && navigator.canShare) {
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancel'; }
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  return 'saved';
};

// 인쇄할 때는 화면 대신 A4 그림 한 장만 종이에 올린다 (style.css 의 @media print)
let fresh = false;
const printout = (canvas) => {
  let img = document.querySelector('.printout img');
  if (!img) {
    const wrapEl = document.createElement('div');
    wrapEl.className = 'printout';
    img = new Image(); img.alt = '';
    wrapEl.append(img); document.body.append(wrapEl);
  }
  img.src = canvas.toDataURL('image/png');
  return img;
};
const print = async (canvas) => {
  const img = printout(canvas);
  try { await img.decode(); } catch { /* 그대로 인쇄한다 */ }
  fresh = true;
  window.print();
};

export const A4 = [2480, 3508]; // 300dpi

/** 저장 단추. 글꼴을 받고, 그리고, 저장한 뒤 큰 캔버스를 바로 놓아 준다. */
export const saveButton = (btn, { say, letters, draw, name }) => btn.addEventListener('click', async () => {
  await fonts(letters());
  const canvas = draw();
  const how = await save(canvas, name());
  canvas.width = 0;
  if (how === 'saved') say('이미지를 저장했습니다.');
  if (how === 'failed') say('이미지를 만들지 못했습니다.');
});
/** 인쇄 단추. 브라우저 메뉴나 단축키로 인쇄해도 같은 종이가 나오게 한다. */
export const printButton = (btn, { letters, draw }) => {
  btn.addEventListener('click', async () => { await fonts(letters()); print(draw()); });
  addEventListener('beforeprint', () => { if (!fresh) printout(draw()); });
  addEventListener('afterprint', () => { fresh = false; });
};
