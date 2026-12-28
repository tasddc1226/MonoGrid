// 예시 그림 만들기: PLAYWRIGHT=<playwright 폴더> node landing/art/photos.mjs
import { writeFileSync } from 'node:fs';
const { chromium } = (await import(`${process.env.PLAYWRIGHT}/index.js`)).default;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 576 } });
await p.goto(new URL('photos.html', import.meta.url).href);
const out = await p.evaluate(() => window.photos.map((c) => { const s = document.createElement('canvas'); s.width = 400; s.height = 480; s.getContext('2d').drawImage(c, 0, 0, 400, 480); return s.toDataURL('image/webp', 0.72); }));
out.forEach((d, i) => writeFileSync(new URL(`../static/assets/photo-${i + 1}.webp`, import.meta.url), Buffer.from(d.split(',')[1], 'base64')));
if (process.env.SHEET) await p.screenshot({ path: process.env.SHEET });
await b.close();
