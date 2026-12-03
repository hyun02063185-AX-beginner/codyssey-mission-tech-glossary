# RESUME — B3-2 미션 개념지도 / Phase A 설계

> 다른 PC·새 채팅·새 에이전트는 이 문서와 Git 상태로 이어받는다. 대화 기록이나 Herdr 화면에 의존하지 않는다. 기록과 실제가 다르면 `git fetch` 후 Git 실측을 따른다.

- Updated: 2026-12-03 (Claude)
- Repo / Branch / Base SHA / HEAD: `hyun02063185-AX-beginner/codyssey-mission-tech-glossary` / `content/b32-concept-map-plan` / `81d5c272af8010389fbca182b630e9266530210e` / 이 문서를 담은 커밋(`git log -1 --format=%H -- reports/b32-concept-map-plan/RESUME.md`)
- Notion mission card / standard version: [B3-2 카드](https://app.notion.com/p/3d462d4e038081c0a49ef344c7cea6a9) / [미션 운영 표준](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) v1.3 (2026-12-02). Notion 동기화는 하지 않았다(Milestone 아님).
- Phase / Gate: 개념지도 Phase A(설계·시각 시안) 완료 · START = **PASS** · STORY = v0.7 승인 결과 재사용 · VISUAL_DESIGN = **시안 제출, Owner 판정 대기** · CONTENT / VISUAL_QA / RELEASE = 미진행
- Environment (2026-12-03 확인): Windows 11 Pro 10.0.26300 · Git Bash(Bash 도구)·PowerShell 7(`WindowsApps\pwsh`) · Herdr 0.9.5 (`HERDR_ENV=1`) · Codex CLI 0.173.0 · `gpt-6.2-sol` · reasoning high · sandbox `read-only` · approval `on-request` · `--no-daemon` · pane PATH에서 `\WindowsApps` 제외 · Node v24.16.0 · Git 2.54.0 · 시안 포트 5188
- Changed files (모두 신규, 기존 파일 수정 0):
  - `content/mission-stories/main-m06/concept-map-design-v0.1.md` — 설계서(START_GATE·노드·관계·배치·왕복·미등록 용어·강의 시연·구현 범위·결정·미확인)
  - `content/mission-stories/main-m06/concept-map-draft-v0.1.json` — 데이터 초안(공통 엔진 형태 + 설계 전용 `kind`·`rationale`)
  - `reports/b32-concept-map-plan/` — README · RESUME · codex-brief · codex-review · layout.mjs · validate_draft.py · render_tables.py · capture.mjs · preview/(index.html·main.tsx·navigation.ts·preview.css·vite.config.mts) · captures/(PNG 20 + capture-log.txt)
- Unchanged / protected: v0.7 스토리(`learning-v0.7.md`·`design-v0.7.md`·`src/b32Story/**`), 공통 엔진 `src/missionConceptMap/**`, 라우터, `src/missionLearning.ts`, 용어사전 canonical, 다른 미션 콘텐츠와 `reports/` 다른 폴더
- Owner-verified facts and evidence: v0.7 정식 공개(PR #54, main `c335c22`, 릴리스 기록 `reports/b32-learning-refine-v07/`). 미션 수행 저장소 `Codyssey_B3-2` `be21c49` 원문(main.py·ai_gitgen/*). 2026-11-25 Owner 실제 실행 기록(v0.7이 참조)
- QA command / result / baseline / unverified:
  - `node reports/b32-concept-map-plan/layout.mjs` → 1960×804, 교차 0·겹침 0·카드 통과 0 (**JSON `layout`을 다시 쓴다**)
  - `python reports/b32-concept-map-plan/validate_draft.py` → PASS (공통 계약 + 연결성 + 경로 + v0.7 ID·제목 + 생성 용어 ID + 층 규칙)
  - `python reports/b32-concept-map-plan/render_tables.py` → 설계서 표 재생성
  - 시안: `npx vite --config reports/b32-concept-map-plan/preview/vite.config.mts` → `node reports/b32-concept-map-plan/capture.mjs .` → 20장, 콘솔 오류 0, 가로 넘침 0, 테마 적용, 링크 확인 8건
  - 미실행: 사이트 `npm run build`, Playwright 회귀(사이트 코드 변경 없음 — Phase C에서), 독립 시각 QA
- Herdr agents + boundaries: Lead = Claude(Opus 5.5 High, 이 세션) — 파일 작성·로컬 커밋. Worker = Herdr `codex-b32map`(pane `w1:p8`, read-only) — 엔진 분석·설계 검토만, 파일 수정·커밋·push 금지. 다른 pane의 `codex-b41c3`(B4-1 작업용)은 이 작업과 무관하며 건드리지 않았다. Full Access·전역 권한 확대 없음.
- Codex review result: 1차 엔진 분석(공통 엔진 재사용, 엔진 변경 0) → 2차 설계 검토 `NEEDS_FIX` → 반영 → 재확인 2회 → **`READY_FOR_OWNER`** (OPEN 2: 모바일 첫 화면 D-9 · 실제 `b32-map` 복귀는 Phase C). 기록: [codex-review.md](codex-review.md)
- Next responsible agent and precise next step: **Owner** — 설계서 §11 결정(D-1~D-10)과 시안의 `VISUAL_DESIGN_GATE` 판정. 승인되면 Claude가 Phase C(웹 구현) 작업지시를 받아 설계서 §9 순서로 구현(데이터 이전 → `src/b32ConceptMap/` 래퍼·navigation·복귀 → `data:build` 검증 등록 → `b32V07` 한정 라우트·학습자료 등록 → Playwright 회귀) 후 구현 담당이 아닌 에이전트의 `VISUAL_QA_GATE`.
- Pending Owner decision: 설계서 §11 D-1(관계 의미 표시) · D-2("공통" 표기) · D-3(v0.7 호출부 `conceptHref` 두 줄) · D-6(v0.7 `safe-mode` 용어 교정) · D-7(미등록 용어 등록) · D-9(모바일 첫 화면). D-4·D-5·D-10은 Codex 권고로 반영했고 되돌릴 수 있다.
- Push / merge / publish state: 로컬 커밋만. **Push 대기(Owner)**: `git push origin content/b32-concept-map-plan`. main 병합·배포 없음. 교육장 Mac 초기화 전에 Owner push가 필요하다.
- Rebuild on a fresh Mac: `git clone` → `git switch content/b32-concept-map-plan` → `npm ci` → `npx playwright install chromium`(캡처 시, 스크립트는 `channel: 'chrome'` 사용 — 없으면 해당 옵션 제거) → 위 QA 명령
- WORK_LEVEL: L2 (새 미션 자료의 설계·시안, 사이트 코드 변경 없음) · LEAD_AGENT: Claude · REVIEW_AGENT: Codex `gpt-6.2-sol` high (1차 엔진 분석 · 2차 설계 검토 · 재확인) · REUSED_BASELINE: v0.7 `STORY_GATE` 승인 결과, B4-1 지도 시안·엔진 방식, 기준 `81d5c27`에서 Codex가 확인한 기존 Python 검증기 2종 PASS · QA_RUN: 위 QA 명령 · USAGE: 미측정
