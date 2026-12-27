// 브라우저 안에서 실행하는 측정 함수. check*.mjs가 함께 쓴다.
export function measure() {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const small = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (!vis(e) || !['SCRIPT', 'STYLE'].every(t => e.tagName !== t) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    let px = parseFloat(getComputedStyle(e).fontSize);
    if (e.closest('svg')) { const m = e.getScreenCTM?.(); px *= m ? Math.hypot(m.c, m.d) : 1; }
    if (e.closest('.diagnostic-copy') && px < 16.95) small.push('본문 ' + px + ':' + e.textContent.trim().slice(0, 20));
    if (px < 14.95) small.push(px.toFixed(1) + ':' + e.textContent.trim().slice(0, 20));
  }
  const overlaps = [], outside = [];
  for (const svg of document.querySelectorAll('svg')) {
    const b = svg.getBoundingClientRect();
    const t = [...svg.querySelectorAll('text')].filter(vis).map(e => ({ t: e.textContent.trim(), r: e.getBoundingClientRect() })).filter(x => x.t);
    for (const { t: s, r } of t) if (r.left < b.left - 2 || r.right > b.right + 2 || r.top < b.top - 4 || r.bottom > b.bottom + 4) outside.push(s);
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const p = t[i].r, q = t[j].r, x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (x > 3 && y > Math.min(p.height, q.height) * .3) overlaps.push(t[i].t + ' × ' + t[j].t);
    }
  }
  const clipped = [...document.querySelectorAll('body *')].filter(e => vis(e) && !e.closest('svg') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && getComputedStyle(e).display !== 'inline').map(e => e.tagName + '.' + e.className);
  const targets = [...document.querySelectorAll('button')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map(e => e.textContent.trim() || e.ariaLabel);
  const panel = document.querySelector('.stage')?.lastElementChild;
  const big = [...document.querySelectorAll('svg')].sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0]?.getBoundingClientRect();
  return { small, overlaps, outside, clipped, targets, overflow: document.documentElement.scrollWidth - innerWidth,
    text: document.body.innerText.replace(/\s+/g, ' '), stage: big && [Math.round(big.left), Math.round(big.top + scrollY), Math.round(big.width), Math.round(big.height)],
    docH: document.documentElement.scrollHeight, panelBottom: panel ? Math.round(panel.getBoundingClientRect().bottom + scrollY) : 0,
    scrolls: [...document.querySelectorAll('.stage *')].filter(e => e.clientHeight && e.scrollHeight > e.clientHeight + 2 && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY)).map(e => e.className), vh: innerHeight };
}

// 글자 대비 4.5:1 미만인 글자 목록
export const lowContrast = () => {
      const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), L = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
      const res = [];
      for (const e of document.querySelectorAll('body *')) {
        if (![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()) || /SCRIPT|STYLE|OPTION/.test(e.tagName) || e.disabled) continue;
        const q = e.getBoundingClientRect(); if (!q.width || getComputedStyle(e).visibility === 'hidden') continue;
        const fg = rgb(e.closest('svg') ? getComputedStyle(e).fill : getComputedStyle(e).color); let bg;
        if (e.closest('svg')) for (const x of e.closest('svg').querySelectorAll('rect')) { const t = x.getBoundingClientRect(), f = rgb(getComputedStyle(x).fill); if (f.length >= 3 && f[3] !== 0 && t.left <= q.left + 1 && t.right >= q.right - 1 && t.top <= q.top + 4 && t.bottom >= q.bottom - 4) bg = f; }
        for (let a = e.closest('svg') ?? e; !bg && a; a = a.parentElement) { const f = rgb(getComputedStyle(a).backgroundColor); if (f.length === 3 || f[3] === 1) bg = f; }
        const [x, y] = [L(fg), L(bg)].sort((m, n) => n - m), c = (x + .05) / (y + .05); if (c < 4.5) res.push(c.toFixed(2) + ' ' + e.textContent.trim().slice(0, 24));
      } return res; };
