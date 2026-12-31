import { R, T, L, SRC } from './kit.js';
import { cx, keyChip, grid, slots } from './hash.js';
import model from './model.json';

// V3-1 키 → 해시값 → 버킷 인덱스 → 실제 키 비교
export default {
  title: '키를 버킷 위치로 바꾸는 해시맵',
  question: '문자열 키는 어떻게 칸 번호가 될까?',
  steps: ['키', '해시값', '버킷 인덱스', '키 비교'], height: 690,
  alt: '키 cat의 해시값 19를 8로 나눈 나머지 3으로 3번 버킷을 정하고, 그 칸에서 실제 키를 비교한다. 0부터 31까지를 8개씩 줄 세우면 나머지가 같은 수가 같은 열에 선다.',
  status: ['GET cat을 실행한다. 저장된 키를 차례로 보는 대신 cat의 위치를 계산한다.', '해시 함수가 cat을 정수 19로 바꾸었다. 아직 칸 번호는 아니다.',
    '19를 8로 나눈 나머지는 3이다. 19가 선 열을 따라 내려가면 3번 칸이다.', '3번 칸에 저장된 키가 정말 cat인지 비교한다. 같으므로 값을 돌려준다.'],
  caution: '해시값 19는 계산을 따라가기 위해 정한 교육용 값이다. 실제 함수의 결과는 그림 아래에 따로 표시했다.',
  source: '위 · 교육용 계산 예시 / 아래 · 미션의 FNV-1a로 계산한 실제 값',
  detail: '<h3>코드로 보기</h3><pre>index = hash & (capacity - 1)</pre><p>칸 수가 2의 거듭제곱이면 나눗셈의 나머지와 같은 값이다. 19와 7을 이 방법으로 계산해도 3이다.</p>',
  evidence: `<p><a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>의 <code>fnv1a_64</code>, <code>_bucket_index</code>, <code>_find_node</code></p>`,
  render(step) {
    let s = '';
    [['키', 'cat', 150], ['해시값', '19', 150], ['19 ÷ 8의 나머지', '3', 190], ['3번 칸의 키', 'cat = cat', 210]].forEach(([t, v, w], i) => {
      const x = [92, 400, 700, 1048][i], on = step >= i;
      s += T(x + w / 2, 20, t, `sub m${on ? '' : ' mut'}`) + R(x, 32, w, 56, on ? (i === step ? 'py' : 'box') : 'void') + (on ? T(x + w / 2, 70, v, 'result m') : '');
      if (i) s += L(`M${[0, 252, 560, 900][i]} 60H${x - 10}`, on ? 'py' : 'ink') + (i === 1 ? T(326, 48, '해시 함수', 'sub m mut') : '');
    });
    s += T(0, 156, '해시값', 'sub mut') + T(0, 180, '8개씩', 'sub mut') + T(0, 204, '줄 세움', 'sub mut');
    s += grid(136, step >= 1 ? { 19: 'warn' } : {}, step >= 2 ? 3 : undefined);
    if (step >= 2) s += L(`M${cx(3) + 50} 228V338`, 'warn');
    s += T(0, 386, '버킷', 'key') + slots(344, 110, 8, c => step >= 2 && c === 3 ? 'py' : 'box') + keyChip('cat', cx(3), 384);
    if (step >= 3) s += T(cx(3), 446, '같은 키 ✓', 'ev m c-ok');
    s += R(0, 484, 1280, 200, 'area', 14) + T(22, 520, '실제 FNV-1a의 계산 결과', 'key') + T(290, 520, '수의 크기만 다르고 계산 순서는 같다', 'sub mut');
    ['user:1', 'user:2'].forEach((k, i) => {
      const y = 544 + i * 66, h = model.V2.hashes[k];
      s += R(22, y, 130, 48, 'box') + T(87, y + 32, k, 'code m') + L(`M162 ${y + 24}H236`) + T(256, y + 32, `0x${h}`, 'code') + L(`M540 ${y + 24}H614`) + T(634, y + 31, '8로 나눈 나머지', 'sub') + L(`M790 ${y + 24}H864`) + T(884, y + 34, `${parseInt(h.slice(-1), 16) % 8}번 칸`, 'result');
    });
    return s;
  },
};
