import { Fragment, useEffect, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import StoryShell from '../missionUI/StoryShell';
import { deepScreenOf, isDeepScreen, resolveFrom, returnScreen, screenHref, screenNavigation, mainScreens, sideScreens, type MainScreenId, type SideScreenId, type ScreenId } from './navigation';
import { placement, screenSentences } from './placement';
import { screenGroups, sideCopy, termTitles, titleOf } from './screenCopy';
import { mainCopy } from './mainCopy';
import { preventionCopy } from './preventionCopy';
import { PreventionExplanation } from './preventionScenes';
import type { Sentence } from './sentences';

const groupIds = ['1', '2', '3', '4', '5', 'SQ', 'DP'] as const;
const groupOf = (id: ScreenId) => groupIds[screenGroups.findIndex(group => group.ids.includes(id))];
const peerReview = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/main/docs/peer-review.md#step-';

function PeerReview({ steps }: { steps: readonly number[] }) {
  return <p className="b42v-peer">{steps.map(step => <a key={step} href={peerReview + step}>동료평가 시연 STEP {step}</a>)}</p>;
}

export function Copy({ sentence }: { sentence: Sentence }) {
  return <>{sentence.map((part, index) => <Fragment key={index}>{part}</Fragment>)}</>;
}

export function StoryContents({ current }: { current?: ScreenId }) {
  return <nav className="b42-contents" aria-label="스토리 목차">
    {current && <Link to={screenHref(null)}>강의 소개</Link>}
    {screenGroups.map(({ title, ids }) => <section key={title}>
      <h3>{title}</h3>
      <ol>{ids.map(id => <li key={id}>
        <Link to={screenHref(id)} aria-current={id === current ? 'page' : undefined}>{id} · {titleOf(id)}</Link>
      </li>)}</ol>
    </section>)}
  </nav>;
}

export function B42Frame({ id, children }: { id: ScreenId; children: ReactNode }) {
  const isSide = (sideScreens as readonly ScreenId[]).includes(id);
  const deep = isDeepScreen(id) ? preventionCopy[id] : undefined;
  const main = isSide || deep ? undefined : mainCopy[id as MainScreenId];
  const bonus = isSide ? sideCopy[id as SideScreenId] : undefined;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // 심화 장면은 출발한 본편 화면(from)을 유지한다. 본편 9~11에서는 그 화면이 출발점이다.
  const from = resolveFrom(isDeepScreen(id) ? params.get('from') : id);
  const back = isDeepScreen(id) ? returnScreen(id, from) : undefined;
  const deepLink = deepScreenOf[id];
  const { previous, next, position, total, side } = screenNavigation(id, from);
  // 12, SQ-3 and DP-3 end with a link (finalAction); the shell's "next" is then disabled (O7).
  const forward = id === '12' || id === 'SQ-3' ? undefined : next ?? undefined;
  const groupId = groupOf(id);
  const progress = `${deep ? '교착상태 심화' : side ? 'Side Quest' : '화면'} ${position} / ${total}`;
  const title = main?.title ?? deep?.title ?? bonus!.question;
  const terms = main?.terms ?? deep?.terms ?? bonus!.terms;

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
      navigate(screenHref(destination, from));
    }
    window.addEventListener('keydown', onArrow);
    return () => window.removeEventListener('keydown', onArrow);
  }, [forward, from, navigate, previous]);

  return <StoryShell
    screenKey={id}
    storageKey="b42-story-learning-index"
    storage="session"
    deckData={{ 'data-b42-screen': id }}
    navigation={{
      context: <strong className="b42v-context">B4-2 미션 스토리</strong>,
      progress: <span className="b42v-progress" data-b42-position>{progress}</span>,
      hub: back
        ? <Link className="b42v-hub" to={screenHref(back)}>본편 {back} 화면으로 돌아가기</Link>
        : side
        ? <Link className="b42v-hub" to={screenHref('12')}>본편으로 돌아가기</Link>
        : <Link className="b42v-hub" to={screenHref(null)}>강의 소개 보기</Link>,
      position: progress,
      previousTitle: previous ? titleOf(previous) : undefined,
      nextTitle: forward ? titleOf(forward) : undefined,
      finalAction: back
        ? <Link className="story-next-button" to={screenHref(back)}>본편 {back} 화면으로 돌아가기 →</Link>
        : id === 'SQ-3'
        ? <Link className="story-next-button" to={screenHref('12')}>본편 마무리로 돌아가기 →</Link>
        : <Link className="story-next-button" to={screenHref(null)}>강의 소개로 →</Link>,
      move: offset => {
        const destination = offset < 0 ? previous : forward;
        if (destination) navigate(screenHref(destination, from));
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
          <Link aria-current={screenId === id ? 'page' : undefined} to={screenHref(screenId, from)}>
            {screenId} · {titleOf(screenId)}
          </Link>
        </li>)}</ol>,
      })),
      railItems: screenGroups.map((group, index) => ({
        id: groupIds[index], href: screenHref(group.ids[0], from), label: group.title, text: groupIds[index],
      })),
      summary: <p>본편 {mainScreens.length}화면 · Side Quest {screenGroups[5].ids.length}화면 · 교착상태 심화 {screenGroups[6].ids.length}화면</p>,
      footer: <p className="b42v-index-footer"><Link to={screenHref(null)}>강의 소개</Link></p>,
    }}
    flow={<ol className="story-flow b42v-flow" aria-label="미션 스토리 흐름">
      {/* 심화는 선택 학습이므로 그 장면에 있을 때만 흐름에 나타낸다. */}
      {screenGroups.map(({ title: label }, index) => index === 6 && !deep ? null : <li key={label} className={index >= 5 ? 'b42v-flow-side' : undefined}
        aria-current={groupIds[index] === groupId ? 'step' : undefined}>{index === 6 ? '교착상태 심화' : index === 5 ? 'Side Quest' : label}</li>)}
    </ol>}
    sceneTitle={deep ? 'Side Quest · 교착상태 심화' : bonus ? `${bonus.part} · ${bonus.short}` : null}
    question={title}
    lead={(main ?? deep ?? { lead: bonus?.message }).lead && <p className="story-lead">{(main ?? deep ?? { lead: bonus?.message }).lead}</p>}
    visual={sourceLink => <>
      <section className="b42v-visual" data-b42-visual={id} aria-label="화면 시각화" key={id}>
        {children}
      </section>
      {main ?? deep ? (main ?? deep)!.caution && <p className="story-caution"><b>주의</b> {(main ?? deep)!.caution}</p> : <SideCaution id={id as SideScreenId}/>}
      <p className="story-source">{main ? <>출처 · Codyssey_B4-2@6659f45</> : deep ? <>출처 · {deep.source.replace(/\.$/, '')}</> : bonus!.source}{' · 상세 설명과 근거 전문은 '}{sourceLink('설명 (P)')}</p>
      {main && Number(id)>=5 && Number(id)<=11 ? <div className="b42s-report-row"><PeerReview steps={main.steps}/>
      {main && Number(id)>=5 && Number(id)<=11 && <a className="b42v-report" href={'https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/main/docs/reports/'+(Number(id)<=6?'issue-1-oom-memoryguard.md':Number(id)<=8?'issue-2-cpu-threshold.md':'issue-3-deadlock.md')}>기술 리포트</a>}</div> : !deep && <PeerReview steps={main?.steps ?? [7]}/>}
      {terms.length > 0 && <p className="b42v-terms"><b>용어사전</b>{terms.map(slug =>
        <Link key={slug} to={'/terms/' + slug}>{termTitles[slug] ?? slug}</Link>)}</p>}
    </>}
    next={<>
      <p className="story-next"><b>다음 단계</b> {main?.next ?? deep?.next ?? bonus!.next}
        {id === '12' && <> <Link className="b42v-side-start" to={screenHref('SQ-1')}>Side Quest 시작 →</Link></>}
        {deepLink && <> <Link className="b42v-side-start" to={screenHref(deepLink, from)}>심화 · {titleOf(deepLink)} →</Link></>}
        {back && id !== 'DP-3' && <> <Link className="b42v-side-start" to={screenHref(back)}>본편 {back} 화면으로 돌아가기</Link></>}</p>
      {main && <p className="r2-explain"><b>설명해 보기</b> {main.explain}</p>}
    </>}
    explanationTitle={`설명 — ${title}`}
    explanation={main ? <>
      <p><b>이어받기</b> {main.continuation}</p>
      <p><b>{main.actualLabel}</b> {main.actual}</p>
      <h3>상세 설명</h3>
      <div className="b42v-detail">{Object.entries(main.detail).map(([label, value]) =>
        <p className="r2-detail-row" key={label}><strong>{label}</strong> {value}</p>)}</div>
      {main.commands.length > 0 && <><h3>시연 명령</h3>{main.commands.map(command => <code className="r2-command" key={command}>{command}</code>)}</>}
      <h3>출처와 근거 전문</h3>
      <div className="b42v-evidence"><ul>{main.refs.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul></div>
      <PresenterNotes notes={main.notes}/>
    </> : isDeepScreen(id) ? <PreventionExplanation id={id}/> : <SideExplanation id={id as SideScreenId}/>}
  />;
}

function PresenterNotes({ notes }: { notes: string }) {
  return <details className="b42v-notes"><summary>발표자 노트</summary><blockquote>{notes}</blockquote></details>;
}

function SideCaution({ id }: { id: SideScreenId }) {
  const key = placement[id].caution;
  return key ? <p className="story-caution"><b>주의</b> <Copy sentence={screenSentences(id).byId[key]}/></p> : null;
}

function SideExplanation({ id }: { id: SideScreenId }) {
  const screen = sideCopy[id];
  const slots = placement[id];
  const { intro, supplement } = screenSentences(id);
  const movedIntro = intro.filter(item => slots.moved.includes(item.id));
  const movedSupplement = supplement.map((item, index) => ({ index, sentences: item.filter(entry => slots.moved.includes(entry.id)) }))
    .filter(item => item.sentences.length > 0);
  return <>
    {(movedIntro.length > 0 || movedSupplement.length > 0) && <>
      <h3>화면에서 옮긴 문장 (원고 그대로)</h3>
      {movedIntro.length > 0 && <section className="b42v-moved"><h4>도입</h4>
        <ul>{movedIntro.map(item => <li key={item.id}><Copy sentence={item.sentence}/></li>)}</ul>
      </section>}
      {movedSupplement.length > 0 && <section className="b42v-moved"><h4>보충</h4>
        <ul>{movedSupplement.map(item => <li key={item.index}>{item.sentences.map((entry, index) =>
          <Fragment key={entry.id}>{index > 0 && ' '}<Copy sentence={entry.sentence}/></Fragment>)}</li>)}</ul>
      </section>}
    </>}
    <h3>상세 설명</h3><div className="b42v-detail">{screen.detail}</div>
    <h3>출처와 근거 전문</h3><div className="b42v-evidence">{screen.evidence}</div>
    <PresenterNotes notes={screen.notes}/>
  </>;
}
