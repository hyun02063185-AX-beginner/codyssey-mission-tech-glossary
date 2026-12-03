# RESUME — B3-2 미션 개념지도 / Phase C 웹 통합

> 다른 PC·새 채팅·새 에이전트는 이 문서와 Git 상태로 이어받는다. 대화 기록이나 Herdr 화면에 의존하지 않는다.
> 기록과 실제가 다르면 `git fetch` 후 Git 실측을 따른다.

## 현재 위치

- **Updated:** 2026-12-03 (Claude).
- **Repo / Branch:** `hyun02063185-AX-beginner/codyssey-mission-tech-glossary` / `content/b32-concept-map-plan`.
- **Base / 승인 설계 / HEAD:**
  - Base `81d5c272af8010389fbca182b630e9266530210e`.
  - Phase A 승인 설계 `c6ccb474e5199d7b8b5ba8520d3db32ec2c374b0`.
  - HEAD는 이 문서를 담은 커밋이다(`git log -1 --format=%H -- reports/b32-concept-map-plan/RESUME.md`).
- **Notion:** [B3-2 카드](https://app.notion.com/p/3d462d4e038081c0a49ef344c7cea6a9), [미션 운영 표준](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) v1.3. 동기화하지 않았다(main 병합 Milestone 전).

## 단계와 게이트

| 게이트 | 상태 |
| --- | --- |
| START | **PASS** (Phase A 재사용) |
| STORY | v0.7 승인 결과 재사용 |
| VISUAL_DESIGN | **PASS** — Owner 승인, D-1~D-10 처리 확정 |
| CONTENT | **PASS** (Claude) — 데이터가 승인 초안과 같다. 설계 전용 필드만 제거했고 빌드 검증과 변형 테스트를 통과했다 |
| VISUAL_QA | **PASS** (구현 담당이 아닌 Claude의 실제 화면 검수) — 1920~360, 94/94 |
| RELEASE | 미진행 — Owner 통합 검수와 main 병합 대기 |

## 환경과 에이전트

- **환경 (2026-12-03 확인):**
  - Windows 11 Pro 10.0.26300, Git Bash(Bash 도구), PowerShell 7(`WindowsApps\pwsh`).
  - Herdr 0.9.5, Codex CLI 0.173.0 `gpt-6.2-sol` high, Node v24.16.0, Git 2.54.0, Python 3.14.6.
  - `core.autocrlf=true`.
- **Lead — Claude** (Opus 5.5 High, 이 세션):
  - 데이터 승격, 빌드 검증, 작업지시.
  - 독립 브라우저 QA와 기록, 로컬 커밋.
- **Worker — Herdr `codex-b32map`** (pane `w1:p8`):
  - Phase A에서는 read-only였다. Phase C에서 같은 pane에서 `-s workspace-write -a on-request --no-daemon`으로 다시 시작했다. pane PATH는 `\WindowsApps`를 빼서 만든 그대로다.
  - 웹 구현과 `tsc`만 했다. 커밋·push·stash는 금지했다. 권한 상승 요청은 0건이었다.
  - Full Access와 전역 권한 변경은 없었다. 다른 pane과 미션은 건드리지 않았다.
- **동시 수정 방지:** Claude와 Codex가 맡은 파일이 겹치지 않았다([codex-brief-c.md](codex-brief-c.md) §0·§1).

## Phase C 변경 파일

| 담당 | 파일 |
| --- | --- |
| Claude | `data/mission-story-maps/main-m06/concept-map.json` (신규) |
| Claude | `scripts/validate_b32_concept_map.py` · `scripts/test_validate_b32_concept_map.py` (신규) |
| Claude | `package.json` (`data:build`에 B3-2 검증 1개 추가) |
| Claude | `reports/b32-concept-map-plan/` — codex-brief-c · promote-data.mjs · qa.mjs · qa-captures/(PNG 26 + qa-log.txt). README·RESUME·codex-review는 갱신 |
| Codex | `src/b32ConceptMap/**` (신규 6) · `playwright/b32-concept-map.spec.ts` (신규) |
| Codex | `src/App.tsx` · `src/missionLearning.ts` |
| Codex | `src/b32Story/B32StoryV07.tsx` · `B32HubV07.tsx` — D-3 승인, 각 import 1줄 + prop 1개 |

**변경 0으로 유지한 것:**
- 공통 엔진 `src/missionConceptMap/**`.
- v0.7 원고와 그 밖의 `src/b32Story/**`.
- 다른 미션 지도·스토리, 용어사전 canonical(`data/curated/**`), 생성 데이터.
- Phase A 설계서·초안·시안·captures.

## 커밋하지 않은 작업 트리 상태 (의도적)

- **LF로 바꾼 원문 21개:** `?raw`로 읽히는 B3-2 원문(`content/mission-stories/main-m06/**`의 증거·원고, `src/b32Story/prompts-v04.txt`, `reports/b32-learning-hub-v06/owner-instruction.md`)의 작업 사본을 LF로 바꿨다.
  - 내용은 HEAD와 바이트 단위로 같고 `git diff`는 비어 있다. `git status`에는 ` M`으로 보인다.
  - 이유: 이 PC에서는 CRLF 체크아웃 때문에 v0.7 스토리가 빈 화면이 된다(기존 문제). 로컬 검수에 필요하므로 그대로 둔다.
  - 되돌리려면: `git checkout -- <파일>`.
- **되돌린 회귀 부수 효과:** 회귀 Playwright 실행이 다른 폴더의 `reports/**` 증거 286개를 다시 썼다(b11-web, b3-1-*, b61-concept-map, mission-learning-entry-ux, mission-ui-standard, glossary-visual). Claude가 그 경로만 `git restore`로 HEAD 상태로 되돌렸다.

## QA

명령과 결과는 [README.md](README.md) Phase C 절에 있다. 요약:

- `npm run build`: PASS.
- 검증기 단위 테스트: 2/2 (변형 16종 포함).
- vitest: 관련 113 통과. `src/b32Story` 실패 5파일은 기존 CRLF 환경 문제다.
- Playwright:
  - B3-2 지도 16/16, v0.7 26/26, 공개 빌드 33/33, v0.2 1/1.
  - 기본 모드 회귀 175 통과. 34 실패는 기존 `b31-story-map.spec.ts` 문구 불일치다.
- 검토 모드 4종 직접 확인: 지도 비노출 유지.
- Claude 독립 QA: `qa.mjs` 94/94, 캡처 26장.

## 다음 단계

**Owner** — 로컬 통합 검수:
- `npm run dev` → `#/missions/main-M06/story/concepts`.
- 미션 소개·v0.7 학습자료 메뉴에서 진입해 본다.

승인되면 Owner가 push와 PR을 만들고 main 병합·Pages 배포 여부를 결정한다. Claude는 병합·배포를 하지 않는다.

## Owner 결정 대기·범위 밖

- **D-6:** v0.7 `safe-mode` 용어 연결 교정 — 별도 유지보수.
- **D-7:** 미등록 용어 등록 — 별도 작업.
- **기존 실패 (이번 범위가 아님):**
  - `b31-story-map.spec.ts` 갱신.
  - 이 PC의 B3-2 원문 줄끝 설정(`.gitattributes`로 `eol=lf` 지정 여부).

## Push · 병합 · 배포

- 로컬 커밋만 했다. **Push 대기(Owner):** `git push origin content/b32-concept-map-plan`.
- main 병합과 배포는 하지 않았다.

## 새 Mac에서 다시 세우기

1. `git clone`
2. `git switch content/b32-concept-map-plan`
3. `npm ci`
4. `npx playwright install chromium` — 스크립트는 `channel: 'chrome'`을 쓴다. Chrome이 없으면 그 옵션을 뺀다.
5. `npm run build`
6. `npx vite --port 5191 --strictPort` → `node reports/b32-concept-map-plan/qa.mjs`

Mac·CI는 LF 체크아웃이라 CRLF 문제가 없다.

## 작업 기록

| 항목 | 내용 |
| --- | --- |
| WORK_LEVEL | L3 (공개 사이트 라우트·학습자료 등록, v0.7 호출부 최소 수정) |
| LEAD_AGENT | Claude |
| IMPLEMENT_AGENT | Codex `gpt-6.2-sol` high (workspace-write) |
| REVIEW_AGENT | Claude (독립 QA) |
| REUSED_BASELINE | Phase A 승인 설계·시안(`c6ccb47`), B4-1 C3 통합 방식 |
| QA_RUN | 위 QA |
| USAGE | 미측정 |
