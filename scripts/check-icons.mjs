// Clicks every icon the way people do and checks real pixels: nothing may vanish or change by itself.
import { chromium } from 'playwright-core';
const url = process.argv[2] || 'http://127.0.0.1:5199/', b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const tool = await b.newPage();
const ink = async (p, i) => { // share of the tile's middle that differs from its own corner-ish background
  const r = await p.locator('.ic').nth(i).boundingBox(), w = r.width, png = await p.screenshot({ clip: { x: r.x + w * 0.18, y: r.y + w * 0.18, width: w * 0.64, height: w * 0.64 } });
  return tool.evaluate(async (u) => { const im = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(im.width, im.height).getContext('2d'); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, im.width, im.height).data, n = {}; for (let k = 0; k < d.length; k += 4) { const q = `${d[k] >> 4},${d[k + 1] >> 4},${d[k + 2] >> 4}`; n[q] = (n[q] || 0) + 1; } return +(1 - Math.max(...Object.values(n)) / (d.length / 4)).toFixed(3); }, 'data:image/png;base64,' + png.toString('base64'));
};
let bad = 0;
await Promise.all([0, 1].map(async (half) => {
  const p = await b.newPage({ viewport: { width: 1600, height: 1100 } }); p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
  await p.goto(url); await p.evaluate(() => document.querySelector('.icon-row').scrollIntoView({ block: 'center' })); await p.waitForTimeout(1600);
  for (let i = half * 4; i < half * 4 + 4; i++) {
    const el = p.locator('.ic').nth(i), log = [], st = () => el.getAttribute('aria-pressed');
    for (let n = 0; n < 4; n++) { await el.click(); await p.waitForTimeout(1250); log.push(await ink(p, i)); }
    const before = await st(); for (let n = 0; n < 7; n++) { await el.click({ delay: 5 }); await p.waitForTimeout(90 + n * 25); } await p.waitForTimeout(1300);
    const mash = await ink(p, i), after = await st(); await p.waitForTimeout(1500); const still = (await st()) === after;
    const ok = [...log, mash].every((v) => v > 0.04) && before !== after && still; if (!ok) bad++;
    console.log(ok ? 'ok  ' : 'FAIL', i, 'visible after clicks', log.join(' '), '| after 7 fast clicks', mash, '| state held', still);
  }
}));
await b.close(); console.log(bad ? `${bad} problems` : 'all good'); process.exit(bad ? 1 : 0);
