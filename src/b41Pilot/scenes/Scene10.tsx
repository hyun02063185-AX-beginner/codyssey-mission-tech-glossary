import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { acts, recapTopics } from '../copy';
import { recapSelection, type RecapChoice } from '../simulation';
import { ArrowMarkers } from './SceneDiagramParts';

const nodes = [
  { id: 'n-mac', name: '교육장 Mac', detail: '밖에서 접속', steps: '', wide: [10, 10], narrow: [20, 8, 176] },
  { id: 'n-ssh', name: 'SSH · UFW', detail: '20022 · 15034만', steps: '2', wide: [30, 244], narrow: [20, 143, 140] },
  { id: 'n-acc', name: '계정 · 그룹', detail: '폴더별 소유 그룹', steps: '3', wide: [30, 420], narrow: [168, 143, 140] },
  { id: 'n-env', name: '환경변수 5개', detail: '설정 파일 → Agent', steps: '4', wide: [380, 244], narrow: [48, 246, 214] },
  { id: 'n-agent', name: 'Agent', detail: 'TCP 15034 LISTEN', steps: '4', wide: [380, 420], narrow: [48, 334, 214] },
  { id: 'n-mon', name: 'monitor.sh', detail: '판정 · exit 0/1/2', steps: '5·6', mono: true, wide: [380, 570], narrow: [48, 422, 214] },
  { id: 'n-cron', name: 'cron', detail: '매분 · agent-admin', steps: '8', mono: true, wide: [760, 244], narrow: [20, 535, 140] },
  { id: 'n-log', name: 'monitor.log', detail: '기록 성공 시 한 줄', steps: '7', mono: true, wide: [760, 420], narrow: [64, 634, 244] },
  { id: 'n-rot', name: 'logrotate', detail: '하루 한 번 · 9 MiB', steps: '9', mono: true, wide: [760, 570], narrow: [168, 535, 140] },
] as const;

const edges = [
  { id: 'e-con', label: '접속', wide: ['M280,102 V238', 294, 200], narrow: ['M139,64 V139', 151, 86] },
  { id: 'e-set', label: '설정', wide: ['M530,344 V414', 545, 390], narrow: ['M144,302 V330', 155, 323] },
  { id: 'e-obs', label: '관찰', dashed: true, wide: ['M530,570 V526', 545, 556], narrow: ['M144,422 V394', 155, 411] },
  { id: 'e-run', label: '실행', wide: ['M760,300 H700 V600 H686', 708, 392], narrow: ['M146,535 V502 H41 V448 H44', 12, 495] },
  { id: 'e-rec', label: '기록', wide: ['M680,640 H740 V470 H754', 748, 556], narrow: ['M262,449 H316 V660 H312', 277, 493] },
  { id: 'e-man', label: '관리', dashed: true, wide: ['M910,570 V526', 925, 556], narrow: ['M233,591 V630', 246, 617] },
] as const;

const choices = [{ id: 'all', mark: '전체' }, ...recapTopics] as const;

function RecapDiagram({ narrow = false, selection }: { narrow?: boolean; selection: readonly string[] | null }) {
  const id = useId();
  const layout = narrow ? 'narrow' : 'wide';
  const muted = (key: string) => selection && !selection.includes(key) ? 'quiet' : undefined;
  return <svg className={`b41-diagram b41-${layout}`} viewBox={narrow ? '0 0 328 704' : '0 0 1100 690'}
    preserveAspectRatio="xMidYMin meet" fontSize={narrow ? 14 : 26}
    role="img" aria-label="교육장 Mac과 Ubuntu b4-lab의 장치와 여섯 관계를 연결한 복귀 구조도">
    <ArrowMarkers id={id} size={narrow ? 8 : 19}/>
    {narrow
      ? <><rect x="7" y="91" width="314" height="605" rx="12" className="zone frame"/>
        <text x="308" y="113" fontSize="16" fontWeight="800" textAnchor="end">Ubuntu <tspan className="mono">b4-lab</tspan></text></>
      : <><rect x="10" y="140" width="1080" height="545" rx="16" className="zone frame"/>
        <text x="1070" y="180" fontSize="28" fontWeight="800" textAnchor="end">Ubuntu <tspan className="mono">b4-lab</tspan>
          {' '}<tspan fontWeight="400" className="muted">— 모든 구역이 켜졌다</tspan></text></>}
    {acts.map(({ id: act, title }, index) => <text key={act} x={narrow ? 20 : [30, 380, 760][index]}
      y={narrow ? [135, 237, 526][index] : 226} className="faint" fontWeight="800">{title}</text>)}
    {nodes.map(node => {
      const [x, y] = node[layout];
      const width = narrow ? node.narrow[2] : 300;
      const inset = narrow ? 8 : 18;
      const selected = selection?.includes(node.id);
      return <g key={node.id} className={muted(node.id)} data-recap-node={node.id} data-highlighted={selected || undefined}>
        <rect x={x} y={y} width={width} height={narrow ? 56 : node.id === 'n-mac' ? 92 : 100} rx={narrow ? 8 : 12}
          className={selected ? 'node n-sel' : 'node'}/>
        <text x={x + inset} y={y + (narrow ? 21 : 40)} fontSize={narrow ? 16 : 30} fontWeight="800"
          className={'mono' in node ? 'mono' : undefined}>{node.name}</text>
        <text x={x + inset} y={y + (narrow ? 43 : 76)} className="muted">{node.detail}</text>
        {node.steps && <text x={x + width - inset} y={y + (narrow ? 21 : 40)} textAnchor="end" className="faint">{node.steps}</text>}
      </g>;
    })}
    {edges.map(edge => {
      const [path, x, y] = edge[layout];
      const selected = selection?.includes(edge.id);
      return <g key={edge.id} className={muted(edge.id)} data-recap-edge={edge.id} data-highlighted={selected || undefined}>
        <path d={path} className={['edge', 'dashed' in edge ? 'dash' : '', selected ? 'e-sel' : ''].join(' ')}
          markerEnd={`url(#${id}${selected ? '-selected' : ''})`}/>
        <text x={x} y={y} className="t-sel" fontWeight="700">{edge.label}</text>
      </g>;
    })}
  </svg>;
}

export default function Scene10({ previewPath }: { previewPath: string }) {
  const [choice, setChoice] = useState<RecapChoice>('all');
  const selection = recapSelection(choice);
  return <>
    <div className="b41-stage-controls">
      <div className="b41-control-set b41-recap-choice">
        <span className="b41-control-label">함께 볼 곳</span>
        <div className="b41-seg" role="group" aria-label="함께 볼 곳">
          {choices.map(({ id, mark }) => <button type="button" key={id} aria-pressed={choice === id}
            onClick={() => setChoice(id)}>{mark}</button>)}
        </div>
      </div>
    </div>
    <div className="b41-recap">
      <div className="b41-drawing">
        <RecapDiagram selection={selection}/>
        <RecapDiagram narrow selection={selection}/>
      </div>
      <aside aria-label="스스로 설명하기">
        <ol className="b41-recap-topics">
          {recapTopics.map(({ id, mark, title, check, scenes }) => <li key={id} data-recap-topic={id}>
            <h2>{mark} {title}</h2>
            <p>{check}</p>
            <div className="b41-recap-links">
              {scenes.map(scene => <Link key={scene} className="b41-nav" to={previewPath + '?scene=' + scene}>← 장면 {scene}</Link>)}
            </div>
          </li>)}
        </ol>
      </aside>
    </div>
  </>;
}
