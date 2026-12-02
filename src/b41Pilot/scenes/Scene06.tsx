import { EnvironmentDiagram, StaticScene } from './SetupDiagrams';

const description = '설정 파일의 값은 실행용 셸이 환경변수로 만들어 Agent에 전달합니다. monitor.sh는 파일을 직접 읽습니다.';

export default function Scene06() {
  return <StaticScene hint="정적 관계도 — 값이 잘못되었을 때의 결과는 STEP 6의 시작 점검에서 확인">
    <svg className="b41-diagram b41-wide" viewBox="0 0 1800 600" preserveAspectRatio="xMidYMid meet" role="img"
         aria-label={description}>
      <defs>
        <marker id="s5-6-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head"/>
        </marker>
        <marker id="s5-6-ars" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head sel"/>
        </marker>
      </defs>

      {/* 이어받은 것 */}
      <text x="40" y="38" fontSize="26" fontWeight="700" className="faint">이전 단계</text>
      <g className="carry" fontSize="26">
        <rect x="196" y="10" width="400" height="42" rx="8"/><text x="212" y="40"><tspan className="tick">✓</tspan> STEP 2 · 15034번 포트 허용</text>
        <rect x="608" y="10" width="340" height="42" rx="8"/><text x="624" y="40"><tspan className="tick">✓</tspan> STEP 3 · 사용자 · 그룹</text>
        <rect x="960" y="10" width="440" height="42" rx="8"/><text x="976" y="40"><tspan className="tick">✓</tspan> STEP 4 · 디렉터리 3곳 권한</text>
      </g>

      {/* 읽어 가는 쪽 */}
      <text x="40" y="104" fontSize="26" fontWeight="800" className="faint">설정 파일을 사용하는 프로그램</text>
      <rect x="40" y="118" width="400" height="150" rx="12" className="node"/>
      <text x="62" y="160" fontSize="30" fontWeight="800">제공 Agent</text>
      <text x="420" y="160" fontSize="26" textAnchor="end" className="muted">→ STEP 6</text>
      <text x="62" y="200" fontSize="26"><tspan className="k-sel">공식</tspan> 코드를 수정하지 않음</text>
      <text x="62" y="240" fontSize="26" className="muted">실행용 셸이 읽어 환경변수로 전달</text>
      <g className="later">
        <rect x="40" y="300" width="400" height="104" rx="12"/>
        <text x="62" y="342" fontSize="30" fontWeight="800" className="mono">monitor.sh</text>
        <text x="62" y="382" fontSize="26" className="tag">스크립트가 직접 읽음 · STEP 7·10</text>
      </g>
      <path d="M520,192 H446" className="edge e-sel" markerEnd="url(#s5-6-ars)"/>
      <path d="M520,352 H446" className="edge dash" markerEnd="url(#s5-6-ar)"/>

      {/* 설정 파일 (이번 STEP) */}
      <rect x="520" y="76" width="600" height="414" rx="14" className="zone-3 n-sel"/>
      <text x="544" y="116" fontSize="28" fontWeight="800" className="mono">/etc/default/agent-app</text>
      <text x="544" y="150" fontSize="26" className="muted">설정 파일 1개 · 설계 · 설정 S4</text>
      <g fontSize="28" className="mono">
        <rect x="544" y="166" width="552" height="54" rx="8" className="node"/><text className="mono" x="564" y="203">AGENT_HOME</text>
        <rect x="544" y="230" width="552" height="54" rx="8" className="node"/><text className="mono" x="564" y="267">AGENT_PORT</text>
        <rect x="544" y="294" width="552" height="54" rx="8" className="node"/><text className="mono" x="564" y="331">AGENT_UPLOAD_DIR</text>
        <rect x="544" y="358" width="552" height="54" rx="8" className="node"/><text className="mono" x="564" y="395">AGENT_KEY_PATH</text>
        <rect x="544" y="422" width="552" height="54" rx="8" className="node"/><text className="mono" x="564" y="459">AGENT_LOG_DIR</text>
      </g>
      <text x="1096" y="116" fontSize="26" textAnchor="end" className="k-sel">공식 5개</text>

      {/* 가리키는 곳: 앞 STEP에서 만든 것 */}
      <g className="edge">
        <path d="M1096,193 H1206"/><path d="M1096,257 H1206"/><path d="M1096,321 H1206"/>
        <path d="M1096,385 H1206"/><path d="M1096,449 H1206"/>
      </g>
      <g className="arrow-head">
        <path d="M1200,186 L1212,193 L1200,200 z"/><path d="M1200,250 L1212,257 L1200,264 z"/><path d="M1200,314 L1212,321 L1200,328 z"/>
        <path d="M1200,378 L1212,385 L1200,392 z"/><path d="M1200,442 L1212,449 L1200,456 z"/>
      </g>
      <text x="1220" y="104" fontSize="26" fontWeight="800" className="faint">값이 가리키는 대상 — 이전 단계에서 구성</text>
      <g className="carry" fontSize="27">
        <rect x="1220" y="166" width="540" height="54" rx="8"/><text x="1238" y="203"><tspan className="tick">✓</tspan> <tspan className="mono">/opt/agent-app</tspan> 기본 디렉터리</text>
        <rect x="1220" y="230" width="540" height="54" rx="8"/><text x="1238" y="267"><tspan className="tick">✓</tspan> <tspan className="mono">15034</tspan>번 포트 · STEP 2</text>
        <rect x="1220" y="294" width="540" height="54" rx="8"/><text x="1238" y="331"><tspan className="tick">✓</tspan> <tspan className="mono">upload_files</tspan> · STEP 4</text>
        <rect x="1220" y="358" width="540" height="54" rx="8"/><text x="1238" y="395"><tspan className="tick">✓</tspan> <tspan className="mono">api_keys</tspan> 디렉터리 · STEP 4</text>
        <rect x="1220" y="422" width="540" height="54" rx="8"/><text x="1238" y="459"><tspan className="tick">✓</tspan> <tspan className="mono">/var/log/agent-app</tspan> · STEP 4</text>
      </g>

      {/* 키 경로 차이 */}
      <rect x="520" y="502" width="1240" height="44" rx="8" className="res-pe"/>
      <text x="540" y="533" fontSize="26"><tspan className="res-pe-t mono">AGENT_KEY_PATH</tspan> 키 값이 아니라 디렉터리 경로를 전달 · 과제 설명(파일 경로)과 다름 → STEP 6에서 확인</text>

      {/* 직접 읽는 이유 */}
      <text x="40" y="586" fontSize="26" className="muted">설정 파일의 값은 로그인할 때 자동으로 설정되지 않음 — 실행할 때 읽어야 환경변수가 됨(설계) → STEP 10</text>
    </svg>
    <EnvironmentDiagram description={description}/>
  </StaticScene>;
}
