// Renders the email headers to GIF: every 3rd frame (20 fps), 600px wide.
// Needs Chrome and ffmpeg. FFMPEG=/path/to/ffmpeg node scripts/gifs.mjs
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const ff = process.env.FFMPEG || 'ffmpeg';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const lib = readFileSync('node_modules/lottie-web/build/player/lottie_svg.min.js', 'utf8');
await Promise.all(['email-welcome', 'email-shipping', 'email-reset'].map(async (name) => {
  const d = JSON.parse(readFileSync(`public/lottie/${name}.json`));
  const dir = mkdtempSync(join(tmpdir(), 'gif-'));
  const p = await b.newPage({ viewport: { width: 600, height: 320 } });
  await p.setContent('<body style="margin:0"><div id="c" style="width:600px;height:320px"></div></body>');
  await p.addScriptTag({ content: lib });
  await p.evaluate((d) => { window.a = lottie.loadAnimation({ container: document.getElementById('c'), animationData: d, autoplay: false }); }, d);
  let n = 0;
  for (let f = 0; f < d.op; f += 3) {
    await p.evaluate((f) => window.a.goToAndStop(f, true), f);
    await p.screenshot({ path: join(dir, `${String(n++).padStart(4, '0')}.png`) });
  }
  const out = `public/email/${name.replace('email-', '')}.gif`;
  execFileSync(ff, ['-y', '-loglevel', 'error', '-framerate', '20', '-i', join(dir, '%04d.png'), '-filter_complex', 'split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', out]);
  rmSync(dir, { recursive: true });
  console.log(out, n, 'frames', (statSync(out).size / 1024).toFixed(0), 'KB');
}));
await b.close();
