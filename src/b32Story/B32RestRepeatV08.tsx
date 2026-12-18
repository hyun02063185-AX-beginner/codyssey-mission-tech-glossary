import { useId, useState } from 'react';
import { Inline } from './B32VisualPartsV07';
import { crudExample, initialStore, memoPath, runCrud, statusText } from './restCrudV06';
import type { CrudLesson } from './parseQuestsV06';
import { methodStyles, Property } from './B32RestControlsV08';

const repeatCases = [
  { method: 'POST', intent: '새 메모를 하나 만들어 달라', safe: false, idempotent: false },
  { method: 'PUT', intent: '메모 1을 통째로 이 상태로 만들어 달라', safe: false, idempotent: true },
  { method: 'DELETE', intent: '메모 2를 없애 달라', safe: false, idempotent: true },
  { method: 'GET', intent: '메모 1을 보여 달라 (바꾸려는 요청이 아님)', safe: true, idempotent: true },
] as const;

type Result = ReturnType<typeof runCrud>;
const responseKey = ({ status, headers, body }: Result) => JSON.stringify([status, headers, body]);

function RepeatCard({ lesson, example }: { lesson: CrudLesson; example: typeof repeatCases[number] }) {
  const headingId = useId();
  const [log, setLog] = useState<Result[]>([]);
  const { method, target, payload } = lesson.rows.map(([row]) => crudExample(row)).find(request =>
    request.method === example.method && (request.method !== 'GET' || request.target === 1))!;
  const initial = initialStore(lesson);
  const last = log.at(-1);
  const store = last?.store ?? initial;
  const count = log.length;
  const once = log[0];
  const sameState = once && JSON.stringify(once.store.memos) === JSON.stringify(store.memos);
  const sameResponse = once && log.every(response => responseKey(response) === responseKey(once));
  const shown = log.slice(-5);
  const lastLabel = last && `${count}번째 응답 ${last.status} ${statusText[last.status]}`;
  const effect = sameState ? `같음 · ${count}번 보내도 1번 보낸 효과와 같다`
    : `다름 · 1번 보냈을 때보다 메모가 ${store.memos.length - (once?.store.memos.length ?? 0)}개 더 있다`;
  const verdict = count > 1 ? `${effect} · 응답은 ${sameResponse ? '매번 같음' : '서로 다름'} · ${lastLabel}`
    : last ? `${lastLabel} · 한 번 더 보내면 1회 뒤 상태와 비교한다` : '아직 보내지 않음';
  const [verdictHead, ...verdictTail] = verdict.split(' · ');
  return <article className="rcard col" aria-labelledby={headingId} data-method={method}>
    <div className="cell"><h3 id={headingId}><span className={'m ' + methodStyles[method]}>{method}</span>{' '}{memoPath(target)}</h3></div>
    <div className="cell intent">{example.intent}{Object.keys(payload).length > 0 && <code>{JSON.stringify(payload)}</code>}</div>
    <div className="cell"><div className="props"><Property name="안전" yes={example.safe}/><Property name="멱등" yes={example.idempotent}/></div><span className="std">표준의 정의</span></div>
    <div className="cell acts">
      <button type="button" className="send" onClick={() =>
        setLog(previous => [...previous, runCrud(previous.at(-1)?.store ?? initial, method, target, payload)])}>한 번 더 보내기</button>
      <button type="button" onClick={() => setLog([])}>처음 상태로</button>
    </div>
    <div className="cell"><span className="mobile-label">보낸 횟수</span><span className="count cnt2" aria-label={`보낸 횟수 ${count}`}>{count}</span></div>
    <div className="cell"><span className="mobile-label">응답 기록</span><ol className="rlog" aria-label="응답 기록">
      {count > 5 && <li className="more">… 앞의 {count - 5}번 생략</li>}
      {!count && <li className="more">아직 보내지 않음</li>}
      {shown.map((response, i) => {
        const number = count - shown.length + i + 1;
        const extra = response.headers.Location ? 'Location ' + response.headers.Location
          : response.body === null ? '본문 없음'
          : 'error' in response.body ? response.body.error : '';
        return <li key={number}>{number}번 → <span className={response.status < 300 ? 'ok' : 'bad'}>{response.status} {statusText[response.status]}</span>
          {extra && <><br/><span className="ex">{' · ' + extra}</span></>}
        </li>;
      })}
    </ol></div>
    <div className="cell mini">
      <span className="mobile-label">지금 저장소 (처음과 비교)</span>
      {initial.memos.map(memo => {
        const current = store.memos.find(item => item.id === memo.id);
        const changed = current && (current.text !== memo.text || current.done !== memo.done);
        return <div className={current ? ('mc' + (changed ? ' chg' : '')) : 'mc del'} key={memo.id}>
          <span className="memo-value"><b>{memo.id}</b>{current?.text ?? memo.text}{current && ' · done: ' + String(current.done)}</span>
          {(!current || changed) && <span className="tag">{current ? '바뀜' : '지워짐'}</span>}
        </div>;
      })}
      {store.memos.filter(memo => !initial.memos.some(item => item.id === memo.id)).map(memo => <div className="mc new" key={memo.id}>
        <b>{memo.id}</b>{memo.text}<span className="tag">새로 생김</span>
      </div>)}
    </div>
    <div className={`cell verdict verdict2 ${count > 1 ? sameState ? 'same' : 'diff' : 'idle'}`}>
      <span className="mobile-label">1회 보낸 뒤 상태와 지금 상태</span>
      <div aria-live="polite" aria-atomic="true">{count > 1 ? <><span className="big">{verdictHead}</span><span className="sr">{' · '}</span>{verdictTail.join(' · ')}</> : verdict}</div>
    </div>
  </article>;
}

export function Repeat({ lesson, instruction }: { lesson: CrudLesson; instruction: string }) {
  return <div className="s4">
    <p className="badge"><span className="ev">교육용 시뮬레이션 · 카드마다 따로 있는 가상 메모 저장소(처음엔 메모 1 · 2) · 실제 서버 · 네트워크 요청 없음</span></p>
    <p className="how"><Inline>{instruction}</Inline></p>
    <div className="grid rep4"><div className="labels" aria-hidden="true"><span>요청</span><span>의도</span><span>성질</span><span>보내기</span><span>보낸 횟수</span><span>응답 기록</span><span>지금 저장소<br/>(처음과 비교)</span><span className="vrow-hint">1회 보낸 뒤 상태와<br/>지금 상태</span></div>{repeatCases.map(example => <RepeatCard example={example} lesson={lesson} key={example.method}/>)}</div>
    <div className="cautions">
      <p className="caution"><b>주의</b><span><b>멱등 ≠ 응답이 같음</b> · DELETE를 두 번 보내면 메모 2가 없는 상태는 같지만, 두 번째 응답은 404다. 멱등은 서버 상태에 대한 약속이다.</span></p>
      <p className="caution"><b>주의</b><span><b>안전 ≠ 보안</b> · GET은 자원을 바꾸려 하지 않는 안전한 메서드지만, 암호화되지 않은 연결로 비밀을 보내면 엿볼 수 있다. 보안은 HTTPS · 인증 같은 다른 장치가 맡는다.</span></p>
    </div>
  </div>;
}
