import type { ReactNode } from 'react';

export function ClientServer() {
  return <div className="s1">
<div className="loop">
      <div className="actor client"><span className="role">클라이언트</span><strong>메모 앱</strong><span className="say">요청을 보내는 쪽</span></div>

      <div className="lane req"><span className="step">① HTTP 요청</span>
          <code className="msg"><span className="m-get">GET</span> /memos/1</code>
          <span className="arrow r" aria-hidden="true"></span>
          <span className="say">메모 1의 표현을 보내 달라</span></div>

      <div className="side">
        <p className="cap">서버 쪽 · 클라이언트 → 저장소 직접 접근 없음</p>
        <div className="actor server"><span className="role">서버</span><strong>메모 API</strong><span className="say">요청에 답하는 쪽</span></div>
        <div className="hop" aria-hidden="true">⇄</div>
        <div className="actor store"><span className="role">서버 안쪽</span><strong>메모 저장소</strong>
          <div className="memo hit"><span className="t">자원</span><b>메모 1</b> · 실습 메모: AI가 작성한 초안은 사람이 검토한다. · done 아님</div>
          <div className="memo"><b>메모 2</b></div></div>
        <p className="two">② 저장소에서 메모 1 조회</p>
      </div>
<div className="lane res"><span className="step">③ HTTP 응답</span>
          <span className="arrow l" aria-hidden="true"></span>
          <code className="msg ok200">200 OK</code>
          <div className="rep"><span className="t representation-label">표현</span><span className="say" style={{display: "inline"}}>메모 1을 JSON으로 적은 글</span>
            <pre className="json same-memo">{'{"id": 1, "text": "실습 메모: AI가 작성한 초안은 사람이 검토한다.", "done": false}'}</pre></div></div>
    </div>
    <p className="twin"><b>자원</b>(저장소의 메모 1)과 <b>표현</b>(응답의 JSON) · 점선으로 묶은 같은 메모의 두 모습</p>

    <section className="secure" aria-label="같은 요청을 HTTP와 HTTPS로 보내면">
      <h2>HTTPS는 같은 HTTP 메시지를 암호화된 연결 위로 보내는 방식이다.</h2>
      <div className="tube plain"><span className="scheme">http://</span>
        <div className="pipe"><code>GET /memos/1 HTTP/1.1</code><span className="say">메시지가 연결 위를 그대로 지나간다 · 엿보거나 바꿀 수 있음</span></div></div>
      <div className="tube tls"><span className="scheme">https://</span>
        <div className="pipe"><span className="lock">🔒 TLS</span><code>GET /memos/1 HTTP/1.1</code><span className="say">같은 HTTP 메시지 · 연결만 암호화</span></div></div>
      <p className="mission"><b>B3-2와의 연결</b> · B3-2 프로그램은 설정한 API 주소가 <code>https://</code>로 시작하지 않으면 요청을 보내기 전에 멈춘다. API 키가 헤더에 실려 가므로 암호화된 연결이 필요하다.{' '}
        <span className="ev">사실 · 소스 ai_client.py 주소 검사</span> <span className="ev">해석 · 키와 암호화</span></p>
    </section>
  </div>;
}

export function ResourceAddress() {
  return <div className="s5">
<p className="figcap">같은 기능의 두 API 설계 예 · 교육용 메모 서비스</p>
    <div className="anat" role="table" aria-label="같은 기능의 두 가지 API 설계">
      <div role="row" style={{display: "contents"}}>
        <span className="colh" role="columnheader">하려는 일</span>
        <span className="colh" role="columnheader">기능 중심 API<small>주소 안에 동사</small></span>
        <span role="columnheader" aria-label="바꾸면"></span>
        <span className="colh rs" role="columnheader">자원 중심 API<small>대상은 명사 주소, 할 일은 메서드</small></span>
      </div>
      <span className="axis blank" aria-hidden="true"></span><span className="axis" aria-hidden="true"><span>메서드</span><span>주소 (<span className="v">할 일</span> + 대상)</span></span>
      <span className="axis blank" aria-hidden="true"></span><span className="axis" aria-hidden="true"><span className="v">메서드 = 할 일</span><span className="n">주소 = 대상</span></span>

      <div role="row" style={{display: "contents"}}>
        <span className="rowlbl" role="rowheader">메모 1 읽기</span>
        <span className="req fn" role="cell"><span className="slot-m">GET</span><span>/<span className="verb">get</span>Memo<span className="rest">?id=1</span></span></span>
        <span className="mid" role="cell" aria-label="바꾸면">→</span>
        <span className="req rs" role="cell"><span className="slot-m">GET</span><span>/<span className="noun">memos</span>/1</span></span>
      </div>
      <div role="row" style={{display: "contents"}}>
        <span className="rowlbl" role="rowheader">메모 만들기</span>
        <span className="req fn" role="cell"><span className="slot-m">POST</span><span>/<span className="verb">create</span>Memo</span></span>
        <span className="mid" role="cell" aria-label="바꾸면">→</span>
        <span className="req rs" role="cell"><span className="slot-m">POST</span><span>/<span className="noun">memos</span></span></span>
      </div>
      <div role="row" style={{display: "contents"}}>
        <span className="rowlbl" role="rowheader">메모 1 지우기</span>
        <span className="req fn" role="cell"><span className="slot-m">POST</span><span>/<span className="verb">delete</span>Memo<span className="rest">?id=1</span></span></span>
        <span className="mid" role="cell" aria-label="바꾸면">→</span>
        <span className="req rs" role="cell"><span className="slot-m">DELETE</span><span>/<span className="noun">memos</span>/1</span></span>
      </div>
    </div>

    <p className="caution"><b>주의</b><span><b style={{color: "inherit"}}>주소 모양 ≠ REST 판정</b> · 자원 중심 주소는 REST가 권하는 설계에 가깝지만, REST는 주소 규칙이 아니라 설계 제약 전체다.</span></p>

    <section className="rules" aria-label="입문 단계에서 잡을 REST의 두 제약">
      <h2>입문 단계에서 잡을 REST의 두 제약</h2>
      <div className="two">
        <div className="rule"><h3>일관된 인터페이스</h3>
          <p>어느 자원이든 같은 방식으로 다룬다.</p>
          <div className="same">
            <code><span className="m-get">GET</span> /memos</code><span aria-hidden="true">→</span><span className="say">“보여 달라”</span>
            <code><span className="m-get">GET</span> /memos/1</code><span aria-hidden="true">→</span><span className="say">“보여 달라” · 어느 주소에서나 같은 뜻</span>
            <code><span className="m-del">DELETE</span> /memos</code><span aria-hidden="true">→</span><span className="say">이 가상 API에서 <span className="no">405</span> · 모든 자원이 모든 메서드를 받지는 않는다 (장면 7)</span>
          </div></div>
        <div className="rule stateless"><h3>무상태</h3>
          <p>요청 하나에 처리에 필요한 정보를 모두 담는다.</p>
          <div className="call ghost"><span className="who">요청 ①</span><div className="parts"><span className="part"><code>GET /memos/1</code></span><span className="part"><code>Authorization: Bearer ••••</code></span></div></div>
          <div className="call"><span className="who">요청 ②</span>
            <div className="parts"><span className="part"><code>PATCH</code><small>메서드</small></span><span className="part"><code>/memos/1</code><small>대상 자원</small></span>
            <span className="part"><code>Authorization: Bearer ••••</code><small>자격 증명</small></span><span className="part"><code>{'{"done": true}'}</code><small>변경 내용</small></span><span className="partial">(요청 일부)</span></div></div>
          <p className="cap">요청 ②만 보고도 누가 · 어느 메모를 · 어떻게 바꾸려는지 알 수 있다. 메모 저장소는 계속 남는다 — 무상태는 “아무것도 저장하지 않는다”가 아니다.</p></div>
      </div>
    </section>

    <section className="place" aria-label="REST는 어디에 있나">
      <h2>REST는 프로토콜도 데이터 형식도 아닌, 자원을 중심으로 API를 설계하는 아키텍처 스타일이다.</h2>
      <div className="layers">
        <div className="layer"><div className="kind">개념</div><div className="nm">API</div><p>프로그램이 다른 프로그램의 기능을 쓰도록 정한 창구와 약속</p></div>
        <div className="layer rest-layer"><div className="kind">아키텍처 스타일 · 설계 제약의 묶음</div><div className="nm">REST</div><p>자원을 주소로 식별 · 표현을 주고받아 다룸</p>
          <span className="not">프로토콜 아님</span><span className="not">데이터 형식 아님</span></div>
        <div className="layer"><div className="kind">통신 규약</div><div className="nm">HTTP · HTTPS</div><p>요청과 응답을 주고받는 규칙(장면 1 · 2)</p></div>
        <div className="layer"><div className="kind">데이터 형식</div><div className="nm">JSON</div><p>자원의 표현을 적는 글 형식. REST가 JSON을 요구하지는 않는다</p></div>
      </div>
    </section>
  </div>;
}

export function PostComparison() {
  return <div className="s8">
    <table className="post-compare" aria-label="교육용 메모 API와 B3-2의 실제 요청 비교">
      <thead><tr className="compare-row compare-head">
        <th scope="col">서버가 하는 일</th>
        <th scope="col"><small>교육용 메모 API · 장면 2 · 7의 가상 서버</small><strong>메모 추가</strong></th>
        <th scope="col"><small>B3-2의 실제 요청</small><strong>초안 생성</strong></th>
      </tr></thead>
      <tbody><tr className="compare-group"><th scope="rowgroup" colSpan={3}>공통</th></tr>
      <CompareRow label="메서드"><code>POST</code><code>POST</code></CompareRow>
      <CompareRow label="본문 형식"><code>Content-Type: application/json</code><><code>Content-Type: application/json</code><small className="ev">소스 ai_client.py 기반 예시</small></></CompareRow>
      </tbody><tbody><tr className="compare-group diff"><th scope="rowgroup" colSpan={3}>다름</th></tr>
      <CompareRow label="주소"><code>/memos</code><><code>https://copa.codyssey.kr/v1/chat/completions</code><small className="ev">실측 · 2026-11-25</small></></CompareRow>
      <CompareRow label="인증">{"별도 인증 헤더 없음 (교육용 예시)"}<><code>Authorization: Bearer ••••</code><small className="ev">소스 ai_client.py 기반 예시 · 키는 가린 표시만 사용</small></></CompareRow>
      <CompareRow label="요청 본문"><code>{'{"text": "PR 전에 How to Test 확인"}'}</code><><code>{'{"model": "gpt-5-mini", "messages": [{"role": "system", "content": "…작성 규칙…"}, {"role": "user", "content": "…Git 문맥…"}]}'}</code><small className="ev">모델 · 실측 2026-11-25</small><small className="ev">소스 구조에 맞춘 예시 · 글 내용은 줄임</small></></CompareRow>
      <CompareRow label="서버 처리">{"모음에 메모 3 추가"}<><span>메시지를 바탕으로 글 생성</span><small className="ev">내부 처리 미확인</small></></CompareRow>
      <CompareRow label="성공 응답"><><code>201 Created</code> · <code>Location: /memos/3</code> · 메모 3의 표현</><>성공 응답 본문의 <code>choices[0].message.content</code> = 초안</></CompareRow>
      <CompareRow label="CRUD로 읽으면">{"만들기(Create)"}{"저장된 자원을 다루는 CRUD로 나누기 어려움"}</CompareRow>
      <CompareRow label="다시 보내면">{"메모가 하나 더 생김(장면 4 · POST는 멱등 아님)"}{"전송 단계까지 가면 시도가 1회 늘고, 성공하면 초안을 다시 받음(글은 달라질 수 있음) · B3-2 코드는 실패한 POST를 다시 보내지 않음"}</CompareRow>
      <CompareRow label="서버를 만든 쪽">{"(가정) 메모 서비스 개발자"}<><span>코디세이</span><small className="ev">프레임워크와 REST 제약 충족 미확인</small></></CompareRow>
      </tbody>
    </table>
    <p className="band">B3-2 = API 클라이언트 · 요청을 구성하고 응답을 해석하는 쪽 · API 서버 개발은 이 미션의 범위 밖</p>
  </div>;
}

function CompareRow({ label, children }: { label: string; children: [ReactNode, ReactNode] }) {
  return <tr className="compare-row">
    <th scope="row">{label}</th>
    {children.map((value, index) => <td key={index}>{value}</td>)}
  </tr>;
}

export function CrudExamples() {
  return <>
    <p className="sub-h" style={{ margin: '.8rem 0 .3rem' }}>일대일이 아닌 예 · 다른 API 설계에서 볼 수 있는 요청(장면 7의 가상 서버는 앞의 둘을 지원하지 않는다)</p>
    <ul className="chips" aria-label="일대일이 아닌 예">
      <li><b>PUT /memos/7</b> · 클라이언트가 정한 주소에 새로 만들기(Create)</li>
      <li><b>POST /memos/search</b> · 조건이 길어 읽기(Read)를 POST로 보내기</li>
      <li><b>HEAD · OPTIONS</b> · CRUD 어디에도 딱 맞지 않는 메서드(장면 3)</li>
      <li><b>POST /v1/chat/completions</b> · 저장된 자원의 CRUD로 나누기 어려운 생성 요청 → 장면 8</li>
    </ul>
    <p className="caution"><b>주의</b><span>REST ≠ CRUD · CRUD는 데이터 작업의 분류, HTTP 메서드는 요청의 의미, REST는 자원과 표현을 다루는 설계 방식</span></p>
  </>;
}
