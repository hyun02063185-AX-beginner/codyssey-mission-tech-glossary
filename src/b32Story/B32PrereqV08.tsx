import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Markdown from './B32MarkdownV04';
import B32VisualsHttpRestV08 from './B32VisualsHttpRestV08';
import { Inline } from './B32VisualPartsV07';
import { learning } from './learningV08';
import type { SideStep } from './parseLearningV08';
import { storyLabHref, termStoryHref, type StoryContext } from './routeV08';

function TableBlock({ label, markdown }: { label: string; markdown: string }) {
  return <div className="tblwrap" tabIndex={0} role="region" aria-label={label}><Markdown>{markdown}</Markdown></div>;
}

export function restLead(step: SideStep) {
  return step.prerequisite!.lead[step.id === 'rest-resource' ? 1 : 0];
}

const movedFigureCopy: Record<string, string[]> = {
  'rest-http': [
    '요청을 보내는 쪽. 서버에 요청을 보내고 응답을 받아 화면에 보여 준다.',
    '요청에 답하는 쪽. 주소가 가리키는 자원을 찾아 응답을 만든다.',
    '**API** · 프로그램이 다른 프로그램의 기능을 쓰도록 열어 둔 창구와 약속',
    '메모 1을 JSON(데이터를 이름과 값으로 적는 글 형식)으로 적은 글',
    '서버 안쪽. 클라이언트는 직접 열 수 없다.',
    '메모 2 · 커밋 전에 git diff 확인 · done 아님',
    '메모 모음(`/memos`)도 하나의 자원이다.',
    '메시지가 연결 위를 그대로 지나가므로, 중간에서 엿보거나 바꿀 수 있다.',
    '메서드 · 주소 · 상태 코드 같은 HTTP의 약속은 같고, 메시지를 나르는 연결만 암호화된다.',
    '🔒 TLS로 암호화된 연결 안에는 같은 HTTP 메시지',
    'Host: memo.example',
  ],
  'rest-resource': [
    '어느 자원이든 같은 방식으로 다룬다. 자원은 주소로 가리키고, `GET`은 어느 주소에서나 “보여 달라”는 같은 뜻이며, 응답은 같은 규칙(상태 코드 · 헤더 · 표현)으로 읽는다. 모든 자원이 모든 메서드를 받아야 한다는 뜻은 아니다 — `/memos`는 `DELETE`를 받지 않는다(장면 7의 405).',
    '요청 하나에 처리에 필요한 정보를 모두 담는다. 서버는 “이 클라이언트가 방금 무엇을 했는지”를 기억하지 않아도 각 요청을 처리할 수 있다.',
    '일관된 인터페이스 · 무상태 등',
    '요청과 응답을 주고받는 규칙(장면 1 · 2). HTTPS는 암호화된 연결 위의 HTTP',
  ],
  'rest-crud': [
    '데이터에 하는 작업 · CRUD · 데이터에 **무엇을** 하나? 만들기 · 읽기 · 고치기 · 지우기',
    '요청으로 보낼 때 메서드를 고른다',
    '통신 요청의 의미 · HTTP 메서드 · 이 요청이 **무엇을 원하나**? GET · POST · PUT · PATCH · DELETE …',
    '메서드의 뜻을 살려 API 전체를 설계',
    'API의 설계 방식 · REST · API를 **어떤 원칙으로** 만드나? 자원 주소 · 일관된 인터페이스 · 무상태 …',
  ],
  'rest-mission': [
    '주소 · 모델: 실측 2026-11-25 · 헤더 · 본문 구조: 소스 ai_client.py 기반 예시',
  ],
};

export function RestVisual({ step, sourceLink }: { step: SideStep; sourceLink: (label: string) => ReactNode }) {
  const copy = step.prerequisite!;
  return <>
    <figure className="rest-visual" data-v07-visual={step.visual} aria-label={step.title + ' · 핵심 시각화'}>
      <B32VisualsHttpRestV08 slide={step} copy={copy} lesson={learning.steps.get('rest-sim')!.crud!}/>
      {(step.id === 'rest-sim' || step.id === 'rest-mission') && <p className="caution"><b>주의</b><span><Inline>{copy.lead[2]}</Inline></span></p>}
    </figure>
    <p className="story-source">출처 · <Inline>{copy.source}</Inline> — 근거 전문은 {sourceLink('설명 (P)')}</p>
  </>;
}

export function RestExplanation({ step, current }: { step: SideStep; current: StoryContext }) {
  const copy = step.prerequisite!;
  const movedLead = step.id === 'rest-http' || step.id === 'rest-safe-idem' || step.id === 'rest-sim' ? [copy.lead[1]]
    : step.id === 'rest-resource' ? [copy.lead[2]] : [];
  const moved = [...movedLead, ...(movedFigureCopy[step.id] ?? []), ...(copy.methods?.notes ?? [])];
  return <>
    {moved.length > 0 && <>
      <h3>화면에서 옮긴 문장 (원고 그대로)</h3>
      <ul>{moved.map((sentence, i) => <li key={i}><Markdown>{sentence}</Markdown></li>)}</ul>
    </>}
    {copy.depth.map((part, i) => <details className="deep" key={part.title}>
      <summary><b>깊이 보기</b> · <Inline>{part.title}</Inline></summary>
      <Markdown>{part.text}</Markdown>
      {i === 0 && step.table && <TableBlock label="비교 표" markdown={step.table}/>}
      {i === 0 && copy.methods && <div className="tblwrap" role="region" tabIndex={0} aria-label="아홉 메서드 비교 표">
        <table className="mtab"><thead><tr>{copy.methods.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
          <tbody>{copy.methods.entries.map(row => <tr key={row.name}><th scope="row">{row.name}</th>
            {[row.purpose, row.safe, row.idempotent, row.source].map((value, column) => <td key={column}><Inline>{value}</Inline></td>)}
          </tr>)}</tbody>
        </table>
      </div>}
      {i === 0 && step.crud && <>
        <TableBlock label="기준표 11행" markdown={step.crud.table}/>
        <table className="v08-crud-rules"><tbody><tr><th scope="row">표 실행 규칙</th><td><Markdown>{step.crud.rules}</Markdown></td></tr></tbody></table>
      </>}
      {i === 1 && step.code.map(({ lang, value }, j) => <pre className="story-code-block" tabIndex={0} key={j}><code className={`language-${lang}`}>{value}</code></pre>)}
    </details>)}

    <h3>이해 확인</h3>
    <Markdown>{step.check.question}</Markdown>
    <details><summary>답 보기</summary><Markdown>{step.check.answer}</Markdown></details>
    <h3>근거 · 출처</h3>
    <ul>{step.evidence.map(item => <li key={item}><Inline>{item}</Inline></li>)}</ul>
    <p><Inline>{copy.source}</Inline></p>
    {step.labs.length > 0 && <nav aria-label="관련 실습"><h3>관련 실습</h3><ul>
      {step.labs.map(lab => <li key={lab}><Link to={storyLabHref(lab, current)}>Lab {lab}</Link></li>)}
    </ul></nav>}
    <nav aria-label="용어"><h3>용어</h3><ul>{step.terms.map(term => <li key={term}><Link to={termStoryHref(term, current)}>{term}</Link></li>)}</ul></nav>
    <details><summary>발표자 노트</summary><Markdown>{copy.speakerNotes}</Markdown></details>
  </>;
}
