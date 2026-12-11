/* 장면 4 시안 — 상태 전이는 src/b32Story/restCrudV06.ts의 runCrud를 그대로 옮긴 검토용 사본.
   웹 구현에서는 TS 원본을 import하고, 이 파일의 화면 층(주소 해석 · 처리 단계 · 전후 비교)만 새로 만든다. 외부 요청 없음. */
(function () {
  /* ── restCrudV06.ts 사본 (변경 없음) ───────────────────── */
  const statusText = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed' };
  const postError = 'text는 비어 있지 않은 글이어야 합니다.';
  const putError = 'PUT은 text와 done을 모두 보내야 합니다.';
  const INITIAL = [
    { id: 1, text: '실습 메모: AI가 작성한 초안은 사람이 검토한다.', done: false },
    { id: 2, text: '커밋 전에 git diff 확인', done: false },
  ];
  const initialStore = () => ({ memos: INITIAL.map(m => ({ ...m })), deleted: [], nextId: 3 });
  const memoPath = target => target === 'collection' ? '/memos' : `/memos/${target}`;
  function runCrud(store, method, target, payload = {}) {
    const collection = target === 'collection';
    const memo = store.memos.find(m => m.id === target);
    const allowed = collection ? 'GET, POST' : 'GET, PUT, PATCH, DELETE';
    function response(status, body, summary, extra = {}) {
      return { store, status, headers: body === null ? {} : { 'Content-Type': 'application/json' }, body, summary, ...extra };
    }
    const invalid = message => response(400, { error: 'validation_error', message }, message);
    if (!allowed.split(', ').includes(method)) {
      return response(405, { error: 'method_not_allowed' }, '이 자원에서 허용하지 않는 메서드', { headers: { 'Content-Type': 'application/json', Allow: allowed } });
    }
    if (!collection && !memo) return response(404, { error: 'not_found' }, '메모 없음');
    if (method === 'GET') return response(200, collection ? store.memos : memo, '저장소 변화 없음');
    if (method === 'DELETE') return response(204, null, `메모 ${target} 삭제`, {
      store: { ...store, memos: store.memos.filter(m => m.id !== target), deleted: [...store.deleted, target] },
    });
    const text = payload.text, done = payload.done;
    if (method === 'POST') {
      if (typeof text !== 'string' || !text.trim()) return invalid(postError);
      const newMemo = { id: store.nextId, text, done: false };
      return response(201, newMemo, `메모 ${newMemo.id} 추가`, {
        store: { ...store, memos: [...store.memos, newMemo], nextId: store.nextId + 1 },
        headers: { 'Content-Type': 'application/json', Location: memoPath(newMemo.id) },
        changed: { id: newMemo.id, label: '새로 생김' },
      });
    }
    if (method === 'PUT' && (typeof text !== 'string' || typeof done !== 'boolean')) return invalid(putError);
    if (text !== undefined && (typeof text !== 'string' || !text.trim())) return invalid(postError);
    if (done !== undefined && typeof done !== 'boolean') return invalid('done은 참 또는 거짓이어야 합니다.');
    if (text === undefined && done === undefined) return invalid('바꿀 필드를 하나 이상 보내야 합니다.');
    const updated = { ...memo, ...payload };
    const change = method === 'PUT' ? '전체 교체' : text === undefined ? 'done만 변경' : done === undefined ? 'text만 변경' : 'text와 done 변경';
    return response(200, updated, `메모 ${updated.id} · ${change}`, {
      store: { ...store, memos: store.memos.map(m => m.id === target ? updated : m) },
      changed: { id: updated.id, label: '바뀜' },
    });
  }

  /* ── 새 화면 층 ① 주소 해석 ───────────────────────────── */
  function parseAddress(raw) {
    const a = raw.trim();
    if (a === '/memos') return 'collection';
    const m = /^\/memos\/([1-9]\d*)$/.exec(a);   // 양의 정수, 자릿수 제한 없음
    return m && Number.isSafeInteger(Number(m[1])) ? Number(m[1]) : null;   // null = 이 서버에 없는 주소
  }
  function send(store, method, address, payload) {
    const target = parseAddress(address);
    if (target === null) return { store, status: 404, headers: { 'Content-Type': 'application/json' }, body: { error: 'not_found' }, summary: '이 서버에 없는 주소', unknownPath: true };
    return runCrud(store, method, target, payload);
  }
  /* ── 새 화면 층 ② 처리 단계 (runCrud의 검사 순서와 같음) ── */
  const STEPS = ['자원 찾기 · 주소', '메서드 허용', '대상 있음', '본문 규칙', '저장소 반영'];
  function trace(res, method, sent) {
    const body = method === 'POST' || method === 'PUT' || method === 'PATCH';
    if (res.unknownPath) return [['fail', '주소가 /memos 또는 /memos/{번호}가 아님'], 'skip', 'skip', 'skip', 'skip'];
    if (res.status === 405) return ['ok', ['fail', `이 주소는 ${res.headers.Allow}만 허용`], 'skip', 'skip', 'skip'];
    if (res.status === 404) return ['ok', 'ok', ['fail', '그 번호의 메모가 없음'], 'skip', 'skip'];
    if (res.status === 400) return ['ok', 'ok', 'ok', ['fail', res.body.message], 'skip'];
    if (method === 'GET') return ['ok', 'ok', 'ok', ['na', '본문 없음'], ['na', '읽기 · 변화 없음']];
    const postDone = method === 'POST' && sent && sent.done !== undefined;
    return ['ok', 'ok', 'ok', body ? (postDone ? ['ok', 'text만 검사 · done은 서버가 false로 정함'] : 'ok') : ['na', '본문 없음'], 'ok'];
  }
  /* ── 새 화면 층 ③ 요청 전·후 비교 ─────────────────────── */
  function diffStores(before, after, changedId) {
    const rows = before.memos.map(m => {
      const a = after.memos.find(x => x.id === m.id);
      if (!a) return { side: 'after', memo: m, cls: 'del', tag: '지워짐' };
      const fields = ['text', 'done'].filter(k => a[k] !== m[k]);
      if (fields.length) return { memo: a, cls: 'chg', tag: '바뀜', fields };
      /* PUT·PATCH가 성공했지만 값이 같을 때: 처리 성공과 값 변화를 구분한다 */
      return a.id === changedId ? { memo: a, cls: 'same', tag: '처리됨 · 값 그대로' } : { memo: a, cls: '', tag: '' };
    });
    after.memos.filter(a => !before.memos.some(m => m.id === a.id)).forEach(a => rows.push({ memo: a, cls: 'new', tag: '새로 생김' }));
    return rows;
  }

  /* ── 예시 요청 (기준표 11행 + 확인 사례 3) ───────────── */
  const PRESETS = [
    ['GET', '/memos', {}], ['GET', '/memos/1', {}], ['GET', '/memos/99', {}],
    ['POST', '/memos', { text: 'PR 전에 How to Test 확인' }], ['POST', '/memos', { text: '' }],
    ['PUT', '/memos/1', { text: '실습 메모 (수정)', done: true }], ['PUT', '/memos/1', { done: true }],
    ['PATCH', '/memos/2', { done: true }], ['DELETE', '/memos/2', {}], ['DELETE', '/memos', {}],
    ['GET', '/memo/1', {}], ['POST', '/memos/1', { text: '번호 주소에 POST' }],
    ['POST', '/memos', { text: 'done도 보내 보기', done: true }], ['POST', '/memos/1000000', { text: '큰 번호 주소' }],
  ];
  const CRUD = { GET: '읽기', POST: '만들기', PUT: '고치기', PATCH: '고치기', DELETE: '지우기' };
  const $ = id => document.getElementById(id);
  let store = initialStore(), method = 'GET', last = null;

  function payload() {
    if (!['POST', 'PUT', 'PATCH'].includes(method)) return undefined;
    const p = {};
    if ($('incText').checked) p.text = $('text').value;
    if ($('incDone').checked) p.done = $('done').value === 'true';
    return p;
  }
  function renderRequest() {
    document.querySelectorAll('#methods button').forEach(b => { const on = b.dataset.m === method; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    $('postnote').hidden = method !== 'POST';
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(method);
    $('bodyf').hidden = !hasBody; $('nobody').hidden = hasBody;
    $('text').disabled = !$('incText').checked; $('done').disabled = !$('incDone').checked;
    const p = payload();
    $('preview').textContent = `${method} ${$('addr').value.trim() || '(주소 없음)'}` + (p ? '\nContent-Type: application/json\n\n' + JSON.stringify(p, null, 2) : '\n(본문 없음)');
  }
  function memoCard(m, cls, tag, fields = []) {
    const hl = (k, v) => fields.includes(k) ? `<span class="hlf">${v}</span>` : v;
    return `<div class="mc ${cls}">${tag ? `<span class="tag2">${tag}</span>` : ''}<span class="id">${m.id}</span><span class="tx">${hl('text', esc(m.text))}</span> <span class="dn">done: ${hl('done', String(m.done))}</span></div>`;
  }
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function renderResult(before) {
    const after = store;
    $('beforeCol').innerHTML = (before || after).memos.map(m => memoCard(m, '', '')).join('') + `<div class="nextid">다음 ID ${(before || after).nextId}</div>`;
    if (!last) {
      $('afterCol').innerHTML = '<p class="nobody">요청을 보내면 여기에 결과가 나온다.</p>';
      $('steps').innerHTML = STEPS.map((s, i) => `<li class="skip"><span class="mk">${i + 1}</span><span>${s}</span></li>`).join('');
      $('status').className = 'statusline idle'; $('status').textContent = '응답 대기';
      $('hdrs').textContent = ''; $('rbody').textContent = ''; $('crud').textContent = ''; $('crud').hidden = true;
      $('summary').textContent = `요청 보내기 전 · 초기 메모 ${after.memos.length}개`;
      $('quick').textContent = ''; $('sent').textContent = '';
      return;
    }
    const rows = diffStores(before, after, last.res.changed && last.res.changed.id);
    $('afterCol').innerHTML = rows.map(r => memoCard(r.memo, r.cls, r.tag, r.fields)).join('') + `<div class="nextid">다음 ID ${after.nextId}</div>`;
    const tr = trace(last.res, last.method, last.payload);
    $('sent').textContent = `보낸 요청 · ${last.method} ${last.addr || '(주소 없음)'}` + (last.payload ? ' ' + JSON.stringify(last.payload) : '');
    $('steps').innerHTML = STEPS.map((s, i) => {
      const st = tr[i], kind = Array.isArray(st) ? st[0] : st, why = Array.isArray(st) ? st[1] : '';
      const mk = { ok: '✓', fail: '✕', skip: '—', na: '·' }[kind];
      return `<li class="${kind === 'na' ? 'skip' : kind}"><span class="mk">${mk}</span><span>${s}${why ? `<span class="${kind === 'fail' ? 'why' : ''}" style="${kind === 'fail' ? '' : 'display:block;color:var(--faint);font-size:.8rem'}">${esc(why)}</span>` : ''}</span></li>`;
    }).join('');
    const ok = last.res.status < 300;
    $('status').className = 'statusline ' + (ok ? 'ok' : 'bad');
    $('status').textContent = `${last.res.status} ${statusText[last.res.status]}`;
    $('hdrs').textContent = Object.entries(last.res.headers).map(([k, v]) => `${k}: ${v}`).join('\n') || '(헤더 없음)';
    $('rbody').textContent = last.res.body === null ? '(본문 없음)' : JSON.stringify(last.res.body, null, 2);
    $('crud').hidden = false;
    $('crud').textContent = 'CRUD · ' + (last.res.status === 405 || last.res.unknownPath ? '해당 없음' : CRUD[last.method]);
    const changeNote = rows.filter(r => r.tag).map(r => `메모 ${r.memo.id} ${r.tag}`).join(', ') || '저장소 변화 없음';
    $('summary').textContent = `${last.method} ${last.addr} → ${last.res.status} ${statusText[last.res.status]} · ${changeNote}`;
    $('quick').textContent = `마지막 응답 · ${last.method} ${last.addr} → ${last.res.status} ${statusText[last.res.status]} · ${changeNote}`;
  }
  function applyPreset(i) {
    const [m, a, p] = PRESETS[i];
    method = m; $('addr').value = a;
    $('incText').checked = p.text !== undefined; $('text').value = p.text ?? '';
    $('incDone').checked = p.done !== undefined; $('done').value = String(p.done ?? false);
    renderRequest();
  }
  function doSend() {
    const before = store, addr = $('addr').value;
    const res = send(store, method, addr, payload());
    store = res.store; last = { res, method, addr: addr.trim(), payload: payload() };
    renderResult(before);
  }
  window.addEventListener('DOMContentLoaded', () => {
    $('preset').innerHTML = PRESETS.map(([m, a, p], i) => `<option value="${i}">${m} ${a}${Object.keys(p).length ? ' ' + JSON.stringify(p) : ''}</option>`).join('');
    $('preset').addEventListener('change', e => applyPreset(Number(e.target.value)));
    $('methods').innerHTML = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(m => `<button type="button" role="radio" data-m="${m}" class="m-${m === 'DELETE' ? 'del' : m.toLowerCase()}">${m}</button>`).join('');
    $('methods').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { method = b.dataset.m; renderRequest(); } });
    /* 라디오 그룹 키보드: 선택된 메서드만 탭 순서, 화살표로 이동하며 선택 */
    $('methods').addEventListener('keydown', e => {
      const ms = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault(); method = ms[(ms.indexOf(method) + d + ms.length) % ms.length]; renderRequest();
      $('methods').querySelector(`[data-m="${method}"]`).focus();
    });
    ['addr', 'text', 'done', 'incText', 'incDone'].forEach(id => $(id).addEventListener('input', renderRequest));
    ['incText', 'incDone', 'done'].forEach(id => $(id).addEventListener('change', renderRequest));
    $('sendBtn').addEventListener('click', doSend);
    $('resetBtn').addEventListener('click', () => { store = initialStore(); last = null; $('preset').value = '0'; applyPreset(0); renderResult(null); });
    /* 검토용: #case=n 이면 그 예시를 고르고, #run=a,b 이면 그 예시들을 차례로 보낸다 */
    const runs = (MOCK.hash.get('run') || '').split(',').filter(Boolean).map(Number);
    const c = Number(MOCK.hash.get('case') || (runs.length ? runs[runs.length - 1] : 3));
    if (runs.length) { runs.forEach(i => { applyPreset(i); doSend(); }); } else { store = initialStore(); renderResult(null); }
    $('preset').value = String(c); applyPreset(c);
    if (!runs.length) renderResult(null);
  });
})();
