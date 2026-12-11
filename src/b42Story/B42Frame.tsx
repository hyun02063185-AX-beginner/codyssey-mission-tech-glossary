import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { InstructorNotes } from './InstructorNotes';
import { screenHref, screenNavigation, type ScreenId } from './navigation';
import { screenGroups, screens, termTitles } from './screenCopy';

type RememberNavigation = (event: MouseEvent<HTMLAnchorElement>) => void;

export function StoryContents({ current, onNavigate }: { current?: ScreenId; onNavigate?: RememberNavigation }) {
  return <nav className="b42-contents" aria-label="스토리 목차">
    {current && <Link to={screenHref(null)} onClick={onNavigate}>강의 소개</Link>}
    {screenGroups.map(({ title, ids }) => <section key={title}>
      <h3>{title}</h3>
      <ol>{ids.map(id => <li key={id}>
        <Link to={screenHref(id)} onClick={onNavigate} aria-current={id === current ? 'page' : undefined}>
          {id} · {screens[id].short}
        </Link>
      </li>)}</ol>
    </section>)}
  </nav>;
}

export function B42Frame({ id, focusNext, children }: {
  id: ScreenId;
  focusNext: () => void;
  children: ReactNode;
}) {
  const screen = screens[id];
  const navigate = useNavigate();
  const menu = useRef<HTMLDialogElement>(null);
  const menuOpener = useRef<HTMLButtonElement>(null);
  const { previous, next, nextLabel, position, total, side } = screenNavigation(id);

  useEffect(() => {
    function onArrow(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector('.b42-story dialog[open]')) return;
      if (event.target instanceof Element && event.target.closest('input, select, textarea, button, [contenteditable="true"], [role="button"], [role="slider"]')) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const destination = event.key === 'ArrowLeft' ? previous : next;
      if (destination === undefined) return;
      event.preventDefault();
      focusNext();
      navigate(screenHref(destination));
    }

    window.addEventListener('keydown', onArrow);
    return () => window.removeEventListener('keydown', onArrow);
  }, [focusNext, navigate, next, previous]);

  function openMenu(event: MouseEvent<HTMLButtonElement>) {
    menuOpener.current = event.currentTarget;
    menu.current?.showModal();
  }

  function closeMenuAndNavigate(event: MouseEvent<HTMLAnchorElement>) {
    if (!event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) menu.current?.close();
  }

  function movement(bottom = false) {
    const previousLabel = bottom ? '이전 화면' : '이전';
    const forwardLabel = nextLabel === '다음 화면' && !bottom ? '다음' : nextLabel;
    return <nav className="b41-scene-links b42-movement" aria-label={bottom ? '하단 화면 이동' : '상단 화면 이동'}>
      {previous
        ? <Link className="b41-nav" to={screenHref(previous)} aria-label={previousLabel}>
          ←<span className="b42-nav-label"> {previousLabel}</span>
        </Link>
        : <button className="b41-nav" type="button" aria-label={previousLabel} disabled>
          ←<span className="b42-nav-label"> {previousLabel}</span>
        </button>}
      <Link className="b41-nav" to={screenHref(next)} aria-label={forwardLabel}>
        <span className="b42-nav-label">{forwardLabel} </span>→
      </Link>
    </nav>;
  }

  return <main className="b42-preview b41-lecture b41-scene" data-b42-screen={id}>
    <header className="b42-location">
      <div className="b42-location-copy">
        <b className="b42-part">{screen.part}</b>
        <span>{screen.short}</span>
        <span>{side ? 'Side Quest' : '화면'} {position} / {total}</span>
        {side && <Link to={screenHref('7-3')}>본편으로 돌아가기</Link>}
      </div>
      <b className="b42-mobile-position">{id} · {position}/{total}</b>
      <div className="b42-location-tools">
        {movement()}
        <button className="b41-nav b42-toc-button" type="button" aria-haspopup="dialog"
          aria-controls="b42-toc" onClick={openMenu}>목차</button>
        <div className="b42-desktop-tools">
          <PresentationThemeSelector />
          <InstructorNotes script={screen.notes}>{screen.detail}</InstructorNotes>
        </div>
        <button className="b41-nav b42-menu-button" type="button" aria-haspopup="dialog"
          aria-controls="b42-toc" onClick={openMenu}>메뉴</button>
      </div>
    </header>

    <dialog className="b42-toc" id="b42-toc" ref={menu} aria-labelledby="b42-toc-title"
      onClose={() => { if (document.activeElement === document.body) menuOpener.current?.focus(); }}>
      <header>
        <h2 id="b42-toc-title">목차</h2>
        <button className="b41-nav" type="button" autoFocus onClick={() => menu.current?.close()}>닫기</button>
      </header>
      <div className="b42-mobile-tools">
        <PresentationThemeSelector />
        <InstructorNotes script={screen.notes}>{screen.detail}</InstructorNotes>
        {side && <Link to={screenHref('7-3')} onClick={closeMenuAndNavigate}>본편으로 돌아가기</Link>}
      </div>
      <StoryContents current={id} onNavigate={closeMenuAndNavigate} />
    </dialog>

    <div className="b41-qa b42-intro">
      <h1 tabIndex={-1}>{screen.question}</h1>
      <p><strong>{screen.message}</strong></p>
      <p>{screen.intro}</p>
    </div>
    <section className="b41-stage b42-stage" data-b42-visual={id} aria-label="화면 시각화" key={id}>
      {children}
      <p className="b42-source">{screen.source}</p>
    </section>
    <ul className="b42-supplement" aria-label="보충 설명">
      {screen.supplement.map((point, index) => <li key={index}>{point}</li>)}
    </ul>
    {screen.terms.length > 0 && <p className="b42-terms"><b>용어사전</b>{screen.terms.map(slug =>
      <Link key={slug} to={'/terms/' + slug}>{termTitles[slug] ?? slug}</Link>)}</p>}
    <div className="b42-next">
      <p><b>다음 단계</b> {screen.next}</p>
      <div className="b42-next-links">
        {movement(true)}
        {id === '7-3' && <Link className="b41-nav" to={screenHref('SQ-1')}>Side Quest 시작 →</Link>}
      </div>
    </div>
    <details className="b42-evidence" key={'evidence-' + id}>
      <summary>근거와 로그 원문</summary>
      {screen.evidence}
    </details>
  </main>;
}
