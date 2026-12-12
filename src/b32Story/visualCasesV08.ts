import { recordedPrLines } from './visualEvidenceV08';

// Case labels, values and provenance from the approved S1 visual drafts.
export const gitCases = [
  { label: '① 변경 있음(이번 실습)', cmd: '변경 상태 묻기', code: 0, out: "' M README.md'", err: "''",
    rule: 0, next: '여섯 번 모두 성공 → 상태 칸에 README.md 한 줄 → 다음 장면에서 글로 만듦', tone: 'ok', src: '시험 입력 R10 · 상태 칸 실측 2026-11-25' },
  { label: '② 변경 없음', cmd: '변경 상태 묻기', code: 0, out: "''  (빈 글도 정상)", err: "''",
    rule: 0, next: '명령은 성공 · 상태 칸이 비어 있음 → “변경 사항이 없습니다.” · 외부 AI 요청 0 · 종료 코드 0', tone: 'ok', src: '시험 입력 R10' },
  { label: '③ stderr에 진행 정보', cmd: 'git clone (일반 Git 동작의 예 · B3-2는 실행하지 않음)', code: 0, out: "''", err: "'copy'에 복제합니다... 완료.",
    rule: 0, next: 'stderr에 글이 있어도 종료 코드 0이면 성공', tone: 'ok', src: '시험 입력 R10 · 일반 Git 동작' },
  { label: '④ 실패(저장소 밖)', cmd: 'git status --short (재현 R10) · 실제 프로그램은 그보다 앞선 저장소 확인에서 멈춤(R3)', code: 128, out: "''", err: 'fatal: … 깃 저장소가 아닙니다: .git',
    rule: 1, next: 'stderr 글을 오류 안내로 씀 → “오류: fatal: … 깃 저장소가 아닙니다: .git” · 프로그램 종료 코드 1 · 외부 AI 요청 0', tone: 'stop', src: '값: 시험 입력 R10(git status 재현) · 프로그램 출력: 시험 입력 R3(첫 명령인 저장소 확인에서 멈춤) · 판정 해석 _git()' },
];

export const httpCases = [
  { label: '① 200 정상', status: '200', body: '{ "choices": [ … ] }  JSON', rule: 0,
    next: '오류 상태가 아님 → 본문을 읽음 · 이 200은 최소 연결 요청에서 받은 실측이다. 초안 요청이 성공하면 다음 장면의 경로로 글을 꺼낸다(개념 흐름).', tone: 'ok', src: '200과 JSON 본문: 실측 2026-11-25 “안녕하세요” 최소 연결 요청 — 초안 요청과 다른 별도 요청 · 초안 요청의 상태 코드는 기록 없음' },
  { label: '② 400 오류 응답', status: '400', body: '이 실행의 본문은 기록 없음 · 프로그램은 읽지 않음', rule: 2,
    next: '오류: AI API 응답 오류 (HTTP 400). · 다시 보내지 않음 · 요청 횟수 1 · 종료 코드 1', tone: 'stop', src: '오류 문장: 실측 2026-11-25 첫 python3 main.py commit 실행 · 별도 진단 요청(Python 직접 · curl)에서는 400과 HTML 오류 페이지를 관찰(설명 보기 P) · 원인 미확인' },
  { label: '③ 401 · 403', status: '401 · 403', body: '읽지 않음', rule: 1,
    next: '오류: 인증 또는 권한 오류 (HTTP 401). — 403이면 (HTTP 403). · 다시 보내지 않음 · 요청 횟수 1 · 종료 코드 1', tone: 'stop', src: '401: 회귀 기록(모의 401 테스트) · 403: 해석 ai_client.py(테스트 없음)' },
  { label: '④ 응답 없음', status: null, body: null, rule: 3,
    next: '오류: AI API 네트워크 연결에 실패했습니다. · 다시 보내지 않음 · 요청 횟수 1 · 종료 코드 1', tone: 'stop', src: '연결 실패: 회귀 기록(모의 연결 실패 테스트) · 30초 대기 초과: 해석 ai_client.py(테스트 없음) — 그림은 응답 전 대기 초과 · 상태 코드를 받은 뒤 본문을 읽다 30초를 넘겨도 같은 문구(이때는 응답 없음이 아님)' },
];

export const contextChecks = [
  ['①', '비밀 파일로 보이는 경로(.env · id_rsa · .pem 등)', 'regex', '변경 경로가 이 모양과 맞으면 멈춤'],
  ['②', '여섯 칸을 글 한 편으로 잇기', null, '칸마다 제목 줄을 붙임'],
  ['③', '끝나지 않은 개인 키 블록', 'regex', '시작 표지는 있는데 완전한 블록이 하나도 없으면 멈춤'],
  ['④', '다섯 모양 가리기', 'regex', '맞으면 가리고 계속', '개인 키 블록 · 이메일 · Bearer 토큰 · 비밀 이름 뒤 값 · 알려진 토큰'],
  ['⑤', '글자 수 16,000자', 'len', '넘으면 멈춤 · 외부 API가 아니라 이 프로그램이 정한 한도'],
];
export const contextCases = [
  { tag: '<span class="tag real">실측</span>', fname: 'README.md', line: '+실습 메모: AI가 작성한 초안은 사람이 검토한다.',
    st: ['pass', 'run', 'pass', 'pass', 'pass'], note: [null, null, null, '가릴 모양 없음', '535자'],
    state: '<span class="state ok">✓ 통과 · 그대로</span>', term: 'Git 문맥 535자 · 바뀐 곳 없음', outnote: '외부 AI 요청은 아직 0 · 다음은 규칙 준비',
    src: '출처 · 입력과 535자: 실측 2026-11-25 · 검사 동작: 해석 security.py (194a96c)', live: '① 통과. 걸린 검사 없음. Git 문맥 535자.' },
  { tag: '<span class="tag virtual">교육용 가상 예시</span>', fname: '<span class="hl-stop">.env</span>', line: '(.env 파일의 변경 · 화면에 표시하지 않음)',
    st: ['stop', 'skip', 'skip', 'skip', 'skip'], note: ['.env 모양', null, null, null, null],
    state: '<span class="state stop">■ 멈춤</span>', term: '<span class="err">오류: 비밀 파일로 보이는 경로가 변경 목록에 있어 전송을 중단했습니다.</span>\nAI API 요청 횟수: 0', outnote: '종료 코드 1 · 글을 만들기 전에 멈춤 · 외부로 보낸 것 없음',
    src: '출처 · 입력: 교육용 가상 예시(README.md 대신 .env를 바꿔 스테이징) · 결과: 시험 입력 D5 2026-12-03 · 해석 security.py:22~23', live: '② 멈춤. 파일 이름 검사에 걸림. 요청 0, 종료 코드 1.' },
  { tag: '<span class="tag virtual">교육용 가상 예시</span>', fname: 'README.md', line: '+실습 메모: AI가 작성한 초안은 사람이 검토한다. 문의: <span class="hl-mask">student@example.com</span>',
    st: ['pass', 'run', 'pass', 'mask', 'pass'], note: [null, null, null, '이메일 모양', null],
    state: '<span class="state mask">◐ 가림 후 계속</span>', term: '+실습 메모: AI가 작성한 초안은 사람이 검토한다. 문의: <span class="hl-mask">[REDACTED EMAIL]</span>', outnote: '이메일을 [REDACTED EMAIL]로 바꾼 문맥으로 계속 진행',
    src: '출처 · 입력: 교육용 가상 예시 · 결과: 시험 입력(정규식 직접 실행 2026-12-10, 작성자 보고) · 회귀 기록(가림) · 해석 security.py:37', live: '③ 가림 후 계속. 이메일 모양이 [REDACTED EMAIL]로 바뀜.' },
];
export const contextLbl = { pass: '통과', run: '실행', stop: '걸림 → 멈춤', mask: '걸림 → 가림', skip: '실행 안 됨' };

export const requestGates = ['API 주소: HTTPS · 사용자 정보 · 쿼리 없음', '모델 이름 입력됨', 'API 키 입력됨 · 키가 있는지만 확인', '생성 설정이 범위 안 · 지정했을 때만'];
export const requestCases = [
  { g: ['ok', 'ok', 'ok', 'na'], t: null, m: null, stop: false,
    state: '<span class="state ok">✓ 본문 완성</span>', term: '아직 보내지 않음\nAI API 요청 횟수: 0', note: '선택 키 없이 model · messages만 · 다음 장면에서 보냄',
    src: '출처 · 키 목록: 시험 입력 R8(전송 없음) · 구조: 해석 ai_client.py · 값: 실측 2026-11-25(gpt-5-mini · 535자)', live: '① 지정 안 함. temperature와 max_tokens 키를 넣지 않음. 본문 완성.' },
  { g: ['ok', 'ok', 'ok', 'ok'], t: '0.2', m: '500', stop: false,
    state: '<span class="state ok">✓ 본문 완성</span>', term: '아직 보내지 않음\nAI API 요청 횟수: 0', note: '선택 키 두 개가 함께 들어감 · 다음 장면에서 보냄',
    src: '출처 · 키 목록: 시험 입력 R8(0.2 · 500은 시험 입력 값, 전송 없음) · 지원 여부: 미확인', live: '② 지정함. temperature 0.2, max_tokens 500이 본문에 들어감.' },
  { g: ['ok', 'ok', 'ok', 'stop'], gnote: '입력값 temperature 3', t: '—', m: '—', stop: true,
    state: '<span class="state stop">■ 멈춤</span>', term: '<span class="err">오류: temperature는 0~2 범위여야 합니다.</span>\nAI API 요청 횟수: 0', note: '종료 코드 1 · 본문을 만들기 전에 멈춤',
    src: '출처 · 시험 입력 R4(범위 검사, 전송 없음) · 해석 ai_client.py:18~19', live: '③ 범위 밖. 본문을 만들지 않고 멈춤. 요청 0.' },
];

const TITLE = recordedPrLines.title;
const WHY = recordedPrLines.why;
const WHAT = recordedPrLines.what;
export const HOWTO_AI = '- (AI가 쓴 문장 · 기록 없음)';
const RUN = recordedPrLines.run;
export const outputChecks = [
  ['①', '구조', 'regex', 'Title → Why → What → How to Test 순서의 모양'],
  ['②', '제목 글자 수', 'len', '8~80자'],
  ['③', '테스트 수행 주장', 'regex', '제목 · Why · What에서 정해 둔 대표 표현'],
  ['④', '불릿', 'regex', '세 부분마다 “- ” 뒤에 내용이 있는 줄 하나 이상'],
];
export const outputCases = [
  { tag: '<span class="tag virtual">실측 출력에서 재구성한 교육용 입력</span>', otag: '<span class="tag real">실측 2026-11-25</span>', http: '성공 응답 · 이 실행의 상태 코드는 기록 없음', extra: null, howto: true,
    st: ['pass', 'pass', 'pass', 'pass'], note: ['', '32자', '없음', '각 1개'], post: true,
    stdout: '=== 검토용 초안: PR ===\nTitle: ' + TITLE + '\n## Why …\n## What …\n## How to Test\n<span class="hl-ok">' + RUN + '</span>\n=== 끝: 내용을 확인한 뒤 사용하세요 ===',
    stderr: 'AI API 요청 횟수: 1', exit: 0, warn: '',
    src: '출처 · 터미널 출력: 실측 2026-11-25(제목 32자는 실측 출력에서 셈) · 왼쪽 초안: 그 출력에서 재구성(AI가 쓴 원래 How to Test와 원본 응답은 기록 없음) · 검사: 해석 validators.py (194a96c)', live: '① 네 검사 통과. How to Test 교체 후 출력. 종료 코드 0.' },
  { tag: '<span class="tag virtual">교육용 예시 · R9 조건</span>', otag: '<span class="tag">시뮬레이션</span>', extra: null, howto: false,
    st: ['stop', 'skip', 'skip', 'skip'], note: ['How to Test 없음', '', '', ''], post: false,
    stdout: '<span class="dim">(없음)</span>', stderr: '<span class="err">오류: PR 제목 또는 필수 섹션(Why, What, How to Test)이 없습니다.</span>\nAI API 요청 횟수: 1', exit: 1, warn: '',
    src: '출처 · 시험 입력 R9(검증기 단독 실행) · 문장은 실제 초안에서 How to Test를 뺀 교육용 예시 · 다시 요청하지 않음: 해석 main.py', live: '② 구조 검사에서 거부. 종료 코드 1, 요청 1.' },
  { tag: '<span class="tag virtual">교육용 가상 예시</span>', otag: '<span class="tag">시뮬레이션</span>', extra: { text: '- 변경 후 테스트를 통과했습니다.', cls: 'hl-stop' }, howto: true,
    st: ['pass', 'pass', 'stop', 'skip'], note: ['', '32자', '“테스트를 통과”', ''], post: false,
    stdout: '<span class="dim">(없음)</span>', stderr: '<span class="err">오류: PR 본문에 확인되지 않은 테스트 수행 주장이 있습니다.</span>\nAI API 요청 횟수: 1', exit: 1, warn: '',
    src: '출처 · 교육용 가상 예시 · 판정: 시험 입력(정규식 직접 실행 2026-12-10, 작성자 보고) · 회귀 기록(테스트 주장 거부)', live: '③ 테스트 수행 주장 표현에서 거부. 종료 코드 1, 요청 1.' },
  { tag: '<span class="tag virtual">교육용 가상 예시</span>', otag: '<span class="tag">시뮬레이션</span>', extra: { text: '- 변경 내용의 검증을 마쳤습니다.', cls: 'hl-mask' }, howto: true,
    st: ['pass', 'pass', 'pass', 'pass'], note: ['', '32자', '정해 둔 표현이 아님 → 지나감', '각 1개 이상'], post: true,
    stdout: '=== 검토용 초안: PR ===\nTitle: ' + TITLE + '\n## Why …\n## What …\n<span class="hl-mask">- 변경 내용의 검증을 마쳤습니다.</span>\n## How to Test\n<span class="hl-ok">' + RUN + '</span>\n=== 끝: 내용을 확인한 뒤 사용하세요 ===',
    stderr: 'AI API 요청 횟수: 1', exit: 0, warn: '형식 통과 ≠ 사실 · 이 문장처럼 정해 둔 표현과 다르게 쓴 주장은 정규식이 찾지 못한다. 사실인지는 사람이 확인한다(장면 13).',
    src: '출처 · 교육용 가상 예시 · 판정: 시험 입력(정규식 직접 실행 2026-12-10, 작성자 보고: “검증을 마쳤습니다”는 찾지 못함)', live: '④ 네 검사 통과. 다르게 쓴 주장은 지나감. 종료 코드 0.' },
];
export const outputLbl = { pass: '통과', stop: '걸림 → 거부', skip: '실행 안 됨' };
