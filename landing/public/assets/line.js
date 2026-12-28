// 모노라인 장면. 길은 지어낸 점이고, 그림은 landing/art/photos.mjs 로 직접 그린 것이다. 어느 실제 장소와도 관계없다.
const HOME = [132, 200];
// 한 줄로 이어진 길. 'light' 는 사진을 찍은 곳, 'near' 는 집 가까이의 짧은 길 끝.
const route = [
  [82, 190, 'near'], [104, 198], [126, 188], [148, 200, 'near'], [134, 214], [108, 210], [92, 186],
  [70, 166], [36, 154], [22, 124], [36, 96], [22, 66], [38, 36], [72, 26, 'light'], [104, 38], [112, 66], [128, 92], [116, 122], [130, 148], [124, 170],
  [144, 180], [170, 174, 'near'], [164, 150],
  [146, 124], [164, 98], [158, 64], [180, 36], [214, 34], [248, 18, 'light'], [290, 24], [312, 52], [332, 78], [312, 106], [280, 126], [246, 124], [222, 146], [194, 152],
  [188, 178], [170, 200], [182, 218, 'near'], [206, 210],
  [228, 184], [262, 176], [284, 152], [322, 150, 'light'], [344, 178], [334, 210], [344, 240], [312, 260], [276, 254], [246, 268], [212, 250], [184, 256], [164, 236],
  [142, 230], [128, 248, 'near'], [140, 268],
  [112, 284], [76, 276], [44, 288], [16, 268, 'light'], [22, 236], [12, 212], [34, 194], [58, 204],
];
const nodes = route.map(([x, y]) => [x, y]), indexes = (kind) => route.flatMap((r, i) => (r[2] === kind ? [i] : []));
const marks = indexes('light'), ends = indexes('near');
// box 는 빛 곁에 남는 작은 사진의 가운데, 너비, 기울기
const stops = [{ box: [72, 86, 62, -0.05] }, { box: [238, 76, 78, 0.035] }, { box: [294, 209, 62, -0.03] }, { box: [70, 240, 50, 0.05] }];

const path = [], arrive = [], near = [];
for (let i = 0; i < nodes.length - 1; i++) {
  const [a, b, c, d] = [nodes[i - 1] || nodes[i], nodes[i], nodes[i + 1], nodes[i + 2] || nodes[i + 1]];
  if (marks.includes(i)) arrive.push(path.length); if (ends.includes(i)) near.push(path.length);
  for (let j = 0; j < 14; j++) {
    const t = j / 14, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
    path.push([f(0), f(1)]);
  }
}
const far = [0]; for (let i = 1; i < path.length; i++) far.push(far[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
const total = far.at(-1);

// 사진이 있는 곳에 닿을 때마다 느려진다
const keys = [[0.2, 0], ...arrive.map((i, n) => [[2.3, 4.7, 6.9, 8.5][n], far[i] / total]), [9.8, 1]];
const ease = (x) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
const progress = (t) => { if (t <= keys[0][0]) return 0; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, b] = [keys[i - 1], keys[i]]; const u = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (ease(u) * 0.75 + u * 0.25); } return 1; };

let redraw = () => {};
const pictures = [0, 1, 2, 3].map((n) => {
  if (typeof document === 'undefined') return null;
  const img = new Image(); img.src = `/assets/photo-${n + 1}.webp`; const out = { ready: null };
  img.decode().then(() => {
    // 가장자리가 밤에 녹아든다
    const make = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; return [c, c.getContext('2d')]; };
    const [small, s] = make(); s.beginPath(); s.roundRect(0, 0, small.width, small.height, 34); s.clip(); s.drawImage(img, 0, 0); out.small = small;
    const [c, g] = make(); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'destination-in';
    g.scale(c.width / 2, c.height / 2); g.translate(1, 1);
    const m = g.createRadialGradient(0, 0, 0, 0, 0, 0.98);
    [[0, 1], [0.52, 1], [0.66, 0.82], [0.78, 0.46], [0.89, 0.13], [1, 0]].forEach(([p, a]) => m.addColorStop(p, `rgba(0,0,0,${a})`)); g.fillStyle = m; g.fillRect(-1, -1, 2, 2);
    out.ready = c; redraw();
  }).catch(() => {});
  return out;
});
export const ready = () => pictures.every((p) => p?.ready);

const glow = (c, x, y, r, a, rgb = '255,196,118') => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.32})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const bell = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

// small 1 은 빛 곁에 남는 작은 사진(가장자리가 또렷하다), 0 은 빛 속에 떠오른 큰 사진(밤에 녹아든다)
function photo(c, n, [x, y, w, turn], a, warm, small = 0) {
  if (a <= 0.003) return; const h = w * 1.2, p = pictures[n];
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, w * (0.95 + 0.15 * small), a * (0.2 + warm * 0.55)); c.restore();
  if (p?.ready) for (const [img, k] of [[p.ready, 1 - small], [p.small, small]]) if (k > 0.003) { c.save(); c.globalAlpha *= a * k; c.translate(x, y); c.rotate(turn * small); c.drawImage(img, -w / 2, -h / 2, w, h); c.restore(); }
  if (warm > 0.01) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, w * 0.7, warm * a * 0.8, '255,214,160'); c.restore(); }
}
const at = arrive.map((i) => path[i]);
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

function drawLine(c, p, dim = 1) {
  const end = p * total; let n = 1; while (n < path.length && far[n] < end) n++;
  c.save(); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(...path[0]); for (let i = 1; i < n; i++) c.lineTo(...path[i]);
  c.globalCompositeOperation = 'lighter';
  for (const [w, s] of [[9, `rgba(255,176,92,${0.055 * dim})`], [4, `rgba(255,186,108,${0.12 * dim})`], [1.15, `rgba(248,230,196,${0.95 * dim})`]]) { c.lineWidth = w; c.strokeStyle = s; c.stroke(); }
  c.restore(); return path[n - 1];
}
function drawLight(c, i, a, big = 1) { const [x, y] = at[i]; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 17 * big, 0.75 * a); c.restore(); c.save(); c.globalAlpha = a; c.fillStyle = '#ffe2ad'; c.beginPath(); c.arc(x, y, 2.7 * big, 0, 7); c.fill(); c.restore(); }

const TAP = 10.9, pick = 1, OPEN = [212, 122, 196, 0];
export default {
  words: { month: 'June', serif: 'serif' }, // 글자와 글꼴은 쪽의 언어에 맞춰 page.js 가 넣는다
  length: 14.6, still: 14.6,
  onReady(f) { redraw = f; f(); },
  draw(c, t) {
    const p = progress(t), open = bell(t, TAP + 0.2, TAP + 1.1, 13.1, 14.3), dim = 1 - 0.72 * open;
    glow(c, HOME[0], HOME[1], 102, 0.05 + 0.05 * p, '120,140,200');
    // 닿으면 크게 떠올랐다가 빛 곁의 작은 사진으로 남는다. 선은 그 위로 지나간다.
    stops.forEach(({ box }, n) => {
      const k = keys[n + 1][0], on = ease((t - k + 0.35) / 0.7), rest = ease((t - k - 0.7) / 0.9);
      if (n === pick && open > 0) return;
      photo(c, n, [box[0], box[1], box[2] * (1.5 - 0.5 * rest), box[3]], on * (0.94 - 0.06 * rest) * (1 - 0.7 * open), 1 - ease((t - k + 0.1) / 0.8), rest);
    });
    const pen = drawLine(c, p, dim);
    near.forEach((i) => { const on = ease((p * total - far[i] + 4) / 8); if (on > 0) { c.save(); c.globalAlpha = 0.8 * on * dim; c.fillStyle = '#ffe2ad'; c.beginPath(); c.arc(...path[i], 1.5, 0, 7); c.fill(); c.restore(); } });
    arrive.forEach((i, n) => { const on = ease((p * total - far[i] + 6) / 12); if (on > 0) drawLight(c, n, on * (n === pick ? 1 : dim), 1 + 0.5 * bell(t, keys[n + 1][0] - 0.3, keys[n + 1][0], keys[n + 1][0] + 0.4, keys[n + 1][0] + 1.3)); });
    if (p > 0 && p < 1) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, pen[0], pen[1], 26, 0.85); glow(c, pen[0], pen[1], 7, 1, '255,240,214'); c.restore(); }
    const tap = (t - TAP + 0.35) / 0.8; if (tap > 0 && tap < 1) { c.strokeStyle = `rgba(255,236,204,${0.75 * (1 - tap)})`; c.lineWidth = 1.5; c.beginPath(); c.arc(...at[pick], 7 + 20 * tap, 0, 7); c.stroke(); }
    if (open > 0) {
      photo(c, pick, mix(stops[pick].box, OPEN, open), 0.88 + 0.12 * open, 0.5 * bell(t, TAP + 0.2, TAP + 0.6, TAP + 0.6, TAP + 1.4), 1 - ease(open * 1.8));
      c.save(); c.globalAlpha = open; c.fillStyle = '#e9dfcb'; c.font = `14px ${this.words.serif}`; c.textAlign = 'center'; c.fillText(this.words.month, OPEN[0], OPEN[1] + OPEN[2] * 0.6 + 8); c.restore();
    }
  },
};
