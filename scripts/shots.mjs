// node scripts/shots.mjs outdir WxH sel@progress ...   (needs `npm run dev -- --port 5199`)
import { chromium } from 'playwright-core';
const [dir, size, ...at] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600 });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text()));
p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()));
await p.goto(process.env.URL || 'http://127.0.0.1:5199/'); await p.waitForTimeout(2600);
let n = 0;
for (const a of at) {
  const [sel, pr] = a.split('@');
  await p.evaluate(([sel, pr]) => { const e = document.querySelector(sel), top = e.getBoundingClientRect().top + scrollY; scrollTo(0, top + Math.max(0, e.offsetHeight - innerHeight) * pr); }, [sel, +pr]);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${dir}/${width}-${String(n++).padStart(2, '0')}.png` });
}
console.log('overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await b.close();
