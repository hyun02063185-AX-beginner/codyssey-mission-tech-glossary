import { useId, useState } from 'react';
import { ClientServer, CrudExamples, PostComparison, ResourceAddress } from './B32HttpRestFiguresV08';
import { messageParts, methodDiagrams } from './httpRestVisualDataV08';
import { Inline } from './B32VisualPartsV07';
import { methodStyles, Property, RadioChoices } from './B32RestControlsV08';
import { Repeat } from './B32RestRepeatV08';
import RestSimulator from './B32RestSimulatorV08';
import type { Method } from './restCrudV06';
import type { CrudLesson } from './parseQuestsV06';
import type { LearningSlide, PrerequisiteCopy } from './parseLearningV08';

function Message({ instruction }: { instruction: string }) {
  const [index, select] = useState(0);
  const [part, label, note] = messageParts[index];
  const highlight = (classes: string, ids: string) => classes + (ids.includes(part) ? ' on' : '');
  const header = (text: string, ids = 'h') =>
    <div className={highlight('ln', ids)}><span className="lab">헤더</span><code className="p-h">{text}</code></div>;
  const body = (text: string) => <>
    <div className={highlight('ln blank', 'hb')}><span className="lab">빈 줄</span><code/></div>
    <div className={highlight('ln', 'b')}><span className="lab">본문</span><code className="p-b">{text}</code></div>
  </>;
  return <div className="s2">
    <p className="figure-instruction"><Inline>{instruction}</Inline></p>
    <RadioChoices className="partpick" label="강조할 부분" options={messageParts.map(([, name]) => name)} active={index} select={select}/>
    <h2 className="message-heading">요청 하나에 최종 응답 하나</h2>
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
  </div>;
}

function Methods({ data, instruction }: { data: NonNullable<PrerequisiteCopy['methods']>; instruction: string }) {
  const [index, select] = useState(0);
  const method = data.entries[index];
  return <div className="s3">
    <p className="figure-instruction"><Inline>{instruction}</Inline></p>
    <RadioChoices className="m9" label="메서드 고르기" active={index} select={select}
      groupLabels={{ 0: '자주 쓰는 다섯', 5: '특별한 목적의 넷' }}
      options={data.entries.map(item => <span className={methodStyles[item.name]}>{item.name}</span>)}/>
    <div className="mdetail" aria-live="polite">
      <div className="diag" role="group" aria-label={method.name + ' 동작 그림'}>
        {methodDiagrams[method.name].map((row, rowIndex) => <div className={row.length === 5 ? 'dg-row four' : 'dg-row'} key={rowIndex}>
          {row.map(([className, text], cell) => <span className={className || undefined} key={cell}>{text}</span>)}
        </div>)}
        <p className="dg-cap"><Inline>{method.diagram}</Inline></p>
      </div>
      <div>
        <h3 className={methodStyles[method.name]}>{method.name}</h3>
        <p className="fn"><b><Inline>{method.short}</Inline></b> · <Inline>{method.purpose}</Inline></p>
        <div className="props"><Property name="안전" yes={method.safe === '예'}/><Property name="멱등" yes={method.idempotent === '예'}/></div>
        {method.name === "POST" && <p><b>POST는 ‘만들기’ 전용이 아니다.</b></p>}
        <p className="src2">정의 · <Inline>{method.source}</Inline> · 안전 · 멱등은 장면 4</p>
      </div>
    </div>
    <p className="caution"><b>주의</b><span><Inline>{data.strip}</Inline></span></p>
  </div>;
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

function CrudMap({ instruction }: { instruction: string }) {
  const name = useId();
  const [index, select] = useState(3);
  const row = crudRows[index];
  return <div className="s6">
    <p className="figure-instruction"><Inline>{instruction}</Inline></p>
    <p className="rest-design"><b>REST</b> · API의 설계 방식 · 자원 주소 · 일관된 인터페이스 · 무상태 …</p>
    <div className="map">
      <div className="tblwrap" role="region" tabIndex={0} aria-label="CRUD와 HTTP 메서드 대응표">
        <table className="layers3"><thead><tr>
          <th scope="col">CRUD<small>데이터 작업</small></th><th scope="col">HTTP 메서드<small>요청의 의미</small></th>
          <th scope="col">대상<small>자원 주소</small></th><th scope="col">메모 서비스에서</th>
        </tr></thead>
          <tbody>{crudRows.map((entry, i) => <tr className={(index === i ? 'sel ' : '') + (entry.operation === 'Update' ? 'update-row' : '')} onClick={() => select(i)} key={entry.method}>
            {entry.method !== 'PATCH' && <td className="operation" rowSpan={entry.method === 'PUT' ? 2 : 1}>{entry.operation} {entry.label}</td>}
            <td className={'method ' + methodStyles[entry.method]}>{entry.method}</td>
            <td className="address"><code>{entry.address}</code>{entry.method === 'POST' && ' (모음)'}{entry.method === 'GET' && <> · <code>/memos</code></>}</td>
            <td className="usage">{entry.usage}</td>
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
  </div>;
}


export default function B32VisualsHttpRestV08({ slide, copy, lesson }: {
  slide: LearningSlide; copy: PrerequisiteCopy; lesson: CrudLesson;
}) {
  switch (slide.visual) {
    case 'figure:client-server-v08': return <ClientServer/>;
    case 'figure:http-message': return <Message instruction={copy.lead[1]}/>;
    case 'figure:http-methods': return <Methods data={copy.methods!} instruction={copy.lead[1]}/>;
    case 'sim:repeat': return <Repeat lesson={lesson} instruction={copy.lead[2]}/>;
    case 'figure:resource-address': return <ResourceAddress/>;
    case 'figure:crud-map': return <CrudMap instruction={copy.lead[1]}/>;
    case 'sim:rest': return <RestSimulator lesson={lesson}/>;
    case 'figure:post-compare': return <><p className="figure-instruction"><Inline>{copy.lead[1]}</Inline></p><PostComparison/></>;
    default: return null;
  }
}
