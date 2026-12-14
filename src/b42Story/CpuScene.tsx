import { b42Evidence } from './evidenceData';
import { Axes, ResponsiveSvg, Series, plotScale } from './figures';
import { Tag } from './screenCopy';

const { cpu } = b42Evidence;
const worker = cpu.workerCpu.flatMap(([time, value]) => value === null ? [] : [[time, value] as const]);
const peak = worker.reduce((highest, sample) => sample[1] > highest[1] ? sample : highest);
const lastLoad = cpu.load.at(-1)!;

function cpuPlotLayout(width: number) {
  const rowHeight = width >= 900 ? 150 : 120;
  const appTop = 62;
  const appBottom = appTop + rowHeight;
  const workerTop = appBottom + 92;
  const workerBottom = workerTop + rowHeight;
  return { appTop, appBottom, workerTop, workerBottom, height: workerBottom + 64 };
}

export function CpuScene() {
  return <figure className="b42-figure b42-cpu">
    <div className="b42-figure-heading">
      <h2>실행 조건 <code>512 / 100 / false</code></h2>
      <span className="b42-graph-note">두 그래프 = 대표 실행 1회 <code>m13-cpu-occ100</code></span>
      <Tag>실측</Tag>
    </div>
    <ResponsiveSvg height={width => cpuPlotLayout(width).height}
      label={`앱의 Current Load는 ${lastLoad[1]}%까지 증가했고 운영체제 worker CPU 표본은 최대 ${peak[1]}입니다. 같은 시간축과 0부터 100까지의 눈금을 공유합니다.`}>{width => {
      const xTicks = width < 560 ? [0, 10, 20, 25] : [0, 5, 10, 15, 20, 25];
      const yTicks = [0, 25, 50, 75, 100];
      const layout = cpuPlotLayout(width);
      const app = plotScale(width, layout.appTop, layout.appBottom, 25, 100, 52);
      const os = plotScale(width, layout.workerTop, layout.workerBottom, 25, 100, 52);
      const eventX = app.x(cpu.violation.t);
      return <>
        <text className="b42-svg-title" x={0} y={22}>앱 로그 <tspan className="mono">Current Load</tspan> (%)</text>
        <text className="b42-svg-note" x={0} y={46}>앱이 계산해 기록한 값 · 계산 방식 미확인</text>
        <Axes scale={app} xTicks={xTicks} yTicks={yTicks} showTime={false} />
        <text className="b42-svg-title" x={0} y={os.top - 46}>운영체제가 잰 worker CPU <tspan className="mono">(/proc)</tspan></text>
        <text className="b42-svg-note" x={0} y={os.top - 22}>1초 표본 · 논리 CPU 1개 = 100</text>
        <Axes scale={os} xTicks={xTicks} yTicks={yTicks} />
        <line className="b42-event-guide" x1={eventX} x2={eventX} y1={app.top} y2={os.bottom} />
        <text className="b42-end-label" x={eventX - 10} y={app.top + 18} textAnchor="end">{cpu.violation.t}초 위반 로그</text>
        <Series samples={cpu.load} scale={app} variant="app" stairs dots />
        <text className="b42-end-label" x={app.x(lastLoad[0]) - 10} y={app.y(lastLoad[1]) - 10}
          textAnchor="end">{lastLoad[1]}%</text>
        <Series samples={worker} scale={os} dots />
        <text className="b42-end-label" x={os.x(peak[0])} y={os.y(peak[1]) - 14}
          textAnchor="middle">최대 {peak[1]}</text>
        <path className="b42-end-mark" d={`M ${os.x(cpu.endS) - 8} ${os.bottom - 8} l 16 16 m 0 -16 l -16 16`} />
        <text x={0} y={layout.height - 6} className="b42-svg-note">같은 0~100 눈금이지만 위와 같은 지표가 아님 · × = 부모 종료 시각</text>
      </>;
    }}</ResponsiveSvg>
    <div className="b42-cpu-outcome">
      <div className="b42-event-labels">
        <p><span className="b42-line-symbol" aria-hidden="true" /> <b>{cpu.violation.t}초</b> <code>CPU Threshold Violated! ({lastLoad[1]}…%)</code></p>
        <p><span className="b42-end-symbol" aria-hidden="true">×</span> <b>{cpu.endS}초</b> 부모 종료 SIG{cpu.signal} · 래퍼 신호 없음</p>
      </div>
      <p className="b42v-partial">OS 측정 CPU 급상승 미관측 — 공식 요구 “특정 프로세스의 CPU 급상승을 관제 도구로 확인”은 <b>PARTIAL</b>로 남습니다.</p>
    </div>
    <figcaption className="b42-caption">
      <Tag>실측</Tag> 전체 관측 · 위반 6회 · 앱 Load 50.61–54.52% · worker 표본 최대 4–5 · 시스템 최대 1.17% (E-CPU-ALL)
    </figcaption>
    <p className="b42-source">{cpu.run} · cpu-threshold.txt {cpu.sourceLines.join('–')}행</p>
  </figure>;
}
