import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { b42Evidence as evidence } from '../evidenceData';
import { stepCopy, proposals, memoryPrerequisites, type StepCopy } from '../stepCopy';
import { MemoryFigure } from './memoryFigures';
import { CpuFigure } from './cpuFigures';
import { DeadlockFigure, DiagnosticGraph, Timeline } from './deadlockFigures';
import { SharingScene, EvidenceCombination } from '../preventionScenes';
import './steps.css';

export function StepTable({ table, noHeader = false, termination = false, noTitle = false }: { table: NonNullable<StepCopy['table']>; noHeader?: boolean; termination?: boolean; noTitle?: boolean }) {
  return <>{!noTitle&&<h2>{table.title}</h2>}<table aria-label={noTitle?table.title:undefined} className={'b42s-table b42s-comparison-table'+(termination?' b42s-termination-table':'')}><tbody>{table.rows.slice(noHeader ? 1 : 0).map((row,i)=>
    <tr key={i}>{row.map((cell,j)=>j===0 || (!noHeader && i===0) ? <th key={j} scope={i===0&&!noHeader?'col':'row'}>{cell}</th> : <td key={j}>{cell}</td>)}</tr>
  )}</tbody></table></>;
}

function Measured({ children, className }: {children:(width:number,height:number)=>ReactNode;className?:string}) {
  const ref=useRef<HTMLDivElement>(null);
  const [size,setSize]=useState({width:365,height:220});
  useEffect(()=>{
    const element=ref.current!;
    const update=()=>{
      const bounds=element.getBoundingClientRect();
      const width=Math.max(1,Math.floor(bounds.width)),height=Math.max(1,Math.floor(bounds.height));
      setSize(previous=>previous.width===width&&previous.height===height?previous:{width,height});
    };
    update();
    const observer=new ResizeObserver(update);
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  return <div ref={ref} className={className}>{children(size.width,size.height)}</div>;
}

function Paragraph({name,content}: {name:string;content:string}) {
  return <p className={'b42s-diagnostic-copy'+(['판단','추론'].includes(name)?' b42s-judgment':name==='한계'?' b42s-limit':'')}>{name&&<strong>{name} </strong>}{content}</p>;
}

function Legend({cpu}: {cpu:boolean}) {
  const entries=cpu?[['task','실행한 칸'],['busy','바쁜 작업이 실행한 칸'],['waiting','기다린 칸']]:[['used','사용 중'],['retained','다 썼지만 돌려주지 않음'],['empty','빈 공간'],['other','다른 프로그램']];
  return <ul className="b42s-legend">{entries.map(([style,text])=><li key={style}><span aria-hidden="true" className={'b42s-swatch b42s-'+style}/>{text}</li>)}</ul>;
}

const root='https://github.com/'+evidence.repo+'/blob/'+evidence.commit+'/docs/';
function Sources({page,index}: {page:number;index:number}) {
  const dir='evidence/m1.2-m1.4/';
  const files=page<=6?[dir+'oom-memoryguard.txt'+(page===6&&index===1?'#L1-L291':'#L184-L291'),...(page===6?[dir+'wrapper-and-kernel-checks.txt']:[])]:page<=8?[dir+'cpu-threshold.txt'+(page===8&&index===1?'#L113-L930':'#L113-L207'),'reports/issue-2-cpu-threshold.md',...(page===7?['monitoring.md#L119-L132']:[])]:[dir+'deadlock.txt#L1-L170',...(page===12&&index===1?[dir+'cpu-threshold.txt#L208-L560']:[])];
  return <p className={page===10?"b42s-timeline-source":undefined}>출처 · {files.map((file,i)=><Fragment key={file}>{i>0&&' · '}<a href={root+file} target="_blank" rel="noopener noreferrer">Codyssey_B4-2@6659f45 · {file.split('/').at(-1)?.split('#')[0]}</a></Fragment>)}</p>;
}

export function StepScene({page}: {page:number}) {
  const [params,setParams]=useSearchParams();
  const entries=stepCopy[String(page)];
  const raw=Number(params.get('step')??1);
  const index=Math.max(0,Math.min(entries.length-1,Number.isFinite(raw)?Math.round(raw)-1:0));
  const [concept,setConcept]=useState(false);
  const [playing,setPlaying]=useState(false);
  const restartingFromFirst=useRef(false);
  const [elapsed,setElapsed]=useState(Infinity);
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const graph=page<=8;
  const global=(page===5||page===7?0:2)+index;
  const model=graph&&(global===0||concept);
  const duration=model?4.8:page<=6?[4.8,evidence.heap256.at(-1)![0],evidence.oomEnd256.endS,Math.max(...evidence.sim1.map(run=>run.endS))][global]:[4.8,evidence.cpu.load.at(-1)![0],evidence.cpu.endS,Math.max(evidence.cpu.durationMs,evidence.healthy30.durationMs)/1000][global];
  const speed=model?1:page===8&&index===1?16:4;
  const current=concept?proposals[String(page)]:entries[index];
  const canConcept=(page===6||page===8)&&index===entries.length-1;
  function move(to:number,keepPlaying=false) {
    if(to===index)return;
    setConcept(false);setElapsed(Infinity);
    if(!keepPlaying) {
      restartingFromFirst.current=false;
      setPlaying(false);
    }
    setParams(old=>{const next=new URLSearchParams(old);next.set('step',String(to+1));return next;},{replace:true,preventScrollReset:true});
  }
  useEffect(()=>{
    setConcept(false);
    setElapsed(Infinity);
    if(graph)setPlaying(false);
  },[index,graph]);
  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>{
      setReduced(query.matches);
      if(query.matches) {
        restartingFromFirst.current=false;
        setPlaying(false);
        setElapsed(Infinity);
      }
    };
    query.addEventListener('change',change);
    return ()=>query.removeEventListener('change',change);
  },[]);
  useEffect(()=>{
    if(!playing||reduced) return;
    if(!graph) {
      if(index===entries.length-1) {
        // Wait for the URL to reflect a requested restart before scheduling the next step.
        if(!restartingFromFirst.current)setPlaying(false);
        return;
      }
      restartingFromFirst.current=false;
      const timer=setTimeout(()=>move(index+1,true),page>=11?8000:3500);
      return ()=>clearTimeout(timer);
    }
    const start=performance.now(),initial=elapsed>=duration?0:elapsed;
    const timer=setInterval(()=>{
      const time=Math.min(duration,initial+(performance.now()-start)*speed/1000);
      setElapsed(time);
      if(time>=duration)setPlaying(false);
    },40);
    return ()=>clearInterval(timer);
  // Playback starts from the elapsed value captured when the transport is activated.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[playing,reduced,index,concept]);
  function toggle() {
    if(playing){
      restartingFromFirst.current=false;
      setPlaying(false);
      return;
    }
    if(graph&&elapsed>=duration)setElapsed(0);
    if(!graph&&index===entries.length-1){
      restartingFromFirst.current=true;
      move(0,true);
    }
    setPlaying(true);
  }
  const kind=page<=6?'memory':page<=8?'cpu':'deadlock';
  const paragraphs=current.paragraphs.map(([name,content])=><Paragraph key={name} name={name} content={content}/>);
  const lists=current.lists.map(list=><div key={list.title}><h2>{list.title}</h2><ul className="b42s-record-list">{list.items.map(item=><li key={item}>{item}</li>)}</ul></div>);
  const table=current.table&&<StepTable table={current.table} noHeader={page===7&&index===1} termination={(page===6||page===8)&&index===0}/>;
  const observation=page===7&&index===1&&!concept;
  return <section className={'b42s-scene b42s-'+kind+(page>=11?' b42s-diagnosis':'')}>
    <div className="b42s-controls">
      <button disabled={graph&&reduced} onClick={()=>{restartingFromFirst.current=false;setPlaying(false);if(graph)setElapsed(0);else move(0);}}>처음부터</button>
      <button disabled={index===0} onClick={()=>move(index-1)}>이전 단계</button>
      <button disabled={reduced} onClick={toggle}>{playing?'일시정지':graph?'재생':'단계 자동 넘김'}</button>
      <button disabled={index===entries.length-1} onClick={()=>move(index+1)}>다음 단계</button>
      <span className="b42s-position">{index+1} / {entries.length}</span>
      {entries.map((entry,i)=><button key={entry.title} className={'b42s-dot'+(i<index?' b42s-past':'')} aria-label={'단계 '+(i+1)} aria-current={i===index?'step':undefined} onClick={()=>move(i)}></button>)}
      {graph&&<span>{speed}배속</span>}
      {reduced&&<span role="status">동작 줄이기 설정으로 재생이 꺼져 있다.</span>}
    </div>
    <div className="b42s-copy-stack">{[...entries,...(proposals[String(page)]?[proposals[String(page)]]:[])].map(entry=><div key={entry.title} className="b42s-copy" aria-hidden={entry!==current}>
      <div className="b42s-heading"><h2>{entry===proposals[String(page)]?'근본 해결 제안 · ':''}{entry.title}</h2><span className={'b42s-mark'+((entry.mark.startsWith('개념')||entry.mark.startsWith('이론'))?' b42s-concept-mark':entry.mark.includes('해석')||entry.mark.includes('추론')?' b42s-inference-mark':'')}>{entry.mark}</span></div>
      {entry.key&&<p className="b42s-key">{entry.key}</p>}<p>{entry.description}</p>
    </div>)}</div>
    {page===5&&<div className="b42s-prerequisites">{memoryPrerequisites.map(item=><details key={item.title} className="b42s-prerequisite">
      <summary>먼저 알기 · {item.title}</summary>
      <div className="b42s-prerequisite-body">{item.sentences.map(sentence=><p key={sentence}>{sentence}</p>)}{item.table&&<StepTable table={item.table} noTitle/>}</div>
    </details>)}</div>}
    {page===9&&index<2 ? <SharingScene step={index===0?1:2}/> : page===11&&index===3 ? <EvidenceCombination/> : <div className="b42s-stage">
      {page<=6?<MemoryFigure stepIndex={global} showConcept={concept} elapsed={reduced?Infinity:elapsed} title={current.title}/>:page<=8?<CpuFigure stepIndex={global} showConcept={concept} elapsed={reduced?Infinity:elapsed} title={current.title}/>:<DeadlockFigure number={page} index={index} title={current.title}/>}
      <div data-step-panel className={'b42s-records'+(concept?' b42s-concept-copy':'')+(observation?' b42s-observation-copy':'')+(page===8&&!concept?(index===0?' b42s-termination-copy':' b42s-run-comparison'):'')}>
        {concept&&<h2>근본 해결 제안 · {current.title}</h2>}
        {graph&&global===0&&!concept&&<Legend cpu={page===7}/>}
        {page===10&&index!==6&&<><h2 className="b42s-log-heading">앱 로그</h2><div className="b42s-log-list">{evidence.deadlock.steps.map((event,i)=><div key={event.t} className={'b42s-log-row'+(i===index-1?' b42s-current':i>=index?' b42s-future':'')}><span className="b42s-log-time">{event.t.toFixed(3)}초</span><div className="b42s-log-text" aria-hidden={i>=index}>{event.text}</div></div>)}</div></>}
        {page>=11&&<Measured className={'b42s-graph-measure'+(page===11&&index===2?' b42s-short-graph':page===12&&index===1?' b42s-comparison-graph':'')}>{(width,height)=><DiagnosticGraph index={page===12?index+3:index} width={width} height={height}/>}</Measured>}
        {observation?<>{paragraphs.slice(0,2)}{table}{paragraphs.slice(2)}</>:<>{table}{paragraphs}{lists}</>}
        {canConcept&&<button className="b42s-comparison-toggle" aria-expanded={concept} onClick={()=>{setPlaying(false);setElapsed(Infinity);setConcept(!concept);}}>{concept?'실측 비교로 돌아가기':'근본 해결 제안 보기'}</button>}
      </div>
    </div>}
    {page===10&&<div className="b42s-timeline"><div className="b42s-axis-labels"><div className="b42s-axis-head">앱 로그</div><div className="b42s-axis-row b42s-lanes"><span className="b42s-axis-scale">스레드 1</span><span className="b42s-axis-scale">스레드 2</span></div></div><Measured className="b42s-plot">{width=><Timeline index={index} width={width}/>}</Measured></div>}
    {(page===10||current.caution)&&<p className="b42s-caution" aria-hidden={!current.caution}>{current.caution&&<><b>주의</b> {current.caution}</>}</p>}
    {page===10&&<Sources page={page} index={index}/>}
    {current.details.length>0&&<details key={index} className="b42s-details b42s-evidence-details"><summary>상세 증적</summary><ul>{current.details.map(item=><li key={item}>{item}</li>)}</ul><Sources page={page} index={index}/></details>}
  </section>;
}
