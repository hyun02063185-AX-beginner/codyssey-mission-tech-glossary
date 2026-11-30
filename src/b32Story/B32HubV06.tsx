import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { Link, parsePath, useNavigate } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import B32Figure from './B32Figure';
import Markdown from './B32MarkdownV04';
import B32StructureV06, { AxisChips } from './B32StructureV06';
import { learningScenes } from './learningIndexV05';
import { getLab } from './labContent';
import { storyPath } from './content';
import { lessonV05 } from './lessonV05';
import type { Axis } from './parseQuestsV06';
import { axisNames, hubItems, hubTabNames, hubTabs, mainGroups, matchedAxis, questsV06, sideGroups, toggleAxis } from './questsV06';
import { hubHref, labHrefV06, readStoryV06, relatedHref, type StoryLocation, type StoryContext } from './routeV06';

const { hub, main, practice } = questsV06;
const { intro } = lessonV05;
const fullStart = relatedHref(lessonV05.screens[0].id);
const circled = ['①', '②', '③', '④', '⑤'];
export const goalLabel = (id: string) => questsV06.goals.has(id) ? `목표 ${circled[Number(id) - 1]}` : id;

export function GoalListV06({ current }: { current?: StoryContext }) {
  return <ol className="b32-v06-goals">
    {intro.goals.map((goal, index) => {
      const group = mainGroups.find(item => item.id === String(index + 1))!;
      return <li key={group.id}><Markdown>{goal}</Markdown>
        <Link to={relatedHref(group.steps[0].id, current)}>{group.steps[0].id}–{group.steps.at(-1)!.id} 보기</Link></li>;
    })}
  </ol>;
}

function Highlight({ axes, active }: { axes: readonly Axis[]; active?: Axis }) {
  return <><AxisChips selected={axes}/>{active && <strong className="b32-v06-related-badge">관련</strong>}</>;
}

export default function B32HubV06({ state, notice, dismissNotice }: {
  state: Extract<StoryLocation, { kind: 'hub' }>; notice: string; dismissNotice: () => void;
}) {
  const navigate = useNavigate();
  const activeTab = state.tab;
  const activeAxes = state.axes;
  const heading = useRef<HTMLHeadingElement>(null);
  const axisStatus = useRef<HTMLParagraphElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const items = hubItems[activeTab];
  const related = items.filter(item => matchedAxis(item, activeAxes)).length;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    document.title = `B3-2 · ${intro.title}`;
    return () => { document.title = '코디세이 기술용어 사전'; };
  }, []);

  function currentHub() {
    // HashRouter writes the new address before React commits the matching view.
    const { pathname, search } = parsePath(window.location.hash.slice(1));
    if (pathname?.toLowerCase() !== storyPath.toLowerCase()) return;
    const latest = readStoryV06(search ?? '');
    if (latest.kind === 'hub') return latest;
  }

  function setTab(tab: typeof activeTab) {
    const latest = currentHub();
    if (latest && tab !== latest.tab) navigate(hubHref(tab, latest.axes), { replace: true });
  }

  function toggleHubAxis(axis: Axis) {
    const latest = currentHub();
    if (latest) navigate(hubHref(latest.tab, toggleAxis(latest.axes, axis)), { replace: true });
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const selectedIndex = hubTabs.indexOf(currentHub()?.tab ?? activeTab);
    const last = hubTabs.length - 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last : event.key === 'ArrowLeft' ? (selectedIndex || hubTabs.length) - 1
      : event.key === 'ArrowRight' ? (selectedIndex + 1) % hubTabs.length : undefined;
    if (next === undefined) return;
    event.preventDefault();
    tabList.current?.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus();
    setTab(hubTabs[next]);
  }

  return <PresentationSurface>
    <LearningFocusNav missionId="main-m06" active="story" storyHref={state.canonical}><PresentationThemeSelector/></LearningFocusNav>
    <main className="b32-hub b32-v06-ui">
      <header className="b32-v06-title">
        <p>B3-2 · 본과정 M06</p><h1 ref={heading} tabIndex={-1}>{intro.title}</h1><p>{hub.subtitle}</p>
      </header>
      <B32StructureV06 selected={activeAxes} toggle={toggleHubAxis}/>
      <div className="b32-v06-axis-controls">
        <p ref={axisStatus} tabIndex={-1} aria-live="polite" aria-atomic="true">기술 축: {activeAxes.length
          ? `${activeAxes.map(axis => axisNames[axis]).join(' · ')} · ${hubTabNames[activeTab]} 관련 ${related} / ${items.length}`
          : '전체'}</p>
        <button type="button" disabled={!activeAxes.length} onClick={() => {
          axisStatus.current?.focus({ preventScroll: true });
          const latest = currentHub();
          if (latest) navigate(hubHref(latest.tab), { replace: true });
        }}>전체 보기</button>
      </div>
      <p className="b32-v06-axis-guide">{hub.axisGuide}</p>
      {notice && <p role="status">{notice} <button type="button" onClick={dismissNotice}>안내 닫기</button></p>}
      <div className="b32-v06-tab-row">
        <div role="tablist" aria-label="학습 경로" className="b32-v06-tabs" ref={tabList}>
          {hubTabs.map(tab => <button key={tab} type="button" role="tab" id={`b32-tab-${tab}`}
            aria-controls={`b32-panel-${tab}`} aria-selected={activeTab === tab} tabIndex={activeTab === tab ? 0 : -1}
            onKeyDown={onTabKey} onClick={() => setTab(tab)}>{hubTabNames[tab]} <span>{hubItems[tab].length}</span></button>)}
        </div>
        <Link to={fullStart}>전체 {lessonV05.screens.length}화면 순서로 보기 →</Link>
      </div>

      <section id="b32-panel-main" role="tabpanel" aria-labelledby="b32-tab-main" hidden={activeTab !== 'main'} className="b32-v06-tab-panel">
        <p>{hub.introductions.main}</p><Link className="b32-v06-start" to={relatedHref(main.steps[0].id)}>Main Quest 시작 ({main.steps[0].id}) →</Link>
        <ol className="b32-v06-path-list">
          {mainGroups.map(group => <li key={group.id} className="b32-v06-goal-group">
            {group.title ? <details><summary><strong>{goalLabel(group.id)} · {group.title}</strong></summary><Markdown>{intro.goals[Number(group.id) - 1]}</Markdown></details>
              : <h3>{goalLabel(group.id)}</h3>}
            <ol>{group.steps.map(step => {
              const axis = matchedAxis(step, activeAxes);
              return <li key={step.id} data-tone={axis} data-related={axis ? true : undefined}>
                <Link to={relatedHref(step.id)}>{step.id} · {step.title}</Link>
                <Highlight active={axis} axes={step.axes}/><Markdown>{step.message}</Markdown>
              </li>;
            })}</ol>
          </li>)}
        </ol>
      </section>

      <section id="b32-panel-side" role="tabpanel" aria-labelledby="b32-tab-side" hidden={activeTab !== 'side'} className="b32-v06-tab-panel">
        <p>{hub.introductions.side}</p><Link className="b32-v06-start" to={relatedHref(sideGroups[0].id)}>Side Quest 시작 ({sideGroups[0].id}) →</Link>
        <ol className="b32-v06-cards">
          {sideGroups.map(quest => {
            const axis = matchedAxis(quest, activeAxes);
            return <li key={quest.id} data-tone={axis} data-related={axis ? true : undefined}>
              <h3>{quest.id} · {quest.title}</h3><Markdown>{quest.question}</Markdown>
              <Highlight active={axis} axes={quest.axes}/><p>화면 {quest.steps.length}개</p>
              <Link to={relatedHref(quest.id)}>탐구 시작 <span className="b32-index-visually-hidden">{quest.id}</span>→</Link>
              {quest.related.filter(link => link.startsWith('lab:')).map(link => <Link className="b32-v06-lab-chip" key={link} to={relatedHref(link)}>Lab {link.slice(4)}</Link>)}
              <details><summary>화면 목록</summary><ol>{quest.steps.map(step => <li key={step.id}><Link to={relatedHref(step.id)}>{step.id} · {step.title}</Link></li>)}</ol></details>
            </li>;
          })}
        </ol>
      </section>

      <section id="b32-panel-lab" role="tabpanel" aria-labelledby="b32-tab-lab" hidden={activeTab !== 'lab'} className="b32-v06-tab-panel">
        <p>{hub.introductions.lab}</p><Link className="b32-v06-start" to={labHrefV06(practice.steps[0].lab)}>Lab 01부터 시작 →</Link>
        <section aria-label="실습 출발점"><h3>실습 출발점</h3><Markdown>{intro.practice}</Markdown></section>
        <ol className="b32-v06-cards">
          {practice.steps.map(step => {
            const lab = getLab(step.lab)!;
            const axis = matchedAxis(step, activeAxes);
            return <li key={step.id} data-tone={axis} data-related={axis ? true : undefined}>
              <Link to={labHrefV06(lab.id)}>Lab {lab.id} · {lab.originalTitle}</Link>
              <Markdown>{step.observation}</Markdown><p>핵심 {lab.minutes} · API {lab.calls.replaceAll('*', '')}회 · 키 {lab.key.replaceAll('*', '')}</p>
              <Highlight active={axis} axes={step.axes}/>
              {['07', '08'].includes(lab.id) && <p className="b32-v06-cost">API 키 필요 · 사용량·비용 발생 가능</p>}
            </li>;
          })}
        </ol>
      </section>

      <section className="b32-v06-orientation" aria-labelledby="b32-v06-orientation">
        <h2 id="b32-v06-orientation">공식 학습 목표와 강의 안내</h2>
        <h3>핵심 질문</h3><Markdown>{intro.question}</Markdown>
        <h3>공식 학습 목표</h3><GoalListV06/>
        <h3>초안 안내</h3><Markdown>{intro.draftDefinition}</Markdown>
        <h3>학습 안내</h3><Markdown>{hub.learning}</Markdown>
        <h3>기존 학습 안내와 전제</h3><Markdown>{intro.learningGuide}</Markdown>
        <h3>강의 안내</h3><Markdown>{hub.teaching}</Markdown>
        <h3>전체 경로</h3><Markdown>{hub.full}</Markdown>
        <ol>{learningScenes.map(scene => <li key={scene.id}><Link to={scene.screens[0].href}>Scene {scene.id} · {scene.title} · 화면 {scene.screens.length}개</Link></li>)}</ol>
        <details><summary>전체 구조 그림 (F1)</summary><B32Figure desktop={intro.desktop} mobile={intro.mobile}/></details>
        <p><Link to={relatedHref(hub.original.id)}>자세한 흐름도({hub.original.id}) 보기</Link></p>
        <Link to={labHrefV06(undefined, {}, '#근거-표시')}>근거 표시 안내</Link>
      </section>
    </main>
  </PresentationSurface>;
}
