/* 시안 B 공용 — Git 실행 결과와 HTTP 응답을 같은 틀로 그림.
   공통 틀: 위 줄 = 성공 여부 값(먼저 봄), 아래 줄 = 내용(값을 본 뒤 씀), 판정 칸.
   다른 모양: Git은 두 줄이 서로 다른 길(운영체제 · 파이프), HTTP는 한 응답 안의 두 칸, 응답이 없을 수 있음. */
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const GIT = [
    { label: '① 변경 있음(이번 실습)', cmd: '변경 상태 묻기', code: 0, out: "' M README.md'", err: "''",
      rule: 0, next: '여섯 번 모두 성공 → 상태 칸에 README.md 한 줄 → 다음 장면에서 글로 만듦', tone: 'ok', src: '시험 입력 R10 · 상태 칸 실측 2026-11-25' },
    { label: '② 변경 없음', cmd: '변경 상태 묻기', code: 0, out: "''  (빈 글도 정상)", err: "''",
      rule: 0, next: '명령은 성공 · 상태 칸이 비어 있음 → “변경 사항이 없습니다.” · 외부 AI 요청 0 · 종료 코드 0', tone: 'ok', src: '시험 입력 R10' },
    { label: '③ stderr에 진행 정보', cmd: 'git clone (일반 Git 동작의 예 · B3-2는 실행하지 않음)', code: 0, out: "''", err: "'copy'에 복제합니다... 완료.",
      rule: 0, next: 'stderr에 글이 있어도 종료 코드 0이면 성공', tone: 'ok', src: '시험 입력 R10 · 일반 Git 동작' },
    { label: '④ 실패(저장소 밖)', cmd: 'git status --short (재현) · 프로그램은 그 전에 저장소 확인에서 멈춤', code: 128, out: "''", err: 'fatal: … 깃 저장소가 아닙니다: .git',
      rule: 1, next: 'stderr 글을 오류 안내로 씀 → “오류: fatal: … 깃 저장소가 아닙니다: .git” · 프로그램 종료 코드 1 · 외부 AI 요청 0', tone: 'stop', src: '값: 시험 입력 R10(git status 재현) · 프로그램 출력: 시험 입력 R3(첫 명령인 저장소 확인에서 멈춤) · 판정 해석 _git()' },
  ];
  const HTTP = [
    { label: '① 200 정상', status: '200', body: '{ "choices": [ … ] }  JSON', rule: 0,
      next: '오류 상태가 아님 → 본문을 읽음 → 정상 경로라면 다음 장면에서 초안을 꺼냄(개념 흐름)', tone: 'ok', src: '200과 JSON 본문: 실측 2026-11-25 “안녕하세요” 최소 연결 요청 — 초안 요청과 다른 별도 요청 · 초안 요청의 상태 코드는 기록 없음' },
    { label: '② 400 오류 응답', status: '400', body: '이 실행의 본문은 기록 없음 · 프로그램은 읽지 않음', rule: 2,
      next: '오류: AI API 응답 오류 (HTTP 400). · 다시 보내지 않음 · 요청 횟수 1 · 종료 코드 1', tone: 'stop', src: '오류 문장: 실측 2026-11-25 첫 python3 main.py commit 실행 · 별도 진단 요청(Python 직접 · curl)에서는 400과 HTML 오류 페이지를 관찰(설명 보기 P) · 원인 미확인' },
    { label: '③ 401 · 403', status: '401 · 403', body: '읽지 않음', rule: 1,
      next: '오류: 인증 또는 권한 오류 (HTTP 401). — 403이면 (HTTP 403). · 다시 보내지 않음 · 요청 횟수 1 · 종료 코드 1', tone: 'stop', src: '401: 회귀 기록(모의 401 테스트) · 403: 해석 ai_client.py(테스트 없음)' },
    { label: '④ 응답 없음', status: null, body: null, rule: 3,
      next: '오류: AI API 네트워크 연결에 실패했습니다. · 다시 보내지 않음 · 요청 횟수 1 · 종료 코드 1', tone: 'stop', src: '연결 실패: 회귀 기록(모의 연결 실패 테스트) · 30초 대기 초과: 해석 ai_client.py(테스트 없음) — 그림은 응답 전 대기 초과 · 상태 코드를 받은 뒤 본문을 읽다 30초를 넘겨도 같은 문구(이때는 응답 없음이 아님)' },
  ];

  function judge(rules, active, tone) {
    return `<div class="judge"><div class="jt">Python의 판정</div>${rules.map((r, i) =>
      `<div class="rule ${i === active ? 'on ' + tone : ''}">${r}</div>`).join('')}</div>`;
  }

  window.renderGit = function (el, i, opts = {}) {
    const c = GIT[i];
    el.innerHTML = `
      <div class="chan git" data-dir="right">
        <div class="src node" data-tone="git"><span class="t">Git 프로세스</span><span class="d">${esc(c.cmd)}</span></div>
        <div class="lanes">
          <div class="rowlbl r1">성공 여부 값 · 먼저 봄</div>
          <div class="lane exit"><span class="os">운영체제</span><span class="line dashed"></span>
            <span class="pill ${c.code === 0 ? 'ok' : 'stop'}">종료 코드 ${c.code}</span><span class="cap">끝날 때 남긴 값 · 운영체제가 전달 · 통로가 아님</span></div>
          <div class="sep">다른 길</div>
          <div class="rowlbl r2">내용 · 값을 본 뒤 stdout 또는 stderr를 씀</div>
          <div class="lane"><span class="pname">stdout 통로</span><span class="line"></span><span class="pill">${esc(c.out)}</span></div>
          <div class="lane"><span class="pname">stderr 통로</span><span class="line"></span><span class="pill">${esc(c.err)}</span></div>
        </div>
        ${judge(['종료 코드 0 → stdout을 결과로 씀 · stderr는 보지 않음', '0이 아님 → stderr 글로 오류 안내 · 그 자리에서 멈춤'], c.rule, c.tone)}
      </div>
      ${opts.compact ? '' : `<p class="result ${c.tone}" aria-live="polite"><strong>${c.label}</strong> · ${esc(c.next)}</p>
      <p class="source">출처 · ${c.src} · 길 그림: 개념도</p>`}`;
  };

  window.renderHttp = function (el, i, opts = {}) {
    const c = HTTP[i];
    const env = c.status === null
      ? `<div class="broken"><span class="line"></span><span class="x">✕</span><span class="line"></span><span class="cap">응답 없음 · 상태 코드도 없음 (연결 실패 · 응답 전에 30초 대기 초과)</span></div>`
      : `<div class="envelope"><span class="envlbl">응답 한 통</span>
           <div class="cell head"><span class="k">상태 줄</span><span class="pill ${c.rule === 0 ? 'ok' : 'stop'}">상태 코드 ${c.status}</span><span class="cap">서버가 응답에 넣은 값</span></div>
           <div class="cell body"><span class="k">응답 본문</span><span class="pill">${esc(c.body)}</span></div>
         </div><span class="flowarrow" aria-hidden="true">◀━━</span>`;
    el.innerHTML = `
      <div class="chan http" data-dir="left">
        ${judge(['오류 상태가 아님 → 본문을 읽음', '401 · 403 → 인증 또는 권한 오류', '그 밖의 오류 상태 → AI API 응답 오류 (HTTP n)', '응답 없음 → 네트워크 연결에 실패'], c.rule, c.tone)}
        <div class="lanes">
          <div class="rowlbl r1">성공 여부 값 · 먼저 봄</div>
          <div class="rowlbl r2">내용 · 값이 성공이면 읽음</div>
          <div class="envwrap">${env}</div>
        </div>
        <div class="src node" data-tone="ai"><span class="t">외부 AI 서비스(서버)</span><span class="d">요청을 받아 처리</span></div>
      </div>
      ${opts.compact ? '' : `<p class="result ${c.tone}" aria-live="polite"><strong>${c.label}</strong> · ${esc(c.next)}</p>
      <p class="source">출처 · ${c.src} · 길 그림: 개념도</p>`}`;
  };
})();
