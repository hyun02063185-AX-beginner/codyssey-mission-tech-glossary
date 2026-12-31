// V4 배열과 이중 연결 리스트. 배열은 항목이 움직이고, 리스트는 상자가 그대로이고 선만 바뀐다.
const NX = { head: 60, A: 270, B: 480, C: 690, D: 900, tail: 1110 }, NY = 520, NH = 62;
mount({
  id: 'V4', part: '사이드 퀘스트 3', pos: '3-3 ~ 3-4', place: '사이드 퀘스트 3 · 배열과 연결 리스트',
  title: '배열과 이중 연결 리스트',
  question: '맨 뒤의 D를 맨 앞으로 옮기면 무엇이 바뀔까?',
  lead: '배열은 항목들의 자리를 바꾸고, 이중 연결 리스트는 항목을 그대로 둔 채 연결을 바꾼다.',
  steps: ['처음', 'D의 위치', 'D를 맨 앞으로'], height: 850,
  alt: '같은 A, B, C, D에서 D를 맨 앞으로 옮긴다. 배열에서는 네 항목이 모두 자리를 바꾸고, 이중 연결 리스트에서는 노드는 그대로이고 연결 세 쌍만 바뀐다.',
  status: ['두 구조에 같은 순서 A, B, C, D가 들어 있다. D가 방금 사용되어 맨 앞으로 가야 한다.',
    '두 구조 모두 D의 위치를 이미 안다고 하자. 리스트에서는 해시맵의 Entry가 가진 참조로 노드 D에 바로 도착한다.',
    '배열은 4개 항목이 모두 움직였다. 리스트는 연결 3쌍만 바뀌었고, 항목이 1만 개여도 3쌍이다.'],
  caution: 'O(1) 이동은 옮길 노드의 참조를 이미 알 때의 비용이다. 참조가 없으면 앞에서부터 찾아야 하므로 O(n)이 더해진다.',
  source: '개념도 · 연결이 바뀌는 순서는 미션의 _unlink와 _link_after를 따른다.',
  next: '해시맵이 노드를 찾고 리스트가 순서를 바꾼다. 이 순서로 언제 무엇을 지울까? 본편 S07로 이어진다.',
  prevTitle: '연산 비용', nextTitle: 'LRU로 연결하기',
  moved: ['이중 연결 리스트에서 고치는 것은 떼어 낸 자리와 새로 넣은 자리 주변의 참조뿐이다.',
    '"연결 리스트의 이동은 O(1)"이라는 말은 찾는 비용을 뺀 말이다.',
    '노드의 참조는 순서가 바뀌어도 같은 노드를 가리키므로 고칠 필요가 없다.'],
  detail: `<h3>코드로 보기</h3><pre>def move_to_front(node):
    _unlink(node)            # 양옆을 서로 잇기
    _link_after(head, node)  # 맨 앞에 잇기</pre><p>미션 코드의 흐름만 줄여 썼다. 이미 맨 앞에 있는 노드는 옮기지 않는다.</p>
<h3>연결 한 쌍</h3><p>선 하나는 앞 노드의 <code>next</code>와 뒤 노드의 <code>prev</code>를 함께 나타낸다. 그래서 새 연결 3쌍은 참조 6개이다.</p>
<h3>배열에 번호를 적어 두면 되지 않을까</h3><p>해시맵에 배열의 번호를 저장하면 D를 바로 찾을 수는 있다. 하지만 D를 앞에 넣으면 A, B, C의 번호가 모두 달라져 저장한 번호도 전부 고쳐야 한다.</p>`,
  quiz: '<p>연결 리스트는 항상 배열보다 빠를까?</p><details><summary>답</summary><p>아니다. 세 번째 항목을 번호로 읽을 때 배열은 바로 갈 수 있지만 연결 리스트는 차례로 따라가야 한다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>의 <code>_unlink</code>, <code>_link_after</code>, <code>move_to_front</code>와 <a href="${SRC}mini_redis/store.py">store.py</a>의 <code>Entry.lru_node</code></p>`,
  render(step) {
    const moved = step === 2, known = step >= 1;
    let s = R(0, 0, 1280, 296, 'area', 14) + T(22, 38, '배열', 'key') + T(80, 38, '번호가 붙은 칸에 차례로 담는다', 'sub mut');
    const ax = i => 170 + i * 190, items = ['A', 'B', 'C', 'D'];
    const row = (y, order, label) => {
      s += T(22, y + 40, label, 'sub');
      for (let i = 0; i < 4; i++) {
        const v = order[i];
        s += R(ax(i), y, 150, 62, !v ? 'void' : v === 'D' && known ? 'py' : moved && y > 100 ? 'warn' : 'box') + T(ax(i) + 12, y + 22, i, 'sub mut') + (v ? T(ax(i) + 75, y + 42, v, 'result m') : '');
      }
    };
    row(58, items, '옮기기 전'); row(212, moved ? ['D', 'A', 'B', 'C'] : [], '옮긴 뒤');
    if (moved) {
      [0, 1, 2].forEach(i => s += L(`M${ax(i) + 100} 124L${ax(i + 1) + 60} 206`, 'warn'));
      s += L(`M${ax(3) + 60} 124C${ax(3) - 40} 176 ${ax(0) + 260} 150 ${ax(0) + 80} 206`, 'py');
      s += T(1110, 130, '자리를 바꾼 항목', 'sub m') + T(1110, 170, '4개', 'result m') + T(1110, 206, 'n개를 담았다면 n개', 'sub m mut');
    }
    // 이중 연결 리스트
    s += R(0, 312, 1280, 330, 'area', 14) + T(22, 350, '이중 연결 리스트', 'key') + T(198, 350, '노드가 앞뒤 노드의 참조를 가진다', 'sub mut');
    const mid = n => NX[n] + 55, near = (a, b, k, e = 'both', x = '') => L(`M${NX[a] + 116} ${NY + NH / 2}H${NX[b] - 6}`, k, e, x);
    s += near('A', 'B', 'ink') + near('B', 'C', 'ink');
    [['head', 'A'], ['C', 'D'], ['D', 'tail']].forEach(([a, b]) => {
      s += moved ? near(a, b, 'ink', '', 'dash') + T((NX[a] + 110 + NX[b]) / 2, NY + NH / 2 + 8, '✕', 'key m mut') : near(a, b, 'ink');
    });
    const ord = moved ? { D: 1, A: 2, B: 3, C: 4 } : { A: 1, B: 2, C: 3, D: 4 };
    for (const n in NX) {
      const end = n === 'head' || n === 'tail';
      s += R(NX[n], NY, 110, NH, end ? 'quiet' : n === 'D' && known ? 'py' : 'box') + T(mid(n), NY + 41, n, end ? 'code m mut' : 'result m');
      if (!end) s += T(mid(n) - (n === 'D' && moved ? 0 : 0), NY + (moved && n === 'D' ? 112 : 88), `${ord[n]}번째`, `sub m${moved ? ' b' : ' mut'}`);
    }
    if (moved) {
      s += L(`M${mid('head')} ${NY - 6}C${mid('head') + 60} 370 ${mid('D') - 200} 370 ${mid('D') - 20} ${NY - 6}`, 'py', 'both');
      s += L(`M${mid('A')} ${NY - 6}C${mid('A') + 80} 440 ${mid('D') - 220} 440 ${mid('D') - 48} ${NY - 6}`, 'py', 'both');
      s += L(`M${mid('C') + 30} ${NY + NH + 6}C${mid('C') + 90} 612 ${mid('tail') - 90} 612 ${mid('tail')} ${NY + NH + 6}`, 'py', 'both');
      s += T(22, 392, '새 연결', 'sub') + T(22, 428, '3쌍', 'result c-py');
      s += T(22, 632, '노드의 자리는 그대로이다', 'sub mut');
    }
    // 해시맵의 참조
    s += R(990, 330, 270, 74, known ? 'py' : 'box') + T(1125, 360, '해시맵 · Entry D', 'sub m b') + T(1125, 390, 'lru_node', 'code m');
    s += L(`M1010 408L${mid('D') + 28} ${NY - 6}`, known ? 'py' : 'ink', 'end', 'dash');
    // 참조가 없을 때와 있을 때
    s += T(0, 684, '노드 D를 찾는 두 가지 길', 'key');
    [[0, '참조를 모를 때', 'O(n)', '앞에서부터 4개를 확인한다', 'warn'], [648, '해시맵이 참조를 알려 줄 때', '평균 O(1)', '바로 도착한다', 'py']].forEach(([x, t, o, note, c], j) => {
      s += R(x, 700, 632, 146, known ? 'area' : 'void', 14) + T(x + 22, 734, t, 'sub b') + T(x + 610, 736, o, `key e`);
      if (!known) return;
      const px = i => x + 60 + i * 120;
      items.forEach((v, i) => s += O(px(i), 784, 20, v === 'D' ? 'py' : j ? 'void' : 'warn') + T(px(i), 791, v, `sub m${j && v !== 'D' ? ' mut' : ' b'}`));
      if (j) s += L(`M${x + 22} 754H${px(3)}V760`, c); else items.slice(0, 3).forEach((_, i) => s += L(`M${px(i) + 24} 784H${px(i + 1) - 24}`, c));
      s += T(x + 22, 834, note, 'sub mut');
    });
    return s;
  },
});
