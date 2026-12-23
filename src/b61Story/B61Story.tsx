import {conceptHref} from '../b61ConceptMap/navigation';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import MissionStoryOverview from '../missionUI/MissionStoryOverview';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import {PresentationSurface,PresentationThemeSelector} from '../missionUI/PresentationTheme';
import {b61StoryPath,storyTitle,storyQuestion,scenes,screens,guideChapters,type Screen} from './content';
import {guideHref,readStoryState,screenHref,readSideState,sideHref} from './navigation';
import {sideQuests,type SideQuest,type SideId} from './sideContent';
import B61StoryFigure from './B61StoryFigure';
import B61StoryLayers from './B61StoryLayers';
import B61DetailErd from './B61DetailErd';
import './b61Story.css';

const sceneLinks=scenes.map(scene=>({id:scene.id,label:`Scene ${scene.id}`,title:scene.title,href:screenHref(screens.findIndex(screen=>screen.scene===scene.id))}));
const orientation=<><p>강사 대면 설명으로 시작해 스토리의 흐름을 살펴봅니다. 강의 이후에는 같은 자료로 자유롭게 복습하세요.</p><ol><li>ERD에서 표와 관계를 읽는다.</li><li>표를 나누고 PK·FK로 잇는 이유를 말한다.</li><li>JOIN이 키를 따라 답을 모으는 과정과 INNER·LEFT의 차이를 설명한다.</li><li>내 ERD에서 같은 구조를 찾는다.</li></ol><p>설계도 보기 → 나누고 잇기 → 다시 모아 답 찾기 → 구조를 아는 이유</p></>;

function StoryNotes({screen,children}:{screen:Pick<Screen,'caution'|'next'|'source'|'moved'|'more'|'table'>;children?:ReactNode}){
  if(!screen.more)return null;
  return <div className="b61-notes">
    {screen.caution&&<p className="b61-caution"><b>주의</b>{screen.caution}</p>}
    {screen.next&&<p className="b61-nextline"><b>다음</b>{screen.next}</p>}
    <div className="b61-foot">
      {screen.source&&<p className="b61-source">{screen.source}</p>}
      <details>
        <summary>설명 더 보기</summary>
        {screen.moved&&<>
          <p className="b61-moved">화면에서 옮긴 문장</p>
          <ul className="b61-moved-copy">{screen.moved.map(line=><li key={line}>{line}</li>)}</ul>
          <p className="b61-moved">더 알아보기</p>
        </>}
        <ul className="b61-more-copy">{screen.more.map(line=><li key={line}>{line}</li>)}</ul>
        {screen.table&&<table>
          <caption>{screen.table.caption}</caption>
          <thead><tr>{screen.table.headers.map(header=><th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{screen.table.rows.map(row=><tr key={row[0]}>{row.map((cell,index)=><td key={index}>{cell}</td>)}</tr>)}</tbody>
        </table>}
        {children}
      </details>
    </div>
  </div>;
}

export default function B61Story(){
  const location=useLocation(),sideState=readSideState(location.search);
  if(sideState?.side)return <SideStory side={sideState.side} index={sideState.index} canonical={sideState.canonical} recovery={sideState.notice}/>;
  return <MainStory state={sideState??readStoryState(location.search)}/>;
}

function MainStory({state}:{state:ReturnType<typeof readStoryState>}){
  const location=useLocation(),navigate=useNavigate();
  const screen=screens[state.index],sceneIndex=scenes.findIndex(scene=>scene.id===screen.scene),scene=scenes[sceneIndex];
  const fixedFigure=!!screen.diagram&&!screen.state;
  const [notice,setNotice]=useState(state.notice);
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    if(state.notice)setNotice(state.notice);
    if(!state.overview&&location.pathname+location.search!==state.canonical)navigate(state.canonical,{replace:true});
  },[state.overview,state.canonical,state.notice,location.pathname,location.search,navigate]);
  useEffect(()=>{
    document.title=state.overview?`B6-1 · ${storyTitle}`:`${screen.id} · B6-1 미션 스토리`;
    if(!state.overview){heading.current?.focus({preventScroll:true});window.scrollTo(0,0);}
    return()=>{document.title='코디세이 기술용어 사전';};
  },[screen.id,state.overview]);
  if(state.overview)return <div className="b61-story-overview"><LearningFocusNav missionId="main-m11" active="story"/><MissionStoryOverview missionCode="B6-1" title={storyTitle} question={storyQuestion} orientation={orientation} scenes={sceneLinks}/></div>;
  const move=(index:number)=>{if(screens[index])navigate(screenHref(index));};
  const quests=sideQuests.filter(side=>side.origin===screen.id);
  return <PresentationSurface><div className="b61-story">
    <LearningFocusNav missionId="main-m11" active="story" storyHref={screenHref(state.index)} conceptHref={conceptHref(state.index)} guideHref={guideHref(state.index)}><Link to={b61StoryPath}>강의 소개 보기</Link><Link to={guideHref(state.index,guideChapters[sceneIndex])}>이 Scene 학습가이드</Link><PresentationThemeSelector/></LearningFocusNav>
    <article className="b61-lesson" aria-labelledby="b61-message" data-screen={screen.id} data-fixed-figure={fixedFigure||undefined} onKeyDown={event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||(event.target as Element).closest('select,input,textarea,summary'))return;
      if(['ArrowRight','PageDown'].includes(event.key)){event.preventDefault();move(state.index+1);}
      if(['ArrowLeft','PageUp'].includes(event.key)){event.preventDefault();move(state.index-1);}
    }}>
      {notice&&<p role="status" className="b61-recovery">{notice} <button type="button" onClick={()=>setNotice('')}>안내 닫기</button></p>}
      <header className="b61-heading"><p className="b61-scene">Scene {scene.id} · {screen.question?`${scene.title} — ${screen.question}`:scene.question}</p><h1 ref={heading} id="b61-message" tabIndex={-1}>{screen.message}</h1><p className="b61-caption">{screen.caption}</p></header>
      <nav className="b61-controls" aria-label="B6-1 강의 조작"><label>Scene <select aria-label="Scene 선택" value={scene.id} onChange={event=>move(screens.findIndex(item=>item.scene===event.target.value))}>{scenes.map(item=><option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}</select></label><span className="b61-position">{screen.id} · {state.index+1} / {screens.length}</span><div className="b61-erd-actions"><Link to={screenHref(0)}>간략 ERD로 이동</Link><B61DetailErd key={screen.id}/></div><button type="button" disabled={state.index===0} onClick={()=>move(state.index-1)}>이전</button><button type="button" disabled={state.index===screens.length-1} onClick={()=>move(state.index+1)}>다음</button></nav>
      <div className="b61-stage">{screen.diagram&&<B61StoryFigure key={screen.diagram} diagram={screen.diagram} state={screen.state}/>}{screen.html&&<B61StoryLayers kind={screen.html}/>}</div>
      <StoryNotes key={screen.id} screen={screen}>
        {quests.length>0&&<>
          <p className="b61-side-heading">선택 학습</p>
          {quests.map(side=><p key={side.id}><Link className="b61-side-link" to={sideHref(side.id,0)}>사이드 {side.id.toUpperCase()} · {side.title} ({side.screens.length}화면) →</Link></p>)}
        </>}
      </StoryNotes>
    </article>
  </div></PresentationSurface>;
}

function SideStory({side,index,canonical,recovery}:{side:SideQuest;index:number;canonical:string;recovery:string}){
  const location=useLocation(),navigate=useNavigate(),screen=side.screens[index];
  const originIndex=screens.findIndex(item=>item.id===side.origin),resumeIndex=screens.findIndex(item=>item.id===side.resume);
  const [notice,setNotice]=useState(recovery);
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    if(recovery)setNotice(recovery);
    if(location.pathname+location.search!==canonical)navigate(canonical,{replace:true});
  },[location.pathname,location.search,canonical,recovery,navigate]);
  useEffect(()=>{
    document.title=`${screen.id} · B6-1 사이드퀘스트`;
    heading.current?.focus({preventScroll:true});window.scrollTo(0,0);
    return()=>{document.title='코디세이 기술용어 사전';};
  },[screen.id]);
  const move=(next:number)=>{if(side.screens[next])navigate(sideHref(side.id,next));};
  const label=`사이드 ${side.id.toUpperCase()} · ${side.title}`;
  return <PresentationSurface><div className="b61-story">
    <LearningFocusNav missionId="main-m11" active="story" storyHref={screenHref(originIndex)} conceptHref={conceptHref(originIndex)} guideHref={guideHref(originIndex)}><PresentationThemeSelector/></LearningFocusNav>
    <article className="b61-lesson" aria-labelledby="b61-message" data-screen={screen.id} data-fixed-figure onKeyDown={event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||(event.target as Element).closest('select,input,textarea,summary'))return;
      if(['ArrowRight','PageDown'].includes(event.key)){event.preventDefault();move(index+1);}
      if(['ArrowLeft','PageUp'].includes(event.key)){event.preventDefault();move(index-1);}
    }}>
      {notice&&<p role="status" className="b61-recovery">{notice} <button type="button" onClick={()=>setNotice('')}>안내 닫기</button></p>}
      <header className="b61-heading"><p className="b61-scene">{label} — {screen.question}</p><h1 ref={heading} id="b61-message" tabIndex={-1}>{screen.message}</h1><p className="b61-caption">{screen.caption}</p></header>
      <nav className="b61-controls" aria-label="B6-1 강의 조작"><label>사이드 <select aria-label="사이드 선택" value={side.id} onChange={event=>navigate(sideHref(event.target.value as SideId,0))}>{sideQuests.map(item=><option key={item.id} value={item.id}>{item.id.toUpperCase()} · {item.title}</option>)}</select></label><span className="b61-position">{screen.id} · {index+1} / {side.screens.length}</span><Link to={screenHref(originIndex)}>본편 {side.origin}로 돌아가기</Link><button type="button" disabled={index===0} onClick={()=>move(index-1)}>이전</button>{index===side.screens.length-1?<button type="button" onClick={()=>navigate(screenHref(resumeIndex))}>본편 {side.resume} 이어 보기</button>:<button type="button" onClick={()=>move(index+1)}>다음</button>}</nav>
      <div className="b61-stage"><B61StoryFigure key={screen.diagram} diagram={screen.diagram}/></div>
      <StoryNotes key={screen.id} screen={screen}/>
    </article>
  </div></PresentationSurface>;
}
