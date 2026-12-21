const environment = [
  ['AGENT_HOME', '/opt/agent-app'],
  ['AGENT_PORT', '15034'],
  ['AGENT_UPLOAD_DIR', '/opt/agent-app/upload_files'],
  ['AGENT_KEY_PATH', '/opt/agent-app/api_keys'],
  ['AGENT_LOG_DIR', '/var/log/agent-app'],
] as const;

export default function Scene06() {
  return <div className="b41v-static-drawing" data-story-diagram aria-label="요구사항에서 실행 환경변수로 전달">
    <ol className="b41v-flow b41v-env-requirements">
      <li><b className="story-role-key">기능 요구사항</b><span>Agent가 읽을 입력 조건 확인</span></li>
      <li><b className="story-role-key">필요한 환경변수 5개</b><span>이름은 Agent가 요구</span></li>
      <li><b className="story-role-key">실제 Ubuntu 경로·포트</b><span>값은 설치 환경에 맞게 설정</span></li>
    </ol>
    <div className="b41v-env-down" aria-hidden="true">↓</div>
    <section className="b41v-panel b41v-env-file">
      <h2 className="story-role-code-key"><code>/etc/default/agent-app</code></h2>
      <p className="story-role-sub">자체 설계 설정 파일 · 실행 전 저장된 값 (설정 S4)</p>
      <table className="b41v-permission-table">
        <thead><tr><th scope="col">입력 이름 · 요구사항</th><th scope="col">설정값 · 실습 환경</th></tr></thead>
        <tbody>{environment.map(([name, value]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{value}</code></td></tr>)}</tbody>
      </table>
    </section>
    <div className="b41v-env-branches">
      <section>
        <div className="b41v-env-down">↓ <span>파일 읽기 및 export</span></div>
        <div className="b41v-panel"><b className="story-role-key"><code>agent-admin</code> 실행 셸</b><p>프로세스 환경변수로 설정</p></div>
        <div className="b41v-env-down">↓ <span>환경변수 상속</span></div>
        <div className="b41v-panel b41v-flow-active"><b className="story-role-key">제공 Agent 실행</b><p>환경변수로 포트·파일 경로 결정 · STEP 6</p></div>
      </section>
      <section>
        <div className="b41v-env-down">↓ <span>설정 파일 직접 읽기</span></div>
        <div className="b41v-panel"><b className="story-role-key"><code>monitor.sh</code></b><p>스크립트가 설정값 로드 · STEP 7~10</p></div>
      </section>
    </div>
    <p className="b41v-note"><code>AGENT_KEY_PATH</code>는 과제 설명의 파일 경로와 달리 실제 Agent 검증에서 디렉터리 경로를 요구했습니다. 키 값은 <code>secret.key</code>에 별도로 저장합니다.</p>
  </div>;
}
