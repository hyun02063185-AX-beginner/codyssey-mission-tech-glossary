import { Link } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { Flow, Inline, VisualFrame } from './B32VisualPartsV07';
import { ApiRequest } from './B32VisualAiV07';
import { DraftVsDiffR2, MaxTokensR2, OverviewR2, PromptRulesR2, ResponsePathR2, TemperatureR2 } from './B32MainVisualsR2V08';
import B32VisualsV07 from './B32VisualsV07';
import { ChannelSimulation } from './B32VisualChannelsV08';
import { ContextCheck, OutputCheck, RequestJson } from './B32VisualSimulationsV08';
import { gitCases, httpCases, contextCases, requestCases, outputCases } from './visualCasesV08';
import { learning } from './learningV08';
import { prerequisiteLabel, type LearningSlide, type Lens } from './parseLearningV08';

export { ChannelComparison } from './B32VisualChannelsV08';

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

export default function B32VisualsV08({ slide, lens, restHref, caption, renderFooter }: {
  slide: LearningSlide; lens: Lens; restHref?: string; caption?: string;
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
    // REST scenes have their own StoryShell and renderer.
    case 'figure:client-server-v08':
    case 'figure:http-message':
    case 'figure:http-methods':
    case 'sim:repeat':
    case 'figure:resource-address':
    case 'figure:crud-map':
    case 'sim:rest':
    case 'figure:post-compare': return null;
    case 'flow:overview': return wrap(<OverviewR2/>);
    case 'figure:git-ask-order': return wrap(<GitAskOrder/>);
    case 'sim:git-result': return wrap(<ChannelSimulation kind="git" index={index} select={select}/>);
    case 'sim:context-check': return wrap(<ContextCheck index={index} select={select}/>);
    case 'sim:prompt-rules-check': return wrap(<PromptRulesR2/>);
    case 'sim:request-json': return wrap(<RequestJson index={index} select={select}/>);
    case 'figure:api-request-v08': return wrap(<ApiRequest sideHref={restHref} requestLabels sideLabel={restLabel}/>);
    case 'sim:temperature': return wrap(<TemperatureR2/>);
    case 'sim:max-tokens': return wrap(<MaxTokensR2/>);
    case 'sim:http-response': return wrap(<>
      <ChannelSimulation kind="http" index={index} select={select}/>
      {restHref && <p><Link to={restHref}>{restLabel}</Link></p>}
    </>);
    case 'figure:response-path-v08': return wrap(<ResponsePathR2/>);
    case 'sim:output-check': return wrap(<OutputCheck index={index} select={select}/>);
    case 'figure:draft-vs-diff': return wrap(<DraftVsDiffR2 lens={lens}/>);
    default: return <>
      <B32VisualsV07 slide={{ ...slide, visual }} lens={lens} restHref={restHref} captionOverride={source} hideCaption={Boolean(renderFooter)}/>
      {renderFooter?.(source || <Inline>{slide.evidence[0]}</Inline>)}
    </>;
  }
}
