import { Link } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { Flow, Inline, VisualFrame } from './B32VisualPartsV07';
import { ApiRequest, DraftVsDiff, MaxTokens, PromptRules, ResponsePath, Temperature } from './B32VisualAiV07';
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
  { tone: 'user', detail: 'commit 또는 pr 명령으로 실행' },
  { tone: 'git', actor: 'Python → Git → Python', detail: 'Git 명령을 여섯 번 실행해 저장소와 변경 정보를 받음' },
  { tone: 'python', detail: '보낼 글 한 편을 만들고 검사' },
  { tone: 'python', detail: '규칙 · 문맥 · 설정을 JSON에 담아 HTTPS로 보냄' },
  { tone: 'ai', detail: '글을 만듦 · 안은 볼 수 없어 개념 시뮬레이션으로 봄' },
  { tone: 'python', detail: '성공인지 보고 초안을 꺼냄' },
  { tone: 'python', detail: '형식 검사 · 통과하면 출력' },
  { tone: 'user', detail: '처음 변경과 비교하고, 커밋 · push · PR을 직접 함' },
];

function Overview() {
  return <>
    <div className="bigflow loop" role="list" aria-label="처리 흐름 일곱 단계">
      {learning.flow.map((stage, i) => <div className={'node' + (stage.id === 'inside' ? ' gap' : '')}
        data-tone={overview[i].tone} data-flow-stage={stage.id} role="listitem" key={stage.id}>
        <span className="t">{stage.number !== '—' && stage.number + ' '}{stage.name}</span>
        <span className="who">{overview[i].actor ?? stage.actor}</span><span className="d">{overview[i].detail}</span>
      </div>)}
    </div>
    <div className="io">
      <section className="in">
        <h3>처음의 변경 · README.md 끝에 추가한 두 줄(빈 줄 · 메모 한 줄)</h3>
        <pre className="term"><span className="dim"> (기존 마지막 줄 …)</span>{'\n' + introDiff}</pre>
        <p className="reqcount">커밋하지 않은 같은 변경으로 commit 한 번, pr 한 번 실행</p>
      </section>
      <section>
        <h3>⑥ 검증 뒤 터미널에 나온 초안 → ⑦ 사람이 읽고 판단</h3>
        <div className="outs"><pre className="term">{commitDraft}</pre><pre className="term">{prDraft}</pre></div>
        <p className="reqcount"><code>AI API 요청 횟수: 1</code> · 초안이 아닌 진행 정보</p>
      </section>
    </div>
  </>;
}

const gitCommands = [
  ['① 저장소 안인가', 'git rev-parse --is-inside-work-tree', '확인만 · 칸 없음'],
  ['② 지금 브랜치', 'git branch --show-current', 'Branch:'],
  ['③ 변경 상태', 'git status --short --untracked-files=all', 'Status:'],
  ['④ 파일 이름 목록(기계가 읽는 형식)', 'git status --porcelain=v1 -z --untracked-files=all', 'Changed files: · Untracked files (names only):'],
  ['⑤ 스테이징하지 않은 diff', 'git diff', 'Unstaged diff:'],
  ['⑥ 스테이징한 diff', 'git diff --cached', 'Staged diff:'],
] as const;

function GitAskOrder() {
  return <>
    <Flow from="Python" to="Git">{null}</Flow>
    <ol className="v08-ask">{gitCommands.map(([label, command, result], i) => <li className={i >= 4 ? 'v08-diff' : undefined} key={command}>
      <span>{label}<code>{command}</code></span><span aria-hidden="true">→</span><span>{result}</span>
    </li>)}</ol>
    <p>스테이징(커밋할 변경을 미리 골라 둠)했는지 알 수 없어, 바뀐 줄을 담은 diff를 둘 다 받음</p>
  </>;
}

const restLabel = `${prerequisiteLabel} 「${learning.quests.get('rest')!.prerequisite!.title}」`;
const casesByVisual: Partial<Record<LearningSlide['visual'], readonly { src: string }[]>> = {
  'sim:git-result': gitCases,
  'sim:context-check': contextCases,
  'sim:request-json': requestCases,
  'sim:http-response': httpCases,
  'sim:output-check': outputCases,
};

export function hasCaseSources(visual: LearningSlide['visual']) {
  return Boolean(casesByVisual[visual]);
}

export default function B32VisualsV08({ slide, lens, restHref, caption, prerequisite, renderFooter }: {
  slide: LearningSlide; lens: Lens; restHref?: string; caption?: string; prerequisite?: PrerequisiteCopy;
  renderFooter?: (source: ReactNode) => ReactNode;
}) {
  const [index, select] = useState(0);
  const source = caption && <span className="v08-source">출처 · <Inline>{caption}</Inline></span>;
  const visual = slide.visual;
  const caseSource = casesByVisual[visual]?.[index].src;
  const wrap = (children: ReactNode) => {
    return <>
      <VisualFrame visual={visual} title={slide.title} caption={caseSource ?? source} captionAtEnd hideCaption={Boolean(renderFooter)}>{children}</VisualFrame>
      {renderFooter?.(caseSource ?? source)}
    </>;
  };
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
    case 'sim:git-result': return wrap(<ChannelSimulation kind="git" index={index} select={select}/>);
    case 'sim:context-check': return wrap(<ContextCheck index={index} select={select}/>);
    case 'sim:prompt-rules-check': return wrap(<PromptRules reviewChecks/>);
    case 'sim:request-json': return wrap(<RequestJson index={index} select={select}/>);
    case 'figure:api-request-v08': return wrap(<ApiRequest sideHref={restHref} requestLabels sideLabel={restLabel}/>);
    case 'sim:temperature': return wrap(<Temperature labels={{
      sliderHint: '낮을수록 확률 높은 후보로 모임 · 높을수록 여러 후보로 퍼짐',
      zeroValue: '0 · 가장 높은 후보만',
      zeroExplanation: '이 시뮬레이션에서 0을 고르면 가장 높은 후보만 고른다(식에는 0을 넣을 수 없어 따로 보여 줌).',
      badge: '교육용 시뮬레이션 · 실제 서비스 관찰 아님 · 점선 = temperature 1.0의 확률 · 코디세이 지원과 계산 방식 미확인',
    }}/>);
    case 'sim:max-tokens': return wrap(<MaxTokens labels={{
      slider: 'max_tokens · 생성 한도',
      sliderHint: '한도 전에 끝날 수도 있고, 한도에 닿으면 문장 중간에서 끊길 수도 있음',
      result: 'Python 검증 결과 · 시험 입력 R12',
      badge: '교육용 시뮬레이션 · 1단위 = 공백 · 줄바꿈으로 나눈 조각 · 실제 토큰 수와 다름 · 토큰 수는 글자 수(72자 규칙)와 바로 비교할 수 없음 · 코디세이 지원 미확인',
    }}/>);
    case 'sim:http-response': return wrap(<>
      <ChannelSimulation kind="http" index={index} select={select}/>
      {restHref && <p><Link to={restHref}>{restLabel}</Link></p>}
    </>);
    case 'figure:response-path-v08': return wrap(<ResponsePath errorBranches/>);
    case 'sim:output-check': return wrap(<OutputCheck index={index} select={select}/>);
    case 'figure:draft-vs-diff': return wrap(<DraftVsDiff lens={lens} labels={{
      why: 'diff에 없는 이유 · AI의 추측 · 사람이 판단',
      how: '프로그램이 넣은 문구 · 테스트 기록 아님',
      review: '문장마다 diff에서 근거 찾기',
    }}/>);
    default: return <>
      <B32VisualsV07 slide={{ ...slide, visual }} lens={lens} restHref={restHref} captionOverride={source} hideCaption={Boolean(renderFooter)}/>
      {renderFooter?.(source || <Inline>{slide.evidence[0]}</Inline>)}
    </>;
  }
}
