import { Link } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { Flow, Inline, VisualFrame } from './B32VisualPartsV07';
import { ApiRequest, PromptRules, ResponsePath } from './B32VisualAiV07';
import B32VisualsHttpRestV08 from './B32VisualsHttpRestV08';
import B32VisualsV07 from './B32VisualsV07';
import { ChannelSimulation } from './B32VisualChannelsV08';
import { ContextCheck, OutputCheck, RequestJson } from './B32VisualSimulationsV08';
import { commitDraft, introDiff, prDraft } from './visualEvidenceV08';
import { gitCases, httpCases, contextCases, requestCases, outputCases } from './visualCasesV08';
import { learning } from './learningV08';
import { prerequisiteLabel, type LearningSlide, type Lens, type PrerequisiteCopy } from './parseLearningV08';

export { ChannelComparison } from './B32VisualChannelsV08';

const overview = [
  { tone: 'user', detail: '명령 이름 commit 또는 pr로 실행' },
  { tone: 'git', actor: 'Python → Git → Python', detail: '변경을 묻고 결과를 받음 · 여섯 번' },
  { tone: 'python', detail: '글 한 편으로 만들고 보내기 전에 검사' },
  { tone: 'python', detail: '규칙 · 문맥 · 설정을 JSON에 담아 HTTPS로 보냄' },
  { tone: 'ai', detail: '글을 만듦 · 내부는 볼 수 없음 · 개념 시뮬레이션으로 봄' },
  { tone: 'python', detail: '성공 여부를 판정하고 초안 글을 꺼냄' },
  { tone: 'python', detail: '형식 검사 · 통과하면 출력' },
  { tone: 'user', detail: '처음 변경과 비교 · 커밋 · push · PR은 사람이' },
];

function Overview() {
  return <>
    <div className="bigflow" role="list" aria-label="처리 흐름 일곱 단계">
      {learning.flow.map((stage, i) => <div className={'node' + (stage.id === 'inside' ? ' gap' : '')} data-tone={overview[i].tone} role="listitem" key={stage.id}>
        <span className="t">{stage.number !== '—' && stage.number + ' '}{stage.name}</span>
        <span className="who">{overview[i].actor ?? stage.actor}</span><span className="d">{overview[i].detail}</span>
      </div>)}
    </div>
    <div className="io">
      <section className="in">
        <h3>처음의 변경 · README.md 끝에 추가한 두 줄</h3>
        <pre className="term"><span className="dim"> (기존 마지막 줄 …)</span>{'\n' + introDiff}</pre>
        <p className="reqcount">커밋하지 않은 같은 변경으로 commit 한 번, pr 한 번 실행</p>
      </section>
      <section>
        <h3>⑥ 다음에 터미널에 나온 검토용 초안 → ⑦ 사람이 읽고 판단</h3>
        <div className="outs"><pre className="term">{commitDraft}</pre><pre className="term">{prDraft}</pre></div>
        <p className="reqcount"><code>AI API 요청 횟수: 1</code> · 초안이 아니라 프로그램이 알려 주는 진행 정보</p>
      </section>
    </div>
  </>;
}

const gitCommands = [
  ['① 저장소 안인가', 'git rev-parse --is-inside-work-tree', ''],
  ['② 지금 브랜치', 'git branch --show-current', '브랜치'],
  ['③ 변경 상태', 'git status --short', '상태'],
  ['④ 파일 목록(기계용)', 'git status --porcelain -z', '변경 파일 · 미추적 이름'],
  ['⑤ 스테이징하지 않은 diff', 'git diff', '미스테이징 diff'],
  ['⑥ 스테이징한 diff', 'git diff --cached', '스테이징 diff'],
];

function GitAskOrder() {
  return <>
    <Flow from="Python" to="Git">{null}</Flow>
    <ol className="v08-ask">{gitCommands.map(([label, command, result], i) => <li className={i >= 4 ? 'v08-diff' : undefined} key={command}>
      <span>{label}<code>{command}</code></span><span aria-hidden="true">→</span><span>{result}</span>
    </li>)}</ol>
  </>;
}

const restLabel = `${prerequisiteLabel} 「${learning.quests.get('rest')!.prerequisite!.title}」`;

export default function B32VisualsV08({ slide, lens, restHref, caption, prerequisite }: {
  slide: LearningSlide; lens: Lens; restHref?: string; caption?: string; prerequisite?: PrerequisiteCopy;
}) {
  const [index, select] = useState(0);
  const source = caption && <span className="v08-source">출처 · <Inline>{caption}</Inline></span>;
  const visual = slide.visual;
  const wrap = (children: ReactNode, caseSource?: string) => <VisualFrame visual={visual} title={slide.title}
    caption={<>{source}{caseSource && <span> · {caseSource.replace(/^출처 · /, '')}</span>}</>} captionAtEnd>{children}</VisualFrame>;
  switch (visual) {
    case 'figure:client-server-v08':
    case 'figure:http-message':
    case 'figure:http-methods':
    case 'sim:repeat':
    case 'figure:resource-address':
    case 'figure:crud-map':
    case 'sim:rest':
    case 'figure:post-compare':
      return wrap(<B32VisualsHttpRestV08 slide={slide} copy={prerequisite!} lesson={learning.steps.get('rest-sim')!.crud!}/>);
    case 'flow:overview': return wrap(<Overview/>);
    case 'figure:git-ask-order': return wrap(<GitAskOrder/>);
    case 'sim:git-result': return wrap(<ChannelSimulation kind="git" index={index} select={select}/>, gitCases[index].src);
    case 'sim:context-check': return wrap(<ContextCheck index={index} select={select}/>, contextCases[index].src);
    case 'sim:prompt-rules-check': return wrap(<PromptRules reviewChecks/>);
    case 'sim:request-json': return wrap(<RequestJson index={index} select={select}/>, requestCases[index].src);
    case 'figure:api-request-v08': return wrap(<ApiRequest sideHref={restHref} requestLabels sideLabel={restLabel}/>);
    case 'sim:http-response': return wrap(<>
      <ChannelSimulation kind="http" index={index} select={select}/>
      {restHref && <p><Link to={restHref}>{restLabel}</Link></p>}
    </>, httpCases[index].src);
    case 'figure:response-path-v08': return wrap(<ResponsePath errorBranches/>);
    case 'sim:output-check': return wrap(<OutputCheck index={index} select={select}/>, outputCases[index].src);
    default: return <B32VisualsV07 slide={{ ...slide, visual }} lens={lens} restHref={restHref} captionOverride={source}/>;
  }
}
