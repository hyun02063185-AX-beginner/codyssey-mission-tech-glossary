// Finds visible text whose colour contrast against its effective background is < 3:1.
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://127.0.0.1:4174';
const screens = (process.argv[3] ?? '').split(',').filter(Boolean);
const browser = await chromium.launch();
const all = [];
for (const theme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(t => localStorage.setItem('codyssey-presentation-theme', t), theme);
  const page = await ctx.newPage();
  for (const s of screens) {
    await page.goto(`${base}/#/missions/main-M08/story${s === 'intro' ? '' : '?screen=' + s}`);
    await page.waitForSelector('h1'); await page.waitForTimeout(100);
    const end = page.getByRole('button', { name: /끝으로/ });
    for (let i = 0; i < await end.count(); i++) if (await end.nth(i).isEnabled()) await end.nth(i).click();
    const res = await page.evaluate(() => {
      const parse = c => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
      const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
      const bg = el => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if ((c[3] ?? 1) > .5) return c; } return [255, 255, 255]; };
      const out = [];
      const root = document.querySelector('.b42-story') ?? document.body;
      for (const el of root.querySelectorAll('*')) {
        const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        if (!own || !el.getClientRects().length || el.closest('details:not([open]) > :not(summary)')) continue;
        const s = getComputedStyle(el);
        if (s.visibility === 'hidden' || +s.opacity === 0) continue;
        const isSvg = el instanceof SVGElement;
        let fg = parse(isSvg ? s.fill : s.color);
        if (isSvg && s.fill === 'none') continue;
        const op = +s.opacity * (fg[3] ?? 1);
        const b = bg(el.closest('svg') ?? el);
        fg = fg.slice(0, 3).map((v, i) => v * op + b[i] * (1 - op));
        const L1 = lum(fg), L2 = lum(b);
        const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
        if (ratio < 3 && !el.closest('[disabled]')) out.push(`${ratio.toFixed(2)} <${el.tagName.toLowerCase()} class="${el.getAttribute('class') ?? ''}"> "${el.textContent.trim().slice(0, 40)}"`);
      }
      return [...new Set(out)];
    });
    if (res.length) all.push({ theme, s, res });
  }
  await ctx.close();
}
await browser.close();
for (const r of all) { console.log(r.theme, r.s); for (const x of r.res) console.log('   ', x); }
console.log('screens with low contrast:', all.length);
