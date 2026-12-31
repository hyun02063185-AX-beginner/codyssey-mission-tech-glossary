import { R, T } from './kit.js';

// S03~S05, N1 공통 그림. 교육용 해시값 0~31을 버킷 수만큼 줄 세우면 나머지가 같은 수가 같은 열에 선다.
export const GX = 92, GW = 148.5;
export const cx = c => GX + c * GW + (GW - 8) / 2;
export const KIND = { cat: 'warn', dog: 'py', fox: 'ok' }, HASH = { cat: 19, dog: 27, fox: 19, k0: 0, k1: 1, k2: 2, k4: 4, k5: 5 };
export const keyChip = (k, x, y, w = 118, h = 38) => R(x - w / 2, y, w, h, KIND[k] ?? 'quiet', 8) + T(x, y + h / 2 + 7, KIND[k] ? `${k} · ${HASH[k]}` : HASH[k], 'sub m b');
// 줄 세운 해시값: marks = {수: 종류}, col = 강조할 열
export function grid(y, marks, col) {
  let s = '';
  if (col !== undefined) s += R(GX + col * GW - 4, y - 6, GW, 4 * 38 + 6, 'quiet', 8);
  for (let v = 0; v < 32; v++) {
    const c = v % 8, yy = y + (v >> 3) * 38, k = marks[v];
    if (k) s += R(cx(c) - 32, yy, 64, 32, k, 8);
    s += T(cx(c), yy + 23, v, `sub m ${k ? 'b' : 'mut'}`);
  }
  return s;
}
export const slots = (y, h, n = 8, cls = () => 'box', from = 0) => Array.from({ length: n }, (_, c) =>
  R(GX + c * GW, y, GW - 8, h, cls(c + from)) + T(GX + c * GW + 10, y + 22, c + from, 'sub mut')).join('');
