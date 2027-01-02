import { R, T, O, L, B, SRC } from './kit.js';
import heap from './sq4-heap.js';

const minheap = names => `<p><a href="${SRC}mini_redis/minheap.py">minheap.py</a>의 ${names}</p>`;
/** 트리 한 그루. items는 배열 번호 순서이고 null은 빈자리이다. */
function tree(items, pos, { kind = () => 'box', r = 32, lines = () => 'ln', role = 'key' } = {}) {
  let s = '';
  items.forEach((v, i) => { if (i && v !== null) s += `<path d="M${pos[i]}L${pos[(i - 1) >> 1]}" class="${lines(i)}"/>`; });
  items.forEach((v, i) => { const [x, y] = pos[i]; s += O(x, y, r, v === null ? 'pend' : kind(i)) + (v === null ? '' : T(x, y + 8, v, role + ' m')); });
  return s;
}
const at = (x, y, w = 250, h = 92) => [[x, y], [x - w / 2, y + h], [x + w / 2, y + h], [x - w * .75, y + 2 * h], [x - w / 4, y + 2 * h], [x + w / 4, y + 2 * h], [x + w * .75, y + 2 * h]];

// 4-1 빈틈이 없으면 배열에도 빈칸이 없다
const complete = {
  steps: ['비교'], height: 480,
  alt: '항목 5개를 빈틈없이 채운 완전 이진 트리는 배열 5칸을 쓴다. 왼쪽 아래가 비고 오른쪽 아래에 놓이면 배열 가운데에 빈칸이 두 개 생긴다.',
  source: '교육용 예시 · 숫자는 놓인 차례를 나타낸다.',
  render() {
    const draw = (x, name, c, say, items) => {
      let s = R(x, 0, 630, 480, 'area', 14) + T(x + 24, 40, name, 'key c-' + c) + T(x + 606, 40, say, 'sub e mut') + tree(items, at(x + 315, 92), { kind: i => i > 2 ? c : 'box' });
      items.forEach((v, i) => { s += R(x + 42 + i * 78, 350, 78, 56, v === null ? 'void' : i > 2 ? c : 'box', 0) + T(x + 81 + i * 78, 386, v ?? '빈칸', v === null ? 'sub m mut' : 'key m') + T(x + 81 + i * 78, 432, i + '번', 'sub m mut'); });
      return s + T(x + 24, 336, '배열에 담으면', 'sub');
    };
    return draw(0, '완전 이진 트리', 'ok', '위층부터, 왼쪽부터 채운다', [1, 2, 3, 4, 5]) + draw(650, '완전하지 않은 이진 트리', 'warn', '왼쪽을 비우고 오른쪽에 놓았다', [1, 2, 3, null, null, 4, 5])
      + T(315, 466, '빈칸 없음', 'key m c-ok') + T(965, 466, '가운데에 빈칸 2개', 'key m c-warn');
  },
};

// 4-2 같은 색이 같은 항목이다. 예시는 30B(1번)의 부모와 왼쪽 자식을 계산한다.
const ITEMS = ['10A', '30B', '20C', '40D'];
const mapping = {
  steps: ['대응'], height: 520,
  alt: '트리의 루트 10A는 배열 0번, 30B는 1번, 20C는 2번, 40D는 3번이다. 1번 항목의 부모는 0번, 왼쪽 자식은 3번으로 계산한다.',
  source: '숫자는 만료 시각, 글자는 키를 나타내는 교육용 예시 · 배열은 미션처럼 8칸이다.', evidence: minheap('<code>_heapify_up</code>, <code>_heapify_down</code>'),
  render() {
    const kind = i => ['ok', 'py', 'box', 'warn'][i], pos = at(330, 92, 290, 92);
    let s = R(0, 0, 660, 330, 'area', 14) + T(24, 38, '트리로 생각하고', 'key') + tree(ITEMS, pos, { kind, r: 38 }) + ITEMS.map((_, i) => T(pos[i][0] + 46, pos[i][1] + 7, i + '번', 'sub mut')).join('');
    s += R(680, 0, 600, 330, 'area', 14) + T(704, 38, '번호로 찾아간다', 'key') + T(1256, 38, '30B는 1번 (i = 1)', 'sub e b c-py');
    [['부모', '(i - 1) // 2', '0번 · 10A', 'ok'], ['왼쪽 자식', '2i + 1', '3번 · 40D', 'warn'], ['오른쪽 자식', '2i + 2', '4번 · 아직 없음', 'void']].forEach(([n, f, v, c], i) => {
      const y = 62 + i * 84; s += T(704, y + 42, n, 'sub') + T(826, y + 44, f, 'code') + L(`M1000 ${y + 36}H1036`) + B(1042, y + 8, 214, 56, v, c, c === 'void' ? 'sub' : 'key');
    });
    s += R(0, 346, 1280, 174, 'area', 14) + T(24, 384, '배열에 저장한다', 'key') + T(1256, 384, '부모와 자식의 참조를 따로 저장하지 않는다', 'sub e mut');
    for (let i = 0; i < 8; i++) s += R(24 + i * 154, 402, 154, 62, i < 4 ? kind(i) : 'void', 0) + T(101 + i * 154, 443, ITEMS[i] ?? '', 'result m') + T(101 + i * 154, 498, i + '번', 'sub m mut');
    return s.replace(/<text[^>]*><\/text>/g, '');
  },
};

// 4-3 들어온 순서와 나가는 순서
const queue = {
  steps: ['비교'], height: 400,
  alt: '40D, 10A, 30B, 20C가 같은 순서로 들어온다. 일반 큐는 들어온 순서로 내보내고, 우선순위 큐는 만료 시각이 이른 10A, 20C, 30B, 40D의 순서로 내보낸다.',
  source: '나가는 순서 · 미션의 MinHeap에 넣고 꺼내 확인 / 숫자는 만료 시각이다.', evidence: minheap('<code>push</code>, <code>pop</code>'),
  render: () => [['일반 큐', '먼저 들어온 것부터', ['40D', '10A', '30B', '20C'], 'box'], ['우선순위 큐', '가장 이른 시각부터', ['10A', '20C', '30B', '40D'], 'ok']].map(([name, rule, out, c], i) => {
    const y = i * 206, chips = (x, items, kind) => items.map((v, k) => B(x + k * 100, y + 84, 84, 62, v, kind(k), 'key') + T(x + 42 + k * 100, y + 172, `${k + 1}번째`, 'sub m mut')).join('');
    return R(0, y, 1280, 194, 'area', 14) + T(24, y + 46, '들어온 순서', 'sub') + chips(24, ['40D', '10A', '30B', '20C'], k => k === 1 ? 'py' : 'quiet') + L(`M420 ${y + 115}H464`)
      + R(472, y + 68, 290, 94, c) + T(617, y + 108, name, 'result m') + T(617, y + 142, rule, 'sub m') + L(`M770 ${y + 115}H826`, i ? 'ok' : 'ink') + T(852, y + 46, '나가는 순서', 'sub') + chips(852, out, k => out[k] === '10A' ? 'py' : 'quiet');
  }).join(''),
};

// 4-6 같은 다섯 수, 다른 규칙
const bst = {
  steps: ['비교'], height: 590,
  alt: '5, 10, 20, 30, 40을 담은 최소 힙과 이진 탐색 트리. 최솟값은 힙에서는 루트, 이진 탐색 트리에서는 가장 왼쪽에 있다. 30은 이진 탐색 트리에서 오른쪽으로 내려가 찾지만 힙에서는 어느 쪽인지 알 수 없다.',
  source: '교육용 예시 · 같은 다섯 수를 담았다. 이진 탐색 트리의 비용은 균형이 잡혔을 때이다.',
  render() {
    const side = (x, name, rule, items, kind, lines, rows) => R(x, 0, 630, 590, 'area', 14) + T(x + 24, 42, name, 'result') + T(x + 606, 40, rule, 'key e') + tree(items, at(x + 315, 100, 290, 96), { kind, lines, r: 36, role: 'result' })
      + rows.map(([q, a, o, c], i) => `<path d="M${x + 24} ${368 + i * 104}H${x + 606}" class="ln"/>` + T(x + 24, 404 + i * 104, q, 'sub mut') + T(x + 24, 442 + i * 104, a, 'key') + T(x + 606, 444 + i * 104, o, `result e c-${c}`)).join('');
    return side(0, '최소 힙', '부모 ≤ 자식', [5, 10, 20, 40, 30], i => i === 0 ? 'ok' : i === 4 ? 'warn' : 'box', () => 'ln', [['가장 작은 값은?', '루트를 본다', 'O(1)', 'ok'], ['30은 어디에 있을까?', '어느 쪽인지 알 수 없다', 'O(n)', 'warn']])
      + side(650, '이진 탐색 트리', '왼쪽 &lt; 부모 &lt; 오른쪽', [20, 10, 40, 5, null, 30], i => i === 3 ? 'ok' : i === 5 ? 'warn' : 'box', i => i === 2 || i === 5 ? 'l-warn' : 'ln', [['가장 작은 값은?', '왼쪽 끝까지 내려간다', 'O(log n)', 'py'], ['30은 어디에 있을까?', '20보다 크고 40보다 작다', 'O(log n)', 'py']]);
  },
};

// 4-7 루트 확인 → 꺼내기 → Entry와 비교
const ttl = {
  steps: ['전체'], height: 560,
  alt: '명령이 들어오면 힙의 루트를 본다. 기한 전이면 바로 끝내고, 기한이 되었으면 꺼내 Entry의 만료 시각과 비교한다. 같으면 키를 지우고 다르면 알림만 버린 뒤 다음 루트를 다시 본다.',
  source: '교육용 예시 · 흐름은 미션의 Store._purge_expired를 따른다.', evidence: `<p><a href="${SRC}mini_redis/store.py">store.py</a>의 <code>_purge_expired</code></p>`,
  render() {
    let s = R(0, 0, 420, 560, 'area', 14) + T(24, 38, '지금 시각 10', 'key') + T(396, 38, '최소 힙', 'sub e mut') + tree(['8 A', '9 B', '15 C', '20 B'], at(210, 96, 210, 82), { kind: i => ['py', 'warn', 'box', 'box'][i], r: 36 });
    s += T(258, 92, '루트만 본다', 'sub b c-py') + T(24, 324, 'Entry에 적힌 만료 시각', 'sub mut');
    [['A', '8', '같음', 'ok'], ['B', '20', '다시 정함 · 9는 옛 알림', 'warn'], ['C', '15', '아직 남음', 'box']].forEach(([k, v, say, c], i) => { s += B(24, 338 + i * 70, 60, 54, k, 'quiet', 'key') + B(92, 338 + i * 70, 90, 54, v, c, 'key') + T(200, 372 + i * 70, say, 'sub'); });
    s += R(440, 0, 840, 560, 'area', 14) + T(464, 38, '명령을 처리하기 전에 되풀이하는 일', 'key');
    s += R(464, 64, 300, 96, 'py') + T(614, 104, '① 루트를 본다', 'key m') + T(614, 136, '시각이 10 이하인가?', 'sub m');
    s += L('M770 112H924') + T(846, 98, '아니요', 'sub m b') + R(930, 64, 326, 96, 'quiet') + T(1093, 104, '끝 · 명령을 처리한다', 'key m') + T(1093, 136, '나머지는 볼 필요가 없다', 'sub m');
    s += L('M614 166V214', 'py') + T(630, 198, '예', 'sub b') + R(464, 220, 300, 96, 'box') + T(614, 260, '② 꺼낸다', 'key m') + T(614, 292, '힙에서 꺼내기 O(log H)', 'sub m');
    s += L('M614 322V370', 'py') + R(464, 376, 300, 96, 'box') + T(614, 416, '③ Entry와 비교한다', 'key m') + T(614, 448, '시각이 같은가?', 'sub m');
    s += L('M770 404H842V290H924', 'ok') + T(834, 372, '같다', 'sub e b c-ok') + R(930, 244, 326, 92, 'ok') + T(1093, 284, 'A를 지운다', 'key m') + T(1093, 314, '해시맵, 리스트, 사용량 정리', 'sub m');
    s += L('M770 444H924', 'warn') + T(846, 472, '다르다', 'sub m b c-warn') + R(930, 398, 326, 92, 'warn') + T(1093, 438, 'B의 알림만 버린다', 'key m') + T(1093, 468, '데이터는 그대로 둔다', 'sub m');
    return s + L('M1262 290H1270V536H452V112H459', 'ink') + L('M1262 444H1270', 'ink', '') + T(860, 526, '다음 루트를 다시 본다', 'sub m b');
  },
};

export default { SQ4: heap, 'SQ4-1': complete, 'SQ4-2': mapping, 'SQ4-3': queue, 'SQ4-6': bst, 'SQ4-7': ttl };
