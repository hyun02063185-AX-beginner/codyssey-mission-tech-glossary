import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import figures, { drawFigure, type Figure } from './figures/index.js';
import { escapeHtml } from './figures/kit.js';

const FRAME_TIME = 3200;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 승인 시안의 문구는 HTML, 나머지는 일반 문장이다. */
export function figureText(figure: Figure, name: 'status' | 'source' | 'caution', step = 0) {
  const content = figure[name];
  const value = (Array.isArray(content) ? content[step] : content) ?? '';
  return figure.html ? value : escapeHtml(value);
}

type Props = {
  id: string;
  label: string;
  step: number;
  pick?: string;
  onStep: (step: number) => void;
  onPick: (key: string) => void;
};

export default function StoryFigure({ id, label, step, pick, onStep, onPick }: Props) {
  const figure = figures[id];
  const key = figure.keys ? pick ?? figure.keys[0] : undefined;
  const last = figure.steps.length - 1;
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const shown = useRef<number | undefined>(undefined);
  const [playing, setPlaying] = useState(false);

  // 이 SVG의 내용은 React가 아니라 여기서만 바꾼다. 같은 data-k 조각은 앞 단계의 자리에서 움직여 온다.
  useLayoutEffect(() => {
    const element = svg.current!;
    element.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    const animate = figure.play && shown.current !== undefined && step === shown.current + 1 && !calm();
    const before = new Map<string, { box: DOMRect; text: string | null }>();
    const keyed = () => element.querySelectorAll<SVGGraphicsElement>('[data-k]');
    if (animate) for (const item of keyed()) before.set(item.dataset.k!, { box: item.getBBox(), text: item.textContent });
    element.innerHTML = drawFigure(id, step, key);
    shown.current = step;
    if (!animate) return;
    for (const item of keyed()) {
      const old = before.get(item.dataset.k!);
      const box = item.getBBox();
      const dx = old ? old.box.x - box.x : 0;
      const dy = old ? old.box.y - box.y : 0;
      const frames = !old ? [{ opacity: 0 }, { opacity: 1 }]
        : dx || dy ? [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }]
        : old.text !== item.textContent || item.hasAttribute('data-flash') ? [{ filter: 'brightness(1.6)' }, { filter: 'none' }] : null;
      if (frames) item.animate(frames, { duration: 440, easing: 'ease-out' });
    }
  }, [figure, id, key, step]);

  const advance = useRef(() => {});
  advance.current = () => {
    if (step + 1 >= last) setPlaying(false);
    if (step < last) onStep(step + 1);
  };
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => advance.current(), FRAME_TIME);
    // 설명이나 목차를 열거나 창을 가리면 멈춘다.
    const stop = () => setPlaying(false);
    const onClick = (event: MouseEvent) => {
      const button = event.target instanceof Element ? event.target.closest('button, a, select') : null;
      if (button && !root.current?.contains(button)) stop();
    };
    const onKey = (event: KeyboardEvent) => { if (event.key.toLowerCase() === 'p') stop(); };
    const onHide = () => { if (document.hidden) stop(); };
    window.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey, true);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [playing]);

  const move = (next: number) => { setPlaying(false); onStep(Math.max(0, Math.min(last, next))); };
  function togglePlay() {
    if (playing || calm()) { setPlaying(false); return; }
    if (step === last) onStep(0);
    // 상태 문장과 그림이 한 화면에 들어오도록 조작 줄을 위로 올린다.
    const status = root.current!.querySelector('.b51-status')!.getBoundingClientRect();
    if (status.top < 0 || svg.current!.getBoundingClientRect().bottom > window.innerHeight) {
      root.current!.querySelector('.b51-controls')!.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    setPlaying(true);
  }

  const status = figure.keyStatus && key ? escapeHtml(figure.keyStatus(key, step)) : figureText(figure, 'status', step);
  const statusLine = <p className="b51-status" role="status" dangerouslySetInnerHTML={{ __html: status }}/>;
  const steps = figure.steps.length > 1 && !figure.play && <>
    <div className="b51-steps" role="group" aria-label={figure.topics ? '주제 선택' : '단계 선택'}>
      {figure.steps.map((name, index) => <button key={name} type="button" data-step={index}
        aria-pressed={index === step} onClick={() => move(index)}>{name}</button>)}
    </div>
    {!figure.topics && <>
      <button type="button" className="b51-go" disabled={step === last} onClick={() => move(step + 1)}>한 단계 ▶</button>
      <button type="button" onClick={() => move(0)}>초기화</button>
    </>}
  </>;

  return <figure className="b51-figure" data-b51-figure={id} ref={root}>
    {(figure.keys || steps) && <div className="b51-controls">
      {figure.keys && <div className="b51-steps" role="group" aria-label="GET할 키 선택">
        {figure.keys.map(name => <button key={name} type="button" data-key={name} aria-pressed={name === key}
          onClick={() => { if (name !== key) onPick(name); }}>GET {name}</button>)}
      </div>}
      {steps}
    </div>}
    {figure.play && <div className="b51-controls b51-playback" role="group" aria-label="단계 조작">
      <button type="button" disabled={step === 0} onClick={() => move(step - 1)}>← 이전 단계</button>
      <button type="button" className="b51-go b51-play" aria-pressed={playing} onClick={togglePlay}>{playing ? '❚❚ 일시정지' : '▶ 재생'}</button>
      <button type="button" disabled={step === last} onClick={() => move(step + 1)}>다음 단계 →</button>
      <button type="button" onClick={() => move(0)}>초기화</button>
      <span className="b51-count">{step + 1} / {figure.steps.length} · {figure.steps[step]}</span>
      <input type="range" min={0} max={last} value={step} aria-label="단계" aria-valuetext={figure.steps[step]}
        onPointerDown={() => setPlaying(false)} onChange={event => move(Number(event.target.value))}/>
    </div>}
    {figure.play && statusLine}
    <div className="b51-canvas">
      <svg ref={svg} className="fig" viewBox={`0 0 1280 ${figure.heights?.[step] ?? figure.height}`} role="img"
        aria-label={figure.alt || figure.question || label}/>
    </div>
    {!figure.play && status && statusLine}
  </figure>;
}
