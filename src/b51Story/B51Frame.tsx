import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoryShell from '../missionUI/StoryShell';
import figures from './figures/index.js';
import { advanced, field, inlineHtml, leadOf, markdownHtml, relatedSection, screenSection, theoryParts, titleOf } from './manuscript';
import { groupOf, isSide, linkedFrom, mainScreens, sceneGroups, screenHref, screenNavigation, sideLinks, sideScreens,
  type MainId, type ScreenId, type SideId } from './navigation';
import StoryFigure, { figureText } from './StoryFigure';

const demoGuide = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1/blob/e7492be938d9c83fa8f1149cc2336fe599488c18/docs/peer-demo.md';
/** 장면과 짝을 이루는 시연 프로그램의 메뉴 번호 */
const demoMenus: Partial<Record<ScreenId, number>> = {
  S01: 1, S02: 1, S12: 1, S03: 2, S04: 2, S05: 2, S06: 3, S07: 3, S08: 3, S09: 4, S10: 4, S11: 4, S14: 5,
};
/** 이론 원고의 절 앞에 놓는 그림 */
const partFigures: Record<string, string> = { '1-2': 'SQ1', '2-2': 'SQ2', '2-5': 'SQ2-5', '3-1': 'SQ3', '4-4': 'SQ4' };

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
  const body = useRef<HTMLDivElement>(null);
  const { side, back, previous, next, position, total } = screenNavigation(id, from);
  const group = groupOf(id);
  const section = screenSection(id);
  const related = relatedSection(id);
  const figure = figures[id];
  const progress = side ? `사이드 퀘스트 ${position} / ${total}` : `화면 ${position} / ${total}`;
  const links = isSide(id) ? undefined : sideLinks[id];
  const returnHref = back && screenHref(back);

  const move = (offset: -1 | 1) => {
    const target = side ? back : offset < 0 ? previous : next;
    if (target) navigate(screenHref(target));
  };
  function openSide(target: SideId, targetPart?: string) {
    if (!isSide(id)) origin.current = { id, top: window.scrollY };
    navigate(screenHref(target, { from: isSide(id) ? back : id, part: targetPart }));
  }

  // 공통 틀이 새 화면의 맨 위로 옮긴 다음에 실행된다: 이론의 절을 펼치거나, 돌아온 자리를 되살린다.
  useLayoutEffect(() => {
    if (side) {
      const details = part ? body.current?.querySelector<HTMLDetailsElement>(`[data-b51-part="${part}"]`) : null;
      if (!details) return;
      details.open = true;
      details.scrollIntoView({ block: 'start' });
      details.querySelector('summary')?.focus({ preventScroll: true });
      return;
    }
    if (origin.current?.id === id) window.scrollTo(0, origin.current.top);
    origin.current = null;
  }, [id, origin, part, side]);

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

  const question = figure.question || /^\*\*학습 질문:\*\*\s*(.+)$/m.exec(related.body)?.[1]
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
      {!isSide(id) && <p className="story-lead story-text" dangerouslySetInnerHTML={{ __html: inlineHtml(leadOf(id)) }}/>}
    </>}
    visual={() => isSide(id) ? <SideLesson id={id} drawing={drawing}/> : main()}
    next={nextLine && <p className="story-next story-text"><b>{id === 'S14' ? '자기 확인' : '다음으로'}</b>{' '}
      <span dangerouslySetInnerHTML={{ __html: inlineHtml(nextLine) }}/></p>}
    explanationTitle={`설명 · ${titleOf(id)}`}
    explanation={<Explanation id={id}/>}
  /></div>;
}

function SideLesson({ id, drawing }: { id: SideId; drawing: (name: string, label: string) => ReactNode }) {
  const lesson = useMemo(() => {
    const { intro, parts } = theoryParts(id);
    return { summary: markdownHtml(screenSection(id).body), intro: markdownHtml(intro),
      parts: parts.map(([number, { title, body }]) => ({ number, title, html: markdownHtml(body) })), advanced: markdownHtml(advanced.body) };
  }, [id]);
  return <div className="b51-prose">
    <Html html={lesson.summary}/>
    <h2>자세한 이론</h2>
    <Html html={lesson.intro}/>
    {lesson.parts.map(({ number, title, html }) => {
      const name = partFigures[number];
      const figure = name ? figures[name] : undefined;
      return <Fragment key={number}>
        {name && drawing(name, title)}
        {figure?.caution && <p className="story-caution"><b>주의</b> <span dangerouslySetInnerHTML={{ __html: figureText(figure, 'caution') }}/></p>}
        {figure?.source && <p className="story-source" dangerouslySetInnerHTML={{ __html: figureText(figure, 'source') }}/>}
        <details className="b51-theory" data-b51-part={number}>
          <summary>{number} · {title}</summary>
          <Html html={html}/>
        </details>
      </Fragment>;
    })}
    <details className="b51-theory"><summary>심화 자료 A1~A3</summary><Html html={lesson.advanced}/></details>
  </div>;
}

function Explanation({ id }: { id: ScreenId }) {
  const html = useMemo(() => {
    const section = screenSection(id);
    const related = relatedSection(id);
    const evidence = (name: string, withCaution = false) => {
      const figure = figures[name];
      return (figure.detail ?? '') + (withCaution && figure.caution ? `<h3>그림의 주의</h3><p>${figureText(figure, 'caution')}</p>` : '')
        + (figure.evidence ? `<h3>근거</h3>${figure.evidence}` : '');
    };
    const extra = field(section, 'P');
    return (extra ? '<h3>보충 설명</h3>' + markdownHtml(extra) : '')
      + `<h3>${isSide(id) ? '이론' : '자세한 설명'} · ${inlineHtml(related.title)}</h3>` + markdownHtml(related.body)
      + (demoMenus[id] ? '<p>시연과 이야기에서 사용하는 예시 값은 일부 다르다.</p>' : '')
      + (isSide(id)
        ? Object.keys(partFigures).filter(part => part.startsWith(id.slice(2) + '-'))
          .map(part => `<h3>${part} · ${inlineHtml(figures[partFigures[part]].title ?? titleOf(id))}</h3>` + evidence(partFigures[part])).join('')
        : evidence(id, Boolean(field(section, '주의'))));
  }, [id]);
  return <Html className="b51-prose" html={html}/>;
}
