import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link, parsePath, useLocation, useNavigate } from 'react-router-dom';
import { storyConceptHref } from '../b32ConceptMap/paths';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import B32HubV08 from './B32HubV08';
import { RestExplanation, RestVisual, restLead } from './B32PrereqV08';
import { prerequisiteLabel } from './parseLearningV08';
import B32WhereV07 from './B32WhereV07';
import B32VisualsV08, { ChannelComparison, hasCaseSources } from './B32VisualsV08';
import B32FlowStripV08 from './B32FlowStripV08';
import { LearningIndexLayout, LearningIndexTrigger, ScreenLinks } from './B32LearningIndex';
import type { LearningScene } from './learningIndexV05';
import { activeSlides, allowsMain, learning, lensPath } from './learningV08';
import { followStory, hubHref, prerequisiteBoundary, readStoryV08, storyHref, storyLabHref, termStoryHref, type StoryContext } from './routeV08';
import Markdown from './B32MarkdownV04';
import { Inline, Sample } from './B32VisualPartsV07';
import { prompts } from './storyEvidence';
import { storyPath } from './storyAddress';
import './b32V07.css';
import './b32V08.css';
import './b32PrereqV08.css';
// The shell and its mission adapter override the legacy V07/V08 rules in this order.
import StoryShell from '../missionUI/StoryShell';
import './b32V08MainLayout.css';

const interactive = 'button,a,select,input,textarea,summary,[contenteditable],[tabindex="0"]';
const indexStorageKey = 'b32-v08-learning-index';
const titleFor = (id: string) => (learning.units.get(id) ?? learning.steps.get(id))!.title;
const panelId = 'v07-explanation';
const panelTitleId = 'v07-explanation-title';
const shellIds = {
  explanation: panelId, explanationTitle: panelTitleId,
  index: 'b32-learning-index-panel', indexTitle: 'b32-learning-index-heading',
  indexDialog: 'b32-index-full', indexGroupPrefix: 'b32-index-scene-',
};
const shellClasses = {
  deck: 'v07-deck', slide: 'v07-slide', sceneTitle: 'v07-slide-title', bottomNav: 'v07-slide-nav',
  explanation: 'v07-explanation', explanationBody: 'v07-explanation-body',
  indexTrigger: 'b32-index-trigger', indexPanel: 'b32-index-panel', indexHead: 'b32-index-head',
  indexActions: 'b32-index-actions', indexScroll: 'b32-index-scroll', indexScenes: 'b32-index-scenes',
  indexSceneToggle: 'b32-index-scene-toggle', indexSceneContent: 'b32-index-scene-content',
  indexRail: 'b32-index-rail', indexRailIcon: 'b32-index-rail-icon',
};

function indexScenes(current: StoryContext): LearningScene[] {
  const path = lensPath(current.lens);
  const active = learning.steps.get(current.id)?.quest;
  const side = (active && !path.side.includes(active) ? [...path.side, active] : path.side)
    .filter(id => !learning.quests.get(id)?.prerequisite);
  function scene(id: string, title: string, ids: string[]): LearningScene {
    return { id, title, question: '', goal: '', perspective: title, concepts: [],
      screens: ids.map(target => ({ id: target, title: titleFor(target), scene: id, href: followStory(target, current) })) };
  }
  const prerequisite = [...learning.quests.values()].filter(quest => quest.prerequisite);
  return [...prerequisite.map(quest => scene(quest.id, prerequisiteLabel, quest.steps.map(step => step.id))),
    scene('Main', 'Main Quest', path.order), ...side.map(id => {
    const quest = learning.quests.get(id)!;
    return scene(id, quest.title + (path.side.includes(id) ? '' : ' · 직접 연 탐구'), quest.steps.map(step => step.id));
  })];
}

const mainOrder = lensPath('all').order;
const mainSceneHref = (number: number) => storyHref({ lens: 'all', id: mainOrder[number - 1] });

function SceneCopy({ text }: { text: string }) {
  const links = text.replace(/(전체 관점 장면 (\d+))(?:(\s*[~·]\s*)(\d+))?(?=\s*(?:·\s*)?참고|\s*\(참고)/g,
    (match, label: string, first: string, separator?: string, last?: string) => {
      if (!mainOrder[Number(first) - 1] || (last && !mainOrder[Number(last) - 1])) return match;
      const link = (display: string, number: string) => '[' + display + '](' + mainSceneHref(Number(number)) + ')';
      return link(label, first) + (last ? separator + link(last, last) : '');
    });
  return <Markdown components={{
    p: ({ children }) => <>{children}</>,
    a: ({ href, children }) => href ? <Link to={href}>{children}</Link> : <>{children}</>,
  }}>{links}</Markdown>;
}

function Slide({ current, notice, dismiss, mapQuery }: { current: StoryContext; notice: string; dismiss: () => void; mapQuery?: string }) {
  const { id, lens, ret, fromLab } = current;
  const path = lensPath(lens);
  const route = activeSlides(lens, id);
  const index = route.findIndex(item => item.id === id);
  const slide = route[index];
  const step = learning.steps.get(id);
  const quest = step ? learning.quests.get(step.quest)! : undefined;
  const prerequisite = quest?.prerequisite;
  const unit = learning.units.get(id);
  const copy = unit?.copy;
  const selectedQuestion = unit?.questions.get(lens);
  const carry = selectedQuestion?.carry ?? copy?.carry;
  const moved = copy?.moved.filter(item => !item.lens || item.lens === lens) ?? [];
  const question = selectedQuestion?.question ?? step!.question;
  const relatedLabs = slide.labs.filter(lab => path.labs.includes(lab));
  const relatedSide = slide.quests.filter(questId => path.side.includes(questId) || learning.quests.get(questId)?.prerequisite);
  const navigate = useNavigate();
  const [openKey, setOpenKey] = useState<string>();
  const screenKey = lens + ':' + id;
  const main = Boolean(unit);
  const open = openKey === screenKey;
  const heading = useRef<HTMLHeadingElement>(null);
  const explanation = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const positionText = prerequisite ? `사전 학습 ${index + 1} / ${route.length}` : quest ? `${quest.title.split(' — ')[0]} · 탐구 ${index + 1} / ${route.length} · ${step!.stage}`
    : `Main ${index + 1} / ${route.length}`;
  const scenes = indexScenes(current);
  const scene = scenes.find(item => item.id === (quest?.id ?? 'Main'))!;
  const indexPosition = { id, scene, withinScene: index + 1, overall: index + 1, total: route.length };

  useLayoutEffect(() => {
    setOpenKey(undefined);
    if (!main && !prerequisite) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
  }, [screenKey, main, prerequisite]);
  useEffect(() => {
    document.title = `${slide.title} · B3-2`;
    return () => { document.title = '코디세이 기술용어 사전'; };
  }, [slide.title]);
  useLayoutEffect(() => {
    if (open && !main && !prerequisite) explanation.current?.focus({ preventScroll: !window.matchMedia('(width < 1240px)').matches });
  }, [open, main, prerequisite]);

  function closePanel() {
    setOpenKey(undefined);
    trigger.current?.focus({ preventScroll: !window.matchMedia('(width < 1240px)').matches });
  }
  function togglePanel() {
    if (open) closePanel();
    else setOpenKey(screenKey);
  }
  useEffect(() => {
    if (main || prerequisite) return;
    function shortcuts(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof HTMLElement && event.target.closest('dialog[open]')) return;
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        closePanel();
      }
      if (event.key.toLowerCase() !== 'p' ||
        event.target instanceof HTMLElement && event.target.closest('input,textarea,select,[contenteditable]')) return;
      event.preventDefault();
      if (open) closePanel();
      else setOpenKey(screenKey);
    }
    window.addEventListener('keydown', shortcuts);
    return () => window.removeEventListener('keydown', shortcuts);
  }, [open, screenKey, main, prerequisite]);

  function move(offset: -1 | 1) {
    const { pathname, search } = parsePath(window.location.hash.slice(1));
    if (pathname?.toLowerCase() !== storyPath.toLowerCase()) return;
    const latest = readStoryV08(search ?? '');
    if (latest.kind !== 'slide') return;
    const slides = activeSlides(latest.lens, latest.id);
    const next = slides[slides.findIndex(item => item.id === latest.id) + offset];
    if (next) navigate(followStory(next.id, latest));
    else if (learning.steps.get(latest.id)?.prerequisite) navigate(prerequisiteBoundary(latest, offset));
  }

  function onKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing ||
        (event.target instanceof HTMLElement && event.target.closest(interactive))) return;
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault(); move(-1);
    } else if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault(); move(1);
    }
  }

  const back = ret && <Link to={storyHref({ lens, id: ret })}>← {titleFor(ret)} 화면으로 돌아가기</Link>;
  const sideLink = (questId: string) => followStory(learning.quests.get(questId)!.steps[0].id, current);
  const atEnd = index === route.length - 1;
  const caseSources = copy && hasCaseSources(slide.visual);
  const note = selectedQuestion?.note && <p>{path.name} 관점 · <SceneCopy text={selectedQuestion.note}/></p>;
  const goals = copy?.goalReview && <section className="v08-goals" aria-labelledby="v08-goals-title">
    <h2 id="v08-goals-title">목표 되짚기</h2>
    <ol>{copy.goalReview.map(goal => <li key={goal.title}>
      <Inline>{goal.title}</Inline> — 장면 {goal.scenes.map((number, i) => <span key={number}>
        {i > 0 && ' · '}<Link to={mainSceneHref(number)}>{number}</Link>
      </span>)} — <Inline>{goal.text}</Inline>
    </li>)}</ol>
  </section>;
  function visualFooter(source: ReactNode, sourceLink: (label: string) => ReactNode) {
    return <>
      {(note || copy?.supplement) && <div className="v08-followup">
        {note}
        {copy?.supplement && <p className="v08-caution"><strong>주의</strong>{' '}<span><SceneCopy text={copy.supplement}/></span></p>}
      </div>}
      <p className="story-source">{source}{caseSources ? ' — 장면 공통 출처와 근거 전문은 ' : ' '}
        {sourceLink(caseSources ? '설명 (P)' : '근거 전문은 설명 (P)')}
      </p>
    </>;
  }
  const explanationBody = (
    <>
      {(carry || moved.length > 0) && <>
        <h3>화면에서 옮긴 문장 (원고 그대로)</h3>
        <ul>
          {carry && <li><strong>이어받기</strong> <SceneCopy text={carry}/></li>}
          {moved.map(({ label, text }) => <li key={label}><strong>{label}</strong> <SceneCopy text={text}/></li>)}
        </ul>
      </>}
      <Markdown>{slide.explanation}</Markdown>
      {slide.table && <>
        {copy && <h3>비교 표</h3>}
        {(id === 'git-result' || id === 'http-response') && <ChannelComparison/>}
        <Markdown>{slide.table}</Markdown>
      </>}
      {id === 'request-json' && <details><summary>커밋 작성 규칙 전문</summary>
        <Sample>{prompts.commit.trim()}</Sample></details>}
      {slide.code.map(({ lang, value }, i) => <pre className="v07-sample" tabIndex={0} key={i}><code className={`language-${lang}`}>{value}</code></pre>)}
      {slide.crud && <><h3>예제 요청과 결과 표</h3><Markdown>{slide.crud.table}</Markdown><Markdown>{slide.crud.rules}</Markdown></>}
      <details><summary>이해 확인</summary><Markdown>{slide.check.question}</Markdown>
        <details><summary>답 보기</summary><Markdown>{slide.check.answer}</Markdown></details>
      </details>
      <h3>{caseSources ? '출처 · 근거 전문' : '근거'}</h3>
      {caseSources && <p><Inline>{copy.caption}</Inline></p>}
      <ul>{slide.evidence.map(item => <li key={item}><Inline>{item}</Inline></li>)}</ul>
      {(relatedLabs.length > 0 || relatedSide.length > 0) && <><h3>관련 실습·탐구</h3><ul>
        {relatedLabs.map(lab => <li key={lab}><Link to={storyLabHref(lab, current)}>Lab {lab}</Link></li>)}
        {relatedSide.map(id => <li key={id}><Link to={sideLink(id)}>{learning.quests.get(id)!.title}</Link></li>)}
      </ul></>}
      <h3>용어</h3><ul>{slide.terms.map(term => <li key={term}><Link to={termStoryHref(term, current)}>{term}</Link></li>)}</ul>
      {copy && <details><summary>발표자 노트</summary><Markdown>{copy.speakerNotes}</Markdown></details>}
    </>
  );
  const chrome = <LearningFocusNav key={prerequisite ? screenKey : 'story'} missionId="main-m06" active="story" compact
    storyHref={storyHref(current)} conceptHref={storyConceptHref(storyHref(current).slice(storyPath.length + 1), mapQuery)}>
    <PresentationThemeSelector/>
  </LearningFocusNav>;
  const indexSummary = <p>관점: {path.name} · {positionText}</p>;
  const indexFooter = <div className="v07-index-footer">
    <h3>Practice Lab</h3><ul>{path.labs.map(lab => <li key={lab}><Link to={storyLabHref(lab, current)}>Lab {lab}</Link></li>)}</ul>
    <Link to={hubHref(lens)}>학습 허브로</Link><Link to={hubHref(lens)}>관점 바꾸기</Link>
  </div>;
  const lensChip = <span className="v07-chip" data-tone={lens}>관점: {path.name}</span>;
  const progress = <strong data-v07-progress>{positionText}</strong>;
  const hubLink = <Link to={hubHref(lens)}>학습 허브</Link>;
  const screenLabel = (title: string, ordinal: number) => `${ordinal} · ${title}`;
  const railLabel = (item: LearningScene) => item.title === 'Main Quest' ? 'Main' : item.title.split(' — ')[0].replace('Side Quest ', '');
  const related = (atEnd || back) && <nav className="v07-actions" aria-label="관련 경로와 복귀">
    {back}
    {atEnd && <>
      <Link to={hubHref(lens)}>학습 허브로</Link>
      {quest ? allowsMain(lens, quest.connection) && <Link to={followStory(quest.connection, current)}>미션 연결 단위로</Link> : <>
        {path.side[0] && <Link to={sideLink(path.side[0])}>{learning.quests.get(path.side[0])!.title}</Link>}
        {path.labs[0] && <Link to={storyLabHref(path.labs[0], current)}>Practice · Lab {path.labs[0]}</Link>}
      </>}
    </>}
  </nav>;
  const notices = <>
    {notice && <p className="v07-notice" role="status">{notice} <button type="button" onClick={dismiss}>안내 닫기</button></p>}
    {fromLab && <p className="v07-notice" role="status">Lab {fromLab}에서 돌아왔습니다. <button type="button"
      onClick={() => navigate(storyHref({ id, lens, ret }), { replace: true })}>복귀 안내 닫기</button></p>}
  </>;
  const restHref = relatedSide.includes('rest') ? sideLink('rest') : undefined;

  if (prerequisite && step) {
    const restCopy = step.prerequisite!;
    const returnLabel = ret ? `${titleFor(ret)} 장면으로 돌아가기` : undefined;
    const nextCopy = atEnd && ret ? prerequisite.returns.get(ret) : restCopy.next;
    return <PresentationSurface><div className="mission-story-shell b32-rest" data-lens={lens}>
      {chrome}
      <StoryShell screenKey={screenKey} storageKey={indexStorageKey} ids={shellIds}
        deckData={{ 'data-slide': id, 'data-path': 'side' }}
        navigation={{ context: <span className="rest-lens">관점: {path.name}</span>, progress, hub: hubLink,
          position: positionText, previousTitle: route[index - 1]?.title ?? returnLabel ?? '학습 허브',
          nextTitle: route[index + 1]?.title ?? returnLabel ?? 'Main Story 시작', move }}
        index={{ currentScreen: id, currentGroup: scene.id, summary: indexSummary, footer: indexFooter,
          groups: scenes.map(item => ({ id: item.id, title: item.title, screenCount: item.screens.length,
            content: <ScreenLinks scene={item} currentId={id} screenLabel={screenLabel}/> })),
          railItems: scenes.map(item => ({ id: item.id, href: item.screens[0].href, label: item.title, text: railLabel(item) })) }}
        flow={<ol className="story-flow" aria-label="학습 단계">{prerequisite.stages.map(stage =>
          <li key={stage} aria-current={stage === step.stage ? 'step' : undefined}>{stage}</li>)}</ol>}
        sceneTitle={<><span className="rest-eyebrow">{prerequisiteLabel}</span> · {step.stage} · {step.title}</>}
        question={<Inline>{step.question}</Inline>}
        lead={<p className="story-lead"><Inline>{restLead(step)}</Inline></p>}
        visual={sourceLink => <RestVisual key={screenKey} step={step} sourceLink={sourceLink}/>}
        next={nextCopy && <p className="story-next"><b>다음 단계</b> · <Inline>{nextCopy}</Inline></p>}
        afterNavigation={<>{returnLabel && <nav className="rest-return" aria-label="관련 경로와 복귀">
          <Link to={prerequisiteBoundary(current, -1)}>← {returnLabel}</Link></nav>}{notices}</>}
        explanationTitle={step.title} explanation={<RestExplanation step={step} current={current}/>}/>
    </div></PresentationSurface>;
  }

  return <PresentationSurface>
    <div className={'b32-v07 b32-v08 v07-story' + (unit ? ' story-layout story-layout--pc mission-story-shell story-shell--legacy-styles' : '')}
      data-lens={lens}>
      {chrome}
      {unit ? <StoryShell legacyClasses={shellClasses} deckData={{ 'data-slide': id, 'data-path': 'main' }}
        screenKey={screenKey} storageKey={indexStorageKey} ids={shellIds}
        navigation={{
          context: lensChip, progress, hub: hubLink, position: <>{index + 1} / {route.length}</>,
          previousTitle: route[index - 1]?.title, nextTitle: route[index + 1]?.title, move,
        }}
        index={{
          currentScreen: id, currentGroup: scene.id, summary: indexSummary, footer: indexFooter,
          groups: scenes.map(item => ({
            id: item.id, title: item.title, screenCount: item.screens.length,
            content: <ScreenLinks scene={item} currentId={id} screenLabel={screenLabel}/>,
          })),
          railItems: scenes.map(item => ({ id: item.id, href: item.screens[0].href, label: item.title, text: railLabel(item) })),
        }}
        sceneTitle={slide.title} question={<Inline>{question}</Inline>}
        flow={id !== 'intro' && <B32FlowStripV08 position={unit.flow} scene={index + 1} total={route.length} hideCount/>}
        lead={<p className="v08-lead story-lead">{copy ? <SceneCopy text={copy.description}/> : <strong><Inline>{slide.message}</Inline></strong>}</p>}
        visual={sourceLink => <B32VisualsV08 key={screenKey} slide={slide} lens={lens} caption={copy?.caption}
          restHref={restHref} renderFooter={source => visualFooter(source, sourceLink)}/>}
        next={copy && <p className="v08-next story-next"><strong>다음 →</strong> <SceneCopy text={selectedQuestion?.next ?? copy.next}/></p>}
        afterNavigation={<>{goals}{related}{notices}</>} explanationTitle={slide.title} explanation={explanationBody}/>
      : <LearningIndexLayout scenes={scenes} current={indexPosition} explanationOpen={open} storageKey={indexStorageKey}
        content={{ groupDetails: false, groupLabel: item => item.title, screenLabel, railLabel, summary: indexSummary, footer: indexFooter }}>
        <div className="v07-deck" data-slide={id} data-path={quest ? 'side' : 'main'}>
          <main className="v07-slide" onKeyDown={onKeys}>
            <header className="v07-slide-head">
              <LearningIndexTrigger/>{lensChip}{progress}{hubLink}
            </header>
            <>
              <B32WhereV07 location={slide.location} related structure={learning}/>
              <p className="v07-slide-title">{slide.title}{quest && !path.side.includes(quest.id) && <small> · 직접 연 탐구</small>}</p>
              <h1 ref={heading} tabIndex={-1}><Inline>{question}</Inline></h1>
              <B32VisualsV08 key={screenKey} slide={slide} lens={lens} restHref={restHref}/>
              <div className="v07-message"><p><strong><Inline>{slide.message}</Inline></strong></p>{note}</div>
              <nav className="v07-slide-nav" aria-label="슬라이드 탐색">
                <button type="button" disabled={index === 0} onClick={() => move(-1)}>← 이전{index > 0 && `: ${route[index - 1].title}`}</button>
                <span>{index + 1} / {route.length}</span>
                <button type="button" disabled={atEnd} onClick={() => move(1)}>다음{!atEnd && `: ${route[index + 1].title}`} →</button>
                <button ref={trigger} type="button" aria-expanded={open} aria-controls={panelId}
                  aria-keyshortcuts="P" onClick={togglePanel}>{open ? '설명 닫기' : '설명 보기'} (P)</button>
              </nav>
              {related}
            </>
            {notices}
          </main>
          <section className="v07-explanation" id={panelId} aria-labelledby={panelTitleId} hidden={!open}>
            <header><h2 id={panelTitleId} ref={explanation} tabIndex={-1}>{slide.title}</h2>
              <button type="button" onClick={closePanel}>닫기</button></header>
            <div key={screenKey} className="v07-explanation-body" tabIndex={0}>{explanationBody}</div>
          </section>
        </div>
      </LearningIndexLayout>}
    </div>
  </PresentationSurface>;
}

export default function B32StoryV08() {
  const { pathname, search, state: locationState } = useLocation();
  const mapQuery = typeof locationState?.b32ConceptQuery === 'string' ? locationState.b32ConceptQuery : undefined;
  const navigate = useNavigate();
  const state = readStoryV08(search);
  const [notice, setNotice] = useState<{ location: string; text: string }>();
  useEffect(() => {
    if (state.notice) setNotice({ location: state.canonical, text: state.notice });
    else setNotice(previous => previous?.location === state.canonical ? previous : undefined);
    if (pathname + search !== state.canonical) navigate(state.canonical, { replace: true, state: locationState });
  }, [navigate, pathname, search, state.canonical, state.notice, locationState]);
  const message = state.notice || (notice?.location === state.canonical ? notice.text : '');
  const dismiss = () => setNotice(undefined);
  return state.kind === 'hub' ? <B32HubV08 lens={state.lens} notice={message} dismiss={dismiss}/>
    : <Slide current={state} notice={message} dismiss={dismiss} mapQuery={mapQuery}/>;
}
