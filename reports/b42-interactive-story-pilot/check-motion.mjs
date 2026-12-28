// 전환 중간 프레임(test-results/motion-*.png)과 글자 대비 측정. 저장소 루트에서: node reports/b42-interactive-story-pilot/check-motion.mjs
import { lowContrast } from './measure.mjs';
import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { chromium } from '@playwright/test';
const url = pathToFileURL(path.resolve('prototypes/b42-deadlock-pilot/index.html')).href;
const b = await chromium.launch({ channel: 'chrome' });
async function motion([from, tag]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1200 } }); await p.goto(url + '#' + from); await p.waitForTimeout(900);
  await p.getByRole('button', { name: '다음 단계' }).click();
  for (let i = 0; i < 4; i++) { await p.screenshot({ path: `test-results/motion-${tag}-${i}.png` }); await p.waitForTimeout(120); }
}
async function contrast(theme) {
  const low = new Set(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
  for (const [n, k] of [[9, 7], [10, 7], [11, 5]]) for (let s = 1; s <= k; s++) {
    await p.goto('about:blank'); await p.goto(`${url}#${n}-${s}`); await p.waitForTimeout(750);
    const r = await p.evaluate(lowContrast);
    r.forEach(x => low.add(x));
  }
  console.log('대비 4.5 미만', theme, [...low].join(' | ') || '없음');
}
await Promise.all([motion(['11-1', 'axis']), motion(['10-1', 'edge']), contrast('dark'), contrast('light')]); await b.close();
