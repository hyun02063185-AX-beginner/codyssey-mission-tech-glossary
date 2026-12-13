import { EnvironmentDiagram, StaticScene } from './SetupDiagrams';

const description = '설정 파일의 값은 실행용 셸이 환경변수로 만들어 Agent에 전달합니다. monitor.sh는 파일을 직접 읽습니다.';

export default function Scene06() {
  return <StaticScene hint="정적 관계도 — 값이 잘못되었을 때의 결과는 STEP 6의 시작 점검에서 확인">
    <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 427" preserveAspectRatio="xMidYMid meet" role="img"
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
      <text x="28.4" y="27" fontSize="18" fontWeight="700" className="faint">이전 단계</text>
      <g className="carry" fontSize="18">
        <rect x="139.4" y="7.1" width="284.4" height="29.9" rx="5.7"/><text x="150.8" y="28.4"><tspan className="tick">✓</tspan> STEP 2 · 15034번 포트 허용</text>
        <rect x="432.4" y="7.1" width="241.8" height="29.9" rx="5.7"/><text x="443.7" y="28.4"><tspan className="tick">✓</tspan> STEP 3 · 사용자 · 그룹</text>
        <rect x="682.7" y="7.1" width="312.9" height="29.9" rx="5.7"/><text x="694" y="28.4"><tspan className="tick">✓</tspan> STEP 4 · 디렉터리 3곳 권한</text>
      </g>

      {/* 읽어 가는 쪽 */}
      <text x="28.4" y="74" fontSize="18" fontWeight="800" className="faint">설정 파일을 사용하는 프로그램</text>
      <rect x="28.4" y="83.9" width="284.4" height="106.7" rx="8.5" className="node"/>
      <text x="44.1" y="113.8" fontSize="23" fontWeight="800">제공 Agent</text>
      <text x="298.7" y="113.8" fontSize="18" textAnchor="end" className="muted">→ STEP 6</text>
      <text x="44.1" y="142.2" fontSize="18"><tspan className="k-sel">공식</tspan> 코드를 수정하지 않음</text>
      <text x="44.1" y="170.7" fontSize="18" className="muted">실행용 셸이 읽어 환경변수로 전달</text>
      <g className="later">
        <rect x="28.4" y="213.3" width="284.4" height="74" rx="8.5"/>
        <text x="44.1" y="243.2" fontSize="23" fontWeight="800" className="mono">monitor.sh</text>
        <text x="44.1" y="271.6" fontSize="18" className="tag">스크립트가 직접 읽음 · STEP 7·10</text>
      </g>
      <path d="M369.8,136.5 H317.2" className="edge e-sel" markerEnd="url(#s5-6-ars)"/>
      <path d="M369.8,250.3 H317.2" className="edge dash" markerEnd="url(#s5-6-ar)"/>

      {/* 설정 파일 (이번 STEP) */}
      <rect x="369.8" y="54" width="426.7" height="294.4" rx="10" className="zone-3 n-sel"/>
      <text x="386.8" y="82.5" fontSize="22" fontWeight="800" className="mono">/etc/default/agent-app</text>
      <text x="386.8" y="106.7" fontSize="17" className="muted">설정 파일 1개 · 설계 · 설정 S4</text>
      <g fontSize="22" className="mono">
        <rect x="386.8" y="118" width="392.5" height="38.4" rx="5.7" className="node"/><text className="mono" x="401.1" y="144.4">AGENT_HOME</text>
        <rect x="386.8" y="163.6" width="392.5" height="38.4" rx="5.7" className="node"/><text className="mono" x="401.1" y="189.9">AGENT_PORT</text>
        <rect x="386.8" y="209.1" width="392.5" height="38.4" rx="5.7" className="node"/><text className="mono" x="401.1" y="235.4">AGENT_UPLOAD_DIR</text>
        <rect x="386.8" y="254.6" width="392.5" height="38.4" rx="5.7" className="node"/><text className="mono" x="401.1" y="280.9">AGENT_KEY_PATH</text>
        <rect x="386.8" y="300.1" width="392.5" height="38.4" rx="5.7" className="node"/><text className="mono" x="401.1" y="326.4">AGENT_LOG_DIR</text>
      </g>
      <text x="779.4" y="82.5" fontSize="18" textAnchor="end" className="k-sel">공식 5개</text>

      {/* 가리키는 곳: 앞 STEP에서 만든 것 */}
      <g className="edge">
        <path d="M779.4,137.2 H857.6"/><path d="M779.4,182.8 H857.6"/><path d="M779.4,228.3 H857.6"/>
        <path d="M779.4,273.8 H857.6"/><path d="M779.4,319.3 H857.6"/>
      </g>
      <g className="arrow-head">
        <path d="M853.3,132.3 L861.9,137.2 L853.3,142.2 z"/><path d="M853.3,177.8 L861.9,182.8 L853.3,187.7 z"/><path d="M853.3,223.3 L861.9,228.3 L853.3,233.2 z"/>
        <path d="M853.3,268.8 L861.9,273.8 L853.3,278.8 z"/><path d="M853.3,314.3 L861.9,319.3 L853.3,324.3 z"/>
      </g>
      <text x="867.6" y="74" fontSize="18" fontWeight="800" className="faint">값이 가리키는 대상 — 이전 단계에서 구성</text>
      <g className="carry" fontSize="18">
        <rect x="867.6" y="118" width="384" height="38.4" rx="5.7"/><text x="880.4" y="144.4"><tspan className="tick">✓</tspan> <tspan className="mono">/opt/agent-app</tspan> 기본 디렉터리</text>
        <rect x="867.6" y="163.6" width="384" height="38.4" rx="5.7"/><text x="880.4" y="189.9"><tspan className="tick">✓</tspan> <tspan className="mono">15034</tspan>번 포트 · STEP 2</text>
        <rect x="867.6" y="209.1" width="384" height="38.4" rx="5.7"/><text x="880.4" y="235.4"><tspan className="tick">✓</tspan> <tspan className="mono">upload_files</tspan> · STEP 4</text>
        <rect x="867.6" y="254.6" width="384" height="38.4" rx="5.7"/><text x="880.4" y="280.9"><tspan className="tick">✓</tspan> <tspan className="mono">api_keys</tspan> 디렉터리 · STEP 4</text>
        <rect x="867.6" y="300.1" width="384" height="38.4" rx="5.7"/><text x="880.4" y="326.4"><tspan className="tick">✓</tspan> <tspan className="mono">/var/log/agent-app</tspan> · STEP 4</text>
      </g>

      {/* 키 경로 차이 */}
      <rect x="369.8" y="357" width="881.8" height="31.3" rx="5.7" className="res-pe"/>
      <text x="384" y="379" fontSize="18"><tspan className="res-pe-t mono">AGENT_KEY_PATH</tspan> 디렉터리 경로를 전달 · 과제의 파일 경로와 다름 → STEP 6에서 확인</text>

      {/* 직접 읽는 이유 */}
      <text x="28.4" y="416.7" fontSize="18" className="muted">설정 파일의 값은 로그인할 때 자동으로 설정되지 않음 — 실행할 때 읽어야 환경변수가 됨(설계) → STEP 10</text>
    </svg>
    <EnvironmentDiagram description={description}/>
  </StaticScene>;
}
