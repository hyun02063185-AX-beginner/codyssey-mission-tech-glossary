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

  add('I2', ['비교'], 430, '실제 Redis와 Mini Redis의 네 가지 구현 범위를 비교한다.',
    ['네트워크, 영속성, 제거, 만료의 구현 범위를 비교한다.'], () => {
      const rows = [
        ['접속 방법', '네트워크 접속', '로컬 명령줄'],
        ['영속성', '디스크 저장 가능', '종료 시 소멸'],
        ['용량 초과', '근사 LRU 선택 가능', '정확한 사용 순서'],
        ['만료 처리', '접근 시 확인과 주기적 검사', 'Store 명령 처리 시 정리'],
      ];
      let s = panel(0, 0, 1280, 420, '구현 범위') + p(501, 90, '실제 Redis', 'result m') + p(1010, 90, 'Mini Redis', 'result m');
      rows.forEach(([name, real, mini], i) => {
        const y = 110 + 74 * i;
        s += box(24, y, 220, 62, name, 'quiet') + box(260, y, 482, 62, real, 'box') + box(758, y, 498, 62, mini, 'py');
      });
      return s;
    });

  add('I3', ['구조 선택'], 478, '조회, 용량, 유효 기간의 문제를 자주 하는 일과 자료구조에 연결한다.',
    ['각 구조는 자주 하는 일을 맡고, LRU 정책과 TTL 시간은 그 일을 결정하는 기준이다.'], () => {
      const rows = [
        ['빠른 조회', '키로 값 찾기', '해시맵', '키 → 버킷'],
        ['용량 관리', '사용 순서 기록', '이중 연결 리스트', 'LRU · 정책'],
        ['유효 기간', '가장 이른 만료 찾기', '최소 힙', 'TTL · 시간'],
      ];
      let s = p(146, 34, '문제', 'key m') + p(465, 34, '자주 하는 일', 'key m') + p(831, 34, '자료구조', 'key m') + p(1142, 34, '함께 쓰는 기준', 'key m');
      rows.forEach(([problem, action, structure, policy], i) => {
        const y = 64 + i * 130;
        s += box(20, y, 252, 100, problem) + arrow(280, y + 50, 324, y + 50) +
          box(332, y, 294, 100, action) + arrow(634, y + 50, 680, y + 50) +
          box(688, y, 286, 100, structure, 'py') + arrow(982, y + 50, 1018, y + 50);
        if (i === 1) s += R(1026, y + 18, 234, 64, 'warn', 32) + p(1143, y + 58, policy, 'key m');
        else if (i === 2) s += O(1143, y + 50, 48, 'ok') + p(1143, y + 48, 'TTL', 'key m') + p(1143, y + 72, '시간', 'ev m');
        else s += box(1026, y + 18, 234, 64, policy, 'quiet', 'sub');
      });
      return s;
    });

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
        box(690, 120, 228, 94, item.key, 'py', 'code') + arrow(930, 167, 996, 167) +
        box(1008, 120, 222, 94, item.value, 'ok', 'code') +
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
      ['SET', 'user:1', 'Alice'].forEach((token, i) => { s += box(280, 118 + i * 35, 208, 31, token, step >= 1 ? 'py' : 'pend', 'code'); });
      s += p(640, 150, '명령 이름', 'sub m') + p(640, 180, '인자 2개', 'sub m') +
        p(640, 214, step >= 2 ? '통과' : '대기', 'key m') +
        p(896, 150, step >= 3 ? 'user:1' : '대기', 'code m') + p(896, 184, step >= 3 ? 'Alice' : '', 'code m') +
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
  function byteBar(entries, y, max = 0) {
    const w = 35, left = 42;
    let offset = 0, s = '';
    const span = (start, count, label) => {
      const x = left + start * w + 2, end = left + (start + count) * w - 4;
      return L(`M${x} ${y + 54}V${y + 64}H${end}V${y + 54}`, 'ink', '') +
        p((x + end) / 2, y + 86, label, 'sub m b');
    };
    for (const e of entries) {
      for (let i = 0; i < e.nbytes; i++) s += R(left + (offset + i) * w, y, w - 2, 48, byteColor(e.key), 3);
      s += span(offset, e.nbytes, e.key + ' · ' + e.nbytes + 'B');
      offset += e.nbytes;
    }
    for (let i = offset; i < max; i++) s += R(left + i * w, y, w - 2, 48, 'void', 3);
    if (max > offset) s += span(offset, max - offset, '여유 ' + (max - offset) + 'B');
    if (max) {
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
      s += box(x, y, 350, 70, key, key === hot ? 'warn' : byteColor(key), 'code');
      if (i) s += arrow(x - 35, y + 35, x - 6, y + 35, 'ink', 'both');
    });
    return s;
  }
  const beforeLimit = at(7), afterEvict = at(8);
  const a = entry(beforeLimit, 'user:1'), b = entry(beforeLimit, 'user:2'), c = entry(afterEvict, 'user:3');

  add('S07', ['user:1', 'user:2', '한도 30B'], 530, '키와 문자열의 문자마다 1바이트 칸을 보여 주고 누적 사용량을 30바이트 한도와 비교한다.',
    [a.key + ' + ' + a.value + ' = ' + a.nbytes + 'B', b.key + ' + ' + b.value + ' = ' + b.nbytes + 'B · 누적 ' + beforeLimit.used + 'B',
      '사용량 ' + beforeLimit.used + 'B · 여유 ' + (beforeLimit.max - beforeLimit.used) + 'B · 제거 ' + beforeLimit.evicted + '개'], step => {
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
    }, storeSource, '키와 값의 바이트 합을 센다. 노드, 힙, 빈 버킷이 쓰는 공간은 포함하지 않는다.');

  const calculated = beforeLimit.used + c.nbytes;
  add('S08', ['저장 전', '합계 ' + calculated + 'B', '제거 뒤', '너무 큰 값'], 620,
    '한도 표시가 있는 바이트 막대와 MRU부터 LRU까지의 순서를 함께 표시한다.',
    ['저장 전 · ' + beforeLimit.used + 'B', '저장 중 합계 · 계산 ' + calculated + 'B',
      afterEvict.reply + ' · ' + afterEvict.used + 'B · evicted_keys:' + afterEvict.evicted,
      at(10).reply + ' · 기존 값 ' + c.value + ' 유지'], step => {
      const state = step < 2 ? beforeLimit : step === 2 ? afterEvict : at(10);
      const entries = step === 1 ? [c, b, a] : state.lru.map(key => entry(state, key));
      let s = panel(0, 0, 1280, 264, step === 1 ? '저장 중 합계 · 계산' : '사용량 · 관찰') +
        result(42, 98, (step === 1 ? calculated : state.used) + 'B', step === 1 ? 'warn' : 'ok') +
        byteBar(entries, 150, beforeLimit.max) +
        panel(0, 280, 1280, 185, '이중 연결 리스트') +
        lruRow(entries.map(e => e.key), 377, step === 1 ? a.key : '');
      if (step === 3) {
        s += panel(0, 482, 1280, 126, '단일 항목 크기 검사') +
          result(30, 567, '6B + 25B = 31B > 30B', 'warn') +
          p(730, 567, 'OOM · Charlie 유지', 'result');
      } else {
        s += p(42, 520, step === 1 ? '맨 뒤 user:1 · 제거 후보 11B' : '제거 횟수 ' + state.evicted + '개', 'key');
      }
      return s;
    }, storeSource + ' · 33B는 삽입 중 합계 계산값이다.');

  add('S09', ['설정 전', 'EXPIRE', 'TTL 비교'], 390, '가상 시각 0부터 만료 시각 8까지의 시간 축과 TTL 미설정 상태.',
    ['시각 0 · 두 키 모두 만료 미설정', at(11).cmd + ' → ' + at(11).reply,
      at(12).cmd + ' → ' + at(12).reply + ' / ' + at(13).cmd + ' → ' + at(13).reply], step => {
      const time = entry(at(11), 'user:3').expire_at;
      let s = panel(0, 0, 1280, 370, '가상 시계') + arrow(260, 114, 1218, 114);
      for (let i = 0; i <= time; i++) {
        const x = 280 + 110 * i;
        s += L(`M${x} 104V124`, 'ink', '') + p(x, 94, i + '초', 'sub m');
      }
      s += p(280, 52, '지금', 'key m c-py') + p(32, 184, 'user:3', 'code') + p(32, 278, 'user:2', 'code');
      if (step) s += R(280, 146, 880, 56, 'ok') + p(720, 183, '유효 기간 ' + time + '초', 'key m') + L('M1160 132V207', 'warn', '') + p(1160, 234, '만료 ' + time, 'key m');
      else s += box(280, 146, 880, 56, '만료 미설정', 'pend');
      s += box(280, 244, 880, 56, step === 2 ? '만료 없음 · TTL ' + at(13).reply.split(' ')[1] : '만료 미설정', 'pend') +
        p(32, 346, '사용량 ' + at(11).used + 'B · 사용 순서 ' + at(11).lru.join(' → '), 'key');
      return s;
    }, storeSource);

  const heapColor = item => item[1] === 'user:2' ? 'py' : 'ok';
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
        panel(780, 58, 500, 204, 'Entry · user:2') + box(810, 122, 440, 96, 'expire_at = ' + expiry, 'py', 'code') +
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

  add('S12', ['삭제 전', 'DEL', '8초의 다음 명령'], 530, '해시맵, 이중 연결 리스트, 사용량, 힙의 상태를 삭제 전후로 비교한다.',
    ['KEYS → ' + at(21).reply + ' · ' + at(21).used + 'B', at(22).cmd + ' → ' + at(22).reply + ' · 힙에는 알림만 남는다.',
      '8초 · ' + at(26).cmd + ' → ' + at(26).reply + ' · 남은 알림이 사라진다.'], step => {
      const state = at([21, 22, 26][step]);
      let s = panel(0, 0, 1280, 175, '해시맵 · 버킷') +
        panel(0, 191, 782, 148, '이중 연결 리스트 · MRU → LRU') + panel(798, 191, 482, 148, '바이트 사용량');
      state.buckets.forEach((bucket, i) => {
        const x = 24 + i * 154;
        s += p(x, 78, i + '번', 'ev') + box(x, 90, 146, 58, bucket.join(', ') || '빈 칸', bucket.length ? 'ok' : 'void', bucket.length ? 'code' : 'sub');
      });
      s += box(26, 248, 730, 64, state.lru.join(' → ') || '비어 있음', state.lru.length ? 'ok' : 'pend', 'code') +
        result(824, 273, state.used + 'B / ' + state.max + 'B', 'ok') + p(824, 311, 'evicted_keys: ' + state.evicted, 'code') +
        panel(0, 355, 1280, 160, '최소 힙 · 알림 배열') +
        box(24, 411, 370, 74, pair(state.heap[0]), state.heap.length ? 'ok' : 'void', state.heap.length ? 'code' : 'sub') +
        p(426, 456, step === 1 ? '키 없음 · 8초에 처리할 알림만 남음' : step === 2 ? '키 없음 · 알림도 정리됨' : 'user:3 만료 예정', 'key');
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

  add('S14', ['GET', 'EXISTS', 'SET', 'DEL'], 480, '명령별로 최소 힙, 해시맵, 리스트를 처리하는 순서를 보여 준다.',
    ['성공한 GET은 사용 순서를 갱신한다.', 'EXISTS는 키의 존재 여부를 확인하며 사용 순서는 갱신하지 않는다.',
      '성공한 SET은 저장하고 사용 순서를 갱신하며 한도를 검사한다.', 'DEL은 해당 키와 노드를 삭제한다.'], step => {
      const cmd = [at(4).cmd, 'EXISTS user:1', at(8).cmd, at(22).cmd][step];
      const action = ['키로 값 찾기', '키의 존재 확인', '키와 값 저장', '키 삭제'][step];
      const listAction = ['맨 앞으로 이동', '순서 그대로', '맨 앞으로 이동', '해당 노드 제거'][step];
      const before = [at(3), at(3), at(7), at(21)][step];
      const after = [at(4), at(3), at(8), at(22)][step];
      const order = state => state.lru.join(' → ') || '비어 있음';
      let s = p(24, 40, cmd + (step === 1 ? ' · 개념 예시' : ''), 'result') +
        panel(0, 64, 392, 258, '① 최소 힙') + panel(444, 64, 392, 258, '② 해시맵') + panel(888, 64, 392, 258, '③ 이중 연결 리스트') +
        arrow(398, 192, 438, 192) + arrow(842, 192, 882, 192) +
        box(24, 128, 344, 74, '만료 확인', 'py') + p(196, 246, '기한이 된 알림 처리', 'sub m') +
        box(468, 128, 344, 74, action, step === 2 || step === 3 ? 'ok' : 'py') +
        p(640, 246, step === 2 ? 'Entry 저장·한도 검사' : step === 3 ? 'Entry 제거' : 'Entry 조회', 'key m') +
        box(912, 128, 344, 74, listAction, step === 1 ? 'pend' : 'ok') +
        p(1084, 246, step === 2 ? '초과 시 LRU부터 제거' : step === 1 ? '갱신 없음' : step === 3 ? '삭제' : '사용 순서 갱신', 'sub m') +
        panel(0, 338, 1280, 130, '사용 순서 (MRU → LRU)') +
        p(24, 402, '처리 전', 'sub') + p(24, 439, order(before), 'result') +
        arrow(555, 421, 680, 421) +
        p(710, 402, '처리 뒤', 'sub') + p(710, 439, order(after), 'result');
      return s;
    }, '교육용 개념도 · 실제 구현 Store의 명령별 처리 규칙', '먼저 만료를 정리한다. 사용 순서 갱신과 삭제는 서로 다른 동작이다.');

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
