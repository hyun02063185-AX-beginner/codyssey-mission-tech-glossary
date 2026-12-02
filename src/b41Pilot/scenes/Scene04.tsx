import { AccountsDiagram, StaticScene } from './SetupDiagrams';

const description = '일반 사용자 계정 세 개가 두 그룹에 속합니다. agent-admin은 운영, agent-dev는 monitor.sh 개발, agent-test는 제한된 권한 검증을 맡습니다. agent-common에는 세 계정이 모두 속하고, agent-core에는 admin과 dev가 속합니다. 디렉터리 권한은 STEP 4에서 설정합니다.';

export default function Scene04() {
  return <StaticScene hint="정적 관계도 — 소속은 하나로 정해져 있어 조작 없음">
    <svg className="b41-diagram b41-wide" viewBox="0 0 1800 600" preserveAspectRatio="xMidYMid meet" role="img"
         aria-label={description}>
      <defs>
        <marker id="s5-4-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head"/>
        </marker>
      </defs>

      {/* 이어받은 것 */}
      <text x="40" y="38" fontSize="26" fontWeight="700" className="faint">이전 단계</text>
      <g className="carry" fontSize="26">
        <rect x="196" y="10" width="300" height="42" rx="8"/><text x="212" y="40"><tspan className="tick">✓</tspan> STEP 0 · Linux 서버</text>
        <rect x="508" y="10" width="440" height="42" rx="8"/><text x="524" y="40"><tspan className="tick">✓</tspan> STEP 1 · SSH 20022 · root 차단</text>
        <rect x="960" y="10" width="440" height="42" rx="8"/><text x="976" y="40"><tspan className="tick">✓</tspan> STEP 2 · 방화벽 20022·15034 허용</text>
      </g>

      {/* root: 범위 밖 */}
      <g className="aside">
        <rect x="40" y="82" width="600" height="74" rx="12" className="practice"/>
        <text x="62" y="128" fontSize="28" fontWeight="700">root <tspan fontSize="26" fontWeight="400">— 일상 작업에 사용하지 않음</tspan></text>
      </g>

      {/* 계정 (이번 STEP) */}
      <text x="40" y="200" fontSize="26" fontWeight="800" className="faint">일반 사용자 계정 3 <tspan fontWeight="400">· sudo 권한 없음(설계)</tspan></text>
      <rect x="40" y="214" width="600" height="104" rx="12" className="node n-sel"/>
      <text x="62" y="256" fontSize="30" fontWeight="800" className="mono">agent-admin</text>
      <text x="618" y="256" fontSize="26" textAnchor="end" className="muted">운영 · Agent·점검 실행</text>
      <text x="62" y="296" fontSize="26" className="muted">예외: <tspan className="mono">ufw status</tspan> 조회만 허용 → STEP 8</text>
      <rect x="40" y="332" width="600" height="80" rx="12" className="node n-sel"/>
      <text x="62" y="382" fontSize="30" fontWeight="800" className="mono">agent-dev</text>
      <text x="618" y="382" fontSize="26" textAnchor="end" className="muted">개발 · <tspan className="mono">monitor.sh</tspan> 수정</text>
      <rect x="40" y="426" width="600" height="80" rx="12" className="node n-sel"/>
      <text x="62" y="476" fontSize="30" fontWeight="800" className="mono">agent-test</text>
      <text x="618" y="476" fontSize="26" textAnchor="end" className="muted">권한 검증 · 제한된 접근</text>

      {/* 소속선 */}
      <g className="edge e-sel" style={{ strokeWidth: 4 }}>
        <path d="M640,252 C720,252 740,296 820,296"/>
        <path d="M640,272 C720,272 740,456 820,456"/>
        <path d="M640,372 C720,372 740,306 820,306"/>
        <path d="M640,382 C720,382 740,466 820,466"/>
        <path d="M640,466 C720,466 740,316 820,316"/>
      </g>

      {/* 그룹 (이번 STEP) */}
      <text x="820" y="200" fontSize="26" fontWeight="800" className="faint">그룹 2 · 공식 · 실측 S3-A</text>
      <rect x="820" y="250" width="420" height="104" rx="12" className="node n-sel"/>
      <text x="842" y="292" fontSize="30" fontWeight="800" className="mono">agent-common</text>
      <text x="842" y="332" fontSize="26" className="muted">admin · dev · test</text>
      <rect x="820" y="410" width="420" height="104" rx="12" className="node n-sel"/>
      <text x="842" y="452" fontSize="30" fontWeight="800" className="mono">agent-core</text>
      <text x="842" y="492" fontSize="26" className="muted">admin · dev</text>

      {/* 디렉터리 접근 권한 */}
      <path d="M1240,302 H1300" className="edge dash thin"/>
      <path d="M1240,462 H1300" className="edge dash thin"/>
      <text x="1320" y="200" fontSize="26" fontWeight="800" className="faint">STEP 4에서 — 디렉터리 접근 권한 설정</text>
      <g className="later" fontSize="28">
        <rect x="1320" y="214" width="440" height="70" rx="12"/><text x="1342" y="259" className="mono">upload_files</text>
        <rect x="1320" y="298" width="440" height="70" rx="12"/><text x="1342" y="343" className="mono">api_keys</text>
        <rect x="1320" y="382" width="440" height="70" rx="12"/><text x="1342" y="427" className="mono">/var/log/agent-app</text>
        <text x="1320" y="496" fontSize="26" className="tag">그룹별 접근 권한은 아직 정하지 않음</text>
      </g>

      {/* 다음에 쓰이는 곳 */}
      <g className="later">
        <rect x="40" y="530" width="1200" height="60" rx="12"/>
        <text x="62" y="570" fontSize="26">Agent는 일반 사용자 계정으로 실행(공식) → STEP 6 · <tspan className="mono">agent-admin</tspan> 계정의 cron이 점검 실행 → STEP 10</text>
      </g>
    </svg>
    <AccountsDiagram description={description}/>
  </StaticScene>;
}
