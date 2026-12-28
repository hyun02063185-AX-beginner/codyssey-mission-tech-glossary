import { b42Evidence } from "../evidenceData";
import { Drawing, node, type DrawingNode } from "./svgNodes";
const {cpu,healthy30}=b42Evidence;
const cpu100=cpu.workerCpu.flatMap(([t,v])=>v===null?[]:[[t,v]]);
export function CpuFigure({stepIndex,showConcept,elapsed: time,title}: {stepIndex:number;showConcept:boolean;elapsed:number;title:string}) {
  const isModel=()=>stepIndex===0||showConcept;
  const modelSeconds = 4.8;
  const playbackSpeed = () => isModel()?1:stepIndex===3?16:4;
  function sceneDuration() {
    if(isModel()) return modelSeconds;
    if(stepIndex===1) return cpu.load.at(-1)![0];
    if(stepIndex===2) return cpu.endS;
    return Math.max(cpu.durationMs,healthy30.durationMs)/1000;
  }
  const elapsed=Math.min(time,sceneDuration());
  const figure=node("svg",{width:760,height:440,viewBox:"0 0 760 440",role:"img","aria-label":title,"data-step-figure":"","class":"figure"+(showConcept?" concept-figure":"")});
  function svg(tag: DrawingNode["tag"], attrs: Record<string,unknown>, content?: React.ReactNode, parent=figure) {
    return node(tag,attrs,content,parent);
  }
  function label(x: number,y: number,content: string,className="svg-small",anchor="start") {
    return svg("text",{x,y,class:className,"text-anchor":anchor},content);
  }
  function box(x: number,y: number,width: number,height: number,className="node") {
    return svg("rect",{x,y,width,height,rx:8,class:className});
  }
  function line(x1: number,y1: number,x2: number,y2: number,className: string) {
    return svg("line",{x1,y1,x2,y2,class:className});
  }
  function drawFrame(title: string) {
    box(1,1,758,438,"svg-frame");
    if(title) label(20,29,title,"svg-small");
    if(!isModel() && elapsed<sceneDuration()) label(738,29,Math.floor(elapsed)+"초 · "+playbackSpeed()+"배속","svg-time","end");
  }
  const arrivals = [["A",0],["B",2],["C",2],["A",5],["B",7],["C",10]] as const;
  const schedules = {
    spare:"A · B C · A · B · · C ·".split(" "),
    occupied:"X X A X X B X X X C X A".split(" "),
    adjusted:"A X B C · A X B · X C ·".split(" ")
  };
  const taskRows = [["X","바쁜 작업"],["A","작업 A"],["B","작업 B"],["C","작업 C"]];
  const cellLegend = [["task","실행한 칸"],["busy","바쁜 작업이 실행한 칸"],["waiting","기다린 칸"]];
  function cpuState(schedule: string[],slots: number) {
    const waiting: string[] = [];
    const columns = schedule.slice(0,slots).map((running,time)=>{
      for(const [task,arrival] of arrivals) {
        if(arrival===time) waiting.push(task);
      }
      const ready = waiting.indexOf(running);
      if(ready!==-1) waiting.splice(ready,1);
      return taskRows.map(([task])=>{
        if(task===running) return task==="X"?"busy":"task";
        return waiting.includes(task)?"waiting":"empty";
      });
    });
    const cells = columns.flat();
    const used = cells.filter(state=>state==="task" || state==="busy").length;
    return {
      columns,
      waitTime:cells.filter(state=>state==="waiting").length,
      usage:Math.round(100*used/slots)
    };
  }
  function drawCpuModel() {
    const slotCount = schedules.spare.length;
    const slots = Math.min(slotCount,1+Math.floor(elapsed/(modelSeconds/slotCount)));
    drawFrame(showConcept?"개념도 · 실제 앱에서 검증하지 않음":"");
    const defs = svg("defs",{});
    const pattern = svg("pattern",{id:"busyPattern",width:8,height:8,patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"},undefined,defs);
    svg("rect",{width:8,height:8,class:"hatch-bg"},undefined,pattern);
    svg("line",{x1:0,y1:0,x2:0,y2:8,class:"hatch-line"},undefined,pattern);
    label(738,29,"A · B · C 작업이 오는 때는 양쪽이 같다","svg-small","end");
    label(380,57,"논리 CPU 하나 · "+slots+"칸 / "+slotCount+"칸","svg-label","middle");
    const panels = [
      {x:18,title:showConcept?"근본 해결 · 나누고 쉬어 간다":"여유 있음 · 차례가 금방 온다",schedule:showConcept?schedules.adjusted:schedules.spare,response:"다른 작업의 응답이 빠르다"},
      {x:386,title:showConcept?"조절하지 않음 · 계속 차지한다":"과점유 · 차례가 늦게 온다",schedule:schedules.occupied,response:"다른 작업의 응답이 늦어진다"}
    ];
    for(const {x,title,schedule,response} of panels) {
      box(x,76,356,331);
      label(x+178,107,title,"svg-label","middle");
      const {columns,waitTime,usage} = cpuState(schedule,slots);
      taskRows.forEach(([task,name],row)=>{
        const y = 123+row*38;
        const inactive = task==="X" && !schedule.includes("X");
        label(x+10,y+22,name,inactive?"svg-axis svg-row-inactive":"svg-axis");
        for(let time=0;time<slotCount;time++) {
          const state = columns[time]?.[row] ?? "empty";
          svg("rect",{x:x+82+time*22,y,width:20,height:34,rx:2,class:"cell "+state});
        }
      });
      label(x+344,292,"시간 →","svg-axis","end");
      label(x+178,324,"CPU 사용률 "+usage+"%","svg-label","middle");
      label(x+178,358,"전체 작업의 대기 칸 합계 "+waitTime+"개","svg-label svg-real","middle");
      label(x+178,388,response,"svg-small","middle");
    }
    if(showConcept) {
      const positions = [120,274,510];
      cellLegend.forEach(([state,title],index)=>{
        const x = positions[index];
        svg("rect",{x,y:416,width:24,height:16,rx:2,class:"cell "+state});
        label(x+31,429,title,"svg-axis");
      });
    }
  }
  // Every plotted point is one original sample, with the original timestamp and value.
  const plotLeft = 240, plotRight = 708;
  const observationScale = {maxTime:25,maxValue:100,timeStep:5,values:[0,25,50,75,100]};
  const comparisonScale = {maxTime:150,maxValue:60,timeStep:30,values:[0,30,60]};
  const loadLayout = {top:70,bottom:206};
  const timeX = (t: number,scale: {maxTime:number;maxValue:number;timeStep:number;values:number[]}) => plotLeft+(plotRight-plotLeft)*t/scale.maxTime;
  const valueY = (v: number,{top,bottom}: {top:number;bottom:number},scale: {maxTime:number;maxValue:number;timeStep:number;values:number[]}) => bottom-(bottom-top)*v/scale.maxValue;
  function drawAxes(layout: {top:number;bottom:number},scale: {maxTime:number;maxValue:number;timeStep:number;values:number[]}) {
    const {top,bottom} = layout;
    for(const value of scale.values) {
      const y = valueY(value,layout,scale);
      line(plotLeft,y,plotRight,y,value===0?"axis-line":"grid-line");
      label(plotLeft-9,y+5,String(value),"svg-axis","end");
    }
    line(plotLeft,top,plotLeft,bottom,"axis-line");
    for(let t=0;t<=scale.maxTime;t+=scale.timeStep) {
      const x = timeX(t,scale);
      line(x,bottom,x,bottom+5,"axis-line");
      label(x,bottom+22,t===scale.maxTime?t+"초":String(t),"svg-axis","middle");
    }
  }
  function drawSamples(series: string,samples: readonly (readonly number[])[],layout: {top:number;bottom:number},scale: {maxTime:number;maxValue:number;timeStep:number;values:number[]}) {
    for(const [t,v] of samples) {
      if(t>elapsed) break;
      svg("circle",{cx:timeX(t,scale),cy:valueY(v,layout,scale),r:3.5,
        class:"sample "+(series==="cpu100"?"cpu":"load"),"data-series":series,"data-t":t,"data-v":v});
    }
  }
  function observerBox(y: number,title: string,measurement: string,role: string) {
    box(20,y,183,58,"node "+role);
    label(111.5,y+24,title,"svg-label","middle");
    label(111.5,y+45,measurement,"svg-axis","middle");
  }
  function drawObservation() {
    drawFrame("Agent의 작업 프로세스(Worker) · CPU_MAX_OCCUPY=100");
    label(20,57,"앱이 남긴 기록","svg-small");
    observerBox(92,"Agent","자체 내부 부하를 기록","app");
    svg("path",{d:"M 203 121 H 238 m -6 -5 l 6 5 -6 5",class:"event-arrow"});
    label(20,251,"Linux에서 잰 값","svg-small");
    observerBox(264,"Linux","CPU 사용 시간을 기록","linux");
    observerBox(344,"Watch","읽어서 사용률 계산","watch");
    svg("path",{d:"M 111.5 322 V 342 m -5 -6 l 5 6 5 -6",class:"event-arrow"});
    svg("path",{d:"M 203 383 H 238 m -6 -5 l 6 5 -6 5",class:"event-arrow"});
    const workerLayout = {top:264,bottom:400};
    label(plotLeft,57,"Agent 내부 부하 (%)","svg-axis");
    label(plotLeft,251,"실제 CPU 사용률 (%)","svg-axis");
    drawAxes(loadLayout,observationScale);
    drawAxes(workerLayout,observationScale);
    drawSamples("load100",cpu.load,loadLayout,observationScale);
    drawSamples("cpu100",cpu100,workerLayout,observationScale);
    if(elapsed>=cpu.load.at(-1)![0]) label(plotLeft+15,loadLayout.top+26,"실측: 5 → 50.61% 증가","svg-label");
    label(plotLeft+15,workerLayout.top+26,"예상: 함께 상승","svg-small");
    if(elapsed>=cpu100.at(-1)![0]) label(plotLeft+15,workerLayout.top+54,"실측: 최대 4.01%","svg-label");
  }
  function drawTermination() {
    drawFrame("Agent의 작업 프로세스(Worker) · CPU_MAX_OCCUPY=100");
    const ended = elapsed>=cpu.endS;
    const violated = elapsed>=cpu.violation.t;
    const {top,bottom} = loadLayout;
    label(plotLeft,57,"Agent 내부 부하 (%)","svg-axis");
    drawAxes(loadLayout,observationScale);
    line(plotLeft,top,plotRight,top,"limit-line");
    label(198,top+5,"설정값 100%","svg-small limit-label","end");
    label(198,top+25,"우리가 전달","svg-axis limit-label","end");
    if(ended) {
      const endX = timeX(cpu.endS,observationScale);
      label(708,57,"실행 종료 약 24초","svg-small svg-real","end");
      line(endX,top,endX,bottom,"end-line");
      svg("path",{d:"M "+endX+" 234 V 245 m -5 -6 l 5 6 5 -6",class:"end-connection"});
    }
    if(violated) {
      const protectionY = valueY(50,loadLayout,observationScale);
      line(plotLeft,protectionY,plotRight,protectionY,"protection-line");
      label(198,protectionY+5,"보호 기준 약 50%","svg-small svg-real","end");
      label(198,protectionY+25,"앱 내부 · 추론","svg-axis svg-real","end");
    }
    drawSamples("load100",cpu.load,loadLayout,observationScale);
    const actors = [
      {x:20,w:220,t:cpu.load.at(-1)![0],outcome:"내부 부하 50.61%"},
      {x:264,w:232,t:cpu.violation.t,outcome:"임계치 위반 로그",record:"CPU Threshold Violated!",real:true},
      {x:520,w:220,t:cpu.endS,outcome:"SIGTERM 종료 확인",record:"보낸 주체 미확인"}
    ];
    for(const actor of actors) {
      const center = actor.x+actor.w/2;
      const visible = elapsed>=actor.t;
      const highlight = visible&&actor.real;
      box(actor.x,248,actor.w,104,highlight?"node real":"node");
      if(!visible) {
        label(center,306,"확인 전","svg-label","middle");
        continue;
      }
      const resultClass = highlight?"svg-label svg-real":"svg-label";
      label(center,276,actor.t.toFixed(3)+"초",resultClass,"middle");
      label(center,307,actor.outcome,resultClass,"middle");
      if(actor.record) label(center,332,actor.record,"svg-axis","middle");
    }
    for(let i=0;i<actors.length-1;i++) {
      const start = actors[i].x+actors[i].w+3, end = actors[i+1].x-3;
      svg("path",{d:"M "+start+" 300 H "+end+" m -6 -5 l 6 5 -6 5",class:"event-arrow"});
    }
    box(20,368,264,40,"node watch");
    label(152,393,"Watch(관찰 도구) · 보기만 한다","svg-small","middle");
    box(298,368,442,40,"node wrapper");
    label(519,393,ended?"Wrapper(실행 도구) · 종료 신호를 보내지 않았다":"Wrapper(실행 도구) · 확인 전","svg-small","middle");
  }
  function drawComparison() {
    drawFrame("CPU_MAX_OCCUPY만 바꾼 두 실행 · Agent 내부 부하");
    const runs = [
      {run:cpu,series:"load100",limit:100,time:"약 24초",outcome:"보호 종료로 추론",interpretation:"부하 증가 → 임계치 위반 → 종료"},
      {run:healthy30,series:"load30",limit:30,time:"150초",outcome:"시간 제한까지 생존",interpretation:"Agent가 조절 · 30% 도달 → 감소 → 반복"}
    ];
    runs.forEach(({run,series,limit,time,outcome,interpretation},index)=>{
      const top = 74+index*194, bottom = top+126;
      const layout = {top,bottom};
      const endS = run.durationMs/1000;
      const ended = elapsed>=endS;
      label(20,top+24,(index===0?"Before":"After")+" · "+limit+"%","svg-label");
      drawAxes(layout,comparisonScale);
      if(index===1) {
        const limitY = valueY(limit,layout,comparisonScale);
        line(plotLeft,limitY,plotRight,limitY,"limit-line");
      }
      if(ended) {
        const endX = timeX(endS,comparisonScale);
        line(endX,top,endX,bottom,index===0?"end-line":"end-line neutral");
        label(20,top+61,time,"svg-result"+(index===1?" svg-neutral":""));
        label(20,top+91,outcome,"svg-small");
        if(index===0) label(endX+15,top+26,interpretation,"svg-label");
        else {
          label(plotLeft,top-13,interpretation,"svg-small svg-app");
          box(endX-174,top+8,168,32,"node wrapper");
          label(endX-90,top+29,"Wrapper가 실험 종료","svg-axis svg-wrapper","middle");
        }
      }
      drawSamples(series,run.load,layout,comparisonScale);
    });
    label(20,420,"Agent 내부 부하 (%)","svg-axis");
  }
  if(isModel()) drawCpuModel();
  else if(stepIndex===1) drawObservation();
  else if(stepIndex===2) drawTermination();
  else drawComparison();
  return <Drawing root={figure}/>;
}
