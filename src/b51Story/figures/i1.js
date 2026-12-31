import { R, T, O, L } from './kit.js';

// V1 캐시 어사이드. 애플리케이션을 가운데 두어, 캐시와 원본 DB를 각각 직접 다룬다는 것을 보인다.
const REQ = [{ p: 'A', hit: 0, had: '', db: 1 }, { p: 'A', hit: 1, had: 'A', db: 1 }, { p: 'B', hit: 0, had: 'A', db: 2 }, { p: 'A', hit: 1, had: 'AB', db: 2 }];
const CX0 = 120, AX = 610, DBX = 1080;
const tok = (x, y, p, c) => (p === 'B' ? R(x - 19, y - 19, 38, 38, c, 6) : O(x, y, 20, c)) + (c === 'void' ? '' : T(x, y + 8, p, 'key m'));
export default {
  title: '반복되는 데이터 조회와 캐시',
  question: '같은 데이터를 여러 번 요청할 때, 매번 원본까지 가야 할까?',
  steps: ['시작', '요청 1 · A', '요청 2 · A', '요청 3 · B', '요청 4 · A'], height: 806,
  alt: '애플리케이션이 가운데에서 왼쪽 Redis 캐시와 오른쪽 원본 DB를 각각 사용한다. Miss이면 캐시 확인, 원본 조회, 캐시 저장의 세 가지 일을 하고 Hit이면 캐시 확인만 한다.',
  status: ['캐시는 비어 있다. 상품 A, A, B, A를 차례로 요청한다.',
    'A가 없다. 애플리케이션이 원본 DB를 조회하고, 받은 A를 캐시에 저장한 뒤 답한다.',
    '같은 A이다. 캐시 확인 한 번으로 답한다. 원본 DB는 조회하지 않는다.',
    'B는 처음 요청한 상품이다. 다시 세 가지 일을 한다.',
    '요청 4번 중 원본 DB를 조회한 것은 2번이다. 다시 요청한 A는 모두 캐시에서 답했다.'],
  caution: 'Redis가 원본 DB에 대신 물어보지 않는다. Redis는 "없다"고만 답하고, 조회와 저장은 애플리케이션이 한다.',
  source: '교육용 예시 · 상품과 요청 순서는 설명을 위해 정했다. 횟수를 비교하며 속도를 잰 값이 아니다.',
  detail: '<h3>캐시가 해결해야 할 것</h3><ol><li>데이터가 많아져도 빨리 찾아야 한다.</li><li>메모리 용량이 차면 지울 것을 정해야 한다.</li><li>원본이 바뀌면 복사본이 낡으므로 유효 기간이 필요하다.</li></ol>',
  evidence: '<p>교육용 예시. 흐름은 <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside">Cache-Aside pattern</a>과 같다.</p>',
  render(step) {
    let s = R(CX0 - 110, 4, 220, 60, 'py') + T(CX0, 42, 'Redis 캐시', 'key m') + R(AX - 120, 4, 240, 60, 'box') + T(AX, 42, '애플리케이션', 'key m');
    s += `<path d="M${DBX - 95} 15v40c0 13 190 13 190 0v-40" class="box"/><ellipse cx="${DBX}" cy="15" rx="95" ry="10" class="box"/>` + T(DBX, 48, '원본 DB', 'key m');
    s += [CX0, AX, DBX].map(x => `<path d="M${x} 68V660" class="ln"/>`).join('');
    s += T(1272, 90, '조회 누계', 'sub e mut');
    REQ.forEach((r, i) => {
      const y = 100 + i * 140, on = i < step, now = i === step - 1, k = r.hit ? 'ok' : 'warn';
      if (now) s += R(0, y, 1280, 134, 'area', 14) + `<path d="M${CX0} ${y}V${y + 134}M${AX} ${y}V${y + 134}M${DBX} ${y}V${y + 134}" class="ln"/>`;
      if (!on) { s += tok(AX, y + 67, r.p, 'pend'); return; }
      const left = CX0 + 82, a = AX - 30, y1 = y + (r.hit ? 70 : 36), y3 = y + 106;
      s += L(`M${a} ${y1}H${left}`, k, 'both') + T((left + a) / 2, y1 - 10, r.hit ? `① ${r.p} 확인 → 있음` : `① ${r.p} 확인 → 없음`, 'sub m b');
      if (r.hit) s += T((AX + DBX) / 2 + 10, y + 74, '원본 DB를 조회하지 않는다', 'sub m mut');
      else s += L(`M${AX + 30} ${y + 70}H${DBX - 16}`, k, 'both') + T((AX + DBX) / 2 + 10, y + 58, `② ${r.p} 조회`, 'sub m b') + O(DBX, y + 70, 12, 'solid-warn')
        + L(`M${a} ${y3}H${left}`, k) + T((left + a) / 2, y3 - 10, `③ ${r.p} 저장`, 'sub m b');
      s += R(CX0 - 78, y + 10, 156, 114, 'box') + T(CX0, y + 38, r.hit ? '✓ Hit' : 'Miss', `key m ${r.hit ? 'c-ok' : 'c-warn'}`);
      ['A', 'B'].forEach((p, j) => { const had = r.had.includes(p), add = !r.hit && r.p === p; s += tok(CX0 - 34 + j * 68, y + 84, p, add ? 'warn' : had && r.hit && r.p === p ? 'ok' : had ? 'quiet' : 'void'); });
      s += tok(AX, y + 67, r.p, k) + T(1272, y + 77, `${r.db}회`, `result e${now ? '' : ' mut'}`);
    });
    const n = [step, step ? REQ[step - 1].db : 0];
    s += R(0, 676, 1280, 124, 'area', 14) + T(24, 710, '원본 DB 조회 횟수', 'key');
    ['캐시가 없다면', '캐시가 있으면'].forEach((t, j) => {
      const x = 40 + j * 620; s += T(x, 765, t, 'sub');
      for (let i = 0; i < 4; i++) s += O(x + 160 + i * 52, 759, 18, i < n[j] ? (j ? 'solid-py' : 'solid-warn') : 'void');
      s += T(x + 370, 769, `${n[j]}회`, 'result');
    });
    return s;
  },
};
