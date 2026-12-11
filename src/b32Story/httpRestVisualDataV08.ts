export const messageParts = [
  ['m', '메서드', '요청이 무엇을 원하는지 나타내는 이름이다. 여기서는 POST — 보낸 내용을 이 자원의 방식대로 처리해 달라는 뜻이고, 이 메모 서비스는 새 메모를 만든다(장면 3).'],
  ['t', '대상 주소', '요청이 가리키는 자원이다. 시작 줄의 경로 /memos와 Host 헤더의 memo.example이 함께 대상을 가리킨다. https인지 http인지는 이 메시지가 어떤 연결(암호화 여부)로 왔는지로 정해진다.'],
  ['h', '헤더', '“이름: 값” 줄들이다. 본문의 형식(Content-Type) · 길이(Content-Length, 바이트 수로 본문이 어디서 끝나는지 알림) · 새로 만든 자원의 주소(Location)처럼 메시지에 대한 부가 정보를 담고, 빈 줄로 끝난다.'],
  ['b', '본문', '실제로 보내는 데이터이다. 빈 줄 다음에 온다. GET처럼 본문을 보내지 않는 요청도 있고, 204처럼 본문이 없는 응답도 있다.'],
  ['s', '상태 코드', '서버가 처리 결과를 알리는 세 자리 숫자로, 응답에만 있다. 201은 “새 자원을 만들었다”는 뜻이고, 새 메모의 주소는 Location 헤더로 알려 준다.'],
] as const;

export const methodDiagrams: Record<string, [string, string][][]> = {
  GET: [
    [['node c', '메모 앱'], ['wire2 r', 'GET /memos/1'], ['node s', '메모 API']],
    [['node c', '메모 앱'], ['wire2 l', '200 · {"id": 1, …}'], ['node s', '메모 API']],
  ],
  POST: [
    [['node c', '메모 앱'], ['wire2 r', 'POST /memos {"text": …}'], ['node s', '메모 모음']],
    [['node c', '메모 앱'], ['wire2 l', '201 · Location: /memos/3'], ['node s', '메모 모음']],
    [['node c', 'B3-2'], ['wire2 r', 'POST /v1/chat/completions'], ['node s', 'AI API']],
    [['node c', 'B3-2'], ['wire2 l', '200 · 생성한 글'], ['node s', 'AI API']],
  ],
  PUT: [
    [['node c', '메모 앱'], ['wire2 r', 'PUT /memos/1 {"text": …, "done": true}'], ['node s', '메모 1']],
    [['node c', '메모 앱'], ['wire2 l', '200 · 바뀐 메모 1'], ['node s', '메모 1']],
  ],
  PATCH: [
    [['node c', '메모 앱'], ['wire2 r', 'PATCH /memos/1 {"done": true}'], ['node s', '메모 1']],
    [['node c', '메모 앱'], ['wire2 l', '200 · done만 바뀐 메모 1'], ['node s', '메모 1']],
  ],
  DELETE: [
    [['node c', '메모 앱'], ['wire2 r', 'DELETE /memos/2'], ['node s', '메모 2']],
    [['node c', '메모 앱'], ['wire2 l', '204 · 본문 없음'], ['node s', '(메모 2 없음)']],
  ],
  HEAD: [
    [['node c', 'GET'], ['wire2 l', '200 · 헤더 + 본문 {"id": 1, …}'], ['node s', '메모 1']],
    [['node c', 'HEAD'], ['wire2 l', '200 · 헤더만 (본문 없음)'], ['node s', '메모 1']],
  ],
  OPTIONS: [
    [['node c', '클라이언트'], ['wire2 r', 'OPTIONS /memos'], ['node s', '메모 모음']],
    [['node c', '클라이언트'], ['wire2 l', '204 · Allow: GET, POST, OPTIONS'], ['node s', '메모 모음']],
  ],
  CONNECT: [
    [['node c', '① 클라이언트'], ['wire2 r', 'CONNECT memo.example:443'], ['node p', '프록시'], ['wire2 r', '연결'], ['node s', '메모 서버']],
    [['node c', '② 클라이언트'], ['wire2 l', '200 · 터널 열림'], ['node p', '프록시'], ['', ''], ['', '']],
    [['node c', '③ 클라이언트'], ['wire2  tun', '🔒 TLS 시작 · 암호화된 데이터'], ['node p', '그대로 통과'], ['wire2  tun', '🔒 암호화된 데이터'], ['node s', '메모 서버']],
  ],
  TRACE: [
    [['node c', '클라이언트'], ['wire2 r', 'TRACE /'], ['node p', '프록시'], ['wire2 r', '+ Via: 프록시'], ['node s', '서버']],
    [['node c', '클라이언트'], ['wire2 l', '200 · 서버가 받은 요청(민감한 필드 제외)'], ['node p', '프록시'], ['wire2 l', ''], ['node s', '서버']],
  ],
};
