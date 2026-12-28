# B4-2 본편 통합 독립 검토 지시서 (Claude Opus, 읽기 전용)

구현 담당(Codex)과 원고 담당이 아닌 사람의 눈으로 검토한다. 파일을 고치지 않는다. 결과는 답변으로만 낸다.

읽을 것
- 원고: `content/mission-stories/main-m08/story-r3-content-v0.1.md` (이전 원고는 같은 폴더의 `story-r2-content-v0.1.md`)
- 구현: `src/b42Story/`(특히 `steps/`, `stepCopy.ts`, `mainCopy.ts`, `mainVisuals.tsx`, `B42Frame.tsx`), 검사: `screenCopy.test.ts`, `playwright/b42-story.spec.ts`
- 승인된 시안의 원고와 근거: `reports/b42-interactive-story-pilot/design*.md`, `evidence-map.md`, `prototypes/b42-*-pilot/index.html`
- 원본 증적 사본과 시연 안내서: `test-results/b42-ev/`(이하 `ev`)
- 화면 캡처: `test-results/b42-integrated/`. 이름은 `화면-단계-너비-테마.png`. 적어도 1 · 2 · 3 · 5-1 · 5-2 · 6-1 · 6-2 · 6-concept · 7-1 · 7-2 · 8-1 · 8-2 · 9-1 · 10-6 · 11-3 · 11-5 · 12를 1280과 1920, Dark와 Light를 섞어 본다.

검토 기준 (Owner 지시)
1. Agent의 목적(세 장애를 학습하기 위해 제공된 실습용 프로그램)이 처음 보는 사람에게 이해되는가
2. 미션의 요구와 실험으로 발견한 내용이 명확한가
3. CPU 시뮬레이션 핵심이 7의 2단계를 열자마자 보이는가
4. 사실과 추론이 구분되는가. 내부 구현을 확인했다고 읽히는 곳, Agent 전체를 단순 시뮬레이션으로 단정한 곳이 없는가. 실제 CPU 급상승 미관측과 PARTIAL이 유지되는가
5. Agent · Linux · Watch · Wrapper의 역할이 명확하고, Agent 내부 부하와 Linux가 잰 CPU를 섞은 곳이 없는가
6. 발표자 없이 스스로 학습할 수 있는가
7. 승인된 그림과 실측 근거가 유지되는가. 숫자가 근거와 같은가
8. 12페이지의 연결(이어받기 · 다음 단계 · 용어가 처음 나오는 순서)이 자연스러운가
9. 동료평가 시연 문서(`ev/peer-review.md`)와 STEP · 제목 · 설명이 맞는가

구현도 읽고 실제로 문제가 되는 버그(재생 · 단계 주소 · 접근성 · 다른 미션에 새는 CSS)를 찾는다. 취향에 따른 재설계나 새 기능은 제안하지 않는다.

출력: RESULT_BEGIN ~ RESULT_END 사이에 기준 1~9의 PASS/FAIL과 한 줄 근거, 이어서 지적을 심각도(반드시 고침 / 권장)와 파일:행 또는 화면-단계, 고칠 문장까지 적는다. 문제가 없으면 없다고 쓴다.
