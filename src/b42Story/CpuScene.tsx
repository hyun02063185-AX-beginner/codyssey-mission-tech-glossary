import { b42Evidence } from './evidenceData';
import { Axes, EndMark, ResponsiveSvg, Series, plotScale } from './figures';
import { Tag } from './screenCopy';

const { cpu } = b42Evidence;
const worker = cpu.workerCpu.flatMap(([time, value]) => value === null ? [] : [[time, value] as const]);
const peak = worker.reduce((highest, sample) => sample[1] > highest[1] ? sample : highest);
const lastLoad = cpu.load.at(-1)!;
const subtitleToPlot = 20;

function cpuPlotLayout(width: number) {
  const rowHeight = width >= 1500 ? 170 : width >= 900 ? 120 : 110;
  const appTop = 32 + subtitleToPlot;
  const appBottom = appTop + rowHeight;
  const workerTop = appBottom + 41 + subtitleToPlot;
  const workerBottom = workerTop + rowHeight;
  return { appTop, appBottom, workerTop, workerBottom, height: workerBottom + 43 };
}

export function CpuScene() {
  return <figure className="b42-figure b42-cpu">
    <div className="b42-figure-heading">
      <h2><code>m13-cpu-occ100</code> · <code>512 / 100 / false</code></h2>
      <Tag>실측</Tag>
    </div>
    <ResponsiveSvg height={width => cpuPlotLayout(width).height}
      label={`앱의 Current Load는 ${lastLoad[1]}%까지 증가했고 운영체제 worker CPU 표본은 최대 ${peak[1]}입니다. 같은 시간축과 0부터 100까지의 눈금을 공유합니다.`}>{width => {
      const xTicks = width < 500 ? [0, 10, 20, 25] : [0, 5, 10, 15, 20, 25];
      const yTicks = [0, 25, 50, 75, 100];
      const layout = cpuPlotLayout(width);
      const app = plotScale(width, layout.appTop, layout.appBottom, 25, 100, 39);
      const os = plotScale(width, layout.workerTop, layout.workerBottom, 25, 100, 39);
      const eventX = app.x(cpu.violation.t);
      return <>
        <text className="b42-svg-title" x={10} y={18}>앱 로그 Current Load (%)</text>
        <text className="b42-svg-note" x={10} y={app.top - subtitleToPlot}>앱이 계산한 값 · 계산 방식 미확인</text>
        <Axes scale={app} xTicks={xTicks} yTicks={yTicks} showTime={false} />
        <text className="b42-svg-title" x={10} y={os.top - subtitleToPlot - 17}>운영체제가 잰 worker CPU (/proc)</text>
        <text className="b42-svg-note" x={10} y={os.top - subtitleToPlot}>논리 CPU 1개 = 100</text>
        <Axes scale={os} xTicks={xTicks} yTicks={yTicks} />
        <line className="b42-event-guide" x1={eventX} x2={eventX} y1={app.top} y2={os.bottom} />
        <Series samples={cpu.load} scale={app} variant="app" stairs dots />
        <text className="b42-end-label" x={app.x(lastLoad[0]) - 7} y={app.y(lastLoad[1]) - 9}
          textAnchor="end">{lastLoad[1]}%</text>
        <Series samples={worker} scale={os} dots />
        <circle className="b42-peak" cx={os.x(peak[0])} cy={os.y(peak[1])} r={5} />
        <text className="b42-end-label" x={os.x(peak[0])} y={os.y(peak[1]) - 11}
          textAnchor="middle">최대 {peak[1]}</text>
        <EndMark x={os.x(cpu.endS)} y={os.bottom} />
        <text x={10} y={layout.height - 7} className="b42-svg-note">같은 0~100 눈금이지만 같은 지표가 아님</text>
      </>;
    }}</ResponsiveSvg>
    <div className="b42-cpu-outcome">
      <div className="b42-event-labels">
        <p><span className="b42-line-symbol" aria-hidden="true" /> <b>{cpu.violation.t}초</b> <code>CPU Threshold Violated! ({lastLoad[1]}…%)</code></p>
        <p><span className="b42-end-symbol" aria-hidden="true">×</span> <b>{cpu.endS}초</b> 부모 종료 SIG{cpu.signal} · 래퍼 신호 없음</p>
      </div>
      <p className="b42-partial">공식 요구 “특정 프로세스의 CPU 급상승을 관제 도구로 확인”은 <b>PARTIAL</b>로 남습니다.</p>
    </div>
    <figcaption className="b42-caption">
      <Tag>실측</Tag> 위반 6회 · 앱 Load 50.61–54.52% · worker 표본 최대 4–5 · 시스템 최대 1.17% (E-CPU-ALL)
    </figcaption>
    <p className="b42-source">{cpu.run} · cpu-threshold.txt {cpu.sourceLines.join('–')}행</p>
  </figure>;
}
