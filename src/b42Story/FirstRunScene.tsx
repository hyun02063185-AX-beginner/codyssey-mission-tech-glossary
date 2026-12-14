import { usePlayback } from '../b41Pilot/usePlayback';
import { b42Evidence } from './evidenceData';
import { ResponsiveSvg, RssChart, numberLabel, type Sample } from './figures';
import { PlaybackControls } from './playback';
import { Tag } from './screenCopy';

const { firstRun, worker256 } = b42Evidence;

const steps = [
  ['실행', '래퍼가 대상 앱을 실행합니다. 관측 대상은 래퍼가 실행한 프로세스(부모)입니다.', '실측'],
  ['부모 관찰', 'watch가 부모 프로세스의 RSS만 기록합니다.', '실측'],
  ['변화 없음', `부모 RSS는 약 ${numberLabel(firstRun.parentRssKiB)} KiB에서 평평했습니다.`, '실측'],
  ['불일치', '두 기록이 맞지 않음. 종료 뒤 받은 최대 RSS는 평평한 부모 RSS 기록보다 훨씬 높았습니다.', '실측'],
  ['자식 확인', '포트 열기·메모리 증가·스레드 생성은 자식 프로세스(worker)의 작업입니다.', '실측'],
  ['관찰 대상 확장', '래퍼를 수정해 두 번째 watch를 worker에 붙입니다.', '설계'],
  ['실제 패턴', '같은 조건으로 다시 실행하자 worker의 RSS가 커지는 과정이 표본에 나타났습니다.', '실측'],
] as const;

const fixedSamples: Sample[] = [[0, firstRun.parentRssKiB], [firstRun.durationS, firstRun.parentRssKiB]];
const fixedNote = '고정값으로 그린 선 — 첫 실행의 표본 원본 없음';
const workerStart = numberLabel(worker256.samples[0][1]);
const workerEnd = numberLabel(worker256.samples.at(-1)![1]);

function ProcessDiagram({ step }: { step: number }) {
  const foundWorker = step >= 5;
  return <ResponsiveSvg height={step >= 2 ? 122 : 66} label={`래퍼가 부모를 실행합니다. ${foundWorker ? '부모가 worker를 생성합니다.' : '자식 프로세스는 아직 관찰하지 않았습니다.'}`}>{width => {
    const box = Math.min(220, (width - 64) / 3);
    const parent = width / 2;
    const worker = width - box / 2 - 8;
    const wrapper = box / 2 + 8;

    return <>
      <defs>
        <marker id="b42-flow-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M 0 0 L 7 3.5 L 0 7 Z" className="b42-flow-head" />
        </marker>
        <marker id="b42-watch-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M 0 0 L 7 3.5 L 0 7 Z" className="b42-watch-head" />
        </marker>
      </defs>
      <path className="b42-flow" d={`M ${wrapper + box / 2} 32 H ${parent - box / 2 - 4}`}
        markerEnd="url(#b42-flow-arrow)" />
      {foundWorker && <path className="b42-flow" d={`M ${parent + box / 2} 32 H ${worker - box / 2 - 4}`}
        markerEnd="url(#b42-flow-arrow)" />}
      <g textAnchor="middle">
        <rect className="b42-node" x={wrapper - box / 2} y={3} width={box} height={58} rx={8} />
        <text className="b42-node-label" x={wrapper} y={38}>래퍼</text>
        <rect className={`b42-node ${step >= 2 ? 'b42-node-selected' : ''}`} x={parent - box / 2} y={3} width={box} height={58} rx={8} />
        <text className="b42-node-label" x={parent} y={38}>부모 프로세스</text>
        <rect className={`b42-node ${foundWorker ? '' : 'b42-node-unknown'} ${step >= 6 ? 'b42-node-selected' : ''}`}
          x={worker - box / 2} y={3} width={box} height={58} rx={8} />
        <text className="b42-node-label" x={worker} y={27}>{foundWorker ? '자식 프로세스' : '자식 자리'}</text>
        <text className="b42-svg-note" x={worker} y={50}>{foundWorker ? 'worker' : '아직 보지 않음'}</text>
      </g>
      {step >= 2 && <g className="b42-watch">
        <path d={`M ${parent} 88 V 66`} markerEnd="url(#b42-watch-arrow)" />
        <text className="b42-node-label" x={parent} y={112} textAnchor="middle">watch · 부모</text>
      </g>}
      {step >= 6 && <g className="b42-watch">
        <path d={`M ${worker} 88 V 66`} markerEnd="url(#b42-watch-arrow)" />
        <text className="b42-node-label" x={worker} y={112} textAnchor="middle">watch · worker</text>
      </g>}
    </>;
  }}</ResponsiveSvg>;
}

export function FirstRunScene() {
  const playback = usePlayback(steps.length - 1);
  const index = playback.state.step;
  const step = index + 1;
  const [title, caption, tag] = steps[index];

  return <>
    <div className="b42v-controls b42-first-controls">
      <ol className="b42-progress" aria-label="일곱 단계">
        {steps.map(([name], i) => <li key={name} aria-current={i === index ? 'step' : undefined} data-done={i < index || undefined}>
          <span>{i + 1}/{steps.length}</span><b className="b42v-step-name">{name}</b>
        </li>)}
      </ol>
      <p className="b42-progress-compact" aria-label={`${steps.length}단계 중 ${step}단계`}>{step}/{steps.length} · {title}</p>
      <PlaybackControls playback={playback} />
    </div>
    <figure className="b42-figure">
      {step < steps.length ? <>
        <ProcessDiagram step={step} />
        <h2 className="b42-chart-heading">첫 실행 · 부모 RSS (KiB)</h2>
        <RssChart label={step < 3 ? '부모 RSS 관측을 준비합니다.' : `부모 RSS 약 ${numberLabel(firstRun.parentRssKiB)} KiB. ${fixedNote}`}
          compact duration={34} series={step >= 3 ? [{ samples: fixedSamples, variant: 'fixed' }] : []}
          note={step >= 3 ? fixedNote : undefined}
          marker={step >= 4 ? [firstRun.durationS, firstRun.ruMaxrssKiB] : undefined} />
      </> : <>
        <p className="b42-graph-note">RSS (KiB) · 세로 눈금 0–300,000 · 시간축 0–34초 · 각 실행의 부모 시작 시각 기준 — 두 그래프 같은 눈금</p>
        <div className="b42-comparison">
          <div>
            <h2>첫 실행 · 부모만 관측</h2>
            <RssChart label={`부모 RSS 약 ${numberLabel(firstRun.parentRssKiB)} KiB. ${fixedNote}`}
              duration={34} note={fixedNote} series={[{ samples: fixedSamples, variant: 'fixed' }]}
              marker={[firstRun.durationS, firstRun.ruMaxrssKiB]} />
          </div>
          <div>
            <h2>재실행 <code>m12-oom-limit256</code> · worker 관측</h2>
            <RssChart label={`worker RSS ${workerStart}에서 ${workerEnd} KiB로 증가`}
              duration={34} note={`worker RSS ${workerStart} → ${workerEnd} KiB — 1초 실측 표본`}
              series={[{ samples: worker256.samples }]} />
          </div>
        </div>
      </>}
      <figcaption className="b42-caption" aria-live="polite">
        <Tag>{tag}</Tag> <b>{title}</b> · {caption}
      </figcaption>
      <p className="b42-source">첫 실행 · docs/mission/RESUME.md 84, 109–114행
        {step === steps.length && ' / m12-oom-limit256 · oom-memoryguard.txt 184–291행'}</p>
    </figure>
  </>;
}
