# Codex 작업지시 — B3-2 REST 사전 학습 시각 개선 S0 독립 검토 · 교차 검토

- **모델:** GPT-6.2 Sol High (`~/.codex/config.toml` `gpt-6.2-sol` · `high` 확인됨). 권한: Herdr 대화형은 `-s read-only -a never`, 비대화형은 `codex exec -s read-only`(exec에는 승인 옵션이 없다). 파일 수정 · 커밋 · push 금지. 결과는 표준 출력으로만 내고 Lead(Claude)가 파일로 옮긴다.
- **작업 위치:** worktree `C:/Users/user/glossary-b32-rest-visual`, 브랜치 `content/b32-rest-visual-r1`, 기준 `origin/main` `16b66fb`.
- **배경:** B3-2 사전 필수 학습 「HTTP와 REST의 이해」 8장(`?side=rest-http` … `rest-mission`)의 시각 완성도 개선. 목적은 공통 CSS 적용이 아니라 B4-1 미션 스토리처럼 핵심 개념이 크고 명확한 화면이다. 원고 · 순서 · 시뮬레이션 규칙 · 출처는 보호 대상.

## 1차 — 독립 검토 (Claude 문서를 읽기 전에)

`reports/b32-rest-visual-r1/design-plan.md` · `mockup/`을 **읽지 말고** 다음만 보고 판단한다.

- 원고 `content/mission-stories/main-m06/learning-v0.8.md` `### rest` 절
- 구현 `src/b32Story/B32PrereqV08.tsx` · `B32VisualsHttpRestV08.tsx` · `B32HttpRestFiguresV08.tsx` · `httpRestVisualDataV08.ts` · `b32PrereqV08.css`, `B32VisualRestV07.tsx`의 `Crud`, `restCrudV06.ts`
- 공통 셸 `src/missionUI/StoryShell.tsx` · `storyShell.css` · `useStoryDock.ts`, Main V08 셸 사용(`B32StoryV08.tsx`)
- 기준 `docs/mission-guides/mission-ui-standard.md` §7 · §8 · §11 · §12, 제작 가이드 §1-12
- 현재 화면 캡처 `reports/b32-rest-visual-r1/current/cur-*.png`와 `current-metrics.tsv`(측정값만, 해석 없음)

질문:
1. 8장의 시각적 문제를 심각한 순서로. 각 문제의 근거(파일:행 또는 캡처 · 측정값).
2. 장면마다 “시각 중심” 하나를 고른다면 무엇인가. 화면에 남길 정보와 P로 옮길 정보.
3. CSS 구조 문제(선택자 충돌 · 고정 rem · 미디어 쿼리 vs 컨테이너 쿼리 · 셸 밖 렌더링)와 v1.4 셸로 옮길 때의 기술 위험.

## 2차 — 시안 평가 · 교차 검토

1차 답을 낸 뒤 `design-plan.md`와 `mockup/index.html` · `s1-http.html` · `s5-resource.html` · `s7-sim.html` · `captures/` · `mockup-metrics.tsv`를 읽는다.

1. **가독성 · 정보 위계:** 1280 · 1440 · 1920 캡처에서 시각 중심이 가장 먼저 읽히는가. 글자 역할 · 그림 강조(24 · 22 · 28)가 과하거나 모자란 곳.
2. **기술 구현 가능성:**
   - C1 Main V08은 `StoryShell`을 레거시 모드로 쓴다. 사전 학습을 셸로 옮길 때 레거시 모드 유지 vs 신규 기본 스타일 opt-in 중 무엇이 안전한가(한 미션 안 혼용 위험 포함).
   - C2 사전 학습 주소(`?side=rest-*`) · 복귀(`ret`) · 관점 · 허브 링크가 셸 이동줄 · `navigation.finalAction`으로 손실 없이 옮겨지는가.
   - C3 `Crud`를 사전 학습에서만 새 배치로 보이게 할 때 v0.7 보존판(`b32-v07`) 화면을 무변경으로 지키는 방법.
   - C4 시안 s7의 `runCrud` 사본이 원본과 같은지(`node reports/b32-rest-visual-r1/verify-crud-port.mjs` — 읽기 전용 실행 가능하면 실행, 아니면 코드 대조).
3. **원고 보존:** §3 · §5 표의 문장 배치가 원고 문장을 바꾸거나 빠뜨리는 곳이 있는가(화면 · 그림 제목 · 주의 · P 「화면에서 옮긴 문장」 중 어디에도 없는 문장).
4. **기술적 정확성:** 시안 그림 문구 중 RFC 9110 · Fielding(2000)과 어긋나거나 오해를 부를 표현(예: 장면 5의 `어떻게 · 어느 메모를 · 누가` 토막 표식, 장면 1의 `② 찾기`).
5. **공통 기준 보강 A1~A8:** 검사 가능한가, 기존 UI 기준과 충돌하는가, 빠진 원칙.
6. 1차 판단과 Claude 판단이 다른 곳 — 각자 근거와 권장.

## 결과 형식

```
# 1차 독립 검토
## 문제 (심각도 순) …
## 장면별 시각 중심 …
## CSS · 구조 위험 …
# 2차 시안 평가
## 가독성 · 위계 / 구현 가능성 C1~C4 / 원고 보존 / 기술 정확성 / A1~A8
## 차이와 권장
## 결론: 시안 승인 권고 여부 (조건 포함)
```

## 실행 예 (Lead가 Herdr pane에서)

```
codex exec -s read-only -C C:/Users/user/glossary-b32-rest-visual "$(cat reports/b32-rest-visual-r1/codex-brief.md)" > reports/b32-rest-visual-r1/codex-raw.txt
```
