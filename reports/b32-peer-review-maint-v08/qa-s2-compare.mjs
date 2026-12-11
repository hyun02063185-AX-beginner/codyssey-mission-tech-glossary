// B3-2 v0.8 S2 QA — P panel comparison figure (.v08-compare): text overlap and clipping at 9 widths. Needs the v0.8 dev server on 5196 (see qa-s2.mjs).
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/package.json');
const { chromium } = require('playwright');
const out = 'reports/b32-peer-review-maint-v08/qa-s2-captures/';
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 720], [1100, 800], [1000, 720], [900, 800], [700, 800], [390, 844], [360, 800]]) for (const id of ['git-result', 'http-response']) {
  const c = await b.newContext({ viewport: { width: w, height: h } });
  const p = await c.newPage();
  await p.goto(`http://127.0.0.1:5196/#/missions/main-M06/story?unit=${id}`);
  await p.waitForSelector('.v07-story h1'); await p.keyboard.press('p'); await p.waitForTimeout(400);
  const fig = p.locator('#v07-explanation .v08-compare');
  await fig.scrollIntoViewIfNeeded();
  await fig.screenshot({ path: `${out}cmp-${id}-${w}.png` });
  // overlap test: any two text-bearing leaf elements whose boxes intersect
  const r = await fig.evaluate(el => {
    const leaves = [...el.querySelectorAll('*')].filter(n => n.children.length === 0 && n.textContent.trim()).map(n => ({ t: n.textContent.trim().slice(0, 20), b: n.getBoundingClientRect() }));
    const hits = [];
    for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
      const a = leaves[i].b, d = leaves[j].b, x = Math.min(a.right, d.right) - Math.max(a.left, d.left), y = Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top);
      if (x > 2 && y > 2) hits.push(`${leaves[i].t} ⨯ ${leaves[j].t}`);
    }
    const fr = el.getBoundingClientRect(); const clipped = [...el.querySelectorAll('*')].filter(n => n.children.length === 0 && n.textContent.trim() && (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== 'visible' || n.getBoundingClientRect().right > fr.right + 1 || n.getBoundingClientRect().left < fr.left - 1)).map(n => n.textContent.trim().slice(0, 20)); const over = clipped.length;
    return { width: Math.round(el.getBoundingClientRect().width), hits, over, clipped };
  });
  console.log(`${w} ${id}: figure ${r.width}px, overlaps ${r.hits.length}${r.hits.length ? ' → ' + r.hits.slice(0, 3).join(' | ') : ''}, clipped ${r.over}${r.over ? ' → ' + r.clipped.slice(0, 3).join(' | ') : ''}`);
  await c.close();
}
await b.close();
