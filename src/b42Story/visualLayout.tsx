import type { ReactNode } from 'react';
import { workTypes } from './introCopy';
import { Tag } from './screenCopy';

export const failureColumns = ['Memory Leak·OOM', 'CPU Spike', 'Deadlock'] as const;

export function ComparisonTable({ label, columns, rows, className, columnNotes }: {
  label: string;
  columns: readonly [string, string, string];
  rows: readonly {
    label: string;
    cells: readonly [ReactNode, ReactNode, ReactNode];
    /** Data kind shown on the row header (7-1: 실측 · 해석 · 개념; 개념 rows get the dashed concept style). */
    kind?: string;
    /** Extra content after each cell (7-1: evidence screen links inside the cell, O17). */
    after?: readonly [ReactNode, ReactNode, ReactNode];
  }[];
  className?: string;
  /** Extra content under each column heading (7-1: evidence screen links). */
  columnNotes?: readonly [ReactNode, ReactNode, ReactNode];
}) {
  return <>
    <table className={'b42-table b42-table-wide' + (className ? ' ' + className : '')} aria-label={label}>
      <thead><tr><th scope="col">기준</th>{columns.map((column, index) => <th scope="col" key={column}>
        {column}{columnNotes?.[index]}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.label} className={row.kind === '개념' ? 'b42v-row-model' : undefined}>
        <th scope="row">{row.kind && <><Tag>{row.kind}</Tag> </>}{row.label}</th>
        {row.cells.map((cell, index) => <td key={columns[index]}>{cell}{row.after?.[index]}</td>)}
      </tr>)}</tbody>
    </table>
    <div className="b42-table-stacked">
      {columns.map((column, index) => <section key={column}>
        <h3>{column}{columnNotes?.[index]}</h3>
        <dl>{rows.map(row => <div key={row.label} className={row.kind === '개념' ? 'b42v-row-model' : undefined}>
          <dt>{row.kind && <><Tag>{row.kind}</Tag> </>}{row.label}</dt><dd>{row.cells[index]}{row.after?.[index]}</dd></div>)}</dl>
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
