// V4-2 배열은 칸을 옮기고 리스트는 참조를 고친다. 노드의 자리는 고정한다.
const P3 = { head: [30, 480], A: [220, 370], B: [580, 386], C: [990, 440], D: [420, 590], tail: [1110, 640] };
const STATE = [fieldsOf('ABCD'), { ...fieldsOf('ABC'), D: [null, null] }, fieldsOf('DABC')];
const DIFF = [[], window.V2.moves.cut, window.V2.moves.end];
mount({
  id: 'V4-2', part: 'B5-1 미션 스토리', pos: 'N3', place: '공간 · 용량이 차면 무엇을 지울까', title: '순서 변경과 참조의 수정',
  question: '맨 뒤의 D를 맨 앞으로 옮기면 무엇이 바뀔까?', lead: '배열은 항목들을 다른 칸으로 옮긴다. 이중 연결 리스트는 노드를 그대로 두고 주변의 참조만 고친다.',
  steps: ['처음', '연결 해제', '재연결'], height: 838,
  alt: 'D를 맨 앞으로 옮긴다. 배열은 네 항목의 칸이 모두 바뀐다. 이중 연결 리스트는 노드의 자리가 그대로이고 참조 6개만 바뀐다.',
  status: ['두 구조 모두 A, B, C, D의 순서이다. 노드 D의 참조는 이미 알고 있다.', '배열은 D를 꺼내 3번 칸이 비었다. 리스트는 C와 tail을 서로 이어 D를 떼어 냈다.',
    '배열은 네 항목이 모두 다른 칸으로 갔다. 리스트는 참조 6개만 바뀌었고 B는 그대로이다.'],
  caution: 'O(1) 이동은 옮길 노드를 이미 참조하고 있을 때의 비용이다. 참조가 없으면 앞에서부터 찾아야 하므로 O(n)이 더해진다. 바뀐 참조 6개는 이동 전후의 차이이며, 코드가 대입하는 횟수(8번)와 다르다.',
  source: '개념도 · 바뀐 참조는 미션 DoublyLinkedList를 단계별로 실행해 확인했다. 노드의 자리는 가상의 위치이다.', next: '그렇다면 옮길 노드의 참조는 누가 알려 줄까?', prevTitle: '배열의 칸과 연결 리스트의 노드', nextTitle: '사용 순서를 기억하는 이중 연결 리스트',
  moved: ['리스트가 1만 개로 길어져도 고치는 참조의 수는 같으므로 이 이동은 O(1)이다.', '항목이 n개이고 맨 뒤의 것을 맨 앞으로 옮긴다면 n개가 모두 자리를 바꾼다.'],
  detail: '<h3>코드로 보기</h3><pre>_unlink(node)            # 양옆을 서로 잇기\n_link_after(head, node)  # 맨 앞에 잇기</pre><h3>대입은 8번</h3><p>연결 해제에서 4번, 재연결에서 4번 대입한다. D의 prev와 next를 한 번 비운 뒤 다시 채우므로 전후의 차이 6개보다 두 번 많다. 어느 쪽으로 세어도 항목 수와 관계없이 일정하다.</p><h3>전후로 바뀐 참조 6개</h3><p>C의 next, tail의 prev, D의 prev와 next, head의 next, A의 prev이다. head와 tail의 필드는 그림에서 생략하고 선으로만 나타냈다.</p>',
  quiz: '<p>D 대신 B를 맨 앞으로 옮기면 C의 참조도 바뀔까?</p><details><summary>답</summary><p>바뀐다. B가 빠지면서 C의 prev가 A를 가리키게 된다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>의 <code>_unlink</code>, <code>_link_after</code>, <code>move_to_front</code></p>`,
  render(step) {
    const ax = i => 170 + i * 180, after = [[], ['A', 'B', 'C', ''], ['D', 'A', 'B', 'C']][step];
    let s = R(0, 0, 1280, 262, 'area', 14) + T(22, 38, '배열', 'key') + T(80, 38, '항목이 칸을 옮긴다', 'sub mut');
    const row = (y, a, label, moved) => { s += T(22, y + 38, label, 'sub'); for (let i = 0; i < 4; i++) { const v = a[i]; s += R(ax(i), y, 146, 58, !v ? 'void' : v === 'D' ? 'py' : moved ? 'warn' : 'box') + T(ax(i) + 12, y + 22, i, 'sub mut') + (v ? T(ax(i) + 73, y + 40, v, 'result m') : ''); } };
    row(56, 'ABCD', '처음', false); row(188, after, '지금', step === 2);
    if (step === 1) s += [0, 1, 2].map(i => L(`M${ax(i) + 73} 118V183`, 'ink')).join('') + L(`M${ax(3) + 150} 85H920`, 'py') + T(934, 91, 'D를 꺼냄', 'sub b');
    if (step === 2) s += [0, 1, 2].map(i => L(`M${ax(i) + 96} 118L${ax(i + 1) + 60} 183`, 'warn')).join('') + L(`M${ax(3) + 60} 118C${ax(3) - 40} 162 ${ax(0) + 250} 138 ${ax(0) + 80} 183`, 'py');
    s += T(1100, 110, '칸이 바뀐 항목', 'sub m') + T(1100, 150, `${[0, 0, 4][step]}개`, 'result m') + T(1100, 184, step === 2 ? 'n개라면 n개' : '', 'sub m mut');
    s += R(0, 278, 1280, 446, 'area', 14) + T(22, 316, '이중 연결 리스트', 'key') + T(198, 316, '노드의 자리는 그대로, 참조만 바뀐다', 'sub mut') + T(1258, 316, '가상의 메모리 공간', 'sub e mut');
    s += link(P3, 'A', 'B') + link(P3, 'B', 'C');
    if (!step) s += link(P3, 'head', 'A') + link(P3, 'C', 'D') + link(P3, 'D', 'tail');
    else {
      s += link(P3, 'C', 'D', 'ink', true) + link(P3, 'D', 'tail', 'ink', true) + link(P3, 'C', 'tail', 'ok');
      s += step === 1 ? link(P3, 'head', 'A') : link(P3, 'head', 'A', 'ink', true) + link(P3, 'head', 'D', 'ok') + link(P3, 'D', 'A', 'ok');
    }
    for (const n of ['head', 'A', 'B', 'C', 'D', 'tail']) s += card(P3, n, STATE[step][n], { cls: n === 'D' ? 'py' : 'box', changed: DIFF[step] });
    s += T(90, 616, '전후로 바뀐 참조', 'sub m') + T(90, 654, `${DIFF[step].length}개`, 'result m c-ok') + (step ? T(90, 686, '길어져도 같다', 'sub m mut') : '');
    s += T(0, 790, '논리적인 순서', 'key') + strip(['ABCD', 'ABC', 'DABC'][step], 170, 758, 130, n => n === 'D' ? 'py' : 'box') + (step === 1 ? T(580, 789, 'D는 잠시 순서에서 빠져 있다', 'sub mut') : '');
    return s;
  },
});
