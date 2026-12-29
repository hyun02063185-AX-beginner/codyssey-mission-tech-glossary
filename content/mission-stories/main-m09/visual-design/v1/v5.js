// V5 최소 힙의 두 가지 표현. 같은 항목을 트리와 배열에서 같은 색으로 표시한다. 막대 높이는 만료 시각이다.
const H = window.M09.heap, B30 = [30, 'B'], E5 = [5, 'E'];
const STATES = [
  { a: H.start, hot: [], say: ['루트', '0번 칸'], rule: '가장 작은 값은 항상 0번에 있다' },
  { a: [...H.start, E5], prev: H.start, hot: [4, 1], me: 4, say: ['5 &lt; 30', '바꾼다'], rule: '4번의 부모 · (4 - 1) // 2 = 1번' },
  { a: [H.start[0], E5, H.start[2], H.start[3], B30], swap: [4, 1], hot: [1, 0], me: 1, say: ['5 &lt; 10', '바꾼다'], rule: '1번의 부모 · (1 - 1) // 2 = 0번' },
  { a: H.pushed, swap: [1, 0], hot: [0], me: 0, say: ['루트 도착', '멈춘다'], rule: '0번에는 부모가 없다' },
  { a: [B30, ...H.pushed.slice(1, 4)], prev: H.pushed, pop: true, hot: [0, 1], me: 0, say: ['10 &lt; 30', '바꾼다'], rule: '자식 1번(10)과 2번(20) 중 작은 쪽' },
  { a: H.after, swap: [0, 1], hot: [1, 3], me: 1, stop: true, say: ['30 &lt; 40', '멈춘다'], rule: '1번의 자식 · 2 × 1 + 1 = 3번' },
];
STATES.forEach((x, i) => { if (!x.prev && i) x.prev = STATES[i - 1].a; });
const POS = [[400, 56], [220, 176], [580, 176], [120, 296], [320, 296]];
mount({
  id: 'V5', part: '사이드 퀘스트 4', pos: '4-2 ~ 4-5', place: '사이드 퀘스트 4 · 이진 트리와 최소 힙',
  title: '최소 힙의 두 가지 표현',
  question: '트리에서 위로 올라간 항목은 배열에서 어떻게 움직일까?',
  lead: '최소 힙은 배열 하나에 저장한다. 트리는 누구와 비교할지 보여 주는 모양이며, 트리에서 자리를 바꾸면 배열의 두 칸이 바뀐다.',
  steps: ['처음', '5E를 끝에 추가', '위로 한 번', '위로 두 번', '5E를 꺼냄', '아래로 한 번'], height: 800,
  alt: '최소 힙을 트리와 배열로 동시에 보여 준다. 5E를 넣으면 4번, 1번, 0번으로 올라가고, 꺼내면 30B가 0번에서 1번으로 내려간다.',
  status: ['항목 4개가 배열 0번부터 3번까지 들어 있다. 트리의 선은 배열에 저장되지 않는다.',
    '넣기 · 새 항목은 배열의 끝인 4번에 놓인다. 부모인 1번의 30보다 작으므로 바꾼다.',
    '넣기 · 4번과 1번이 바뀌었다. 다시 부모인 0번의 10보다 작으므로 바꾼다.',
    '넣기 끝 · 5가 루트에 도착했다. 배열은 5, 10, 20, 40, 30이며 정렬된 순서가 아니다.',
    '꺼내기 · 5E가 나가고 마지막 항목 30B가 0번으로 옮겨 왔다. 두 자식 중 더 작은 10과 바꾼다.',
    '꺼내기 끝 · 자식 40보다 작으므로 멈춘다. 1번의 30이 2번의 20보다 크지만 올바른 최소 힙이다.'],
  caution: '최소 힙은 전체를 정렬하지 않는다. 부모가 자식보다 크지 않다는 규칙만 지키고, 형제끼리의 순서는 정하지 않는다.',
  source: '배열의 변화 · 미션 MinHeap으로 계산 / 숫자는 만료 시각, 글자는 키를 나타내는 교육용 예시',
  next: '만료 시각을 다시 정하면 힙에 남은 이전 항목은 어떻게 될까? 본편 S11로 이어진다.',
  prevTitle: '완전 이진 트리', nextTitle: '최소 힙과 이진 탐색 트리의 차이',
  moved: ['트리는 비교할 상대를 이해하기 위한 모양이고, 메모리에 실제로 있는 것은 배열이다.',
    '더 작은 자식과 바꾸어야 새 부모가 다른 자식보다도 작아진다.',
    '8칸이 모두 차면 16칸짜리 새 배열을 만들고 항목을 전부 복사한다.'],
  detail: `<h3>번호로 찾는 부모와 자식</h3><pre>부모        (i - 1) // 2
왼쪽 자식   2 * i + 1
오른쪽 자식 2 * i + 2</pre><p><code>//</code>는 몫만 구하는 나눗셈이다. 번호로 계산할 수 있으므로 참조를 저장하지 않는다.</p>
<h3>이름</h3><p>위로 올라가는 과정을 <b>Heapify Up</b>, 아래로 내려가는 과정을 <b>Heapify Down</b>이라고 한다. 둘 다 트리의 높이만큼만 움직이므로 O(log n)이다.</p>
<h3>TTL과의 관계</h3><p>만료 확인에는 가장 이른 시각 하나만 필요하다. 그래서 전체 정렬 대신 최소 힙을 쓴다.</p>`,
  quiz: '<p>최소 힙의 배열을 앞에서부터 읽으면 만료되는 순서일까?</p><details><summary>답</summary><p>아니다. 0번이 가장 이르다는 것만 보장한다. 순서대로 얻으려면 하나씩 꺼내야 한다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/minheap.py">minheap.py</a>의 <code>push</code>, <code>pop</code>, <code>_heapify_up</code>, <code>_heapify_down</code>, <code>_grow</code>. 처음, 넣은 뒤, 꺼낸 뒤의 배열을 <code>check_values.py</code>로 다시 계산해 비교한다.</p>`,
  render(step) {
    const S = STATES[step], c = i => i === S.me ? 'py' : S.hot.includes(i) ? 'ok' : 'box';
    let s = R(0, 0, 800, 360, 'area', 14) + T(22, 36, '트리로 본 모양', 'key') + T(22, 62, '비교할 상대를 보여 준다', 'sub mut');
    S.a.forEach((v, i) => {
      if (!i) return;
      const p = (i - 1) >> 1, hot = S.hot.includes(i) && S.hot.includes(p);
      s += `<path d="M${POS[i]}L${POS[p]}" class="${hot ? 'l-py' : 'ln'}"/>`;
    });
    S.a.forEach((v, i) => { const [x, y] = POS[i]; s += O(x, y, 38, c(i)) + T(x, y + 9, v[0] + v[1], 'key m') + T(x + 46, y + 7, `${i}번`, 'sub mut'); });
    // 지금 하는 비교
    s += R(816, 0, 464, 360, 'area', 14) + T(840, 36, '지금 하는 비교', 'key');
    s += T(840, 124, S.say[0], 'result') + T(840, 168, S.say[1], `result ${S.say[1] === '바꾼다' ? 'c-py' : 'c-ok'}`) + T(840, 222, S.rule, 'sub');
    s += R(840, 262, 30, 30, 'py', 6) + T(882, 284, '움직이는 항목', 'sub') + R(1040, 262, 30, 30, 'ok', 6) + T(1082, 284, '비교할 상대', 'sub');
    if (S.pop) s += T(840, 330, '꺼낸 항목 · 5E', 'key');
    // 실제 배열: 직전과 지금
    const x = i => 100 + i * 148, strip = (arr, y, h, now) => {
      for (let i = 0; i < 8; i++) {
        const v = arr[i];
        s += R(x(i), y, 138, h, !v ? 'void' : now ? c(i) : 'quiet', 8);
        if (v && now) s += R(x(i) + 98, y + h - 8 - v[0] * 2.1, 26, v[0] * 2.1, i === S.me ? 'solid-py' : S.hot.includes(i) ? 'solid-ok' : 'solid-warn', 3);
        if (v && !(S.pop && !now && !i)) s += T(x(i) + (now ? 48 : 69), y + h / 2 + 10, v[0] + v[1], now ? 'result m' : 'code m mut');
        s += now ? T(x(i) + 69, y + h + 26, `${i}번`, 'sub m mut') : '';
      }
    };
    s += T(0, 412, '메모리에 있는 배열', 'key') + T(200, 412, '막대가 높을수록 만료 시각이 늦다', 'sub mut');
    s += T(0, 470, '직전', 'sub') + T(0, 650, '지금', 'sub b');
    if (S.prev) strip(S.prev, 438, 52, false); else s += T(100, 470, '이전 단계가 없다', 'sub mut');
    strip(S.a, 592, 104, true);
    const move = (a, b, k) => { s += L(`M${x(a) + 69} 494C${x(a) + 69} 545 ${x(b) + 69} 530 ${x(b) + 69} 586`, k); };
    if (S.swap) { const other = S.swap.find(i => i !== S.me); move(other, S.me, 'py'); move(S.me, other, 'ink'); }
    if (step === 1) s += L(`M${x(4) + 69} 520V586`, 'py') + T(x(4) + 84, 548, '새 항목', 'sub');
    if (S.pop) { move(4, 0, 'py'); s += R(x(0), 438, 138, 52, 'warn', 8) + T(x(0) + 69, 472, '5E 꺼냄', 'key m'); }
    // 트리의 부모와 자식 = 배열의 두 칸
    if (S.hot.length === 2) {
      const [a, b] = S.hot.map(i => x(i) + 69).sort((p, q) => p - q);
      s += L(`M${a} 734V758H${b}V734`, 'py', '') + T((a + b) / 2, 786, '부모와 자식', 'sub m b');
    }
    return s;
  },
});
