import { b42Evidence } from "../evidenceData";
import { Drawing, node, type DrawingNode } from "./svgNodes";
const {sim1,heap256,oomEnd256}=b42Evidence;
const rss256=sim1[2].samples;
export function MemoryFigure({stepIndex,showConcept,elapsed: time,title}: {stepIndex:number;showConcept:boolean;elapsed:number;title:string}) {
  const isModel=()=>stepIndex===0||showConcept;
  const modelSeconds = 4.8;
  function sceneDuration() {
    if(isModel()) return modelSeconds;
    if(stepIndex===1) return heap256.at(-1)![0];
    if(stepIndex===2) return oomEnd256.endS;
    return Math.max(...sim1.map(run=>run.endS));
  }
  const playbackSpeed = () => isModel()?1:4;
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
    if(!isModel() && elapsed<sceneDuration()) label(738,29,Math.floor(elapsed)+"초","svg-time","end");
  }
  function drawMemory() {
    const work = Math.min(8,1+Math.floor(elapsed/(modelSeconds/8)));
    drawFrame(showConcept?"개념도 · 실제 앱에서 검증하지 않음":"");
    const defs = svg("defs",{});
    const pattern = svg("pattern",{id:"retainedPattern",width:8,height:8,patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"},undefined,defs);
    svg("rect",{width:8,height:8,class:"hatch-bg"},undefined,pattern);
    svg("line",{x1:0,y1:0,x2:0,y2:8,class:"hatch-line"},undefined,pattern);
    label(380,57,"작업 "+work+"번 뒤","svg-label","middle");
    const panels = [
      {x:18,title:showConcept?"근본 해결 · 다 쓰면 돌려준다":"정상 · 다 쓰면 돌려준다",flow:"할당 → 사용 → 해제 → 다시 사용",leak:false},
      {x:386,title:showConcept?"한도만 높임 · 계속 쌓인다":"누수 · 돌려주지 않는다",flow:"할당 → 사용 → 계속 쌓임",leak:true}
    ];
    for(const {x,title,flow,leak} of panels) {
      box(x,76,356,344);
      label(x+178,107,title,"svg-label","middle");
      for(let i=0;i<24;i++) {
        let state = "empty";
        if(i<8) state = "other";
        else if(leak && i<8+(work-1)*2) state = "retained";
        else if(i<8+(leak?work*2:2)) state = "used";
        svg("rect",{x:x+21+(i%8)*40,y:130+Math.floor(i/8)*48,width:34,height:40,rx:3,class:"cell "+state});
      }
      const free = leak?16-work*2:14;
      label(x+178,290,flow,"svg-small","middle");
      label(x+178,338,"빈 공간 "+free+"칸","svg-result","middle");
      if(!leak) label(x+178,384,"다른 프로그램도 쓸 수 있다","svg-small","middle");
      else if(free===0) label(x+178,384,"다른 프로그램이 쓸 공간도 없다","svg-small svg-real","middle");
    }
  }
  // Every plotted point is one original sample; only the RSS drawing converts KiB to MiB.
  const plotLeft = 240, plotRight = 708, maxTime = 35, maxValue = 300;
  const timeX = (t: number) => plotLeft+(plotRight-plotLeft)*t/maxTime;
  const valueY = (v: number,top: number,bottom: number) => bottom-(bottom-top)*v/maxValue;
  const heapLayout = {top:70,bottom:206};
  function drawAxes({top,bottom}: {top:number;bottom:number},values=[0,100,200,300]) {
    for(const value of values) {
      const y = valueY(value,top,bottom);
      line(plotLeft,y,plotRight,y,value===0?"axis-line":"grid-line");
      label(plotLeft-9,y+5,String(value),"svg-axis","end");
    }
    line(plotLeft,top,plotLeft,bottom,"axis-line");
    for(let t=0;t<=maxTime;t+=5) {
      const x = timeX(t);
      line(x,bottom,x,bottom+5,"axis-line");
      label(x,bottom+22,t===maxTime?"35초":String(t),"svg-axis","middle");
    }
  }
  function drawSamples(series: string,samples: readonly (readonly number[])[],{top,bottom}: {top:number;bottom:number}) {
    const heap = series==="heap256";
    for(const [t,v] of samples) {
      if(t>elapsed) break;
      svg("circle",{cx:timeX(t),cy:valueY(heap?v:v/1024,top,bottom),r:3.5,
        class:"sample "+(heap?"heap":"rss"),"data-series":series,"data-t":t,"data-v":v});
    }
  }
  function observerBox(y: number,title: string,origin: string,measurement: string) {
    box(20,y,183,106);
    label(111.5,y+28,title,"svg-label","middle");
    label(111.5,y+55,origin,"svg-axis","middle");
    label(111.5,y+82,measurement,"svg-axis","middle");
  }
  function drawObservation() {
    drawFrame("같은 Worker 하나 · 메모리 한도 256 MB");
    observerBox(85,"Agent","교육기관이 제공한 앱","앱이 스스로 적은 Heap");
    observerBox(279,"Watch","우리가 만든 관찰 도구","Linux에서 읽은 RSS");
    const rssLayout = {top:264,bottom:400};
    label(plotLeft,57,"Heap (MB)","svg-axis");
    label(plotLeft,251,"RSS (MiB)","svg-axis");
    drawAxes(heapLayout);
    drawAxes(rssLayout);
    drawSamples("heap256",heap256,heapLayout);
    drawSamples("rss256",rss256,rssLayout);
    if(elapsed>=heap256.at(-1)![0]) label(plotLeft+15,heapLayout.top+26,"25 → 275 MB 계속 증가","svg-label");
    if(elapsed>=rss256.at(-1)![0]) label(plotLeft+15,rssLayout.top+26,"약 18 → 268 MiB 계속 증가","svg-label");
  }
  function drawTermination() {
    drawFrame("같은 Worker 하나 · 메모리 한도 256 MB");
    const ended = elapsed>=oomEnd256.endS;
    const {top,bottom} = heapLayout;
    label(plotLeft,57,"Heap (MB)","svg-axis");
    drawAxes(heapLayout);
    const limitY = valueY(sim1[2].limit,top,bottom);
    line(plotLeft,limitY,plotRight,limitY,"limit-line");
    label(198,limitY+5,"한도 256 MB","svg-small limit-label","end");
    if(ended) {
      const endX = timeX(oomEnd256.endS);
      label(708,57,"실행 종료 약 33초","svg-small svg-real","end");
      line(endX,top,endX,bottom,"end-line");
      svg("path",{d:"M "+endX+" "+bottom+" V 238 H 135 V 244",class:"end-connection"});
    }
    drawSamples("heap256",heap256,heapLayout);
    const actors = [
      {x:20,title:"Agent",outcome:["스스로 종료한다고","기록"],records:["275MB >= 256MB","Self-terminating"],real:true},
      {x:265,title:"Linux 커널",outcome:["OOM Killer","종료 없음"],records:["oom_kill 0 → 0"]},
      {x:510,title:"Wrapper",outcome:["종료 신호","보내지 않음"],records:["wrapper_sent=none","우리가 만든 실행 도구"]}
    ];
    for(const actor of actors) {
      const center = actor.x+115;
      box(actor.x,244,230,172,ended&&actor.real?"node real":"node");
      label(center,273,actor.title,"svg-label","middle");
      const resultClass = ended&&actor.real?"svg-label svg-real":"svg-label";
      if(!ended) {
        label(center,322,"확인 전",resultClass,"middle");
        continue;
      }
      actor.outcome.forEach((text,i)=>label(center,310+i*26,text,resultClass,"middle"));
      actor.records.forEach((text,i)=>label(center,366+i*25,text,"svg-axis","middle"));
    }
  }
  function drawComparison() {
    drawFrame("한도만 바꾼 세 실행 · Linux에서 읽은 Worker의 RSS");
    sim1.forEach((run,index)=>{
      const top = 55+index*126, bottom = top+76;
      const layout = {top,bottom};
      label(20,top+24,"한도 "+run.limit+" MB","svg-label");
      drawAxes(layout,[0,150,300]);
      if(elapsed>=run.endS) {
        const endX = timeX(run.endS);
        line(endX,top,endX,bottom,"end-line");
        label(endX,top-7,"한도 도달 · 종료","svg-axis svg-real","middle");
        label(20,top+61,(run.durationMs/1000).toFixed(3)+"초","svg-result");
      }
      drawSamples("rss"+run.limit,run.samples,layout);
    });
    label(20,420,"RSS (MiB)","svg-axis");
  }
  if(isModel()) drawMemory();
  else if(stepIndex===1) drawObservation();
  else if(stepIndex===2) drawTermination();
  else drawComparison();
  return <Drawing root={figure}/>;
}
