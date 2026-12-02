import { useId } from 'react';
import { acts } from '../copy';
import { ArrowMarkers } from './SceneDiagramParts';
import { intro } from '../screenCopy';

const items = [
  { label: 'SSH 원격 접속' },
  { label: '방화벽' },
  { label: '사용자와 그룹' },
  { label: '디렉터리 권한' },
  { label: '환경변수' },
  { label: '제공 Agent' },
  { label: 'monitor.sh', mono: true },
  { label: '장애·경고 판정' },
  { label: '점검 결과 기록' },
  { label: 'cron', mono: true },
  { label: 'logrotate', mono: true },
];

const checks = ['Ubuntu 24.04 LTS', 'systemd — 서비스 관리', '서버 안 sudo 가능', 'x86-64 — Agent와 같음'];

type Props = { completed?: boolean; selected?: readonly number[] | null; commandStep?: number; narrow?: boolean };

export default function ServerDiagram({ completed = false, selected = null, commandStep = 0, narrow = false }: Props) {
  const id = useId();
  const delivering = commandStep === 2;
  const terminalActive = commandStep === 1 || commandStep === 3;
  const commandArrow = `url(#${id}${delivering ? '-selected' : ''})`;
  const label = completed
    ? 'STEP 0의 Linux 서버에 STEP 1부터 STEP 11까지의 구성이 모두 완료되었습니다.'
    : '교육장 Mac과 OrbStack이 Linux 서버로 명령을 전달합니다. STEP 0 확인 항목과 이후 단계에서 구성할 열한 칸을 표시합니다.';
  return <svg className={`b41-diagram ${narrow ? 'b41-narrow' : 'b41-wide'}`} role="img" aria-label={label}
    viewBox={narrow ? '0 0 328 1207' : '0 0 1800 600'} preserveAspectRatio="xMidYMin meet" fontSize={narrow ? 14 : 26}>
    <ArrowMarkers id={id} size={narrow ? 8 : 19}/>
    {narrow ? <>
      <rect x="8" y="6" width="312" height="116" rx="12" className="practice"/>
      <text x="20" y="29" className="faint" fontWeight="700">실습 환경 사례</text>
      <rect x="18" y="40" width="140" height="67" rx="8" className={terminalActive ? 'node n-sel' : 'node'}/>
      <text x="29" y="64" fontWeight="800">교육장 Mac</text>
      <text x="29" y="86" className="muted">터미널</text>
      <path d="M158,73 H173" className={delivering ? 'edge e-sel' : 'edge thin'} markerEnd={commandArrow}/>
      <rect x="176" y="40" width="134" height="67" rx="8" className={delivering ? 'node n-sel' : 'node'}/>
      <text x="185" y="61" fontWeight="800">OrbStack</text>
      <text x="185" y="81" className="muted">Linux 가상 머신</text>
      <text x="185" y="100" className="muted">실행 · 명령 전달</text>
      <text x="20" y="146" className="faint">과제가 요구하는 조건</text>
      <text x="20" y="169"><tspan className="t-sel">공식</tspan> Ubuntu 22.04 LTS 또는 동등 Linux</text>
      <path d="M26,177 V211" className={delivering ? 'edge e-sel' : 'edge'} markerEnd={commandArrow}/>
      <text x="41" y="202" className="muted"><tspan className="mono">orb -m b4-lab …</tspan> 명령 전달</text>
      <rect x="8" y="215" width="312" height="981" rx="12" className={delivering ? 'zone-2 n-sel' : 'zone-2 frame'}/>
      <text x="20" y="241" fontSize="16" fontWeight="800">Linux 서버</text>
      <text x="20" y="265" className="muted">이번 실습 Ubuntu 24.04.5 <tspan className="mono">b4-lab</tspan></text>
      <text x="20" y="287" className="runs">● 모든 설정과 프로그램이 동작하는 곳</text>
      <rect x="18" y="302" width="292" height="136" rx="8" className="zone-3 n-sel"/>
      <text x="26" y="326" fontWeight="800" className="t-sel">STEP 0 확인 항목</text>
      {checks.map((check, i) => <g key={check} className="carry">
        <rect x="26" y={335 + i * 23} width="276" height="21" rx="4"/>
        <text x="35" y={350 + i * 23}><tspan className="tick">✓</tspan> {check}</text>
      </g>)}
    </> : <>
      <rect x="40" y="4" width="1090" height="96" rx="14" className="practice"/>
      <text x="62" y="34" fontWeight="700" className="faint">실습 환경 사례 · 이번 수행에서 서버를 만든 방법</text>
      <rect x="62" y="46" width="300" height="44" rx="9" className={terminalActive ? 'node n-sel' : 'zone-2'}/>
      <text x="80" y="77" fontWeight="700">교육장 Mac · 터미널</text>
      <path d="M362,68 H430" className={delivering ? 'edge e-sel' : 'edge thin'} markerEnd={commandArrow}/>
      <rect x="436" y="46" width="674" height="44" rx="9" className={delivering ? 'node n-sel' : 'zone-2'}/>
      <text x="454" y="77"><tspan fontWeight="700">OrbStack</tspan> — Linux 가상 머신 실행 · 명령 전달</text>
      <text x="1170" y="34" className="muted">과제가 요구하는 조건</text>
      <text x="1170" y="70"><tspan className="t-sel">공식</tspan> Ubuntu 22.04 LTS 또는 동등 Linux</text>
      <text x="1170" y="98" fontSize="22" className="faint sub">Mac에서는 sudo 불가 · 서버 안에서는 가능</text>
      <path d="M790,100 V138" className={delivering ? 'edge e-sel' : 'edge'} markerEnd={commandArrow}/>
      <text x="810" y="128" className="muted"><tspan className="mono">orb -m b4-lab …</tspan> 명령 전달 <tspan className="faint">(실습 환경)</tspan></text>
      <rect x="40" y="142" width="1720" height="454" rx="18" className={delivering ? 'zone-2 n-sel' : 'zone-2 frame'}/>
      <text x="66" y="180" fontSize="30" fontWeight="800">Linux 서버 <tspan className="muted" fontSize="26" fontWeight="600">· 이번 실습 Ubuntu 24.04.5 <tspan className="mono">b4-lab</tspan></tspan></text>
      <text x="1734" y="180" textAnchor="end" className="runs">● 모든 설정과 프로그램이 동작하는 곳</text>
      <rect x="66" y="194" width="1668" height="62" rx="10" className="zone-3 n-sel"/>
      <text x="86" y="235" fontWeight="800" className="t-sel">STEP 0 확인 항목</text>
      {checks.map((check, i) => {
        const x = [290, 632, 1000, 1328][i];
        return <g key={check} className="carry">
          <rect x={x} y="204" width={[330, 356, 316, 392][i]} height="42" rx="8"/>
          <text x={x + 16} y="234"><tspan className="tick">✓</tspan> {check}</text>
        </g>;
      })}
    </>}
    {acts.map(({ id: part, title, start, end }, index) => {
      const first = Math.max(start, 1);
      const x = narrow ? 18 : 66 + index * 422;
      const y = narrow ? [453, 694, 833, 1023][index] : 270;
      const width = narrow ? 292 : index === 3 ? 402 : 406;
      const inset = narrow ? 8 : 20;
      const active = !selected || selected.some(step => step >= first && step <= end);
      return <g key={part} data-zone={part} data-zone-active={active} className={active ? undefined : 'quiet'}>
        <rect x={x} y={y} width={width} height={narrow ? 34 + (end - first + 1) * 51 : 316} rx="14" className="zone-3 zone-fill"/>
        <text x={x + inset} y={y + (narrow ? 23 : 32)} className="faint" fontWeight="800">{title} · STEP {first}~{end}</text>
        {items.slice(first - 1, end).map(({ label: name, mono }, i) => {
          const step = first + i;
          const selectedStep = selected?.includes(step) === true;
          const highlighted = completed && selectedStep;
          const top = y + (narrow ? 33 + i * 51 : 46 + i * 66);
          const prefix = x + (narrow ? 16 : 38);
          const baseline = top + (narrow ? 27 : 39);
          return <g key={name} data-server-step={step} data-highlighted={highlighted || undefined}
            className={completed ? active ? 'carry' : 'carry quiet' : 'later'}>
            <rect x={x + inset} y={top} width={width - inset * 2} height={narrow ? 43 : 58} rx="10"
              className={highlighted || (!completed && selectedStep) ? 'b41-step-highlight' : undefined}/>
            <text x={prefix} y={baseline} fontSize={narrow ? 16 : 28}>
              {completed && <tspan className="tick">✓ </tspan>}<tspan className={mono ? 'mono' : undefined}>{name}</tspan>
            </text>
            <text x={x + width - (narrow ? 18 : 38)} y={baseline} textAnchor="end" className="tag">{completed ? intro.stepTypes[step] : `STEP ${step}`}</text>
          </g>;
        })}
      </g>;
    })}
    {!completed && (narrow
      ? <text x="26" y="1178" className="muted">점선: 이후 단계에서 구성</text>
      : <text x="1352" y="530" className="muted">점선: 이후 단계에서 구성</text>)}
  </svg>;
}
