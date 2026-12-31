// V2 같은 일(키 하나 찾기)의 비교 횟수. 최대 횟수, 이상적인 예시, 미션 코드로 센 평균을 영역으로 나눈다.
const NS = [8, 16, 32, 64], CELL = 11.6, CX = 330;
const binary = n => { const seen = []; let lo = 0, hi = n - 1; for (;;) { const m = (lo + hi) >> 1; seen.push(m); if (m === n - 1) return seen; lo = m + 1; } };
const LANES = [
  { y: 40, name: '차례로 비교하기', o: 'O(n)', need: '조건 없음', grow: '두 배', seen: n => [...Array(n).keys()], c: 'warn' },
  { y: 212, name: '반씩 줄이며 찾기', o: 'O(log n)', need: '조건 · 정렬된 배열', grow: '한 번 추가', seen: binary, c: 'py' },
  { y: 420, name: '해시맵으로 찾기', o: '평균 O(1)', need: '조건 · 키가 고르게 흩어짐', grow: '그대로', seen: n => [n * 5 / 8], c: 'ok' },
];
mount({
  id: 'V2', part: '사이드 퀘스트 1', pos: '1-2', place: '사이드 퀘스트 1 · 시간 복잡도와 Big-O', title: '데이터 증가와 시간 복잡도',
  question: '데이터가 두 배가 되면 같은 일을 하는 데 드는 횟수는 얼마나 늘어날까?',
  lead: '키 n개 중에서 하나를 찾는다. 하는 일은 같아도 방법에 따라 비교 횟수가 늘어나는 모양이 다르다.',
  steps: ['n = 8', 'n = 16', 'n = 32', 'n = 64'], height: 892,
  alt: '키 8, 16, 32, 64개에서 하나를 찾는 비교 횟수. 최대 횟수는 차례로 비교하면 8, 16, 32, 64번, 반씩 줄이면 4, 5, 6, 7번이다. 해시맵은 이상적인 예시에서 1번이고 미션 코드로 센 평균은 1.00, 1.00, 1.28, 1.12번이다.',
  status: ['칠한 칸이 비교한 키이다. n을 두 배로 늘리며 칠한 칸의 변화를 본다.', 'n이 8에서 16이 되면 최대 비교 횟수는 차례로 비교하기가 8번, 반씩 줄이기가 1번 늘어난다.',
    '해시맵의 평균은 1.28번이다. 9개의 키는 앞에 다른 키가 있어 2번 비교했다.', '데이터가 8배가 되었다. 해시맵의 평균은 1번과 2번 사이에 머물지만, 모든 키를 한 번에 찾은 것은 아니다.'],
  caution: '비교 횟수는 실행 시간이 아니다. 해시맵도 모든 키가 한 칸에 모이면 최대 n번 비교한다.',
  source: '최대 비교 횟수와 이상적인 예시 · 개념 모형 / 평균 · user:1부터 user:n까지 넣고 미션 코드로 센 값',
  next: '해시맵은 어떻게 비교할 칸을 하나로 좁힐까? 본편 S03에서 계산 과정을 살펴본다.', prevTitle: '시간 대신 횟수를 세는 이유', nextTitle: '평균과 최악',
  moved: ['평균 O(1)은 항상 한 번만 비교한다는 뜻이 아니다.', 'O(1)은 n이 커져도 이 평균이 일정한 범위에 머문다는 뜻이다.', '반씩 줄이며 찾기(이진 탐색)는 가운데 키와 비교해 절반을 버리는 방법이다.', '미션의 힙도 O(log n)이지만 키 찾기가 아니라 가장 이른 만료 시각을 유지하는 일을 한다.'],
  detail: '<h3>횟수에 나타나지 않는 비용</h3><p>해시맵은 칸을 고르기 전에 키의 바이트를 모두 읽어 해시값을 계산한다. 키가 100바이트이면 계산을 100번 반복한다. 칸이 부족해지면 모든 키를 옮기는 확장도 일어난다.</p><h3>n = 32의 평균이 더 큰 이유</h3><p>칸 수가 함께 늘어나면서 키가 놓이는 모습이 달라졌기 때문이다. n을 따라 계속 늘어나는 것은 아니다.</p>',
  quiz: '<p>평균 1.28번이라는 말은 모든 키를 1.28번 비교했다는 뜻일까?</p><details><summary>답</summary><p>아니다. 23개는 1번, 9개는 2번 비교했고 그 평균이 1.28번이다.</p></details>',
  evidence: `<p><code>check_values.py</code>가 <a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>를 실행해 센 비교 횟수이다.</p>`,
  render(step) {
    let s = T(0, 24, '최대 비교 횟수', 'key') + T(170, 24, '가장 많이 비교하는 경우', 'sub mut') + T(1128, 24, '횟수', 'sub e mut') + T(1270, 24, 'n이 두 배면', 'sub e mut');
    s += T(0, 404, '이상적인 예시', 'key') + T(160, 404, '칸마다 키가 하나씩 놓인 경우이며 최대 횟수가 아니다', 'sub mut');
    LANES.forEach(l => {
      const y = l.y;
      s += R(0, y, 1280, 160, 'area', 14) + T(22, y + 40, l.name, 'key') + T(22, y + 80, l.o, 'result') + T(22, y + 116, l.need, 'sub mut');
      NS.forEach((n, i) => {
        const yy = y + 12 + i * 35, on = i <= step, seen = l.seen(n);
        s += T(CX - 14, yy + 20, n, `sub e${on ? '' : ' mut'}`);
        if (!on) { s += R(CX, yy, n * CELL - 2, 25, 'void', 3); return; }
        for (let c = 0; c < n; c++) s += R(CX + c * CELL, yy, CELL - 2, 25, seen.includes(c) ? `solid-${l.c}` : 'quiet', 2);
        s += T(1128, yy + 21, seen.length, `${i === step ? 'key' : 'sub'} e`);
      });
      s += T(1270, y + 88, l.grow, 'key e');
    });
    s += T(0, 616, '미션 코드로 센 해시맵의 비교 횟수', 'key') + T(1280, 616, '막대 하나가 키 하나 · 높이가 비교 횟수', 'sub e mut');
    NS.forEach((n, i) => {
      const x = i * 324, on = i <= step, seen = window.V2.looked[n], two = seen.filter(v => v === 2).length, w = 272 / n;
      s += R(x, 634, 308, 250, on ? 'area' : 'void', 14) + T(x + 18, 668, `n = ${n}`, on ? 'sub b' : 'sub mut');
      if (!on) return;
      s += T(x + 290, 670, `평균 ${(seen.reduce((a, b) => a + b) / n).toFixed(2)}번`, 'key e');
      seen.forEach((v, j) => { s += R(x + 18 + j * w, 790 - v * 42, Math.max(w - 1.5, 2.2), v * 42, v > 1 ? 'solid-warn' : 'solid-ok', 1); });
      s += `<path d="M${x + 18} 791H${x + 290}" class="ln"/>` + T(x + 18, 824, `1번 비교한 키 ${n - two}개`, 'sub') + T(x + 18, 858, `2번 비교한 키 ${two}개`, `sub${two ? ' b' : ' mut'}`);
    });
    return s;
  },
});
