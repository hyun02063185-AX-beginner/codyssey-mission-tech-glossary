# Codex 작업지시 — B3-2 Main 13장면 화면 문장 정비 r1 검토 (읽기 전용)

- 날짜: 2026-12-12 · 브랜치 `content/b32-desktop-visual-r1`(작업 폴더 `C:\Users\user\b32-desktop-visual`) · 기준 origin/main `2617963`
- 역할: Quality Harness(독립 검토). **파일을 쓰거나 고치지 않는다. 커밋 · push · 브라우저 실행 없음. Full Access를 쓰지 않는다.**
- Owner 지시(2026-12-12): r3.1 디자인 규격과 권고 시안 승인. Claude가 화면 원고를 정비하고 Codex가 정보 누락과 기술적 정확성을 검토한 뒤 시범 구현으로 간다. 승인 학습 내용 · 기술 사실 · 중요 주의는 보존하고, 콘텐츠를 새로 기획하지 않는다.

## 읽을 것

1. 검토 대상: `content/mission-stories/main-m06/screen-v0.8-desktop-r1.md` (특히 §0 기준, §1 장면별 표와 **정보 대응**, §4 구현 방법, §5 요청)
2. 원문: `content/mission-stories/main-m06/learning-v0.8.md` 151–973행 중 Main 13장면(intro · git-ask · git-result · context · prompt · request-json · api-request · temperature · max-tokens · http-response · response-extract · validate-exit · human-judgment)
3. 현행 시각화 문자열: `src/b32Story/visualCasesV08.ts` · `B32VisualsV08.tsx` · `B32VisualSimulationsV08.tsx` · `B32VisualChannelsV08.tsx` · `B32VisualAiV07.tsx` · `apiTeachingData.ts`, 렌더링 `B32StoryV08.tsx`, 파서 `parseLearningV08.ts`
4. B3-2 프로그램 소스: `C:\Users\user\Codyssey_B3-2\ai_gitgen\*.py`, `main.py` (`194a96c` 이후 `.py` 변경 없음)
5. 승인 규격 요약: 화면 = 질문 · 핵심 문장 · 시각화 · 주의 · 출처 · 다음 / P = 맨 위 「화면에서 옮긴 문장(원고 그대로)」 + 현행 P. V07 컴포넌트 · V07 화면 · 사전 학습 · Side · 허브 · Lab은 보호.

## 할 일

정비안 §5의 항목을 그대로 검토한다.

- **누락:** 장면마다 원문 이어받기 · 설명 · 보충 · 다음 단계와 현행 시각화 문자열의 사실을 하나씩 들고, 정비 후 화면 · 그림 라벨 · `P↑` · 기존 P(해설 · 비교 표 등) 중 어디에 있는지 확인한다. 어디에도 없으면 누락이다.
- **기술 정확성:** 정비 후 문장과 새 라벨을 B3-2 소스와 대조한다(파일:줄 근거).
- **증거 구분:** 실측 · 시험 입력 · 교육용 가상 예시 · 미확인 표시가 약해진 곳.
- **뜻 바뀜:** 줄이면서 원문보다 단정하거나 약해진 표현.
- **T1~T5** 개별 판단.
- **구현 위험:** §4 방식(새 필드 `**화면에서 옮긴 문장**`, `설명`/`보충` 재정의, V07 컴포넌트의 V08 전용 prop)이 파서 시험 · 관점 경로 · V07 화면 · 기존 Playwright 단언에 주는 영향.
- 문장 품질 의견(고등학교 교과서 수준 · 자연스러움)은 짧게 덧붙여도 된다. 다만 판정의 중심은 누락과 정확성이다.

## 보고 형식

마지막에 아래 블록 하나로 끝낸다.

```
RESULT_BEGIN
판정: (수용 / 조건부 수용 / 반대) — 한 줄 이유
누락: [장면 · 사실 · 원문 위치 · 제안] 목록, 없으면 "없음"
기술 오류: [장면 · 문구 · 근거 파일:줄 · 제안] 목록
증거 구분 · 뜻 바뀜: 목록
T1~T5: 각 판단 한 줄
구현 위험: 목록
문장 의견: (선택) 목록
RESULT_END
```
