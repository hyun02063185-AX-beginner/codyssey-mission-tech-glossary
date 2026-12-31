// Additional teaching figures. Command snapshots come from build_states.py.
(() => {
  const snapshots = window.DRAFT_STATES;
  const at = i => snapshots[i];
  const p = (x, y, value, role = 'sub') => T(x, y, escapeHtml(value), role);
  const panel = (x, y, w, h, label) => R(x, y, w, h, 'area', 14) + p(x + 22, y + 36, label, 'key');
  const box = (x, y, w, h, value, type = 'box', role = 'key') =>
    R(x, y, w, h, type) + p(x + w / 2, y + h / 2 + 8, value, role + ' m');
  const arrow = (x, y, x2, y2, kind = 'ink', ends = 'end') => L(`M${x} ${y}L${x2} ${y2}`, kind, ends);
  const result = (x, y, value, color = '') => p(x, y, value, 'result' + (color ? ' c-' + color : ''));
  const pair = item => item ? '(' + item.join(', ') + ')' : '빈 칸';
  const entry = (state, key) => state.entries.find(e => e.key === key);
  const storeSource = '미션 e7492be · 가상 시계 및 실제 명령 응답 (states.js)';
  const modelSource = '교육용 개념도 · 이야기 원고 S0 · 화면 원고 S1';
  function add(id, steps, height, alt, status, render, source = modelSource, caution = '') {
    registerScene(id, { steps, height, alt, status, render, source, caution });
  }

  const product = { A: '"노트"', B: '"펜"' };
  const oldI1 = visuals.I1;
  add('I1', ['Redis란', ...REQ.map((r, i) => '요청 ' + (i + 1) + ' · ' + r.p), '합계'], 900,
    'Redis에 여러 앱이 접속하고, 캐시에서 값을 받거나 원본 DB를 조회하는 네 요청의 흐름을 보여 준다.',
    ['여러 앱이 네트워크로 Redis에 접속해 메모리에 있는 값을 키로 찾는다.', ...oldI1.status.slice(1),
      '캐시를 사용해 원본 DB 조회 횟수가 4회에서 2회로 줄었다.'], step => {
      if (!step) {
        let s = box(24, 170, 220, 75, '상점 앱') + box(24, 330, 220, 75, '관리자 앱') +
          panel(670, 24, 586, 515, 'Redis · Server · 요청을 받아 답함') +
          R(694, 92, 538, 410, 'py') + p(720, 132, '메모리 (RAM)', 'result') +
          p(720, 188, 'Dictionary · 키로 값을 찾음', 'key') +
          p(820, 232, '키', 'key m') + p(1120, 232, '값', 'key m');
        [['product:A', product.A], ['product:B', product.B]].forEach(([key, value], i) => {
          const y = 252 + i * 100;
          s += box(716, y, 210, 72, key, 'box', 'code') + arrow(938, y + 36, 1008, y + 36) +
            box(1020, y, 192, 72, value, 'ok');
        });
        return s + p(452, 115, 'Remote · 네트워크로 접속', 'key m') +
          arrow(252, 190, 662, 190, 'py') + p(452, 178, 'GET product:A', 'code m') +
          arrow(662, 237, 252, 237, 'ok') + p(452, 225, product.A, 'key m') +
          arrow(252, 365, 662, 365) +
          panel(0, 566, 1280, 244, '메모리 저장의 장점과 조건') +
          box(24, 626, 488, 118, '메모리(RAM)에서 읽고 써 빠름', 'ok') +
          p(550, 694, '↔', 'result m') + R(590, 626, 666, 118, 'warn') +
          p(923, 662, '용량이 한정되고 전원이 꺼지면 사라짐', 'key m') +
          p(923, 705, '디스크 저장은 선택', 'key m') +
          p(24, 790, '쓰임', 'key') + p(140, 790, '캐시 · 로그인 세션 · 실시간 순위 · 메시지 전달', 'key');
      }
      let s = box(12, 4, 202, 60, 'Redis 캐시', 'py') + p(113, 88, '요청을 처리한 뒤의 상태', 'sub m') + box(503, 4, 218, 60, '애플리케이션') +
        box(992, 4, 178, 60, '원본 DB') + p(1266, 88, '조회 누계', 'sub e');
      const count = Math.min(step, REQ.length);
      REQ.forEach((r, i) => {
        const y = 100 + i * 166;
        if (i >= count) { s += box(503, y + 50, 218, 70, '요청 ' + (i + 1) + ' · ' + r.p, 'pend'); return; }
        const kind = r.hit ? 'ok' : 'warn', left = 226, app = 492, right = 982;
        if (step <= REQ.length && i === count - 1) s += R(0, y, 1280, 160, 'area', 12);
        s += R(12, y + 9, 202, 141, 'box') + p(113, y + 36, r.hit ? '✓ Hit' : 'Miss', 'key m c-' + kind);
        [...new Set(r.had + r.p)].forEach((key, j) => {
          s += box(24, y + 44 + j * 45, 178, 40, key + ' ' + product[key], key === r.p ? kind : 'quiet', 'sub');
        });
        s += R(503, y + 10, 218, 141, 'box') + p(612, y + 42, '요청 ' + (i + 1) + ' · ' + r.p, 'key m') +
          p(612, y + 132, '응답 ' + product[r.p], 'key m c-ok') +
          arrow(app, y + 34, left, y + 34, kind) + p(359, y + 24, '① GET ' + r.p, 'code m') +
          arrow(left, y + 79, app, y + 79, kind) + p(359, y + 69, r.hit ? '저장된 값 ' + product[r.p] : '값 없음 (nil)', 'sub m b');
        if (r.hit) s += p(857, y + 84, '원본 DB를 조회하지 않는다', 'sub m');
        else s += arrow(732, y + 34, right, y + 34, kind) + p(857, y + 24, '② 원본 조회', 'sub m b') +
          arrow(right, y + 79, 732, y + 79, kind) + p(857, y + 69, product[r.p], 'key m') +
          arrow(app, y + 133, left, y + 133, kind) + p(359, y + 123, '③ SET ' + r.p + ' ' + product[r.p], 'key m') +
          box(992, y + 27, 178, 85, r.p + ' ' + product[r.p], 'quiet', 'key');
        s += p(1265, y + 99, r.db + '회', 'result e');
      });
      s += panel(0, 770, 1280, 120, '원본 DB 조회 횟수');
      if (step > REQ.length) s += R(3, 773, 1274, 114, 'highlight', 12);
      [count, REQ[count - 1].db].forEach((n, j) => {
        const x = 24 + j * 634;
        s += p(x, 858, j ? '캐시가 있으면' : '캐시가 없다면', 'key');
        for (let i = 0; i < REQ.length; i++) s += O(x + 215 + i * 48, 849, 17, i < n ? (j ? 'solid-py' : 'solid-warn') : 'void');
        s += p(x + 424, 859, n + '회', 'result');
      });
      return s;
    }, '교육용 예시 · 상품과 값은 설명을 위해 정했다. 횟수를 비교하며 속도를 잰 값이 아니다.', oldI1.caution);
  Object.assign(visuals.I1, { detail: oldI1.detail, evidence: oldI1.evidence });

  add('I3', ['구조 선택'], 692, '빠른 조회에는 해시맵, 용량 관리에는 이중 연결 리스트, 유효 기간에는 최소 힙을 연결한다.',
    ['세 구조는 서로 다른 일을 맡는다. LRU는 무엇을 지울지, TTL은 얼마나 둘지를 정한다.'], () => {
      let s = p(142, 34, '문제 · 자주 하는 일', 'key m') + p(446, 34, '자료구조', 'key m') +
        p(768, 34, '선택한 이유', 'key m') + p(1100, 34, '비용 · 조건', 'key m');
      const rows = [
        ['빠른 조회', '키로 값 찾기', '해시맵', ['칸 번호를 계산해', '그 칸만 본다'], ['조회 평균 O(1)'], ['키가 고르게 흩어지고', '길이가 일정한 범위일 때']],
        ['용량 관리', '방금 쓴 것을 앞으로', '이중 연결 리스트', ['앞뒤 참조만', '고친다'], ['이동 O(1)'], ['노드의 참조를 이미 알 때']],
        ['유효 기간', '가장 이른 만료 찾기', '최소 힙', ['가장 이른 시각이', '맨 위에 있다'], ['루트 확인 O(1)', '꺼내기 O(log H)', '넣기 분할 상환 O(log H)'], ['H = 힙 항목 수']],
      ];
      rows.forEach(([problem, action, structure, reasons, costs, conditions], i) => {
        const y = 50 + 180 * i;
        s += R(0, y, 1280, 170, 'area', 10) + p(142, y + 63, problem, 'result m') + p(142, y + 104, action, 'key m') +
          arrow(266, y + 85, 291, y + 85) + p(446, y + 26, structure, 'key m') + arrow(602, y + 85, 627, y + 85) +
          p(768, y + 67, reasons[0], 'key m') + p(768, y + 99, reasons[1], 'key m') + arrow(903, y + 85, 928, y + 85);
        costs.forEach((cost, j) => { s += p(1100, y + 39 + 34 * j, cost, 'result m c-ok'); });
        conditions.forEach((condition,j) => { s += p(1100, y + (i === 0 ? 103 : 131) + 23*j, condition, 'sub m'); });
        if (i === 0) {
          s += p(1100, y + 155, '한 칸에 몰리면 최악 O(n)', 'sub m b c-warn') +
            p(340, y + 62, '키', 'key m') + L(`M340 ${y+70}V${y+82}H464V${y+93}`, 'py');
          for (let j=0; j<8; j++) s += box(300+j*37, y+98, 33, 34, j, j===4 ? 'py' : 'void', 'sub');
        } else if (i === 1) {
          for (let j=0; j<4; j++) {
            s += box(308+j*72, y+88, 46, 40, String.fromCharCode(65+j), j===3 ? 'py' : 'box', 'key');
            if (j) s += arrow(308+j*72-22, y+108, 304+j*72, y+108, 'ink', 'both');
          }
          s += L(`M546 ${y+83}C546 ${y+47} 331 ${y+47} 331 ${y+83}`, 'py');
        } else {
          const pts = [[446, y+53], [380,y+93], [512,y+93], [346,y+133], [414,y+133], [478,y+133], [546,y+133]];
          pts.slice(1).forEach(([x,z], j) => {
            const [a,b] = pts[Math.floor(j/2)], d = Math.hypot(x-a,z-b), dx = (x-a)*16/d, dy = (z-b)*16/d;
            s += arrow(a+dx,b+dy,x-dx,z-dy,'ink','');
          });
          pts.forEach(([x,z],j)=> { s += O(x,z,16,j===0?'ok':'box') + p(x,z+6,j+1,'sub m'); });
        }
      });
      s += R(0, 598, 635, 88, 'py') + p(317, 647, '자료구조 = 해시맵, 이중 연결 리스트, 최소 힙', 'key m') +
        R(650, 610, 333, 64, 'warn', 32) + p(816, 649, '정책 = LRU, 무엇을 지울지', 'key m') +
        O(1027,642,34,'ok') + p(1027,649,'TTL','key m') + p(1072,633,'시간 = TTL,','key') + p(1072,663,'얼마나 둘지','key');
      return s;
    });

  const n3 = visuals.N3;
  const refs = [['C','next'], ['tail','prev'], ['D','prev'], ['D','next'], ['head','next'], ['A','prev']];
  registerScene('N3', { ...n3, height: n3.height + 144, render(step) {
    let s = n3.render(step) + panel(0, n3.height, 1280, 140, '참조의 이동 전 → 이동 후');
    refs.forEach(([key, field], i) => {
      const before = STATE[0][key][field === 'prev' ? 0 : 1], now = STATE[step][key][field === 'prev' ? 0 : 1];
      const changed = before !== now, x = 12 + i * 210, y = n3.height + 46;
      s += R(x, y, 200, 84, changed ? 'ok' : 'box') + p(x+100,y+27,key+'.'+field,'code m') +
        p(x+100,y+63, changed ? before+' → '+(now ?? '없음') : before, 'key m'+(changed?' c-ok b':''));
    });
    return s;
  } });
  prototypeVisuals.add(visuals.N3);

  add('S01', ['SET', 'GET', '없는 키'], 410, '콘솔 명령과 저장된 키·값을 대응시킨다.',
    [0, 1, 2].map(i => at(i).cmd + ' → ' + at(i).reply), step => {
      const state = at(step);
      let s = panel(0, 0, 610, 390, '콘솔') + panel(660, 0, 620, 390, 'Store · 키와 값');
      for (let i = 0; i <= step; i++) {
        const y = 70 + i * 100;
        s += p(24, y + 27, 'mini-redis> ' + at(i).cmd, 'code') + p(24, y + 65, at(i).reply, 'result c-ok');
      }
      const item = state.entries[0];
      s += p(804, 100, '키', 'key m') + p(1119, 100, '값', 'key m') +
        box(690, 120, 228, 94, item.key, byteColor(item.key), 'code') + arrow(930, 167, 996, 167) +
        box(1008, 120, 222, 94, item.value, byteColor(item.key), 'code') +
        p(970, 267, state.used + 'B · 키 1개', 'result m');
      if (step === 2) s += box(690, 295, 540, 66, 'user:9 · 없음', 'pend');
      return s;
    }, storeSource);

  add('S02', ['입력', '분리', '검사', '저장', '출력'], 450, 'CLI, 파서, 명령 처리기, Store와 출력의 경로를 보여 준다.',
    ['CLI가 명령줄을 읽는다.', '파서가 세 토큰으로 나눈다.', '명령 처리기가 명령 이름과 인자 수를 검사한다.',
      '검사를 통과한 명령이 Store에 전달된다.', '명령 처리기가 결과를 응답 문자열로 만들어 출력한다.'], step => {
      const columns = [
        ['입력', 'CLI'], ['분리', '파서'], ['검사', '명령 처리기'], ['저장', 'Store'], ['출력', 'CLI'],
      ];
      let s = '';
      columns.forEach(([name, engine], i) => {
        const x = 12 + i * 256, type = step === i ? 'py' : step > i ? 'ok' : 'pend';
        s += panel(x, 0, 232, 240, name) + box(x + 10, 52, 212, 56, engine, type);
        if (i < 4) s += arrow(x + 232, 81, x + 254, 81, step > i ? 'ok' : 'ink');
      });
      s += p(128, 147, 'SET user:1', 'code m') + p(128, 181, '"Alice"', 'code m');
      ['SET', 'user:1', 'Alice'].forEach((token, i) => { s += box(280, 118 + i * 35, 208, 31, token, step >= 1 ? (i ? byteColor('user:1') : 'py') : 'pend', 'code'); });
      s += p(640, 150, '명령 이름', 'sub m') + p(640, 180, '인자 2개', 'sub m') +
        p(640, 214, step >= 2 ? '통과' : '대기', 'key m') +
        p(896, 150, step >= 3 ? 'user:1' : '대기', 'code m' + (step >= 3 ? ' c-warn' : '')) + p(896, 184, step >= 3 ? 'Alice' : '', 'code m') +
        p(1152, 172, step >= 4 ? at(0).reply : '대기', 'result m');
      s += L('M640 240V292H432V322', step >= 2 ? 'warn' : 'ink') +
        box(218, 330, 420, 82, '검사 실패 → (error)', 'warn') +
        p(672, 378, 'Store 호출 없이 오류를 출력한다.', 'key');
      return s;
    }, '교육용 경로 · 실제 구현 parser.py, commands.py, cli.py');

  // Byte cells are one unit wide. Values and counters are derived from the snapshots.
  const byteColor = key => ({ 'user:1': 'warn', 'user:2': 'py', 'user:3': 'ok' })[key];
  function charCells(x, y, text, kind, w = 47) {
    return [...text].map((char, i) => box(x + i * w, y, w - 3, 48, char, kind, 'code')).join('');
  }
  function byteBar(entries, y, max = 0, showLimit = true) {
    const w = 35, left = 42;
    let offset = 0, s = '';
    const span = (start, count, label) => {
      const x = left + start * w + 2, end = left + (start + count) * w - 4;
      return L(`M${x} ${y + 54}V${y + 64}H${end}V${y + 54}`, 'ink', '') +
        p((x + end) / 2, y + 86, label, 'sub m b');
    };
    for (const e of entries) {
      for (let i = 0; i < e.nbytes; i++) {
        const kind = max && offset + i >= max ? 'warn overflow-byte' : byteColor(e.key);
        s += R(left + (offset + i) * w, y, w - 2, 48, kind, 3);
      }
      s += span(offset, e.nbytes, e.key + ' · ' + e.nbytes + 'B');
      offset += e.nbytes;
    }
    for (let i = offset; i < max; i++) s += R(left + i * w, y, w - 2, 48, 'void', 3);
    if (max > offset) s += span(offset, max - offset, '여유 ' + (max - offset) + 'B');
    if (max && showLimit) {
      s += L(`M${left + max * w - 1} ${y - 18}V${y + 48}`, 'warn', '');
      s += p(left + max * w - 5, y - 24, '한도 ' + max + 'B', 'key e');
    }
    return s;
  }
  function lruRow(order, y, hot = '') {
    let s = p(42, y - 18, 'MRU · 최근', 'sub b') + p(1236, y - 18, 'LRU · 오래됨', 'sub e b');
    if (!order.length) return s + box(42, y, 1194, 70, '비어 있음', 'pend');
    order.forEach((key, i) => {
      const x = 42 + i * 390;
      s += box(x, y, 350, 70, key, byteColor(key), 'code');
      if (key === hot) s += R(x - 4, y - 4, 358, 78, 'highlight');
      if (i) s += arrow(x - 35, y + 35, x - 6, y + 35, 'ink', 'both');
    });
    return s;
  }
  const beforeLimit = at(7), afterEvict = at(8);
  const a = entry(beforeLimit, 'user:1'), b = entry(beforeLimit, 'user:2'), c = entry(afterEvict, 'user:3');

  add('S07', ['한도의 목적', 'user:1', 'user:2', '한도 30B', '실제 메모리'], 530, '키와 문자열의 문자마다 1바이트 칸을 보여 주고 누적 사용량을 30바이트 한도와 비교한다.',
    ['한도는 캐시와 다른 프로세스가 함께 쓸 메모리를 고려해 정한다.', a.key + ' + ' + a.value + ' = ' + a.nbytes + 'B', b.key + ' + ' + b.value + ' = ' + b.nbytes + 'B · 누적 ' + beforeLimit.used + 'B',
      '사용량 ' + beforeLimit.used + 'B · 여유 ' + (beforeLimit.max - beforeLimit.used) + 'B · 제거 ' + beforeLimit.evicted + '개', 'used_memory에는 Entry, 노드, 버킷, 힙이 들어가지 않는다. 두 값은 재는 방법도 다르다.'], step => {
      if (step === 0) {
        let s = panel(0, 0, 1280, 390, '한 컴퓨터의 메모리') + p(1250, 36, '개념도 · 막대의 비율은 예시이다', 'sub e');
        [300, 620].forEach((cache, i) => {
          const y = 98 + i * 162, x = 24, os = 340, total = 1232, remaining = total - os - cache;
          s += p(x, y - 16, i ? '한도를 높게' : '한도를 낮게', 'key') +
            box(x, y, os, 64, '운영체제 · 다른 프로세스', 'quiet') +
            box(x + os, y, cache, 64, '캐시', 'py') +
            box(x + os + cache, y, remaining, 64, '남는 공간', 'ok', 'sub') +
            L(`M${x+os+cache} ${y-8}V${y+70}`, 'warn', '') + p(x+os+cache-8,y-16,'한도','sub e') +
            p(x, y + 102, i ? '더 많이 두어 Hit가 늘 수 있음' : '자주 지워 Miss가 늘 수 있음', 'key') +
            p(1250, y + 102, i ? '다른 프로세스의 여유가 작음' : '다른 프로세스의 여유가 큼', 'key e');
        });
        return s + panel(0, 405, 1280, 115, '정할 때 보는 것') +
          p(24, 490, '가용 메모리 · 워크로드 · 다른 프로세스 · 오버헤드', 'key') + p(1250, 490, '고정 비율 없음', 'result e c-warn');
      }
      if (step === 4) {
        // 미션 docs/advanced-topics.md Side 3의 기존 측정 기록.
        const measured = [3.1, 53.1], scale = 18;
        let s = panel(0, 0, 1280, 520, '실제 메모리 · 서로 다른 측정 방법') +
          p(24, 78, '기존 측정 기록 · 키 10만 개 · 에이전트 측정 · TTL 없음', 'sub');
        ['키와 값의 바이트 합 (used_memory)', 'Python 객체 메모리 측정값'].forEach((label,i) => {
          const y = 152 + i*138;
          s += p(28,y-16,label,'key') + R(28,y,measured[i]*scale,52,i?'py':'ok',4) +
            p(40+measured[i]*scale,y+36,measured[i]+'MB','result');
        });
        s += L('M28 350H988','ink','');
        for (let i=0;i<=50;i+=10) s += L(`M${28+i*scale} 344V356`,'ink','') + p(28+i*scale,378,i+'MB','sub m');
        return s + p(28, 465, 'Entry · 노드 · 버킷 · 힙은 used_memory에서 빠짐', 'key');
      }
      step--;
      let s = panel(0, 0, 1280, 278, 'UTF-8 · 영문자, 숫자, 기호 1칸 = 1B');
      [a, b].forEach((e, i) => {
        const y = 78 + i * 100, kind = step >= i ? byteColor(e.key) : 'box';
        s += charCells(24, y, e.key, kind) + p(328, y + 30, '+', 'result m') + charCells(358, y, e.value, kind) +
          p(166, y + 75, e.key.length + 'B', 'key m') + p(358 + e.value.length * 47 / 2, y + 75, e.value.length + 'B', 'key m') +
          result(680, y + 34, '= ' + e.nbytes + 'B', step === i ? 'py' : '');
      });
      s += panel(0, 294, 1280, 226, step === 2 ? '메모리 한도' : '누적 사용량') +
        byteBar(step === 0 ? [a] : [a, b], 373, step === 2 ? beforeLimit.max : 0) +
        p(42, 502, step === 2 ? '20B 사용 · 10B 여유' : step === 0 ? '11B 사용' : '11B + 9B = 20B 사용', 'key');
      return s;
    }, ['교육용 개념도', storeSource, storeSource, storeSource, '미션 docs/advanced-topics.md의 기존 측정 기록 · 에이전트 측정'], '키와 값의 바이트 합을 센다. 노드, 힙, 빈 버킷이 쓰는 공간은 포함하지 않는다.');

  const calculated = beforeLimit.used + c.nbytes;
  const oversized = at(10).cmd.match(/"([^"]+)"/)[1];
  const tooLarge = c.key.length + oversized.length;
  add('S08', ['저장 전', '누적 ' + calculated + 'B', 'LRU 제거 뒤', '단일 ' + tooLarge + 'B', '두 경우 비교'], 620,
    '30바이트 한도를 넘는 누적 사용량과 단일 항목 크기를 비교한다.',
    ['저장 전 · ' + beforeLimit.used + 'B', '저장 중 합계 · 계산 ' + calculated + 'B',
      afterEvict.reply + ' · ' + afterEvict.used + 'B · evicted_keys:' + afterEvict.evicted,
      at(10).reply + ' · 기존 값 ' + c.value + ' 유지', '누적 초과는 오래된 키를 제거하여 저장할 수 있지만 단일 항목이 한도를 넘으면 거부한다.'], step => {
      const max = beforeLimit.max, left = 42, w = 35, limitX = left + max * w - 1;
      const oversizedBar = y => {
        let s = '';
        for (let i=0; i<tooLarge; i++) {
          const x = left+i*w;
          s += R(x,y,w-2,48,i>=max?'warn overflow-byte':i<c.key.length?'ok':'quiet',3);
        }
        s += p(left+c.key.length*w/2,y+76,'키 '+c.key.length+'B','key m') +
          p(left+(c.key.length+oversized.length/2)*w,y+76,'값 '+oversized.length+'B','key m') +
          p(limitX+12,y-12,(tooLarge-max)+'B 초과','sub c-warn');
        return s;
      };
      if (step === 3) {
        return panel(0,0,1280,284,'단일 항목 크기 검사 · '+c.key) +
          result(42,92,tooLarge+'B > '+max+'B','warn') + oversizedBar(142) +
          L(`M${limitX} 124V190`,'warn','') + p(limitX-6,117,'한도 '+max+'B','key e') +
          p(42,266,'저장 거부 · OOM','result c-warn') +
          panel(0,300,1280,292,'기존 저장소는 그대로 '+at(10).used+'B') +
          byteBar(at(10).lru.map(key=>entry(at(10),key)),400,max) + p(42,560,'기존 값 '+c.value+' 유지','key');
      }
      if (step === 4) {
        let s = panel(0,0,1280,610,'같은 한도 · 서로 다른 결과') +
          p(42,88,'누적 '+calculated+'B = '+[c,b,a].map(e=>e.nbytes+'B').join(' + '),'result') +
          byteBar([c,b,a],150,max,false) + p(42,280,a.key+' '+a.nbytes+'B를 빼면 '+afterEvict.used+'B','key') +
          p(1220,280,'저장 · OK','result e c-ok') +
          p(42,350,'단일 '+tooLarge+'B','result') + oversizedBar(400) +
          p(42,545,'모두 지워도 '+tooLarge+'B','key') + p(1220,545,'거부 (OOM)','result e c-warn') +
          L(`M${limitX} 114V${448}`,'warn','') + p(limitX-6,108,'한도 '+max+'B','key e');
        return s;
      }
      const state = step < 2 ? beforeLimit : afterEvict;
      const entries = step === 1 ? [c, b, a] : state.lru.map(key => entry(state, key));
      return panel(0, 0, 1280, 264, step === 1 ? '저장 중 합계 · 계산' : '사용량 · 관찰') +
        result(42, 98, (step === 1 ? calculated : state.used) + 'B', step === 1 ? 'warn' : 'ok') +
        byteBar(entries, 150, max) +
        panel(0, 280, 1280, 185, '이중 연결 리스트') +
        lruRow(entries.map(e => e.key), 377, step === 1 ? a.key : '') +
        p(42, 520, step === 1 ? '맨 뒤 '+a.key+' · 제거 후보 '+a.nbytes+'B' : '제거 횟수 ' + state.evicted + '개', 'key');
    }, storeSource + ' · 33B는 삽입 중 합계 계산값이다.');

  const missingTTL = window.DRAFT_EXTRA.ttlMissing;
  const ttlNumber = state => state.reply.split(' ')[1].replace('-', '−');
  add('S09', ['설정 전', 'EXPIRE', 'TTL 세 가지'], 494, '세 키의 존재와 유효 기간을 비교하여 TTL의 세 가지 결과를 표시한다.',
    ['시각 0 · 두 키 모두 만료 미설정', at(11).cmd + ' → ' + at(11).reply,
      [at(12), at(13), missingTTL].map(s=>s.cmd+' → '+s.reply).join(' / ')], step => {
      const state = step ? at(11) : at(10), time = entry(at(11), 'user:3').expire_at;
      let s = p(145,30,'키 · 값','key m') + p(618,30,'가상 시각','key m') + p(1110,30,'TTL 결과','key m');
      ['user:3','user:2','user:1'].forEach((key,i) => {
        const y = 50+i*125, e=entry(state,key);
        s += R(0,y,1280,115,'area') + R(20,y+12,246,92,e?byteColor(key):'void') +
          p(143,y+45,key,'code m') + p(143,y+80,e?e.value:'키 없음','key m');
        if (e) {
          if (e.expire_at !== null) {
            const start=330, span=62, end=start+time*span;
            for(let j=0;j<=time;j++) s += p(start+j*span,y+30,j+'초','sub m');
            s += R(start,y+46,end-start,42,byteColor(key),4) + L(`M${end} ${y+40}V${y+96}`,'warn','') +
              p(end-8,y+80,'만료 시각 '+time,'sub e b');
          } else s += L(`M330 ${y+60}H880`,'ink','end','dash') + p(605,y+48,'만료 시각 없음','key m');
        }
        if(step===2) s += p(1110,y+54,ttlNumber([at(12),at(13),missingTTL][i]),'result m c-ok') +
          p(1110,y+87,['남은 시간','키 있음 · 만료 없음','키 없음'][i],'sub m');
      });
      return s+p(24,466,'사용량 '+state.used+'B · 사용 순서 '+state.lru.join(' → '),'key');
    },storeSource);

  const heapColor = item => byteColor(item[1]);
  const oldHeap = at(13).heap, newHeap = at(14).heap, insertedHeap = [oldHeap[0], newHeap[0]];
  add('S10', ['하나', '끝에 추가', '부모와 비교', '교환'], 690, '같은 힙 항목을 위의 트리와 아래의 한 줄 8칸 배열에 함께 표시한다.',
    ['루트에 ' + pair(oldHeap[0]) + ' 하나가 있다.', '새 항목 ' + pair(newHeap[0]) + '을 1번에 넣는 중이다.',
      '부모 번호 (1 − 1) // 2 = 0. 3이 8보다 작다.', '0번과 1번을 교환한다. 루트는 ' + pair(newHeap[0]) + '이다.'], step => {
      const heap = step === 0 ? oldHeap : step === 3 ? newHeap : insertedHeap;
      let s = panel(0, 0, 1280, 310, '트리 · 부모와 자식') + panel(0, 326, 1280, 280, '실제 저장 · 배열');
      if (heap.length > 1) s += arrow(640, 145, 410, 208, step === 2 ? 'py' : 'ink', step === 2 ? 'both' : '');
      s += box(495, 69, 290, 74, pair(heap[0]), heapColor(heap[0]), 'code') + p(640, 59, '0번 · 루트', 'ev m') +
        box(265, 211, 290, 67, pair(heap[1]), heap[1] ? heapColor(heap[1]) : 'void', heap[1] ? 'code' : 'sub') +
        p(410, 299, '1번 · 왼쪽 자식', 'ev m') + box(725, 211, 290, 67, '빈 칸', 'void', 'sub') + p(870, 299, '2번 · 오른쪽 자식', 'ev m');
      if (step === 2) s += p(350, 166, '부모와 자식 비교', 'key c-py e');
      const slotX = i => 24 + i * 154;
      const mid = i => slotX(i) + 75;
      for (let i = 0; i < 8; i++) {
        const x = slotX(i), item = heap[i];
        s += p(mid(i), 425, i + '번', 'ev m') + R(x, 438, 150, 84, item ? heapColor(item) : 'void', 4);
        s += item ? p(mid(i), 470, item[0] + '초', 'result m') + p(mid(i), 501, item[1], 'code m')
          : p(mid(i), 486, '빈 칸', 'sub m');
      }
      if (step === 2) {
        s += L(`M${mid(0)} 532V554H${mid(1)}V532`, 'py', '') +
          p((mid(0) + mid(1)) / 2, 583, '부모와 자식 비교', 'sub m b c-py');
      }
      if (step === 3) {
        s += L(`M${mid(0)} 408V387H${mid(1)}V408`, 'ok') +
          p(340, 395, '8초 · 0번에서 1번으로', 'sub c-ok') +
          L(`M${mid(1)} 529V554H${mid(0)}V529`, 'py') +
          p(340, 561, '3초 · 1번에서 0번으로', 'sub c-py');
      }
      s += result(24, 641, step === 2 ? '(1 − 1) // 2 = 0' : step === 3 ? '루트 = 0번 칸' : '실제 배열의 용량 · 8칸', step === 2 ? 'warn' : 'ok');
      s += p(24, 676, step === 1 || step === 2 ? '삽입 중 · 교환 전 설명을 위한 상태' : '트리와 배열은 같은 항목을 나타낸다.', 'key');
      return s;
    }, storeSource + ' · 추가와 비교 단계는 교환 전 개념 모형이다.');

  add('S11', ['0초 다시 설정', '3초 도달', 'TTL 처리', '5초 도달', 'GET 처리'], 570,
    '힙 루트와 Entry의 현재 만료 시각을 비교한다. 시간만 흐르면 자료구조는 그대로이다.',
    ['0초 · EXPIRE user:2 5 · 이전 3초 알림이 남는다.',
      '시각 3초 · 명령 전이므로 힙과 Entry 모두 그대로이다.',
      at(16).reply + ' · 3 ≠ 5 · 알림만 제거한다.',
      '시각 5초 · 명령 전이므로 힙과 Entry 모두 그대로이다.',
      at(17).reply + ' · 5 = 5 · 알림과 키를 삭제한다.'], step => {
      const state = step < 2 ? at(15) : step < 4 ? at(16) : at(17);
      const compare = step === 2 || step === 4;
      const prior = step === 2 ? at(15) : step === 4 ? at(16) : state;
      const now = [0, 3, 3, 5, 5][step];
      const root = prior.heap[0], expiry = entry(prior, 'user:2').expire_at;
      let s = result(24, 38, '가상 시각 ' + now + '초') + p(1250, 38, compare ? '명령 처리' : step ? '시간만 경과 · 구조 변화 없음' : at(15).cmd, 'key e') +
        panel(0, 58, 500, 204, '힙 루트 · 알림') + box(30, 122, 440, 96, pair(root), heapColor(root), 'code') +
        panel(780, 58, 500, 204, 'Entry · user:2') + box(810, 122, 440, 96, 'expire_at = ' + expiry, byteColor('user:2'), 'code') +
        (compare ? p(640, 152, root[0] === expiry ? '=' : '≠', 'result m') +
          p(640, 186, step === 2 ? '알림만 제거' : '키까지 삭제', 'sub m') : p(640, 170, '명령 대기', 'key m'));
      s += panel(0, 278, 1280, 282, compare ? '명령 처리 뒤' : '현재 구조') +
        p(26, 384, '힙 배열', 'key');
      state.heap.forEach((item, i) => { s += box(180 + i * 350, 352, 326, 52, pair(item), heapColor(item), 'code'); });
      s += p(26, 446, 'Entry', 'key') +
        p(180, 446, entry(state, 'user:2') ? 'user:2 · 만료 ' + entry(state, 'user:2').expire_at : 'user:2 · 삭제됨', 'key') +
        p(26, 516, '사용량 ' + state.used + 'B · evicted_keys ' + state.evicted, 'result') +
        p(1250, 516, compare ? state.reply : '변화 없음', 'result e');
      return s;
    }, storeSource);

  add('S12', ['삭제 전', '5초 DEL', '8초 도달', '다음 명령', '세 가지 삭제'], 660, '가상 시계와 네 자료구조의 변화를 비교하고 세 가지 삭제 원인을 보여 준다.',
    ['KEYS → ' + at(21).reply + ' · ' + at(21).used + 'B', at(22).cmd + ' → ' + at(22).reply + ' · 힙에는 알림만 남는다.',
      '8초 · Store 명령 없음 · 변화 없음', '8초 · ' + at(26).cmd + ' → ' + at(26).reply + ' · 남은 알림이 사라진다.',
      '세 경우 모두 해시맵, 리스트, 사용량에서 함께 빠진다.'], step => {
      if(step===4) {
        let s='';
        ['직접 삭제 · DEL','만료 삭제','LRU 제거'].forEach((name,i)=>{
          const x=12+i*422;
          s+= panel(x,0,412,650,name) + p(x+206,83,['사용자의 명령','만료 시각 도달 뒤의 Store 명령','한도 초과'][i],'key m') +
            p(x+25,135,'해시맵','key') + R(x+152,104,60,56,'box') + box(x+216,104,92,56,'키 제거','void','sub') + R(x+312,104,68,56,'box') +
            p(x+25,212,'리스트','key') + box(x+25,225,92,50,'head','quiet','sub') +
            box(x+164,225,84,50,'제거','void','sub') + box(x+295,225,92,50,'tail','quiet','sub') +
            L(`M${x+72} 280C${x+72} 306 ${x+341} 306 ${x+341} 280`,'ok','both') +
            p(x+25,322,'사용량','key');
          for(let j=0;j<8;j++) s+=R(x+25+j*38,338,34,35,j<4?'ok':'void',3);
          s+= p(x+25,405,'키의 힙 알림','key') + (i===1?box(x+25,422,362,67,'삭제를 일으킨 알림은 꺼냄','void','sub'):box(x+25,422,362,67,'있었다면 남음','warn','key')) +
            p(x+206,544,'evicted_keys','code m') + (i===2? box(x+90,565,232,65,'+1','ok','result'):p(x+206,607,'그대로','result m'));
        });
        return s;
      }
      const state = at([21,22,25,26][step]), now = step===2 ? at(26).t : state.t;
      const xTime = i=>90+i*120, yTime=82;
      let s = panel(0,0,1280,152,'가상 시각 '+now+'초') + p(1250,36,step===2?'Store 명령 없음 · 변화 없음':state.cmd+' → '+state.reply,'key e') +
        arrow(xTime(0),yTime,xTime(9)+50,yTime);
      for(let i=0;i<=9;i++) s+= L(`M${xTime(i)} 75V89`,'ink','') + p(xTime(i),113,i+'초','sub m');
      s+= O(xTime(now),yTime,12,'solid-py') + p(xTime(at(22).t),140,'5초 DEL','sub m b') + p(xTime(at(26).t),140,'8초 만료 시각','sub m b');
      s += panel(0,164,1280,160,'해시맵 · 버킷') + (step===1?p(1250,200,'키 제거','key e c-ok'):'') +
        panel(0,336,782,146,'이중 연결 리스트 · MRU → LRU') + panel(798,336,482,146,'바이트 사용량');
      state.buckets.forEach((bucket,i)=>{
        const x=24+i*154;
        s+=p(x,240,i+'번','ev')+box(x,250,146,58,bucket.join(', ')||'빈 칸',bucket.length?byteColor(bucket[0]):'void',bucket.length?'code':'sub');
      });
      const order=['head',...state.lru,'tail'];
      order.forEach((key,i)=>{
        const x=26+i*247;
        s+=box(x,392,184,64,key,byteColor(key)||'quiet','code');
        if(i) s+=arrow(x-58,424,x-5,424,'ink','both');
      });
      s+=result(824,416,state.used+'B / '+state.max+'B',step===1?'ok':'')+
        p(824,455,'evicted_keys: '+state.evicted,'code')+
        panel(0,494,1280,156,'최소 힙 · 알림 배열')+
        box(24,553,370,74,pair(state.heap[0]),state.heap.length?byteColor(state.heap[0][1]):'void',state.heap.length?'code':'sub')+
        p(426,592,step===1||step===2?'알림이 남아 있음':step===3?'알림 제거 · 힙이 비어 있음':'user:3 만료 예정','key'+(step===1||step===3?' c-ok':''));
      if(step===1) s+=R(3,167,1274,154,'highlight')+R(3,339,776,140,'highlight')+R(801,339,476,140,'highlight');
      return s;
    }, storeSource);

  add('S13', ['기록'], 418, '에이전트의 검증, 시연 실행 확인, 학습자의 직접 실습과 자기 설명을 별도로 표시한다.',
    ['시연을 본 뒤 명령을 직접 입력하고 예상·관찰·이유를 기록한다.'], () => {
      let s = panel(0, 0, 1280, 124, '에이전트 검증 기록') + result(24, 88, '121 / 121 통과 · 22B', 'ok') +
        p(1254, 88, 'Windows 11 · Python 3.14.6', 'key e') +
        panel(0, 140, 1280, 124, '학습자 시연 실행') + result(24, 228, '확인됨', 'ok') +
        p(1254, 228, 'python scripts/demo.py', 'code e') +
        panel(0, 280, 1280, 124, '직접 실습 · 자기 설명') + result(24, 368, '미확인', 'warn') +
        p(1254, 368, 'python -m mini_redis', 'code e');
      return s;
    }, '화면 원고 S13 · 기존 에이전트 검증 기록 및 학습 검토 지시서', 'Python 3.8에서는 문법만 확인했다. Mac에서 python 명령이 없으면 python3를 쓴다.');

  add('SQ3', ['단일 연결', '이중 연결', 'B 분리'], 420, 'B의 참조만 알 때 단일 리스트에서 A를 찾는 경로와 이중 리스트의 prev 참조를 비교한다.',
    ['B에는 next만 있으므로 앞에서부터 A를 찾아야 한다.', 'B.prev로 A, B.next로 C를 찾는다.', 'A.next와 C.prev를 서로 잇고 B의 두 참조를 비운다.'], step => {
      let s = panel(0, 0, 1280, 408, step === 0 ? '단일 연결 · B에 next만 있다' : '이중 연결 · B에 prev와 next가 있다');
      const labels = step === 0 ? [['A', 'next B'], ['B', 'next C'], ['C', 'next 없음']]
        : step === 1 ? [['A', 'prev head', 'next B'], ['B', 'prev A', 'next C'], ['C', 'prev B', 'next tail']]
          : [['A', 'prev head', 'next C'], ['B', 'prev 없음', 'next 없음'], ['C', 'prev A', 'next tail']];
      labels.forEach(([label, ...refs], i) => {
        const x = 70 + i * 430, y = step === 2 && i === 1 ? 228 : 96;
        s += R(x, y, 280, 126, label === 'B' ? 'py' : 'box') + p(x + 140, y + 40, label, 'result m');
        refs.forEach((ref, j) => { s += p(x + 140, y + 76 + j * 29, ref, 'code m'); });
      });
      if (step < 2) {
        [350, 780].forEach(x => { s += arrow(x + 6, 159, x + 144, 159, step ? 'py' : 'ink', step ? 'both' : 'end'); });
      } else s += L('M350 154H930', 'ok', 'both');
      if (step === 0) {
        s += p(74, 280, 'B의 앞 노드를 찾기 위해 head부터 순회한다.', 'key') +
          box(74, 306, 150, 56, 'head', 'quiet', 'code') + arrow(230, 334, 286, 334, 'warn') +
          box(292, 306, 230, 56, 'A · 이전 노드', 'warn') + arrow(528, 334, 584, 334, 'warn') +
          box(590, 306, 150, 56, 'B', 'py') + p(780, 342, 'A.next가 B임을 확인한다.', 'key');
      }
      else if (step === 1) s += p(74, 290, 'B.prev → A · B.next → C', 'result c-ok') + p(74, 337, 'B의 참조만으로 이웃에 도달한다.', 'key');
      else s += p(74, 387, 'A.next = C · C.prev = A', 'key');
      return s;
    });
})();
