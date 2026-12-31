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
  const storeSource = '미션 e7492be · 가상 시계 및 실제 명령 응답';
  const modelSource = '교육용 개념도';
  function add(id, steps, height, alt, status, render, source = modelSource, caution = '') {
    registerScene(id, { steps, height, alt, status, render, source, caution });
  }

  const oldI1 = visuals.I1;
  add('I1', ['캐시의 흐름'], 680,
    '사용자의 요청과 응답은 애플리케이션을 거친다. 앱이 Redis와 원본 DB를 조회하고 복사본을 저장한다.',
    ['첫 요청은 원본 DB를 한 번 조회하고, 다음 요청은 Redis의 복사본으로 답한다.'], () => {
      let s = p(20, 26, '사용자', 'key') +
        R(35, 42, 150, 52, 'quiet', 26) + p(110, 75, 'A 요청', 'key m') +
        R(605, 42, 160, 52, 'quiet', 26) + p(685, 75, '"노트" 받음', 'key m') +
        R(922, 42, 164, 52, 'quiet', 26) + p(1004, 75, '곧 다시 A 요청', 'sub m b') +
        R(1115, 42, 155, 52, 'quiet', 26) + p(1192, 75, '"노트" 받음', 'key m') +
        p(843, 20, '시간적 지역성', 'key m') +
        p(843, 52, '최근에 찾은 것을', 'sub m') +
        p(843, 74, '곧 다시 찾을', 'sub m') + p(843, 96, '가능성이 높다', 'sub m');
      // All four user arrows terminate at the single application area.
      s += R(0, 137, 1280, 172, 'py r3-trunk', 14) +
        p(640, 172, '애플리케이션 · 요청을 받고 전체 과정을 처리', 'result m') +
        arrow(110, 95, 110, 133, 'py') + p(126, 120, '요청', 'sub') +
        arrow(685, 133, 685, 95, 'py') + p(701, 120, '응답', 'sub') +
        arrow(1004, 95, 1004, 133, 'py') + p(1020, 120, '요청', 'sub') +
        arrow(1192, 133, 1192, 95, 'py') + p(1208, 120, '응답', 'sub') +
        R(18, 189, 782, 102, 'box') + R(826, 189, 436, 102, 'box') +
        p(409, 218, '처음 요청 · Miss', 'key m') + p(1044, 218, '다시 요청 · Hit', 'key m') +
        p(104, 262, '요청 받음', 'sub m b') + arrow(157, 255, 176, 255, 'py') +
        p(275, 262, '① Redis에 물어봄', 'sub m b') + arrow(370, 255, 393, 255, 'py') +
        p(474, 250, '없음 확인', 'sub m b') + p(474, 276, '② 원본 조회', 'sub m b') +
        arrow(553, 255, 578, 255, 'py') + p(684, 250, '값 받음', 'sub m b') +
        p(684, 276, '③ 저장하고 응답', 'sub m b') +
        p(893, 262, '요청 받음', 'sub m b') + arrow(945, 255, 961, 255, 'py') +
        p(1044, 250, '① Redis에 물어봄', 'sub m b') + p(1044, 276, '값 받음', 'sub m b') +
        arrow(1134, 255, 1148, 255, 'py') + p(1200, 262, '응답', 'sub m b');
      s += R(355, 398, 255, 136, 'warn') + p(482, 428, '원본 DB', 'key m') +
        box(372, 443, 221, 48, 'A "노트" 원본', 'warn') + p(482, 519, '조회 1회', 'key m') +
        R(1020, 409, 148, 104, 'void') + p(1094, 450, '원본 DB', 'key m') + p(1094, 483, '조회 0회', 'key m') +
        R(0, 555, 1280, 116, 'ok') + p(475, 585, 'Redis · 캐시 (메모리)', 'key m') +
        R(60, 600, 610, 54, 'void') + p(365, 634, '비어 있음', 'key m') +
        R(670, 600, 584, 54, 'ok') + p(942, 634, 'A "노트" · 복사본이 남아 있음', 'key m');
      s += arrow(96, 309, 96, 595, 'ok') + p(110, 357, '① GET A', 'code') +
        arrow(286, 595, 286, 309, 'ok') + p(272, 389, '값 없음 (nil)', 'sub e') +
        arrow(398, 309, 398, 394, 'warn') + p(409, 353, '② 원본 조회', 'code') +
        arrow(566, 394, 566, 309, 'warn') + p(579, 385, '"노트"', 'code') +
        arrow(670, 309, 670, 595, 'ok') + p(682, 351, '③ SET A', 'code') + p(682, 379, '"노트"', 'code') +
        arrow(1004, 309, 1004, 595, 'ok') + p(990, 399, '① GET A', 'code e') +
        arrow(1184, 595, 1184, 309, 'ok') + p(1170, 351, '저장된 값', 'key e') +
        p(1170, 379, '"노트"', 'code e');
      return s;
    }, '교육용 예시 · 상품과 값은 설명을 위해 정했다. 속도를 잰 값이 아니다.', oldI1.caution);
  Object.assign(visuals.I1, {
    detail: oldI1.detail + '<h3>캐시 비교 그림</h3>' +
      '<svg class="r3-prior-figure" viewBox="312 424 1300 816" role="img" aria-label="A, A, B, A 네 요청의 캐시 조회와 원본 DB 조회 횟수 비교. 캐시가 없으면 4회, 있으면 2회">' +
      '<image href="../visual-design/v2/images/i1-step4-1920-dark.png" width="1920" height="1512"/></svg>',
    evidence: oldI1.evidence,
  });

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

  const n2 = visuals.N2;
  registerScene('N2', { ...n2, height: n2.height + 164, render(step) {
    const y = n2.height;
    return n2.render(step) + R(0, y, 1280, 160, 'area', 14) +
      R(12, y + 10, 618, 91, 'box') + p(30, y + 43, '배열', 'key') +
      p(30, y + 79, '인덱스 2 → 2번 칸에 바로 접근', 'key') +
      R(650, y + 10, 618, 91, 'box') + p(668, y + 43, '연결 리스트', 'key') +
      p(668, y + 79, 'prev · next → 다른 노드를 참조', 'key') +
      p(640, y + 136, 'Python의 참조는 포인터와 비슷한 역할 · 주소를 직접 계산하지 않음', 'key m');
  } });
  prototypeVisuals.add(visuals.N2);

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

  const r3 = window.DRAFT_R3;
  const r4 = window.DRAFT_R4;
  add('S01', ['저장과 조회'], 420, 'SET과 GET이 같은 키와 값에 연결되고, 없는 키에는 nil을 반환한다.',
    ['SET으로 저장한 값을 GET으로 찾고, 없는 키에는 (nil)이 나온다.'], () => {
      const item = at(0).entries[0];
      let s = p(168, 35, '입력', 'key m') + p(645, 35, 'Store', 'key m') + p(1118, 35, '응답', 'key m') +
        R(360, 56, 570, 354, 'area', 14) +
        R(386, 86, 518, 182, 'box') + p(645, 115, '저장 항목', 'sub m b') +
        box(410, 151, 195, 70, item.key, byteColor(item.key), 'code') +
        arrow(615, 186, 675, 186) + box(685, 151, 195, 70, item.value, byteColor(item.key), 'code') +
        box(410, 319, 470, 62, at(2).cmd.split(' ')[1] + ' · 없음', 'void', 'key');
      [0, 1, 2].forEach(i => {
        const y = [130, 230, 350][i];
        s += box(10, y - 30, 320, 60, at(i).cmd, 'box', 'code') +
          box(965, y - 30, 305, 60, at(i).reply, i === 2 ? 'quiet' : 'ok', 'code');
      });
      s += L('M330 130H390V169H405', 'py') + L('M330 230H390V205H405', 'py') +
        arrow(904, 130, 960, 130, 'ok') + L('M880 205H934V230H960', 'ok') +
        arrow(330, 350, 405, 350) + arrow(885, 350, 960, 350) +
        p(645, 139, 'SET · 저장', 'sub m c-py') + p(645, 250, 'GET · 같은 키로 찾음', 'sub m c-py');
      return s;
    }, storeSource);

  add('S02', ['입력 처리'], 640, '하나의 Python 프로세스에서 명령 검사를 통과하면 Store를 호출하고, 실패하면 오류를 출력한다.',
    ['명령과 인자가 맞으면 Store에 저장하고, 검사에서 걸리면 오류 응답을 출력한다.'], () => {
      const item = at(0).entries[0], tokens = ['SET', item.key, item.value];
      const stations = [['CLI', 'cli.py', 14, 250], ['파서', 'parser.py', 280, 220],
        ['명령 검사', 'commands.py', 516, 210], ['Store', 'store.py', 785, 220],
        ['응답', 'resp.py', 1021, 245]];
      let s = p(139, 28, '터미널 입력', 'sub m b') + p(1143, 28, '터미널 출력', 'sub m b') +
        arrow(139, 37, 139, 63, 'py') + arrow(1143, 63, 1143, 37, 'py') +
        R(2, 68, 1276, 568, 'py', 14) + p(24, 104, 'Mini Redis · Python 프로세스 하나', 'result') +
        p(605, 104, 'python -m mini_redis · 함수를 차례로 부른다', 'key') +
        L('M520 176V158H1256V176', 'ink', '') + p(888, 147, '명령 처리기', 'key m');
      stations.forEach(([name, module, x, w]) => {
        s += R(x, 182, w, 225, 'area') + box(x + 8, 190, w - 16, 52, name, 'ok') +
          p(x + w / 2, 267, module, 'sub m b');
      });
      stations.slice(0, -1).forEach(([, , x, w], i) => {
        s += arrow(x + w - 4, 216, stations[i + 1][2] + 3, 216, 'ok');
      });
      s += p(139, 306, '한 줄 읽기', 'sub m') + p(139, 345, at(0).cmd, 'code m');
      tokens.forEach((token, i) => {
        s += box(288, 275 + i * 40, 204, 36, token, i ? byteColor(item.key) : 'py', 'code');
      });
      s += p(621, 308, '아는 명령인가 ✓', 'sub m b') + p(621, 345, '인자 수가 맞는가 ✓', 'sub m b') +
        p(756, 203, '통과', 'sub m c-ok') +
        p(895, 304, '저장', 'sub m') + box(794, 318, 99, 49, item.key, byteColor(item.key), 'code') +
        arrow(896, 342, 910, 342, 'ok') + box(913, 318, 83, 49, item.value, byteColor(item.key), 'code') +
        p(1143, 302, '응답 문자열', 'sub m') + p(1143, 339, at(0).reply, 'result m c-ok') +
        p(1143, 378, 'CLI · 출력', 'sub m b') +
        L('M621 408V445H1143V478', 'warn') +
        p(595, 438, '실패', 'sub e c-warn') + p(894, 433, 'Store 호출 없음', 'key m c-warn') +
        R(14, 480, 1252, 142, 'warn') + p(30, 511, '검사 실패 예', 'key') + p(1248, 511, 'CLI · 오류 출력', 'sub e b');
      r3.errors.forEach(({cmd, reply}, i) => {
        const y = 550 + i * 48;
        s += p(30, y, cmd, 'code') + arrow(240, y - 7, 291, y - 7, 'warn') + p(310, y, reply, 'code');
      });
      return s;
    }, '교육용 경로 · 실제 구현 parser.py, commands.py, cli.py · 오류는 ' + storeSource);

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

  const oldS6 = visuals.S06;
  // Compare unordered neighbor pairs, since each link represents both references.
  const neighborPairs = fields => Object.entries(fields)
    .filter(([, [, next]]) => next !== null).map(([node, [, next]]) => [node, next]);
  const pairId = ([left, right]) => [left, right].sort().join(':');
  function lookupLink(positions, left, right, color = 'ink', cut = false) {
    // Head-to-B/C skips past A. Route below the intervening cards.
    if (left === 'head' && (right === 'B' || right === 'C')) {
      const [hx, hy] = positions.head, [x, y] = positions[right];
      const start = [hx + size('head')[0] + 5, hy + 24];
      const end = right === 'B' ? [x + CW / 2, y + CH + 5] : [x - 5, y + CH - 18];
      const d = `M${start}C${start[0] + 120} ${hy + 30} ${end[0] - 100} ${hy + 72} ${end}`;
      return L(d, color, 'both');
    }
    return link(positions, left, right, color, cut);
  }
  function lookupList(key, step) {
    const moves = r4.moves[key], fields = moves[step], initial = moves[0];
    const changed = Object.keys(fields).flatMap(node =>
      ['prev', 'next'].filter((_, i) => initial[node][i] !== fields[node][i]).map(field => node + '.' + field));
    // Match N3's coordinates and visual language, shifting only the vertical position.
    const dy = 72, pos = Object.fromEntries(Object.entries(P3).map(([node, [x, y]]) => [node, [x, y + dy]]));
    const firstPairs = neighborPairs(initial), currentPairs = neighborPairs(fields);
    const initialIds = new Set(firstPairs.map(pairId)), currentIds = new Set(currentPairs.map(pairId));
    const previousIds = new Set(neighborPairs(moves[Math.max(0, step - 1)]).map(pairId));
    let s = R(0, 278 + dy, 1280, 446, 'area', 14) +
      p(22, 316 + dy, '이중 연결 리스트', 'key') +
      p(198, 316 + dy, '노드의 자리는 그대로, 참조만 바뀐다', 'sub mut') +
      p(810, 316 + dy, '노드를 알 때 이동 O(1)', 'sub b') +
      p(1258, 316 + dy, '가상의 메모리 공간', 'sub e mut');
    firstPairs.filter(pair => !currentIds.has(pairId(pair))).forEach(([left, right]) => {
      s += lookupLink(pos, left, right, 'ink', true);
    });
    currentPairs.forEach(pair => {
      const id = pairId(pair);
      s += lookupLink(pos, ...pair, initialIds.has(id) && previousIds.has(id) ? 'ink' : 'ok');
    });
    // Approach D through the gap between A and B, and C at its next field.
    const nodeX = pos[key][0] + CW * (key === 'C' ? 5 / 6 : 1 / 2);
    const referencePath = `M790 314V416H${nodeX}V${pos[key][1]}`;
    s += L(referencePath, 'py', 'end', 'r3-reference') +
      p(775, 316 + dy, '참조로 바로 도착', 'key e c-py');
    for (const n of ['head', 'A', 'B', 'C', 'D', 'tail']) {
      s += card(pos, n, fields[n], { cls: n === key ? 'py' : 'box', changed });
    }
    let order = '';
    for (let node = fields.head[1]; node !== 'tail'; node = fields[node][1]) order += node;
    s += p(90, 616 + dy, '전후로 바뀐 참조', 'sub m') +
      p(90, 654 + dy, changed.length + '개', 'result m c-ok') +
      (step && key !== 'A' ? p(90, 686 + dy, '길어져도 같다', 'sub m mut') : '') +
      p(2, 790 + dy, '논리적인 순서', 'key') +
      strip(order, 170, 758 + dy, 130, n => n === key ? 'py' : 'box');
    if (key === 'A') s += p(710, 790 + dy, '이미 맨 앞 · 끊거나 잇는 참조 없음', 'sub b');
    else if (step === 1) s += p(580, 790 + dy, key + '는 잠시 순서에서 빠져 있다', 'sub mut');
    return s;
  }
  registerScene('S06', {
    steps: ['처음', '연결 해제', '재연결'], keys: [...'DCBA'], height: 880,
    alt: '해시값으로 버킷 하나를 찾아 Entry에서 값 반환과 노드 직접 참조로 갈라진다. 고른 노드의 연결을 해제하고 맨 앞으로 연결한다.',
    question: oldS6.question,
    detail: oldS6.detail + '<p>' + escapeHtml(oldS6.caution) + '</p>',
    evidence: oldS6.evidence,
    caution: '두 O(1)은 조건이 다르다. 조회는 키 길이가 일정한 범위이고 키가 고르게 흩어졌을 때 평균 O(1)이고, 이동은 노드의 참조를 이미 알 때 O(1)이다.',
    source: '미션 e7492be 실행 결과(해시값, 칸 번호, 참조) · 노드의 자리는 가상의 위치이다.',
    keyStatus(key, step) {
      const { reply, after } = r3.lookups[key];
      if (key === 'A') return 'A는 이미 맨 앞 · 끊거나 잇는 참조 없음. ' + reply + '를 돌려준다.';
      return [
        'Entry의 참조로 ' + key + '에 바로 도착했다. 아직 사용 순서는 바뀌지 않았다.',
        key + '의 양옆을 서로 잇고 ' + key + '의 prev와 next를 비웠다.',
        key + '를 맨 앞으로 옮겨 순서는 ' + after.join(', ') + '가 되었다. ' + reply + '를 돌려준다.',
      ][step];
    },
    render(step, key = 'D') {
      const { hash, index, buckets, compared, value, reply } = r3.lookups[key];
      const bucketX = 18 + index * 156 + 73;
      let s = panel(0, 0, 1280, 334, '조회 · 평균 O(1) · 해시 계산은 키 길이에 비례') +
        p(1250, 36, '선택한 칸 외에는 보지 않음', 'sub e') +
        R(18, 48, 330, 68, 'box') + p(30, 77, '① 해시 계산', 'key') +
        p(30, 105, key + ' → …' + hash.slice(-8), 'code') +
        arrow(352, 82, 380, 82, 'py') +
        R(385, 48, 330, 68, 'box') + p(397, 77, '② 칸 번호', 'key') +
        p(397, 105, '해시값 % ' + buckets.length + ' = ' + index, 'code') +
        L('M550 116V133H' + bucketX + 'V150', 'py');
      buckets.forEach((bucket, i) => {
        const x = 18 + i * 156;
        s += R(x, 154, 146, 50, i === index ? 'py' : bucket.length ? 'quiet' : 'void') +
          p(x + 12, 185, i + '번', 'ev') +
          p(x + 95, 185, bucket.join(', ') || '빈 칸', (bucket.length ? 'code' : 'sub') + ' m');
      });
      s += L('M' + bucketX + ' 204V214H150V236', 'py') +
        R(18, 240, 274, 80, 'box') + p(32, 269, '③ 키 비교', 'key') +
        p(32, 303, key + ' = ' + buckets[index][compared - 1] + ' ✓', 'result c-ok') +
        p(280, 303, '비교 ' + compared + '회', 'sub e') +
        arrow(296, 280, 324, 280, 'py') +
        R(329, 240, 550, 82, 'box') + p(341, 264, '④ Entry', 'key') +
        R(341, 272, 157, 42, 'box') + p(419, 300, 'key ' + key, 'code m') +
        R(505, 272, 190, 42, 'ok') + p(600, 300, 'value ' + value, 'code m') +
        R(702, 272, 165, 42, 'py') + p(784, 300, 'lru_node ●', 'code m') +
        L('M600 272V229H1112V248', 'ok') +
        R(966, 252, 291, 68, 'ok') + p(1112, 282, '반환 ' + reply, 'result m') +
        p(1112, 308, 'value → 반환할 데이터', 'sub m');
      return s + lookupList(key, step);
    },
  });

  add('S07', ['한도의 목적', 'used_memory 계산', '세 가지 메모리 측정'], 700,
    '메모리 한도의 목적과 키·값의 바이트 합, 세 가지 측정 범위를 보여 준다.',
    ['한도는 캐시와 다른 프로세스가 함께 쓸 메모리를 고려해 정한다.',
      '사용량 ' + beforeLimit.used + 'B · 여유 ' + (beforeLimit.max - beforeLimit.used) + 'B · 제거 ' + beforeLimit.evicted + '개',
      '어디까지 세는지에 따라 답이 달라진다. used_memory는 이 가운데 키와 값의 내용만 센다.'], step => {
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
      if (step === 2) {
        // 미션 docs/advanced-topics.md Side 3의 기존 측정 기록.
        let s = panel(0, 0, 1280, 242, 'Mini Redis 프로세스의 메모리') +
          p(1258, 36, '개념도 · 크기와 비율은 실제와 다르다', 'sub e') +
          R(16, 55, 172, 137, 'box') + p(102, 92, 'Code', 'key m') +
          p(102, 133, '실행 코드', 'sub m') +
          R(200, 55, 210, 137, 'box') + p(305, 92, 'Data', 'key m') +
          p(305, 133, '전역 · 정적 데이터', 'sub m') +
          R(422, 55, 650, 137, 'py') + p(747, 88, 'Heap', 'key m') +
          p(747, 117, '실행 중에 할당', 'sub m') +
          R(1084, 55, 180, 137, 'box') + p(1174, 92, 'Stack', 'key m') +
          p(1174, 133, '함수 호출 정보', 'sub m');
        ['키 문자열', '값 문자열', 'Entry', '노드', '배열'].forEach((object, i) => {
          s += box(434 + i * 126, 135, 120, 44, object, 'box', 'sub');
        });
        s += p(747, 224, 'Heap 영역은 메모리의 이름 · 최소 힙(MinHeap)은 자료구조의 이름', 'sub m b');
        s += panel(0, 256, 1280, 440, '실측 · 키 10만 개 · TTL 없음') +
          p(26, 323, '측정', 'sub b') + p(330, 323, '세는 것 · 측정 방법', 'sub b') +
          p(1250, 323, '값', 'sub e b');
        const measurements = [
          ['①', 'used_memory', '', '키와 값의 UTF-8 바이트 합', '계산식 · Σ(키 바이트 + 값 바이트)', 3.1, 'ok'],
          ['②', 'tracemalloc', '', '추적한 Python 메모리 할당량', '증가량, GC 뒤', 53.1, 'py'],
          ['③', 'Windows', 'PrivateUsage', '이 프로세스 전용으로 약속(커밋)된 메모리',
            '증가량, GC 따로 실행 안 함', 79.7, 'warn'],
        ];
        measurements.forEach(([n, name, second, counted, method, value, color], i) => {
          const y = 337 + i * 93;
          s += R(14, y, 1252, 83, 'box') +
            p(26, y + 35, n, 'result') + p(72, y + (second ? 32 : 50), name, 'key') +
            (second ? p(72, y + 60, second, 'key') : '') +
            p(330, y + 33, counted, 'key') + p(330, y + 64, method, 'sub') +
            R(854, y + 21, value / measurements[2][5] * 260, 41, color, 4) +
            p(1250, y + 51, value + 'MB', 'result e');
        });
        return s + R(14, 619, 1252, 42, 'void') +
          p(28, 648, 'RSS · 지금 RAM에 올라와 있는 양 · 이 실험에서는 재지 않음', 'sub b mut') +
          p(1250, 685, '실행과 조건이 다름 · 서로 빼지 않는다', 'sub e b');
      }
      let s = panel(0, 0, 1280, 278, 'UTF-8 · 영문자, 숫자, 기호 1칸 = 1B');
      [a, b].forEach((e, i) => {
        const y = 78 + i * 100, kind = byteColor(e.key);
        s += charCells(24, y, e.key, kind) + p(328, y + 30, '+', 'result m') + charCells(358, y, e.value, kind) +
          p(166, y + 75, e.key.length + 'B', 'key m') + p(358 + e.value.length * 47 / 2, y + 75, e.value.length + 'B', 'key m') +
          result(680, y + 34, '= ' + e.nbytes + 'B');
      });
      s += panel(0, 294, 1280, 226, '메모리 한도') + byteBar([a, b], 373, beforeLimit.max) +
        L('M790 104H855V204H790', 'ink', '') + L('M855 154H1000V324H392V368', 'py') +
        p(1015, 160, a.nbytes + 'B + ' + b.nbytes + 'B', 'key') +
        p(42, 502, beforeLimit.used + 'B 사용 · ' + (beforeLimit.max - beforeLimit.used) + 'B 여유', 'key');
      return s;
    }, ['교육용 개념도', storeSource,
      '미션 docs/advanced-topics.md Side 3의 기존 측정 기록 · Windows 11, Python 3.14.6 · 에이전트 측정 / 개념도는 교육용'],
    '키와 값의 바이트 합을 센다. 노드, 힙, 빈 버킷이 쓰는 공간은 포함하지 않는다.');
  Object.assign(visuals.S07, { topics: true, heights: [530, 530, 700] });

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
  const slotX = i => 24 + i * 154;
  const slotMid = i => slotX(i) + 75;
  function heapArray(heap, y, waitingIndex = -1) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const x = slotX(i), item = heap[i], mid = slotMid(i);
      s += p(i === waitingIndex ? x + 12 : mid, y - 13, i + '번', i === waitingIndex ? 'ev' : 'ev m') + R(x, y, 150, 84, item ? heapColor(item) : 'void', 4);
      s += item ? p(mid, y + 32, item[0] + '초', 'result m') + p(mid, y + 63, item[1], 'code m')
        : p(mid, y + 48, '빈 칸', 'sub m');
    }
    return s;
  }
  function heapTree(heap, step) {
    let s = panel(0, 64, 1280, 310, '트리 · 부모와 자식') +
      panel(0, 390, 1280, 280, '실제 저장 · 배열');
    if (heap.length > 1) s += arrow(640, 209, 410, 272, step === 1 ? 'py' : 'ink', step === 1 ? 'both' : '');
    s += box(495, 133, 290, 74, pair(heap[0]), heapColor(heap[0]), 'code') +
      p(640, 123, '0번 · 루트', 'ev m') +
      box(265, 275, 290, 67, pair(heap[1]), heap[1] ? heapColor(heap[1]) : 'void', heap[1] ? 'code' : 'sub') +
      p(410, 363, '1번 · 왼쪽 자식', 'ev m') +
      box(725, 275, 290, 67, '빈 칸', 'void', 'sub') + p(870, 363, '2번 · 오른쪽 자식', 'ev m') +
      heapArray(heap, step === 0 ? 522 : 502, step === 0 ? 1 : -1);
    if (step === 0) {
      s += box(slotMid(1) - 110, 444, 220, 40, pair(newHeap[0]), heapColor(newHeap[0]), 'code') +
        p(slotMid(1) - 121, 470, '새 알림', 'sub e') + arrow(slotMid(1), 488, slotMid(1), 517, 'py');
    }
    if (step === 1) {
      s += p(345, 235, '부모와 자식 비교', 'key c-py e') +
        L('M' + slotMid(0) + ' 596V618H' + slotMid(1) + 'V596', 'py', '') +
        p((slotMid(0) + slotMid(1)) / 2, 646, newHeap[0][0] + ' < ' + oldHeap[0][0], 'result m c-py');
    }
    if (step === 2) {
      s += L('M' + slotMid(0) + ' 476V451H' + slotMid(1) + 'V476', 'ok') +
        p(340, 459, oldHeap[0][0] + '초 · 0번에서 1번으로', 'sub c-ok') +
        L('M' + slotMid(1) + ' 593V618H' + slotMid(0) + 'V593', 'py') +
        p(340, 625, newHeap[0][0] + '초 · 1번에서 0번으로', 'sub c-py');
    }
    return s;
  }
  const ticks = r3.ticks;
  const ttlSeconds = (tick, key) => Number(tick.ttl[key].split(' ')[1]);
  function tickFigure() {
    const xTime = n => 70 + n * 125;
    let s = p(22, 32, '시스템 시계 → 시간의 흐름', 'key') +
      p(640, 32, '별도 실험 · 본편의 시각은 0초 그대로', 'key m c-py') +
      p(1256, 32, '남은 시간 = 만료 시각 − 현재 시각', 'key e') +
      arrow(xTime(0), 108, 1245, 108);
    for (let i = 0; i <= 9; i++) {
      s += L('M' + xTime(i) + ' 101V115', 'ink', '') + p(xTime(i), 141, i + '초', 'sub m');
    }
    ticks[0].heap.forEach(([time, key]) => {
      s += L('M' + xTime(time) + ' 77V101', 'warn', '') +
        box(xTime(time) - 104, 42, 208, 35, key + ' 만료 ' + time, heapColor([time, key]), 'sub');
    });
    s += O(xTime(ticks[0].t), 108, 12, 'void') + O(xTime(ticks[1].t), 108, 12, 'solid-py') +
      arrow(xTime(ticks[0].t) + 16, 86, xTime(ticks[1].t) - 15, 86, 'py') +
      p(xTime(ticks[1].t), 70, '지금', 'key m c-py') +
      panel(0, 158, 1280, 202, 'TTL · 남은 시간');
    ticks[0].heap.forEach(([, key], i) => {
      const x = 25 + i * 632;
      s += p(x, 226, key, 'code c-' + byteColor(key));
      ticks.forEach((tick, j) => {
        const y = 240 + j * 57, ttl = ttlSeconds(tick, key);
        s += p(x, y + 28, tick.t + '초일 때', 'sub') +
          R(x + 105, y, ttl * 52, 42, byteColor(key), 4) +
          p(x + 118 + ttl * 52, y + 28, ttl + '초', 'key');
      });
    });
    s += panel(0, 375, 1280, 420, '최소 힙 → 만료 시각의 순서') +
      p(24, 444, ticks[0].t + '초의 힙', 'key') + heapArray(ticks[0].heap, 494) +
      p(24, 612, ticks[1].t + '초의 힙', 'key') + heapArray(ticks[1].heap, 662) +
      p(1255, 783, '저장값과 자리 모두 그대로', 'key e c-ok');
    return s;
  }
  function compactHeap(heap, x, y, w, highlight = -1, slots = 2) {
    const cell = (w - (slots - 1) * 5) / slots;
    return Array.from({length: slots}, (_, i) => {
      const item = heap[i], left = x + i * (cell + 5), mid = left + cell / 2;
      return R(left, y, cell, 64, item ? heapColor(item) : 'void', 5) +
        (i === highlight ? R(left + 3, y + 3, cell - 6, 58, 'highlight', 5) : '') +
        (item ? p(mid, y + 25, item[0] + '초', 'key m') + p(mid, y + 52, item[1], 'code m')
          : p(mid, y + 40, '빈 칸', 'sub m'));
    }).join('');
  }
  function recordsFigure() {
    let s = p(22, 34, '별도 실험 · 본편과 이어지지 않음', 'key');
    r3.records.forEach((record, i) => {
      const x = 6 + i * 255, item = record.entries[0];
      const extra = record.heap.length - (r3.records[i - 1]?.heap.length || 0);
      s += R(x, 56, 240, 570, 'area') + p(x + 120, 91, record.cmd, 'code m') +
        p(x + 120, 130, record.reply, 'code m c-ok') +
        arrow(x + 120, 143, x + 120, 181) + p(x + 18, 211, 'Entry', 'key') +
        R(x + 10, 225, 220, 95, item ? byteColor(item.key) : 'void') +
        p(x + 120, 261, item ? item.key + ' · ' + item.value : '삭제됨', 'code m') +
        p(x + 120, 295, item ? (item.expire_at === null ? '만료 없음' : '만료 ' + item.expire_at) : '', 'key m') +
        (extra ? arrow(x + 120, 326, x + 120, 360) : '') +
        p(x + 18, 390, '힙 배열', 'key') +
        compactHeap(record.heap, x + 10, 405, 220, extra ? record.heap.length - 1 : -1) +
        p(x + 120, 505, extra ? '+' + extra : record.heap.length ? '그대로' : '알림 없음', 'result m' + (extra ? ' c-ok' : ''));
      if (i < r3.records.length - 1) s += arrow(x + 240, 83, x + 254, 83, 'ink');
      if (i === r3.records.length - 1) {
        s += p(x + 120, 547, '새 알림 없음', 'key m') + p(x + 120, 580, '바로 삭제', 'key m c-warn') +
          p(x + 120, 609, '이전 알림은 남음', 'sub m');
      }
    });
    return s;
  }
  function deadlineFigure() {
    const deadlines = r4.deadlines, settings = deadlines.slice(0, 3);
    const colors = { A: 'warn', B: 'py', C: 'ok' };
    const xTime = t => 315 + t * 140;
    let s = p(22, 34, '별도 실험 · 본편과 이어지지 않음', 'key') +
      p(1258, 34, '만료 시각 = 설정한 시각 + TTL', 'key e') +
      R(0, 50, 1280, 300, 'area', 14) +
      arrow(xTime(0), 106, 1220, 106);
    for (let t = 0; t <= 6; t++) {
      const x = xTime(t);
      s += p(x, 88, t + '초', 'key m') + L(`M${x} 106V324`, 'ink', '', 'dash');
    }
    settings.forEach((state, i) => {
      const key = state.cmd.split(' ')[1], end = state.heap.find(item => item[1] === key)[0];
      const y = 132 + i * 67;
      s += p(22, y + 30, state.t + '초에 ' + state.cmd, 'code c-' + colors[key]) +
        R(xTime(state.t), y, xTime(end) - xTime(state.t), 42, colors[key], 4) +
        p((xTime(state.t) + xTime(end)) / 2, y + 29, (end - state.t) + '초', 'key m') +
        p(xTime(end) + 12, y + 30, '만료 ' + end, 'key c-' + colors[key]);
    });
    s += p(22, 386, '힙 배열의 변화', 'key');
    const unchanged = JSON.stringify(deadlines[3].heap) === JSON.stringify(deadlines[2].heap);
    if (unchanged) s += p(768, 386, '시계만 흐름 · 힙은 그대로', 'sub m b');
    const stages = [0, 1, 2, 4, 5];
    stages.forEach((index, i) => {
      const state = deadlines[index], x = 6 + i * 255;
      const key = state.cmd.split(' ')[1];
      s += R(x, 407, 240, 240, 'area') +
        p(x + 120, 440, state.t + '초 ' + (i < 3 ? key + ' 설정' : '다음 명령'), 'key m') +
        p(x + 120, 472, state.cmd, 'code m');
      const cell = 70;
      for (let j = 0; j < 3; j++) {
        const item = state.heap[j], left = x + 10 + j * 75, mid = left + cell / 2;
        s += p(mid, 503, j + '번', 'sub m') + R(left, 512, cell, 70, item ? colors[item[1]] : 'void', 5);
        if (item) s += p(mid, 539, item[0] + '초', 'key m') + p(mid, 568, item[1], 'code m');
        else s += p(mid, 553, '빈 칸', 'sub m');
        if (j === 0 && item) s += R(left + 3, 515, cell - 6, 64, 'highlight', 5) + p(mid, 606, '루트', 'sub m b');
      }
      const notes = ['', '', 'C가 루트로', 'C 정리', 'A와 B 정리'];
      s += p(x + 120, 633, notes[i], 'key m');
      if (i < stages.length - 1) s += arrow(x + 240, 435, x + 254, 435);
    });
    return s + p(640, 690, '시각이 같으면 키 문자열로 비교 · A < B', 'key m');
  }
  add('S10', ['만료 시각 계산', '끝에 추가하고 비교', '교환', '1초 뒤', '다른 시각에 설정', '새 알림을 넣는 때'], 730,
    '절대 만료 시각을 힙에 넣고, 시간이 지나도 저장한 알림은 유지되는 모습을 보여 준다.',
    ['루트에 ' + pair(oldHeap[0]) + ' 하나가 있다. 새 만료 시각 ' + newHeap[0][0] + '을 계산했다.',
      '부모 번호 (1 − 1) // 2 = 0. ' + newHeap[0][0] + '이 ' + oldHeap[0][0] + '보다 작다.',
      '0번과 1번을 교환한다. 루트는 ' + pair(newHeap[0]) + '이다.',
      '별도 실험에서는 남은 시간이 줄어들지만 힙에 저장된 만료 시각과 순서는 그대로이다. 본편의 시각은 0초이다.',
      'A와 B는 설정한 시각과 초가 다르지만 만료 시각은 5로 같다. 만료가 4인 C가 먼저 정리될 대상이다.',
      '존재하는 키에 양수 EXPIRE를 실행하면 새 알림을 넣는다. SET, GET, 0 이하의 EXPIRE는 넣지 않는다.'], step => {
      if (step === 3) return tickFigure();
      if (step === 4) return deadlineFigure();
      if (step === 5) return recordsFigure();
      const heap = [oldHeap, insertedHeap, newHeap][step];
      const label = [at(14).cmd + ' → 만료 시각 = 현재 시각 ' + at(14).t + ' + ' + at(14).cmd.split(' ').at(-1) + '초 = ' + newHeap[0][0],
        '부모 (1 − 1) // 2 = 0번 · ' + newHeap[0][0] + ' < ' + oldHeap[0][0], '교환 · 루트 = 0번 칸'][step];
      return R(0, 0, 1280, 54, 'py') + p(640, 36, label, 'result m') +
        heapTree(heap, step) +
        p(24, 704, step === 1 ? '삽입 중 · 교환 전 개념 모형' : '트리와 배열은 같은 항목을 나타낸다.', 'key');
    }, storeSource + ' · 추가와 비교 단계는 교환 전 개념 모형이다.');
  Object.assign(visuals.S10, { heights: [714, 714, 714, 800, 710, 636] });

  add('S11', ['만료 판정'], 720, '0초에는 만료 시각을 덮어쓰고, 3초와 5초에는 꺼낸 알림을 Entry와 비교한다.',
    ['기한이 된 맨 위 알림을 꺼낸다. 3초에는 알림만 제거하고, 5초에는 Entry의 만료 시각과 일치하므로 데이터를 삭제한다.'], () => {
      const first = at(14), reset = at(15), expired = at(16), removed = at(17);
      const key = reset.heap[0][1], previous = entry(first, key).expire_at, expiry = entry(reset, key).expire_at;
      const xTime = t => 200 + t * 172;
      let s = arrow(xTime(0), 42, 1248, 42);
      for (let t = 0; t <= removed.t; t++) {
        s += L('M' + xTime(t) + ' 35V49', 'ink', '') + p(xTime(t), 25, t + '초', 'sub m');
      }
      [reset, expired, removed].forEach(state => {
        const x = xTime(state.t);
        s += O(x, 42, 9, 'solid-py') + L('M' + x + ' 54V88', 'py');
      });
      s += p((xTime(0) + xTime(expired.t)) / 2, 81, '시간만 흐름 · 변화 없음', 'sub m') +
        p((xTime(expired.t) + xTime(removed.t)) / 2, 81, '시간만 흐름 · 변화 없음', 'sub m');
      [reset, expired, removed].forEach((state, i) => {
        const x = 4 + i * 426, cx = x + 210, prior = [reset, reset, expired][i], root = prior.heap[0];
        const match = root[0] === expiry, color = match ? 'ok' : 'warn';
        s += R(x, 90, 420, 528, 'area') + p(x + 18, 116, state.t + '초 · ' + ['다시 설정', '이전 알림', '현재 알림'][i], 'key');
        if (i === 0) {
          [first, reset].forEach((command, j) => {
            s += p(x + 16, 145 + j * 29, command.cmd, 'code') + p(x + 404, 145 + j * 29, command.reply, 'code e c-ok');
          });
        } else s += p(x + 16, 147, state.cmd, 'code') + p(x + 404, 173, state.reply, 'code e c-ok');
        s += R(x + 18, 184, 384, 78, byteColor(key)) + p(x + 29, 216, 'Entry · ' + key, 'code') +
          p(x + 29, 245, '만료 시각', 'sub');
        if (i === 0) {
          s += p(cx + 24, 246, previous, 'result m r3-old') + p(cx + 67, 246, '→', 'result m') +
            p(cx + 110, 246, expiry, 'result m c-ok');
        } else s += p(cx + 110, 246, expiry, 'result m');
        s += p(x + 16, 289, i ? '최소 힙 · 맨 위 알림' : '최소 힙 · 배열', 'key') +
          compactHeap(prior.heap, x + 18, 300, 384, i ? 0 : -1, 3);
        if (i === 0) {
          s += p(x + 80, 388, '이전', 'sub m') + p(x + 340, 388, '현재', 'sub m b c-ok') +
            p(cx, 433, 'Entry에 적힌 시각', 'key m') + arrow(cx, 444, cx, 468, 'ok') +
            R(x + 18, 476, 384, 74, 'ok') +
            p(cx, 506, '유효한 만료 시각은', 'key m') + p(cx, 536, 'Entry의 ' + expiry + ' 하나', 'key m');
          return;
        }
        s += L('M' + (x + 18) + ' 330H' + (x + 7) + 'V231H' + (x + 17), 'py') +
          p(x + 18, 384, '시각이 되었는가 ' + root[0] + ' ≤ ' + state.t + ' ✓ → 꺼냄', 'sub b') +
          p(x + 18, 407, '키가 있는가 ✓', 'sub b') +
          R(x + 16, 417, 388, 38, color) +
          p(x + 28, 444, 'Entry와 같은가 ' + root[0] + (match ? ' = ' : ' ≠ ') + expiry + (match ? ' ✓' : ' ✗'), 'key c-' + color) +
          arrow(cx, 458, cx, 473, color) + box(x + 18, 476, 384, 38,
            match ? '데이터 삭제' : '알림만 제거 · 데이터 유지', color, 'key') +
          box(x + 18, 526, 384, 34, match ? 'Entry 삭제됨' : 'Entry 유지 · 만료 ' + expiry,
            match ? 'void' : byteColor(key), 'key') +
          p(x + 18, 595, '남은 힙', 'sub');
        s += state.heap.map((item, j) => box(x + 100 + j * 153, 572, 149, 34,
          item[0] + ' · ' + item[1], heapColor(item), 'code')).join('');
      });
      s += R(0, 630, 1280, 88, 'area') + p(22, 666, '이전 알림을 바로 찾아 지우지 않는 까닭', 'key') +
        p(22, 699, '힙 안에서 찾기 · 최악 O(H)', 'key') +
        p(377, 699, '↔', 'key m') + p(417, 699, '맨 위에 올 때 꺼내기 · O(log H)', 'key') +
        p(1256, 699, '대신 잠시 공간을 차지', 'sub e b');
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

  add('S13', ['기록'], 418, '에이전트의 검증, 학습자의 시연 실행, 학습자의 직접 실습을 별도로 표시한다. 자기 설명 기록은 아직 없다.',
    ['시연을 본 뒤 명령을 직접 입력하고 예상·관찰·이유를 기록한다.'], () => {
      let s = panel(0, 0, 1280, 124, '에이전트 검증 기록') + result(24, 88, '121 / 121 통과 · 22B', 'ok') +
        p(1254, 88, 'Windows 11 · Python 3.14.6', 'key e') +
        panel(0, 140, 1280, 124, '학습자 시연 실행') + result(24, 228, '확인됨', 'ok') +
        p(1254, 228, 'python scripts/demo.py', 'code e') +
        panel(0, 280, 1280, 124, '학습자 직접 실습') + result(24, 368, '121 / 121 통과 · 22B · 24B', 'ok') +
        p(1254, 316, '자기 설명 · 기록 없음', 'key e c-warn') + p(1254, 368, 'Mac · python3 -m mini_redis', 'code e');
      return s;
    }, '실제 수행 기록 · 에이전트 실행(Windows 11, Python 3.14.6) · 학습자 실행(교육장 Mac, 2026-12-31)', 'Python 3.8에서는 문법만 확인했다. Mac에서 python 명령이 없으면 python3를 쓴다.');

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
