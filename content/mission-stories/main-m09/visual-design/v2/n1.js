// V3-4 키 수만 줄고 버킷 배열은 그대로 남는다
const ST = [window.V2.toy.put7, window.V2.toy.del1, window.V2.toy.del7, window.V2.toy.again], ALL = window.V2.toy.put7[3];
mount({
  id: 'V3-4', part: 'B5-1 미션 스토리', pos: 'N1', place: '찾기 · 키를 어떻게 빠르게 찾을까', title: '데이터 삭제와 버킷 배열의 유지',
  question: '키를 모두 지우면 버킷 배열도 작아질까?', lead: '키를 지우면 노드와 키 수만 줄어든다. Mini Redis의 버킷 배열은 한 번 늘어나면 줄어들지 않는다.',
  steps: ['키 7개', 'dog 삭제', '모두 삭제', 'cat 다시 저장'], height: 800,
  alt: '16칸 배열에서 키를 7개, 6개, 0개로 지워도 버킷은 16칸 그대로이다. 키 1,000개를 넣고 모두 지우면 키는 0개이지만 버킷은 2,048칸이 남는다.',
  status: ['확장이 끝난 상태이다. 키 7개가 16칸에 놓여 있다.', '11번 칸에서 노드를 떼어 냈다. 키 수는 6으로 줄고 버킷은 16칸 그대로이다.',
    '키가 하나도 없다. 로드 팩터는 0이지만 16칸은 남아 있다.', '남아 있던 16칸을 다시 쓴다. 13개가 되기 전까지는 확장할 필요가 없다.'],
  caution: '키를 모두 지우면 미션이 세는 사용량은 0이 되어도 배열은 메모리에 남는다. 줄이지 않는 것은 미션의 설계이며 모든 해시맵이 그런 것은 아니다. 버킷 수의 상한도 정하지 않았다.',
  source: '교육용 해시값을 미션 HashMap에 넣어 확인한 상태 / 1,000개 · 미션 코드로 저장과 삭제를 실행한 결과',
  next: '키로 값을 찾을 수 있게 되었다. 메모리가 부족해질 때 오래 사용하지 않은 키를 어떻게 알아낼까? 먼저 순서를 저장하는 두 가지 방법을 비교한다.', prevTitle: '버킷 배열이 커지는 조건', nextTitle: '배열의 칸과 연결 리스트의 노드',
  moved: ['미션 코드에서 버킷 수를 바꾸는 곳은 새 키를 저장할 때의 두 배 확장 하나뿐이다.', '대신 코드가 단순하고, 다시 저장할 때 확장 비용이 들지 않는다.', '데이터가 크게 줄어도 배열이 차지하는 공간은 돌려주지 않는 것이다.'],
  detail: '<h3>사용량과 실제 메모리</h3><p><code>used_memory</code>는 키와 값의 바이트만 센다. 버킷 배열과 노드는 실제 메모리를 차지하지만 이 값에는 들어가지 않는다. 저장 용량을 다루는 S07에서 다시 본다.</p><h3>기존 키의 값 변경</h3><p>키 수와 버킷 수가 모두 그대로이다.</p><h3>상한이 없다는 뜻</h3><p>버킷 수를 검사해 멈추는 코드가 없다. 끝없이 늘릴 수 있다는 뜻은 아니며, 실제로는 컴퓨터의 메모리가 한계가 된다. <code>maxmemory</code>는 키와 값의 바이트만 세므로 버킷 배열의 크기를 직접 제한하지 않는다.</p>',
  quiz: '<p>16칸에 키가 1개만 남았다. 미션의 해시맵은 8칸으로 줄어들까?</p><details><summary>답</summary><p>줄어들지 않는다. 삭제하는 코드에 배열을 줄이는 부분이 없다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>의 <code>put</code>, <code>remove</code>, <code>_resize</code>와 <a href="${SRC}docs/design/architecture.md">architecture.md</a></p>`,
  render(step) {
    const [n, cap, load, at] = ST[step];
    let s = T(0, 24, '버킷 배열', 'key') + T(114, 24, '칸마다 번호가 있다. 점선은 지운 자리이다', 'sub mut');
    for (let i = 0; i < 16; i++) s += R(i * 80, 44, 73, 128, 'box', 8) + T(i * 80 + 10, 66, i, 'sub mut');
    Object.entries(ALL).forEach(([k, i]) => {
      const x = i * 80 + 36.5, on = k in at;
      if (!on) { s += R(x - 29, 92, 58, 56, 'void', 8); return; }
      s += R(x - 29, 92, 58, 56, KIND[k] ?? 'quiet', 8) + (KIND[k] ? T(x, 115, k, 'sub m b') + T(x, 139, HASH[k], 'sub m') : T(x, 127, HASH[k], 'sub m b'));
    });
    [['저장한 키', n, 'solid-py'], ['버킷', cap, 'solid-warn']].forEach(([t, v, c], j) => {
      const y = 208 + j * 62; s += T(0, y + 28, t, 'key');
      for (let i = 0; i < 16; i++) s += R(120 + i * 50, y, 44, 40, i < v ? c : 'void', 6);
      s += T(940, y + 30, `${v}${j ? '칸' : '개'}`, 'result');
    });
    s += T(1060, 238, '로드 팩터', 'sub mut') + T(1060, 276, `${load}`, 'result');
    // 코드에 있는 일
    s += T(0, 372, '코드에 있는 두 가지 일', 'key');
    const box = (x, y, w, a, b, c = 'box') => R(x, y, w, 66, c) + T(x + w / 2, y + 28, a, 'sub m b') + T(x + w / 2, y + 53, b, 'sub m mut');
    [['새 키 저장 put', '키 수 + 1', '0.75 초과?', '넘으면', '버킷 두 배', '예: 16 → 32칸', 'warn'], ['삭제 remove', '키 수 - 1', '배열은 그대로', '줄이는 코드 없음', '', '', '']].forEach((r, j) => {
      const x = j * 648; s += R(x, 390, 632, 110, 'area', 14) + box(x + 20, 412, 160, r[0], r[1], j && step && step < 3 ? 'py' : 'box') + L(`M${x + 186} 445H${x + 222}`) + box(x + 230, 412, 176, r[2], r[3]);
      if (!j) s += L(`M${x + 412} 445H${x + 438}`) + box(x + 446, 412, 170, r[4], r[5], r[6]);
    });
    // 1,000개
    const [[k1, b1], [k0, b0]] = window.V2.thousand, f = v => v.toLocaleString('en-US');
    s += R(0, 524, 1280, 270, 'area', 14) + T(22, 562, '키 1,000개를 저장한 뒤 모두 삭제', 'key') + T(380, 562, '막대의 길이가 개수이다', 'sub mut');
    [['저장한 뒤', k1, b1], ['삭제한 뒤', k0, b0]].forEach(([t, k, b], j) => {
      const y = 584 + j * 104; s += T(22, y + 50, t, 'sub b');
      [['키', k, 'py'], ['버킷', b, 'warn']].forEach(([u, v, c], i) => { s += T(140, y + 24 + i * 44, u, 'sub mut') + R(200, y + 3 + i * 44, Math.max(v * .42, 3), 30, `solid-${c}`, 4) + T(214 + v * .42, y + 27 + i * 44, `${f(v)}${i ? '칸' : '개'}`, 'key'); });
    });
    return s;
  },
});
