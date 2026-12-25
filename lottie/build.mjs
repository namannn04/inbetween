// Writes every scene to public/lottie/*.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import * as scenes from './scenes.mjs';
import { existsSync } from 'node:fs';
const out = new URL('../public/lottie/', import.meta.url);
mkdirSync(out, { recursive: true });
const all = { ...scenes };
for (const f of ['more', 'icons', 'emails']) if (existsSync(new URL(`./${f}.mjs`, import.meta.url))) Object.assign(all, await import(`./${f}.mjs`));
const sizes = {};
for (const c of Object.values(all)) {
  const s = JSON.stringify(c.json);
  if (/NaN|null/.test(s)) throw new Error(`${c.nm} has a bad number`);
  writeFileSync(new URL(`${c.nm}.json`, out), s);
  sizes[c.nm] = { kb: +(s.length / 1024).toFixed(1), gz: +(gzipSync(s).length / 1024).toFixed(1), frames: c.op, v: createHash('md5').update(s).digest('hex').slice(0, 8) };
}
writeFileSync(new URL('../src/sizes.json', import.meta.url), JSON.stringify(sizes, null, 1));
console.table(sizes);
