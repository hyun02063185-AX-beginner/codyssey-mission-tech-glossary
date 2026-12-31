// V3 해시 함수와 버킷 확장. 16칸을 8칸 아래에 두 줄로 놓아 "그대로" 또는 "+8"만 일어남을 보인다.
const KEYS = ['user:1', 'user:9', 'user:3'].map(k => { const h = window.M09.hashes[k], b = parseInt(h.slice(-2), 16); return { k, h, bits: b.toString(2).padStart(8, '0'), i8: b & 7, i16: b & 15 }; });
const X0 = 84, W = 149.5, Y8 = 262, Y16 = 440;
const cls = { 'user:1': 'warn', 'user:9': 'py', 'user:3': 'box' };
mount({
  id: 'V3', part: '사이드 퀘스트 2', pos: '2-2 ~ 2-4', place: '사이드 퀘스트 2 · 해시 함수와 해시맵',
  title: '해시 함수와 버킷 확장',
  question: '문자열 키는 어떻게 칸 번호가 되고, 칸이 늘어나면 어디로 갈까?',
  lead: '키로 해시값을 계산하고, 해시값의 끝자리로 버킷 인덱스를 정한다. 마지막에는 그 칸에서 실제 키를 비교한다.',
  steps: ['8칸에 놓기', 'GET user:9', '16칸으로 확장', '충돌의 두 종류'], height: 924,
  alt: 'user:1, user:9, user:3의 해시값 끝자리로 정한 버킷 위치. 8칸에서는 user:1과 user:9가 3번에 모이고, 16칸에서는 user:1이 11번으로 옮겨 가고 user:9는 3번에 남는다.',
  status: ['해시값은 모두 다르다. 그러나 끝 3자리가 같은 user:1과 user:9는 같은 3번 칸에 놓인다.',
    '3번 칸으로 바로 간다. user:1은 찾는 키와 다르고, 다음 노드의 user:9가 같다. 비교는 2번이다.',
    '이제 끝 4자리를 본다. 새로 보는 자리가 1인 user:1은 8을 더한 11번으로 가고, 0인 두 키는 같은 번호에 남는다.',
    '칸 번호만 겹친 키는 확장하면 갈라질 수 있다. 해시값까지 같은 키는 몇 칸으로 늘려도 함께 움직인다.'],
  caution: '이 그림은 끝자리의 변화를 보려고 키 3개만 놓았다. 미션의 해시맵은 7번째 키가 들어올 때(7 ÷ 8 = 0.875 &gt; 0.75) 16칸으로 늘어난다.',
  source: '해시값과 칸 번호 · 미션 코드로 계산 / 키 X와 Y · 해시값 충돌을 설명하는 가상의 키',
  next: '칸을 정하고 충돌을 구분하는 방법을 알았다. 사용 순서는 어떤 구조로 기억할까? 본편 S06으로 돌아간다.',
  prevTitle: '해시 함수', nextTitle: '일반 해시와 암호학적 해시',
  moved: ['버킷이 8칸이면 해시값의 이진수 끝 3자리만 사용한다. 3자리로 0부터 7까지 나타낼 수 있기 때문이다. 16칸이면 끝 4자리를 쓴다.',
    '그 자리가 0이면 키는 같은 번호에 남고, 1이면 8을 더한 번호로 옮겨 간다.',
    '확장할 때 하는 일은 세 가지이다. 새 배열을 만들고, 모든 키의 해시값을 다시 계산하고, 모든 키를 새 칸에 연결한다.'],
  detail: `<h3>코드로 보기</h3><pre>index = hash & (capacity - 1)</pre><p>칸 수가 8이면 <code>capacity - 1</code>은 7, 이진수로 <code>111</code>이다. <code>&amp;</code>는 두 비트가 모두 1일 때만 1이 되는 연산이므로 해시값의 끝 3자리만 남는다.</p>
<h3>실제로 드는 비용</h3><p>해시 계산은 키의 바이트마다 반복한다. 6바이트인 <code>user:1</code>은 6번이다. 확장할 때는 저장된 모든 키를 다시 계산한다.</p>
<h3>해시값 충돌은 실제로 있을까</h3><p>문자열은 끝없이 만들 수 있지만 64비트 해시값의 종류는 정해져 있다. 따라서 해시값이 같은 서로 다른 키가 반드시 존재한다. 이 화면의 X와 Y는 실제로 찾아낸 키가 아니다.</p>`,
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
    // 충돌의 두 종류: 두 줄이 어디에서 만나는가
    const y = 636, on = step === 3;
    s += R(0, y, 632, 284, on ? 'area' : 'void', 14) + R(648, y, 632, 284, on ? 'area' : 'void', 14);
    s += T(22, y + 38, '버킷 충돌', on ? 'key' : 'key mut') + T(134, y + 38, '칸 번호만 같다', 'sub mut') + T(670, y + 38, '해시값 충돌', on ? 'key' : 'key mut') + T(800, y + 38, '해시값 전체가 같다 · 가상의 키', 'sub mut');
    if (!on) return s;
    const rail = (ox, a, b, hashSame) => {
      const xs = [70, 238, 406, 562].map(x => x + ox), u = y + 128, v = y + 214, m = (u + v) / 2, h = hashSame ? [m, m] : [u, v], z = hashSame ? [m, m] : [v, u];
      let g = ['키', '해시값', '8칸', '16칸'].map((t, i) => T(xs[i], y + 78, t, 'sub m mut')).join('');
      [[u, h[0], z[0], 'warn'], [v, h[1], z[1], 'py']].forEach(([k, hh, zz, c], j) => {
        const o = hashSame ? (j ? 5 : -5) : 0, q = j ? 5 : -5;
        g += L(`M${xs[0]} ${k}C${xs[0] + 90} ${k} ${xs[1] - 90} ${hh + o} ${xs[1]} ${hh + o}C${xs[1] + 90} ${hh + o} ${xs[2] - 90} ${m + q} ${xs[2]} ${m + q}C${xs[2] + 80} ${m + q} ${xs[3] - 80} ${zz + o} ${xs[3]} ${zz + o}`, c, '');
      });
      const node = (x, yy, t, c, w = 92) => R(x - w / 2, yy - 23, w, 46, c) + T(x, yy + 8, t, 'code m');
      g += node(xs[0], u, a, 'warn') + node(xs[0], v, b, 'py');
      g += hashSame ? node(xs[1], m, '같은 값', 'box', 108) : node(xs[1], u, '…1ceb', 'box') + node(xs[1], v, '…0f53', 'box');
      g += node(xs[2], m, hashSame ? '같은 칸' : '3번', 'box', 108);
      g += hashSame ? node(xs[3], m, '같은 칸', 'box', 108) : node(xs[3], u, '3번', 'box') + node(xs[3], v, '11번', 'box');
      return g + T(ox + 22, y + 268, hashSame ? '칸을 늘려도 갈라지지 않는다. 실제 키로 구분한다.' : '칸을 늘리자 갈라졌다.', 'sub');
    };
    return s + rail(0, 'user:1', 'user:9', false) + rail(648, 'X', 'Y', true);
  },
});
