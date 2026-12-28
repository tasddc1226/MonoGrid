// 습관 잠금 장면. 앱 아이콘은 직접 그린 일반 모양이고 실제 서비스와 관계없다.
const type = { sans: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif' };
const words = {}; // 쪽의 언어에 맞춰 page.js 가 넣는다
const HABITS = [['read', '#6bcb77', 'book'], ['walk', '#4d96ff', 'walk'], ['water', '#ffa94d', 'drop']];
const APPS = [['#8f86d9', 'talk'], ['#57aeb5', 'play'], ['#e08a72', 'note'], ['#d9a93f', 'bag']];
const ease = (x) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
const pop = (x) => { const v = Math.min(1, Math.max(0, x)); return v === 1 ? 1 : 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2; };
const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

const glyph = {
  book(c) { c.beginPath(); c.moveTo(-1, -5); c.quadraticCurveTo(-5, -8, -10, -6); c.lineTo(-10, 6); c.quadraticCurveTo(-5, 4, -1, 7); c.closePath(); c.moveTo(1, -5); c.quadraticCurveTo(5, -8, 10, -6); c.lineTo(10, 6); c.quadraticCurveTo(5, 4, 1, 7); c.closePath(); c.fill(); },
  walk(c) { c.beginPath(); c.ellipse(-4, -3, 3, 5, -0.15, 0, 7); c.fill(); c.beginPath(); c.arc(-3.4, 5, 2.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(4.4, -0.5, 3, 5, 0.15, 0, 7); c.fill(); c.beginPath(); c.arc(3.8, 7.5, 2.2, 0, 7); c.fill(); },
  drop(c) { c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(3, -4, 7, -1, 7, 3); c.arc(0, 3, 7, 0, Math.PI); c.bezierCurveTo(-7, -1, -3, -4, 0, -9); c.fill(); },
  talk(c) { box(c, -11, -9, 22, 16, 6); c.fill(); c.beginPath(); c.moveTo(-6, 5); c.lineTo(-7, 12); c.lineTo(1, 6); c.fill(); },
  play(c) { c.lineJoin = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(-5, -8); c.lineTo(9, 0); c.lineTo(-5, 8); c.closePath(); c.fill(); c.stroke(); },
  note(c) { c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, 7); c.lineTo(-3, -9); c.lineTo(8, -11); c.lineTo(8, 4); c.stroke(); c.beginPath(); c.ellipse(-6, 7, 4, 3.2, -0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(5, 4.4, 4, 3.2, -0.3, 0, 7); c.fill(); },
  bag(c) { box(c, -10, -5, 20, 16, 4); c.fill(); c.lineWidth = 2.4; c.beginPath(); c.arc(0, -5, 5, Math.PI, 0); c.stroke(); },
  lock(c) { box(c, -7, -2, 14, 11, 3); c.fill(); c.lineWidth = 2.2; c.beginPath(); c.moveTo(-4.4, -2); c.lineTo(-4.4, -5); c.arc(0, -5, 4.4, Math.PI, 0); c.lineTo(4.4, -2); c.stroke(); },
  unlock(c) { box(c, -7, -2, 14, 11, 3); c.fill(); c.lineWidth = 2.2; c.beginPath(); c.moveTo(-4.4, -2); c.lineTo(-4.4, -7); c.arc(0, -7, 4.4, Math.PI, -0.25); c.stroke(); },
};
const mark = (c, name, x, y, color, s = 1, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.fillStyle = c.strokeStyle = color; glyph[name](c); c.restore(); };
const ring = (c, x, y, u) => { if (u > 0 && u < 1) { c.strokeStyle = `rgba(27,30,34,${0.4 * (1 - u)})`; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 9 + 18 * u, 0, 7); c.stroke(); } };

// 앱 하나. open 0 은 흐리고 잠긴 모습, 1 은 풀린 모습. 오른쪽 위의 자물쇠가 함께 열린다
function app(c, color, icon, x, y, open, size = 1) {
  const u = Math.min(1, Math.max(0, open)), s = (0.92 + 0.08 * pop(u)) * size;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#e6e3dd'; box(c, -24, -24, 48, 48, 13); c.fill();
  c.save(); c.globalAlpha *= 0.3 + 0.7 * ease(u); if (u > 0) { c.shadowColor = color; c.shadowBlur = 16 * c.getTransform().a * ease(u); } c.fillStyle = color; c.fill(); c.restore();
  mark(c, icon, 0, 0, '#fffdf8', 1, 0.8 + 0.2 * ease(u));
  const b = u > 0 && u < 1 ? 1 + 0.25 * Math.sin(Math.PI * u) : 1; c.translate(21, -21); c.scale(b, b); c.fillStyle = '#fffefb'; c.beginPath(); c.arc(0, 0, 11.5, 0, 7); c.fill(); mark(c, u > 0.5 ? 'unlock' : 'lock', 0, u > 0.5 ? 1 : -0.5, '#1b1e22', 0.66);
  c.restore();
}

const URGENT_Y = 265; // '바로 풀기' 의 가운데 높이. 누르는 고리도 여기에 그린다
/** sun 0~1 은 뒤에서 차오르는 아침 빛, done 은 습관 세 개의 체크, open 은 앱의 잠금이 풀린 정도 */
function draw(c, { day, sun, done, open, week = 0, all = 1 }) {
  const R = 175, g = c.createRadialGradient(180, 236 - 70 * sun, 10, 180, 236 - 70 * sun, R);
  g.addColorStop(0, `rgba(255,186,110,${0.16 + 0.5 * sun})`); g.addColorStop(0.45, `rgba(255,206,160,${0.1 + 0.28 * sun})`); g.addColorStop(1, 'rgba(255,220,190,0)');
  c.fillStyle = g; c.fillRect(0, 0, 360, 300);
  c.save(); c.globalAlpha = all;
  c.save(); c.shadowColor = 'rgba(110,80,40,.16)'; c.shadowBlur = 26 * c.getTransform().a; c.shadowOffsetY = 8 * c.getTransform().a; c.fillStyle = '#fffefb'; box(c, 46, 14, 268, 172, 22); c.fill(); c.restore();
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#1b1e22'; c.font = `19px ${words.serif}`; c.fillText(day, 66, 38);
  HABITS.forEach(([name, color, icon], i) => {
    const y = 74 + i * 42, u = done[i];
    mark(c, icon, 78, y, color, 0.95); c.fillStyle = '#1b1e22'; c.font = `600 15px ${type.sans}`; c.fillText(words[name], 100, y + 0.5);
    // 지난 며칠의 칸, 마지막 칸이 오늘
    for (let k = 0; k < 7; k++) { const d = k + week, past = k < 6 && (d === 6 || (d * 5 + i * 3) % 7 !== 2); c.fillStyle = '#e9e7e2'; box(c, 190 + k * 11, y - 4, 8, 8, 2.2); c.fill(); if (past || (k === 6 && u > 0)) { c.save(); c.globalAlpha *= k === 6 ? ease(u) : 0.85; c.fillStyle = color; c.fill(); c.restore(); } }
    const X = 283, s = 12; c.lineWidth = 1.7; c.strokeStyle = '#b9b7b2'; box(c, X - s, y - s, s * 2, s * 2, 7); c.stroke();
    if (u > 0) { c.save(); c.translate(X, y); const q = pop(u); c.scale(q, q); c.fillStyle = color; box(c, -s - 1, -s - 1, s * 2 + 2, s * 2 + 2, 7.5); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-5, 0.5); c.lineTo(-1.4, 4); c.lineTo(5.4, -4); c.stroke(); c.restore(); }
  });
  APPS.forEach(([color, icon], i) => {
    app(c, color, icon, 84 + i * 64, 228, open * 1.6 - i * 0.2);
  });
  const a = 1 - ease(open * 2); // 급할 때 푸는 길은 잠겨 있는 동안 늘 보인다
  if (a > 0) { c.globalAlpha = all * a; c.fillStyle = 'rgba(255,254,251,.75)'; box(c, 116, URGENT_Y - 12, 128, 24, 12); c.fill(); c.fillStyle = '#4b4e54'; c.font = `600 13px ${type.sans}`; c.textAlign = 'center'; c.fillText(words.open, 180, URGENT_Y + 0.5); }
  c.restore();
}
const CHECK = [1.7, 3.5, 5.3], NEXT = 10.2, HURRY = 12;
export default {
  words,
  length: 14.6, still: 8.6,
  draw(c, t) {
    if (t < NEXT) {
      const done = CHECK.map((k) => (t - k) / 0.45);
      draw(c, { day: words.day, done, sun: done.reduce((s, u) => s + ease(u / 3), 0) / 3, open: Math.max(0, (t - 6.1) / 1.6), all: 1 - ease((t - NEXT + 0.5) / 0.5) });
      CHECK.forEach((k, i) => ring(c, 283, 74 + i * 42, (t - k + 0.12) / 0.7));
    } else {
      const open = Math.max(0, (t - HURRY) / 1.1);
      draw(c, { day: words.next, done: [0, 0, 0], week: 1, sun: 1 - ease((t - NEXT) / 0.8) + 0.5 * ease(open), open, all: ease((t - NEXT) / 0.6) });
      ring(c, 180, URGENT_Y, (t - HURRY + 0.12) / 0.7);
    }
  },
};
