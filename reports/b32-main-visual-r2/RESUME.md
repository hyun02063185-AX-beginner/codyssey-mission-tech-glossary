# B3-2 Main 6장면 시각 개선 — 작업 재개 문서 (RESUME)

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-12-18 · **구현 · 시험 · Claude 화면 검수 완료, Owner 실제 화면 검수 대기** |
| 저장소 · 브랜치 | `codyssey-mission-tech-glossary` / `content/b32-main-visual-r2` (worktree `C:/Users/user/glossary-b32-main-visual`) |
| 기준 | `origin/main` `bb705cc` (PR #70) |
| 역할 | 구현 Codex `gpt-6.2-sol` high(Herdr pane, [codex-brief.md](codex-brief.md)) · 시험 실행, 화면 검수, 결함 수정 Claude Opus 5.5 |
| Push · 병합 | Claude는 로컬 커밋까지. push는 Owner. **Owner 검수 전 main 병합 금지** |

## 변경 장면 (Main)

| 장면 | 주소 `?unit=` | 시각 중심 | 바뀐 것 |
| --- | --- | --- | --- |
| 1 전체 동작 흐름 | `intro` | 7단계 흐름 | 단계 이름 24px, 출력은 한 줄 요약. 전체 실제 출력은 「실제 출력 전체 보기」에 원문 그대로 |
| 5 시스템 프롬프트 | `prompt` | 요구사항 ↔ 프롬프트 문장 | 프롬프트 전문 줄바꿈 표시, 고른 요구사항과 짝 문장을 같은 색 · `↔`로 연결 |
| 8 Temperature | `temperature` | 확률 막대 | 막대 8px → 36px, 이름 옆에 확률, 현재 값 56px, 조작부와 그래프를 한 영역으로 |
| 9 Max Tokens | `max-tokens` | 한도와 만들어진 양 | 0~80 막대에 생성량과 한도선, 끊김 · 완성, 통과 · 거부 구분. 장면 8과 같은 골격 |
| 11 응답 JSON | `response-extract` | 추출 경로 ①~④ | 경로와 JSON 줄을 같은 번호로 연결, 내부 스크롤 제거, 읽지 않는 필드 표시 |
| 13 사람의 판단 | `human-judgment` | diff ↔ 초안 세 문장 | 근거 있음 / AI 추측 / 프로그램 문구를 색 · 기호 · 선으로 구분, 검토 · 고치기 단계 강조 |

## 코드

- 새 파일 `src/b32Story/B32MainVisualsR2V08.tsx` · `b32MainVisualsR2V08.css`(`.b32-v08 .b32-main-r2` 안으로 한정).
- `B32VisualsV08.tsx`는 여섯 case만 새 컴포넌트로 바꿈. `B32VisualAiV07.tsx`는 v0.7과 공유하므로 데이터 `export`만 추가.
- 원고 · 프롬프트 원문 · `simulationV05.ts` · 공통 셸 · 공통 CSS 무변경.

## 검수 결과

| 검사 | 결과 |
| --- | --- |
| 6장면 × 1280/1440/1920 × Dark/Light × 기본/P/인덱스/둘 다 + 조작 뒤 = 186상태 | 가로 넘침 · 잘림 · 겹침 · 15px 미만 · 대비 4.5 미달 · 44px 미달 0 ([after/audit.tsv](after/audit.tsv)) |
| Playwright `b32-story-v08.spec.ts` | 64/64 (기존 61 + 신규 3) |
| Playwright v0.7 `b32-learning-refine-v07.spec.ts` | 26/26 (화면 결함 수정 전 실행. 이후 변경은 V08 전용 파일뿐) |
| 단위 시험 `src/b32Story` · `missionUI` · `b32ConceptMap` · `tsc -b` · `vite build` | 283/283 · 통과 · 통과 |
| 보호 화면 전후 대조(다른 Main 7 · 관점 전용 3 · 허브 · REST 8 · Git 4, 1440/1920 × 두 테마) | 92장 바이트 일치. 2차 대조의 `stage-3` 1440 Light 1장은 오른쪽 위 2×33px 차이가 났고, 다시 캡처한 3회는 일치 |
| 외부 요청 | 측정 · 시험 중 외부 주소 요청 0, 실제 AI API 호출 없음 |

- 1280 · 1440에서는 P와 인덱스가 서랍 하나를 함께 쓰는 기존 동작이라 “둘 다” 상태는 인덱스만 열린 화면이다. 동시에 열린 화면은 1920에서 확인했다.
- `data:build`를 포함한 `npm run build`는 데이터 변경이 없어 실행하지 않았다.
- Claude 검수에서 찾아 고친 것: 목록 들여쓰기로 장면 8 눈금과 막대가 22px 어긋남, 장면 9 눈금 시작값(1 → 0), 장면 1 commit → pr로 이어져 보이던 화살표, 과한 세로 여백, 장면 13 사람 단계 크기, 1000px 흐름 화살표 2개 누락, 신규 시험의 넘침 비교식(스크롤바 자리 −15).

## 다시 실행

```bash
npx vite --mode b32-v08 --host 127.0.0.1 --port 4180 --strictPort
# http://127.0.0.1:4180/#/missions/main-M06/story?unit=intro
B32_V08=1 PLAYWRIGHT_PORT=4190 npx playwright test playwright/b32-story-v08.spec.ts
```

Windows(`core.autocrlf=true`)에서는 원고가 CRLF면 화면이 멈춘다. 이 worktree는 `content/mission-stories/main-m06`과 `src/b32Story/prompts-v04.txt`의 줄 끝만 LF로 맞춰 두었다. `git status`에 M으로 보이지만 내용 차이는 없으며 **스테이징하지 않는다**.

## 다음 단계

1. Owner 실제 화면 검수 → 의견이 있으면 이 브랜치에서 보완
2. 승인 뒤 Owner push · PR · main 병합
