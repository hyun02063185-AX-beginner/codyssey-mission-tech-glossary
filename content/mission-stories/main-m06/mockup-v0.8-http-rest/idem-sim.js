/* 장면 4 시안 — 반복 요청 비교. 상태 전이는 src/b32Story/restCrudV06.ts의 runCrud(장면 7과 같은 승인본)를 그대로 옮긴 검토용 사본.
   아래 "사본" 블록은 ../mockup-v0.8-rest/rest-sim.js의 같은 블록과 글자 하나까지 같아야 한다(캡처 스크립트가 비교). 외부 요청 없음.
   웹 구현에서는 TS 원본을 import하고, 이 파일의 화면 층(반복 · 1회 뒤 상태 비교 · 응답 기록)만 새로 만든다. */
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
  /* ── 사본 끝 ─────────────────────────────────────────── */

  /* ── 화면 층: 같은 요청을 반복해 보내고, 1회 뒤 상태와 지금 상태 · 응답들을 비교한다 ── */
  const CASES = [
    { key: 'post', m: 'POST', path: '/memos', target: 'collection', payload: { text: 'PR 전에 How to Test 확인' }, safe: false, idem: false,
      intent: '새 메모를 하나 만들어 달라' },
    { key: 'put', m: 'PUT', path: '/memos/1', target: 1, payload: { text: '실습 메모 (수정)', done: true }, safe: false, idem: true,
      intent: '메모 1을 통째로 이 상태로 만들어 달라' },
    { key: 'delete', m: 'DELETE', path: '/memos/2', target: 2, payload: undefined, safe: false, idem: true,
      intent: '메모 2를 없애 달라' },
    { key: 'get', m: 'GET', path: '/memos/1', target: 1, payload: undefined, safe: true, idem: true,
      intent: '메모 1을 보여 달라 (바꾸려는 요청이 아님)' },
  ];
  const cls = m => 'm-' + (m === 'DELETE' ? 'del' : m.toLowerCase());
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const memosKey = st => JSON.stringify(st.memos);
  const resKey = r => JSON.stringify([r.status, r.headers, r.body]);
  const state = {};

  function card(c) {
    return `<article class="rcard" id="c-${c.key}" aria-labelledby="h-${c.key}">
      <h3 id="h-${c.key}"><span class="${cls(c.m)}">${c.m}</span> ${c.path}</h3>
      <p class="intent">의도 · ${c.intent}${c.payload ? `<br><code>${esc(JSON.stringify(c.payload))}</code>` : ''}</p>
      <div class="props"><span class="prop ${c.safe ? 'y' : 'n'}">안전 ${c.safe ? '✓' : '✕'}</span><span class="prop ${c.idem ? 'y' : 'n'}">멱등 ${c.idem ? '✓' : '✕'}</span><span class="prop n" style="background:transparent">표준의 정의</span></div>
      <div class="acts"><button type="button" class="send" data-k="${c.key}" data-a="send">한 번 더 보내기</button><button type="button" data-k="${c.key}" data-a="reset">처음 상태로</button></div>
      <span class="cnt2" id="n-${c.key}"></span>
      <span class="lbl2">응답 기록</span><ol class="rlog" id="log-${c.key}"></ol>
      <span class="lbl2">지금 저장소 (처음 상태와 비교)</span><div class="mini" id="st-${c.key}"></div>
      <span class="lbl2">1회 보낸 뒤 상태와 지금 상태</span><div class="verdict2 idle" id="v-${c.key}" aria-live="polite"></div>
    </article>`;
  }
  function render(c) {
    const s = state[c.key];
    document.getElementById(`n-${c.key}`).textContent = `보낸 횟수 ${s.log.length}`;
    const shown = s.log.slice(-5);
    document.getElementById(`log-${c.key}`).innerHTML = (s.log.length > 5 ? `<li class="more">… 앞의 ${s.log.length - 5}번 생략</li>` : '') +
      (s.log.length ? shown.map((r, i) => {
        const no = s.log.length - shown.length + i + 1;
        const extra = r.headers.Location ? ` · Location ${r.headers.Location}` : r.body === null ? ' · 본문 없음' : r.status >= 400 ? ` · ${r.body.error}` : '';
        return `<li class="${r.status < 300 ? 'ok' : 'bad'}">${no}번 → <span class="st2">${r.status} ${statusText[r.status]}</span>${extra}</li>`;
      }).join('') : '<li class="more">아직 보내지 않음</li>');
    const init = initialStore();
    const rows = init.memos.map(m => {
      const a = s.store.memos.find(x => x.id === m.id);
      if (!a) return `<div class="mc del"><span class="tag2">지워짐</span><span class="id">${m.id}</span><span class="tx">${esc(m.text)}</span></div>`;
      const ch = ['text', 'done'].filter(k => a[k] !== m[k]);
      return `<div class="mc ${ch.length ? 'chg' : ''}">${ch.length ? '<span class="tag2">바뀜</span>' : ''}<span class="id">${a.id}</span><span class="tx">${esc(a.text)}</span> <span class="dn">done: ${a.done}</span></div>`;
    }).concat(s.store.memos.filter(a => !init.memos.some(m => m.id === a.id)).map(a => `<div class="mc new"><span class="tag2">새로 생김</span><span class="id">${a.id}</span><span class="tx">${esc(a.text)}</span></div>`));
    document.getElementById(`st-${c.key}`).innerHTML = rows.join('');
    const v = document.getElementById(`v-${c.key}`);
    const lastRes = s.log.length ? `${s.log.length}번째 응답 ${s.log[s.log.length - 1].status} ${statusText[s.log[s.log.length - 1].status]}` : '';
    if (s.log.length < 2) { v.className = 'verdict2 idle'; v.textContent = s.log.length ? `${lastRes} · 한 번 더 보내면 1회 뒤 상태와 비교한다` : '아직 보내지 않음'; return; }
    const once = runCrud(initialStore(), c.m, c.target, c.payload);
    const sameState = memosKey(once.store) === memosKey(s.store);
    const sameRes = s.log.every(r => resKey(r) === resKey(s.log[0]));
    v.className = 'verdict2 ' + (sameState ? 'same' : 'diff');
    const added = s.store.memos.length - once.store.memos.length;
    v.textContent = (sameState ? `같음 · ${s.log.length}번 보내도 1번 보낸 효과와 같다` : `다름 · 1번 보냈을 때보다 메모가 ${added}개 더 있다`) +
      ` · 응답은 ${sameRes ? '매번 같음' : '서로 다름'} · ${lastRes}`;
  }
  function send(k) { const c = CASES.find(x => x.key === k), s = state[k]; const r = runCrud(s.store, c.m, c.target, c.payload); s.store = r.store; s.log.push(r); render(c); }
  function reset(k) { state[k] = { store: initialStore(), log: [] }; render(CASES.find(x => x.key === k)); }
  window.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('rep4');
    box.innerHTML = CASES.map(card).join('');
    CASES.forEach(c => reset(c.key));
    box.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; b.dataset.a === 'send' ? send(b.dataset.k) : reset(b.dataset.k); });
    /* 검토용: #run=post:3,put:3,delete:2,get:2 */
    (MOCK.hash.get('run') || '').split(',').filter(Boolean).forEach(p => { const [k, n] = p.split(':'); if (state[k]) for (let i = 0; i < Number(n || 1); i++) send(k); });
  });
  window.IDEM_TEST = { runCrud, initialStore };
})();
