import { AccountsDiagram, StaticScene } from './SetupDiagrams';

const description = '일반 사용자 계정 세 개가 두 그룹에 속합니다. agent-admin은 운영, agent-dev는 monitor.sh 개발, agent-test는 제한된 권한 검증을 맡습니다. agent-common에는 세 계정이 모두 속하고, agent-core에는 admin과 dev가 속합니다. 디렉터리 권한은 STEP 4에서 설정합니다.';

export default function Scene04() {
  return <><StaticScene hint="정적 관계도 — 소속은 하나로 정해져 있어 조작 없음">
    <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 427" preserveAspectRatio="xMidYMid meet" role="img"
         aria-label={description}>
      <defs>
        <marker id="s5-4-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head"/>
        </marker>
      </defs>

      {/* 이어받은 것 */}
      <text x="28.4" y="27" fontSize="18" fontWeight="700" className="faint">외부 접속</text>
      <g className="carry" fontSize="18">
        <rect x="139.4" y="7.1" width="213.3" height="29.9" rx="5.7"/><text x="150.8" y="28.4"><tspan className="tick">✓</tspan> STEP 0 · Linux 서버</text>
        <rect x="361.2" y="7.1" width="312.9" height="29.9" rx="5.7"/><text x="372.6" y="28.4"><tspan className="tick">✓</tspan> STEP 1 · SSH 20022 · root 차단</text>
        <rect x="682.7" y="7.1" width="312.9" height="29.9" rx="5.7"/><text x="694" y="28.4"><tspan className="tick">✓</tspan> STEP 2 · 방화벽 20022·15034 허용</text>
      </g>

      {/* root: 범위 밖 */}
      <g className="aside">
        <rect x="28.4" y="58.3" width="426.7" height="52.6" rx="8.5" className="practice"/>
        <text x="44.1" y="91" fontSize="18" fontWeight="700">root <tspan fontSize="18" fontWeight="400">— 일상 작업에 사용하지 않음</tspan></text>
      </g>

      {/* 계정 (이번 STEP) */}
      <text x="583.1" y="91" fontSize="18" className="t-sel">외부 접속 설정 완료 → 서버 내부 계정 구성</text>
      <text x="28.4" y="142.2" fontSize="18" fontWeight="800" className="faint">일반 사용자 계정 3 <tspan fontWeight="400">· sudo 권한 없음(설계)</tspan></text>
      <rect x="28.4" y="152.2" width="426.7" height="74" rx="8.5" className="node n-sel"/>
      <text x="44.1" y="182" fontSize="22" fontWeight="800" className="mono">agent-admin</text>
      <text x="439.5" y="182" fontSize="18" textAnchor="end" className="muted">운영 · Agent·점검 실행</text>
      <text x="44.1" y="210.5" fontSize="18" className="muted">자체 설계: <tspan className="mono">ufw status</tspan> 조회만 허용</text>
      <rect x="28.4" y="236.1" width="426.7" height="56.9" rx="8.5" className="node n-sel"/>
      <text x="44.1" y="271.6" fontSize="23" fontWeight="800" className="mono">agent-dev</text>
      <text x="439.5" y="271.6" fontSize="18" textAnchor="end" className="muted">개발 · <tspan className="mono">monitor.sh</tspan> 수정</text>
      <rect x="28.4" y="302.9" width="426.7" height="56.9" rx="8.5" className="node n-sel"/>
      <text x="44.1" y="338.5" fontSize="23" fontWeight="800" className="mono">agent-test</text>
      <text x="439.5" y="338.5" fontSize="18" textAnchor="end" className="muted">권한 검증 · 제한된 접근</text>

      {/* 소속선 */}
      <g className="edge e-sel" style={{ strokeWidth: 4 }}>
        <path d="M455.1,179.2 C512,179.2 526.2,210.5 583.1,210.5"/>
        <path d="M455.1,193.4 C512,193.4 526.2,324.3 583.1,324.3"/>
        <path d="M455.1,264.5 C512,264.5 526.2,217.6 583.1,217.6"/>
        <path d="M455.1,271.6 C512,271.6 526.2,331.4 583.1,331.4"/>
        <path d="M455.1,331.4 C512,331.4 526.2,224.7 583.1,224.7"/>
      </g>

      {/* 그룹 (이번 STEP) */}
      <text x="583.1" y="142.2" fontSize="18" fontWeight="800" className="faint">그룹 2 · 공식 · 실측 S3-A</text>
      <rect x="583.1" y="177.8" width="298.7" height="74" rx="8.5" className="node n-sel"/>
      <text x="598.8" y="207.6" fontSize="23" fontWeight="800" className="mono">agent-common</text>
      <text x="598.8" y="236.1" fontSize="18" className="muted">admin · dev · test</text>
      <rect x="583.1" y="291.6" width="298.7" height="74" rx="8.5" className="node n-sel"/>
      <text x="598.8" y="321.4" fontSize="23" fontWeight="800" className="mono">agent-core</text>
      <text x="598.8" y="349.9" fontSize="18" className="muted">admin · dev</text>

      {/* 디렉터리 접근 권한 */}
      <path d="M881.8,214.8 H924.4" className="edge dash thin"/>
      <path d="M881.8,328.5 H924.4" className="edge dash thin"/>
      <text x="938.7" y="142.2" fontSize="18" fontWeight="800" className="faint">디렉터리 접근 권한 → STEP 4</text>
      <g className="later" fontSize="22">
        <rect x="938.7" y="152.2" width="312.9" height="49.8" rx="8.5"/><text x="954.3" y="184.2" className="mono">upload_files</text>
        <rect x="938.7" y="211.9" width="312.9" height="49.8" rx="8.5"/><text x="954.3" y="243.9" className="mono">api_keys</text>
        <rect x="938.7" y="271.6" width="312.9" height="49.8" rx="8.5"/><text x="954.3" y="303.6" className="mono">/var/log/agent-app</text>
        <text x="938.7" y="352.7" fontSize="18" className="tag">그룹별 접근 권한은 아직 정하지 않음</text>
      </g>

      {/* 다음에 쓰이는 곳 */}
      <g className="later">
        <rect x="28.4" y="376.9" width="853.3" height="42.7" rx="8.5"/>
        <text x="44.1" y="405.3" fontSize="18">Agent는 일반 사용자 계정으로 실행(공식) → STEP 6 · <tspan className="mono">agent-admin</tspan> 계정의 cron이 점검 실행 → STEP 10</text>
      </g>
    </svg>
    <AccountsDiagram description={description}/>
  </StaticScene>
  <section className="b41v-panel b41v-refine-panel" aria-label="monitor.sh 파일 권한">
    <h2 className="story-role-key">같은 그룹이어도 파일 소유자에 따라 권한이 달라집니다.</h2>
    <div className="b41v-permission-layout">
      <div className="b41v-file-identity">
        <code className="story-role-code-key">monitor.sh</code>
        <dl><dt>소유자</dt><dd><code>agent-dev</code></dd><dt>소유 그룹</dt><dd><code>agent-core</code></dd><dt>권한</dt><dd><code>750</code></dd></dl>
        <div className="b41v-mode-bits">
          <span><b>7 · rwx</b>소유자</span><span><b>5 · r-x</b>그룹</span><span><b>0 · ---</b>기타</span>
        </div>
      </div>
      <table className="b41v-permission-table">
        <thead><tr><th scope="col">계정 · 역할</th><th scope="col">읽기</th><th scope="col">수정</th><th scope="col">실행</th></tr></thead>
        <tbody>{[
          ['agent-dev', '개발 · 소유자', true, true, true],
          ['agent-admin', '운영 · core 그룹', true, false, true],
          ['agent-test', '권한 검증 · 기타', false, false, false],
        ].map(([name, role, ...permissions]) => <tr key={String(name)}>
          <th scope="row"><code>{name}</code><small>{role}</small></th>
          {permissions.map((allowed, index) => <td key={index} className={allowed ? 'b41v-text-ok' : 'b41v-text-no'}>{allowed ? '✓ 가능' : '✕ 불가'}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p className="story-role-sub">공식 요구 권한 · STEP 7에서 적용 / 제한적 sudoers(<code>ufw status</code> 조회만)은 안전한 방화벽 점검을 위한 자체 설계입니다.</p>
  </section>
  </>;
}
