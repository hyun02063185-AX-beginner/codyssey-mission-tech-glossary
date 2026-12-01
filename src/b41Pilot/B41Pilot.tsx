import { useEffect, useId, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview, { type MissionStorySceneLink } from '../missionUI/MissionStoryOverview';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { intro, sceneCopy, scenes, ui, type PilotSceneId } from './copy';
import { SourceLine } from './Provenance';
import { SceneVisual } from './SceneVisuals';
import YouAreHere from './YouAreHere';
import './pilot.css';

const previewPath = '/__preview/b41-p1';
const links: MissionStorySceneLink[] = scenes.map(({ id, title }) => ({
  id,
  label: id,
  title,
  ...(isPilotScene(id) ? { href: previewPath + '?scene=' + id } : { unavailable: ui.unavailable }),
}));
const activeLinks = links.filter(link => link.href !== undefined);

function isPilotScene(id: string | null): id is PilotSceneId {
  return id !== null && Object.hasOwn(sceneCopy, id);
}

function SceneNavigation({ scene, expanded, structureId, onExpand }: {
  scene: PilotSceneId; expanded: boolean; structureId: string; onExpand: () => void;
}) {
  const index = activeLinks.findIndex(link => link.id === scene);
  const current = activeLinks[index];
  const previous = activeLinks[index - 1];
  const next = activeLinks[index + 1];
  const expandLabel = expanded ? ui.collapseStructure : ui.expandStructure;
  const menu = useRef<HTMLDetailsElement>(null);

  function navigationLink(link: MissionStorySceneLink | undefined, label: string, symbol: string) {
    return link?.href
      ? <Link className="b41-control" to={link.href} aria-label={label} title={label}>{symbol}</Link>
      : <button className="b41-control" type="button" aria-label={label} disabled>{symbol}</button>;
  }

  return <nav className="b41-navigation" aria-label="장면 위치와 이동">
    {navigationLink(previous, '이전 장면', '←')}
    <details className="b41-scene-menu" ref={menu} onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
      }
    }}>
      <summary className="b41-control" data-b41-position>
        <span>{sceneCopy[scene].act} › {scene} {current.title}</span><span aria-hidden="true">▾</span>
      </summary>
      <ul aria-label="장면 목록">
        {links.map(link => <li key={link.id}>
          {link.id === scene ? <span aria-current="page">{link.label} · 현재 장면</span>
            : link.href ? <Link to={link.href} onClick={() => { if (menu.current) menu.current.open = false; }}>{link.label} · {link.title}</Link>
              : <button type="button" disabled>{link.label} · {link.title} · {link.unavailable}</button>}
        </li>)}
      </ul>
    </details>
    {navigationLink(next, '다음 장면', '→')}
    <button className="b41-control b41-structure-toggle" type="button"
      aria-label={expandLabel} title={expandLabel} aria-expanded={expanded} aria-controls={structureId} onClick={onExpand}>
      <span aria-hidden="true">{expanded ? '▴' : '▾'}</span><span className="b41-expand-label">{expandLabel}</span>
    </button>
    <small className="b41-private">{ui.local}</small>
  </nav>;
}

function Lecture({ scene }: { scene: PilotSceneId }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const structureId = useId();
  const [expanded, setExpanded] = useState(false);
  const copy = sceneCopy[scene];

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return <main className="b41-scene" data-b41-scene={scene}>
    <SceneNavigation scene={scene} expanded={expanded} structureId={structureId} onExpand={() => setExpanded(open => !open)}/>
    <h1 tabIndex={-1} ref={heading}>{copy.question}</h1>
    <p className="b41-message">{copy.message}</p>
    <SceneVisual scene={scene} structureId={structureId} expanded={expanded}/>
    {scene !== '1' && <div id={structureId} className="b41-expanded-structure" hidden={!expanded}>
      {expanded && <><YouAreHere scene={scene}/><SourceLine sources={{ diagram: ui.concept, os: '실측 S1', 'diagram-ports': '실측 S2' }}/></>}
    </div>}
    <details className="b41-evidence">
      <summary>{ui.evidence}</summary>
      <ul>{copy.evidence.map(([name, href]) =>
        <li key={name}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>
      )}</ul>
    </details>
  </main>;
}

export default function B41Pilot() {
  const [params] = useSearchParams();
  const requested = params.get('scene');
  if (isPilotScene(requested)) {
    return <PresentationSurface>
      <div className="b41-pilot b41-lecture">
        <LearningFocusNav missionId="main-m07" active="story">
          <Link to={previewPath}>강의 소개 보기</Link>
          <PresentationThemeSelector/>
        </LearningFocusNav>
        <Lecture key={requested} scene={requested}/>
      </div>
    </PresentationSurface>;
  }

  return <div className="b41-pilot">
    <LearningFocusNav missionId="main-m07" active="story"/>
    <MissionStoryOverview missionCode={intro.code} title={intro.title} subtitle={ui.local}
      question={intro.question} scenes={links}
      orientation={<><ol>{intro.goals.map(goal => <li key={goal}>{goal}</li>)}</ol><p>{intro.flow}</p></>}/>
  </div>;
}
