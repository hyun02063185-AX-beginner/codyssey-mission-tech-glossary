// 시안 공용 crud.js(장면 4 · 7)의 runCrud 가 src/b32Story/restCrudV06.ts 와 같게 동작하는지 무작위 순서로 대조한다.
// 실행 (저장소 루트, Node 24 — .ts 타입 제거 실행): node reports/b32-rest-visual-r1/verify-crud-port.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
const html = fs.readFileSync('reports/b32-rest-visual-r1/mockup/crud.js', 'utf8');
const code = html.slice(html.indexOf('const statusText'), html.indexOf('const memoTargets')) + '\nexport { runCrud, initialStore };';
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'crud-')), 'mock.mjs');
fs.writeFileSync(tmp, code);
const ts = await import(pathToFileURL(path.resolve('src/b32Story/restCrudV06.ts')).href);
const js = await import(pathToFileURL(tmp).href);
const lesson = { memos: [{ id: 1, text: '실습 메모: AI가 작성한 초안은 사람이 검토한다.', done: false }, { id: 2, text: '커밋 전에 git diff 확인', done: false }], nextId: 3 };
const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], targets = ['collection', 1, 2, 3, 99];
const payloads = [undefined, {}, { text: 'a' }, { text: '' }, { text: '  ' }, { done: true }, { done: false }, { text: 'b', done: true }, { done: 'x' }, { text: 5 }];
let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
let checks = 0, diffs = 0;
for (let run = 0; run < 3000; run++) {
  let a = ts.initialStore(lesson), b = js.initialStore();
  for (let k = 0; k < 8; k++) {
    const m = methods[rnd(5)], t = targets[rnd(5)], p = payloads[rnd(payloads.length)];
    const r1 = ts.runCrud(a, m, t, p), r2 = js.runCrud(b, m, t, p);
    checks++; if (JSON.stringify(r1) !== JSON.stringify(r2)) diffs++;
    a = r1.store; b = r2.store;
  }
}
console.log(`runCrud 대조 ${checks}회 · 차이 ${diffs}`);
process.exit(diffs ? 1 : 0);
