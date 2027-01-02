import { R, T, L, B, SRC } from './kit.js';
import fnv from './sq2-fnv.js';
import shrink from './sq2-shrink.js';
import model from './model.json';

// 화면에서는 네 시점을 이미 나란히 그리므로 단계 없이 전체를 보인다.
const SQ25 = { ...shrink, steps: ['전체'], status: undefined, render: () => shrink.render(3) };
const H1 = model.V2.hashes['user:1'], H2 = model.V2.hashes['user:2'];
const hashmap = `<p><a href="${SRC}mini_redis/hashmap.py">hashmap.py</a>의 `;

// 2-1 바이트마다 되풀이하는 두 계산
const making = {
  steps: ['전체'], height: 510,
  alt: '한 글자 키 a의 바이트 0x61을 시작값과 XOR한 뒤 정해진 수를 곱해 해시값을 얻는다. user:1은 여섯 바이트이므로 여섯 번 되풀이하고, user:2와는 한 글자만 달라도 다른 해시값이 나온다.',
  source: '해시값 · 미션 코드로 계산 / 0x는 16진수라는 표시이다.',
  evidence: hashmap + '<code>fnv1a_64</code></p>',
  render() {
    let s = R(0, 0, 1280, 262, 'area', 14) + T(24, 38, '한 글자 키 a', 'key') + T(1256, 38, '바이트가 하나이므로 한 번 계산한다', 'sub e mut');
    s += B(24, 72, 110, 60, 'a', 'py', 'code') + L('M140 102H174', 'py') + B(180, 72, 110, 60, '0x61', 'py', 'code') + T(235, 64, '바이트', 'sub m mut');
    s += B(24, 180, 266, 56, 'cbf29ce484222325', 'quiet', 'code') + T(157, 173, '정해진 시작값', 'sub m mut');
    s += L('M296 102H352V124H376', 'py') + L('M296 208H352V150H376');
    s += R(382, 72, 366, 128, 'box') + T(565, 104, '① XOR', 'key m') + T(565, 142, 'cbf29ce484222344', 'code m') + T(565, 180, '다른 비트만 1로 남긴다', 'sub m mut') + L('M754 136H788');
    s += R(794, 72, 462, 128, 'ok') + T(1025, 104, '② 정해진 수를 곱한다', 'key m') + T(1025, 142, 'af63dc4c8601ec8c', 'code m b') + T(1025, 180, '아래쪽 64비트만 남긴다 → 해시값', 'sub m mut');
    s += R(0, 278, 1280, 232, 'area', 14) + T(24, 316, '여러 글자이면 바이트마다 되풀이한다', 'key') + T(1256, 316, '6바이트 = 6번 · 저장된 키의 수와는 관계없다', 'sub e mut');
    [['user:1', H1, 340], ['user:2', H2, 420]].forEach(([key, hash, y]) => {
      [...key].forEach((c, i) => { s += B(24 + i * 84, y, 58, 56, c, i === 5 ? 'warn' : 'quiet', 'code'); if (i) s += L(`M${24 + i * 84 - 22} ${y + 28}H${24 + i * 84 - 4}`); });
      s += L(`M510 ${y + 28}H560`) + B(566, y, 300, 56, hash, 'ok', 'code');
    });
    return s + L('M884 350V466', 'py', '') + T(904, 402, '한 글자만 달라도', 'key') + T(904, 432, '다른 해시값이 나온다', 'key');
  },
};

// 2-3 왼쪽은 까닭, 오른쪽은 구분하는 방법. cat, dog, fox의 작은 해시값은 본편 S04와 같은 교육용 예시이다.
const TOY = [['cat', 19], ['dog', 27], ['fox', 19]];
const collide = {
  steps: ['전체'], height: 520,
  alt: '가능한 문자열은 끝이 없지만 해시값은 2의 64제곱 가지, 칸은 8개이므로 충돌은 막을 수 없다. 같은 3번 칸에 놓인 cat, dog, fox는 노드로 이어지고 fox는 세 번째 비교에서 찾는다.',
  source: '왼쪽 · 개념도 / 오른쪽 · 계산하기 쉽게 정한 교육용 해시값이며 실제 FNV-1a 값이 아니다.',
  evidence: hashmap + '<code>put</code>, <code>_find_node</code>. 같은 칸의 새 키는 체인의 맨 뒤에 놓인다.</p>',
  render() {
    let s = R(0, 0, 500, 520, 'area', 14) + T(24, 38, '충돌이 생기는 까닭', 'key');
    s += '<path d="M30 70H470L400 440H100Z" class="quiet"/>';
    [[62, 376, 72, '가능한 문자열', '끝이 없다', 'warn'], [90, 320, 202, '해시값', '2의 64제곱 가지', 'py'], [118, 264, 332, '버킷 번호', '8가지 (0~7)', 'ok']].forEach(([x, w, y, name, n, c], i) => {
      s += R(x, y, w, 92, c) + T(250, y + 38, name, 'key m') + T(250, y + 72, n, 'key m c-' + c) + (i ? L(`M250 ${y - 34}V${y - 5}`) : '');
    });
    s += T(250, 462, '종류가 줄어들면', 'sub m') + T(250, 492, '같은 자리에 놓이는 키가 생긴다', 'key m');
    s += R(520, 0, 760, 520, 'area', 14) + T(544, 38, '키를 구분하는 방법 · 체이닝', 'key') + T(1256, 38, 'GET fox', 'code e');
    TOY.forEach(([k, h], i) => { s += B(544, 62 + i * 52, 110, 42, k, k === 'fox' ? 'py' : 'box', 'code') + T(672, 90 + i * 52, `해시값 ${h} · ${h} % 8 = 3`, 'sub') + L(`M900 ${83 + i * 52}H944`, k === 'fox' ? 'py' : 'ink'); });
    s += R(950, 62, 306, 146, 'box') + T(1103, 122, '모두 3번 칸', 'result m') + T(1103, 160, '버킷 번호가 충돌했다', 'sub m mut');
    s += B(544, 286, 92, 92, '3번', 'quiet') + L('M1103 212V240H590V280', 'py');
    TOY.forEach(([k], i) => { const x = 690 + i * 200, hit = i === 2; s += L(`M${x - (i ? 48 : 50)} 332H${x - 6}`, 'py') + B(x, 286, 146, 92, k, hit ? 'ok' : 'box', 'result') + T(x + 73, 412, `${i + 1}번째 비교`, 'sub m mut') + T(x + 73, 444, hit ? '같다 ✓' : '다르다', `key m ${hit ? 'c-ok' : 'mut'}`); });
    return s + T(544, 494, '칸을 고른 뒤 실제 키를 비교하므로 결과는 언제나 정확하다', 'key');
  },
};

// 2-4 같은 키 6개, 칸의 수만 다르다. 나머지는 실제 해시값으로 계산했다(story.test.ts가 다시 확인한다).
export const SIX = [['1', 11], ['2', 30], ['3', 17], ['4', 4], ['6', 10], ['9', 19]];
const load = {
  steps: ['비교'], height: 612,
  alt: '같은 키 6개를 32칸, 8칸, 2칸에 놓는다. 적재율은 0.19, 0.75, 3.00이고 가장 많이 비교하는 횟수는 1, 2, 3번이다. 빈 칸은 26, 3, 0개이다.',
  source: 'user:1, 2, 3, 4, 6, 9의 실제 해시값으로 계산한 자리 · 숫자는 키의 번호이다.',
  evidence: hashmap + '<code>load_factor</code>, <code>put</code></p>',
  render: () => [[32, '빈 칸이 많다', 'warn'], [8, '미션의 기준 0.75와 같다', 'ok'], [2, '한 칸에 몰린다', 'warn']].map(([cap, say, c], i) => {
    const y = i * 208, w = 900 / cap, at = k => SIX.filter(([, h]) => h % cap === k), most = Math.max(...Array.from({ length: cap }, (_, k) => at(k).length));
    let s = R(0, y, 1280, 196, 'area', 14) + T(24, y + 38, `${cap}칸`, 'result');
    for (let k = 0; k < cap; k++) {
      const x = 24 + k * w, keys = at(k);
      s += R(x, y + 54, w - 4, 126, keys.length ? 'box' : 'void', 5);
      keys.forEach(([n], j) => { s += R(x + (w - 4) / 2 - 12, y + 62 + j * 39, 24, 32, j ? 'warn' : 'py', 4) + T(x + (w - 4) / 2, y + 84 + j * 39, n, 'sub m b'); });
    }
    if (cap < 32) for (let k = 0; k < cap; k++) s += T(32 + k * w, y + 172, k + '번', 'ev mut');
    return s + T(170, y + 37, say, 'sub mut') + T(950, y + 54, '적재율', 'sub') + T(1256, y + 58, `6 ÷ ${cap} = ${(6 / cap).toFixed(2)}`, 'key e')
      + T(950, y + 108, '가장 많이 비교', 'sub') + T(1256, y + 112, `${most}번`, 'result e' + (most > 1 ? ' c-warn' : ' c-ok'))
      + T(950, y + 162, '빈 칸', 'sub') + T(1256, y + 166, `${Array.from({ length: cap }, (_, k) => at(k)).filter(v => !v.length).length}개`, 'result e');
  }).join(''),
};

// 2-6 같은 입력, 다른 목적
export const SHA = {
  'user:1': 'abc3a47b8ad18b855c687d9ca2c6091ee7312db5563021942a57ada889c87b34',
  'user:2': '0195616cec890a4dc990b9d0d41435fae026900a411f1fe03ba4c2e709701d69',
};
const two = {
  steps: ['비교'], height: 560,
  alt: '같은 입력 user:1과 user:2를 넣는다. FNV-1a는 64비트 값을 빠르게 만들어 해시맵의 칸을 고르고, SHA-256은 256비트 값을 만들어 내용이 바뀌지 않았는지 확인한다.',
  source: '해시값 · FNV-1a는 미션 코드, SHA-256은 Python hashlib로 계산',
  render() {
    const side = (x, name, use, rows, c, draw) => R(x, 0, 630, 560, 'area', 14) + T(x + 24, 42, name, 'result') + T(x + 606, 40, use, 'key e c-' + c) + draw(x)
      + rows.map(([k, v], i) => `<path d="M${x + 24} ${350 + i * 52}H${x + 606}" class="ln"/>` + T(x + 24, 384 + i * 52, k, 'sub mut') + T(x + 606, 385 + i * 52, v, 'key e')).join('');
    const inputs = (x, c, hash, lines) => ['user:1', 'user:2'].map((k, i) => {
      const y = 74 + i * 134, v = hash(k);
      return B(x + 24, y + 29, 100, 50, k, 'quiet', 'code') + L(`M${x + 128} ${y + 54}H${x + 154}`, c === 'ok' ? 'ok' : 'py') + R(x + 160, y, 446, 108, c)
        + (lines === 1 ? T(x + 383, y + 62, v, 'code m') : T(x + 383, y + 48, v.slice(0, 32), 'code m') + T(x + 383, y + 82, v.slice(32), 'code m'));
    }).join('');
    return side(0, 'FNV-1a', '일반 해시', [['목적', '빠르게 칸을 고른다'], ['크기', '64비트'], ['일부러 충돌을 만들기', '막지 못한다'], ['쓰는 곳', '해시맵의 버킷 번호']], 'ok', x => inputs(x, 'ok', k => ({ 'user:1': H1, 'user:2': H2 })[k], 1))
      + side(650, 'SHA-256', '암호학적 해시', [['목적', '내용이 같은지 믿고 확인한다'], ['크기', '256비트'], ['일부러 충돌을 만들기', '매우 어렵다'], ['쓰는 곳', '파일 검사, 전자 서명']], 'py', x => inputs(x, 'py', k => SHA[k], 2));
  },
};

export default { SQ2: fnv, 'SQ2-1': making, 'SQ2-3': collide, 'SQ2-4': load, 'SQ2-5': SQ25, 'SQ2-6': two };
