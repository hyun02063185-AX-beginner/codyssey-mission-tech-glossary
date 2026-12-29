// V1 Redis 캐시의 효과. 요청이 지나간 길의 길이가 Hit와 Miss의 차이를 보인다.
const REQ = [
  { p: 'A', hit: false, before: [], db: 1 }, { p: 'A', hit: true, before: ['A'], db: 1 },
  { p: 'B', hit: false, before: ['A'], db: 2 }, { p: 'A', hit: true, before: ['A', 'B'], db: 2 },
];
const SX = 130, RX = 610, DX = 1040;
const token = (x, y, p, c) => (p === 'A' ? O(x, y, 21, c) : R(x - 20, y - 20, 40, 40, c, 6)) + T(x, y + 8, p, 'key m');
mount({
  id: 'V1', part: 'B5-1 미션 스토리', pos: '도입 1 / 3', place: '도입 · 왜 이런 저장소가 필요할까',
  title: '반복되는 데이터 조회와 캐시',
  question: '같은 데이터를 여러 번 요청할 때, 매번 원본까지 가야 할까?',
  lead: '캐시에 데이터가 있으면 원본 데이터베이스까지 가지 않고 답할 수 있다.',
  steps: ['시작', '요청 1 · A', '요청 2 · A', '요청 3 · B', '요청 4 · A'], height: 720,
  alt: '상품 A, A, B, A를 요청할 때 서비스, Redis 캐시, 원본 DB 사이를 요청이 지나는 길. 1번과 3번은 원본 DB까지 가고 2번과 4번은 캐시에서 돌아온다.',
  status: ['캐시는 비어 있다. 상품 A, A, B, A를 차례로 요청한다.',
    'A의 복사본이 없다. 원본 DB까지 다녀오면서 복사본을 캐시에 남긴다.',
    '같은 A이다. 이번에는 캐시에서 바로 돌아온다. 원본 DB 조회 수는 그대로이다.',
    'B는 처음 요청한 상품이다. 캐시가 있어도 원본 DB까지 간다.',
    '요청 4번 중 2번만 원본 DB까지 갔다. 다시 요청한 A는 두 번 모두 캐시에서 돌아왔다.'],
  caution: '요청 횟수를 비교하는 교육용 예시이다. 실제 속도를 잰 값이 아니다.',
  source: '교육용 예시 · 상품과 요청 순서는 설명을 위해 정했다.',
  next: '이런 역할에 널리 쓰이는 프로그램이 Redis이다. Redis는 어떤 저장소일까?',
  prevTitle: '강의 소개', nextTitle: 'Redis의 역할과 활용 분야',
  moved: ['캐시(cache)는 자주 쓰는 데이터의 복사본을 가까운 곳에 두는 저장 공간이다.',
    '처음 보는 데이터는 캐시가 있어도 원본까지 가야 하고, 캐시를 확인하고 저장하는 일도 추가된다. 캐시는 같은 데이터를 다시 요청하는 일이 많을 때 효과가 있다.'],
  detail: `<h3>용어</h3><p><b>캐시 적중(Cache Hit)</b>은 찾는 데이터가 캐시에 있는 경우이고, <b>캐시 실패(Cache Miss)</b>는 없는 경우이다. Miss는 오류가 아니다. 원본에서 가져와 답한다.</p>
<h3>캐시가 해결해야 할 것</h3><ol><li>데이터가 많아져도 빨리 찾아야 한다.</li><li>메모리 용량이 차면 지울 것을 정해야 한다.</li><li>원본이 바뀌면 복사본이 낡으므로 유효 기간이 필요하다.</li></ol><p>이 세 문제가 해시맵, 이중 연결 리스트, 최소 힙으로 이어진다.</p>`,
  quiz: '<p>이 뒤에 상품 B를 한 번 더 요청하면 원본 DB를 조회할까?</p><details><summary>답</summary><p>조회하지 않는다. 3번 요청에서 B가 캐시에 저장되었다. 단, B가 그사이 지워지지 않았어야 한다.</p></details>',
  evidence: '<p>교육용 예시. 캐시의 일반 동작은 <a href="https://redis.io/docs/latest/develop/reference/eviction/">Redis: Key eviction</a>의 설명과 같은 방향이다.</p>',
  render(step) {
    let s = '';
    // 세 장소
    s += R(SX - 90, 6, 180, 62, 'box') + T(SX, 46, '서비스', 'key m');
    s += R(RX - 120, 6, 240, 62, 'py') + T(RX, 46, 'Redis 캐시', 'key m');
    s += `<path d="M${DX - 100} 16v42c0 14 200 14 200 0v-42" class="box"/><ellipse cx="${DX}" cy="16" rx="100" ry="11" class="box"/>` + T(DX, 51, '원본 DB', 'key m');
    [[SX, 68], [RX, 68], [DX, 70]].forEach(([x, y]) => s += `<path d="M${x} ${y}V572" class="ln"/>`);
    s += T(1270, 46, '조회 누계', 'sub e mut');
    REQ.forEach((r, i) => {
      const y = 88 + i * 122, on = i < step, now = i === step - 1;
      if (now) s += R(0, y - 4, 1280, 116, 'area', 14);
      if (!on) { s += token(SX, y + 54, r.p, 'pend'); return; }
      const k = r.hit ? 'ok' : 'warn', a = y + 32, b = y + 80, slot = RX - 84;
      s += `<path d="M${SX} ${y}V${y + 108}M${RX} ${y}V${y + 108}M${DX} ${y}V${y + 108}" class="ln"/>`;
      // 지나간 길
      if (r.hit) s += L(`M${SX + 28} ${a}H${slot - 10}`, k, '') + L(`M${slot - 10} ${b}H${SX + 30}`, k)
        + L(`M${slot - 10} ${a}V${b}`, k, '')
        + T(RX + 112, y + 62, '원본 DB까지 가지 않는다', 'sub mut');
      else s += L(`M${SX + 28} ${a}H${DX - 8}`, k, '') + L(`M${DX - 8} ${a}V${b}`, k, '') + L(`M${DX - 8} ${b}H${SX + 30}`, k)
        + O(DX - 8, y + 56, 13, 'solid-warn');
      // 캐시 안의 복사본
      s += R(slot, y + 4, 168, 104, 'box');
      ['A', 'B'].forEach((p, j) => {
        const x = RX - 38 + j * 76, had = r.before.includes(p), added = !r.hit && r.p === p;
        s += token(x, y + 42, had || added ? p : '', added ? 'warn' : had && r.hit && r.p === p ? 'ok' : had ? 'quiet' : 'void');
      });
      s += T(RX, y + 94, r.hit ? '✓ 있음 · Hit' : '없음 · Miss → 저장', `ev m ${r.hit ? 'c-ok' : 'c-warn'}`);
      s += token(SX, y + 56, r.p, k);
      s += T(SX + 60, a - 10, `${r.p}가 있을까?`, 'sub') + T(SX + 60, b + 24, r.hit ? '복사본으로 응답' : '원본으로 응답', 'sub');
      if (!r.hit) s += T(RX + 112, a - 10, '원본 조회', 'sub') + T(RX + 112, b + 24, `${r.p}의 복사본을 캐시에 저장`, 'sub');
      s += T(1270, y + 66, `${r.db}회`, `result e${now ? '' : ' mut'}`);
    });
    // 결과 비교
    const wo = step, wi = step ? REQ[step - 1].db : 0;
    s += R(0, 592, 1280, 122, 'area', 14) + T(24, 626, '원본 DB 조회 횟수', 'key');
    [['캐시가 없다면', wo, 640], ['캐시가 있으면', wi, 1240]].forEach(([t, n, x], j) => {
      const x0 = x - 600 + 24;
      s += T(x0, 681, t, 'sub');
      for (let i = 0; i < 4; i++) s += O(x0 + 160 + i * 52, 675, 18, i < n ? (j ? 'solid-py' : 'solid-warn') : 'void');
      s += T(x0 + 370, 685, `${n}회`, 'result');
    });
    return s;
  },
});
