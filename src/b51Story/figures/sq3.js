import { R, T, L, B, SRC } from './kit.js';

// 같은 데이터 A, B, C, D를 모든 그림에서 같은 순서로 쓴다. 노란색은 칸이 바뀐 항목, 초록색은 바뀐 연결이다.
const listSource = `<p><a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>의 <code>_unlink</code>, <code>_link_after</code>, <code>move_to_front</code></p>`;
const cost = (y, a, b, c) => T(1160, y, a, `result m c-${c}`) + T(1160, y + 28, b, 'sub m');
const two = (h, a, b) => R(0, 0, 630, h, 'area', 14) + R(650, 0, 630, h, 'area', 14) + T(24, 38, '배열', 'key') + T(606, 38, a, 'sub e mut') + T(674, 38, '이중 연결 리스트', 'key') + T(1256, 38, b, 'sub e mut');

const reach = {
  steps: ['비교'], height: 484,
  alt: '배열은 2번 칸으로 바로 간다. 연결 리스트는 head에서 A, B를 거쳐 C에 닿는다. C의 참조를 이미 알면 바로 닿는다.',
  source: '개념도 · 노드의 위치는 설명을 위한 가상의 자리이다.',
  render() {
    let s = '';
    [['배열', '인덱스 2를 앎'], ['연결 리스트', '참조를 모름'], ['연결 리스트', '참조를 이미 앎']].forEach(([a, b], i) => { s += R(0, i * 164, 1280, 156, 'area', 14) + T(24, i * 164 + 72, a, 'key') + T(24, i * 164 + 102, b, 'sub mut'); });
    [...'ABCD'].forEach((v, i) => { const x = 420 + i * 150; s += R(x, 64, 150, 58, i === 2 ? 'ok' : 'box', 0) + T(x + 75, 101, v, 'result m') + T(x + 75, 145, i + '번', 'sub m mut'); });
    s += T(230, 50, 'items[2]', 'code') + L('M344 42H795V58', 'ok') + cost(78, 'O(1)', '한 번에 계산', 'ok');
    [0, 1].forEach(r => {
      const y = 164 * (r + 1) + 62; s += B(230, y, 90, 50, r ? 'node' : 'head', r ? 'ok' : 'quiet', 'code');
      [...'ABCD'].forEach((v, i) => { const x = 420 + i * 166, hot = i === 2; s += R(x, y - 4, 100, 58, hot ? 'ok' : !r && i < 2 ? 'warn' : 'box') + T(x + 50, y + 34, v, 'result m'); if (i) s += L(`M${x - 62} ${y + 25}H${x - 5}`, !r && i < 3 ? 'warn' : 'ink', !r && i < 3 ? 'end' : 'both'); });
      s += r ? L(`M275 ${y - 4}V${y - 32}H802V${y - 9}`, 'ok') : L(`M324 ${y + 25}H414`, 'warn') + [0, 1, 2].map(i => T([369, 551, 717][i], y + 4, i + 1, 'key m c-warn')).join('');
    });
    return s + cost(242, 'O(n)', '앞에서부터 따라감', 'warn') + cost(406, 'O(1)', '참조로 바로 감', 'ok');
  },
};

// 3-3 가리키는 일은 같고 다룰 수 있는 방법이 다르다.
const pointer = {
  steps: ['비교'], height: 540,
  alt: 'Python의 참조는 객체를 가리키고 이름과 필드로만 따라간다. C의 포인터는 주소를 담으므로 배열 안에서 1을 더해 옆 칸으로 갈 수 있고, 할당한 메모리를 직접 돌려준다.',
  source: '개념도 · C의 int를 4바이트로 가정했다.',
  render() {
    let s = R(0, 0, 630, 540, 'area', 14) + R(650, 0, 630, 540, 'area', 14) + T(24, 42, 'Python의 참조', 'result') + T(674, 42, 'C의 포인터', 'result') + T(606, 40, '객체를 가리킨다', 'key e c-py') + T(1256, 40, '메모리 주소를 담는다', 'key e c-warn');
    // 위: 노드 따라가기는 같다
    [[0, 'node.next', 'py'], [650, 'node->next', 'warn']].forEach(([x, code, c]) => {
      s += T(x + 24, 88, '이웃으로 가기', 'sub mut') + B(x + 24, 104, 110, 62, 'A', 'box', 'result') + L(`M${x + 138} 135H${x + 430}`, c) + B(x + 436, 104, 110, 62, 'B', 'box', 'result') + T(x + 285, 122, code, 'code m');
    });
    s += `<path d="M24 196H606M674 196H1256" class="ln"/>` + T(24, 232, '배열의 옆 칸으로 가기', 'sub mut') + T(674, 232, '배열의 옆 칸으로 가기', 'sub mut');
    [0, 1, 2, 3].forEach(i => {
      s += R(24 + i * 130, 290, 130, 62, i === 1 ? 'py' : 'box', 0) + T(89 + i * 130, 331, [10, 20, 30, 40][i], 'result m') + T(89 + i * 130, 378, `items[${i}]`, `sub m${i === 1 ? ' b' : ' mut'}`);
      s += R(674 + i * 130, 290, 130, 62, i < 2 ? 'warn' : 'box', 0) + T(739 + i * 130, 331, [10, 20, 30, 40][i], 'result m') + T(739 + i * 130, 378, `주소 ${1000 + i * 4}`, `sub m${i < 2 ? ' b' : ' mut'}`);
    });
    s += T(24, 272, '번호를 적으면 Python이 칸을 찾아 준다', 'sub') + T(739, 262, 'p', 'code m') + L('M739 268V285', 'warn') + T(869, 262, 'p + 1', 'code m') + L('M869 268V285', 'warn') + T(1256, 264, '주소에 1칸을 더한다', 'sub e');
    s += `<path d="M24 406H606M674 406H1256" class="ln"/>` + T(24, 442, '다 쓴 메모리', 'sub mut') + T(674, 442, '다 쓴 메모리', 'sub mut')
      + T(24, 486, 'Python이 돌려준다', 'key') + T(674, 486, 'malloc으로 받은 것은 free로 돌려준다', 'key') + T(24, 518, '주소는 코드에 나타나지 않는다', 'sub') + T(674, 518, '프로그래머가 관리한다', 'sub');
    return s;
  },
};

// 3-4 넣기와 빼기. 리스트는 노드의 자리를 고정하고 연결만 바꾼다.
const change = {
  steps: ['비교'], height: 660,
  alt: 'B와 C 사이에 X를 넣으면 배열은 C와 D를 밀고 이중 연결 리스트는 참조 4개를 적는다. B를 빼면 배열은 C와 D를 당기고 이중 연결 리스트는 A와 C를 잇는다.',
  source: '개념도 · 경계 노드는 그리지 않았다. 빠지는 노드의 참조 2개를 비우는 일은 세지 않았다.', evidence: listSource,
  render() {
    let s = '';
    const cells = (x, y, a, hot, c) => [...a].map((v, i) => R(x + i * 104, y, 104, 52, v === ' ' ? 'void' : hot.includes(v) ? c(v) : 'box', 0) + (v === ' ' ? '' : T(x + 52 + i * 104, y + 36, v, 'result m'))).join('');
    const nodes = (y, list) => Object.entries(list).map(([v, [x, dy, c]]) => B(x, y + dy, 72, 52, v, c, 'result')).join('');
    [['넣기 · B와 C 사이에 X', 0], ['빼기 · B', 334]].forEach(([name, y], i) => {
      s += R(0, y, 630, 326, 'area', 14) + R(650, y, 630, 326, 'area', 14) + T(24, y + 38, '배열', 'key') + T(606, y + 38, name, 'sub e b') + T(674, y + 38, '이중 연결 리스트', 'key') + T(1256, y + 38, name, 'sub e b');
      s += T(24, y + 90, '전', 'sub') + T(24, y + 212, '후', 'sub') + cells(62, y + 58, 'ABCD ', i ? 'B' : '', () => 'py');
      s += cells(62, y + 180, i ? 'ACD  ' : 'ABXCD', i ? 'CD' : 'XCD', v => v === 'X' ? 'py' : 'warn');
      s += i ? [2, 3].map(k => L(`M${62 + k * 104 + 40} ${y + 114}L${62 + (k - 1) * 104 + 62} ${y + 175}`, 'warn')).join('') : [2, 3].map(k => L(`M${62 + k * 104 + 64} ${y + 114}L${62 + (k + 1) * 104 + 42} ${y + 175}`, 'warn')).join('');
      s += T(62, y + 282, 'C와 D가 한 칸씩 ' + (i ? '당겨진다' : '밀린다'), 'key c-warn') + T(606, y + 282, '뒤의 항목 수만큼 · O(n)', 'sub e') ;
    });
    const near = (y, x1, x2, k = 'ink') => L(`M${x1 + 76} ${y}H${x2 - 4}`, k, 'both');
    // 넣기
    s += T(674, 90, '전', 'sub') + T(674, 212, '후', 'sub');
    const A = 720, Bx = 860, C = 1040, D = 1180;
    s += nodes(58, { A: [A, 0, 'box'], B: [Bx, 0, 'box'], C: [C, 0, 'box'], D: [D, 0, 'box'] }) + near(84, A, Bx) + near(84, Bx, C) + near(84, C, D);
    s += nodes(150, { A: [A, 0, 'box'], B: [Bx, 0, 'box'], C: [C, 0, 'box'], D: [D, 0, 'box'], X: [950, 66, 'py'] }) + near(176, A, Bx) + near(176, C, D)
      + L('M898 206L945 236', 'ok', 'both') + L('M1027 236L1074 206', 'ok', 'both');
    s += T(720, 302, '적는 참조 4개 · 밀리는 항목 없음', 'key c-ok') + T(1256, 302, 'O(1)', 'result e c-ok');
    // 빼기
    s += T(674, 424, '전', 'sub') + T(674, 546, '후', 'sub');
    s += nodes(392, { A: [A, 0, 'box'], B: [Bx, 0, 'py'], C: [C, 0, 'box'], D: [D, 0, 'box'] }) + near(418, A, Bx) + near(418, Bx, C) + near(418, C, D);
    s += nodes(524, { A: [A, 0, 'box'], B: [Bx, 0, 'void'], C: [C, 0, 'box'], D: [D, 0, 'box'] }) + near(550, C, D) + L('M770 519C800 474 1030 474 1062 519', 'ok', 'both');
    return s + T(720, 626, '서로 잇는 참조 2개', 'key c-ok') + T(1256, 626, 'O(1)', 'result e c-ok');
  },
};

const move = {
  steps: ['비교'], height: 620,
  alt: '배열에서는 네 항목의 칸이 모두 바뀐다. 이중 연결 리스트에서는 노드가 그대로 있고 참조 여섯 개만 바뀐다.',
  source: '개념도 · 바뀐 참조 6개는 미션의 DoublyLinkedList를 실행해 확인했다. 노드의 위치는 가상의 자리이다.', evidence: listSource,
  render() {
    let s = two(620, '항목이 칸을 옮긴다', '노드는 그대로, 참조만 바뀐다');
    const ax = i => 84 + i * 130;
    const row = (y, a, c) => [...a].map((v, i) => R(ax(i), y, 130, 62, c, 0) + T(ax(i) + 65, y + 41, v, 'result m') + T(ax(i) + 65, y + (c === 'box' ? -10 : 86), i + '번', 'sub m mut')).join('');
    s += T(24, 138, '처음', 'sub') + T(24, 340, '옮긴 뒤', 'sub') + row(100, 'ABCD', 'box') + row(302, 'DABC', 'warn')
      + [0, 1, 2].map(i => L(`M${ax(i) + 75} 166L${ax(i + 1) + 55} 296`, 'warn')).join('') + L(`M${ax(3) + 40} 166C${ax(3) - 60} 250 ${ax(0) + 200} 210 ${ax(0) + 70} 296`, 'py');
    const w = { head: 62, A: 66, B: 66, C: 66, D: 66, tail: 62 }, X = { head: 664, A: 768, B: 870, C: 972, D: 1074, tail: 1178 }, mid = k => X[k] + w[k] / 2;
    const nodes = (y, hot) => Object.keys(X).map(k => k.length > 1 ? B(X[k], y + 6, 78, 50, k, 'quiet', 'sub') : B(X[k], y, 66, 62, k, k === hot ? 'py' : 'box', 'result')).join('');
    const near = (y, a, b) => L(`M${X[a] + (a === 'head' ? 82 : 70)} ${y + 31}H${X[b] - 4}`, 'ink', 'both');
    s += nodes(100, 'D') + [['head', 'A'], ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'tail']].map(p => near(100, ...p)).join('');
    s += nodes(302, 'D') + near(302, 'A', 'B') + near(302, 'B', 'C')
      + L(`M${mid('head') + 8} 303C${mid('head') + 20} 200 ${mid('D') + 12} 200 ${mid('D') + 12} 297`, 'ok', 'both')
      + L(`M${mid('A')} 297C${mid('A') + 10} 236 ${mid('D') - 30} 236 ${mid('D') - 14} 297`, 'ok', 'both')
      + L(`M${mid('C')} 369C${mid('C') + 10} 420 ${mid('tail') - 4} 420 ${mid('tail') + 8} 363`, 'ok', 'both');
    s += T(674, 92, '처음', 'sub') + T(674, 394, '옮긴 뒤', 'sub');
    s += T(315, 462, '칸이 바뀐 항목 4개', 'result m c-warn') + T(315, 496, '항목이 n개면 n개가 바뀐다 · O(n)', 'key m');
    s += T(965, 462, '바뀐 참조 6개', 'result m c-ok') + T(965, 496, '항목이 늘어도 6개 · O(1)', 'key m');
    const order = x => [...'DABC'].map((v, i) => B(x + i * 84, 548, 56, 46, v, v === 'D' ? 'py' : 'box') + (i ? L(`M${x + i * 84 - 25} 571H${x + i * 84 - 4}`) : '')).join('');
    return s + T(24, 578, '읽는 순서', 'sub') + order(150) + T(674, 578, 'next를 따라간 순서', 'sub') + order(870);
  },
};

// 3-4 앞 노드를 아는 방법
const links = {
  steps: ['비교'], height: 400,
  alt: 'B의 참조만 알 때 단일 연결 리스트는 head에서 A를 찾아야 하고, 이중 연결 리스트는 B의 prev로 A를 바로 안다.',
  source: '개념도 · 노드의 위치는 가상의 자리이다.', evidence: listSource,
  render: () => [0, 1].map(r => {
    const y = r * 206, X = [420, 590, 760, 930];
    let s = R(0, y, 1280, 194, 'area', 14) + T(24, y + 46, r ? '이중 연결' : '단일 연결', 'result') + T(24, y + 84, r ? '노드에 prev와 next' : '노드에 next만', 'sub') + T(24, y + 126, r ? 'B의 prev가 A를 알려 준다' : 'A를 찾으러 head부터 간다', 'sub b c-' + (r ? 'ok' : 'warn'));
    s += B(290, y + 72, 84, 58, 'head', 'quiet', 'code');
    [...'ABCD'].forEach((v, i) => { s += B(X[i], y + 72, 104, 58, v, i === 1 ? 'py' : i ? 'box' : r ? 'ok' : 'warn', 'result') + L(`M${(i ? X[i - 1] + 104 : 374) + 4} ${y + 101}H${X[i] - 5}`, !r && i < 2 ? 'warn' : 'ink', r ? 'both' : 'end'); });
    s += T(642, y + 40, '아는 참조', 'sub m c-py b') + L(`M642 ${y + 46}V${y + 67}`, 'py') + (r ? L(`M620 ${y + 134}V${y + 166}H472V${y + 135}`, 'ok') + T(546, y + 158, 'prev', 'ev m c-ok') : T(397, y + 92, '1', 'sub m b c-warn') + T(557, y + 92, '2', 'sub m b c-warn'));
    return s + T(1160, y + 92, r ? 'O(1)' : 'O(n)', `result m c-${r ? 'ok' : 'warn'}`) + T(1160, y + 122, r ? '바로 앞 노드에 닿음' : '앞 노드를 찾는 비용', 'sub m');
  }).join(''),
};

const memory = {
  steps: ['비교'], height: 590,
  alt: '배열은 이어진 칸에 참조를 담아 CPU가 이웃한 칸을 한 묶음으로 가져온다. 추가적인 앞뒤 연결 참조는 없지만 칸의 참조와 객체는 메모리를 쓴다. 연결 리스트의 노드는 떨어져 있고 앞뒤 참조를 더 가진다.',
  source: '개념도 · 묶음의 크기와 객체의 위치는 컴퓨터와 실행 상황에 따라 다르다. 속도를 잰 그림이 아니다.',
  render() {
    let s = R(0, 0, 1280, 272, 'area', 14) + R(0, 288, 1280, 302, 'area', 14) + T(24, 38, '배열 · Python list', 'key') + T(24, 326, '이중 연결 리스트', 'key');
    const obj = { A: 560, B: 250, C: 790, D: 400 };
    for (let i = 0; i < 8; i++) s += R(250 + i * 78, 92, 78, 50, i < 4 ? 'box' : 'void', 0) + T(289 + i * 78, 124, i < 4 ? '참조' : '빈칸', 'sub m' + (i < 4 ? '' : ' mut'));
    s += R(244, 84, 324, 66, 'highlight', 8) + T(406, 72, 'CPU가 한 번에 가져오는 묶음', 'sub m b c-py') + T(24, 124, '이어진 칸', 'sub') + T(24, 228, '흩어진 객체', 'sub');
    [...'ABCD'].forEach((v, i) => { s += L(`M${289 + i * 78} 146L${obj[v] + 35} 194`, 'ink') + B(obj[v], 200, 70, 46, v, 'quiet'); });
    const note = (y, top, a, b, c, d, k) => T(906, y, top, 'sub mut') + T(906, y + 34, a, 'key c-' + k) + T(906, y + 64, b, 'key c-' + k) + T(906, y + 106, c, 'sub') + T(906, y + 134, d, 'sub');
    s += note(66, '항목마다 드는 공간', '추가적인 앞뒤', '연결 참조가 없음', '칸의 참조와 객체는 메모리를 쓴다', '미리 둔 빈칸도 공간이다', 'ok');
    // 배열과 같은 조건으로, 노드도 항목을 가리키는 참조와 객체를 따로 그린다.
    const P = { A: [250, 342], B: [660, 342], C: [300, 470], D: [650, 470] };
    s += L('M468 367H648', 'ink', 'both') + L('M830 400V450H334V460', 'ink', 'both') + L('M518 495H638', 'ink', 'both');
    Object.entries(P).forEach(([v, [x, y]]) => {
      s += R(x - 6, y - 6, 216, 62, 'highlight', 8);
      ['prev', '참조', 'next'].forEach((t, i) => { s += R(x + i * 68, y, 68, 50, i === 1 ? 'box' : 'warn', 0) + T(x + 34 + i * 68, y + 33, t, 'sub m'); });
      s += L(`M${x + 102} ${y + 50}V${y + 66}`, 'ink') + R(x + 67, y + 68, 70, 30, 'quiet', 8) + T(x + 102, y + 91, v, 'key m');
    });
    return s + T(24, 374, '흩어진 노드', 'sub') + T(24, 432, '흩어진 객체', 'sub') + note(354, '항목마다 드는 공간', '앞뒤 참조 2개와', '노드 객체가 더 필요함', '노드의 참조와 객체도 메모리를 쓴다', '묶음이 노드마다 따로 온다', 'warn');
  },
};

// 3-7 순서가 바뀐 뒤 고쳐야 하는 해시맵의 기록
const record = {
  steps: ['비교'], height: 520,
  alt: '해시맵에 배열의 번호를 적으면 D를 앞으로 옮길 때 네 키의 번호를 모두 고쳐야 한다. 노드의 참조를 적으면 해시맵의 기록은 하나도 고치지 않는다.',
  source: '개념도 · 미션은 Entry의 lru_node에 노드의 참조를 저장한다.',
  evidence: `<p><a href="${SRC}mini_redis/store.py">store.py</a>의 <code>Entry.lru_node</code></p>`,
  render() {
    let s = R(0, 0, 630, 520, 'area', 14) + R(650, 0, 630, 520, 'area', 14) + T(24, 38, '배열의 번호를 적으면', 'key') + T(674, 38, '노드의 참조를 적으면', 'key') + T(606, 38, 'D를 맨 앞으로 옮긴 뒤', 'sub e mut') + T(1256, 38, 'D를 맨 앞으로 옮긴 뒤', 'sub e mut');
    [[0, '배열'], [650, '이중 연결 리스트']].forEach(([x, t]) => { s += T(x + 24, 84, '해시맵의 기록', 'sub') + T(x + 390, 84, t, 'sub'); });
    const order = 'DABC';
    [...'ABCD'].forEach((v, i) => {
      const y = 98 + i * 72, at = order.indexOf(v), ty = 98 + at * 72;
      s += B(24, y, 60, 56, v, v === 'D' ? 'py' : 'box', 'result') + R(92, y, 150, 56, 'warn') + T(167, y + 36, `${i}번 → ${at}번`, 'key m')
        + R(390, 98 + i * 72, 216, 56, order[i] === 'D' ? 'py' : 'warn', 0) + T(410, 98 + i * 72 + 35, `${i}번`, 'sub mut') + T(498, 98 + i * 72 + 38, order[i], 'result m') + L(`M248 ${y + 28}L384 ${ty + 28}`, 'warn');
      s += B(674, y, 60, 56, v, v === 'D' ? 'py' : 'box', 'result') + R(742, y, 150, 56, 'quiet') + T(817, y + 35, `${v} 노드 ●`, 'sub m b')
        + B(1040, y, 140, 56, v, v === 'D' ? 'py' : 'box', 'result') + L(`M898 ${y + 28}H1034`, 'ink');
    });
    // 리스트의 새 순서: D → A → B → C
    s += L('M1184 340H1226V126H1186', 'ok') + [0, 1].map(i => L(`M1110 ${158 + i * 72}V${166 + i * 72}`, 'ink', '')).join('');
    s += T(315, 436, '고칠 기록 4개', 'result m c-warn') + T(315, 474, '항목이 늘면 고칠 기록도 늘어난다', 'sub m');
    return s + T(965, 436, '고칠 기록 0개', 'result m c-ok') + T(965, 474, '새 순서 D → A → B → C는 노드끼리의 연결에만 있다', 'sub m');
  },
};

export default { 'SQ3-1': reach, 'SQ3-3': pointer, 'SQ3-4a': change, 'SQ3-4b': move, 'SQ3-4c': links, 'SQ3-5': memory, 'SQ3-7': record };
