import type { ReactNode } from 'react';
import B32Figure from './B32Figure';
import { ApiRequest, DraftVsDiff, HttpOutcomes, MaxTokens, ParameterKeys, PromptRules, RequestLayers, ResponsePath, Temperature, Verdict } from './B32VisualAiV07';
import { CaptureCompare, CliEntry, ContextBuild, DiffPairs, GitAreas, GitAsk, ProcessChannels, StagingMystery, TwoDiffs } from './B32VisualGitV07';
import { ApiLayers, ClientServer, Crud, ProviderConsumer, StatusVsBody } from './B32VisualRestV07';
import { Inline, VisualFrame } from './B32VisualPartsV07';
import type { LearningSlide, Lens, Visual } from './parseLearningV07';

type Props = { slide: LearningSlide; lens: Lens; restHref?: string; captionOverride?: ReactNode; hideCaption?: boolean };
type SvgVisual = Extract<Visual, `svg:${string}`>;
type StandardVisual = Exclude<Visual, SvgVisual | 'sim:verdict'>;

const renderers: Record<StandardVisual, (props: Props) => ReactNode> = {
  'figure:cli-entry': () => <CliEntry/>,
  'figure:git-ask': ({ lens }) => <GitAsk lens={lens}/>,
  'figure:capture-compare': () => <CaptureCompare/>,
  'sim:process-channels': ({ lens }) => <ProcessChannels lens={lens}/>,
  'sim:context-build': () => <ContextBuild/>,
  'sim:prompt-rules': () => <PromptRules/>,
  'figure:request-layers': ({ lens }) => <RequestLayers lens={lens}/>,
  'sim:params-keys': () => <ParameterKeys/>,
  'sim:temperature': () => <Temperature/>,
  'sim:max-tokens': () => <MaxTokens/>,
  'figure:api-request': ({ restHref }) => <ApiRequest sideHref={restHref}/>,
  'sim:http-outcomes': () => <HttpOutcomes/>,
  'figure:response-path': () => <ResponsePath/>,
  'figure:draft-vs-diff': ({ lens }) => <DraftVsDiff lens={lens}/>,
  'figure:staging-mystery': () => <StagingMystery/>,
  'sim:git-areas': () => <GitAreas/>,
  'sim:diff-pairs': () => <DiffPairs/>,
  'sim:two-diffs': () => <TwoDiffs/>,
  'figure:client-server': () => <ClientServer/>,
  'figure:api-layers': ({ slide }) => <ApiLayers table={slide.table}/>,
  'sim:crud': ({ slide }) => <Crud lesson={slide.crud!}/>,
  'figure:status-vs-body': () => <StatusVsBody/>,
  'figure:provider-consumer': () => <ProviderConsumer/>,
};

export default function B32VisualsV07(props: Props) {
  const { slide } = props;
  const visual = slide.visual;
  if (visual === 'sim:verdict') return <Verdict title={slide.title}/>;
  const [, asset, state] = visual.split(':');
  const image = visual.startsWith('svg:');
  const caption = slide.crud ? '교육용 시뮬레이션 · 브라우저 안의 가상 메모 저장소 · 실제 서버·네트워크 요청 없음'
    : <Inline>{slide.evidence[0]}</Inline>;
  return <VisualFrame visual={visual} title={slide.title} caption={props.captionOverride ?? caption} image={image}
    captionAtEnd={props.captionOverride !== undefined} hideCaption={props.hideCaption}>
    {image ? <B32Figure desktop={[`${asset}-desktop.svg`, state]} mobile={[`${asset}-mobile.svg`, state]}/>
      : renderers[visual as StandardVisual](props)}
  </VisualFrame>;
}
