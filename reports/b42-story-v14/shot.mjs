// 시안 빠른 캡처: node shot.mjs <repoWithNodeModules> <url> <out.png> <w> <h> [fullPage]
import { createRequire } from 'node:module'; import path from 'node:path';
const require = createRequire(path.join(process.argv[2], 'package.json'));
const { chromium } = require('@playwright/test');
const [, , , url, out, w, h, full] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => console.error('PAGEERROR', e.message));
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
await p.screenshot({ path: out, fullPage: full === '1' }); await b.close();
