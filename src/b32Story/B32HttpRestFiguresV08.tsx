export function ClientServer() {
  return <>
    <div className="cs">
      <div className="box t-client"><h3>클라이언트 · 메모 앱</h3><p className="d">요청을 보내는 쪽. 서버에 요청을 보내고 응답을 받아 화면에 보여 준다.</p></div>
      <div className="wire">
        <div className="ln req"><div className="dir">HTTP 요청</div><code className="k"><span className="m-get">GET</span> /memos/1</code><p className="d" style={{ margin: '.2rem 0 0', fontSize: '.82rem', color: 'var(--muted)' }}>메모 1의 표현을 보내 달라</p></div>
        <div className="ln res"><div className="dir">HTTP 응답</div><code className="k">200 OK</code>
          <div><span className="badge rep">표현</span><span style={{ fontSize: '.8rem', color: 'var(--muted)' }}>메모 1을 JSON(데이터를 이름과 값으로 적는 글 형식)으로 적은 글</span></div>
          <pre className="memo-json same-memo">&#123;"id": 1, "text": "실습 메모: AI가 작성한 초안은 사람이 검토한다.", "done": false&#125;</pre></div>
      </div>
      <div className="box t-server"><h3>서버 · 메모 API</h3><p className="d">요청에 답하는 쪽. 주소가 가리키는 자원을 찾아 응답을 만든다.</p><p className="d"><b>API</b> · 프로그램이 다른 프로그램의 기능을 쓰도록 열어 둔 창구와 약속</p></div>
      <div className="box t-store"><h3>메모 저장소</h3><p className="d">서버 안쪽. 클라이언트는 직접 열 수 없다.</p>
        <div className="memo hit same-memo"><span className="badge res">자원</span><b>메모 1</b> · 실습 메모: AI가 작성한 초안은 사람이 검토한다. · done 아님</div>
        <div className="memo"><b>메모 2</b> · 커밋 전에 git diff 확인 · done 아님</div>
        <p className="d">메모 모음(<code>/memos</code>)도 하나의 자원이다.</p></div>
    </div>
    <div className="twin"><span className="badge res">자원</span>메모 1 ↔ <span className="badge rep">표현</span>응답의 JSON · 점선으로 묶은 같은 메모의 두 모습
      <span className="grow" style={{ flex: '1' }}></span><span className="noaccess">클라이언트 → 저장소 직접 접근 없음</span></div>
    <h2 className="sub-h">같은 요청을 HTTP와 HTTPS로 보내면</h2>
    <div className="https">
      <div className="lane"><h3>HTTP · <code>http://</code></h3><div className="pipe">GET /memos/1 HTTP/1.1&#10;Host: memo.example</div><p className="d">메시지가 연결 위를 그대로 지나가므로, 중간에서 엿보거나 바꿀 수 있다.</p></div>
      <div className="lane tls"><h3>HTTPS · <code>https://</code></h3><div className="pipe">🔒 TLS로 암호화된 연결&#10;  └ 안에는 같은 HTTP 메시지&#10;    GET /memos/1 HTTP/1.1 …</div><p className="d">메서드 · 주소 · 상태 코드 같은 HTTP의 약속은 같고, 메시지를 나르는 연결만 암호화된다.</p></div>
      <div className="lane b32"><h3>B3-2와의 연결</h3><p className="d" style={{ marginTop: '0' }}>B3-2 프로그램은 설정한 API 주소가 <code>https://</code>로 시작하지 않으면 요청을 보내기 전에 멈춘다. API 키가 헤더에 실려 가므로 암호화된 연결이 필요하다.</p><p className="d"><span className="lbl-fact">사실</span> 소스 <code>ai_client.py</code> 주소 검사 <span className="lbl-ex">해석</span> 키와 암호화</p></div>
    </div>
  </>;
}

export function ResourceAddress() {
  return <>
    <div className="cmp" role="table" aria-label="같은 기능의 두 가지 API 설계">
      <div role="row" className="rr"><span className="h c0" role="columnheader">하려는 일</span><span className="h" role="columnheader">기능 중심 API — 주소 안에 동사</span><span className="h c2" role="columnheader" aria-label="바꾸면"></span><span className="h" role="columnheader">자원 중심 API — 대상은 명사 주소, 할 일은 메서드</span></div>
      <div role="row" className="rr"><span className="rowlbl" role="rowheader">메모 1 읽기</span><span className="cell fn" role="cell">GET /<span className="verb">get</span>Memo?id=1</span><span className="mid" role="cell" aria-label="바꾸면">→</span><span className="cell rs" role="cell"><span className="m-get">GET</span> /<span className="noun">memos</span>/1</span></div>
      <div role="row" className="rr"><span className="rowlbl" role="rowheader">메모 만들기</span><span className="cell fn" role="cell">POST /<span className="verb">create</span>Memo</span><span className="mid" role="cell" aria-label="바꾸면">→</span><span className="cell rs" role="cell"><span className="m-post">POST</span> /<span className="noun">memos</span></span></div>
      <div role="row" className="rr"><span className="rowlbl" role="rowheader">메모 1 지우기</span><span className="cell fn" role="cell">POST /<span className="verb">delete</span>Memo?id=1</span><span className="mid" role="cell" aria-label="바꾸면">→</span><span className="cell rs" role="cell"><span className="m-del">DELETE</span> /<span className="noun">memos</span>/1</span></div>
    </div>
    <p className="verdict">주소 모양 ≠ REST 판정 · 자원 중심 주소는 REST가 권하는 설계에 가깝지만, REST는 주소 규칙이 아니라 설계 제약 전체다</p>
    <h2 className="sub-h">입문 단계에서 잡을 REST의 두 제약</h2>
    <div className="keyline" style={{ marginTop: '0' }}>
      <div className="k2"><b>일관된 인터페이스</b> · 어느 자원이든 같은 방식으로 다룬다. 자원은 주소로 가리키고, <code>GET</code>은 어느 주소에서나 “보여 달라”는 같은 뜻이며, 응답은 같은 규칙(상태 코드 · 헤더 · 표현)으로 읽는다. 모든 자원이 모든 메서드를 받아야 한다는 뜻은 아니다 — <code>/memos</code>는 <code>DELETE</code>를 받지 않는다(장면 7의 405).</div>
      <div className="k2"><b>무상태</b> · 요청 하나에 처리에 필요한 정보를 모두 담는다. 서버는 “이 클라이언트가 방금 무엇을 했는지”를 기억하지 않아도 각 요청을 처리할 수 있다.
        <div className="dg-row" style={{ marginTop: '.4rem' }}><span className="node c">요청 ①</span><span className="wire2 r">GET /memos/1 · Authorization: Bearer ••••</span><span className="node s">서버</span></div>
        <div className="dg-row"><span className="node c">요청 ②</span><span className="wire2 r">PATCH /memos/1 · Authorization: Bearer •••• · &#123;"done": true&#125;</span><span className="node s">서버</span></div>
        <span className="dg-cap">요청 ②만 보고도 누가 · 어느 메모를 · 어떻게 바꾸려는지 알 수 있다. 메모 저장소는 계속 남는다 — 무상태는 “아무것도 저장하지 않는다”가 아니다.</span></div>
    </div>
    <div className="layers" aria-label="REST는 어디에 있나">
      <div className="layer"><div className="kind">개념</div><div className="nm">API</div><p className="d">프로그램이 다른 프로그램의 기능을 쓰도록 정한 창구와 약속</p></div>
      <div className="layer rest"><div className="kind">아키텍처 스타일 · 설계 제약의 묶음</div><div className="nm">REST</div>
        <ul><li>자원을 주소로 식별 · 표현을 주고받아 다룸</li><li>일관된 인터페이스 · 무상태 등</li></ul>
        <span className="not">프로토콜 아님</span> <span className="not">데이터 형식 아님</span></div>
      <div className="layer"><div className="kind">통신 규약</div><div className="nm">HTTP · HTTPS</div><p className="d">요청과 응답을 주고받는 규칙(장면 1 · 2). HTTPS는 암호화된 연결 위의 HTTP</p></div>
      <div className="layer"><div className="kind">데이터 형식</div><div className="nm">JSON</div><p className="d">자원의 표현을 적는 글 형식. REST가 JSON을 요구하지는 않는다</p></div>
    </div>
  </>;
}

export function PostComparison() {
  return <>
<div className="tblwrap" role="region" tabIndex={0} aria-label="두 POST 요청 비교 표">
<table className="pc" role="table" aria-label="교육용 메모 API와 B3-2의 실제 요청 비교"><thead role="rowgroup">
      <tr role="row"><th scope="col" role="columnheader" className="hd corner"></th><th scope="col" role="columnheader" className="hd memo">교육용 메모 API<small>장면 2 · 7의 가상 서버</small></th><th scope="col" role="columnheader" className="hd b32">B3-2의 실제 요청<small>주소 · 모델: 실측 2026-11-25 · 헤더 · 본문 구조: 소스 ai_client.py 기반 예시</small></th></tr></thead><tbody role="rowgroup">
      <tr role="row"><th scope="row" role="rowheader" className="rl">요청 줄</th><td role="cell" className="v memo same"><code><span className="m-post">POST</span> /memos</code></td><td role="cell" className="v b32 same"><code><span className="m-post">POST</span> https://copa.codyssey.kr/v1/chat/completions</code></td></tr>
      <tr role="row"><th scope="row" role="rowheader" className="rl">헤더</th><td role="cell" className="v memo same"><code>Content-Type: application/json</code></td><td role="cell" className="v b32 same"><code>Content-Type: application/json</code><br/><code>Authorization: Bearer ••••</code></td></tr>
      <tr role="row"><th scope="row" role="rowheader" className="rl">요청 본문</th><td role="cell" className="v memo diff"><code>&#123;"text": "PR 전에 How to Test 확인"&#125;</code></td><td role="cell" className="v b32 diff"><code>&#123;"model": "gpt-5-mini", "messages": [&#123;"role": "system", "content": "…작성 규칙…"&#125;, &#123;"role": "user", "content": "…Git 문맥…"&#125;]&#125;</code><small style={{ display: 'block', color: 'var(--faint)' }}>소스 구조에 맞춘 예시 · 글 내용은 줄임</small></td></tr>
      <tr role="row"><th scope="row" role="rowheader" className="rl">서버가 하는 일</th><td role="cell" className="v memo diff">모음에 메모 3 추가</td><td role="cell" className="v b32 diff">메시지를 바탕으로 글 생성 <span className="unk">· 내부 처리 미확인</span></td></tr>
      <tr role="row"><th scope="row" role="rowheader" className="rl">성공 응답</th><td role="cell" className="v memo diff"><code>201 Created</code> · <code>Location: /memos/3</code> · 메모 3의 표현</td><td role="cell" className="v b32 diff">성공 응답 본문의 <code>choices[0].message.content</code> = 초안</td></tr>
      <tr role="row"><th scope="row" role="rowheader" className="rl">CRUD로 읽으면</th><td role="cell" className="v memo">만들기(Create)</td><td role="cell" className="v b32">저장된 자원을 다루는 CRUD로 나누기 어려움</td></tr>
      <tr role="row"><th scope="row" role="rowheader" className="rl">다시 보내면</th><td role="cell" className="v memo">메모가 하나 더 생김(장면 4 · POST는 멱등 아님)</td><td role="cell" className="v b32">전송 단계까지 가면 시도가 1회 늘고, 성공하면 초안을 다시 받음(글은 달라질 수 있음) · B3-2 코드는 실패한 POST를 다시 보내지 않음</td></tr>
      <tr role="row"><th scope="row" role="rowheader" className="rl">서버를 만든 쪽</th><td role="cell" className="v memo">(가정) 메모 서비스 개발자</td><td role="cell" className="v b32">코디세이 <span className="unk">· 프레임워크와 REST 제약 충족 미확인</span></td></tr>
    </tbody></table></div>
    <div className="legend2"><span className="ls">두 요청이 같은 칸</span><span className="ld">두 요청이 다른 칸</span><span>키는 가린 표시만 사용</span></div>
    <div className="band" style={{ background: 'var(--client-soft)', borderColor: 'var(--client)' }}>B3-2 = API 클라이언트 · 요청을 구성하고 응답을 해석하는 쪽 · API 서버 개발은 이 미션의 범위 밖</div>
  </>;
}

export function CrudConcepts() {
  return <div className="three">
      <div className="cpt crud"><span className="kind">데이터에 하는 작업</span><h3>CRUD</h3><p className="q">데이터에 <b>무엇을</b> 하나?</p><p className="ex">만들기 · 읽기 · 고치기 · 지우기</p></div>
      <div className="lnk"><b>⇢</b>요청으로 보낼 때 메서드를 고른다</div>
      <div className="cpt meth"><span className="kind">통신 요청의 의미</span><h3>HTTP 메서드</h3><p className="q">이 요청이 <b>무엇을 원하나</b>?</p><p className="ex">GET · POST · PUT · PATCH · DELETE …</p></div>
      <div className="lnk"><b>⇢</b>메서드의 뜻을 살려 API 전체를 설계</div>
      <div className="cpt rst"><span className="kind">API의 설계 방식</span><h3>REST</h3><p className="q">API를 <b>어떤 원칙으로</b> 만드나?</p><p className="ex">자원 주소 · 일관된 인터페이스 · 무상태 …</p></div>
    </div>;
}

export function CrudExamples() {
  return <>
    <p className="sub-h" style={{ margin: '.8rem 0 .3rem' }}>일대일이 아닌 예 · 다른 API 설계에서 볼 수 있는 요청(장면 7의 가상 서버는 앞의 둘을 지원하지 않는다)</p>
    <div className="chips" aria-label="일대일이 아닌 예">
      <span className="c"><b>PUT /memos/7</b> · 클라이언트가 정한 주소에 새로 만들기(Create)</span>
      <span className="c"><b>POST /memos/search</b> · 조건이 길어 읽기(Read)를 POST로 보내기</span>
      <span className="c"><b>HEAD · OPTIONS</b> · CRUD 어디에도 딱 맞지 않는 메서드(장면 3)</span>
      <span className="c"><b>POST /v1/chat/completions</b> · 저장된 자원의 CRUD로 나누기 어려운 생성 요청 → 장면 8</span>
    </div>
    <div className="band">REST ≠ CRUD · CRUD는 데이터 작업의 분류, HTTP 메서드는 요청의 의미, REST는 자원과 표현을 다루는 설계 방식</div>
  </>;
}
