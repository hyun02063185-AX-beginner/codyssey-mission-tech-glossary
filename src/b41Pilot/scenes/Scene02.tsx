import { SshDiagram, StaticScene } from './SetupDiagrams';

const description = '관리자 컴퓨터에서 20022번 SSH 서버의 배너 응답을 확인했습니다. 22번 포트에서는 연결을 대기하는 프로그램이 없으며 root 원격 로그인은 차단됩니다.';

export default function Scene02() {
  return <StaticScene hint="정적 구조도 — 결과가 하나뿐이라 조작 없음">
    <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 444" preserveAspectRatio="xMidYMid meet" role="img"
         aria-label={description}>
      <defs>
        <marker id="s5-2-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head"/>
        </marker>
        <marker id="s5-2-ars" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head sel"/>
        </marker>
        <marker id="s5-2-arn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head no"/>
        </marker>
      </defs>

      {/* 이어받은 것 */}
      <text x="28.4" y="27" fontSize="18" fontWeight="700" className="faint">이전 단계</text>
      <g className="carry" fontSize="18">
        <rect x="139.4" y="7.1" width="398.2" height="29.9" rx="5.7"/><text x="150.8" y="28.4"><tspan className="tick">✓</tspan> STEP 0 · Linux 서버 <tspan className="mono">b4-lab</tspan> (systemd · sudo)</text>
      </g>
      <text x="1251.6" y="28.4" fontSize="18" textAnchor="end" className="faint">실습용 관리 명령 <tspan className="mono">orb -m</tspan>은 미션의 SSH 접속과 별개</text>

      {/* 관리자 컴퓨터 */}
      <rect x="28.4" y="92.4" width="213.3" height="85.3" rx="8.5" className="node"/>
      <text x="44.1" y="125.2" fontSize="23" fontWeight="800">관리자 컴퓨터</text>
      <text x="44.1" y="155" fontSize="18" className="muted">이번 실습: 교육장 Mac</text>

      {/* Linux 서버 */}
      <rect x="284.4" y="51.2" width="967.1" height="388.8" rx="12.8" className="zone-2 frame"/>
      <text x="302.9" y="78.2" fontSize="18" fontWeight="800">Linux 서버 <tspan className="mono" fontWeight="600">b4-lab</tspan></text>

      {/* SSH 서버 */}
      <path d="M241.8,135.1 H308.6" className="edge e-sel" markerEnd="url(#s5-2-ars)"/>
      <rect x="312.9" y="92.4" width="298.7" height="85.3" rx="8.5" className="node n-sel"/>
      <text x="328.5" y="126.6" fontSize="23" fontWeight="800">20022 · SSH 서버</text>
      <text x="328.5" y="157.9" fontSize="18" className="muted"><tspan className="mono">sshd</tspan> 접속 대기(LISTEN) · 실측 S1</text>
      <rect x="312.9" y="186.3" width="298.7" height="31.3" rx="5.7" className="res-ok"/>
      <text x="325.7" y="209" className="u-result res-ok-t">✓ SSH 서버 응답(배너)</text>
      <text x="604" y="237" textAnchor="end" className="u-evidence muted">실측 S1·S2</text>
      <text x="312.9" y="261.8" fontSize="18" className="muted">TCP 연결·배너 확인 → 사용자 인증은 별도</text>

      {/* 기본 포트 */}
      <path d="M135.1,177.8 V305.8 H308.6" className="edge e-off" markerEnd="url(#s5-2-ar)"/>
      <g data-text-card="default-port">
        <rect x="312.9" y="273.1" width="298.7" height="90" rx="8.5" className="node"/>
        <text x="328.5" y="298" fontSize="23" fontWeight="800">22 <tspan fontSize="18" fontWeight="600" className="muted">· 기본 포트</tspan></text>
        <text x="328.5" y="320.7" fontSize="18" className="k-no">접속을 대기하는 프로그램 없음</text>
        <text x="328.5" y="343.5" fontSize="18" className="muted">· 실측 S1</text>
      </g>

      {/* 이후 단계 */}
      <g className="later">
        <rect x="312.9" y="369" width="298.7" height="61" rx="8.5"/>
        <text x="328.5" y="393.1" fontSize="18">다른 포트 — 아직 제한하지 않음</text>
        <text x="328.5" y="415.9" fontSize="18" className="tag">→ STEP 2 방화벽</text>
      </g>

      {/* 계정 갈림 */}
      <path d="M611.6,120.9 H661.3 V120.9 H704" className="edge e-no" markerEnd="url(#s5-2-arn)"/>
      <g data-text-card="root-login">
        <rect x="708.3" y="92.4" width="523.4" height="81.8" rx="8.5" className="res-no"/>
        <text x="723.9" y="117.3" fontSize="23" fontWeight="800"><tspan className="k-no">✕ root</tspan> 원격 로그인 차단</text>
        <text x="723.9" y="142.2" fontSize="18" className="muted"><tspan className="mono">PermitRootLogin no</tspan> · 설정 S1</text>
        <text x="723.9" y="165.7" fontSize="18" className="muted">키를 등록해도 차단(환경 문서 §10)</text>
      </g>
      <path d="M611.6,157.9 H661.3 V204.8 H704" className="edge dash thin" markerEnd="url(#s5-2-ar)"/>
      <g className="later" data-text-card="ordinary-account">
        <rect x="708.3" y="179.2" width="523.4" height="61.8" rx="8.5"/>
        <text x="723.9" y="197.7" fontSize="18">일반 계정 — 허용된 인증 후 로그인 가능<tspan x="723.9" dy="19.2">실습에서는 로그인 성공까지 시험하지 않음</tspan></text>
      </g>

      {/* 포트 변경의 의미와 한계 */}
      <rect x="708.3" y="248" width="523.4" height="177.8" rx="10" className="zone-3"/>
      <text x="723.9" y="275" fontSize="18" fontWeight="800" className="faint">포트 변경의 의미와 한계 · 2강 §5</text>
      <text x="723.9" y="307.7" fontSize="18"><tspan className="k-ok">의미</tspan>  SSH 접속을 과제가 지정한 20022번 포트로 한정</text>
      <text x="723.9" y="340.4" fontSize="18"><tspan className="k-no">한계</tspan>  포트 변경만으로는 보안이 충분하지 않음</text>
      <text x="723.9" y="373.1" fontSize="18" className="muted">함께 필요한 조치: 사용자 인증 · 관리자 권한 제한(root 차단)</text>
      <text x="723.9" y="398.7" fontSize="18" className="muted">· 방화벽(STEP 2) · 업데이트</text>
    </svg>
    <SshDiagram description={description}/>
  </StaticScene>;
}
