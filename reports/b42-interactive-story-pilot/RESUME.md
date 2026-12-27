# RESUME — B4-2 인터랙티브 파일럿 (교착상태 9~11 · 메모리 5~6 · CPU 7~8)

- Updated: 2026-12-28
- Repo / Branch / Base: `codyssey-mission-tech-glossary` · `content/b42-interactive-story-pilot` · base `6a950d6`(main). HEAD는 `git log -1`로 확인
- Notion: [미션 카드](https://app.notion.com/p/3d462d4e038081e4afddc74379e1602b) · 표준 v1.4
- Gate: START PASS(2026-12-11 Owner) · 이 시안의 VISUAL_DESIGN **Owner 검토 대기** · 정식 구현 미진행
- WORK_LEVEL L2 · LEAD/REVIEW Claude Opus 5.6(원고 · 지시서 · 독립 검토 · 커밋) · 구현 Codex CLI 0.180.0 `gpt-6.2-sol` high(`workspace-write` · `on-request` · `--no-daemon`, Full Access 쓰지 않음) · Windows 11 · Herdr 0.9.5 · Node v24.16.0 · USAGE 미측정

## Git과 Notion의 차이

Notion 카드는 R2를 "병합 · 배포 대기"로 적고 있으나 실제로는 끝났다. 스토리 PR #76(`6a950d6`)은 병합 · 배포되어 공개 주소에서 9 · 10 · 11이 열리고, `Codyssey_B4-2` PR #7(`cc4637f`)도 병합되어 STEP 5 링크가 열린다. Notion은 이번에 고치지 않았다.

## 결과물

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

## 보기와 검사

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
- 2026-12-28 CPU 시안 2차 개선(원고 v0.3): 측정 경로와 네 역할, 예상과 실측, 두 기준, 두 종료를 구분. **Owner 재검토 대기**. Owner 지시로 현재 브랜치에 push

## 지키는 것

기존 본편 · 공개 route · 공통 UI · 미션 저장소 · 증적은 바꾸지 않았다. 새 실험과 AI 사전평가도 하지 않았다. push · 병합 · 배포는 하지 않았다.

## 다음 작업

Owner가 CPU 시안을 보고 `owner-review.md`의 CPU 항목을 정한다. 승인 전에는 정식 본편 반영과 main 병합을 시작하지 않는다. 세 시안의 재생 방식 차이는 정식 반영 때 맞춘다.
