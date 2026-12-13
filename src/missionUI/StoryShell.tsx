import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStoryDock, type StoryIndexStorage } from './useStoryDock';
import './storyShell.css';

const interactive = 'button,a,select,input,textarea,summary,[contenteditable],[tabindex="0"]';

type DataAttributes = { [name: `data-${string}`]: string };
type ShellPart = 'deck' | 'slide' | 'sceneTitle' | 'bottomNav' | 'explanation' | 'explanationBody' |
  'indexTrigger' | 'indexPanel' | 'indexHead' | 'indexActions' | 'indexScroll' | 'indexScenes' |
  'indexSceneToggle' | 'indexSceneContent' | 'indexRail' | 'indexRailIcon';

type IndexGroup = {
  id: string;
  title: string;
  label?: string;
  screenCount: number;
  content: ReactNode;
};

type StoryShellProps = {
  // Keep existing selectors while a mission opts into the shared layout.
  legacyClasses?: Partial<Record<ShellPart, string>>;
  deckData?: DataAttributes;
  screenKey: string;
  storageKey?: string;
  storage?: StoryIndexStorage;
  ids?: { explanation: string; explanationTitle: string; index: string; indexTitle: string; indexDialog: string; indexGroupPrefix: string };
  navigation: {
    context: ReactNode;
    progress: ReactNode;
    hub: ReactNode;
    position: ReactNode;
    previousTitle?: string;
    nextTitle?: string;
    finalAction?: ReactNode;
    move: (offset: -1 | 1) => void;
  };
  index: {
    currentScreen: string;
    currentGroup: string;
    groups: readonly IndexGroup[];
    railItems?: readonly { id: string; href: string; label: string; text: ReactNode }[];
    summary: ReactNode;
    footer: ReactNode;
  };
  sceneTitle: ReactNode;
  question: ReactNode;
  flow?: ReactNode;
  lead?: ReactNode;
  visual: (sourceLink: (label: string) => ReactNode) => ReactNode;
  next?: ReactNode;
  afterNavigation?: ReactNode;
  explanationTitle: ReactNode;
  explanation: ReactNode;
};

const shellIds = {
  explanation: 'story-explanation', explanationTitle: 'story-explanation-title',
  index: 'story-index', indexTitle: 'story-index-title', indexDialog: 'story-index-dialog', indexGroupPrefix: 'story-index-group-',
};

/** Mount beneath .mission-story-shell on the existing page root, after the shared navigation. */
export default function StoryShell({
  legacyClasses, deckData, screenKey, storageKey, storage, ids = shellIds,
  navigation, index, sceneTitle, question, flow, lead, visual, next, afterNavigation, explanationTitle, explanation,
}: StoryShellProps) {
  const frame = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const indexScroll = useRef<HTMLDivElement>(null);
  const { currentScreen, currentGroup, groups, railItems } = index;
  const dock = useStoryDock({ frame, screenKey, storageKey, storage, railEnabled: Boolean(railItems?.length) });
  const [expanded, setExpanded] = useState(() => new Set([currentGroup]));
  const indexModal = dock.modal === 'index';
  const modalP = dock.modal === 'p';
  const indexMode = dock.mode.index;
  const indexVisible = indexModal || indexMode === 'dock';
  const activeExpanded = expanded.has(currentGroup);
  const allExpanded = groups.every(group => expanded.has(group.id));
  const closeIndex = () => dock.close('index');

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [screenKey]);
  useLayoutEffect(() => {
    setExpanded(previous => previous.has(currentGroup) ? previous : new Set([...previous, currentGroup]));
  }, [currentGroup]);
  useLayoutEffect(() => {
    if (!indexVisible || !activeExpanded) return;
    const frame = requestAnimationFrame(() => {
      const region = indexScroll.current;
      const link = region?.querySelector('[aria-current="page"]');
      if (!region || !link) return;
      const bounds = region.getBoundingClientRect();
      const item = link.getBoundingClientRect();
      if (item.top < bounds.top) region.scrollTop += item.top - bounds.top;
      else if (item.bottom > bounds.bottom) region.scrollTop += item.bottom - bounds.bottom;
    });
    return () => cancelAnimationFrame(frame);
  }, [indexVisible, currentScreen, activeExpanded]);

  function part(name: ShellPart, shared: string) {
    const legacy = legacyClasses?.[name];
    return legacy ? legacy + ' ' + shared : shared;
  }

  function onKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing ||
        (event.target instanceof HTMLElement && event.target.closest(interactive))) return;
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault(); navigation.move(-1);
    } else if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault(); navigation.move(1);
    }
  }

  function closeIndexOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape') { event.preventDefault(); closeIndex(); }
  }

  function toggleGroup(id: string) {
    const updated = new Set(expanded);
    if (updated.has(id)) updated.delete(id);
    else updated.add(id);
    setExpanded(updated);
  }

  const pButton = (label: string, placement: 'top' | 'bottom' | 'source') =>
    <button ref={placement === 'bottom' ? dock.pTrigger : undefined} type="button"
      aria-expanded={Boolean(dock.mode.p)} aria-controls={ids.explanation}
      aria-keyshortcuts={placement === 'source' ? undefined : 'P'}
      onClick={event => dock.toggle('p', event.currentTarget)}>{label}</button>;
  const { previousTitle, nextTitle, finalAction, move } = navigation;

  return (
    <div className="story-dock-frame" ref={frame}>
      <div id={ids.index} className="story-index-slot" data-story-index={indexMode ?? undefined}>
        {indexMode === 'rail' && <nav className={part('indexRail', 'story-index-rail')}
          aria-label="학습 인덱스 레일" onKeyDown={closeIndexOnEscape}>
          <button type="button" ref={dock.railTrigger} aria-label="학습 인덱스 펼치기" aria-controls={ids.indexDialog}
            aria-expanded={indexModal} onClick={dock.expandRail}>
            <span className={part('indexRailIcon', 'story-index-rail-icon')} aria-hidden="true">»</span>
          </button>
          <ol>{railItems?.map(item => <li key={item.id}><Link to={item.href} aria-label={item.label}
            aria-current={item.id === currentGroup ? 'step' : undefined}>{item.text}</Link></li>)}</ol>
        </nav>}
        <dialog id={ids.indexDialog} className="story-dock-panel story-index-dialog" ref={dock.indexDialog}
          aria-labelledby={ids.indexTitle} aria-modal={indexModal || undefined}
          onCancel={event => { event.preventDefault(); closeIndex(); }}
          onClick={event => { if (indexModal && event.target === event.currentTarget) closeIndex(); }}>
          <nav className={part('indexPanel', 'story-index-panel')} aria-label="학습 인덱스" onKeyDown={closeIndexOnEscape}>
            <div className={part('indexHead', 'story-index-head')}>
              <h2 id={ids.indexTitle} ref={dock.indexTitle} tabIndex={-1}>학습 인덱스</h2>
              <div className={part('indexActions', 'story-index-actions')}>
                <button type="button" onClick={() => setExpanded(new Set(allExpanded ? [] : groups.map(group => group.id)))}>
                  {allExpanded ? '모두 접기' : '모두 펼치기'}
                </button>
                {indexModal && <button type="button" onClick={() => dock.switchTo('p')}>설명 (P)로 전환</button>}
                <button type="button" onClick={closeIndex}>닫기</button>
              </div>
              {index.summary}
            </div>
            <div className={part('indexScroll', 'story-index-scroll')} ref={indexScroll}>
              <ol className={part('indexScenes', 'story-index-scenes')}>
                {groups.map(group => {
                  const isOpen = expanded.has(group.id);
                  const isCurrent = group.id === currentGroup;
                  const id = ids.indexGroupPrefix + group.id;
                  return <li key={group.id}>
                    <button className={part('indexSceneToggle', 'story-index-scene-toggle')} type="button"
                      aria-expanded={isOpen} aria-controls={id} data-current={isCurrent || undefined}
                      onClick={() => toggleGroup(group.id)}>
                      {group.label && group.label !== group.title && <span>{group.label}</span>}
                      <strong>{group.title}</strong>
                      <span>화면 {group.screenCount}개 {isCurrent && <strong>· 지금 여기</strong>}</span>
                    </button>
                    <div id={id} hidden={!isOpen} className={part('indexSceneContent', 'story-index-scene-content')}>
                      {group.content}
                    </div>
                  </li>;
                })}
              </ol>
              {index.footer}
            </div>
          </nav>
        </dialog>
      </div>
      <div className="story-dock-stage">
        <div className={part('deck', 'story-deck')} {...deckData}>
          <main className={part('slide', 'story-slide')} onKeyDown={onKeys}>
            <nav className="story-top-nav" aria-label="장면 이동 (위)">
              <button className={part('indexTrigger', 'story-index-trigger')} type="button" ref={dock.indexTrigger}
                aria-expanded={Boolean(indexMode)} aria-controls={ids.index} aria-haspopup={indexModal ? 'dialog' : undefined}
                onClick={() => dock.toggle('index', dock.indexTrigger.current)}>학습 인덱스</button>
              {navigation.context}{navigation.progress}{navigation.hub}
              <div className="story-top-actions">
                <button type="button" disabled={previousTitle === undefined} onClick={() => move(-1)}>← 이전</button>
                <button type="button" className="story-next-button" disabled={nextTitle === undefined} onClick={() => move(1)}>다음 →</button>
                {pButton('설명 (P)', 'top')}
              </div>
            </nav>
            {flow}
            <p className={part('sceneTitle', 'story-scene-title')}>{sceneTitle}</p>
            <h1 ref={heading} tabIndex={-1}>{question}</h1>
            {lead}
            {visual(label => pButton(label, 'source'))}
            {next}
            <nav className={part('bottomNav', 'story-bottom-nav')} aria-label="장면 이동 (아래)">
              <button type="button" disabled={previousTitle === undefined} onClick={() => move(-1)}>← 이전{previousTitle !== undefined && `: ${previousTitle}`}</button>
              <span>{navigation.position}</span>
              {(nextTitle === undefined ? finalAction : undefined) ??
                <button type="button" className="story-next-button" disabled={nextTitle === undefined} onClick={() => move(1)}>다음{nextTitle !== undefined && `: ${nextTitle}`} →</button>}
              {pButton('설명 보기 (P)', 'bottom')}
            </nav>
            {afterNavigation}
          </main>
        </div>
      </div>
      <dialog className={part('explanation', 'story-dock-panel story-explanation')}
        id={ids.explanation} ref={dock.pDialog} aria-labelledby={ids.explanationTitle} aria-modal={modalP || undefined}
        data-story-p={dock.mode.p ?? undefined} onCancel={event => { event.preventDefault(); dock.close('p'); }}
        onClick={event => { if (modalP && event.target === event.currentTarget) dock.close('p'); }}>
        <header><h2 id={ids.explanationTitle} ref={dock.pTitle} tabIndex={-1}>{explanationTitle}</h2>
          {modalP && <button type="button" onClick={() => dock.switchTo('index')}>학습 인덱스로 전환</button>}
          <button type="button" onClick={() => dock.close('p')}>닫기</button>
        </header>
        <div key={screenKey} className={part('explanationBody', 'story-explanation-body')} tabIndex={0}>{explanation}</div>
      </dialog>
    </div>
  );
}
