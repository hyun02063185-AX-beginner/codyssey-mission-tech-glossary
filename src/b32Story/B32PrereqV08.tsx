import type { Ref } from 'react';
import { Link } from 'react-router-dom';
import Markdown from './B32MarkdownV04';
import B32VisualsV08 from './B32VisualsV08';
import { Inline } from './B32VisualPartsV07';
import { learning } from './learningV08';
import { prerequisiteLabel, type Prerequisite, type SideStep } from './parseLearningV08';
import { followStory, prerequisiteBoundary, storyLabHref, termStoryHref, type StoryContext } from './routeV08';

function TableBlock({ label, markdown }: { label: string; markdown: string }) {
  return <div className="tblwrap" tabIndex={0} role="region" aria-label={label}><Markdown>{markdown}</Markdown></div>;
}

export default function B32PrereqV08({ step, prerequisite, index, total, current, heading }: {
  step: SideStep; prerequisite: Prerequisite; index: number; total: number;
  current: StoryContext; heading: Ref<HTMLHeadingElement>;
}) {
  const copy = step.prerequisite!;
  const quest = learning.quests.get(step.quest)!;
  const { ret } = current;
  const returnTitle = ret && (learning.units.get(ret) ?? learning.steps.get(ret))?.title;
  const returnLabel = returnTitle && `${returnTitle} 장면으로 돌아가기`;
  const stageIndex = prerequisite.stages.indexOf(step.stage);
  const first = index === 0;
  const last = index === total - 1;
  const previous = first ? prerequisiteBoundary(current, -1) : followStory(quest.steps[index - 1].id, current);
  const next = last ? prerequisiteBoundary(current, 1) : followStory(quest.steps[index + 1].id, current);
  const nextCopy = last && ret ? prerequisite.returns.get(ret) : copy.next;
  return <div className="b32-prereq">
    <div className="qline">
      <span className="pre">{prerequisiteLabel}</span><span className="qname">{prerequisite.title}</span>
      <div className="stages" role="group" aria-label="학습 단계">
        {prerequisite.stages.map((stage, i) => <span className={`stg ${i === stageIndex ? 'now' : i < stageIndex ? 'done' : ''}`}
          aria-current={i === stageIndex ? 'step' : undefined} key={stage}>{stage}</span>)}
      </div>
      <span className="dots" aria-hidden="true">
        {quest.steps.map(({ id }, i) => <i className={i === index ? 'now' : i < index ? 'done' : undefined} key={id}/>)}
      </span>
      <strong className="cnt">장면 {index + 1} / {total}</strong>
    </div>
    <p className="v07-slide-title">{step.stage} · {step.title}</p>
    <h1 className="question" ref={heading} tabIndex={-1}><Inline>{step.question}</Inline></h1>
    <ul className="lead">{copy.lead.map((text, i) => <li key={i}><Markdown>{text}</Markdown></li>)}</ul>
    <B32VisualsV08 key={step.id} slide={step} lens={current.lens} caption={copy.source} prerequisite={copy}/>
    <details className="fold check">
      <summary><b>이해 확인</b> · <Inline>{step.check.question}</Inline></summary>
      <Markdown>{step.check.answer}</Markdown>
    </details>
    {copy.depth.map((part, i) => <details className="fold deep" key={part.title}>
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
      {i === 1 && step.code.map(({ lang, value }, j) => <pre className="v07-sample" tabIndex={0} key={j}><code className={`language-${lang}`}>{value}</code></pre>)}
    </details>)}
    <details className="fold notes"><summary>발표자 노트</summary><Markdown>{copy.speakerNotes}</Markdown></details>
    <div className="next">
      {nextCopy && <p><strong>다음으로</strong> · <Inline>{nextCopy}</Inline></p>}
      <nav aria-label="장면 이동">
        <Link className="navbtn" to={previous}>{first ? returnLabel ? `◀ ${returnLabel}` : '◀ 학습 허브' : '◀ 이전'}</Link>
        <Link className="navbtn go" to={next}>{last ? returnLabel ? `${returnLabel} ▶` : 'Main Story 시작 ▶' : '다음 ▶'}</Link>
      </nav>
    </div>
    <div className="v08-prereq-links">
      {step.labs.length > 0 && <nav className="v07-actions" aria-label="관련 실습">
        <strong>관련 실습</strong>{step.labs.map(lab => <Link key={lab} to={storyLabHref(lab, current)}>Lab {lab}</Link>)}
      </nav>}
      <nav className="v07-actions" aria-label="용어"><strong>용어</strong>
        {step.terms.map(term => <Link key={term} to={termStoryHref(term, current)}>{term}</Link>)}
      </nav>
      {returnLabel && <nav className="v07-actions" aria-label="관련 경로와 복귀">
        <Link to={prerequisiteBoundary(current, -1)}>← {returnLabel}</Link>
      </nav>}
    </div>
  </div>;
}
