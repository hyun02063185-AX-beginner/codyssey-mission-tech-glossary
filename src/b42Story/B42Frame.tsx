import { Fragment, useEffect, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoryShell from '../missionUI/StoryShell';
import { screenHref, screenNavigation, screenOrder, type ScreenId } from './navigation';
import { placement, screenSentences, type SentenceId } from './placement';
import { screenGroups, screens, termTitles } from './screenCopy';
import type { Sentence } from './sentences';

const flow = [
  '문제 인식', '실행 자원', '관제 시스템', 'Memory Leak', 'CPU Spike', 'Deadlock', '비교와 분석', 'Side Quest',
] as const;
const groupIds = ['1', '2', '3', '4', '5', '6', '7', 'SQ'] as const;
const groupOf = (id: ScreenId) => groupIds[screenGroups.findIndex(group => group.ids.includes(id))];
const titleOf = (id: ScreenId | null | undefined) => id ? screens[id].short : undefined;

export function Copy({ sentence }: { sentence: Sentence }) {
  return <>{sentence.map((part, index) => <Fragment key={index}>{part}</Fragment>)}</>;
}

export function StoryContents({ current }: { current?: ScreenId }) {
  return <nav className="b42-contents" aria-label="스토리 목차">
    {current && <Link to={screenHref(null)}>강의 소개</Link>}
    {screenGroups.map(({ title, ids }) => <section key={title}>
      <h3>{title}</h3>
      <ol>{ids.map(id => <li key={id}>
        <Link to={screenHref(id)} aria-current={id === current ? 'page' : undefined}>{id} · {screens[id].short}</Link>
      </li>)}</ol>
    </section>)}
  </nav>;
}

/** The self-check questions of 7-3 stay on screen inside the visual (UI §4 recap exception). */
export function RecapQuestions() {
  const { byId } = screenSentences('7-3');
  return <ul className="b42v-recap-questions">{placement['7-3'].recap.map(key =>
    <li key={key}><Copy sentence={byId[key]}/></li>)}</ul>;
}

export function B42Frame({ id, children }: { id: ScreenId; children: ReactNode }) {
  const screen = screens[id];
  const navigate = useNavigate();
  const { previous, next, position, total, side } = screenNavigation(id);
  // 7-3 and SQ-3 end with a link (finalAction); the shell's "next" is then disabled (O7).
  const forward = id === '7-3' || id === 'SQ-3' ? undefined : next ?? undefined;
  const slots = placement[id];
  const { intro, supplement, byId } = screenSentences(id);
  const groupId = groupOf(id);
  const progress = `${side ? 'Side Quest' : '화면'} ${position} / ${total}`;
  const sentence = (key: SentenceId) => <Copy sentence={byId[key]}/>;

  // Arrow keys still move after a click outside the slide (previous B4-2 behaviour). The shell
  // handles keys inside the slide and marks them handled, so only unhandled presses reach here.
  useEffect(() => {
    function onArrow(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (document.querySelector('.b42v-story dialog:modal')) return;
      if (event.target instanceof Element && event.target.closest(
        'input, select, textarea, button, a, summary, dialog, [contenteditable="true"], [role="button"], [role="slider"], [tabindex="0"]')) return;
      const destination = event.key === 'ArrowLeft' ? previous : forward;
      if (!destination) return;
      event.preventDefault();
      navigate(screenHref(destination));
    }
    window.addEventListener('keydown', onArrow);
    return () => window.removeEventListener('keydown', onArrow);
  }, [forward, navigate, previous]);

  const movedIntro = intro.filter(item => slots.moved.includes(item.id));
  const movedSupplement = supplement.map((item, index) => ({ index, sentences: item.filter(entry => slots.moved.includes(entry.id)) }))
    .filter(item => item.sentences.length > 0);

  return <StoryShell
    screenKey={id}
    storageKey="b42-story-learning-index"
    storage="session"
    deckData={{ 'data-b42-screen': id }}
    navigation={{
      context: <strong className="b42v-context">B4-2 미션 스토리</strong>,
      progress: <span className="b42v-progress" data-b42-position>{progress}</span>,
      hub: side
        ? <Link className="b42v-hub" to={screenHref('7-3')}>본편으로 돌아가기</Link>
        : <Link className="b42v-hub" to={screenHref(null)}>강의 소개 보기</Link>,
      position: progress,
      previousTitle: titleOf(previous),
      nextTitle: titleOf(forward),
      finalAction: id === 'SQ-3'
        ? <Link className="story-next-button" to={screenHref('7-3')}>본편 마무리로 돌아가기 →</Link>
        : <Link className="story-next-button" to={screenHref(null)}>강의 소개로 →</Link>,
      move: offset => {
        const destination = offset < 0 ? previous : forward;
        if (destination) navigate(screenHref(destination));
      },
    }}
    index={{
      currentScreen: id,
      currentGroup: groupId,
      groups: screenGroups.map((group, index) => ({
        id: groupIds[index],
        title: group.title,
        screenCount: group.ids.length,
        content: <ol className="b42v-index-links">{group.ids.map(screenId => <li key={screenId}>
          <Link aria-current={screenId === id ? 'page' : undefined} to={screenHref(screenId)}>
            {screenId} · {screens[screenId].short}
          </Link>
        </li>)}</ol>,
      })),
      railItems: screenGroups.map((group, index) => ({
        id: groupIds[index], href: screenHref(group.ids[0]), label: group.title, text: groupIds[index],
      })),
      summary: <p>본편 {screenOrder.length - 3}화면 · Side Quest 3화면</p>,
      footer: <p className="b42v-index-footer"><Link to={screenHref(null)}>강의 소개</Link></p>,
    }}
    flow={<ol className="story-flow b42v-flow" aria-label="미션 스토리 흐름">
      {flow.map((label, index) => <li key={label} className={index === 7 ? 'b42v-flow-side' : undefined}
        aria-current={groupIds[index] === groupId ? 'step' : undefined}>{label}</li>)}
    </ol>}
    sceneTitle={`${screen.part} · ${screen.short}`}
    question={screen.question}
    lead={<p className="story-lead">{screen.message}{slots.lead.map(key => <Fragment key={key}>{' '}{sentence(key)}</Fragment>)}</p>}
    visual={sourceLink => <>
      <section className="b42v-visual" data-b42-visual={id} aria-label="화면 시각화" key={id}>
        {children}
      </section>
      {slots.caution && <p className="story-caution"><b>주의</b> {sentence(slots.caution)}</p>}
      <p className="story-source">{screen.source}{' · 상세 설명과 근거 전문은 '}{sourceLink('설명 (P)')}</p>
      {screen.terms.length > 0 && <p className="b42v-terms"><b>용어사전</b>{screen.terms.map(slug =>
        <Link key={slug} to={'/terms/' + slug}>{termTitles[slug] ?? slug}</Link>)}</p>}
    </>}
    next={<p className="story-next"><b>다음 단계</b> {screen.next}
      {id === '7-3' && <> <Link className="b42v-side-start" to={screenHref('SQ-1')}>Side Quest 시작 →</Link></>}</p>}
    explanationTitle={`설명 — ${screen.question}`}
    explanation={<>
      {(movedIntro.length > 0 || movedSupplement.length > 0) && <>
        <h3>화면에서 옮긴 문장 (원고 그대로)</h3>
        {movedIntro.length > 0 && <section className="b42v-moved">
          <h4>도입</h4>
          <ul>{movedIntro.map(item => <li key={item.id}><Copy sentence={item.sentence}/></li>)}</ul>
        </section>}
        {movedSupplement.length > 0 && <section className="b42v-moved">
          <h4>보충</h4>
          <ul>{movedSupplement.map(item => <li key={item.index}>{item.sentences.map((entry, index) =>
            <Fragment key={entry.id}>{index > 0 && ' '}<Copy sentence={entry.sentence}/></Fragment>)}</li>)}</ul>
        </section>}
      </>}
      <h3>상세 설명</h3>
      <div className="b42v-detail">{screen.detail}</div>
      <h3>출처와 근거 전문</h3>
      <div className="b42v-evidence">{screen.evidence}</div>
      <details className="b42v-notes">
        <summary>발표자 노트</summary>
        <blockquote>{screen.notes}</blockquote>
      </details>
    </>}
  />;
}
