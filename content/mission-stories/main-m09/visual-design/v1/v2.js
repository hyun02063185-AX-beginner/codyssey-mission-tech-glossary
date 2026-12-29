// V2 데이터 증가와 시간 복잡도. 같은 일(키 하나 찾기)에서 확인한 칸만 칠한다.
const NS = [8, 16, 32, 64], CELL = 11.6, CX = 330;
const binary = n => { const seen = []; let lo = 0, hi = n - 1; while (lo <= hi) { const m = (lo + hi) >> 1; seen.push(m); if (m === n - 1) break; lo = m + 1; } return seen; };
const LANES = [
  { name: '차례로 비교하기', o: 'O(n)', need: '조건 없음', grow: '두 배', seen: n => [...Array(n).keys()], c: 'warn' },
  { name: '반씩 줄이며 찾기', o: 'O(log n)', need: '조건 · 정렬된 배열', grow: '한 번 추가', seen: binary, c: 'py' },
  { name: '해시맵으로 찾기', o: '평균 O(1)', need: '조건 · 키가 고르게 흩어짐', grow: '그대로', seen: n => [n * 5 / 8], c: 'ok' },
];
const C = window.M09.counts;
mount({
  id: 'V2', part: '사이드 퀘스트 1', pos: '1-2', place: '사이드 퀘스트 1 · 시간 복잡도와 Big-O',
  title: '데이터 증가와 시간 복잡도',
  question: '데이터가 두 배가 되면 같은 일을 하는 데 드는 횟수는 얼마나 늘어날까?',
  lead: '키 n개 중에서 하나를 찾는다. 하는 일은 같아도 방법에 따라 확인하는 칸이 늘어나는 모양이 다르다.',
  steps: ['n = 8', 'n = 16', 'n = 32', 'n = 64'], height: 806,
  alt: '키 8, 16, 32, 64개에서 하나를 찾을 때 확인하는 칸. 차례로 비교하면 8, 16, 32, 64칸, 반씩 줄이면 4, 5, 6, 7칸, 해시맵은 한 칸이다.',
  status: ['칠한 칸이 확인한 키이다. n을 두 배로 늘리며 칠한 칸의 변화를 본다.',
    'n이 8에서 16이 되면 차례로 비교하기는 8칸, 반씩 줄이기는 1칸이 늘어난다.',
    'n이 32가 되어도 반씩 줄이기는 다시 1칸만 늘어난다.',
    '데이터가 8배가 되었다. 확인한 칸은 차례로 비교하기 8배, 반씩 줄이기 3칸 추가, 해시맵 변화 없음이다.'],
  caution: '칸의 수는 연산 횟수이며 실행 시간이 아니다. 해시맵도 모든 키가 한 칸에 모이면 n번 비교한다.',
  source: '위 · 개념 모형(가장 많이 확인하는 경우, 해시맵은 한 칸에 키가 하나인 경우) / 아래 · 미션 코드로 계산한 평균 비교 횟수',
  next: '해시맵은 어떻게 확인할 칸을 하나로 좁힐까? 사이드 퀘스트 2에서 해시 함수를 살펴본다.',
  prevTitle: '시간 대신 횟수를 세는 이유', nextTitle: '평균과 최악',
  moved: ['반씩 줄이며 찾기(이진 탐색)는 가운데 키와 비교해 절반을 버리는 방법이다. 정렬되어 있지 않으면 쓸 수 없고, 새 키를 넣을 때마다 정렬을 유지하는 비용이 따로 든다.',
    '두 표의 숫자가 다른 것은 세는 기준이 다르기 때문이다. 위는 가장 많이 확인하는 경우이고 아래는 평균이다.',
    '미션의 힙도 O(log n)이지만 키 찾기가 아니라 가장 이른 만료 시각을 유지하는 일을 한다.'],
  detail: `<h3>횟수에 나타나지 않는 비용</h3><p>해시맵은 칸을 고르기 전에 키의 바이트를 모두 읽어 해시값을 계산한다. 키가 100바이트이면 계산을 100번 반복한다. 또 칸이 부족해지면 모든 키를 옮기는 확장이 일어난다.</p>
<table><tr><th>비용</th><th>무엇에 따라 늘어나는가</th></tr><tr><td>키 비교</td><td>같은 칸에 모인 키의 수</td></tr><tr><td>해시 계산</td><td>찾는 키의 길이</td></tr><tr><td>확장</td><td>저장된 키의 수 (가끔 한 번)</td></tr></table>
<h3>n = 32의 평균이 더 큰 이유</h3><p>칸 수가 함께 늘어나면서 키가 놓이는 모습이 달라졌기 때문이다. n을 따라 계속 늘어나는 것은 아니다.</p>`,
  quiz: '<p>n이 64에서 128로 늘면 반씩 줄이며 찾기는 최대 몇 번 확인할까?</p><details><summary>답</summary><p>8번이다. 두 배가 될 때마다 한 번씩 늘어난다.</p></details>',
  evidence: `<p>아래 막대의 값은 <code>check_values.py</code>가 미션의 <a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>와 <a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>를 실행해 센 횟수이다. <code>user:1</code>부터 <code>user:n</code>까지 넣고 모든 키를 한 번씩 찾았다.</p>`,
  render(step) {
    let s = '';
    s += T(CX, 20, '개념 모형 · 칠한 칸이 확인한 키', 'sub mut') + T(1128, 20, '횟수', 'sub e mut') + T(1270, 20, 'n이 두 배면', 'sub e mut');
    LANES.forEach((l, k) => {
      const y = 34 + k * 178;
      s += R(0, y, 1280, 166, 'area', 14) + T(22, y + 42, l.name, 'key') + T(22, y + 82, l.o, 'result') + T(22, y + 118, l.need, 'sub mut');
      NS.forEach((n, i) => {
        const yy = y + 14 + i * 36, on = i <= step, seen = l.seen(n);
        s += T(CX - 14, yy + 20, n, `sub e${on ? '' : ' mut'}`);
        if (!on) { s += R(CX, yy, n * CELL - 2, 25, 'void', 3); return; }
        for (let c = 0; c < n; c++) s += R(CX + c * CELL, yy, CELL - 2, 25, seen.includes(c) ? `solid-${l.c}` : 'quiet', 2);
        s += T(1128, yy + 21, `${seen.length}`, `${i === step ? 'key' : 'sub'} e`);
      });
      s += T(1270, y + 92, l.grow, 'key e');
    });
    const y = 580;
    s += T(0, y + 14, '미션 코드로 계산한 평균 키 비교 횟수', 'key') + T(1280, y + 14, '계산 · 저장된 키를 하나씩 모두 찾은 평균', 'sub e mut');
    NS.forEach((n, i) => {
      const x = i * 324, on = i <= step, d = C[n];
      s += R(x, y + 32, 308, 184, on ? 'area' : 'void', 14) + T(x + 18, y + 64, `n = ${n}`, on ? 'sub b' : 'sub mut');
      if (!on) return;
      [['이중 연결 리스트', d.listAvg.toFixed(1), 'warn'], ['해시맵', d.hashAvg.toFixed(2), 'ok']].forEach(([t, v, c], j) => {
        const yy = y + 98 + j * 64;
        s += T(x + 18, yy, t, 'sub mut') + R(x + 18, yy + 10, v * 6, 20, `solid-${c}`, 3) + T(x + 28 + v * 6, yy + 29, v, 'key');
      });
    });
    return s;
  },
});
