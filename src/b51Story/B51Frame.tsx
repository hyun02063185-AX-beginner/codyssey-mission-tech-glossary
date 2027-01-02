import { useEffect, useLayoutEffect, useMemo, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { Link, useNavigate, useNavigationType } from 'react-router-dom';
import StoryShell from '../missionUI/StoryShell';
import figures from './figures/index.js';
import { advanced, field, inlineHtml, leadOf, markdownHtml, relatedSection, screenSection, sideAreas, theoryParts, titleOf, type SideArea } from './manuscript';
import { groupOf, isSide, linkedFrom, mainScreens, sceneGroups, screenHref, screenNavigation, sideLinks, sideScreens,
  type MainId, type ScreenId, type SideId } from './navigation';
import StoryFigure, { figureText } from './StoryFigure';

const demoGuide = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1/blob/main/docs/peer-demo.md';
/** 장면과 짝을 이루는 시연 프로그램의 메뉴 번호 */
const demoMenus: Partial<Record<ScreenId, number>> = {
  S01: 1, S02: 1, S12: 1, S03: 2, S04: 2, S05: 2, N3: 3, S06: 3, S07: 3, S08: 3, S09: 4, S10: 4, S11: 4, S14: 5,
};
function Html({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }}/>;
}

export function StoryContents() {
  return <nav className="b51-contents" aria-label="스토리 목차">
    {sceneGroups.map(({ id, title, ids }) => <section key={id}>
      <h3>{title}</h3>
      <ol>{ids.map(screen => <li key={screen}><Link to={screenHref(screen)}>{screen} · {titleOf(screen)}</Link></li>)}</ol>
    </section>)}
  </nav>;
}

type Props = {
  id: ScreenId;
  from?: MainId;
  part?: string;
  /** 사이드 퀘스트를 열기 직전의 장면과 스크롤 위치 */
  origin: RefObject<{ id: ScreenId; top: number } | null>;
  stepOf: (figure: string) => number;
  setStep: (figure: string, step: number) => void;
  picks: Record<string, string>;
  setPick: (figure: string, key: string) => void;
};

export function B51Frame({ id, from, part, origin, stepOf, setStep, picks, setPick }: Props) {
  const navigate = useNavigate();
  const type = useNavigationType();
  const body = useRef<HTMLDivElement>(null);
  const { side, back, previous, next, position, total } = screenNavigation(id, from);
  const group = groupOf(id);
  const section = screenSection(id);
  const related = relatedSection(id);
  const figure = figures[id];
  const progress = side ? `사이드 퀘스트 ${position} / ${total}` : `화면 ${position} / ${total}`;
  const links = isSide(id) ? undefined : sideLinks[id];
  const returnHref = back && screenHref(back);
  const areas = useMemo(() => isSide(id) ? sideAreas(id) : [], [id]);
  const current = Math.max(0, areas.findIndex(area => part && area.parts.includes(part)));

  const move = (offset: -1 | 1) => {
    const target = side ? back : offset < 0 ? previous : next;
    if (target) navigate(screenHref(target));
  };
  function openSide(target: SideId, targetPart?: string) {
    if (!isSide(id)) origin.current = { id, top: window.scrollY };
    navigate(screenHref(target, { from: isSide(id) ? back : id, part: targetPart }));
  }

  // 공통 틀이 새 화면의 맨 위로 옮긴 다음에 실행된다: 이론의 절로 옮기거나, 돌아온 자리를 되살린다.
  // 영역이나 단계를 눌러 주소만 바뀐 때(REPLACE)에는 보던 자리를 지킨다.
  const shown = useRef<ScreenId>(undefined);
  useLayoutEffect(() => {
    const stay = shown.current === id && type === 'REPLACE';
    shown.current = id;
    if (side) {
      const block = part && !stay ? body.current?.querySelector(`[data-b51-part~="${part}"]`) : null;
      if (!block) return;
      // 영역의 첫 그림이면 영역 단추부터 보이게 한다.
      const first = block === body.current!.querySelector('[data-b51-part]');
      (first ? body.current!.querySelector('.b51-areas')! : block).scrollIntoView({ block: 'start' });
      block.querySelector('h2')?.focus({ preventScroll: true });
      return;
    }
    if (origin.current?.id === id) window.scrollTo(0, origin.current.top);
    origin.current = null;
  }, [id, origin, part, side, type]);

  const openArea = (index: number) => navigate(screenHref(id, { from, part: areas[index].parts[0] }), { replace: true });
  // 본문 아래나 설명 (P)의 단추로 영역을 옮기면 새 영역의 처음부터 본다. 설명에서 옮길 때는 초점을 설명에 둔다.
  const cameFrom = useRef<'' | 'body' | 'panel'>('');
  useLayoutEffect(() => {
    const where = cameFrom.current;
    cameFrom.current = '';
    if (!where) return;
    const tabs = body.current?.querySelector('.b51-areas');
    tabs?.scrollIntoView({ block: 'start' });
    if (where === 'body') tabs?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }, [current]);

  // 그림이나 여백을 누른 뒤에도 방향키로 장면을 옮긴다. 공통 틀이 처리한 입력은 건너뛴다.
  const moveRef = useRef(move);
  moveRef.current = move;
  useEffect(() => {
    function onArrow(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (document.querySelector('.b51-story dialog:modal')) return;
      if (event.target instanceof Element && event.target.closest(
        'input, select, textarea, button, a, summary, dialog, [contenteditable="true"], [role="group"], [tabindex="0"]')) return;
      event.preventDefault();
      moveRef.current(event.key === 'ArrowLeft' ? -1 : 1);
    }
    window.addEventListener('keydown', onArrow);
    return () => window.removeEventListener('keydown', onArrow);
  }, []);

  function onExplanationClick(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLElement>('a[data-side]') : null;
    if (!link) return;
    event.preventDefault();
    openSide(link.dataset.side as SideId, link.dataset.part);
  }

  const drawing = (name: string, label: string) => <StoryFigure key={name} id={name} label={label} step={stepOf(name)}
    pick={picks[name]} onStep={step => setStep(name, step)} onPick={key => setPick(name, key)}/>;

  const question = field(section, '질문') || figure?.question || /^\*\*학습 질문:\*\*\s*(.+)$/m.exec(related.body)?.[1]
    || (previous ? field(screenSection(previous), '다음') : '');
  const caution = field(section, '주의') ? inlineHtml(field(section, '주의')) : figureText(figure, 'caution')
    || inlineHtml(/^\*\*주의 문구\(화면\)\*\*\s*—\s*(.+)$/m.exec(related.body)?.[1] ?? '');
  const nextLine = field(section, '다음') || field(section, '자기 확인');

  const main = () => <>
    {drawing(id, titleOf(id))}
    {caution && <p className="story-caution story-text"><b>주의</b> <span dangerouslySetInnerHTML={{ __html: caution }}/></p>}
    <p className="story-source" dangerouslySetInnerHTML={{ __html: figureText(figure, 'source', stepOf(id)) || '교육용 예시' }}/>
    {demoMenus[id] && <p className="b51-demo"><a href={demoGuide}>동료평가 시연 프로그램</a>에서 확인 · 메뉴 {demoMenus[id]}</p>}
    {links && <section className="b51-quests">
      <h2>사이드 퀘스트 · 선택 학습</h2>
      <p>본편을 멈추고 더 알아본다. 돌아오면 이 단계가 그대로 열린다.</p>
      {links.map(([target, number]) => <button key={number} type="button" onClick={() => openSide(target, number)}>
        {target} · {number} {theoryParts(target).parts.find(([name]) => name === number)?.[1].title} →</button>)}
    </section>}
  </>;

  return <div className="b51-frame" ref={body} onClick={onExplanationClick}><StoryShell
    screenKey={id}
    storageKey="b51-story-learning-index"
    storage="session"
    deckData={{ 'data-b51-screen': id }}
    navigation={{
      context: <strong>{group.title}</strong>,
      progress: <span className="b51-progress" data-b51-position>{progress}</span>,
      hub: <>
        {returnHref ? <Link to={returnHref}>← 본편으로 돌아가기</Link> : <Link to={screenHref(null)}>강의 소개 보기</Link>}
        {links && <button type="button" onClick={() => {
          const quests = body.current?.querySelector('.b51-quests');
          quests?.scrollIntoView({ block: 'start' });
          quests?.querySelector('button')?.focus({ preventScroll: true });
        }}>사이드 퀘스트</button>}
      </>,
      position: progress,
      previousTitle: previous && titleOf(previous),
      nextTitle: next && titleOf(next),
      finalAction: returnHref ? <Link className="story-next-button" to={returnHref}>본편으로 돌아가기 →</Link>
        : <Link className="story-next-button" to={screenHref(null)}>강의 소개로 →</Link>,
      move,
    }}
    index={{
      currentScreen: id,
      currentGroup: group.id,
      groups: sceneGroups.map(({ id: groupId, title, ids }) => ({
        id: groupId, title, screenCount: ids.length,
        content: <ol className="b51-index-links">{ids.map(screen => <li key={screen}>
          <Link aria-current={screen === id ? 'page' : undefined} to={screenHref(screen)}>{screen} · {titleOf(screen)}
            {isSide(screen) && <small>연결 · {linkedFrom(screen).join(' ')}</small>}</Link>
        </li>)}</ol>,
      })),
      railItems: sceneGroups.map(({ id: groupId, title, ids }) => ({
        id: groupId, href: screenHref(ids[0]), label: title, text: groupId === 'side' ? 'SQ' : title,
      })),
      summary: <p>본편 {mainScreens.length}장면 · 사이드 퀘스트 {sideScreens.length}종</p>,
      footer: <p className="b51-index-footer"><Link to={screenHref(null)}>강의 소개</Link></p>,
    }}
    sceneTitle={`${id} · ${group.title}`}
    question={titleOf(id)}
    lead={<>
      {question && <p className="b51-question" dangerouslySetInnerHTML={{ __html: inlineHtml(question) }}/>}
      <p className="story-lead story-text" dangerouslySetInnerHTML={{ __html: inlineHtml(leadOf(id)) }}/>
    </>}
    visual={() => isSide(id) ? <SideLesson id={id} areas={areas} current={current} drawing={drawing} stepOf={stepOf}
      openArea={openArea} nextArea={() => { cameFrom.current = 'body'; openArea(current + 1); }}/> : main()}
    next={nextLine && <p className="story-next story-text"><b>{id === 'S14' ? '자기 확인' : '다음으로'}</b>{' '}
      <span dangerouslySetInnerHTML={{ __html: inlineHtml(nextLine) }}/></p>}
    explanationTitle={`설명 · ${isSide(id) ? areas[current].title : titleOf(id)}`}
    explanation={isSide(id) ? <SideExplanation id={id} area={areas[current]} first={current === 0} last={current === areas.length - 1}
      tabs={<AreaTabs areas={areas} current={current} className="b51-areas-p"
        openArea={index => { if (index !== current) cameFrom.current = 'panel'; openArea(index); }}/>}/> : <Explanation id={id}/>}
  /></div>;
}

type TabsProps = { areas: SideArea[]; current: number; openArea: (index: number) => void; className: string };
function AreaTabs({ areas, current, openArea, className }: TabsProps) {
  return <div className={className} role="group" aria-label="영역 선택">
    {areas.map((area, index) => <button key={area.title} type="button" aria-pressed={index === current}
      onClick={() => openArea(index)}>{index + 1}. {area.title}</button>)}
  </div>;
}

type LessonProps = {
  id: SideId;
  areas: SideArea[];
  current: number;
  drawing: (name: string, label: string) => ReactNode;
  stepOf: (figure: string) => number;
  openArea: (index: number) => void;
  nextArea: () => void;
};

/** 한 번에 한 영역만 보인다. 이론의 긴 글은 설명 (P)에 있다. */
function SideLesson({ id, areas, current, drawing, stepOf, openArea, nextArea }: LessonProps) {
  const outro = useMemo(() => markdownHtml(theoryParts(id).outro), [id]);
  const next = areas[current + 1];
  return <>
    <AreaTabs areas={areas} current={current} openArea={openArea} className="b51-areas"/>
    {areas[current].blocks.length > 2 && <ul className="b51-jumps" aria-label="이 영역의 그림">
      {areas[current].blocks.map((block, index) => <li key={block.figure}><button type="button" onClick={() => {
        const target = document.querySelectorAll<HTMLElement>('.b51-block')[index];
        target.scrollIntoView({ block: 'start' });
        target.querySelector('h2')?.focus({ preventScroll: true });
      }}>{block.title} ↓</button></li>)}
    </ul>}
    {areas[current].blocks.map(block => <section key={block.figure} className="b51-block" data-b51-part={block.parts.join(' ')}>
      <h2 tabIndex={-1}>{block.title}</h2>
      <p className="story-text" dangerouslySetInnerHTML={{ __html: inlineHtml(block.lead) }}/>
      {drawing(block.figure, block.title)}
      {block.caution && <p className="story-caution story-text"><b>주의</b> <span dangerouslySetInnerHTML={{ __html: inlineHtml(block.caution) }}/></p>}
      <p className="story-source"><span dangerouslySetInnerHTML={{ __html: figureText(figures[block.figure], 'source', stepOf(block.figure)) }}/> · 설명 (P) {block.parts.join(', ')}</p>
    </section>)}
    {next ? <button type="button" className="b51-next-area" onClick={nextArea}>다음 영역 · {next.title} →</button>
      : <Html className="b51-prose b51-outro" html={outro}/>}
  </>;
}

function SideExplanation({ id, area, first, last, tabs }: { id: SideId; area: SideArea; first: boolean; last: boolean; tabs: ReactNode }) {
  const html = useMemo(() => {
    const { intro, parts } = theoryParts(id);
    const used = area.blocks.map(block => figures[block.figure]);
    const evidence = [...new Set(used.map(figure => figure.evidence ?? ''))].join('');
    return (first ? markdownHtml(intro) : '')
      + parts.filter(([number]) => area.parts.includes(number))
        .map(([number, { title, body }]) => `<h3>${number} · ${inlineHtml(title)}</h3>` + markdownHtml(body)).join('')
      + used.map(figure => figure.detail ?? '').join('')
      + (evidence && `<h3>근거</h3>${evidence}`)
      + (last ? '<h3>심화 자료</h3>' + markdownHtml(advanced.body) : '');
  }, [id, area, first, last]);
  return <>{tabs}<Html className="b51-prose" html={html}/></>;
}

function Explanation({ id }: { id: MainId }) {
  const html = useMemo(() => {
    const section = screenSection(id);
    const related = relatedSection(id);
    const figure = figures[id];
    const extra = field(section, 'P');
    return (extra ? '<h3>보충 설명</h3>' + markdownHtml(extra) : '')
      + `<h3>자세한 설명 · ${inlineHtml(related.title)}</h3>` + markdownHtml(related.body)
      + (demoMenus[id] ? '<p>시연과 이야기에서 사용하는 예시 값은 일부 다르다.</p>' : '')
      + (figure.detail ?? '') + (field(section, '주의') && figure.caution ? `<h3>그림의 주의</h3><p>${figureText(figure, 'caution')}</p>` : '')
      + (figure.evidence ? `<h3>근거</h3>${figure.evidence}` : '');
  }, [id]);
  return <Html className="b51-prose" html={html}/>;
}
