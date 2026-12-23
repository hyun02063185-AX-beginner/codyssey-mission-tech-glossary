import {useLayoutEffect,useRef,useState} from 'react';
import type {DiagramId,DiagramState} from './content';
import type {SideDiagramId} from './sideContent';
import erdPC from '../../content/mission-stories/main-m11/assets/erd-story-desktop.svg?raw';
import erdMobile from '../../content/mission-stories/main-m11/assets/erd-story-mobile.svg?raw';
import splitPC from '../../content/mission-stories/main-m11/assets/split-story-desktop.svg?raw';
import splitMobile from '../../content/mission-stories/main-m11/assets/split-story-mobile.svg?raw';
import samePC from '../../content/mission-stories/main-m11/assets/same-structure-desktop.svg?raw';
import sameMobile from '../../content/mission-stories/main-m11/assets/same-structure-mobile.svg?raw';
import joinPC from '../../content/mission-stories/main-m11/assets/join-compare-desktop.svg?raw';
import joinMobile from '../../content/mission-stories/main-m11/assets/join-compare-mobile.svg?raw';
import fkIntegrity from '../../content/mission-stories/main-m11/assets/fk-integrity.svg?raw';
import groupBy from '../../content/mission-stories/main-m11/assets/group-by.svg?raw';
import subquery from '../../content/mission-stories/main-m11/assets/subquery.svg?raw';
import pkIndex from '../../content/mission-stories/main-m11/assets/pk-index.svg?raw';
import indexPlan from '../../content/mission-stories/main-m11/assets/index-plan.svg?raw';
import requestRoles from '../../content/mission-stories/main-m11/assets/request-roles.svg?raw';
import sideA1 from '../../content/mission-stories/main-m11/assets/side-a-1.svg?raw';
import sideA2 from '../../content/mission-stories/main-m11/assets/side-a-2.svg?raw';
import sideA3 from '../../content/mission-stories/main-m11/assets/side-a-3.svg?raw';
import sideB1 from '../../content/mission-stories/main-m11/assets/side-b-1.svg?raw';
import sideB2 from '../../content/mission-stories/main-m11/assets/side-b-2.svg?raw';
import sideB3 from '../../content/mission-stories/main-m11/assets/side-b-3.svg?raw';
import sideC1 from '../../content/mission-stories/main-m11/assets/side-c-1.svg?raw';
import sideC2 from '../../content/mission-stories/main-m11/assets/side-c-2.svg?raw';
import sideC3 from '../../content/mission-stories/main-m11/assets/side-c-3.svg?raw';
import sideD1 from '../../content/mission-stories/main-m11/assets/side-d-1.svg?raw';
import sideD2 from '../../content/mission-stories/main-m11/assets/side-d-2.svg?raw';
import sideD3 from '../../content/mission-stories/main-m11/assets/side-d-3.svg?raw';
import sideD4 from '../../content/mission-stories/main-m11/assets/side-d-4.svg?raw';
import sideD5 from '../../content/mission-stories/main-m11/assets/side-d-5.svg?raw';

// Only these approved repository assets can enter innerHTML. Asset safety is checked by content tests.
const assets:Record<DiagramId|SideDiagramId,readonly [string,string?]>={
  'erd-story':[erdPC,erdMobile],'split-story':[splitPC,splitMobile],
  'same-structure':[samePC,sameMobile],'join-compare':[joinPC,joinMobile],
  'fk-integrity':[fkIntegrity],'group-by':[groupBy],'subquery':[subquery],
  'pk-index':[pkIndex],'index-plan':[indexPlan],'request-roles':[requestRoles],
  'side-a-1':[sideA1],'side-a-2':[sideA2],'side-a-3':[sideA3],
  'side-b-1':[sideB1],'side-b-2':[sideB2],'side-b-3':[sideB3],
  'side-c-1':[sideC1],'side-c-2':[sideC2],'side-c-3':[sideC3],
  'side-d-1':[sideD1],'side-d-2':[sideD2],'side-d-3':[sideD3],'side-d-4':[sideD4],'side-d-5':[sideD5],
};
export default function B61StoryFigure({diagram,state}:{diagram:DiagramId|SideDiagramId;state?:DiagramState}){
  const frame=useRef<HTMLDivElement>(null),host=useRef<HTMLDivElement>(null);
  const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.innerWidth<900);
  const [overflow,setOverflow]=useState(false);
  const [desktop,mobileAsset]=assets[diagram];
  const fixed=!mobileAsset;
  useLayoutEffect(()=>{
    const element=frame.current!;
    const measure=()=>{
      setMobile(element.clientWidth<900);
      setOverflow(fixed&&element.scrollWidth>element.clientWidth);
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(element);return()=>observer.disconnect();
  },[fixed]);
  const raw=mobile&&mobileAsset?mobileAsset:desktop;
  useLayoutEffect(()=>{
    const shadow=host.current!.shadowRoot??host.current!.attachShadow({mode:'open'});
    // Shadow DOM also isolates marker IDs and the authored SVG's style rules from the site.
    shadow.innerHTML=raw+`<style>:host{display:block;line-height:normal;letter-spacing:normal}svg{display:block;width:100%;height:auto;${fixed?'overflow:visible;':''}font-family:"Pretendard VF","Apple SD Gothic Neo","Malgun Gothic",sans-serif}</style>`;
  },[raw,fixed]);
  useLayoutEffect(()=>{
    const svg=host.current?.shadowRoot?.querySelector('svg');
    if(state&&svg?.getAttribute('data-states')?.split(' ').includes(state))svg.setAttribute('data-state',state);
  },[raw,state]);
  return <div ref={frame} className="b61-art-frame" data-layout={!fixed&&mobile?'mobile':'desktop'} data-diagram={diagram}
    data-fixed={fixed||undefined} tabIndex={overflow?0:undefined}
    role={overflow?'region':undefined} aria-label={overflow?'그림 가로 이동':undefined}
    onKeyDown={event=>{
      if(!overflow||event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();event.stopPropagation();
      event.currentTarget.scrollBy({left:event.key==='ArrowRight'?80:-80});
    }}>
    <div ref={host} className="b61-art-host"/>
  </div>;
}
