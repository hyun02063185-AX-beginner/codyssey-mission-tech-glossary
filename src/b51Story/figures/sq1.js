import { R, T, L, B, SRC } from './kit.js';
import model from './model.json';

// V2 같은 일(키 하나 찾기)의 비교 횟수. 최대 횟수, 이상적인 예시, 미션 코드로 센 평균을 영역으로 나눈다.
const NS = [8, 16, 32, 64], CELL = 11.6, CX = 330;
const binary = n => { const seen = []; let lo = 0, hi = n - 1; for (;;) { const m = (lo + hi) >> 1; seen.push(m); if (m === n - 1) return seen; lo = m + 1; } };
const LANES = [
  { y: 40, name: '차례로 비교하기', o: 'O(n)', need: '조건 없음', grow: '두 배', seen: n => [...Array(n).keys()], c: 'warn' },
  { y: 212, name: '반씩 줄이며 찾기', o: 'O(log n)', need: '조건 · 정렬된 배열', grow: '한 번 추가', seen: binary, c: 'py' },
  { y: 420, name: '해시맵으로 찾기', o: '평균 O(1)', need: '조건 · 키가 고르게 흩어짐', grow: '그대로', seen: n => [n * 5 / 8], c: 'ok' },
];
const SQ1 = {
  steps: ['전체 비교'], height: 582,
  alt: '키 8, 16, 32, 64개에서 하나를 찾는 최대 비교 횟수. 차례로 비교하면 8, 16, 32, 64번, 반씩 줄이면 4, 5, 6, 7번이다. 해시맵은 칸마다 키가 하나씩 놓인 이상적인 예시에서 1번이다.',
  source: '개념 모형 · 위의 두 방법은 최대 비교 횟수, 해시맵은 이상적인 예시',
  detail: '<h3>횟수에 나타나지 않는 비용</h3><p>해시맵은 칸을 고르기 전에 키의 바이트를 모두 읽어 해시값을 계산한다. 키가 100바이트이면 계산을 100번 반복한다. 칸이 부족해지면 모든 키를 옮기는 확장도 일어난다.</p>',
  render() {
    let s = T(0, 24, '최대 비교 횟수', 'key') + T(170, 24, '가장 많이 비교하는 경우', 'sub mut') + T(1128, 24, '횟수', 'sub e mut') + T(1270, 24, 'n이 두 배면', 'sub e mut');
    s += T(0, 404, '이상적인 예시', 'key') + T(160, 404, '칸마다 키가 하나씩 놓인 경우이며 최대 횟수가 아니다', 'sub mut');
    LANES.forEach(l => {
      const y = l.y;
      s += R(0, y, 1280, 160, 'area', 14) + T(22, y + 40, l.name, 'key') + T(22, y + 80, l.o, 'result') + T(22, y + 116, l.need, 'sub mut');
      NS.forEach((n, i) => {
        const yy = y + 12 + i * 35, seen = l.seen(n);
        s += T(CX - 14, yy + 20, n, 'sub e');
        for (let c = 0; c < n; c++) s += R(CX + c * CELL, yy, CELL - 2, 25, seen.includes(c) ? `solid-${l.c}` : 'quiet', 2);
        s += T(1128, yy + 21, seen.length, 'key e');
      });
      s += T(1270, y + 88, l.grow, 'key e');
    });
    return s;
  },
};

// 1-1 같은 일을 두 컴퓨터에서 한다. 시간은 다르고 횟수는 같다.
const count = {
  steps: ['비교'], height: 300,
  alt: '두 컴퓨터가 같은 키 8개를 차례로 비교한다. 걸린 시간은 다르지만 비교 횟수는 둘 다 8번이다.',
  source: '교육용 개념도 · 시간 막대는 잰 값이 아니라 설명을 위한 길이이다.',
  render: () => [['빠른 컴퓨터', 130, '짧다'], ['느린 컴퓨터', 390, '길다']].map(([name, w, long], i) => {
    const x = i * 650;
    return R(x, 0, 630, 300, 'area', 14) + T(x + 24, 38, name, 'key') + T(x + 606, 38, '키 8개를 차례로 비교', 'sub e mut')
      + Array.from({ length: 8 }, (_, k) => B(x + 24 + k * 73, 62, 65, 50, k + 1, 'warn', 'sub')).join('')
      + T(x + 24, 168, '비교 횟수', 'sub') + T(x + 150, 172, '8번', 'result c-ok') + T(x + 232, 168, '두 컴퓨터가 같다', 'sub b c-ok')
      + T(x + 24, 236, '걸린 시간', 'sub') + R(x + 150, 212, w, 34, 'solid-warn', 6) + T(x + 162 + w, 236, long, 'sub') + T(x + 150, 276, '컴퓨터와 그때의 상황에 따라 달라진다', 'sub mut');
  }).join(''),
};

// 1-3 키와 칸의 수는 같고 놓인 모습만 다르다. 아래는 미션 코드로 센 실제 분포이다.
const spread = {
  steps: ['비교'], height: 650,
  alt: '같은 키 6개를 8칸에 놓는다. 흩어지면 어느 키든 1번에 찾고, 한 칸에 몰리면 마지막 키를 6번 만에 찾는다. 미션 코드의 평균은 키 8, 16, 32, 64개에서 1.00, 1.00, 1.28, 1.13번이다.',
  source: '위 · 교육용 예시 / 아래 · user:1부터 user:n까지 넣고 미션 코드로 센 값',
  evidence: `<p><code>check_values.py</code>가 <a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>를 실행해 센 비교 횟수이다.</p>`,
  render() {
    let s = '';
    [['고르게 흩어짐', [0, 1, 3, 4, 6, 7], '어느 키든 비교 1번', '평균 O(1)이 기대하는 모습', 'ok'], ['한 칸에 몰림', [3, 3, 3, 3, 3, 3], '마지막 키는 비교 6번', '최악 O(n)', 'warn']].forEach(([name, at, say, cost, c], i) => {
      const x = i * 650, used = {};
      s += R(x, 0, 630, 346, 'area', 14) + T(x + 24, 38, name, 'key') + T(x + 606, 38, '키 6개 · 8칸', 'sub e mut');
      for (let k = 0; k < 8; k++) s += R(x + 24 + k * 73, 56, 69, 200, at.includes(k) ? 'box' : 'void', 8) + T(x + 58 + k * 73, 280, k, 'sub m mut');
      at.forEach((k, j) => { const n = used[k] = (used[k] ?? -1) + 1; s += R(x + 30 + k * 73, 62 + n * 32, 57, 28, c, 6) + T(x + 58 + k * 73, 83 + n * 32, 'ABCDEF'[j], 'sub m b'); });
      s += T(x + 24, 325, say, `result c-${c}`) + T(x + 606, 325, cost, 'key e');
    });
    s += T(0, 392, '미션의 해시맵에서 센 평균', 'key') + T(1280, 392, '막대 하나가 키 하나 · 높이가 비교 횟수', 'sub e mut');
    NS.forEach((n, i) => {
      const x = i * 324, seen = model.V2.looked[n], two = seen.filter(v => v === 2).length, w = 272 / n;
      s += R(x, 410, 308, 240, 'area', 14) + T(x + 18, 444, `n = ${n}`, 'sub b') + T(x + 290, 446, `평균 ${(Math.round(seen.reduce((a, b) => a + b) / n * 100) / 100).toFixed(2)}번`, 'key e');
      seen.forEach((v, j) => { s += R(x + 18 + j * w, 560 - v * 42, Math.max(w - 1.5, 2.2), v * 42, v > 1 ? 'solid-warn' : 'solid-ok', 1); });
      s += `<path d="M${x + 18} 561H${x + 290}" class="ln"/>` + T(x + 18, 594, `1번 비교한 키 ${n - two}개`, 'sub') + T(x + 18, 626, `2번 비교한 키 ${two}개`, `sub${two ? ' b' : ' mut'}`);
    });
    return s;
  },
};

// 1-4 저장 64번에서 옮긴 키. 확장하는 순번은 미션 코드로 확인했다.
const AT = model.M09.resizes.at.filter(n => n <= 64), SUM = AT.reduce((a, b) => a + b);
const amortized = {
  steps: ['전체'], height: 470,
  alt: '키 64개를 차례로 저장하면 7, 13, 25, 49번째 저장에서만 확장이 일어난다. 모두 94개를 옮겼고 저장 한 번에 나누면 약 1.5개이다.',
  source: '확장이 일어난 저장과 옮긴 키의 수 · 미션 코드로 계산',
  evidence: `<p><a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>의 <code>put</code>, <code>_resize</code></p>`,
  render() {
    const x = n => 40 + (n - 1) * 12.6, base = 360;
    let s = R(0, 0, 870, 470, 'area', 14) + T(24, 38, '저장할 때마다 옮긴 키의 수', 'key') + R(890, 0, 390, 470, 'area', 14);
    for (let n = 1; n <= 64; n++) { const hit = AT.includes(n); s += R(x(n), hit ? base - n * 5 : base - 5, 10, hit ? n * 5 : 5, hit ? 'solid-warn' : 'solid-ok', 1); }
    AT.forEach(n => { s += T(x(n) + 5, base - n * 5 - 12, `${n}개`, 'key m c-warn') + T(x(n) + 5, 390, `${n}번째`, 'sub m'); });
    s += `<path d="M36 361H850" class="ln"/>` + T(24, 440, '나머지 60번의 저장은 아무 키도 옮기지 않는다', 'sub b c-ok');
    s += T(914, 38, '모든 저장에 나누면', 'key') + T(914, 92, '옮긴 키', 'sub') + T(1256, 94, AT.join(' + '), 'key e') + T(914, 142, '합계', 'sub') + T(1256, 146, `${SUM}개`, 'result e c-warn') + T(914, 196, '저장', 'sub') + T(1256, 200, '64번', 'result e')
      + `<path d="M914 224H1256" class="ln"/>` + T(914, 272, '저장 한 번에', 'key') + T(1256, 274, `약 ${(SUM / 64).toFixed(1)}개`, 'result e c-ok')
      + R(914, 314, 342, 126, 'quiet') + T(934, 348, '저장을 1,024번으로 늘려도', 'sub') + T(934, 384, '1,538 ÷ 1,024', 'code') + T(934, 420, '약 1.5개 · 그대로', 'key c-ok');
    return s;
  },
};

// 1-5 명령이 지나는 자료구조와 비용
const ROWS = [
  ['GET', '값 읽기', [['해시맵', '키 찾기', '평균 O(1)', 'py'], ['이중 연결 리스트', '맨 앞으로', 'O(1)', 'ok']]],
  ['SET', '새 키 저장', [['해시맵', '넣기', '분할 상환 평균 O(1)', 'py'], ['이중 연결 리스트', '맨 앞에 넣기', 'O(1)', 'ok']]],
  ['EXPIRE', '유효 기간', [['해시맵', '키 찾기', '평균 O(1)', 'py'], ['최소 힙', '넣기', '분할 상환 O(log H)', 'warn']]],
];
const commands = {
  steps: ['전체'], height: 520,
  alt: 'GET, SET, EXPIRE는 모두 힙의 맨 위를 먼저 확인한다. GET은 해시맵과 리스트, 새 키의 SET은 해시맵과 리스트, EXPIRE는 해시맵과 힙을 차례로 쓴다.',
  source: '실제 구현 · 기한이 된 만료 기록이 없고 한도를 넘지 않을 때의 비용 / H는 힙의 항목 수. SET이 해시맵에서 키를 확인하고 저장하는 일은 한 칸에 묶었다.',
  evidence: `<p><a href="${SRC}mini_redis/store.py">store.py</a>의 <code>get</code>, <code>set</code>, <code>expire</code>, <code>_purge_expired</code></p>`,
  render() {
    const X = [180, 510, 840], W = [290, 290, 420];
    let s = T(90, 30, '명령', 'sub m mut') + T(325, 30, '① 먼저', 'sub m mut') + T(655, 30, '② 키로 찾거나 넣기', 'sub m mut') + T(1050, 30, '③ 순서나 만료 기록', 'sub m mut');
    ROWS.forEach(([name, what, cells], i) => {
      const y = 46 + i * 158;
      s += R(0, y, 1280, 146, 'area', 14) + T(90, y + 68, name, 'result m') + T(90, y + 100, what, 'sub m mut');
      [['최소 힙', '맨 위 확인', 'O(1)', 'box'], ...cells].forEach(([where, job, cost, c], j) => {
        s += R(X[j], y + 14, W[j], 118, c) + T(X[j] + W[j] / 2, y + 46, where, 'key m') + T(X[j] + W[j] / 2, y + 74, job, 'sub m') + T(X[j] + W[j] / 2, y + 112, cost, 'key m c-' + (c === 'box' ? 'ok' : c));
        if (j) s += L(`M${X[j] - 36} ${y + 73}H${X[j] - 5}`);
      });
    });
    return s;
  },
};

export default { SQ1, 'SQ1-1': count, 'SQ1-3': spread, 'SQ1-4': amortized, 'SQ1-5': commands };
