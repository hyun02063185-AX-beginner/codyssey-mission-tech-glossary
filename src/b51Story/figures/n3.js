import { R, T, L, SRC } from './kit.js';
import { fieldsOf, link, card, strip } from './nodes.js';
import model from './model.json';

// 이중 연결 리스트의 순서 변경. 노드의 자리는 고정하고 참조만 고친다. 배열과의 비교는 SQ3 3-4에 있다.
export const P3 = { head: [30, 480], A: [220, 370], B: [580, 386], C: [990, 440], D: [420, 590], tail: [1110, 640] };
export const STATE = [fieldsOf('ABCD'), { ...fieldsOf('ABC'), D: [null, null] }, fieldsOf('DABC')];
const DIFF = [[], model.V2.moves.cut, model.V2.moves.end];
export default {
  title: '사용 순서와 이중 연결 리스트',
  question: '방금 쓴 데이터를 맨 앞으로 옮기려면 무엇을 바꾸어야 할까?',
  steps: ['처음', '연결 해제', '재연결'], height: 560,
  alt: 'D를 맨 앞으로 옮긴다. 이중 연결 리스트는 노드의 자리가 그대로이고 참조 6개만 바뀐다.',
  status: ['A, B, C, D의 순서이다. 방금 쓴 D의 참조는 이미 알고 있다.', 'C와 tail을 서로 이어 D를 떼어 냈다.', 'D를 맨 앞에 이었다. 참조 6개만 바뀌었고 B는 그대로이다.'],
  caution: 'O(1) 이동은 옮길 노드를 이미 참조하고 있을 때의 비용이다. 참조가 없으면 앞에서부터 찾아야 하므로 O(n)이 더해진다. 바뀐 참조 6개는 이동 전후의 차이이며, 코드가 대입하는 횟수(8번)와 다르다.',
  source: '개념도 · 바뀐 참조는 미션 DoublyLinkedList를 단계별로 실행해 확인했다. 노드의 자리는 가상의 위치이다.',
  detail: '<h3>코드로 보기</h3><pre>_unlink(node)            # 양옆을 서로 잇기\n_link_after(head, node)  # 맨 앞에 잇기</pre><h3>대입은 8번</h3><p>연결 해제에서 4번, 재연결에서 4번 대입한다. D의 prev와 next를 한 번 비운 뒤 다시 채우므로 전후의 차이 6개보다 두 번 많다. 어느 쪽으로 세어도 항목 수와 관계없이 일정하다.</p><h3>전후로 바뀐 참조 6개</h3><p>C의 next, tail의 prev, D의 prev와 next, head의 next, A의 prev이다. head와 tail의 필드는 그림에서 생략하고 선으로만 나타냈다.</p>',
  evidence: `<p><a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>의 <code>_unlink</code>, <code>_link_after</code>, <code>move_to_front</code></p>`,
  render(step) {
    const P = Object.fromEntries(Object.entries(P3).map(([n, [x, y]]) => [n, [x, y - 278]]));
    let s = R(0, 0, 1280, 446, 'area', 14) + T(22, 38, '이중 연결 리스트', 'key') + T(198, 38, '노드의 자리는 그대로, 참조만 바뀐다', 'sub mut') + T(1258, 38, '가상의 메모리 공간', 'sub e mut');
    s += link(P, 'A', 'B') + link(P, 'B', 'C');
    if (!step) s += link(P, 'head', 'A') + link(P, 'C', 'D') + link(P, 'D', 'tail');
    else {
      s += link(P, 'C', 'D', 'ink', true) + link(P, 'D', 'tail', 'ink', true) + link(P, 'C', 'tail', 'ok');
      s += step === 1 ? link(P, 'head', 'A') : link(P, 'head', 'A', 'ink', true) + link(P, 'head', 'D', 'ok') + link(P, 'D', 'A', 'ok');
    }
    for (const n of ['head', 'A', 'B', 'C', 'D', 'tail']) s += card(P, n, STATE[step][n], { cls: n === 'D' ? 'py' : 'box', changed: DIFF[step] });
    s += T(90, 338, '전후로 바뀐 참조', 'sub m') + T(90, 376, `${DIFF[step].length}개`, 'result m c-ok') + (step ? T(90, 408, '길어져도 같다', 'sub m mut') : '');
    return s + T(0, 512, '논리적인 순서', 'key') + strip(['ABCD', 'ABC', 'DABC'][step], 170, 480, 130, n => n === 'D' ? 'py' : 'box') + (step === 1 ? T(580, 511, 'D는 잠시 순서에서 빠져 있다', 'sub mut') : T(720, 511, 'head에서 next를 따라간 결과', 'sub mut'));
  },
};
