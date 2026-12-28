import { b42Evidence } from "../evidenceData";
import { Drawing, node, type DrawingNode } from "./svgNodes";
import { relationStates, solutionState, type RelationState } from "./deadlockState";
const {deadlock,healthy30:healthy}=b42Evidence;
function svg(parent:DrawingNode,tag:DrawingNode["tag"],attrs:Record<string,unknown>={},content?:React.ReactNode) { return node(tag,attrs,content,parent); }
function svgText(parent:DrawingNode,x:number,y:number,content:React.ReactNode,className:string,anchor="middle") { return svg(parent,"text",{x,y,class:className,"text-anchor":anchor},content); }
export function DeadlockFigure({number,index,concept,title}: {number:number;index:number;concept:boolean;title:string}) {
  const step=concept?solutionState:relationStates[number][index];
  const root=node("svg",{width:760,height:440,viewBox:"0 0 760 440",role:"img","aria-label":title,"data-step-figure":"","class":"figure"+(step.terminated?" terminated":"")+(concept?" concept-relation":"")});
  const curves: Record<string,{from:number[];c1:number[];c2:number[];to:number[];label:[number,number]}> = {
    "1A": {from:[261,86], c1:[190,86], c2:[118,104], to:[118,140], label:[142,76]},
    "1B": {from:[261,354], c1:[190,354], c2:[118,336], to:[118,300], label:[142,375]},
    "2B": {from:[499,354], c1:[570,354], c2:[642,336], to:[642,300], label:[618,375]},
    "2A": {from:[499,86], c1:[570,86], c2:[642,104], to:[642,140], label:[618,76]}
  };
  const kindLabels: Record<string,string> = {hold:"확보",wait:"대기",share:"함께 사용",read:"읽기",write:"저장"};
  function drawLock(parent: DrawingNode,x: number,y: number) {
    svg(parent,"path",{d:`M ${x+4} ${y+10} v-5 a6 6 0 0 1 12 0 v5`,fill:"none",stroke:"currentColor","stroke-width":2});
    svg(parent,"rect",{x,y:y+10,width:20,height:15,rx:3,fill:"none",stroke:"currentColor","stroke-width":2});
    svg(parent,"circle",{cx:x+10,cy:y+17,r:2,fill:"currentColor"});
  }
  function drawRelation(number: number, step: RelationState) {
    svg(root,"title",{},({9:"스레드와 공유 자원",10:"교착상태의 발생",11:"교착상태 진단과 회피"}[number] ?? "") + " · " + (concept?"근본 해결 제안 · "+title:title));
    const defs = svg(root,"defs");
    for (const [id,color] of [["hold","var(--presentation-app)"],["wait","var(--presentation-accent)"],["neutral","var(--presentation-muted)"]]) {
      const marker = svg(defs,"marker",{id:"arrow-"+id,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:10,markerHeight:10,markerUnits:"userSpaceOnUse",orient:"auto-start-reverse"});
      svg(marker,"path",{d:"M0 0 L10 5 L0 10 Z",fill:color});
    }
    svg(root,"rect",{x:4,y:4,width:752,height:432,rx:12,class:"svg-frame"+(number===11 && step.focus==="process"?" diagnostic-focus":"")});
    const process = number === 9 ? "프로세스 하나" : number === 11 ? step.process : "Worker 프로세스";
    svgText(root,18,28,process,"svg-small","start");
    for (const e of step.edges) {
      const curve = curves[e.thread + e.resource];
      const toResource = e.kind === "wait" || e.kind === "write";
      const [start,c1,c2,end] = toResource ? [curve.to,curve.c2,curve.c1,curve.from] : [curve.from,curve.c1,curve.c2,curve.to];
      const color = ["hold","wait"].includes(e.kind) ? e.kind : "neutral";
      const group = svg(root,"g",{class:"edge-"+color});
      const d = `M${start.join(" ")} C${c1.join(" ")} ${c2.join(" ")} ${end.join(" ")}`;
      const pathAttrs: Record<string,unknown> = {d,class:"edge"+(step.strong ? " strong" : "")};
      if (e.kind === "wait") pathAttrs["stroke-dasharray"] = "7 6";
      if (e.kind !== "share") pathAttrs["marker-end"] = "url(#arrow-"+color+")";
      svg(group,"path",pathAttrs);
      svgText(group,...curve.label,kindLabels[e.kind],"edge-label");
    }
    for (const [resource,y] of ([["A",86],["B",354]] as const)) {
      const owned = step.edges.find(e => e.resource === resource && e.kind === "hold");
      const hasLock = step.locks.includes(resource);
      const x = 265;
      svg(root,"rect",{x,y:y-44,width:230,height:88,rx:9,class:"node"+(owned?" hold":"")+(step.conditions?" focus":"")});
      const rows: {text:string;className:string;lock?:boolean}[] = [{text:"자원 "+resource,className:"svg-label"}];
      if (number !== 9) rows.push({text:resource === "A" ? "Shared_Memory_A" : "Socket_Pool_B",className:"svg-small"});
      if (number === 9 && resource === "A" && step.value !== undefined) rows.push({text:"값 "+step.value,className:"svg-label"});
      if (hasLock) {
        rows.push({
          text:owned ? `스레드 ${owned.thread}${owned.thread===1?"이":"가"} 확보` : "확보한 스레드 없음",
          className:owned?"svg-small svg-hold":"svg-small",
          lock:true
        });
      } else if (step.resourceStatus) {
        rows.push({text:step.resourceStatus,className:"svg-small"});
      } else if (number === 9 && resource === "B") {
        rows.push({text:"아직 사용하지 않음",className:"svg-small"});
      }
      rows.forEach((row,index)=>{
        const lineY = y+(index-(rows.length-1)/2)*25;
        if(row.lock) {
          const lock = svg(root,"g",{class:"edge-"+(owned?"hold":"neutral")});
          drawLock(lock,x+12,lineY-12);
        }
        svgText(root,row.lock?390:380,lineY,row.text,row.className).props.dominantBaseline="central";
      });
    }
    for (const [thread,x] of ([[1,118],[2,642]] as const)) {
      const held = step.edges.filter(e=>e.thread===thread && e.kind==="hold").map(e=>e.resource);
      const waiting = step.edges.filter(e=>e.thread===thread && e.kind==="wait").map(e=>e.resource);
      const parts = [...held.map(r=>r+" 확보"),...waiting.map(r=>r+" 대기")];
      const status = step.statuses?.[thread-1] ?? (parts.join(" · ") || "실행 중");
      const role = waiting.length ? "wait" : held.length ? "hold" : "";
      svg(root,"rect",{x:x-98,y:145,width:196,height:150,rx:9,class:"node "+role+(step.conditions?" focus":"")+(number===11 && step.focus==="threads"?" diagnostic-focus":"")});
      svgText(root,x,176,step.threadName ?? "스레드 "+thread,"svg-label");
      svgText(root,x,204,status,"svg-small "+(role?"svg-"+role:""));
      svg(root,"rect",{x:x-82,y:215,width:164,height:64,rx:6,class:"stack"});
      const stackValue = step.stacks[thread-1];
      if(stackValue) {
        svgText(root,x,238,"스택","svg-small");
        svgText(root,x,263,stackValue,"svg-small");
      } else {
        svgText(root,x,247,"스택","svg-small").props.dominantBaseline="central";
      }
    }
    if (step.result) svgText(root,380,229,step.result,"svg-result");
    if (step.conditions) {
      for (const [x,y,label] of ([[286,59,"①"],[286,327,"①"],[93,137,"②"],[667,137,"②"],[217,120,"③"],[543,337,"③"],[380,192,"④"]] as const)) {
        svgText(root,x,y,label,"svg-label svg-real");
      }
    }
  }

  function workerWaitCounts(run: {threads: readonly {tid:number;samples:number;wchan:string}[]},mainTid: number) {
    const tids = [...new Set(run.threads.map(sample=>sample.tid))].filter(tid=>tid!==mainTid);
    return tids.map(tid=>{
      const samples = run.threads.filter(sample=>sample.tid===tid);
      return {
        total:samples.reduce((sum,sample)=>sum+sample.samples,0),
        waiting:samples.filter(sample=>sample.wchan==="futex_wait").reduce((sum,sample)=>sum+sample.samples,0)
      };
    });
  }
  function drawComparisonRelation() {
    svg(root,"title",{},"true 실행과 false 실행의 작업 스레드와 자원 관계 비교");
    const defs = svg(root,"defs");
    for(const [kind,color] of [["hold","var(--presentation-app)"],["wait","var(--presentation-accent)"]]) {
      const marker = svg(defs,"marker",{id:"arrow-"+kind,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:10,markerHeight:10,markerUnits:"userSpaceOnUse",orient:"auto-start-reverse"});
      svg(marker,"path",{d:"M0 0 L10 5 L0 10 Z",fill:color});
    }
    const runs = [
      {name:"true 실행",counts:workerWaitCounts(deadlock,48536),observedCycle:true},
      {name:"false 실행",counts:workerWaitCounts(healthy,45832),observedCycle:false}
    ];
    runs.forEach((run,index)=>{
      const half = svg(root,"g",{transform:`translate(${index*380} 0)`});
      const centeredText = (x: number,y: number,content: string,className: string) => svg(half,"text",{x,y,class:className,"text-anchor":"middle","dominant-baseline":"central"},content);
      svg(half,"rect",{x:4,y:4,width:372,height:432,rx:12,class:"svg-frame"});
      svgText(half,18,28,run.name,"svg-small","start");
      svgText(half,190,64,`작업 스레드 ${run.counts.length}개`,"svg-label");
      if(run.observedCycle) {
        const paths = [
          ["hold","M100 129 C65 129 45 154 85 186",47,126],
          ["hold","M280 386 C315 386 335 329 295 291",333,402],
          ["wait","M85 291 C45 329 65 386 100 386",47,402],
          ["wait","M295 186 C335 154 315 129 280 129",333,126]
        ] as const;
        for(const [kind,d,x,y] of paths) {
          const group = svg(half,"g",{class:"edge-"+kind});
          const attrs: Record<string,unknown> = {d,class:"edge","marker-end":`url(#arrow-${kind})`};
          if(kind==="wait") attrs["stroke-dasharray"]="7 6";
          svg(group,"path",attrs);
          svgText(group,x,y,kindLabels[kind],"edge-label");
        }
      }
      for(const [resource,y,name,owner] of ([["A",90,"Shared_Memory_A","스레드 1이 확보"],["B",347,"Socket_Pool_B","스레드 2가 확보"]] as const)) {
        svg(half,"rect",{x:100,y,width:180,height:78,rx:9,class:"node"+(run.observedCycle?" hold":"")});
        if(run.observedCycle) {
          centeredText(190,y+17,"자원 "+resource,"svg-label");
          centeredText(190,y+40,name,"svg-small").props.style={fontSize:"15px"};
          centeredText(190,y+62,owner,"svg-small svg-hold").props.style={fontSize:"15px"};
        } else {
          centeredText(190,y+26,"자원 "+resource,"svg-label");
          centeredText(190,y+52,"락 로그 없음","svg-small");
        }
      }
      run.counts.forEach((count,i)=>{
        const x = i===0?85:295;
        svg(half,"rect",{x:x-73,y:190,width:146,height:97,rx:9,class:"node"+(run.observedCycle?" wait":"")});
        centeredText(x,215,run.observedCycle?"스레드 "+(i+1):"작업 스레드","svg-label");
        centeredText(x,239,run.observedCycle?"동기화 대기":"futex_wait","svg-small"+(run.observedCycle?" svg-wait":""));
        centeredText(x,263,count.waiting?`${count.total}번 중 ${count.waiting}번`:"관측 없음","svg-small");
      });
      if(run.observedCycle) centeredText(190,317,"순환 대기","svg-label svg-real");
    });
  }

  if(step.comparison) drawComparisonRelation(); else drawRelation(number,step);
  return <Drawing root={root}/>;
}
export function DiagnosticGraph({index,width,height}: {index:number;width:number;height:number}) {
  if(width<=8 || height<=0) return null;
  const graph=node("svg",{width,height,viewBox:`0 0 ${width} ${height}`,role:"img","aria-label":"실측 그래프","class":"diagnostic-graph"+(index===2?" threads":"")});
    const left = 4, right = width-4;
    const x = (time:number) => left+(right-left)*time/90;
    const lastLog = Math.max(...deadlock.logTimes);
    const narrow = width < 365;
    function label(y:number,content:string) { svgText(graph,0,y,content,"graph-label","start"); }
    function interpretation(cx:number,y:number,content:string,anchor="middle") {
      return svgText(graph,cx,y,content,"graph-result",anchor);
    }
    function baseline(y:number) { svg(graph,"line",{x1:left,x2:right,y1:y,y2:y,class:"axis-line"}); }
    function dot(cx:number,cy:number,content:string,className="axis-dot",radius=2.2) {
      const point = svg(graph,"circle",{cx,cy,r:radius,class:className});
      svg(point,"title",{},content);
    }
    function gap(top:number,bottom:number) {
      svg(graph,"rect",{x:x(lastLog),y:top,width:Math.max(0,right-x(lastLog)),height:Math.max(0,bottom-top),class:"graph-gap"});
    }
    function axis(y:number) {
      baseline(y-16);
      for(const tick of [0,30,60,90]) {
        svg(graph,"line",{x1:x(tick),x2:x(tick),y1:y-16,y2:y-12,class:"axis-line"});
        svgText(graph,x(tick),y,tick+"초","axis-text",tick===0?"start":tick===90?"end":"middle");
      }
    }
    function logs(y:number) {
      baseline(y);
      for(const time of deadlock.logTimes) dot(x(time),y,time.toFixed(3)+"초","axis-log",3);
    }
    if(index===0) {
      const row2 = Math.round((height-22)/2);
      const gapTop = 27, gapBottom = Math.max(gapTop,row2-7);
      const sampleY = height-50;
      label(17,"앱 로그 · 앱이 남긴 기록");
      gap(gapTop,gapBottom);
      interpretation((x(lastLog)+right)/2,(gapTop+gapBottom)/2,"새 로그 없음").props.dominantBaseline="central";
      logs(gapBottom-5);
      svgText(graph,x(lastLog)+5,gapBottom-7,"약 9초","graph-label","start");
      label(row2+17,"프로세스 · Linux에서 1초마다 확인");
      interpretation(width/2,(row2+24+sampleY-7)/2,"프로세스 살아 있음").props.dominantBaseline="central";
      baseline(sampleY);
      for(const [time] of deadlock.rss) dot(x(time),sampleY,time+"초 · Worker 관측");
      svgText(graph,x(deadlock.lastSeen),height-29,"약 89초","graph-label","end");
      axis(height-2);
    } else if(index===4) {
      interpretation(0,21,"같은 90초 동안의 앱 로그","start");
      const gapTop = 38, secondY = height-26;
      const gapBottom = (gapTop+secondY)/2;
      const centerX = (x(lastLog)+right)/2;
      const trueY = (gapTop+gapBottom)/2, falseY = (gapBottom+secondY)/2;
      gap(gapTop,gapBottom);
      svgText(graph,0,trueY,"true","graph-label","start").props.dominantBaseline="central";
      interpretation(centerX,trueY,"약 9초 뒤 새 로그 없음").props.dominantBaseline="central";
      logs(gapBottom-4);
      svgText(graph,0,falseY,"false","graph-label","start").props.dominantBaseline="central";
      interpretation(centerX,falseY,"로그가 계속 기록됨").props.dominantBaseline="central";
      baseline(secondY);
      for(const [time,load] of healthy.load) if(time<=90) dot(x(time),secondY,time+"초 · Current Load "+load+"%","axis-log",3);
      axis(height-2);
    } else if(index===1) {
      const cpuTop = 32, rssTop = Math.round((height-22+cpuTop)/2);
      const cpuY = rssTop-10, rssY = height-31;
      gap(1,Math.max(1,height-23));
      interpretation((x(lastLog)+right)/2,16,"새 로그 없음").props.dominantBaseline="central";
      label(cpuTop+17,"CPU 사용률");
      interpretation(width/2,(cpuTop+24+cpuY-7)/2,"CPU 0% 유지").props.dominantBaseline="central";
      baseline(cpuY);
      for(const [time,cpu] of deadlock.workerCpu) if(cpu!==null) dot(x(time),cpuY-cpu/100*12,time+"초 · "+cpu+"%");
      label(rssTop+17,"메모리 사용량(RSS) · 약 18 MiB");
      interpretation(width/2,(rssTop+24+rssY-10)/2,"메모리 거의 변화 없음").props.dominantBaseline="central";
      baseline(rssY);
      for(const [time,rss] of deadlock.rss) dot(x(time),rssY-rss/40000*10,time+"초 · "+rss+" KiB");
      axis(height-2);
    } else if(index===2) {
      const rowHeight = height/2;
      const columns = 28;
      [48601,48602].forEach((tid,i)=>{
        const entries = deadlock.threads.filter(sample=>sample.tid===tid);
        const total = entries.reduce((sum,sample)=>sum+sample.samples,0);
        const count = entries.find(sample=>sample.wchan==="futex_wait")!.samples;
        const top = i*rowHeight;
        label(top+22,i===0?"작업 스레드 하나":"다른 작업 스레드");
        interpretation(right,top+(narrow?46:22),`${total}번 중 ${count}번 futex_wait`,"end");
        const cellTop = narrow?53:30;
        const rows = Math.ceil(total/columns);
        const pitch = Math.max(3,Math.min(14,width/columns,(rowHeight-cellTop-3)/rows));
        const size = Math.max(1,pitch-3);
        for(let cell=0;cell<total;cell++) {
          svg(graph,"rect",{x:.5+(cell%columns)*pitch,y:top+cellTop+Math.floor(cell/columns)*pitch,width:size,height:size,class:"graph-cell"+(cell<count?" filled":"")});
        }
      });
    } else {
      const compactFlow = width<330;
      const flowHeight = compactFlow?76:58;
      const wrapperWidth = Math.min(178,Math.round(width*.43));
      const appWidth = Math.min(144,Math.round(width*.32));
      const appX = width-appWidth-1;
      const wrapperCenter = wrapperWidth/2+1;
      const appCenter = appX+appWidth/2;
      const flowCenter = (wrapperWidth+1+appX)/2;
      svg(graph,"rect",{x:1,y:1,width:wrapperWidth,height:flowHeight,rx:6,class:"graph-flow-box"});
      svg(graph,"rect",{x:appX,y:1,width:appWidth,height:flowHeight,rx:6,class:"graph-flow-box"});
      svgText(graph,wrapperCenter,24,"Wrapper","graph-label");
      if(compactFlow) {
        svgText(graph,wrapperCenter,44,"우리가 만든","graph-flow-detail");
        svgText(graph,wrapperCenter,62,"도구","graph-flow-detail");
        svgText(graph,appCenter,24,"앱","graph-label");
        svgText(graph,appCenter,44,"교육기관","graph-flow-detail");
        svgText(graph,appCenter,62,"제공","graph-flow-detail");
      } else {
        svgText(graph,wrapperCenter,45,"우리가 만든 도구","graph-flow-detail");
        svgText(graph,appCenter,24,"앱","graph-label");
        svgText(graph,appCenter,45,"교육기관 제공","graph-flow-detail");
      }
      const arrowY = flowHeight/2+10;
      svgText(graph,flowCenter,arrowY-9,"종료 신호","graph-label");
      svg(graph,"path",{d:`M${wrapperWidth+5} ${arrowY} H${appX-5} m-6 -5 l6 5 -6 5`,class:"graph-flow-line"});
      const zoom = (time:number) => left+(right-left)*(time-87)/4;
      let zoomTop = flowHeight+24;
      const sampleY = height-24;
      if(narrow) {
        label(zoomTop,"종료 직전 확대 ·");
        zoomTop+=20;
        label(zoomTop,"Worker를 약 1초마다 확인");
      } else label(zoomTop,"종료 직전 확대 · Worker를 약 1초마다 확인");
      const observed = zoom(deadlock.lastSeen), ended = zoom(deadlock.endS);
      const endedY = zoomTop+27;
      const observedY = endedY+28;
      svg(graph,"line",{x1:observed,x2:observed,y1:observedY+4,y2:sampleY,class:"axis-guide"});
      svg(graph,"line",{x1:ended,x2:ended,y1:endedY+4,y2:sampleY+6,class:"axis-termination"});
      const observedLabel = interpretation(0,observedY,"Worker 마지막 확인 "+deadlock.lastSeen.toFixed(3)+"초","start");
      const endedLabel = interpretation(narrow?right:ended,endedY,"전체 실행 종료 "+deadlock.endS.toFixed(3)+"초","end");
      if(narrow) {
        observedLabel.props.style={fontSize:"17px"};
        endedLabel.props.style={fontSize:"17px"};
      }
      baseline(sampleY);
      for(const [time,rss] of deadlock.rss) if(time>=87 && time<=91) dot(zoom(time),sampleY,time.toFixed(3)+"초 · "+rss+" KiB","axis-dot",4);
      svgText(graph,left,height-3,"87초","axis-text","start");
      svgText(graph,right,height-3,"91초","axis-text","end");
    }
  return <Drawing root={graph}/>;
}
export function Timeline({index,width}: {index:number;width:number}) {
  const ROW=58, AXIS_HEAD=36, height=AXIS_HEAD+ROW;
  const rowY=(index:number)=>AXIS_HEAD+index*ROW;
  const root=node("svg",{width,height,viewBox:`0 0 ${width} ${height}`,role:"img","aria-label":"시간축","class":"timeline-svg"});
    const max = 10;
    const left = 12, right = Math.max(left+1,width-24);
    const x = (time:number) => left + (right-left)*time/max;
    svg(root,"line",{x1:left,y1:rowY(0)+ROW-1,x2:right,y2:rowY(0)+ROW-1,class:"axis-line"});
    const step = width>450?2:5;
    for(let tick=0;tick<=max;tick+=step) {
      svg(root,"line",{x1:x(tick),y1:AXIS_HEAD-3,x2:x(tick),y2:height-1,class:"axis-line"});
      svgText(root,x(tick),30,tick+"초","axis-text",tick===0?"start":tick===max?"end":"middle");
    }
    function point(time:number,y:number,className:string,label:string,radius=3.5) {
      if(time>max) return;
      const dot = svg(root,"circle",{cx:x(time),cy:y,r:radius,class:className});
      svg(dot,"title",{},label);
    }
    const current = index-1;
    const lane = [0,1,0,1];
    const laneY = [rowY(0)+16,rowY(0)+42];
    laneY.forEach(y=>svg(root,"line",{x1:left,x2:right,y1:y,y2:y,class:"axis-line"}));
    deadlock.steps.forEach((event,i)=>{
      if(i>current) return;
      point(event.t,laneY[lane[i]],i===current?"axis-selected":"axis-log",event.t.toFixed(3)+"초 · "+event.text,i===current?5.5:4.5);
    });
    if(current>=0 && current<deadlock.steps.length) {
      const event = deadlock.steps[current];
      svg(root,"line",{x1:x(event.t),x2:x(event.t),y1:16,y2:height,class:"axis-guide"});
      svgText(root,x(event.t),13,event.t.toFixed(3)+"초","axis-current","end");
    }
  return <Drawing root={root}/>;
}
