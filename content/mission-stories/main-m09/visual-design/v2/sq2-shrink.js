// 축소 정책 비교. 같은 삭제·저장을 되풀이하며 옮긴 키 수를 센다. 개념 모형이다.
const OPS = ['삭제', '저장', '삭제', '저장', '삭제', '저장'];
const run = shrink => { let n = 7, cap = 16, sum = 0; return [{ n, cap, moved: 0, sum }, ...OPS.map(o => { let moved = 0; n += o === '저장' ? 1 : -1; if (o === '저장' && n / cap > .75) { cap *= 2; moved = n; } if (o === '삭제' && shrink(n, cap)) { cap /= 2; moved = n; } sum += moved; return { n, cap, moved, sum }; })]; };
const LANE = [['여유 없는 기준', '절반에 담을 수|있으면 바로 축소', run((n, c) => n / (c / 2) <= .75), 'warn'], ['여유 있는 기준', '0.25보다|낮아지면 축소', run((n, c) => n / c < .25), 'py']];
mount({
  id: 'SQ2-5', part: '사이드 퀘스트 2', pos: '2-5', place: '사이드 퀘스트 2 · 해시 함수와 해시맵', title: '버킷 축소 정책',
  question: '키가 줄었을 때 버킷도 줄이려면 언제 줄여야 할까?', lead: '늘리는 기준과 줄이는 기준이 붙어 있으면 확장과 축소가 되풀이된다. 두 기준 사이에 여유를 두면 이런 반복을 피할 수 있다.',
  steps: ['시작', '2번', '4번', '6번'], height: 570,
  alt: '키 7개에서 삭제와 저장을 여섯 번 되풀이한다. 여유 없는 기준은 매번 버킷 수가 바뀌어 39개를 옮기고, 0.25 기준은 한 번도 옮기지 않는다.',
  status: ['두 정책 모두 16칸에 키 7개로 시작한다. 하나를 지우고 하나를 넣는 일을 되풀이한다.', '여유 없는 기준은 지울 때 8칸으로 줄고, 넣을 때 16칸으로 다시 늘었다.',
    '키 수는 6과 7 사이를 오갈 뿐인데 매번 모든 키를 옮긴다.', '여섯 번 동안 여유 없는 기준은 키를 39번 옮겼고, 여유 있는 기준은 한 번도 옮기지 않았다.'],
  caution: 'Mini Redis는 버킷을 줄이지 않는다. 이 그림은 일반적인 축소 정책을 비교하는 개념 모형이며, 0.25는 설명을 위해 정한 값이다.',
  source: '개념 모형 · 확장 기준은 0.75 초과, 옮긴 횟수는 규칙에 따라 센 값', next: '해시는 저장 위치를 정하는 일 말고 어디에 쓰일까?', prevTitle: '로드 팩터와 재해싱의 비용', nextTitle: '일반 해시와 암호학적 해시',
  moved: ['삭제와 저장이 번갈아 일어나면 매번 모든 키를 옮기게 된다.', 'Rust의 표준 HashMap은 shrink_to_fit이나 shrink_to를 불러 직접 줄인다(R13).'],
  detail: '<h3>세 가지 정책</h3><table><tr><th>정책</th><th>얻는 것</th><th>치르는 것</th></tr><tr><td>줄이지 않음</td><td>단순함, 다시 늘릴 비용 없음</td><td>빈 칸의 공간</td></tr><tr><td>자동 축소</td><td>공간을 돌려받음</td><td>키를 다시 배치</td></tr><tr><td>직접 축소</td><td>시점을 고름</td><td>사용하는 쪽의 판단</td></tr></table><p>Mini Redis는 첫 번째 방법을 쓴다.</p>',
  quiz: '<p>0.25 기준이라면 16칸에서 키가 몇 개일 때 줄일까?</p><details><summary>답</summary><p>4 ÷ 16 = 0.25는 기준보다 낮은 것이 아니므로 3개가 될 때이다.</p></details>',
  evidence: '<p><a href="https://github.com/redis/redis/blob/7.2.5/src/server.c">Redis 7.2.5 server.c</a>의 <code>htNeedsResize</code> · <a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html">Rust HashMap</a></p>',
  render(step) {
    const until = step * 2; let s = '';
    for (let i = 0; i <= 6; i++) s += T(300 + i * 122, 24, i ? `${i} · ${OPS[i - 1]}` : '시작', `sub m${i <= until ? ' b' : ' mut'}`);
    s += T(1262, 24, '옮긴 횟수', 'sub e mut');
    LANE.forEach(([t, u, st, k], j) => {
      const y = 44 + j * 262; s += R(0, y, 1280, 246, 'area', 14) + T(22, y + 100, t, 'key') + T(22, y + 132, u.split('|')[0], 'sub mut') + T(22, y + 158, u.split('|')[1], 'sub mut');
      st.forEach((v, i) => {
        const x = 300 + i * 122, on = i <= until;
        for (let c = 0; c < 16; c++) { // 아래에서 위로 쌓은 버킷, 두 열
          const bx = x - 41 + (c % 2) * 42, by = y + 166 - (c >> 1) * 19;
          if (!on) { if (c === 0) s += T(x, y + 110, '·', 'sub m mut'); break; }
          if (c < v.cap) s += R(bx, by, 38, 15, c < v.n ? `solid-${k}` : 'quiet', 3);
        }
        if (on) s += T(x, y + 208, `${v.cap}칸`, 'sub m b') + T(x, y + 234, v.moved ? `${v.moved}개 이동` : '이동 없음', `ev m${v.moved ? ' c-warn' : ' mut'}`);
      });
      s += T(1262, y + 122, `${st[until].sum}번`, 'result e');
    });
    return s;
  },
});
