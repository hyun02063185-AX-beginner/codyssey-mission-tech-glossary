import type { ReactNode } from 'react';
import Markdown from './B32MarkdownV04';

export function VisualFrame({ visual, title, caption, image = false, children, captionAtEnd = false, hideCaption = false }: {
  visual: string; title: string; caption: ReactNode; image?: boolean; children: ReactNode; captionAtEnd?: boolean; hideCaption?: boolean;
}) {
  return <figure className="v07-visual" data-v07-visual={visual} data-svg={image || undefined} aria-label={title + ' · 핵심 시각화'}>
    {!hideCaption && !captionAtEnd && <figcaption>{caption}</figcaption>}
    {children}
    {!hideCaption && captionAtEnd && <figcaption>{caption}</figcaption>}
  </figure>;
}

export function VisualCard({ title, tone, selected, children }: {
  title: string; tone?: string; selected?: boolean; children: ReactNode;
}) {
  return <section className="v07-card" data-tone={tone} data-emphasis={selected || undefined}><h3>{title}</h3>{children}</section>;
}

export function Choice<T extends string | number>({ label, options, value, onChange }: {
  label: string; options: readonly { value: T; label: string; disabled?: boolean }[]; value: T; onChange: (value: T) => void;
}) {
  return <div className="v07-choices" role="group" aria-label={label}>
    {options.map(option => <button key={option.value} type="button" aria-pressed={value === option.value}
      disabled={option.disabled} onClick={() => onChange(option.value)}>{option.label}</button>)}
  </div>;
}

export function Flow({ from, to, reverse = false, interrupted = false, children }: {
  from: string; to: string; reverse?: boolean; interrupted?: boolean; children: ReactNode;
}) {
  return <div className="v07-flow" data-reverse={reverse || undefined}>
    <strong>{reverse ? to : from}</strong>
    <div><span className="v07-flow-line" data-interrupted={interrupted || undefined} aria-hidden="true">{interrupted ? '╱' : reverse ? '←' : '→'}</span>
      {children}</div>
    <strong>{reverse ? from : to}</strong>
  </div>;
}

export function ExchangeBand({ direction, broken = false, children }: {
  direction: 'request' | 'response'; broken?: boolean; children: ReactNode;
}) {
  return <div className="v07-exchange" role="group" data-direction={direction} data-interrupted={broken || undefined}
    aria-label={direction === 'request' ? 'Python에서 외부 AI로 요청' : broken ? '외부 AI에서 Python으로 응답이 도착하지 않음' : '외부 AI에서 Python으로 응답'}>
    <div className="v07-exchange-track" aria-hidden="true"><span/><span/></div>
    <div className="v07-exchange-label"><strong>Python</strong><span>{children}</span><strong>외부 AI</strong></div>
  </div>;
}

export function Sample({ children, label }: { children: ReactNode; label?: string }) {
  return <pre className="v07-sample" tabIndex={0} aria-label={label}><code>{children}</code></pre>;
}

export function Inline({ children }: { children: string }) {
  return <Markdown components={{ p: ({ children }) => <>{children}</> }}>{children}</Markdown>;
}
