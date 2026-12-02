import { SshDiagram, StaticScene } from './SetupDiagrams';

const description = '관리자 컴퓨터에서 20022번 SSH 서버의 배너 응답을 확인했습니다. 22번 포트에서는 연결을 대기하는 프로그램이 없으며 root 원격 로그인은 차단됩니다.';

export default function Scene02() {
  return <StaticScene hint="정적 구조도 — 결과가 하나뿐이라 조작 없음">
    <svg className="b41-diagram b41-wide" viewBox="0 0 1800 600" preserveAspectRatio="xMidYMid meet" role="img"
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
      <text x="40" y="38" fontSize="26" fontWeight="700" className="faint">이전 단계</text>
      <g className="carry" fontSize="26">
        <rect x="196" y="10" width="560" height="42" rx="8"/><text x="212" y="40"><tspan className="tick">✓</tspan> STEP 0 · Linux 서버 <tspan className="mono">b4-lab</tspan> (systemd · sudo)</text>
      </g>
      <text x="1760" y="40" fontSize="26" textAnchor="end" className="faint">실습용 관리 명령 <tspan className="mono">orb -m</tspan>은 미션의 SSH 접속과 별개</text>

      {/* 관리자 컴퓨터 */}
      <rect x="40" y="130" width="300" height="120" rx="12" className="node"/>
      <text x="62" y="176" fontSize="30" fontWeight="800">관리자 컴퓨터</text>
      <text x="62" y="218" fontSize="26" className="muted">이번 실습: 교육장 Mac</text>

      {/* Linux 서버 */}
      <rect x="400" y="72" width="1360" height="524" rx="18" className="zone-2 frame"/>
      <text x="426" y="110" fontSize="28" fontWeight="800">Linux 서버 <tspan className="mono" fontWeight="600">b4-lab</tspan></text>

      {/* SSH 서버 */}
      <path d="M340,190 H434" className="edge e-sel" markerEnd="url(#s5-2-ars)"/>
      <rect x="440" y="130" width="420" height="120" rx="12" className="node n-sel"/>
      <text x="462" y="178" fontSize="32" fontWeight="800">20022 · SSH 서버</text>
      <text x="462" y="222" fontSize="26" className="muted"><tspan className="mono">sshd</tspan> 접속 대기(LISTEN) · 실측 S1</text>
      <rect x="440" y="262" width="420" height="44" rx="8" className="res-ok"/>
      <text x="458" y="293" fontSize="26" className="res-ok-t">✓ SSH 서버 응답(배너) · 실측 S1·S2</text>
      <text x="440" y="340" fontSize="26" className="muted">SSH 서버 응답 확인(배너) —{' '}
        <tspan x="440" y="371">로그인 성공을 뜻하지는 않음</tspan></text>

      {/* 기본 포트 */}
      <path d="M190,250 V430 H434" className="edge e-off" markerEnd="url(#s5-2-ar)"/>
      <g data-text-card="default-port">
        <rect x="440" y="384" width="420" height="110" rx="12" className="node"/>
        <text x="462" y="419" fontSize="30" fontWeight="800">22 <tspan fontSize="26" fontWeight="600" className="muted">· 기본 포트</tspan></text>
        <text x="462" y="451" fontSize="26" className="k-no">접속을 대기하는 프로그램 없음</text>
        <text x="462" y="483" fontSize="26" className="muted">· 실측 S1</text>
      </g>

      {/* 이후 단계 */}
      <g className="later">
        <rect x="440" y="500" width="420" height="80" rx="12"/>
        <text x="462" y="534" fontSize="26">다른 포트 — 아직 제한하지 않음</text>
        <text x="462" y="566" fontSize="26" className="tag">→ STEP 2 방화벽</text>
      </g>

      {/* 계정 갈림 */}
      <path d="M860,170 H930 V170 H990" className="edge e-no" markerEnd="url(#s5-2-arn)"/>
      <g data-text-card="root-login">
        <rect x="996" y="130" width="736" height="115" rx="12" className="res-no"/>
        <text x="1018" y="165" fontSize="30" fontWeight="800"><tspan className="k-no">✕ root</tspan> 원격 로그인 차단</text>
        <text x="1018" y="200" fontSize="26" className="muted"><tspan className="mono">PermitRootLogin no</tspan> · 설정 S1</text>
        <text x="1018" y="233" fontSize="26" className="muted">키를 등록해도 차단(환경 문서 §10)</text>
      </g>
      <path d="M860,222 H930 V288 H990" className="edge dash thin" markerEnd="url(#s5-2-ar)"/>
      <g className="later">
        <rect x="996" y="252" width="736" height="72" rx="12"/>
        <text x="1018" y="298" fontSize="26">일반 계정 — 로그인 방식은 이번 범위에서 정하지 않음 (확인 필요)</text>
      </g>

      {/* 포트 변경의 의미와 한계 */}
      <rect x="996" y="330" width="736" height="250" rx="14" className="zone-3"/>
      <text x="1018" y="368" fontSize="26" fontWeight="800" className="faint">포트 변경의 의미와 한계 · 2강 §5</text>
      <text x="1018" y="414" fontSize="28"><tspan className="k-ok">의미</tspan>  SSH 접속을 과제가 지정한 20022번 포트로 한정</text>
      <text x="1018" y="460" fontSize="28"><tspan className="k-no">한계</tspan>  포트 변경만으로는 보안이 충분하지 않음</text>
      <text x="1018" y="506" fontSize="26" className="muted">함께 필요한 조치: 사용자 인증 · 관리자 권한 제한(root 차단)</text>
      <text x="1018" y="542" fontSize="26" className="muted">· 방화벽(STEP 2) · 업데이트</text>
    </svg>
    <SshDiagram description={description}/>
  </StaticScene>;
}
