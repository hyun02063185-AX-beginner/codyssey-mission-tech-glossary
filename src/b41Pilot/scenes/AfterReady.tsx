import { useId } from 'react';
import { Arrow, ArrowMarkers } from './SceneDiagramParts';

const label = 'READY 이후 제공 Agent의 동작 개념도. 15034번 포트 연결 대기, Worker 시작, 메모리와 CPU 부하를 0에서 256MB/Lv10까지 올렸다 내리는 순환, agent_app.log 자체 기록. 시간별 실측값이 아닙니다.';

// Stepped up-and-down outline: a concept of "Cycle: 0 -> 256MB/Lv10 -> 0", not measured data.
function wave(x0: number, x1: number, base: number, top: number, levels = 5, cycles = 2) {
  const segments = cycles * levels * 2 + 1;
  const width = (x1 - x0) / segments;
  let x = x0 + width;
  let d = `M${x0},${base} H${x.toFixed(1)}`;
  for (let c = 0; c < cycles; c += 1) {
    const heights = [...Array.from({ length: levels }, (_, i) => i + 1), ...Array.from({ length: levels }, (_, i) => levels - 1 - i)];
    for (const level of heights) {
      x += width;
      d += ` V${(base - ((base - top) * level) / levels).toFixed(1)} H${x.toFixed(1)}`;
    }
  }
  return d;
}

export default function AfterReady({ ready }: { ready: boolean }) {
  const id = useId();
  return <div className="b41-after-ready" data-after-ready={ready}>
    <svg className="b41-diagram b41-aux b41-wide" viewBox="0 0 1800 250" role="img" aria-label={label}>
      <ArrowMarkers id={id} size={20}/>
      <text x="10" y="30" fontSize="28" fontWeight="800">READY 이후 제공 Agent의 동작 <tspan className="muted" fontWeight="400">— 개념도 · 시간별 실측값이 아님</tspan></text>
      <text x="1790" y="30" fontSize="28" textAnchor="end" className="faint">근거 · Agent 실행 기록 작업 17 · 실행 출력 S5-A</text>
      <g className={ready ? undefined : 'quiet'}>
        <rect x="10" y="50" width="400" height="190" rx="14" className="node"/>
        <text x="32" y="96" fontSize="32" fontWeight="800">① 연결 대기</text>
        <text x="32" y="146" fontSize="28" className="mono">0.0.0.0:15034 LISTEN</text>
        <text x="32" y="190" fontSize="28" className="muted">외부 연결을 받을 준비</text>
        <text x="32" y="226" fontSize="28" className="faint">실측 S5-B</text>
        <Arrow id={id} path="M410,145 H436" selected={ready}/>

        <rect x="440" y="50" width="400" height="190" rx="14" className="node"/>
        <text x="462" y="96" fontSize="32" fontWeight="800">② Worker 시작</text>
        <text x="462" y="146" fontSize="28" className="mono">Agent Worker Started</text>
        <text x="462" y="190" fontSize="28" className="muted">내부 구현은 확인하지 않음</text>
        <text x="462" y="226" fontSize="28" className="faint">실행 출력 S5-A</text>
        <Arrow id={id} path="M840,145 H866" selected={ready}/>

        <rect x="870" y="50" width="520" height="190" rx="14" className="node"/>
        <text x="892" y="96" fontSize="32" fontWeight="800">③ 메모리·CPU 부하 순환</text>
        <text x="892" y="136" fontSize="28" className="mono muted">Cycle: 0 → 256MB/Lv10 → 0</text>
        <path d={wave(900, 1364, 226, 154)} className={ready ? 'edge e-sel' : 'edge'}/>

        <rect x="1420" y="50" width="370" height="190" rx="14" className="node"/>
        <text x="1442" y="96" fontSize="32" fontWeight="800">④ 자체 로그 기록</text>
        <text x="1442" y="146" fontSize="28" className="mono">agent_app.log</text>
        <text x="1442" y="190" fontSize="28" className="muted">Agent가 직접 기록</text>
        <text x="1442" y="226" fontSize="28" className="faint">monitor.log와 별개</text>
      </g>
    </svg>
    <svg className="b41-diagram b41-aux b41-narrow" viewBox="0 0 328 352" role="img" aria-label={label} fontSize="14">
      <ArrowMarkers id={id + 'n'} size={8}/>
      <text x="6" y="16" fontWeight="800">READY 이후 Agent의 동작 <tspan className="muted" fontWeight="400">· 개념도(실측값 아님)</tspan></text>
      <g className={ready ? undefined : 'quiet'}>
        <rect x="6" y="26" width="316" height="52" rx="9" className="node"/>
        <text x="17" y="48" fontSize="16" fontWeight="800">① 연결 대기</text>
        <text x="17" y="68" className="mono">0.0.0.0:15034 LISTEN</text>
        <text x="311" y="68" textAnchor="end" className="faint">실측 S5-B</text>

        <rect x="6" y="86" width="316" height="52" rx="9" className="node"/>
        <text x="17" y="108" fontSize="16" fontWeight="800">② Worker 시작</text>
        <text x="17" y="128" className="mono">Agent Worker Started</text>
        <text x="311" y="108" textAnchor="end" className="faint">실행 출력 S5-A</text>

        <rect x="6" y="146" width="316" height="120" rx="9" className="node"/>
        <text x="17" y="168" fontSize="16" fontWeight="800">③ 메모리·CPU 부하 순환</text>
        <text x="17" y="188" className="mono muted">Cycle: 0 → 256MB/Lv10 → 0</text>
        <path d={wave(22, 306, 256, 198)} className={ready ? 'edge e-sel' : 'edge'}/>

        <rect x="6" y="274" width="316" height="72" rx="9" className="node"/>
        <text x="17" y="296" fontSize="16" fontWeight="800">④ 자체 로그 기록</text>
        <text x="17" y="316" className="mono">agent_app.log</text>
        <text x="17" y="336" className="muted">Agent가 직접 기록 · monitor.log와 별개</text>
      </g>
    </svg>
  </div>;
}
