// Share image: node scripts/og.mjs (dev server on 5199)
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto('http://127.0.0.1:5199/');
await p.addStyleTag({ content: '.bar,.hero-cta,.hire{display:none!important}#hero{min-height:100vh!important;padding-top:80px!important}.word{width:92%!important}' });
await p.waitForTimeout(2600); await p.screenshot({ path: 'public/og.png' }); await b.close();
