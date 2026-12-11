import { Fragment, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ClientServer, CrudConcepts, CrudExamples, PostComparison, ResourceAddress } from './B32HttpRestFiguresV08';
import { messageParts, methodDiagrams } from './httpRestVisualDataV08';
import { Crud } from './B32VisualRestV07';
import { Inline } from './B32VisualPartsV07';
import Markdown from './B32MarkdownV04';
import { crudExample, initialStore, memoPath, runCrud, statusText, type Method } from './restCrudV06';
import type { CrudLesson } from './parseQuestsV06';
import type { LearningSlide, PrerequisiteCopy } from './parseLearningV08';

const methodStyles: Record<string, string> = {
  GET: 'm-get', POST: 'm-post', PUT: 'm-put', PATCH: 'm-patch', DELETE: 'm-del',
  HEAD: 'm-get', OPTIONS: 'm-get', CONNECT: 'm-post', TRACE: 'm-get',
};

function RadioChoices({ label, options, active, select, className, groupLabels }: {
  label: string; options: ReactNode[]; active: number; select: (index: number) => void; className: string;
  groupLabels?: Record<number, string>;
}) {
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const offset = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1
      : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 0;
    if (!offset) return;
    event.preventDefault();
    const next = (active + offset + options.length) % options.length;
    select(next);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
  return <div className={className} role="radiogroup" aria-label={label} onKeyDown={move}>
    {options.map((option, index) => <Fragment key={index}>
      {groupLabels?.[index] && <span className="grp">{groupLabels[index]}</span>}
      <button type="button" role="radio" aria-checked={index === active} tabIndex={index === active ? 0 : -1}
        onClick={() => select(index)}>{option}</button>
    </Fragment>)}
  </div>;
}

function Message() {
  const [index, select] = useState(0);
  const [part, label, note] = messageParts[index];
  const highlight = (classes: string, ids: string) => classes + (ids.includes(part) ? ' on' : '');
  const header = (text: string, ids = 'h') =>
    <div className={highlight('ln', ids)}><span className="lab">헤더</span><code className="p-h">{text}</code></div>;
  const body = (text: string) => <>
    <div className={highlight('ln blank', 'hb')}><span className="lab"/><code/></div>
    <div className={highlight('ln', 'b')}><span className="lab">본문</span><code className="p-b">{text}</code></div>
  </>;
  return <>
    <RadioChoices className="partpick" label="강조할 부분" options={messageParts.map(([, name]) => name)} active={index} select={select}/>
    <div className="msg2">
      <div className="msgcard msgcard-request"><h3>요청 · 클라이언트 → 서버</h3>
        <div className="raw" role="group" aria-label="HTTP 요청 메시지">
          <div className="ln"><span className="lab">시작 줄</span><code>
            <span className={highlight('p-m', 'm')} data-p="m">POST</span>{' '}
            <span className={highlight('p-t', 't')} data-p="t">/memos</span>{' '}<span className="p-v">HTTP/1.1</span>
          </code></div>
          {header('Host: memo.example', 'ht')}
          {header('Content-Type: application/json')}
          {header('Content-Length: 40')}
          {body('{"text": "PR 전에 How to Test 확인"}')}
        </div>
      </div>
      <div className="mid"><b aria-hidden="true">⇄</b>요청 하나에<br/>{' '}최종 응답 하나</div>
      <div className="msgcard msgcard-response"><h3>응답 · 서버 → 클라이언트</h3>
        <div className="raw" role="group" aria-label="HTTP 응답 메시지">
          <div className="ln"><span className="lab">상태 줄</span><code><span className="p-v">HTTP/1.1</span>{' '}
            <span className={highlight('p-s', 's')} data-p="s">201 Created</span>
          </code></div>
          {header('Content-Type: application/json')}
          {header('Location: /memos/3')}
          {header('Content-Length: 64')}
          {body('{"id": 3, "text": "PR 전에 How to Test 확인", "done": false}')}
        </div>
      </div>
    </div>
    <p className="partnote" aria-live="polite"><b>{label}</b> · {note}</p>
  </>;
}

function Property({ name, yes }: { name: string; yes: boolean }) {
  return <span className={yes ? 'prop y' : 'prop n'}>{name} {yes ? '✓' : '✕'}</span>;
}

function Methods({ data }: { data: NonNullable<PrerequisiteCopy['methods']> }) {
  const [index, select] = useState(0);
  const method = data.entries[index];
  return <>
    <RadioChoices className="m9" label="메서드 고르기" active={index} select={select}
      groupLabels={{ 0: '자주 쓰는 다섯', 5: '특별한 목적의 넷' }}
      options={data.entries.map(item => <>
        <span className={'mn ' + methodStyles[item.name]}>{item.name}</span><span className="md"><Inline>{item.short}</Inline></span>
      </>)}/>
    <div className="mdetail" aria-live="polite">
      <div>
        <h3 className={methodStyles[method.name]}>{method.name}</h3>
        <p className="fn"><Inline>{method.purpose}</Inline></p>
        <div className="props"><Property name="안전" yes={method.safe === '예'}/><Property name="멱등" yes={method.idempotent === '예'}/></div>
        <p className="src2">정의 · <Inline>{method.source}</Inline> · 안전 · 멱등은 장면 4</p>
      </div>
      <div className="diag" role="group" aria-label={method.name + ' 동작 그림'}>
        {methodDiagrams[method.name].map((row, rowIndex) => <div className={row.length === 5 ? 'dg-row four' : 'dg-row'} key={rowIndex}>
          {row.map(([className, text], cell) => <span className={className || undefined} key={cell}>{text}</span>)}
        </div>)}
        <p className="dg-cap"><Inline>{method.diagram}</Inline></p>
      </div>
    </div>
    <div className="notes4">{data.notes.map((note, i) => <div className={i === 0 ? 'nt warn' : 'nt'} key={note}><Markdown>{note}</Markdown></div>)}</div>
    <div className="band"><Inline>{data.strip}</Inline></div>
  </>;
}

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
  return <article className="rcard" aria-labelledby={headingId} data-method={method}>
    <h3 id={headingId}><span className={methodStyles[method]}>{method}</span> {memoPath(target)}</h3>
    <p className="intent">의도 · {example.intent}{Object.keys(payload).length > 0 && <><br/><code>{JSON.stringify(payload)}</code></>}</p>
    <div className="props"><Property name="안전" yes={example.safe}/><Property name="멱등" yes={example.idempotent}/><span className="prop n standard">표준의 정의</span></div>
    <div className="acts">
      <button type="button" className="send" onClick={() =>
        setLog(previous => [...previous, runCrud(previous.at(-1)?.store ?? initial, method, target, payload)])}>한 번 더 보내기</button>
      <button type="button" onClick={() => setLog([])}>처음 상태로</button>
    </div>
    <span className="cnt2">보낸 횟수 {count}</span>
    <span className="lbl2">응답 기록</span>
    <ol className="rlog">
      {count > 5 && <li className="more">… 앞의 {count - 5}번 생략</li>}
      {!count && <li className="more">아직 보내지 않음</li>}
      {shown.map((response, i) => {
        const number = count - shown.length + i + 1;
        const extra = response.headers.Location ? ' · Location ' + response.headers.Location
          : response.body === null ? ' · 본문 없음'
          : 'error' in response.body ? ' · ' + response.body.error : '';
        return <li className={response.status < 300 ? 'ok' : 'bad'} key={number}>
          {number}번 → <span className="st2">{response.status} {statusText[response.status]}</span>{extra}
        </li>;
      })}
    </ol>
    <span className="lbl2">지금 저장소 (처음 상태와 비교)</span>
    <div className="mini">
      {initial.memos.map(memo => {
        const current = store.memos.find(item => item.id === memo.id);
        const changed = current && (current.text !== memo.text || current.done !== memo.done);
        return <div className={current ? ('mc' + (changed ? ' chg' : '')) : 'mc del'} key={memo.id}>
          {(!current || changed) && <span className="tag2">{current ? '바뀜' : '지워짐'}</span>}
          <span className="id">{memo.id}</span><span className="tx">{current?.text ?? memo.text}</span>
          {current && <span className="dn"> done: {String(current.done)}</span>}
        </div>;
      })}
      {store.memos.filter(memo => !initial.memos.some(item => item.id === memo.id)).map(memo => <div className="mc new" key={memo.id}>
        <span className="tag2">새로 생김</span><span className="id">{memo.id}</span><span className="tx">{memo.text}</span>
      </div>)}
    </div>
    <span className="lbl2">1회 보낸 뒤 상태와 지금 상태</span>
    <div className={`verdict2 ${count > 1 ? sameState ? 'same' : 'diff' : 'idle'}`} aria-live="polite" aria-atomic="true">{verdict}</div>
  </article>;
}

function Repeat({ lesson }: { lesson: CrudLesson }) {
  return <>
    <span className="sim-badge">교육용 시뮬레이션 · 카드마다 따로 있는 가상 메모 저장소(처음엔 메모 1 · 2) · 실제 서버 · 네트워크 요청 없음</span>
    <div className="rep4">{repeatCases.map(example => <RepeatCard example={example} lesson={lesson} key={example.method}/>)}</div>
    <div className="keyline">
      <div className="k2"><b>멱등 ≠ 응답이 같음</b> · DELETE를 두 번 보내면 메모 2가 없는 상태는 같지만, 두 번째 응답은 404다. 멱등은 서버 상태에 대한 약속이다.</div>
      <div className="k2"><b>안전 ≠ 보안</b> · GET은 자원을 바꾸려 하지 않는 안전한 메서드지만, 암호화되지 않은 연결로 비밀을 보내면 엿볼 수 있다. 보안은 HTTPS · 인증 같은 다른 장치가 맡는다.</div>
    </div>
  </>;
}

const crudRows: { operation: string; label: string; method: Method; address: string; body: string; usage: string; note: string }[] = [
  { operation: 'Create', label: '만들기', method: 'POST', address: '/memos', body: '{"text": "PR 전에 How to Test 확인"}',
    usage: '모음에 새 메모 추가', note: '모음에 보내면 서버가 새 메모의 번호(3)를 정한다.' },
  { operation: 'Read', label: '읽기', method: 'GET', address: '/memos/1', body: '(본문 없음)',
    usage: '바꾸지 않고 표현을 받음', note: '읽기는 본문을 보내지 않는다. 저장소는 바뀌지 않는다.' },
  { operation: 'Update', label: '고치기', method: 'PUT', address: '/memos/1', body: '{"text": "실습 메모 (수정)", "done": true}',
    usage: '메모 전체를 보낸 내용으로 교체', note: '전체 교체라 text와 done을 모두 보낸다.' },
  { operation: 'Update', label: '고치기', method: 'PATCH', address: '/memos/1', body: '{"done": true}',
    usage: '보낸 필드만 변경', note: '보낸 필드(done)만 바뀌고 text는 그대로다.' },
  { operation: 'Delete', label: '지우기', method: 'DELETE', address: '/memos/1', body: '(본문 없음)',
    usage: '메모 삭제', note: '지운 뒤 같은 주소에 GET을 보내면 404다.' },
];

function CrudMap() {
  const name = useId();
  const [index, select] = useState(3);
  const row = crudRows[index];
  return <>
    <CrudConcepts/>
    <div className="map">
      <div className="tblwrap" role="region" tabIndex={0} aria-label="CRUD와 HTTP 메서드 대응표">
        <table className="layers3"><thead><tr>
          <th scope="col">CRUD<small>데이터 작업</small></th><th scope="col">HTTP 메서드<small>요청의 의미</small></th>
          <th scope="col">자원 주소<small>대상</small></th><th scope="col">메모 서비스에서</th>
        </tr></thead>
          <tbody>{crudRows.map((entry, i) => <tr className={index === i ? 'sel' : undefined} onClick={() => select(i)} key={entry.method}>
            <td>{entry.operation} {entry.label}</td><td className={methodStyles[entry.method]}>{entry.method}</td>
            <td><code>{entry.address}</code>{entry.method === 'POST' && ' (모음)'}{entry.method === 'GET' && <> · <code>/memos</code></>}</td>
            <td>{entry.usage}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="example"><h3>요청 한 줄로 쓰면</h3>
        <fieldset className="pickrow"><legend>표의 행 고르기</legend>
          {crudRows.map((entry, i) => <label key={entry.method}>
            <input type="radio" name={name} checked={index === i} onChange={() => select(i)}/>
            <span>{entry.operation} · {entry.method}</span>
          </label>)}
        </fieldset>
        <div aria-live="polite">
          <code className="crud-request-line">
            <span className={methodStyles[row.method]}>{row.method}</span>{' '}<span className="crud-request-address">{row.address}</span>
          </code>
          <pre className="memo-json">{row.body}</pre><p className="d">{row.note}</p>
        </div>
      </div>
    </div>
    <CrudExamples/>
  </>;
}

export default function B32VisualsHttpRestV08({ slide, copy, lesson }: {
  slide: LearningSlide; copy: PrerequisiteCopy; lesson: CrudLesson;
}) {
  switch (slide.visual) {
    case 'figure:client-server-v08': return <ClientServer/>;
    case 'figure:http-message': return <Message/>;
    case 'figure:http-methods': return <Methods data={copy.methods!}/>;
    case 'sim:repeat': return <Repeat lesson={lesson}/>;
    case 'figure:resource-address': return <ResourceAddress/>;
    case 'figure:crud-map': return <CrudMap/>;
    case 'sim:rest': return <>
      <span className="sim-badge">교육용 시뮬레이션 · 브라우저 안의 가상 메모 저장소 · 실제 서버·네트워크 요청 없음</span>
      <Crud lesson={lesson}/>
    </>;
    case 'figure:post-compare': return <PostComparison/>;
    default: return null;
  }
}
