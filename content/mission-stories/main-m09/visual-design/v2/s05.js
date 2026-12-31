// V3-3 로드 팩터와 재해싱. 16칸을 8칸과 같은 열에 두 줄로 놓는다.
const TOY = window.V2.toy;
mount({
  id: 'V3-3', part: 'B5-1 미션 스토리', pos: 'S05', place: '찾기 · 키를 어떻게 빠르게 찾을까', title: '버킷 배열이 커지는 조건',
  question: '버킷 수는 언제 늘어나고, 저장된 키는 어디로 갈까?', lead: '로드 팩터는 키 수를 버킷 수로 나눈 값이다. 0.75를 초과하면 더 큰 배열을 만든 뒤 기존 키의 위치를 다시 계산한다.',
  steps: ['키 6개', '7번째 키', '16칸 배열', '재해싱'], height: 836,
  alt: '키 6개는 6 나누기 8로 0.75라 유지한다. 7개는 0.875라 16칸으로 늘리고 모든 키의 위치를 다시 계산한다. cat은 3번에 남고 dog는 11번으로 옮겨 간다.',
  status: ['6 ÷ 8 = 0.75이다. 기준을 초과한 것이 아니므로 8칸을 유지한다.', '해시값 5인 새 키가 들어와 7 ÷ 8 = 0.875가 되었다. 기준을 초과했으므로 확장한다.',
    '16칸의 새 배열을 만들었다. 이제 키 7개의 위치를 모두 다시 계산해야 한다.', '나누는 수가 16으로 바뀌었다. cat은 3번에 남고 dog는 11번으로 갔다. 로드 팩터는 7 ÷ 16 = 0.4375이다.'],
  caution: '확장을 정하는 것은 충돌이 아니라 로드 팩터이다. 기존 키의 값만 바꾸면 키 수가 그대로이므로 확장하지 않는다. 확장해도 모든 충돌이 없어지지는 않는다.',
  source: '교육용 계산 예시 · 칩의 숫자는 정해 둔 해시값이다. 같은 값을 미션 HashMap에 넣어 버킷 수와 위치를 확인했다.', next: '키를 지우면 늘어난 버킷도 다시 줄어들까?', prevTitle: '충돌한 키를 연결해서 보관하기', nextTitle: '데이터 삭제와 버킷 배열의 유지',
  moved: ['이렇게 위치를 다시 정하는 일을 재해싱이라고 한다.', '해시값이 3인 키와 19인 키는 16으로 나눈 나머지도 모두 3이므로 확장한 뒤에도 같은 칸에 있다.', '해시값까지 같은 키는 몇 칸으로 늘려도 갈라지지 않는다.', '확장은 한 칸에 모이는 키를 줄일 뿐이고, 남은 충돌은 여전히 체이닝으로 처리한다.', '키가 많을수록 옮길 것도 많으므로, 확장을 맡은 그 한 번의 저장은 오래 걸린다.'],
  detail: '<h3>코드로 보기</h3><pre>if self.load_factor() > 0.75:\n    self._resize(self.capacity() * 2)</pre><p><code>&gt;</code>이므로 0.75와 같을 때는 확장하지 않는다.</p><h3>새 키와 기존 키</h3><p><code>put</code>은 같은 키를 찾으면 값만 바꾸고 바로 끝난다. 키 수를 늘리고 로드 팩터를 검사하는 것은 새 키를 넣었을 때뿐이다.</p><h3>실제 키의 예</h3><p>실제 FNV-1a에서도 <code>user:9</code>는 3번에 남고 <code>user:1</code>은 3번에서 11번으로 옮겨 간다.</p>',
  quiz: '<p>16칸에서 다음 확장은 키가 몇 개일 때 일어날까?</p><details><summary>답</summary><p>12 ÷ 16 = 0.75는 초과가 아니므로 13개일 때이다.</p></details><p>키가 12개일 때 기존 키의 값을 바꾸면 확장될까?</p><details><summary>답</summary><p>키 수가 그대로이므로 확장되지 않는다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>의 <code>put</code>, <code>load_factor</code>, <code>_resize</code></p>`,
  render(step) {
    const n = step ? 7 : 6, cap = step === 3 ? 16 : 8, load = n / cap, over = load > .75, keys = Object.keys(TOY.put7[3]).filter(k => step || k !== 'k5');
    // 로드 팩터 자
    let s = T(0, 34, '로드 팩터', 'key') + R(130, 12, 760, 32, 'quiet', 6) + R(130, 12, 760 * load, 32, over ? 'solid-warn' : 'solid-py', 6);
    s += `<path d="M700 2V56" class="l-ink"/>` + T(700, 78, '기준 0.75', 'sub m b') + T(130, 78, '0', 'sub mut') + T(890, 78, '1', 'sub e mut');
    s += T(920, 38, `${n} ÷ ${cap} = ${load}`, 'result') + T(920, 76, over ? '초과 · 확장한다' : load === .75 ? '초과 아님 · 유지' : '확장 뒤 낮아졌다', `key ${over ? 'c-warn' : 'c-ok'}`);
    // 8칸
    const Y = 112, Y2 = 330;
    s += T(0, Y + 36, '8칸', 'key') + slots(Y, 132, 8, () => step === 3 ? 'void' : 'box');
    const seen = {};
    keys.forEach(k => { const c = HASH[k] % 8, j = seen[c] = (seen[c] ?? -1) + 1; s += keyChip(k, cx(c) + 6, Y + 32 + j * 48, KIND[k] ? 108 : 56) + (j ? L(`M${cx(c) + 6} ${Y + 70}V${Y + 79}`, 'ink') : ''); });
    // 16칸
    s += T(0, Y2 + 36, '16칸', 'key') + T(0, Y2 + 62, '그대로', 'sub mut') + T(0, Y2 + 140, '+ 8', 'sub mut');
    s += slots(Y2, 82, 8, () => step >= 2 ? 'box' : 'void') + slots(Y2 + 92, 82, 8, () => step >= 2 ? 'box' : 'void', 8);
    if (step === 2) s += R(420, 256, 440, 50, 'warn') + T(640, 289, '다시 계산할 키 7개', 'key m');
    if (step === 3) keys.forEach(k => {
      const i = TOY.put7[3][k], c = i % 8, y = Y2 + (i > 7 ? 92 : 0) + 34, w = KIND[k] ? 90 : 56, x = cx(c) + 21;
      if (k === 'dog') s += L(`M${GX + c * GW + 34} ${Y + 134}V${y + 19}H${x - w / 2 - 2}`, 'py'); else s += L(`M${x} ${Y + 134}V${y - 5}`, KIND[k] ?? 'ink');
      s += keyChip(k, x, y, w);
    });
    if (step === 3) s += T(GX + 6 * GW, 284, '19 ÷ 16의 나머지 3', 'sub b') + T(GX + 6 * GW, 310, '27 ÷ 16의 나머지 11', 'sub b');
    // 충돌이 기준이 아니다
    s += T(0, 548, '충돌과 확장은 다른 일이다', 'key');
    [[0, '한 칸에 모인 키 6개', [6], '6 ÷ 8 = 0.75', '8칸 유지', 'ok'], [648, '모두 흩어진 키 7개', [1, 1, 1, 1, 1, 1, 1], '7 ÷ 8 = 0.875', '16칸으로 확장', 'warn']].forEach(([x, t, dots, v, r, k], p) => {
      s += R(x, 566, 632, 264, 'area', 14) + T(x + 22, 602, t, 'sub b');
      for (let c = 0; c < 8; c++) {
        const m = p ? (dots[c] ?? 0) : c === 3 ? 6 : 0;
        s += R(x + 22 + c * 46, 622, 40, 186, 'box', 6);
        for (let j = 0; j < m; j++) s += O(x + 42 + c * 46, 640 + j * 29, 11, `solid-${k}`);
      }
      s += T(x + 420, 690, v, 'key') + T(x + 420, 732, r, `result c-${k}`);
    });
    return s;
  },
});
