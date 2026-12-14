# Codex 지시 2 — B4-2 v1.4 대표 시안 · 24화면 설계 표 독립 검토 (D5)

- 작업 디렉터리: `~/b42-story-design` (브랜치 `design/b42-story-v14`, 기준 `db6efb9`). **읽기 전용.** 파일을 만들거나 고치지 말고 커밋하지 말 것.
- 대상: `reports/b42-story-v14/design-plan.md`(r1), 시안 `content/mission-stories/main-m08/visual-design/v14/`(`screen-4-4.html` · `screen-5-2.html` · `screen-6-2.html` · `screen-SQ-2.html` · `shell.css` · `shell.js` · `b42-data.js`), 캡처 `reports/b42-story-v14/mockup/*.png`(이미지를 직접 볼 수 있으면 1280 · 1920 Dark/Light 각 화면 1장 이상 판독), 측정 `mockup/mockup-metrics.tsv`.
- 원본 대조: `src/b42Story/screenCopy.tsx`(원고 r1.2), `evidenceData.ts`, `sim1.ts` · `sim3.ts` · `sq2.ts`, `MemoryScene.tsx` · `CpuScene.tsx` · `DeadlockScene.tsx` · `schedulingVisuals.tsx`.

## 질문 (각각 PASS / 수정 필요 + 근거 `파일:행`)
1. **원고 보존:** 대표 4화면에서 원고의 `message` · `intro` · `supplement` 모든 문장이 시안의 리드 · 주의 · P 「화면에서 옮긴 문장」 중 정확히 한 곳에 **글자 그대로** 있는가(증거 태그 포함). 누락 · 중복 · 변경 문장 목록. 그림 라벨로 옮긴 내용이 원문의 뜻을 넘지 않는가.
2. **데이터 구분:** 시안의 실측 · 개념 모델 · 가정 · 계산 · 해석 · 미확인 표시가 원본 근거와 맞는가. 특히 4-4 RSS 축에 한도선이 없는지, 5-2 MC4 PARTIAL 문구, 6-2 원(순환)이 `해석`으로 표시되는지, SQ-2 개념 모델과 실측 로그가 섞이지 않는지. 시안 데이터(`b42-data.js`)가 `evidenceData.ts` 값과 같은지.
3. **시뮬레이션 동작:** 시안 재생 규칙이 `sim1` · `sim3` · `sq2` · `playback`과 다른 점(초기 상태, 선택 시 초기화, 끝 상태, 버튼 비활성, 상태 알림 문구).
4. **v1.4 규격 · 측정:** 화면 순서, 조작 UI 네 종류 구분, 44×44, 의미색 사용, 측정 방법의 허점.
5. **24화면 표(§2-3):** 주의 배정의 적절성, 그림 조정의 누락, 가변 무대 후보, §2-4 연결 누락.
6. **L1~L6 · Owner 결정 · 게이트:** §3-5 예상 판정과 §6 O1~O14, §7 PARTIAL 판단에 대한 의견. 빠진 Owner 결정.

## 출력
아래 블록 하나로만, 한국어, **250줄 이내**로 출력하고 turn을 끝낼 것.

```
RESULT_BEGIN
## 1 원고 보존 — 판정
...
## 6 ...
## 수정 요청 요약 (우선순위 순)
RESULT_END
```
