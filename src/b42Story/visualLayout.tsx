import type { ReactNode } from 'react';
import { workTypes } from './introCopy';
import { Tag } from './screenCopy';

export const failureColumns = ['Memory Leak·OOM', 'CPU Spike', 'Deadlock'] as const;

export function ComparisonTable({ label, columns, rows }: {
  label: string;
  columns: readonly [string, string, string];
  rows: readonly { label: string; cells: readonly [ReactNode, ReactNode, ReactNode] }[];
}) {
  return <>
    <table className="b42-table b42-table-wide" aria-label={label}>
      <thead><tr><th scope="col">기준</th>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.label}>
        <th scope="row">{row.label}</th>
        {row.cells.map((cell, index) => <td key={columns[index]}>{cell}</td>)}
      </tr>)}</tbody>
    </table>
    <div className="b42-table-stacked">
      {columns.map((column, index) => <section key={column}>
        <h3>{column}</h3>
        <dl>{rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.cells[index]}</dd></div>)}</dl>
      </section>)}
    </div>
  </>;
}

export function Legend({ children }: { children: ReactNode }) {
  return <div className="b42-visual-legend" aria-label="범례">{children}</div>;
}

export function Concept({ children }: { children?: ReactNode }) {
  return <Legend><Tag>개념도</Tag>{children}</Legend>;
}

export function FlowNode({ children }: { children: ReactNode }) {
  return <div className="b42-flow-node">{children}</div>;
}

export function WorkTypes() {
  return <ul className="b42-work-types">{workTypes.map(([title, detail]) =>
    <li key={title}><Tag>{title}</Tag> {detail}</li>)}</ul>;
}
