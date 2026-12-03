// B4-1 concept map C2 — fixed layout generator (review draft, not production code).
// Writes `layout` into content/mission-stories/main-m07/concept-map-c2-draft.json and
// prints a crossing report. Run: node reports/b41-concept-map-c2/layout.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../../content/mission-stories/main-m07/concept-map-c2-draft.json', import.meta.url);
const data = JSON.parse(readFileSync(file, 'utf8'));

const W = 206, H = 76;
const col = { c1: 40, c2: 296, c3: 552, c4: 808, c5: 1124, c6: 1414, c7: 1670 };
const row = { r1: 70, r2: 260, r3: 440, r4: 620 };
// Grid: rows are regions' bands; the two centers (N14 Agent, N15 monitor.sh) share row r2
// with Health Check between them.
const grid = {
  N05: 'c1 r1', N01: 'c2 r1', N03: 'c3 r1', N02: 'c4 r1', N04: 'c5 r1',
  N12: 'c1 r2', N13: 'c2 r2', N14: 'c3 r2', N16: 'c4 r2', N15: 'c5 r2', N17: 'c6 r2', N18: 'c7 r2',
  N11: 'c1 r3', N10: 'c2 r3', N06: 'c3 r3', N20: 'c5 r3', N19: 'c6 r3',
  N09: 'c1 r4', N08: 'c2 r4', N07: 'c3 r4', N22: 'c5 r4', N21: 'c6 r4', N23: 'c7 r4',
};
const positions = Object.fromEntries(Object.entries(grid).map(([id, cell]) => {
  const [c, r] = cell.split(' ');
  return [id, { x: col[c], y: row[r], width: W, height: H }];
}));
const P = id => positions[id];
const right = (id, dy = H / 2) => [P(id).x + W + 10, P(id).y + dy];
const left = (id, dy = H / 2) => [P(id).x - 10, P(id).y + dy];
const top = (id, dx = W / 2) => [P(id).x + dx, P(id).y - 10];
const bottom = (id, dx = W / 2) => [P(id).x + dx, P(id).y + H + 10];

// Lanes between card blocks (map units).
const lane = {
  aboveR2: 200,            // between ① and ③/④
  belowR2: 378,            // corridor between ③ and ②
  keyCorridor: 392,        // supplementary 키 파일 → Agent
  gapC4C5a: 1060,          // R12 into monitor.sh
  gapC4C5b: 1085,          // 파일 권한 trunk to monitor.sh / monitor.log
  gapC5C6a: 1360,          // cron into monitor.sh
  gapC5C6b: 1385,          // monitor.sh → 종료 코드
  belowR4: 748,            // 파일 권한 trunk under ②
  belowR4supp: 728,        // systemd → logrotate
};

const routes = {
  R01: [left('N04'), right('N02')],
  R02: [right('N03'), left('N02')],
  R03: [right('N01'), left('N03')],
  R04: [top('N14', 138), bottom('N03', 138)],
  R15: [top('N16', 42), [P('N16').x + 42, lane.aboveR2], [P('N03').x + 186, lane.aboveR2], bottom('N03', 186)],
  R19: [top('N15'), bottom('N04')],
  R13: [left('N15', 22), right('N16', 22)],
  R14: [left('N16', 38), right('N14', 38)],
  R17: [right('N15', 30), left('N17', 30)],
  R18: [left('N18'), right('N17')],
  R09: [right('N12'), left('N13')],
  R10: [right('N13'), left('N14')],
  R20: [bottom('N15'), top('N20')],
  R16: [right('N15', 52), [lane.gapC5C6b, P('N15').y + 52], [lane.gapC5C6b, P('N19').y + 30], left('N19', 30)],
  R23: [left('N21', 30), [lane.gapC5C6a, P('N21').y + 30], [lane.gapC5C6a, P('N15').y + 74 - 0], right('N15', 74 - 0)],
  R24: [top('N22'), bottom('N20')],
  R12: [bottom('N12'), [P('N12').x + W / 2, lane.belowR2], [lane.gapC4C5a, lane.belowR2], [lane.gapC4C5a, P('N15').y + 54], left('N15', 54)],
  R11: [top('N06'), bottom('N14')],
  R05: [top('N07'), bottom('N06')],
  R08: [right('N10'), left('N06')],
  R06: [left('N07'), right('N08')],
  R07: [left('N08'), right('N09')],
  R21: [bottom('N08'), [P('N08').x + W / 2, lane.belowR4], [lane.gapC4C5b, lane.belowR4], [lane.gapC4C5b, P('N15').y + 70], left('N15', 70)],
  R22: [bottom('N08'), [P('N08').x + W / 2, lane.belowR4], [lane.gapC4C5b, lane.belowR4], [lane.gapC4C5b, P('N20').y + 38], left('N20', 38)],
  R25: [left('N01'), right('N05')],
  R26: [top('N08', 34), [P('N08').x + 34, P('N11').y + H + 44], [P('N11').x + W / 2, P('N11').y + H + 44], bottom('N11')],
  R27: [top('N11', 60), [P('N11').x + 60, lane.keyCorridor], [P('N14').x + 38, lane.keyCorridor], bottom('N14', 38)],
  R28: [bottom('N23'), [P('N23').x + W / 2, lane.belowR4supp], [P('N22').x + 150, lane.belowR4supp], bottom('N22', 150)],
};

const pad = { side: 22, top: 40, bottom: 16 };
function regionBox(ids) {
  const ps = ids.map(P);
  const x = Math.min(...ps.map(p => p.x)) - pad.side, y = Math.min(...ps.map(p => p.y)) - pad.top;
  const x2 = Math.max(...ps.map(p => p.x + p.width)) + pad.side, y2 = Math.max(...ps.map(p => p.y + p.height)) + pad.bottom;
  return { x, y, width: x2 - x, height: y2 - y };
}
const byRegion = id => data.nodes.filter(n => n.region === id).map(n => n.id);
const regions = Object.fromEntries(data.regions.map(r => [r.id, regionBox(byRegion(r.id))]));

const annotations = [
  { x: P('N14').x + 4, y: P('N14').y - 10, title: '관찰 대상', caption: '' },
  { x: P('N15').x + 4, y: P('N15').y - 10, title: '관찰 주체', caption: '' },
];

// --- checks -------------------------------------------------------------------------------
const ids = new Set(data.relations.map(r => r.id));
for (const id of ids) if (!routes[id]) throw new Error(`missing route ${id}`);
for (const id of Object.keys(routes)) if (!ids.has(id)) throw new Error(`route for unknown relation ${id}`);
for (const n of data.nodes) if (!positions[n.id]) throw new Error(`missing position ${n.id}`);
const segs = id => routes[id].slice(1).map((p, i) => [routes[id][i], p]);
function cross([a, b], [c, d]) { // orthogonal segments only
  const h1 = a[1] === b[1], h2 = c[1] === d[1];
  if (h1 === h2) return false;
  const [h, v] = h1 ? [[a, b], [c, d]] : [[c, d], [a, b]];
  const y = h[0][1], x = v[0][0];
  const inX = x > Math.min(h[0][0], h[1][0]) && x < Math.max(h[0][0], h[1][0]);
  const inY = y > Math.min(v[0][1], v[1][1]) && y < Math.max(v[0][1], v[1][1]);
  return inX && inY;
}
const rel = Object.fromEntries(data.relations.map(r => [r.id, r]));
const report = [];
const list = Object.keys(routes);
for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
  const a = list[i], b = list[j];
  if (segs(a).some(s => segs(b).some(t => cross(s, t)))) {
    const supp = rel[a].importance !== 'core' || rel[b].importance !== 'core';
    report.push(`${a} × ${b}${supp ? ' (보충 표시 때만)' : ''}`);
  }
}
// Route segments must not pass through any card other than their endpoints.
const through = [];
for (const id of list) for (const [a, b] of segs(id)) for (const [nid, p] of Object.entries(positions)) {
  if (nid === rel[id].from || nid === rel[id].to) continue;
  const x1 = Math.min(a[0], b[0]), x2 = Math.max(a[0], b[0]), y1 = Math.min(a[1], b[1]), y2 = Math.max(a[1], b[1]);
  if (x2 > p.x && x1 < p.x + p.width && y2 > p.y && y1 < p.y + p.height) through.push(`${id} through ${nid}`);
}
const width = Math.max(...Object.values(regions).map(r => r.x + r.width)) + 18;
const height = Math.max(lane.belowR4 + 30, ...Object.values(regions).map(r => r.y + r.height + 18));
data.layout = { width, height, positions, regions, routes, annotations };
writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(`layout ${width}x${height} · nodes ${data.nodes.length} · relations ${data.relations.length}`);
console.log(`crossings: ${report.length ? report.join(', ') : 'none'}`);
console.log(`routes through cards: ${through.length ? through.join(', ') : 'none'}`);
