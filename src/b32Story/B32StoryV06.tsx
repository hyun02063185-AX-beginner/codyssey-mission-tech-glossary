import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, parsePath, useLocation, useNavigate } from 'react-router-dom';
import B32Story, { type DeckNavigation, type IndexNavigation } from './B32Story';
import { IntegratedStoryView, explanation, originalFigure, originalPractice, originalResult, originalTable, references } from './B32IntegratedStory';
import { LearningIndexLayout, LearningIndexTrigger, LearningPositionStrip } from './B32LearningIndex';
import B32HubV06, { goalLabel, GoalListV06 } from './B32HubV06';
import B32StructureV06, { AxisChips } from './B32StructureV06';
import B32RestCrudV06 from './B32RestCrudV06';
import { CodeBlock } from './B32LabMarkdown';
import Markdown from './B32MarkdownV04';
import { storyPath } from './content';
import { getLab } from './labContent';
import { lessonV05 } from './lessonV05';
import { learningLocation, learningScenes, type LearningPosition, type LearningScene } from './learningIndexV05';
import { renderDiagramV05 } from './B32StoryV05';
import { mainGroups, questsV06, sameSources, sideGroups, stepsById } from './questsV06';
import type { Axis, QuestStep } from './parseQuestsV06';
import { followStory, labHrefV06, readStoryV06, relatedHref, storyHref, storyPosition, storyTermHref, type StoryContext } from './routeV06';
import './b32HubV06.css';

const full = lessonV05.screens;
const modelById = new Map(questsV06.stages.map(step => {
  const used = [...new Set(step.materials.flatMap(material => material.kind === 'original' ? [material.source] : []))];
  const terms = [...new Set([...step.sourceScreens.flatMap(screen => screen.terms), ...step.extraTerms])];
  const guides = [...new Map(used.flatMap(screen => screen.explanationGuides).map(guide => [guide.href, guide])).values()];
  const evidenceKinds = [...new Set(used.flatMap(screen => screen.badges.map(value => value.split(/ · | \(/, 1)[0])))];
  return [step.id, { step, used, guides, evidenceKinds, terms }];
}));
type QuestModel = NonNullable<ReturnType<typeof modelById.get>>;
const slideScreens = new Map([...modelById].map(([id, { step, terms, guides }]) => [id, {
  id, title: step.title, scene: step.group, technology: step.path === 'main' ? goalLabel(step.group) : `${step.group} · ${step.label}`,
  message: step.message, question: step.question, caption: '', terms, explanationGuides: guides,
  explanation: step.explanation, check: step.check, wrapUp: null,
}]));

function activeScreens(current: StoryContext) {
  if (current.path === 'full') return full;
  const steps = current.path === 'main' ? questsV06.main.steps : sideGroups.find(quest => quest.id === stepsById.get(current.id)?.group)!.steps;
  return steps.map(step => slideScreens.get(step.id)!);
}

const linkedTitle = (id: string) => {
  if (id.startsWith('lab:')) {
    const lab = getLab(id.slice(4));
    return lab ? `Lab ${lab.id} · ${lab.title}` : id;
  }
  const item = stepsById.get(id) ?? sideGroups.find(quest => quest.id === id) ?? questsV06.originalById.get(id);
  return item ? `${id} · ${item.title}` : id;
};

function Related({ ids, current }: { ids: readonly string[]; current: StoryContext }) {
  return <ul className="b32-v06-cross-links">
    {[...new Set(ids)].filter(id => id !== current.id).map(id => <li key={id}><Link to={relatedHref(id, current)}>{linkedTitle(id)}</Link></li>)}
  </ul>;
}

function blockContent(material: QuestStep['materials'][number], current: StoryContext) {
  if (material.kind === 'goals') return <section aria-label="공식 목표와 Main 화면"><h2>공식 목표와 Main 화면</h2><GoalListV06 current={current}/></section>;
  if (material.kind === 'self') {
    const own = material.material;
    if (own.kind === 'crud') return <B32RestCrudV06 lesson={own.lesson}/>;
    if (own.kind === 'table') return originalTable(own.table);
    return <div className="b32-integrated-practice">{own.blocks.map((code, index) =>
      <CodeBlock key={index} kind={code.lang} text={code.value} record="코드 비교 · 읽기 자료" sends={false}/>)}</div>;
  }
  const { source, block } = material;
  if (block === 'figure') return originalFigure(source, renderDiagramV05);
  if (block === 'table') return originalTable(source.table!);
  return <div className="b32-integrated-practice">{block === 'result' ? originalResult(source.result!) : originalPractice(source.practice!)}</div>;
}

function QuestBody({ step, current }: { step: QuestStep; current: StoryContext }) {
  return <div className="b32-v06-quest-body">{step.materials.map((material, index) => <section key={index} className="b32-v06-material">
    {material.kind === 'original' && <div className="b32-v06-material-label">
      <strong>원본 {material.source.id} · {material.source.title}</strong>
      <Link to={relatedHref(material.source.id, current)} aria-label={`원본 화면 보기 ${material.source.id}`}>원본 화면 보기</Link>
    </div>}
    {blockContent(material, current)}
  </section>)}</div>;
}

function QuestHeader({ model }: { model: QuestModel }) {
  return <>
    <Markdown components={{ p: ({ children }) => <p className="b32-integrated-question">{children}</p> }}>{model.step.question}</Markdown>
    <div className="b32-v06-evidence" aria-label="화면 근거">
      {!!model.evidenceKinds.length && <>
        <p><strong>근거</strong> {model.evidenceKinds.join(' · ')}</p>
        <details><summary>근거 자세히</summary>
          <ul>{model.used.map(screen => <li key={screen.id}>
            <strong>원본 {screen.id}</strong>
            <ul>{screen.badges.map(badge => <li key={badge}><Markdown>{badge}</Markdown></li>)}</ul>
          </li>)}</ul>
        </details>
      </>}
      {model.step.badges.map(badge => <span key={badge} className="b32-lab-badge">
        <Markdown components={{ p: ({ children }) => <>{children}</> }}>{badge}</Markdown>
      </span>)}
    </div>
  </>;
}

function QuestExplanation({ model, labLink }: { model: QuestModel; labLink: (lab: string) => string }) {
  return <>
    {explanation(model.step, lessonV05.referenceSource, labLink)}
    {model.used.length > 0 && <section aria-label="원본 해설">
      <h3>원본 해설</h3>
      {model.used.map(screen => <details key={screen.id}><summary>원본 {screen.id} · {screen.title}</summary>
        {explanation(screen, lessonV05.referenceSource, labLink)}</details>)}
    </section>}
  </>;
}

function indexScenes(current: StoryContext): LearningScene[] {
  function links(screens: readonly { id: string; title: string }[], group: string) {
    return screens.map(screen => ({ ...screen, scene: group, href: relatedHref(screen.id, current) }));
  }
  if (current.path === 'full') return learningScenes.map(scene => ({ ...scene, screens: links(scene.screens, scene.id) }));
  if (current.path === 'main') return mainGroups.map(group => ({
    id: group.id, title: group.title ?? group.id, perspective: goalLabel(group.id), concepts: [], question: '', goal: '',
    screens: links(group.steps, group.id),
  }));
  return sideGroups.map(group => ({ id: group.id, title: group.title, perspective: group.id, concepts: [],
    question: group.question, goal: '', screens: links(group.steps, group.id) }));
}

type IndexModel = {
  current: StoryContext; scenes: LearningScene[]; position: LearningPosition;
  axes: readonly Axis[]; related: string[]; cross: string[]; fullTarget: string;
};
const IndexModelContext = createContext<IndexModel | null>(null);

function positionText({ current, position, scenes }: IndexModel) {
  if (current.path === 'full') return learningLocation(position, scenes.length);
  if (current.path === 'main') return `Main Quest · ${position.scene.perspective} · ${current.id} · ${position.overall} / ${position.total}`;
  return `Side Quest · ${position.scene.id} · ${position.withinScene} / ${position.scene.screens.length}`;
}

function IndexFrame({ children, explanationOpen }: { index: number; children: ReactNode; explanationOpen: boolean }) {
  const model = useContext(IndexModelContext)!;
  const { current, scenes, position, related, cross, axes, fullTarget } = model;
  return <LearningIndexLayout scenes={scenes} current={position} explanationOpen={explanationOpen} content={{
    storageKey: 'b32-v06-learning-index',
    summary: <><p>{positionText(model)}</p><AxisChips selected={axes}/></>,
    related: !!(related.length || cross.length) && <section className="b32-v06-index-related">
      <h3>이 화면과 이어진 학습</h3><Related ids={related} current={current}/>
      {!!cross.length && <details><summary>같은 원본을 쓰는 다른 경로</summary><Related ids={cross} current={current}/></details>}
    </section>,
    footer: <div className="b32-v06-index-footer"><Link to={storyPath}>학습 허브로 돌아가기</Link>
      {current.path === 'full' ? <Link to={relatedHref(questsV06.main.steps[0].id, current)}>Main Quest 보기</Link>
        : <Link to={relatedHref(fullTarget, current)}>기존 전체 학습 경로 보기</Link>}</div>,
    groupLabel: current.path === 'full' ? undefined : scene => scene.perspective,
    groupDetails: current.path === 'full',
    screenMeta: id => <AxisChips selected={stepsById.get(id)?.axes ?? questsV06.originalAxes.get(id)!}/>,
  }}>{children}</LearningIndexLayout>;
}

function SlidePosition() {
  const model = useContext(IndexModelContext)!;
  return <div className="b32-v06-position" data-path={model.current.path}>
    <B32StructureV06 selected={model.axes}/>
    {model.current.path === 'full' ? <LearningPositionStrip scenes={model.scenes} current={model.position}/>
      : <p className="b32-position-summary">{positionText(model)}</p>}
  </div>;
}

const indexNavigation: IndexNavigation = { Frame: IndexFrame, trigger: <LearningIndexTrigger/>, position: () => <SlidePosition/> };

function moveLatest(offset: -1 | 1) {
  const hash = parsePath(window.location.hash.slice(1));
  if (hash.pathname?.toLowerCase() !== storyPath.toLowerCase()) return;
  const latest = readStoryV06(hash.search ?? '');
  if (latest.kind !== 'slide') return;
  const screens = activeScreens(latest);
  const index = screens.findIndex(screen => screen.id === latest.id);
  const target = screens[index + offset];
  return target && followStory({ path: latest.path, id: target.id }, latest);
}

function LabNotice({ id, dismiss }: { id: string; dismiss: () => void }) {
  return <div className="b32-return-note b32-return-heading">
    <p role="status">Lab {id}에서 돌아왔습니다</p><button type="button" aria-label="복귀 안내 닫기" onClick={dismiss}>닫기</button>
  </div>;
}

function QuestReview({ model, current, related, cross }: { model: QuestModel; current: StoryContext; related: string[]; cross: string[] }) {
  const { step } = model;
  const followingQuest = sideGroups[sideGroups.findIndex(group => group.id === step.group) + 1];
  return <div className="b32-v06-ui">
    <details><summary>원본 화면</summary><Related ids={step.sourceScreens.map(screen => screen.id)} current={current}/></details>
    {!!related.length && <details><summary>이어 보기</summary><Related ids={related} current={current}/></details>}
    {!!cross.length && <details><summary>같은 원본을 쓰는 다른 경로</summary><Related ids={cross} current={current}/></details>}
    {step.path === 'side' && sideGroups.find(group => group.id === step.group)?.steps.at(-1)?.id === step.id &&
      <nav className="b32-v06-cross-links" aria-label="탐구 이어가기">
        {followingQuest &&
          <Link to={relatedHref(followingQuest.id, current)}>
            다음 탐구 {followingQuest.id}
          </Link>}
        <Link to={storyPath}>학습 허브</Link>
        {current.ret && <Link to={storyHref(storyPosition(current.ret)!)}>{current.ret} 화면으로 돌아가기</Link>}
      </nav>}
  </div>;
}

function relatedIds(step: QuestStep) {
  return [...new Set([...step.related, ...(sideGroups.find(group => group.id === step.group)?.related ?? [])])];
}

function Slide({ current }: { current: Extract<ReturnType<typeof readStoryV06>, { kind: 'slide' }> }) {
  const screens = activeScreens(current);
  const index = screens.findIndex(screen => screen.id === current.id);
  const model = modelById.get(current.id);
  const scenes = indexScenes(current);
  const group = scenes.find(group => group.screens.some(screen => screen.id === current.id))!;
  const origins = model?.step.sourceScreens.map(screen => screen.id) ?? [current.id];
  const indexModel: IndexModel = {
    current, scenes, position: { id: current.id, scene: group, withinScene: group.screens.findIndex(screen => screen.id === current.id) + 1,
      overall: index + 1, total: screens.length },
    axes: model?.step.axes ?? questsV06.originalAxes.get(current.id)!,
    related: model ? relatedIds(model.step) : [...new Set(screens[index].explanationGuides.filter(guide => guide.href.startsWith('lab:')).map(guide => guide.href))],
    cross: sameSources(origins, current.path),
    fullTarget: origins[0],
  };
  const labLink = (lab: string) => labHrefV06(lab, { from: current.id, ret: current.ret });
  const returnTarget = storyPosition(current.ret);
  const deck: DeckNavigation = {
    state: { overview: false, index, canonical: current.canonical, notice: current.notice, returnId: current.fromLab },
    href: index => followStory({ path: current.path, id: screens[index].id }, current),
    latestMove: moveLatest,
    dismissReturnHref: storyHref({ ...current, fromLab: undefined }),
    termHref: term => storyTermHref(term, current),
    extraHeader: returnTarget && <div className="b32-return-note b32-v06-cross-return">
      <Link to={storyHref(returnTarget)}>← {returnTarget.id} 화면으로 돌아가기</Link>
    </div>,
    select: model && { label: '단계 선택', options: screens.map((screen, index) => ({ label: `${screen.id} · ${screen.title}`, index })) },
    extraReview: model && <QuestReview model={model} current={current} related={indexModel.related} cross={indexModel.cross}/>,
    hideCaption: Boolean(model),
  };

  return <IndexModelContext.Provider value={indexModel}>
    {model ? <B32Story<(typeof screens)[number]> deck={deck} returnNote={(id, _, dismiss) => <LabNotice id={id} dismiss={dismiss}/>} integrated={{
      lesson: { ...lessonV05, screens }, introActions: null, introOrientation: null, indexNavigation, header: () => <QuestHeader model={model}/>,
      body: () => <QuestBody step={model.step} current={current}/>,
      explanation: () => <QuestExplanation model={model} labLink={labLink}/>,
      guides: () => references(model.guides, current.id, labLink),
    }}/> : <IntegratedStoryView lesson={lessonV05} labLink={labLink} deck={deck} indexNavigation={indexNavigation} renderDiagram={renderDiagramV05}/>}
  </IndexModelContext.Provider>;
}

export default function B32StoryV06() {
  const { search, pathname } = useLocation();
  const navigate = useNavigate();
  const state = readStoryV06(search);
  const [hubNotice, setHubNotice] = useState('');
  useEffect(() => {
    if (state.kind === 'slide') {
      setHubNotice('');
      return;
    }
    if (state.notice) setHubNotice(state.notice);
    if (pathname + search !== state.canonical) navigate(state.canonical, { replace: true });
  }, [state.kind, state.notice, state.canonical, pathname, search, navigate]);

  return state.kind === 'hub' ? <B32HubV06 state={state} notice={hubNotice} dismissNotice={() => setHubNotice('')}/> : <Slide current={state}/>;
}
