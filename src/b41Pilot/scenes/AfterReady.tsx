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
  return <div className="b41v-after-ready" data-after-ready={ready}>
    <div className="b41v-after-head b41v-wide">
      <span className="story-role-key">READY 이후 제공 Agent의 동작 (동시에 수행) <span className="story-role-sub">— 개념도 · 시간별 실측값이 아님</span></span>
      <span className="story-role-evidence">근거 · Agent 실행 기록 작업 17 · 실행 출력 S5-A</span>
    </div>
    <ol className="b41v-after b41v-wide" data-ready={ready} aria-label={label}>
      <li><span className="story-role-key">① 연결 대기</span><span className="story-role-code-key">0.0.0.0:15034 LISTEN</span>
        <span className="story-role-sub">TCP 연결을 받을 준비</span><span className="story-role-evidence">실측 S5-B</span></li>
      <li><span className="story-role-key">② Worker 시작</span><span className="story-role-code-key story-token">Agent Worker Started</span>
        <span className="story-role-sub">Ubuntu 내부에서 부하 생성</span><span className="story-role-evidence">실행 출력 S5-A</span></li>
      <li><span className="story-role-key">③ 내부 메모리·CPU 부하 순환</span><span className="story-role-code-key story-token">Cycle: 0 → 256MB/Lv10 → 0</span>
        <svg viewBox="0 0 300 56" preserveAspectRatio="none" className="wave" aria-hidden="true"><path d={wave(0, 300, 53, 7)}/></svg></li>
      <li><span className="story-role-key">④ 자체 실행 기록</span><span className="story-role-code-key story-token">agent_app.log</span>
        <span className="story-role-sub">Agent가 직접 기록</span><span className="story-role-sub">monitor.log와 별개</span></li>
    </ol>
    <svg className="b41v-svg b41v-aux b41v-narrow" viewBox="0 0 328 352" role="img" aria-label={label} fontSize="14">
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
        <text x="17" y="168" fontSize="16" fontWeight="800">③ 내부 메모리·CPU 부하 순환</text>
        <text x="17" y="188" className="mono muted">Cycle: 0 → 256MB/Lv10 → 0</text>
        <path d={wave(22, 306, 256, 198)} className={ready ? 'edge e-sel' : 'edge'}/>

        <rect x="6" y="274" width="316" height="72" rx="9" className="node"/>
        <text x="17" y="296" fontSize="16" fontWeight="800">④ 자체 실행 기록</text>
        <text x="17" y="316" className="mono">agent_app.log</text>
        <text x="17" y="336" className="muted">Agent가 직접 기록 · monitor.log와 별개</text>
      </g>
    </svg>
  </div>;
}
