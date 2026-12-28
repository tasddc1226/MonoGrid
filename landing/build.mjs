// node landing/build.mjs : src + static → public (배포할 폴더)
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { landings } from './src/page.mjs';
import { lostPages, privacyPages } from './src/privacy.mjs';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
rmSync(at('public'), { recursive: true, force: true });
mkdirSync(at('public/assets'), { recursive: true });
cpSync(at('static'), at('public'), { recursive: true });
cpSync(at('src/client'), at('public/assets'), { recursive: true });
writeFileSync(at('public/assets/style.css'), readFileSync(at('src/style.css')));
const html = { ...landings, ...privacyPages, ...lostPages };
for (const lang of ['ko', 'ja']) mkdirSync(at(`public/${lang}`));
for (const [n, s] of Object.entries(html)) writeFileSync(at(`public/${n}`), s);
writeFileSync(at('public/_headers'), `/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=(), usb=()

/assets/*.woff2
  Cache-Control: public, max-age=86400
`);
console.log(`landing/public 완성: ${Object.keys(html).length}쪽`);
