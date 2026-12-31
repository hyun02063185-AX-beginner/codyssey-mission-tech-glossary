// 실제 FNV-1a 해시값의 끝자리와 버킷 위치. v1의 V3에서 충돌 비교를 본편 S04로 옮기고 남긴 것이다. 16칸을 8칸 아래에 두 줄로 놓아 "그대로" 또는 "+8"만 일어남을 보인다.
const KEYS = ['user:1', 'user:9', 'user:3'].map(k => { const h = window.M09.hashes[k], b = parseInt(h.slice(-2), 16); return { k, h, bits: b.toString(2).padStart(8, '0'), i8: b & 7, i16: b & 15 }; });
const X0 = 84, W = 149.5, Y8 = 262, Y16 = 440;
const cls = { 'user:1': 'warn', 'user:9': 'py', 'user:3': 'box' };
mount({
  id: 'SQ2-2', part: '사이드 퀘스트 2', pos: '2-2', place: '사이드 퀘스트 2 · 해시 함수와 해시맵',
  title: '실제 해시값과 버킷 인덱스',
  question: '아주 큰 해시값으로 어떻게 8칸 중 하나를 고를까?',
  lead: '해시값의 이진수 끝자리가 버킷 인덱스이다. 8칸이면 끝 3자리, 16칸이면 끝 4자리를 쓴다.',
  steps: ['8칸에 놓기', 'GET user:9', '16칸으로 확장'], height: 616,
  alt: 'user:1, user:9, user:3의 해시값 끝자리로 정한 버킷 위치. 8칸에서는 user:1과 user:9가 3번에 모이고, 16칸에서는 user:1이 11번으로 옮겨 가고 user:9는 3번에 남는다.',
  status: ['해시값은 모두 다르다. 그러나 끝 3자리가 같은 user:1과 user:9는 같은 3번 칸에 놓인다.',
    '3번 칸으로 바로 간다. user:1은 찾는 키와 다르고, 다음 노드의 user:9가 같다. 비교는 2번이다.',
    '이제 끝 4자리를 본다. 새로 보는 자리가 1인 user:1은 8을 더한 11번으로 가고, 0인 두 키는 같은 번호에 남는다.'],
  caution: '이 그림은 끝자리의 변화를 보려고 키 3개만 놓았다. 미션의 해시맵은 7번째 키가 들어올 때(7 ÷ 8 = 0.875 &gt; 0.75) 16칸으로 늘어난다.',
  source: '해시값과 칸 번호 · 미션 코드로 계산',
  next: '해시값이 이렇게 크면 해시값 충돌은 없을까?',
  prevTitle: '해시 함수', nextTitle: '해시값 충돌이 반드시 있는 이유',
  moved: ['8칸에서 16칸이 되면 끝 4번째 자리를 하나 더 본다.', '그 자리가 0이면 키는 같은 번호에 남고, 1이면 8을 더한 번호로 옮겨 간다.'],
  detail: `<h3>코드로 보기</h3><pre>index = hash & (capacity - 1)</pre><p>칸 수가 8이면 <code>capacity - 1</code>은 7, 이진수로 <code>111</code>이다. <code>&amp;</code>는 두 비트가 모두 1일 때만 1이 되는 연산이므로 해시값의 끝 3자리만 남는다.</p>
<h3>실제로 드는 비용</h3><p>해시 계산은 키의 바이트마다 반복한다. 6바이트인 <code>user:1</code>은 6번이다. 확장할 때는 저장된 모든 키를 다시 계산한다.</p>`,
  quiz: '<p>두 키가 같은 칸에 있다면 두 키의 해시값도 같을까?</p><details><summary>답</summary><p>아니다. 끝자리만 같아도 같은 칸에 놓인다. 그래서 마지막에 실제 키를 비교한다.</p></details>',
  evidence: `<p><a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>의 <code>fnv1a_64</code>, <code>_bucket_index</code>, <code>_resize</code>. 해시값은 <code>check_values.py</code>로 다시 계산해 비교한다.</p>`,
  render(step) {
    let s = '', wide = step >= 2;
    s += T(65, 20, '키', 'sub m mut') + T(296, 20, '해시값 (64비트, 16진수)', 'sub m mut') + T(684, 20, '해시값의 마지막 8자리 (이진수)', 'sub m mut') + T(1080, 20, '버킷 인덱스', 'sub m mut');
    KEYS.forEach((d, i) => {
      const y = 34 + i * 60, dim = step === 1 && d.k !== 'user:9';
      s += R(0, y, 130, 46, cls[d.k]) + T(65, y + 31, d.k, 'code m');
      s += L(`M136 ${y + 23}H166`) + `<text x="296" y="${y + 31}" class="code m">${d.h.slice(0, -2)}<tspan class="b">${d.h.slice(-2)}</tspan></text>`;
      s += L(`M426 ${y + 23}H508`);
      [...d.bits].forEach((bit, j) => {
        const low = j >= 5, fourth = wide && j === 4, x = 520 + j * 41 + (j > 3 ? 8 : 0);
        s += R(x, y + 3, 37, 40, fourth ? 'ok' : low ? 'py' : 'quiet', 6) + T(x + 18.5, y + 31, bit, `code m${low || fourth ? ' b' : ' mut'}`);
      });
      s += L(`M866 ${y + 23}H916`);
      s += T(934, y + 31, `${d.bits.slice(5)} → ${d.i8}번`, `code${wide || dim ? ' mut' : ' b'}`);
      if (wide) s += T(1110, y + 31, `${d.bits.slice(4)} → ${d.i16}번`, 'code b');
    });
    if (step !== 1) s += T(858, 238, wide ? '초록 · 16칸에서 새로 보는 자리' : '파랑 · 8칸에서 쓰는 끝 3자리', 'sub e mut');
    const chip = (d, x, y, w = 92) => R(x, y, w, 34, cls[d.k], 7) + T(x + w / 2, y + 24, d.k, 'sub m b');
    // 8칸
    s += T(0, Y8 + 36, '8칸', 'key');
    for (let c = 0; c < 8; c++) {
      const x = X0 + c * W, here = KEYS.filter(d => d.i8 === c);
      s += R(x, Y8, W - 8, 122, step === 1 && c === 3 ? 'py' : 'box') + T(x + 10, Y8 + 22, c, 'sub mut');
      here.forEach((d, j) => {
        s += chip(d, x + 14, Y8 + 30 + j * 48);
        if (j) s += L(`M${x + 60} ${Y8 + 64}V${Y8 + 77}`, 'ink');
        if (step === 1 && c === 3) s += T(x + 122, Y8 + 56 + j * 48, j ? '=' : '≠', `result m ${j ? 'c-ok' : 'mut'}`);
      });
    }
    if (step === 1) s += L(`M1060 ${34 + 60 + 23}H1110V${Y8 - 30}H${X0 + 3 * W + 70}V${Y8 - 5}`, 'py');
    // 16칸: 8칸과 같은 열에 두 줄
    s += T(0, Y16 + 36, '16칸', 'key') + T(0, Y16 + 62, '그대로', 'sub mut') + T(0, Y16 + 144, '+ 8', 'sub mut');
    for (let c = 0; c < 16; c++) {
      const x = X0 + (c % 8) * W, y = Y16 + (c > 7 ? 92 : 0), d = KEYS.find(k => k.i16 === c);
      s += R(x, y, W - 8, 80, wide ? 'box' : 'void') + T(x + 10, y + 22, c, 'sub mut');
      if (wide && d) s += chip(d, x + 50, y + 32, 86);
    }
    if (wide) {
      const x3 = X0 + 3 * W, x1 = X0 + W;
      s += L(`M${x3 + 93} ${Y8 + 124}V${Y16 + 28}`, 'py') + L(`M${x1 + 93} ${Y8 + 124}V${Y16 + 28}`, 'ink');
      s += L(`M${x3 + 34} ${Y8 + 124}V${Y16 + 141}H${x3 + 49}`, 'warn');
    }
    return s;
  },
});
