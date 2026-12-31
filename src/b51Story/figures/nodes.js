import { R, T, L } from './kit.js';

// N2, N3, S06 공통 그림. 노드는 항상 같은 자리에 두고 참조와 연결선만 바꾼다.
export const CW = 234, CH = 84;
export const size = n => n.length > 1 ? [104, 48] : [CW, CH];
export const fieldsOf = order => { const all = ['head', ...order, 'tail']; return Object.fromEntries(all.map((n, i) => [n, [all[i - 1] ?? null, all[i + 1] ?? null]])); };
export function edge(P, a, b) { // a의 테두리에서 b를 향하는 점
  const [w, h] = size(a), [vw, vh] = size(b), x = P[a][0] + w / 2, y = P[a][1] + h / 2, dx = P[b][0] + vw / 2 - x, dy = P[b][1] + vh / 2 - y;
  const t = Math.min((w / 2 + 5) / Math.abs(dx || 1e-6), (h / 2 + 5) / Math.abs(dy || 1e-6));
  return [x + dx * t, y + dy * t];
}
export function link(P, a, b, kind = 'ink', cut = false) {
  let d, m;
  if ([a, b].sort().join('') === 'AC') { // B 위로 넘어가는 선
    const x1 = P.A[0] + CW * .6, x2 = P.C[0] + CW * .5, y1 = P.A[1] - 5, y2 = P.C[1] - 5, top = Math.min(P.A[1], P.B[1]) - 62;
    d = `M${x1} ${y1}C${x1 + 70} ${top} ${x2 - 30} ${top} ${x2} ${y2}`; m = [(x1 + x2) / 2, top + 22];
  } else { const p = edge(P, a, b), q = edge(P, b, a); d = `M${p}L${q}`; m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
  return L(d, kind, cut ? '' : 'both', cut ? 'dash' : '') + (cut ? T(m[0], m[1] + 8, '✕', 'key m mut') : '');
}
// changed: 'D.prev' 같은 이름의 모음, blank: 필드 값을 아직 보이지 않음
export function card(P, n, f, { cls = 'box', changed = [], blank = false } = {}) {
  const [x, y] = P[n], [w, h] = size(n);
  if (n.length > 1) return R(x, y, w, h, 'quiet') + T(x + w / 2, y + 31, n, 'code m mut');
  let s = R(x, y, w, h, cls);
  [['prev', f?.[0]], ['data', n], ['next', f?.[1]]].forEach(([t, v], i) => {
    const mid = x + 39 + i * 78, hot = changed.includes(`${n}.${t}`);
    if (hot) s += R(x + i * 78 + 5, y + 32, 68, 45, 'ok', 6);
    if (i) s += `<path d="M${x + i * 78} ${y}V${y + h}" class="ln"/>`;
    s += T(mid, y + 25, t, 'ev m mut') + (i === 1 ? T(mid, y + 66, v, 'result m') : T(mid, y + 63, blank ? '' : v ?? '없음', `sub m b${hot ? ' c-ok' : ''}`));
  });
  return s;
}
export const strip = (order, x, y, w, hot, label) => [...order].map((n, i) => (i ? L(`M${x + i * w - 22} ${y + 23}H${x + i * w - 4}`) : '') + R(x + i * w, y, w - 26, 46, hot(n), 8) + T(x + i * w + (w - 26) / 2, y + 31, n, 'key m')).join('') + (label ? T(x, y - 14, label, 'sub mut') : '');
