// Contact sheet: node scripts/sheet.mjs out.png name[,name] [frames]
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [out, names, n = 6] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1500, height: 800 } });
const lib = readFileSync('node_modules/lottie-web/build/player/lottie_svg.min.js', 'utf8');
await p.setContent('<body style="margin:0;background:#EDEBFA"></body>');
await p.addScriptTag({ content: lib });
const data = names.split(',').map((x) => JSON.parse(readFileSync(`public/lottie/${x}.json`)));
await p.evaluate(([data, n]) => {
  for (const d of data) {
    const row = document.createElement('div'); row.style.cssText = 'display:flex'; document.body.append(row);
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'); const w = 1500 / n; c.style.cssText = `width:${w}px;height:${w * d.h / d.w}px;outline:1px solid #ccc`; row.append(c);
      const a = lottie.loadAnimation({ container: c, animationData: structuredClone(d), autoplay: false }); a.goToAndStop((d.op * i) / n, true);
    }
  }
}, [data, +n]);
await p.screenshot({ path: out, fullPage: true });
await b.close();
