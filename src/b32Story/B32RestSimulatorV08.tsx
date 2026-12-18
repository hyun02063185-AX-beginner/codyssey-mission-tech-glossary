import { useId, useState } from 'react';
import type { CrudLesson } from './parseQuestsV06';
import { crudExample, initialStore, memoPath, memoTargets, methods, runCrud, statusText, type Method, type Target, type Payload } from './restCrudV06';
import { methodStyles } from './B32RestControlsV08';

const actions: Record<Method, string> = { GET: '읽기', POST: '만들기', PUT: '고치기', PATCH: '고치기', DELETE: '지우기' };

export default function RestSimulator({ lesson }: { lesson: CrudLesson }) {
  const textId = useId();
  const [store, setStore] = useState(() => initialStore(lesson));
  const [method, setMethod] = useState<Method>('GET');
  const [target, setTarget] = useState<Target>('collection');
  const [includeText, setIncludeText] = useState(false);
  const [includeDone, setIncludeDone] = useState(false);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const [last, setLast] = useState<{
    response: ReturnType<typeof runCrud>; before: typeof store; request: string; action: string; payload?: Payload;
  }>();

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
    setLast({ response, before: store, request: `${method} ${memoPath(target)}`, action: response.status === 405 ? '해당 없음' : actions[method], payload });
    setStore(response.store);
  }

  const response = last?.response;
  const changed = response?.changed;
  const oldMemo = last?.before.memos.find(memo => memo.id === changed?.id);
  const newMemo = store.memos.find(memo => memo.id === changed?.id);
  const sameValue = oldMemo && newMemo && oldMemo.text === newMemo.text && oldMemo.done === newMemo.done;
  const mark = sameValue ? '값 그대로' : changed?.label;
  const gone = response?.status === 204 ? last!.before.memos.filter(memo => !store.memos.some(item => item.id === memo.id)) : [];
  const sameStore = last && JSON.stringify(last.before.memos) === JSON.stringify(store.memos);
  const stamp = !last ? `초기 메모 ${store.memos.length}개`
    : sameStore ? (last.response.status < 300 && last.action !== '읽기' ? '요청은 성공 · 저장된 값은 그대로' : '저장소 변화 없음')
    : changed ? `메모 ${changed.id} ${mark}` : `메모 ${gone.map(memo => memo.id).join(', ')} 지워짐`;

  return <div className="s7">
    <p className="badge"><span className="ev">교육용 시뮬레이션 · 브라우저 안의 가상 메모 저장소 · 실제 서버·네트워크 요청 없음</span></p>
    <div className="ctl">
      <div className="grp"><span className="lbl">메서드</span><div className="seg" role="group" aria-label="HTTP 메서드">
        {methods.map(value => <button key={value} type="button" className={methodStyles[value]} aria-pressed={value === method}
          onClick={() => { if (value !== method) select(value); }}>{value}</button>)}
      </div></div>
      <label className="grp"><span className="lbl">대상</span><select aria-label="자원 주소" value={target}
        onChange={event => setTarget(event.target.value === 'collection' ? 'collection' : Number(event.target.value))}>
        <option value="collection">/memos</option>
        {memoTargets(store).map(id => <option key={id} value={id}>{memoPath(id)}{store.deleted.includes(id) ? ' · 삭제됨' : !store.memos.some(memo => memo.id === id) ? ' · 없는 메모' : ''}</option>)}
      </select></label>
      {canHaveBody && <div className="grp body-fields" role="group" aria-label="본문 필드">
        <span className="lbl">본문</span>
        <label className="chk"><input type="checkbox" aria-label="text 포함" checked={includeText} onChange={event => setIncludeText(event.target.checked)}/> text</label>
        <label className="sr" htmlFor={textId}>text 값</label>
        <input id={textId} type="text" value={text} disabled={!includeText} onChange={event => setText(event.target.value)}/>
        <label className="chk"><input type="checkbox" aria-label="done 포함" checked={includeDone} onChange={event => setIncludeDone(event.target.checked)}/> done</label>
        <select aria-label="done 값" value={String(done)} disabled={!includeDone} onChange={event => setDone(event.target.value === 'true')}>
          <option value="true">true</option><option value="false">false</option>
        </select>
      </div>}
      <div className="acts"><button type="button" className="send" onClick={send}>가상 요청 보내기</button>
        <button type="button" onClick={() => { setStore(initialStore(lesson)); select('GET'); setLast(undefined); }}>초기화</button></div>
    </div>
    <div className="run">
      <section className="col req" aria-label="보낼 요청"><h3>보낼 요청<small>지금 고른 메서드 · 대상 · 본문</small></h3>
        <pre aria-label="보낼 요청 미리 보기"><span className="reqline"><span className={methodStyles[method]}>{method}</span> {memoPath(target)}</span>{'\n'}{payload ? JSON.stringify(payload, null, 2) : '(본문 없음)'}</pre>
      </section>
      <div className="hop"><b aria-hidden="true">→</b>가상 서버가<br/>차례로 검사</div>
      <div className="out">
        <p className="forkcap">검사 결과 하나가 두 곳에 나타난다 · 응답으로 알리고, 성공한 변경은 저장소에 반영</p>
        <div className="verdict" data-visual-result role="status" aria-live="polite" aria-atomic="true">
          <div><span className="k">응답 상태</span><strong className={'status ' + (response ? response.status < 300 ? 'ok' : 'bad' : 'idle')}>{response ? `${response.status} ${statusText[response.status]}` : '요청 보내기 전'}</strong></div>
          <div><span className="k">저장소</span><p className={'stamp ' + (last ? sameStore ? 'same' : 'diff' : 'idle')}>{stamp}</p></div>
        </div>
        <section className="col res" aria-label="마지막 응답">
          <h3>응답<small>{last ? `${last.request}${last.payload ? ' · ' + JSON.stringify(last.payload) : ''} 에 대한 응답` : '아직 보내지 않음'}</small></h3>
          {last ? <><p className="sum">{last.request} · {sameValue ? `메모 ${changed!.id} · 값 그대로` : last.response.summary}</p><span className="crud">CRUD · {last.action}</span></>
            : <p className="sum">초기 메모 {store.memos.length}개</p>}
          <span className="smalllbl">응답 헤더</span><pre aria-label="응답 헤더">{response ? Object.entries(response.headers).map(([name, value]) => `${name}: ${value}`).join('\n') || '(헤더 없음)' : '응답 대기'}</pre>
          <span className="smalllbl">응답 본문</span><pre aria-label="응답 본문">{response ? response.body === null ? '(본문 없음)' : JSON.stringify(response.body, null, 2) : '응답 대기'}</pre>
        </section>
        <section className="col store" aria-label="가상 메모 저장소">
          <h3>가상 저장소<small>{last ? '마지막 요청 후' : '요청 보내기 전 · 초기 메모'}</small></h3>
          <table aria-label="가상 메모 저장소"><thead><tr><th scope="col">ID</th><th scope="col">메모</th><th scope="col">done</th></tr></thead>
            <tbody>{store.memos.map(memo => <tr key={memo.id} className={changed?.id === memo.id ? mark === '새로 생김' ? 'new' : sameValue ? '' : 'chg' : undefined}>
              <th scope="row">{memo.id}</th><td>{memo.text}{changed?.id === memo.id && <span className="mark">{mark}</span>}</td><td className="dn">{String(memo.done)}</td>
            </tr>)}{gone.map(memo => <tr key={memo.id} className="gone"><th scope="row"><s>{memo.id}</s></th>
              <td><s>{memo.text}</s><span className="mark">지워짐</span></td><td className="dn"><s>{String(memo.done)}</s></td></tr>)}</tbody>
          </table>
        </section>
      </div>
    </div>
  </div>;
}
