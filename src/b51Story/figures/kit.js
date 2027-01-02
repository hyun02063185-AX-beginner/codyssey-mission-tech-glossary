// B5-1 그림이 함께 쓰는 SVG 조각. 글자와 선의 모양은 b51Story.css의 .fig가 정한다.
export const R = (x, y, w, h, c, r = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
export const T = (x, y, s, c = 'sub') => `<text x="${x}" y="${y}" class="${c}">${s}</text>`;
export const O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
// kind: ink | py | ok | warn, ends: 'end' | 'both' | ''
export const L = (d, kind = 'ink', ends = 'end', extra = '') =>
  `<path d="${d}" class="l-${kind} ${extra}"${ends ? ` marker-end="url(#a-${kind})"` : ''}${ends === 'both' ? ` marker-start="url(#a-${kind})"` : ''}/>`;
export const COLORS = { ink: '--presentation-muted', py: '--presentation-python', ok: '--presentation-app', warn: '--presentation-real' };
export const DEFS = '<defs>' + Object.entries(COLORS).map(([k, v]) =>
  `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(${v})"/></marker>`).join('') + '</defs>';
export const SRC = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1/blob/e7492be938d9c83fa8f1149cc2336fe599488c18/';
export const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
// 한 화면에 그림이 여럿이어도 화살촉의 id가 겹치지 않게 한다.
export const scopeMarkers = (id, svg) => svg.replace(/(id="|url\(#)a-/g, '$1' + id + '-a-');
/** 가운데에 글자가 있는 상자 */
export const B = (x, y, w, h, s, c = 'box', t = 'key', r = 10) => R(x, y, w, h, c, r) + T(x + w / 2, y + h / 2 + (t.startsWith('result') ? 10 : 8), s, t + ' m');
