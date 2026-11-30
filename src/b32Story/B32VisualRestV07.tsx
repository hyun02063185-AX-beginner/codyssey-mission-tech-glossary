import { useState } from 'react';
import { endpoint } from './B32IntegratedApiFigures';
import { goalTexts } from './learningV07';
import { parseGfmTable } from './parseStoryboardV04';
import type { CrudLesson } from './parseQuestsV06';
import { crudExample, initialStore, memoPath, memoTargets, methods, runCrud, statusText, type Method, type Target } from './restCrudV06';
import { Choice, Flow, Inline, Sample, VisualCard } from './B32VisualPartsV07';

export function ClientServer() {
  return <>
    <blockquote><Inline>{goalTexts[0].split('하고')[0] + '하고…'}</Inline></blockquote>
    <div className="v07-cards">
      <VisualCard title="우리가 만든 API 클라이언트" tone="python"><code>main.py · ai_client.py · urllib.request</code></VisualCard>
      <VisualCard title="코디세이가 운영하는 API 서버" tone="ai"><code>{endpoint}</code><p>내부 프레임워크·구조 미확인</p></VisualCard>
    </div>
    <Flow from="클라이언트" to="서버">요청 → · ← 응답</Flow>
    <p>사실 · 우리는 요청을 보내는 쪽</p>
    <p>미확인 · 서버 구조와 REST 제약 충족 · 추정: 목표의 “REST API”는 HTTP+JSON 웹 API를 넓게 가리켰을 수 있습니다.</p>
  </>;
}

export function ApiLayers({ table }: { table?: string }) {
  const rows = (table && parseGfmTable(table)?.slice(1)) || [];
  return <div className="v07-cards v07-three">
    {rows.map(([name, description, category, inMission]) =>
      <VisualCard key={name} title={`${category} · ${name}`} tone={name === 'REST' ? 'ai' : name === 'CRUD' ? 'git' : undefined}>
        <p><Inline>{description}</Inline></p><small>B3-2 · <Inline>{inMission}</Inline></small></VisualCard>)}
  </div>;
}

const actions: Record<Method, string> = { GET: '읽기', POST: '만들기', PUT: '고치기', PATCH: '고치기', DELETE: '지우기' };
export function Crud({ lesson }: { lesson: CrudLesson }) {
  const [store, setStore] = useState(() => initialStore(lesson));
  const [method, setMethod] = useState<Method>('GET');
  const [target, setTarget] = useState<Target>('collection');
  const [includeText, setIncludeText] = useState(false);
  const [includeDone, setIncludeDone] = useState(false);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const [last, setLast] = useState<{ response: ReturnType<typeof runCrud>; request: string; action: string; payload?: { text?: string; done?: boolean } }>();
  function select(next: Method) {
    const example = lesson.rows.map(([request]) => crudExample(request)).find(example => example.method === next)!;
    setMethod(next);
    setTarget(example.target);
    setIncludeText(example.payload.text !== undefined);
    setIncludeDone(example.payload.done !== undefined);
    setText(example.payload.text ?? '');
    setDone(example.payload.done ?? false);
  }
  const canHaveBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
  const payload = canHaveBody ? { ...(includeText ? { text } : {}), ...(includeDone ? { done } : {}) } : undefined;
  function send() {
    const response = runCrud(store, method, target, payload);
    setStore(response.store);
    setLast({ response, request: `${method} ${memoPath(target)}`, action: response.status === 405 ? '해당 없음' : actions[method], payload });
  }
  return <>
    <div className="v07-cards v07-crud-top">
      <VisualCard title="가상 요청" tone="python">
        <Choice label="HTTP 메서드" options={methods.map(value => ({ value, label: value }))} value={method}
          onChange={value => { if (value !== method) select(value); }}/>
        <label>대상 <select aria-label="자원 주소" value={target} onChange={event =>
          setTarget(event.target.value === 'collection' ? 'collection' : Number(event.target.value))}>
          <option value="collection">/memos</option>
          {memoTargets(store).map(id => <option key={id} value={id}>{memoPath(id)}{store.deleted.includes(id) ? ' · 삭제됨' : !store.memos.some(memo => memo.id === id) ? ' · 없는 메모' : ''}</option>)}
        </select></label>
        {canHaveBody && <fieldset><legend>본문 필드</legend>
          <div><label><input type="checkbox" checked={includeText} onChange={event => setIncludeText(event.target.checked)}/> text 포함</label>
            <label className="v07-sr" htmlFor="v07-crud-text">text 값</label><input id="v07-crud-text" type="text" value={text} disabled={!includeText} onChange={event => setText(event.target.value)}/></div>
          <div><label><input type="checkbox" checked={includeDone} onChange={event => setIncludeDone(event.target.checked)}/> done 포함</label>
            <select aria-label="done 값" value={String(done)} disabled={!includeDone} onChange={event => setDone(event.target.value === 'true')}>
              <option value="true">true</option><option value="false">false</option></select></div>
        </fieldset>}
        <p aria-label="보낼 요청 미리 보기"><code>{method} {memoPath(target)}{payload ? ' · ' + JSON.stringify(payload) : ''}</code></p>
        <div className="v07-actions"><button type="button" onClick={send}>가상 요청 보내기</button><button type="button" onClick={() => {
          setStore(initialStore(lesson)); select('GET'); setLast(undefined);
        }}>초기화</button></div>
      </VisualCard>
      <VisualCard title="가상 응답과 저장소 변화" tone="ai">
        <div data-visual-result role="status">
          {last ? <><strong>{last.response.status} {statusText[last.response.status]}</strong><p>{last.request} · {last.response.summary}</p>
            <span className="v07-chip">CRUD · {last.action}</span></> : <p>요청 보내기 전 · 초기 메모 {store.memos.length}개</p>}
        </div>
      </VisualCard>
    </div>
    <details className="v07-crud-record"><summary>요청 JSON · 응답 헤더와 본문 · 가상 저장소 표</summary>
      <div className="v07-cards">
        <VisualCard title="보낼 요청"><Sample label="보낼 JSON">{`${method} ${memoPath(target)}\n${payload ? JSON.stringify(payload, null, 2) : '(본문 없음)'}`}</Sample></VisualCard>
        <VisualCard title="마지막 응답"><p>{last?.request}</p>
          {last?.payload && <Sample label="실제로 보낸 JSON">{JSON.stringify(last.payload, null, 2)}</Sample>}
          <Sample label="응답 헤더">{last ? Object.entries(last.response.headers).map(([name, value]) => `${name}: ${value}`).join('\n') || '(헤더 없음)' : '응답 대기'}</Sample>
          <Sample label="응답 본문">{last ? last.response.body === null ? '(본문 없음)' : JSON.stringify(last.response.body, null, 2) : '응답 대기'}</Sample></VisualCard>
      </div>
      <div className="v07-table"><table aria-label="가상 메모 저장소"><thead><tr><th>ID</th><th>메모</th><th>done</th></tr></thead>
        <tbody>{store.memos.map(memo => <tr key={memo.id}><th scope="row">{memo.id}</th>
          <td>{memo.text} {last?.response.changed?.id === memo.id && <strong>{last.response.changed.label}</strong>}</td>
          <td>{String(memo.done)}</td></tr>)}</tbody></table></div>
    </details>
  </>;
}

export function StatusVsBody() {
  return <>
    <p><strong>번호의 뜻 · HTTP 표준</strong> · 어느 번호와 본문을 보낼지는 만드는 사람과 프레임워크가 정합니다.</p>
    <div className="v07-table"><table><thead><tr><th scope="col">상황</th><th scope="col">가상 메모 저장소</th><th scope="col">Express 예시</th><th scope="col">FastAPI 예시</th></tr></thead>
      <tbody><tr><th scope="row">없는 메모</th><td>404 <code>{'{"error": "not_found"}'}</code></td><td>404 <code>{'{"error": "not_found"}'}</code></td>
        <td>404 <code>{'{"detail": "not_found"}'}</code></td></tr>
        <tr><th scope="row">본문 검증 실패</th><td>400 <code>{'{"error": "validation_error", …}'}</code></td><td>개발자가 정함</td>
          <td>422 <code>{'{"detail": [ … ]}'}</code></td></tr></tbody></table></div>
    <p>실제 · B3-2가 2026-11-25에 받은 400의 본문은 JSON이 아닌 HTML 오류 페이지였습니다.</p>
  </>;
}

export function ProviderConsumer() {
  return <>
    <div className="v07-cards">
      <VisualCard title="API를 제공하는 서버" tone="ai"><p>Node.js 안에서 Express 앱이 <code>app.listen(3000)</code>으로 요청을 받습니다.</p>
        <p>Uvicorn(ASGI 서버)이 FastAPI 앱을 실행해 요청을 받습니다.</p></VisualCard>
      <VisualCard title="교육용 메모 API 클라이언트" tone="python"><code>urllib.request · GET /memos/1</code><p>← <code>{'200 {"id": 1, …}'}</code></p></VisualCard>
    </div>
    <p><strong>실제 B3-2 · API 클라이언트</strong> · <code>POST /v1/chat/completions</code></p>
    <p>API 서버 개발은 이 미션의 범위 밖 · 코디세이 API의 프레임워크는 미확인</p>
  </>;
}
