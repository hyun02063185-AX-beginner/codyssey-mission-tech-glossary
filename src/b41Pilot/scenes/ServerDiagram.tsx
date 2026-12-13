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
  return <svg className={`b41v-svg ${narrow ? 'b41v-narrow' : 'b41v-wide'}`} role="img" aria-label={label}
    viewBox={narrow ? '0 0 328 1207' : '0 0 1280 428'} preserveAspectRatio="xMidYMin meet" fontSize={narrow ? 14 : 18}>
    <ArrowMarkers id={id} size={narrow ? 8 : 14}/>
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
      <rect x="28.4" y="2.8" width="775.1" height="68.3" rx="10" className="practice"/>
      <text x="44.1" y="24.2" fontWeight="700" className="faint">실습 환경 사례 · 이번 수행에서 서버를 만든 방법</text>
      <rect x="44.1" y="32.7" width="213.3" height="31.3" rx="6.4" className={terminalActive ? 'node n-sel' : 'zone-2'}/>
      <text x="56.9" y="54.8" fontWeight="700">교육장 Mac · 터미널</text>
      <path d="M257.4,48.4 H305.8" className={delivering ? 'edge e-sel' : 'edge thin'} markerEnd={commandArrow}/>
      <rect x="310" y="32.7" width="479.3" height="31.3" rx="6.4" className={delivering ? 'node n-sel' : 'zone-2'}/>
      <text x="322.8" y="54.8"><tspan fontWeight="700">OrbStack</tspan> — Linux 가상 머신 실행 · 명령 전달</text>
      <text x="832" y="24.2" className="muted">과제가 요구하는 조건</text>
      <text x="832" y="49.8"><tspan className="t-sel">공식</tspan> Ubuntu 22.04 LTS 또는 동등 Linux</text>
      <text x="832" y="69.7" fontSize="16" className="faint sub">Mac에서는 sudo 불가 · 서버 안에서는 가능</text>
      <path d="M561.8,71.1 V98.1" className={delivering ? 'edge e-sel' : 'edge'} markerEnd={commandArrow}/>
      <text x="576" y="91" className="muted"><tspan className="mono">orb -m b4-lab …</tspan> 명령 전달 <tspan className="faint">(실습 환경)</tspan></text>
      <rect x="28.4" y="101" width="1223.1" height="322.8" rx="12.8" className={delivering ? 'zone-2 n-sel' : 'zone-2 frame'}/>
      <text x="46.9" y="128" fontSize="23" fontWeight="800">Linux 서버 <tspan className="muted" fontSize="18" fontWeight="600">· 이번 실습 Ubuntu 24.04.5 <tspan className="mono">b4-lab</tspan></tspan></text>
      <text x="1233.1" y="128" textAnchor="end" className="runs">● 모든 설정과 프로그램이 동작하는 곳</text>
      <rect x="46.9" y="138" width="1186.1" height="44.1" rx="7.1" className="zone-3 n-sel"/>
      <text x="61.2" y="167.1" fontWeight="800" className="t-sel">STEP 0 확인 항목</text>
      {checks.map((check, i) => {
        const x = [206, 449, 711, 944][i];
        return <g key={check} className="carry">
          <rect x={x} y="145.1" width={[235, 253, 225, 279][i]} height="29.9" rx="5.7"/>
          <text x={x + 11} y="166.4"><tspan className="tick">✓</tspan> {check}</text>
        </g>;
      })}
    </>}
    {acts.map(({ id: part, title, start, end }, index) => {
      const first = Math.max(start, 1);
      const x = narrow ? 18 : 47 + index * 300;
      const y = narrow ? [453, 694, 833, 1023][index] : 192;
      const width = narrow ? 292 : index === 3 ? 286 : 289;
      const inset = narrow ? 8 : 14;
      const active = !selected || selected.some(step => step >= first && step <= end);
      return <g key={part} data-zone={part} data-zone-active={active} className={active ? undefined : 'quiet'}>
        <rect x={x} y={y} width={width} height={narrow ? 34 + (end - first + 1) * 51 : 225} rx="14" className="zone-3 zone-fill"/>
        <text x={x + inset} y={y + (narrow ? 23 : 23)} className="faint" fontWeight="800">{title} · STEP {first}~{end}</text>
        {items.slice(first - 1, end).map(({ label: name, mono }, i) => {
          const step = first + i;
          const selectedStep = selected?.includes(step) === true;
          const highlighted = completed && selectedStep;
          const top = y + (narrow ? 33 + i * 51 : 33 + i * 47);
          const prefix = x + (narrow ? 16 : 22);
          const baseline = top + (narrow ? 27 : 28);
          return <g key={name} data-server-step={step} data-highlighted={highlighted || undefined}
            className={completed ? active ? 'carry' : 'carry quiet' : 'later'}>
            <rect x={x + inset} y={top} width={width - inset * 2} height={narrow ? 43 : 41} rx="10"
              className={highlighted || (!completed && selectedStep) ? 'b41v-step-highlight' : undefined}/>
            <text x={prefix} y={baseline} fontSize={narrow ? 16 : mono ? 22 : 23}>
              {completed && <tspan className="tick">✓ </tspan>}<tspan className={mono ? 'mono' : undefined}>{name}</tspan>
            </text>
            <text x={x + width - (narrow ? 18 : 24)} y={baseline} textAnchor="end" className="tag">{completed ? intro.stepTypes[step] : `STEP ${step}`}</text>
          </g>;
        })}
      </g>;
    })}
    {!completed && (narrow
      ? <text x="26" y="1178" className="muted">점선: 이후 단계에서 구성</text>
      : <text x="962" y="377" className="muted">점선: 이후 단계에서 구성</text>)}
  </svg>;
}
