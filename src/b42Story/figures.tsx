import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { memoryXAxisEnd, type MemoryLimit } from './sim1';

export type Sample = readonly [time: number, value: number];
type Scale = (value: number) => number;

export function ResponsiveSvg({ label, height, children }: {
  label: string;
  height: number | ((width: number) => number);
  children: (width: number) => ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);

  useLayoutEffect(() => {
    const element = container.current!;
    const update = () => setWidth(element.getBoundingClientRect().width || 340);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, []);

  const svgHeight = typeof height === 'function' ? height(width) : height;
  return <div className="b42-svg-box" ref={container}>
    <svg className="b42-svg" viewBox={`0 0 ${width} ${svgHeight}`} width="100%" height={svgHeight}
      role="img" aria-label={label}>
      {children(width)}
    </svg>
  </div>;
}

const formatNumber = new Intl.NumberFormat('en-US');
export const numberLabel = (value: number) => formatNumber.format(value);
export const durationLabel = (milliseconds: number) => (milliseconds / 1000).toFixed(3);

// Margins fit 16px axis labels up to "300,000" and a centred last time label (role px, scale 1).
export function plotScale(width: number, top: number, bottom: number, xMax: number, yMax: number, left = 84) {
  const right = width - 30;
  const x: Scale = value => left + (right - left) * value / xMax;
  const y: Scale = value => bottom - (bottom - top) * value / yMax;
  return { x, y, left, right, top, bottom };
}

type PlotScale = ReturnType<typeof plotScale>;

export function Axes({ scale, xTicks, yTicks, showTime = true }: {
  scale: PlotScale;
  xTicks: readonly number[];
  yTicks: readonly number[];
  showTime?: boolean;
}) {
  const { x, y, left, right, top, bottom } = scale;
  return <g className="b42-axis">
    {yTicks.map(value => <g key={value}>
      <line x1={left} x2={right} y1={y(value)} y2={y(value)} />
      <text x={left - 10} y={y(value)} dominantBaseline="central" textAnchor="end">{numberLabel(value)}</text>
    </g>)}
    {xTicks.map(value => <g key={value}>
      <line x1={x(value)} x2={x(value)} y1={top} y2={bottom + (showTime ? 4 : 0)} />
      {showTime && <text x={x(value)} y={bottom + 24} textAnchor="middle">{value}초</text>}
    </g>)}
    <path d={`M ${left} ${top} V ${bottom} H ${right}`} className="b42-axis-base" />
  </g>;
}

type ComparisonVariant = `comparison-${MemoryLimit}`;
type SeriesVariant = 'measured' | 'fixed' | 'app' | ComparisonVariant;

export function Series({ samples, scale, variant = 'measured', stairs = false, dots = false, className }: {
  samples: readonly Sample[];
  scale: PlotScale;
  variant?: SeriesVariant;
  stairs?: boolean;
  dots?: boolean;
  className?: string;
}) {
  const { x, y } = scale;
  const path = samples.map(([time, value], index) => {
    if (!index) return `M ${x(time)} ${y(value)}`;
    return stairs ? `H ${x(time)} V ${y(value)}` : `L ${x(time)} ${y(value)}`;
  }).join(' ');

  return <g className={`b42-series b42-series-${variant}` + (className ? ' ' + className : '')}>
    {variant.startsWith('comparison-') && <path className="b42-series-underlay" d={path} />}
    <path d={path} />
    {(dots || samples.length === 1) && samples.map(([time, value]) =>
      <circle key={time} cx={x(time)} cy={y(value)} r={3} />)}
  </g>;
}

export function EndMark({ x, y }: { x: number; y: number }) {
  return <path className="b42-end-mark" d={`M ${x - 5} ${y - 5} l 10 10 m 0 -10 l -10 10`} />;
}

const rssTicks = [0, 100_000, 200_000, 300_000] as const;

export type RssSeries = {
  samples: readonly Sample[];
  variant?: Exclude<SeriesVariant, 'app'>;
  termination?: { limit: MemoryLimit; endS: number; durationMs: number };
  selected?: boolean;
};

export function RssChart({ label, series, duration = memoryXAxisEnd, compact = false, note, marker }: {
  label: string;
  series: RssSeries[];
  duration?: 34 | 35;
  compact?: boolean;
  note?: string;
  marker?: Sample;
}) {
  const height = compact ? 250 : 300;
  const fixedSample = series.find(({ variant }) => variant === 'fixed')?.samples[0];
  const accessibleLabel = [label, ...series.flatMap(({ termination }) => termination
    ? [`${termination.limit} · 부모 종료 ${durationLabel(termination.durationMs)}초`] : [])].join('. ');

  return <ResponsiveSvg label={accessibleLabel} height={height}>{width => {
    const noteLines = note?.split(' — ');
    const splitNote = (noteLines?.length ?? 0) > 1 && width < 560;
    const scale = plotScale(width, marker ? 42 : 16, height - (splitNote ? 82 : note ? 60 : 32), duration, rssTicks[3]);
    const { x, y, right, left, top } = scale;
    const xTicks = width < 440 ? [0, 20, duration] : [0, 10, 20, 30, duration];
    return <>
      <Axes scale={scale} xTicks={xTicks} yTicks={rssTicks} />
      {series.map(({ samples, variant }, index) =>
        <Series key={index} samples={samples} scale={scale} variant={variant} />)}
      {fixedSample && <text x={left + 10} y={y(fixedSample[1]) - 12} className="b42-end-label">
        부모 RSS ≈ {numberLabel(fixedSample[1])} KiB · 고정값
      </text>}
      {note && <text x={splitNote ? 0 : left} y={height - (splitNote ? 26 : 6)} className="b42-svg-note">
        {splitNote ? <>{noteLines![0]}<tspan x={0} dy={21}>{noteLines![1]}</tspan></> : note}
      </text>}
      {marker && <g className="b42-rss-marker">
        <line x1={x(marker[0])} x2={x(marker[0])} y1={y(marker[1])} y2={scale.bottom} />
        <circle cx={x(marker[0])} cy={y(marker[1])} r={4.5} />
        <text x={right} y={top - 16} textAnchor="end">ru_maxrss {numberLabel(marker[1])} KiB · 래퍼가 받은 최대 기록</text>
      </g>}
      {series.map(({ samples, termination, variant, selected }) => {
        const lastSample = samples.at(-1);
        if (!termination || !lastSample) return null;

        const endX = x(termination.endS);
        const endY = y(lastSample[1]);
        return <g key={termination.limit} className={`b42-rss-termination b42-series-${variant}`}>
          {(selected || variant === 'measured') && <line className="b42-end-guide" x1={endX} x2={endX} y1={endY} y2={scale.bottom} />}
          <circle className="b42-end-knockout" cx={endX} cy={endY} r={7} />
          <EndMark x={endX} y={endY} />
          <text className="b42-end-label" x={endX - 9} y={endY - 10} textAnchor="end">
            {termination.limit} · {durationLabel(termination.durationMs)}초
          </text>
        </g>;
      })}
    </>;
  }}</ResponsiveSvg>;
}
