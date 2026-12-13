# Codex 지시 1 — CONTENT_GATE 독립 대조 (읽기만, 파일 수정 금지)

worktree `C:/Users/user/b41-v14-impl` (브랜치 `feat/b41-story-v14`, 기준 `deca0e3`). 이 PC 사정으로 작업 사본 전체가 LF로 맞춰져 `git status`에 ` M`이 많이 보이지만 `git diff`는 0이다 — 무시한다.

Claude가 만든 [content-placement.md](content-placement.md) · [placement.json](placement.json)을 원고 `src/b41Pilot/screenCopy.ts`(r4)와 승인 설계 `reports/b41-story-v14/design-plan.md` §2-3 · §2-2 · §6(O1~O12)과 대조한다.

1. 장면마다 표의 원문 칸이 r4 `description` · `supplement` · `next`와 **글자 그대로** 같은가(코드 표시는 `` ` ``로 옮겼다). 빠진 문장 · 나눔 오류 · 중복.
2. 각 문장이 정확히 한 자리(핵심 · 주의 · 정리 열 머리 · P)에만 있는가. 핵심은 장면당 1~2문장, 주의는 최대 1문장인가.
3. 배정이 설계 §2-3 표 · O3 · O4와 같은가. 다르면 목록.
4. P를 닫은 화면(핵심 + 그림 연결 요구 + 주의 + 다음 단계)만으로 "이전 결과 → 이유 → 수행 → 결과"가 이어지는가(가이드 `docs/mission-guides/mission-story-production-guide.md` §1-2). 이어지지 않는 장면과 이유.

출력: `RESULT_BEGIN` … `RESULT_END`, 항목별 PASS / 수정 필요 + 근거(`파일:행`). 끝에 "CONTENT_CHECK: PASS / 수정 필요" 한 줄. 그리고 turn을 끝낸다.
