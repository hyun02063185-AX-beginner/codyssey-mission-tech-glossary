# RESUME — B4-2 미션 스토리 통합 (인터랙티브 파일럿 5~11 → 본편 12페이지)

- Updated: 2026-12-28
- Repo / Branch / Base: `codyssey-mission-tech-glossary` · `content/b42-interactive-story-pilot` · base `6a950d6`(main). HEAD는 `git log -1`로 확인
- Notion: [미션 카드](https://app.notion.com/p/3d462d4e038081e4afddc74379e1602b) · 표준 v1.4
- Gate: START PASS(2026-12-11 Owner) · 시안 세 개를 본편에 통합하고 최종 콘텐츠를 정비함(2026-12-28 Owner 작업지시서 두 건) · 독립 검토와 브라우저 검사 완료 · **GPT 검수와 Owner 최종 승인 대기**
- WORK_LEVEL L2 · 원고 · 지시서 · 브라우저 검사 · 커밋 Claude Opus 5.6 · 구현 Codex CLI 0.180.0 `gpt-6.2-sol` medium(`workspace-write` · `on-request` · `--no-daemon`, Full Access 쓰지 않음) · 독립 검토 별도 Claude Opus 5.6 medium(읽기 전용) · macOS(Darwin 24.6) · Herdr 0.9.5 · Node v24.24.0. 시안은 Windows 11에서 제작

## Git과 Notion의 차이

Notion 카드는 R2를 "병합 · 배포 대기"로 적고 있으나 실제로는 끝났다. 스토리 PR #76(`6a950d6`)은 병합 · 배포되어 공개 주소에서 9 · 10 · 11이 열리고, `Codyssey_B4-2` PR #7(`cc4637f`)도 병합되어 STEP 5 링크가 열린다. Notion은 이번에 고치지 않았다.

## 본편 통합 (현재 상태)

| 파일 | 내용 |
| --- | --- |
| `content/mission-stories/main-m08/story-r3-content-v0.1.md` | **본편 1~12의 화면 문장 정본**(5~11은 단계 원고 27개와 근본 해결 제안 3개). "먼저 알기" 두 개와 사이드 퀘스트 문장도 포함 |
| `src/b42Story/steps/` · `stepCopy.ts` | 5~11의 단계 화면. 그림은 시안과 같은 좌표 |
| `src/b42Story/mainCopy.ts` · `mainVisuals.tsx` · `B42Frame.tsx` | 1~4 · 12와 설명(P) |
| `brief-integration.md` · `fix-integration.md` · `fix-integration-2.md` | Codex 지시서 |
| `brief-review-integration.md` · `review-integration.md` | 통합 때의 독립 검토 지시서와 결과 |
| `brief-final.md` · `brief-review-final.md` · `review-final.md` | 최종 정비의 Codex 지시서 · 독립 검토 지시서 · 결과 |
| `check-integrated.mjs` | 시안과 본편의 그림 비교, 해상도 · 테마, 조작 검사 |

단계 주소는 `?screen=7&step=2`이다. ← → 키는 화면을, 단추는 단계를 옮긴다. 5~8의 "재생"은 그 단계의 기록만 움직이고, 9~11의 "단계 자동 넘김"은 단계를 넘긴다.

```bash
npx vite --host 127.0.0.1 --port 4190 --strictPort
# http://127.0.0.1:4190/#/missions/main-M08/story?screen=7&step=2
npx vitest run src/b42Story
PLAYWRIGHT_PORT=4190 PLAYWRIGHT_CHANNEL=chrome npx playwright test playwright/b42-story.spec.ts --fully-parallel --workers=4
node --experimental-strip-types reports/b42-interactive-story-pilot/check-integrated.mjs figures     # matrix, behaviour도 같은 방법. 각각 1분 안팎
```

## 시안 결과물

| 파일 | 내용 |
| --- | --- |
| `prototypes/b42-deadlock-pilot/index.html` | 시안. 파일 하나로 실행 |
| `design.md` | 장면 연결 계획과 화면 원고 v0.4(11을 발견 중심 5단계로 개선) (화면 문장의 정본) |
| `evidence-map.md` | 실측 근거 대응 |
| `review.md` · `shots/` | 독립 검토와 화면 캡처 |
| `owner-review.md` | Owner가 정할 것 |
| `prototypes/b42-memory-pilot/index.html` | 메모리 시안. 파일 하나로 실행 |
| `design-memory.md` · `review-memory.md` | 메모리 화면 원고 v0.2 · 독립 검토 |
| `brief-memory.md` · `fix-memory-1.md` | 메모리 Codex 지시서 |
| `prototypes/b42-cpu-pilot/index.html` | CPU 시안. 파일 하나로 실행 |
| `design-cpu.md` · `review-cpu.md` | CPU 화면 원고 v0.3 · 독립 검토 |
| `brief-cpu.md` · `fix-cpu-1.md` · `fix-cpu-2.md` | CPU Codex 지시서 |
| `brief.md` · `fix-1.md` ~ `fix-5.md` | Codex 지시서 |

## 시안 보기와 검사

`prototypes/b42-deadlock-pilot/index.html`을 브라우저로 바로 열거나:

```bash
npx vite --host 127.0.0.1 --port 4174
# http://127.0.0.1:4174/prototypes/b42-deadlock-pilot/index.html   (#10-6 처럼 화면-단계 지정)
node --experimental-strip-types reports/b42-interactive-story-pilot/check.mjs
node reports/b42-interactive-story-pilot/check-motion.mjs
node --experimental-strip-types reports/b42-interactive-story-pilot/check-replay.mjs memory   # 메모리 시안, cpu는 CPU 시안
```

9 · 10이 바뀌지 않았는지 보려면 기준 커밋의 캡처 폴더를 `BASELINE=<폴더>`로 준다. 전체 실행 때 글자 가장자리의 미세한 차이가 드물게 나오므로, 다르면 한 번 더 실행해 확인한다.

## 진행

- `fb816e3` 첫 시안 → Owner 학습 검토: 9 · 10 이해됨, 11 어려움
- 2026-12-27 11을 8단계 → 5단계로 개선(9 · 10 무변경), `191679e`
- 2026-12-27 11의 3 · 4 · 5단계를 발견 중심으로 개선, 근본 해결 개념도 추가(9 · 10 무변경). `d31c236`. **Owner 학습 검토 통과**(메모리 작업지시서에 명시)
- 2026-12-27 메모리 5 · 6페이지 시안을 같은 방식으로 제작. `dc94cb5`. **Owner 학습 검토 통과**(CPU 작업지시서에 명시)
- 2026-12-28 CPU 7 · 8페이지 시안 제작. `4a64964`. MC4는 PARTIAL 유지
- 2026-12-28 CPU 시안 2차 개선(원고 v0.3): 측정 경로와 네 역할, 예상과 실측, 두 기준, 두 종료를 구분. `4b1d5ee`. Owner 검토: 이해됨, 핵심 설명 보완 필요 → 통합 때 7-2 · 8에 반영
- 2026-12-28 본편 통합: 원고 r3 `cc6caa9`, 구현은 그다음 커밋. 독립 검토 기준 9개 PASS, 지적 반영(`review-integration.md`). Owner 작업지시서에 따라 현재 브랜치에 push. `7228c95`
- 2026-12-28 최종 콘텐츠 정비: 문제(1) → 결론(12)의 연결, 두 기록을 비교하는 이유, /proc을 제공하는 Linux 커널, Heap · RSS · 단위, 단정 표현 정리, 사이드 퀘스트 평서체. `review-final.md`

## 지키는 것

공개 route와 화면 ID · 공통 UI · 시안 파일 · 미션 저장소 · 동료평가 안내서 · 증적은 바꾸지 않았다. 사이드 퀘스트는 문체와 제목만 바꾸었다. 새 실험과 바이너리 내부 분석도 하지 않았다. CPU 급상승 미관측과 MC4 PARTIAL을 유지한다. main 병합 · 배포 · `my-tech-story` 스킬 수정은 하지 않았다.

## 다음 작업

GPT 검수 → Owner 최종 승인(`owner-review.md`의 "최종 정비"). 승인 뒤 동료평가 안내서와 `my-tech-story` 스킬을 별도 작업으로 다룬다. 승인 전에는 main 병합을 시작하지 않는다.

알려진 것: 전체 `npx vitest run`에서 `scripts/glossary_visual_contract.test.mjs` 5개가 실패한다. 이 작업 전 커밋(`cc6caa9`의 코드는 `4b1d5ee`와 같다)에서도 똑같이 실패하며 용어사전 데이터 검사라 이번에 고치지 않았다.
