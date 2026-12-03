// B3-2 concept map Phase A — fixed layout generator (review draft, not production code).
// Writes `layout` into content/mission-stories/main-m06/concept-map-draft-v0.1.json and prints
// crossing / card pass-through checks. Run: node reports/b32-concept-map-plan/layout.mjs
// Same approach as reports/b41-concept-map-c2/layout.mjs (B4-1, approved).
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../../content/mission-stories/main-m06/concept-map-draft-v0.1.json', import.meta.url);
const data = JSON.parse(readFileSync(file, 'utf8'));

const W = 196, H = 74;
// Columns follow the story hub: Git left · Python centre · external AI right, with the two
// connecting layers (operating system, HTTP API) in between. 사용자 sits above Python as in the hub.
const col = { g1: 40, g2: 296, o: 566, p1: 846, p2: 1122, h: 1402, a: 1672 };
const row = { rt: 40, r0: 200, r1: 320, r2: 440, r3: 560, r4: 680 };
const grid = {
  N05: 'g1 r0', N06: 'g1 r2', N07: 'g1 r4',
  N03: 'g2 r1', N01: 'g2 r2', N04: 'g2 r3',
  N08: 'o r0', N10: 'o r1', N09: 'o r2', N11: 'o r4',
  N12: 'p1 r0', N15: 'p1 r1', N13: 'p1 r2', N14: 'p1 r3',
  N16: 'p2 r0', N17: 'p2 r1', N18: 'p2 r2', N19: 'p2 r3', N20: 'p2 r4',
  N21: 'h r0', N23: 'h r1', N22: 'h r2', N24: 'h r3', N25: 'h r4',
  N28: 'a r0', N27: 'a r1', N26: 'a r2', N29: 'a r3', N30: 'a r4',
  N31: 'p1 rt',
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

// Vertical lanes in the gaps between columns (map units). Card edge + 10 is where a line starts.
const lane = {
  gArea: 270,                          // g1 | g2 — diff commands to the three areas
  gOs1: 516, gOs2: 534, gOs3: 552,     // g2 | o  — Git program to the OS layer
  oPy: 812,                            // o | p1  — OS layer to subprocess
  py1: 1062, py2: 1080, py3: 1098,     // p1 | p2
  pyH0: 1340, pyH1: 1358, pyH2: 1376,  // p2 | h
  hA1: 1620, hA2: 1640,                // h | a
  aOut1: 1890, aOut2: 1912,            // right of the AI column
  bottom: row.r4 + H + 26,             // below the last card row
  top: row.rt + H / 2,                 // above the column regions, level with 사용자
};

const routes = {
  // Git: each diff command sits between the two areas it compares.
  R09: [left('N03', 22), [lane.gArea, P('N03').y + 22], [lane.gArea, P('N05').y + 52], right('N05', 52)],
  R08: [left('N03', 54), [lane.gArea, P('N03').y + 54], [lane.gArea, P('N06').y + 22], right('N06', 22)],
  R11: [left('N04', 22), [lane.gArea, P('N04').y + 22], [lane.gArea, P('N06').y + 54], right('N06', 54)],
  R10: [left('N04', 54), [lane.gArea, P('N04').y + 54], [lane.gArea, P('N07').y + 37], right('N07', 37)],
  R35: [top('N01'), bottom('N03')],           // Git 포함 git diff
  R36: [bottom('N01'), top('N04')],           // Git 포함 git diff --cached
  // Git ↔ OS ↔ Python
  R02: [left('N08', 37), [lane.gOs1, P('N08').y + 37], [lane.gOs1, P('N01').y + 14], right('N01', 14)],
  R03: [right('N01', 37), [lane.gOs2, P('N01').y + 37], [lane.gOs2, P('N10').y + 37], left('N10', 37)],
  R06: [right('N01', 60), [lane.gOs3, P('N01').y + 60], [lane.gOs3, P('N11').y + 37], left('N11', 37)],
  R04: [bottom('N10'), top('N09')],
  R05: [right('N09'), left('N13')],
  R01: [left('N13', 16), [lane.oPy, P('N13').y + 16], [lane.oPy, P('N08').y + 37], right('N08', 37)],
  R07: [right('N11', 18), [lane.oPy, P('N11').y + 18], [lane.oPy, P('N13').y + 60], left('N13', 60)],
  R27: [left('N19', 50), [lane.py3, P('N19').y + 50], [lane.py3, P('N11').y + 56], right('N11', 56)],
  // Python
  R13: [bottom('N31', 170), top('N12', 170)], // right of the Python region label
  R14: [bottom('N13'), top('N14')],
  R15: [right('N15', 37), [lane.py1, P('N15').y + 37], [lane.py1, P('N14').y + 20], right('N14', 20)],
  R16: [right('N14', 46), [lane.py2, P('N14').y + 46], [lane.py2, P('N17').y + 37], left('N17', 37)],
  R28: [top('N20'), bottom('N19')],
  // Python ↔ HTTP
  R17: [right('N16', 14), left('N21', 14)],
  R18: [right('N17', 37), [lane.pyH0, P('N17').y + 37], [lane.pyH0, P('N21').y + 37], left('N21', 37)],
  R19: [right('N18', 20), [lane.pyH1, P('N18').y + 20], [lane.pyH1, P('N21').y + 60], left('N21', 60)],
  R20: [right('N18', 54), left('N22', 54)],
  R26: [left('N25', 20), [lane.pyH2, P('N25').y + 20], [lane.pyH2, P('N19').y + 37], right('N19', 37)],
  // Python ↔ external AI: below the HTTP column, never through it.
  R29: [bottom('N20'), [P('N20').x + W / 2, lane.bottom], [P('N30').x + W / 2, lane.bottom], bottom('N30')],
  // HTTP
  R21: [bottom('N23'), top('N22')],
  R22: [top('N24'), bottom('N22')],
  R23: [right('N22', 37), left('N26', 37)],
  R24: [left('N26', 14), [lane.hA1, P('N26').y + 14], [lane.hA1, P('N21').y + 37], right('N21', 37)], // API → JSON
  R25: [left('N26', 60), [lane.hA2, P('N26').y + 60], [lane.hA2, P('N25').y + 37], right('N25', 37)],
  // External AI
  R30: [top('N26'), bottom('N27')],
  R32: [bottom('N28'), top('N27')],
  R31: [right('N27', 37), [lane.aOut1, P('N27').y + 37], [lane.aOut1, P('N30').y + 20], right('N30', 20)],
  R33: [bottom('N29'), top('N30')],
  // 사람: along the top, then down the outer lane.
  R34: [right('N31', 37), [lane.aOut2, lane.top], [lane.aOut2, P('N30').y + 54], right('N30', 54)],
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
// The three technology axes share one top edge and one bottom edge so they read as columns.
const axes = ['git', 'os', 'python', 'http', 'ai'];
const top0 = Math.min(...axes.map(id => regions[id].y)), bottom0 = Math.max(...axes.map(id => regions[id].y + regions[id].height));
for (const id of axes) { regions[id].y = top0; regions[id].height = bottom0 - top0; }

const annotations = [];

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
function overlap([a, b], [c, d]) { // collinear overlap of two orthogonal segments
  if (a[0] === b[0] && c[0] === d[0] && a[0] === c[0]) return Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])) - Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])) > 0;
  if (a[1] === b[1] && c[1] === d[1] && a[1] === c[1]) return Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])) - Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])) > 0;
  return false;
}
for (const id of Object.keys(routes)) for (const [a, b] of segs(id)) if (a[0] !== b[0] && a[1] !== b[1]) throw new Error(`${id}: diagonal segment ${a} → ${b}`);
const rel = Object.fromEntries(data.relations.map(r => [r.id, r]));
const report = [], shared = [];
const list = Object.keys(routes);
for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
  const a = list[i], b = list[j];
  const supp = rel[a].importance !== 'core' || rel[b].importance !== 'core' ? ' (보충 표시 때만)' : '';
  if (segs(a).some(s => segs(b).some(t => cross(s, t)))) report.push(`${a} × ${b}${supp}`);
  if (segs(a).some(s => segs(b).some(t => overlap(s, t)))) shared.push(`${a} = ${b}${supp}`);
}
const through = [];
for (const id of list) for (const [a, b] of segs(id)) for (const [nid, p] of Object.entries(positions)) {
  if (nid === rel[id].from || nid === rel[id].to) continue;
  const x1 = Math.min(a[0], b[0]), x2 = Math.max(a[0], b[0]), y1 = Math.min(a[1], b[1]), y2 = Math.max(a[1], b[1]);
  if (x2 > p.x && x1 < p.x + p.width && y2 > p.y && y1 < p.y + p.height) through.push(`${id} through ${nid}`);
}
const width = Math.max(lane.aOut2 + 24, ...Object.values(regions).map(r => r.x + r.width)) + 24;
const height = Math.max(lane.bottom, ...Object.values(regions).map(r => r.y + r.height)) + 24;
data.layout = { width, height, positions, regions, routes, annotations };
writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
const core = data.nodes.filter(n => n.importance === 'core').length, coreRel = data.relations.filter(r => r.importance === 'core').length;
console.log(`layout ${width}x${height} · nodes ${data.nodes.length} (core ${core}) · relations ${data.relations.length} (core ${coreRel}) · contrasts ${data.contrasts.length}`);
console.log(`crossings: ${report.length ? report.join(', ') : 'none'}`);
console.log(`shared segments: ${shared.length ? shared.join(', ') : 'none'}`);
console.log(`routes through cards: ${through.length ? through.join(', ') : 'none'}`);
