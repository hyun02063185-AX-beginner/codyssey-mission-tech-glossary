import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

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
