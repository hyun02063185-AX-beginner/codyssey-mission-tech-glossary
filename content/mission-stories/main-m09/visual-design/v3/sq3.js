// SQ3. 그림이 먼저, 글은 P. 같은 데이터 A, B, C, D를 세 그림에서 같은 순서로 쓴다.
const map = `<ol class="v3-map"><li><b>1단계 · 닿기</b><span class="on">3-1 배열의 인덱스</span><span class="on">3-2 객체의 참조</span><span>3-3 Python 참조와 C 포인터</span></li>
<li><b>2단계 · 옮기기</b><span class="on">3-4 삽입 · 삭제 · 이동 비교</span></li><li><b>3단계 · 비용과 조합</b><span class="on">3-5 메모리와 관리 비용</span><span class="on">3-6 연속된 칸과 CPU 캐시</span><span>3-7 해시맵과 함께 쓰기</span></li></ol>`;
const cost = (y, a, b, c) => T(1160, y, a, `result m c-${c}`) + T(1160, y + 28, b, 'sub m');
mount3({
  id: 'SQ3', group: '사이드 퀘스트', pos: '사이드 퀘스트 3 / 4', side: map, prev: '본편으로 돌아가기', next: '본편으로 돌아가기',
  figures: [{ heading: '3-1 · 3-2 세 번째 항목 C에 닿는 방법', lead: '배열은 번호로, 연결 리스트는 참조로 찾아간다.', height: 484,
    source: '개념도 · 노드의 위치는 설명을 위한 가상의 자리이다.', alt: '배열은 2번 칸으로 바로 간다. 연결 리스트는 head에서 A, B를 거쳐 C에 닿는다. C의 참조를 이미 알면 바로 닿는다.',
    render() {
      let s = '';
      [['배열', '인덱스 2를 앎'], ['연결 리스트', '참조를 모름'], ['연결 리스트', '참조를 이미 앎']].forEach(([a, b], i) => { s += R(0, i * 164, 1280, 156, 'area', 14) + T(24, i * 164 + 72, a, 'key') + T(24, i * 164 + 102, b, 'sub mut'); });
      [...'ABCD'].forEach((v, i) => { const x = 420 + i * 150; s += R(x, 64, 150, 58, i === 2 ? 'ok' : 'box', 0) + T(x + 75, 101, v, 'result m') + T(x + 75, 145, i + '번', 'sub m mut'); });
      s += T(230, 50, 'items[2]', 'code') + L('M344 42H795V58', 'ok') + cost(78, 'O(1)', '한 번에 계산', 'ok');
      [0, 1].forEach(r => { const y = 164 * (r + 1) + 62; s += B(230, y, 90, 50, r ? 'node' : 'head', r ? 'ok' : 'quiet', 'code');
        [...'ABCD'].forEach((v, i) => { const x = 420 + i * 166, hot = i === 2; s += R(x, y - 4, 100, 58, hot ? 'ok' : !r && i < 2 ? 'warn' : 'box') + T(x + 50, y + 34, v, 'result m'); if (i) s += L(`M${x - 62} ${y + 25}H${x - 5}`, !r && i < 3 ? 'warn' : 'ink', !r && i < 3 ? 'end' : 'both'); });
        s += r ? L(`M275 ${y - 4}V${y - 32}H802V${y - 9}`, 'ok') : L(`M324 ${y + 25}H414`, 'warn') + [0, 1, 2].map(i => T([369, 551, 717][i], y + 4, i + 1, 'key m c-warn')).join(''); });
      return s + cost(242, 'O(n)', '앞에서부터 따라감', 'warn') + cost(406, 'O(1)', '참조로 바로 감', 'ok');
    } },
  { heading: '3-4 마지막 D를 맨 앞으로', lead: '같은 순서 A, B, C, D에서 같은 이동을 한다. 노란 칸과 초록 연결이 바뀐 부분이다.', height: 620,
    caution: '연결 리스트의 O(1)은 옮길 노드의 참조를 이미 알 때의 비용이다. 모르면 먼저 찾아야 하므로 최악의 경우 O(n)이 더 든다.',
    source: '개념도 · 바뀐 참조 6개는 미션의 DoublyLinkedList를 실행해 확인했다. 노드의 위치는 가상의 자리이다.',
    alt: '배열에서는 네 항목의 칸이 모두 바뀐다. 이중 연결 리스트에서는 노드가 그대로 있고 참조 여섯 개만 바뀐다.',
    render() {
      let s = R(0, 0, 630, 620, 'area', 14) + R(650, 0, 630, 620, 'area', 14) + T(24, 38, '배열', 'key') + T(606, 38, '항목이 칸을 옮긴다', 'sub e mut') + T(674, 38, '이중 연결 리스트', 'key') + T(1256, 38, '노드는 그대로, 참조만 바뀐다', 'sub e mut');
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
    } },
  { heading: '3-5 · 3-6 메모리에 놓인 모습', lead: '배열의 칸은 이어져 있고, 연결 리스트의 노드는 떨어져 있을 수 있다.', height: 560,
    caution: '이중 연결 리스트는 메모리를 아끼려고 쓰는 것이 아니다. 메모리를 더 쓰는 대신 순서를 빨리 바꾼다.',
    source: '개념도 · 묶음의 크기와 객체의 위치는 컴퓨터와 실행 상황에 따라 다르다. 속도를 잰 그림이 아니다.',
    alt: '배열은 이어진 칸에 참조를 담아 CPU가 이웃한 칸을 한 묶음으로 가져온다. 연결 리스트의 노드는 떨어져 있고 앞뒤 참조를 더 가진다.',
    render() {
      let s = R(0, 0, 1280, 272, 'area', 14) + R(0, 288, 1280, 272, 'area', 14) + T(24, 38, '배열 · Python list', 'key') + T(24, 326, '이중 연결 리스트', 'key');
      const obj = { A: 560, B: 250, C: 790, D: 400 };
      for (let i = 0; i < 8; i++) s += R(250 + i * 86, 92, 86, 50, i < 4 ? 'box' : 'void', 0) + T(293 + i * 86, 124, i < 4 ? '참조' : '빈칸', 'sub m' + (i < 4 ? '' : ' mut'));
      s += R(244, 84, 356, 66, 'highlight', 8) + T(422, 72, 'CPU가 한 번에 가져오는 묶음', 'sub m b c-py') + T(24, 124, '이어진 칸', 'sub') + T(24, 228, '흩어진 객체', 'sub');
      [...'ABCD'].forEach((v, i) => { s += L(`M${293 + i * 86} 146L${obj[v] + 35} 194`, 'ink') + B(obj[v], 200, 70, 46, v, 'quiet'); });
      s += T(1110, 92, '항목마다 더 드는 공간', 'sub m') + T(1110, 130, '없음', 'result m c-ok') + T(1110, 160, '대신 여분의 빈칸을 둔다', 'sub m mut') + T(1110, 222, '이웃한 칸이 함께 온다', 'sub m b c-py');
      const P = { A: [250, 346], B: [690, 360], C: [300, 470], D: [650, 474] };
      const pt = { A: [[462, 366], [684, 380]], B: [[750, 412], [512, 480]], C: [[512, 502], [644, 502]] };
      s += Object.values(pt).map(([a, b]) => L(`M${a}L${b}`, 'ink', 'both')).join('');
      Object.entries(P).forEach(([v, [x, y]]) => { s += R(x - 6, y - 6, 218, 62, 'highlight', 8); ['prev', v, 'next'].forEach((t, i) => { s += R(x + i * 68, y, 68, 50, i === 1 ? 'box' : 'warn', 0) + T(x + 34 + i * 68, y + 33, t, i === 1 ? 'key m' : 'sub m'); }); });
      s += T(24, 430, '흩어진 노드', 'sub') + T(1110, 386, '항목마다 더 드는 공간', 'sub m') + T(1110, 424, '앞뒤 참조 + 노드', 'result m c-warn') + T(1110, 502, '묶음이 노드마다 따로', 'sub m b c-py');
      return s;
    } }],
});
