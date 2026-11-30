import { useId, useState } from 'react';
import Markdown from './B32MarkdownV04';
import { originalTable } from './B32IntegratedStory';
import { Simulation } from './B32FiguresV05';
import type { CrudLesson } from './parseQuestsV06';
import { crudExample, initialStore, memoPath, memoTargets, methods, runCrud, statusText, type Method, type Payload, type Target } from './restCrudV06';

const crudNames = { GET: '읽기', POST: '만들기', PUT: '고치기', PATCH: '고치기', DELETE: '지우기' };

export default function B32RestCrudV06({ lesson }: { lesson: CrudLesson }) {
  const doneLabel = useId();
  const [initialRequest, ...cases] = lesson.rows.map(([label]) => crudExample(label));
  const [store, setStore] = useState(() => initialStore(lesson));
  const [method, setMethod] = useState<Method>(initialRequest.method);
  const [target, setTarget] = useState<Target>(initialRequest.target);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const [includeText, setIncludeText] = useState(false);
  const [includeDone, setIncludeDone] = useState(false);
  const [last, setLast] = useState<{ result: ReturnType<typeof runCrud>; request: string; payload?: Payload; method: Method }>();
  const hasBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
  const payload = hasBody ? { ...(includeText && { text }), ...(includeDone && { done }) } : undefined;

  function choose(next: Method) {
    const example = next === initialRequest.method ? initialRequest : cases.find(example => example.method === next)!;
    setMethod(next);
    setTarget(example.target);
    setText(example.payload.text ?? '');
    setDone(example.payload.done ?? false);
    setIncludeText(example.payload.text !== undefined);
    setIncludeDone(example.payload.done !== undefined);
  }

  function send() {
    const result = runCrud(store, method, target, payload);
    setStore(result.store);
    setLast({ result, method, request: `${method} ${memoPath(target)}`, payload });
  }

  function reset() {
    setStore(initialStore(lesson));
    choose(initialRequest.method);
    setLast(undefined);
  }

  return <Simulation id="I13" title="REST CRUD · 가상 메모 저장소" state={method}>
    <div className="b32-crud">
      <p>교육용 시뮬레이션 · 브라우저 안의 가상 저장소 · 실제 서버·네트워크 요청 없음</p>
      <div role="group" aria-label="HTTP 메서드" className="b32-v06-controls">
        {methods.map(option => <button key={option} type="button" aria-pressed={method === option}
          onClick={() => { if (method !== option) choose(option); }}>{option}</button>)}
      </div>
      <label>자원 주소 <select value={target} onChange={event => setTarget(event.target.value === 'collection' ? 'collection' : Number(event.target.value))}>
        <option value="collection">/memos</option>
        {memoTargets(store).map(id => <option key={id} value={id}>
          {memoPath(id)}{store.deleted.includes(id) ? ' · 삭제됨' : !store.memos.some(memo => memo.id === id) ? ' · 없는 메모' : ''}
        </option>)}
      </select></label>
      {hasBody && <fieldset>
        <legend>본문 필드</legend>
        <label><input type="checkbox" checked={includeText} onChange={event => setIncludeText(event.target.checked)}/> text 포함</label>
        <label>text <input type="text" value={text} disabled={!includeText} onChange={event => setText(event.target.value)}/></label>
        <label><input type="checkbox" checked={includeDone} onChange={event => setIncludeDone(event.target.checked)}/> done 포함</label>
        <label><span id={doneLabel}>done</span> <select aria-labelledby={doneLabel} value={String(done)} disabled={!includeDone} onChange={event => setDone(event.target.value === 'true')}>
          <option value="true">true</option><option value="false">false</option>
        </select></label>
      </fieldset>}
      <section aria-label="보낼 요청">
        <h4>보낼 요청</h4>
        <code>{method} {memoPath(target)}</code>
        <pre>{payload ? JSON.stringify(payload, null, 2) : '(본문 없음)'}</pre>
      </section>
      <div className="b32-v06-controls"><button type="button" onClick={send}>가상 요청 보내기</button><button type="button" onClick={reset}>초기화</button></div>
      <p aria-live="polite" aria-atomic="true" className="b32-crud-status">{last
        ? `${last.request} · ${last.result.status} ${statusText[last.result.status]} · ${last.result.summary}`
        : null}</p>
      {last && <section aria-label="가상 응답">
        <h4>{last.result.status} {statusText[last.result.status]}</h4>
        <p>보낸 요청 <code>{last.request}</code></p>
        {last.payload && <pre>{JSON.stringify(last.payload, null, 2)}</pre>}
        <pre aria-label="응답 헤더">{Object.entries(last.result.headers).map(([name, value]) => `${name}: ${value}`).join('\n') || '(헤더 없음)'}</pre>
        <pre aria-label="응답 본문">{last.result.body === null ? '(본문 없음)' : JSON.stringify(last.result.body, null, 2)}</pre>
      </section>}
      <section aria-label="가상 메모 저장소">
        <h4>가상 메모 저장소 ({last ? '요청 후' : '초기 상태'})</h4>
        <table><thead><tr><th scope="col">ID</th><th scope="col">메모</th><th scope="col">done</th></tr></thead>
          <tbody>{store.memos.map(memo => <tr key={memo.id}><th scope="row">{memo.id}</th>
            <td>{memo.text} {last?.result.changed?.id === memo.id && <strong>{last.result.changed.label}</strong>}</td><td>{String(memo.done)}</td></tr>)}</tbody>
        </table>
        {last && <p>CRUD · {last.result.status === 405 ? '해당 없음' : crudNames[last.method]}</p>}
      </section>
      <p>응답 본문 모양과 상태 코드 선택은 이 시뮬레이션의 설계(교육용 예시)</p>
      <p>FastAPI는 요청 검증 실패에 기본으로 422를 씁니다. 같은 상황에도 API마다 다른 코드를 고를 수 있습니다.</p>
      <p>B3-2가 보내는 요청 <code>POST https://copa.codyssey.kr/v1/chat/completions</code>. 여기서는 답글 생성을 요청합니다(서버 내부 동작 미확인).</p>
      <details><summary>예제 요청과 결과 표</summary><Markdown>{lesson.rules}</Markdown>{originalTable(lesson.table)}<Markdown>{lesson.resetNote}</Markdown></details>
    </div>
  </Simulation>;
}
