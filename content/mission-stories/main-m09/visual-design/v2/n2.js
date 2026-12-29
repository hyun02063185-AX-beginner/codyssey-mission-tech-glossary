// V4-1 같은 A, B, C, D를 배열의 칸과 떨어진 노드에 저장한다
const P2 = { head: [30, 440], A: [220, 320], B: [560, 336], C: [960, 400], D: [540, 540], tail: [1110, 590] }, F2 = fieldsOf('ABCD');
mount({
  id: 'V4-1', part: 'B5-1 미션 스토리', pos: 'N2', place: '공간 · 용량이 차면 무엇을 지울까', title: '배열의 칸과 연결 리스트의 노드',
  question: '같은 순서 A, B, C, D를 저장하는 방법은 어떻게 다를까?', lead: '배열은 번호가 붙은 칸의 위치로 순서를 나타낸다. 연결 리스트는 떨어져 있는 노드들이 서로를 가리키는 참조로 순서를 나타낸다.',
  steps: ['배열의 칸', '떨어진 노드', '참조 연결', '세 번째 찾기'], height: 776,
  alt: '배열은 0번부터 3번까지 이어진 칸에 A, B, C, D를 담는다. 연결 리스트는 떨어져 있는 네 노드가 prev와 next 참조로 이어진다. 세 번째 항목은 배열에서 바로 읽고, 리스트에서는 A와 B를 거쳐 찾는다.',
  status: ['배열의 칸은 나란히 이어져 있고 번호가 붙어 있다. 0번 칸이 첫 번째이다.', '노드들은 서로 떨어져 있다. 지금은 어떤 노드가 먼저인지 알 수 없다.',
    'prev와 next에 이웃의 참조를 담았다. next를 따라가면 A, B, C, D의 순서가 나온다.', '배열은 2번 칸을 바로 읽는다. 연결 리스트는 A와 B를 거쳐야 C에 도착한다.'],
  caution: '노드가 놓인 자리는 설명을 위한 가상의 위치이며 실제 메모리 주소가 아니다. 순서는 자리가 아니라 참조가 정한다.',
  source: '개념도 · 배열의 칸은 단순하게 그렸다. 파이썬 list의 칸도 객체의 참조를 담는다. 노드의 필드와 head, tail은 미션의 이중 연결 리스트와 같다.', next: '순서를 바꿀 때는 두 구조에서 각각 무엇이 움직일까?', prevTitle: '데이터 삭제와 버킷 배열의 유지', nextTitle: '순서 변경과 참조의 수정',
  moved: ['참조는 다른 객체에 접근하는 연결 정보이다.', '양 끝의 head와 tail은 데이터가 없는 경계 노드이다.', '번호로 읽을 때는 배열이 유리하다.'],
  detail: '<h3>파이썬의 배열</h3><p>그림에서는 항목을 칸 안에 그렸지만, 파이썬 <code>list</code>의 칸에도 객체의 참조가 들어 있다. 두 구조의 차이는 참조가 있느냐가 아니라 <strong>무엇이 순서를 정하느냐</strong>이다. 배열의 참조는 그 칸의 항목을 가리킬 뿐, 다음 항목이 무엇인지는 알려 주지 않는다. 연결 리스트의 <code>next</code>는 다음 노드를 가리킨다.</p><h3>코드로 보기</h3><pre>class Node:\n    __slots__ = ("prev", "next", "data")</pre>',
  quiz: '<p>노드 B를 다른 자리에 옮겨 그리면 순서가 바뀔까?</p><details><summary>답</summary><p>바뀌지 않는다. 순서는 참조가 정한다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>의 <code>Node</code>, <code>DoublyLinkedList</code></p>`,
  render(step) {
    const find = step === 3;
    let s = R(0, 0, 1280, 212, 'area', 14) + T(22, 38, '배열', 'key') + T(80, 38, '나란히 이어진 칸 · 위치가 곧 순서', 'sub mut');
    [...'ABCD'].forEach((v, i) => { s += R(320 + i * 160, 82, 160, 76, find && i === 2 ? 'py' : 'box', 0) + T(400 + i * 160, 131, v, 'result m') + T(400 + i * 160, 188, `${i}번`, 'sub m mut'); });
    if (find) s += L('M720 50V76', 'py') + T(740, 62, '2번 칸으로 바로', 'sub b') + T(1100, 116, '읽은 칸', 'sub m') + T(1100, 152, '1개', 'result m');
    s += R(0, 228, 1280, 440, step ? 'area' : 'void', 14) + T(22, 266, '이중 연결 리스트', `key${step ? '' : ' mut'}`) + T(198, 266, '떨어진 노드 · 참조가 곧 순서', 'sub mut') + T(1258, 266, '가상의 메모리 공간', 'sub e mut');
    if (step >= 1) {
      const all = ['head', ...'ABCD', 'tail'];
      if (step >= 2) for (let i = 0; i < 5; i++) s += link(P2, all[i], all[i + 1], find && i < 3 ? 'py' : 'ink');
      all.forEach(n => s += card(P2, n, F2[n], { blank: step < 2, cls: find && n === 'C' ? 'py' : find && 'AB'.includes(n) ? 'warn' : 'box' }));
      if (find) s += T(1100, 330, '거친 노드', 'sub m') + T(1100, 366, '3개', 'result m');
    }
    s += T(0, 730, '논리적인 순서', 'key') + (step >= 2 ? strip('ABCD', 170, 698, 130, n => find && n === 'C' ? 'py' : 'box') + T(720, 729, 'head에서 next를 따라간 결과', 'sub mut') : T(170, 729, step ? '참조가 없으면 알 수 없다' : '배열은 0번부터 읽으면 된다', 'sub mut'));
    return s;
  },
});
