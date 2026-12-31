// V4-3 GET 한 번으로 노드가 MRU가 되는 과정. GET할 키를 고를 수 있다.
const P6 = { head: [336, 262], A: [462, 128], B: [744, 146], C: [1034, 210], D: [650, 356], tail: [1160, 392] };
let pick = 'CDBA'.includes(new URLSearchParams(location.search).get('key')) ? new URLSearchParams(location.search).get('key') || 'C' : 'C';
const start6 = 'ABCD', rest = () => start6.replace(pick, ''), order6 = step => pick === 'A' || step < 3 ? start6 : step === 3 ? rest() : pick + rest();
const text6 = () => [`순서는 A, B, C, D이다. A가 MRU, D가 LRU이다. 이제 GET ${pick}를 실행한다.`, `해시맵에서 ${pick}의 Entry를 찾았다. 평균 O(1)이다.`,
  `Entry의 lru_node를 따라 노드 ${pick}에 바로 도착했다. 다른 노드를 거치지 않는다.`,
  pick === 'A' ? 'A는 이미 맨 앞이다. 떼어 낼 필요가 없으므로 참조를 바꾸지 않는다.' : `${pick}의 양옆을 서로 이어 ${pick}를 떼어 냈다.`,
  pick === 'A' ? '순서는 그대로 A, B, C, D이다. 값만 돌려준다.' : `head와 A 사이에 ${pick}를 이었다. ${pick}가 MRU가 되었고, 먼저 지워질 후보는 ${order6(4)[3]}이다.`];
const S6 = {
  id: 'V4-3', part: 'B5-1 미션 스토리', pos: 'S06', place: '공간 · 용량이 차면 무엇을 지울까', title: '사용 순서를 기억하는 이중 연결 리스트',
  question: 'GET 한 번으로 사용 순서는 어떻게 바뀔까?', lead: '최근 사용한 키를 리스트 앞에, 가장 오래 사용하지 않은 키를 뒤에 둔다. 해시맵에서 Entry를 찾으면 그 Entry가 가진 노드 참조로 순서를 바꿀 수 있다.',
  steps: ['처음', 'Entry 찾기', '노드 도착', '연결 해제', '맨 앞에 연결'], height: 684,
  alt: '해시맵에서 찾은 Entry의 lru_node 참조로 노드에 바로 도착하고, 노드를 떼어 내 맨 앞에 다시 연결한다. 노드의 자리는 그대로이다.',
  get status() { return text6(); },
  caution: '노드를 이미 참조하고 있을 때만 이동이 O(1)이다. 여기서는 해시맵의 Entry가 그 참조를 알려 준다. 사용 순서는 성공한 SET과 GET에서만 갱신한다. 없는 키의 GET이나 EXISTS는 순서를 바꾸지 않는다.',
  source: '교육용 예시 · GET 뒤의 순서는 미션 Store에서 확인했다. 노드의 자리는 가상의 위치이다.', next: '제거 후보를 알 수 있게 되었다. 언제 후보를 제거해야 할까?', prevTitle: '순서 변경과 참조의 수정', nextTitle: '저장 용량과 메모리 한도',
  moved: ['순서가 바뀌어도 노드는 같은 객체이므로 이 참조는 고칠 필요가 없다.', '해시맵이 없다면 리스트를 앞에서부터 훑어 C를 찾아야 한다.', '이미 맨 앞에 있는 A를 GET하면 옮길 것이 없으므로 순서는 그대로이다.'],
  detail: '<h3>코드로 보기</h3><pre>entry = self._expire_if_needed(key, now)\nif entry is None:\n    return None\nself._lru.move_to_front(entry.lru_node)\nreturn entry.value</pre><p>확인용 코드 한 줄을 뺀 미션의 <code>Store.get</code>이다. 먼저 만료를 확인하고, 살아 있는 키만 앞으로 옮긴다. 만료된 노드를 빼는 것은 삭제이며 사용 순서의 갱신이 아니다.</p><h3>SET의 경우</h3><p>새 키는 맨 앞에 넣고, 이미 있는 키는 값을 바꾼 뒤 맨 앞으로 옮긴다. 한도보다 커서 거부된 SET은 순서를 바꾸지 않는다.</p>',
  quiz: '<p>GET C가 끝난 뒤 메모리가 부족하면 어느 키가 먼저 지워질까?</p><details><summary>답</summary><p>맨 뒤에 있는 D이다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/store.py">store.py</a>의 <code>Entry.lru_node</code>, <code>Store.get</code> · <a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>의 <code>move_to_front</code></p>`,
  render(step) {
    const same = pick === 'A', now = order6(step), F = fieldsOf(now), F0 = fieldsOf(start6);
    if (!now.includes(pick)) F[pick] = [null, null];
    const pairs = o => { const a = ['head', ...o, 'tail']; return a.slice(1).map((n, i) => [a[i], n]); }, id = p => p.join('-'), was = pairs(start6), is = pairs(now);
    const changed = Object.keys(F).flatMap(n => ['prev', 'next'].filter((_, i) => F[n][i] !== F0[n][i]).map(f => `${n}.${f}`));
    let s = R(0, 0, 306, 500, 'area', 14) + T(22, 38, '해시맵', 'key') + T(22, 66, '키로 Entry를 찾는다', 'sub mut');
    [...start6].forEach((k, i) => {
      const y = 88 + i * 98, hot = step >= 1 && k === pick;
      s += R(20, y, 266, 82, hot ? 'py' : 'box') + T(40, y + 50, k, 'result') + T(86, y + 33, 'Entry', 'sub mut') + T(86, y + 63, 'lru_node', 'code');
    });
    s += R(322, 0, 958, 500, 'area', 14) + T(344, 38, '이중 연결 리스트', 'key') + T(520, 38, '노드의 자리는 그대로, 참조만 바뀐다', 'sub mut') + T(1262, 38, '가상의 메모리 공간', 'sub e mut');
    was.filter(p => !is.some(q => id(q) === id(p))).forEach(p => { s += link(P6, ...p, 'ink', true); });
    is.forEach(p => { s += link(P6, ...p, was.some(q => id(q) === id(p)) ? 'ink' : 'ok'); });
    for (const n of ['head', ...start6, 'tail']) s += card(P6, n, F[n], { cls: n === pick && step >= 2 ? 'py' : 'box', changed });
    if (step >= 2) { // Entry에서 노드로 가는 참조: 노드 아래쪽 빈 곳으로 돌아간다
      const i = start6.indexOf(pick), y = 88 + i * 98 + 41, [x, ny] = P6[pick], tx = x + 60;
      s += L(pick === 'A' || pick === 'D' ? `M292 ${y}H${pick === 'A' ? x - 5 : 420}${pick === 'A' ? '' : `V${ny + 42}H${x - 5}`}` : `M292 ${y}H314V480H${tx}V${ny + CH + 5}`, 'py', 'end', 'dash');
    }
    // 논리적인 순서
    s += R(0, 516, 1280, 160, 'area', 14) + T(22, 552, '사용 순서', 'key');
    s += T(200, 552, 'MRU · 가장 최근', 'sub b') + strip(now, 200, 572, 190, n => n === pick && step >= 1 ? 'py' : 'box');
    const lastX = 200 + (now.length - 1) * 190;
    s += T(lastX + 164, 552, 'LRU · 먼저 지울 후보', 'sub e b') + T(200, 652, step === 3 && !same ? `${pick}는 잠시 순서에서 빠져 있다` : 'head에서 next를 따라간 결과', 'sub mut');
    s += T(1120, 566, '전후로 바뀐 참조', 'sub m') + T(1120, 606, `${changed.length}개`, 'result m c-ok') + T(1120, 640, same ? '이미 맨 앞' : step >= 3 ? 'n이 커져도 일정' : '아직 없음', 'sub m mut');
    return s;
  },
};
mount(S6);
{ // GET할 키 고르기
  const set = document.createElement('div'); set.className = 'steps'; set.setAttribute('role', 'group'); set.setAttribute('aria-label', 'GET할 키 선택');
  set.innerHTML = [...'CDBA'].map(k => `<button type="button" data-key="${k}">GET ${k}</button>`).join('');
  document.querySelector('.controls').prepend(set);
  const mark = () => set.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.key === pick));
  set.onclick = e => { const k = e.target.dataset.key; if (!k) return; pick = k; mark(); document.querySelector('[data-step="0"]').click(); };
  mark();
}
