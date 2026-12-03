import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, parsePath, useNavigate } from 'react-router-dom';
import { storyConceptHref } from '../b32ConceptMap/paths';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { learning, lensPath, goalTexts, orientation } from './learningV07';
import { lensIds, type Lens } from './parseLearningV07';
import { hubHref, labHrefV07, readStoryV07, storyHref } from './routeV07';
import { MissionGraph } from './B32WhereV07';
import Markdown from './B32MarkdownV04';
import { getLab } from './labContent';
import { Inline } from './B32VisualPartsV07';

export default function B32HubV07({ lens, notice, dismiss }: { lens: Lens; notice: string; dismiss: () => void }) {
  const { hub } = learning;
  const path = lensPath(lens);
  const navigate = useNavigate();
  const title = useRef<HTMLHeadingElement>(null);
  const [pendingLens, setPendingLens] = useState<Lens>();
  const checkedLens = pendingLens ?? lens;
  useLayoutEffect(() => { setPendingLens(undefined); }, [lens]);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    document.title = `B3-2 · ${hub.title}`;
    return () => { document.title = '코디세이 기술용어 사전'; };
  }, [hub.title]);
  function select(value: Lens, toggle = false) {
    const latest = readStoryV07(parsePath(window.location.hash.slice(1)).search ?? '');
    if (latest.kind !== 'hub') return;
    const target = toggle && latest.lens === value ? 'all' : value;
    if (latest.lens !== target) {
      // Native radios reflect the click before HashRouter commits the new URL state.
      setPendingLens(target);
      dismiss();
      navigate(hubHref(target), { replace: true });
    }
  }
  const unit = (id: string) => learning.units.get(id)!;
  const objectives = new Set(path.order.map(id => unit(id).goal));
  const first = unit(path.order[0]);
  return <PresentationSurface>
    <LearningFocusNav missionId="main-m06" active="story" storyHref={hubHref(lens)} conceptHref={storyConceptHref(parsePath(hubHref(lens)).search?.slice(1) ?? '')}><PresentationThemeSelector/></LearningFocusNav>
    <main className="b32-v07 v07-hub" data-lens={lens}>
      <header className="v07-hub-title"><p className="v07-kicker">B3-2 · 본과정 M06</p><h1 tabIndex={-1} ref={title}>{hub.title}</h1><p>{hub.subtitle}</p></header>
      <figure className="v07-hub-graph" aria-label="전체 미션 구조도">
        <MissionGraph lens={lens} change={value => select(value, true)}/><figcaption className="v07-sr">{hub.description}</figcaption>
      </figure>
      <fieldset className="v07-lens-select"><legend className="v07-sr">학습 관점</legend>
        {lensIds.map(id => <label key={id} data-tone={id}><input type="radio" name="b32-v07-lens" checked={id === checkedLens}
          onChange={() => select(id)}/><span>{lensPath(id).name}</span></label>)}
      </fieldset>
      <p className="v07-sr" role="status">{path.name} 관점 · Main {path.order.length} · Side {path.side.length} · Practice {path.labs.length}</p>
      <p>{hub.lensGuide}</p>
      {notice && <p role="status">{notice} <button type="button" onClick={dismiss}>안내 닫기</button></p>}
      <section className="v07-path" aria-label="선택한 관점">
        <h2>{path.question}</h2><Markdown>{path.intro}</Markdown>
        <Link className="v07-start" to={storyHref({ id: first.id, lens })}>시작: {first.title} →</Link>
        <p>{lens === 'all' ? '공식 목표 5/5' : '관련 목표 ' + learning.goals.filter(([id]) => objectives.has(id))
          .map(([id]) => ['①', '②', '③', '④', '⑤'][Number(id) - 1]).join(' ')}</p>
        {lens !== 'all' && <Markdown>{hub.goalGuide}</Markdown>}
      </section>
      <div className="v07-path-lists">
        <section aria-label="Main Quest 목록"><h2>Main Quest · {path.order.length}</h2>
          <ol>{path.order.map(id => <li key={id}><Link to={storyHref({ id, lens })}>{unit(id).title}</Link>
            <small>{learning.locations.get(unit(id).location!)?.name}</small></li>)}</ol></section>
        <section aria-label="Side Quest 목록"><h2>Side Quest · {path.side.length}</h2>
          <ul>{path.side.map(id => {
            const quest = learning.quests.get(id)!;
            return <li key={id}><Link to={storyHref({ id: quest.steps[0].id, lens })}>{quest.title}</Link>
              <p><Inline>{quest.question}</Inline></p><small>화면 {quest.steps.length}개</small></li>;
          })}</ul></section>
        <section aria-label="Practice Lab 목록"><h2>Practice Lab · {path.labs.length}</h2>
          <ul>{path.labs.map(id => <li key={id}><Link to={labHrefV07(id, { lens })}>Lab {id} · {getLab(id)?.originalTitle}</Link>
            <p><Inline>{learning.labs.get(id)!.question}</Inline></p>{['07', '08'].includes(id) && <small>API 키 필요 · 사용량·비용 발생 가능</small>}</li>)}</ul></section>
      </div>
      <details className="v07-orientation"><summary>공식 학습 목표와 강의 안내</summary>
        <ol>{goalTexts.map((goal, index) => <li key={goal}><Markdown>{goal}</Markdown>
          <ul>{lensPath('all').order.filter(id => unit(id).goal === String(index + 1)).map(id =>
            <li key={id}>{lens === 'all' ? <Link to={storyHref({ id, lens })}>{unit(id).title}</Link> : unit(id).title}</li>)}</ul></li>)}</ol>
        <Markdown>{orientation.draftDefinition}</Markdown><Markdown>{hub.learning}</Markdown><Markdown>{hub.teaching}</Markdown>
        <h3>v0.5 기존 학습 안내와 전제</h3><Markdown>{orientation.learningGuide}</Markdown>
      </details>
    </main>
  </PresentationSurface>;
}
