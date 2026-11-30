import type { CrudLesson, Memo } from './parseQuestsV06';

export const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
export type Method = typeof methods[number];
export type Payload = Partial<Pick<Memo, 'text' | 'done'>>;
export type Target = number | 'collection';
type Store = { memos: Memo[]; nextId: number; deleted: number[] };
export const statusText = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed' };
type Response = {
  store: Store; status: keyof typeof statusText; headers: Record<string, string>; body: Memo | Memo[] | { error: string; message?: string } | null;
  changed?: { id: number; label: string };
  summary: string;
};
export const postError = 'text는 비어 있지 않은 글이어야 합니다.';
export const putError = 'PUT은 text와 done을 모두 보내야 합니다.';

export function initialStore(lesson: CrudLesson): Store {
  return { memos: lesson.memos.map(memo => ({ ...memo })), deleted: [], nextId: lesson.nextId };
}

export function memoPath(target: Target) {
  return target === 'collection' ? '/memos' : `/memos/${target}`;
}

export function runCrud(store: Store, method: Method, target: Target, payload: Payload = {}): Response {
  const collection = target === 'collection';
  const memo = store.memos.find(memo => memo.id === target);
  const allowed = collection ? 'GET, POST' : 'GET, PUT, PATCH, DELETE';

  function response(status: Response['status'], body: Response['body'], summary: string, extra: Partial<Response> = {}): Response {
    return { store, status, headers: body === null ? {} : { 'Content-Type': 'application/json' }, body, summary, ...extra };
  }
  function invalid(message: string) {
    return response(400, { error: 'validation_error', message }, message);
  }
  if (!allowed.split(', ').includes(method)) {
    return response(405, { error: 'method_not_allowed' }, '이 자원에서 허용하지 않는 메서드', {
      headers: { 'Content-Type': 'application/json', Allow: allowed },
    });
  }
  if (!collection && !memo) return response(404, { error: 'not_found' }, '메모 없음');
  if (method === 'GET') return response(200, collection ? store.memos : memo!, '저장소 변화 없음');
  if (method === 'DELETE') return response(204, null, `메모 ${target} 삭제`, {
    store: { ...store, memos: store.memos.filter(memo => memo.id !== target), deleted: [...store.deleted, target as number] },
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
  const updated = { ...memo!, ...payload };
  const change = method === 'PUT' ? '전체 교체' : text === undefined ? 'done만 변경' : done === undefined ? 'text만 변경' : 'text와 done 변경';
  return response(200, updated, `메모 ${updated.id} · ${change}`, {
    store: { ...store, memos: store.memos.map(memo => memo.id === target ? updated : memo) },
    changed: { id: updated.id, label: '바뀜' },
  });
}

export function crudExample(row: string) {
  const match = /`(GET|POST|PUT|PATCH|DELETE) \/memos(?:\/(\d+))?`(?: 본문 `(.*?)`)?/.exec(row);
  if (!match) throw new Error(`I13 요청 예시를 읽을 수 없습니다: ${row}`);
  const [, method, id, payload] = match;
  return { method: method as Method, target: id ? Number(id) : 'collection' as const, payload: payload ? JSON.parse(payload) as Payload : {} };
}

export function memoTargets(store: Store) {
  return [...new Set([...store.memos.map(memo => memo.id), ...store.deleted, 99])].sort((left, right) => left - right);
}
