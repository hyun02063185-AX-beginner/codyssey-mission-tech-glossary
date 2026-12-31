// V3-2 두 종류의 충돌을 같은 체인에서 처리한다
mount({
  id: 'V3-2', part: 'B5-1 미션 스토리', pos: 'S04', place: '찾기 · 키를 어떻게 빠르게 찾을까', title: '충돌한 키를 연결해서 보관하기',
  question: '두 키가 같은 칸에 도착하면 어떻게 구분할까?', lead: '해시값이 서로 다른 키도 같은 버킷에 배정될 수 있다. 이것을 버킷 인덱스 충돌이라고 한다. 체이닝은 같은 버킷의 여러 키를 연결하여 저장한다.',
  steps: ['cat 저장', 'dog 저장', 'GET dog', 'fox 저장'], height: 704,
  alt: 'cat의 해시값 19와 dog의 해시값 27은 다르지만 나머지가 모두 3이라 3번 버킷에 연결된다. fox는 해시값까지 19로 같다. 세 키 모두 실제 키를 비교해 구분한다.',
  status: ['cat의 해시값은 19이다. 나머지가 3이므로 3번 칸에 놓는다.', 'dog의 해시값은 27이다. 해시값은 다르지만 같은 열에 서므로 cat 뒤에 연결한다.',
    '3번 칸에서 차례로 비교한다. cat은 다르고 다음 노드의 dog가 같다.', 'fox는 해시값까지 cat과 같다. 처리 방법은 같다. 뒤에 연결하고 실제 키로 구분한다.'],
  caution: '충돌이 일어났다고 버킷 수가 늘어나지 않는다. 한 칸에 여러 키가 모여도 버킷은 8칸 그대로이다.',
  source: '교육용 계산 예시 · 해시값 19, 27은 정해 둔 값이고 fox는 해시값 충돌을 보이는 가상의 키이다. 미션 HashMap에 넣어 위치를 확인했다.',
  next: '키 수가 계속 늘어나면 버킷 하나가 길어질 수 있다. 버킷 수를 늘리는 시점을 어떻게 정할까?', prevTitle: '키를 버킷 위치로 바꾸는 해시맵', nextTitle: '버킷 배열이 커지는 조건',
  moved: ['노드(node)는 데이터와 다른 노드로 가는 연결을 함께 가진 객체이다.', '해시값이 같아도 키 문자열은 다르므로 다른 키의 값을 돌려주지 않는다.'],
  detail: '<h3>이름</h3><p>교재에 따라 두 충돌을 모두 해시 충돌이라고 부르기도 한다. 여기서는 어디까지 같은지 구분하려고 이름을 나누었다.</p><h3>실제 키의 예</h3><p><code>user:1</code>과 <code>user:9</code>는 실제 FNV-1a 해시값이 다르지만 8칸에서는 모두 3번이다.</p>',
  quiz: '<p>두 키가 같은 칸에 있다면 해시값도 같을까?</p><details><summary>답</summary><p>아니다. 나머지만 같아도 같은 칸에 놓인다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>의 <code>put</code>, <code>_find_node</code></p>`,
  render(step) {
    let s = T(0, 44, '해시값', 'sub mut') + T(0, 68, '8개씩', 'sub mut') + T(0, 92, '줄 세움', 'sub mut') + grid(24, { 19: step === 3 ? 'ok' : 'warn', ...(step ? { 27: 'py' } : {}) }, 3);
    s += L(`M${cx(3) + 50} 116V204`, step === 3 ? 'ok' : 'warn') + (step ? L(`M${cx(3) - 50} 154V204`, 'py') : '');
    s += T(0, 246, '버킷', 'key') + slots(210, 58, 8, c => c === 3 ? 'py' : 'box');
    const keys = ['cat', 'dog', 'fox'].slice(0, step ? (step === 3 ? 3 : 2) : 1);
    keys.forEach((k, i) => {
      const y = 300 + i * 78;
      s += L(`M${cx(3)} ${i ? y - 34 : 270}V${y - 5}`, 'ink') + keyChip(k, cx(3), y, 132, 40);
      if (step === 2) s += T(cx(3) + 84, y + 31, i ? '=' : '≠', `result${i ? ' c-ok' : ' mut'}`);
    });
    const panel = (x, w, on, title, a, b, same) => {
      s += R(x, 292, w, 246, on ? 'area' : 'void', 14) + T(x + 22, 330, title, `key${on ? '' : ' mut'}`);
      [['키', a, b, false], ['해시값', HASH[a], HASH[b], same], ['버킷 인덱스', 3, 3, true]].forEach(([t, p, q, eq], i) => {
        const y = 354 + i * 60;
        s += T(x + 22, y + 30, t, 'sub mut');
        if (on) s += R(x + 150, y, 96, 46, KIND[a]) + T(x + 198, y + 32, p, 'key m') + T(x + 281, y + 34, eq ? '=' : '≠', `result m${eq ? ' c-ok' : ''}`) + R(x + 316, y, 96, 46, KIND[b]) + T(x + 364, y + 32, q, 'key m');
      });
    };
    panel(0, 470, step >= 1, '버킷 인덱스 충돌', 'cat', 'dog', false);
    panel(760, 520, step === 3, '해시값 충돌', 'cat', 'fox', true);
    const n = keys.length;
    s += R(0, 562, 1280, 136, 'area', 14) + T(22, 600, '확장을 정하는 값은 따로 있다', 'key') + T(22, 632, '로드 팩터 = 키 수 ÷ 버킷 수', 'sub mut') + T(22, 662, '0.75를 초과할 때 확장', 'sub mut');
    for (let i = 0; i < 8; i++) s += R(430 + i * 62, 606, 54, 46, i < n ? 'py' : 'void', 8);
    return s + T(960, 638, `${n} ÷ 8 = ${n / 8}`, 'result') + T(960, 672, '버킷 8칸 유지', 'sub');
  },
});
