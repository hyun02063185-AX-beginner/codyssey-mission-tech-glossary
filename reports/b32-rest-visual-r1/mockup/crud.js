// 검토용 시안 공용: src/b32Story/restCrudV06.ts 의 runCrud · initialStore · memoPath · memoTargets 사본 (규칙 변경 없음)
// verify-crud-port.mjs 가 원본과 대조한다.
// ── restCrudV06.ts 의 runCrud · memoPath · memoTargets 를 줄 단위로 옮김 (규칙 변경 없음) ──
const statusText = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed' };
const postError = 'text는 비어 있지 않은 글이어야 합니다.';
const putError = 'PUT은 text와 done을 모두 보내야 합니다.';
const lesson = { memos: [{ id: 1, text: '실습 메모: AI가 작성한 초안은 사람이 검토한다.', done: false }, { id: 2, text: '커밋 전에 git diff 확인', done: false }], nextId: 3 };
// 기준표에서 메서드별 첫 행 (crudExample 결과와 같음)
const examples = { GET: { target: 'collection', payload: {} }, POST: { target: 'collection', payload: { text: 'PR 전에 How to Test 확인' } },
  PUT: { target: 1, payload: { text: '실습 메모 (수정)', done: true } }, PATCH: { target: 2, payload: { done: true } }, DELETE: { target: 2, payload: {} } };
const actions = { GET: '읽기', POST: '만들기', PUT: '고치기', PATCH: '고치기', DELETE: '지우기' };
const initialStore = () => ({ memos: lesson.memos.map(m => ({ ...m })), deleted: [], nextId: lesson.nextId });
const memoPath = t => t === 'collection' ? '/memos' : `/memos/${t}`;
function runCrud(store, method, target, payload = {}) {
  const collection = target === 'collection';
  const memo = store.memos.find(m => m.id === target);
  const allowed = collection ? 'GET, POST' : 'GET, PUT, PATCH, DELETE';
  function response(status, body, summary, extra = {}) {
    return { store, status, headers: body === null ? {} : { 'Content-Type': 'application/json' }, body, summary, ...extra };
  }
  const invalid = message => response(400, { error: 'validation_error', message }, message);
  if (!allowed.split(', ').includes(method)) return response(405, { error: 'method_not_allowed' }, '이 자원에서 허용하지 않는 메서드', { headers: { 'Content-Type': 'application/json', Allow: allowed } });
  if (!collection && !memo) return response(404, { error: 'not_found' }, '메모 없음');
  if (method === 'GET') return response(200, collection ? store.memos : memo, '저장소 변화 없음');
  if (method === 'DELETE') return response(204, null, `메모 ${target} 삭제`, { store: { ...store, memos: store.memos.filter(m => m.id !== target), deleted: [...store.deleted, target] } });
  const text = payload.text, done = payload.done;
  if (method === 'POST') {
    if (typeof text !== 'string' || !text.trim()) return invalid(postError);
    const newMemo = { id: store.nextId, text, done: false };
    return response(201, newMemo, `메모 ${newMemo.id} 추가`, { store: { ...store, memos: [...store.memos, newMemo], nextId: store.nextId + 1 },
      headers: { 'Content-Type': 'application/json', Location: memoPath(newMemo.id) }, changed: { id: newMemo.id, label: '새로 생김' } });
  }
  if (method === 'PUT' && (typeof text !== 'string' || typeof done !== 'boolean')) return invalid(putError);
  if (text !== undefined && (typeof text !== 'string' || !text.trim())) return invalid(postError);
  if (done !== undefined && typeof done !== 'boolean') return invalid('done은 참 또는 거짓이어야 합니다.');
  if (text === undefined && done === undefined) return invalid('바꿀 필드를 하나 이상 보내야 합니다.');
  const updated = { ...memo, ...payload };
  const change = method === 'PUT' ? '전체 교체' : text === undefined ? 'done만 변경' : done === undefined ? 'text만 변경' : 'text와 done 변경';
  return response(200, updated, `메모 ${updated.id} · ${change}`, { store: { ...store, memos: store.memos.map(m => m.id === target ? updated : m) }, changed: { id: updated.id, label: '바뀜' } });
}
const memoTargets = s => [...new Set([...s.memos.map(m => m.id), ...s.deleted, 99])].sort((a, b) => a - b);

