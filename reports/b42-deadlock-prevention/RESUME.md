# RESUME — B4-2 교착상태 학습 콘텐츠 보강 (설계 단계)

- Updated: 2026-12-29
- Repo / Branch / Base: `codyssey-mission-tech-glossary` · `content/b42-deadlock-prevention` · base `16b94f2`(main, 시작 때 원격과 일치). HEAD는 `git log -1`로 확인
- Gate: 이야기 · 화면 원고 · 시안의 독립 검토 PASS(별도 Claude) · GPT 검토 미실시 · **VISUAL_DESIGN_GATE는 Owner 승인 대기(PARTIAL)** · 웹 구현 시작하지 않음
- WORK_LEVEL L3 · LEAD_AGENT Claude Opus 5.6(원고 · 시안 · 검사 · 커밋) · REVIEW_AGENT 별도 Claude(읽기 전용) · Codex와 Herdr 미사용

## 산출물

| 파일 | 내용 |
| --- | --- |
| `content/mission-stories/main-m08/story-dp-story-v0.1.md` | 이야기 원고, 공식 목표 대응 |
| `content/mission-stories/main-m08/story-dp-content-v0.1.md` | 장면 표, 화면 원고, 시뮬레이션 규칙, 이동 설계 |
| `prototypes/b42-deadlock-prevention-pilot/index.html` | 시안 3장면. 파일을 바로 열면 된다 |
| `change-comparison.md` | 본편 11 · 9~11 링크 · Deadlock · Watchdog 전후 비교, Futex 초안 |
| `review.md` · `shots/` | 독립 검토와 대표 캡처 |
| `check.mjs` | 시안 검사 |

## 시안 보기와 검사

주소 뒤에 `#DP-1-3`, `#DP-2-5`, `#DP-3-order-3`처럼 붙이면 해당 상태로 열린다. `?from=11#DP-2`는 출발한 본편으로 돌아가는 링크를 보여 준다.

```bash
npm ci
for p in rules DP-1 DP-2 DP-3 behaviour; do node reports/b42-deadlock-prevention/check.mjs $p & done; wait
```

설치된 Chrome을 쓴다. 원고와 시안의 문장 일치, 자원 중복 확보와 고리, PC 3해상도 × Dark · Light, 좁은 화면 가로 넘침, 키보드 · 복귀 · 재생을 본다.

## 바꾸지 않은 것

본편 원고 r3, `src/`, `content/terms/`, 용어 · 관계 데이터, SQ-1~3, 미션 저장소, Notion. 새 실험과 제공 앱 실행도 없다. Futex는 Canonical 미등록이다.
기준선: `npx vitest run src/b42Story` 28개 통과, `scripts/validate_glossary.py` 오류 0. 전체 시험은 코드 변경이 없어 실행하지 않았다.

## Owner가 정할 것

1. 시안 3장면의 방향 승인. 승인하면 이 브랜치의 커밋 SHA와 시안 경로를 기준으로 삼는다.
2. 화면 키 `DP-1~3`과 목차 묶음 이름 "교착상태 심화 · Side Quest".
3. 돌아가기는 출발한 본편 화면으로 간다(`from`). 직접 열면 DP-1 → 9, DP-2 → 10, DP-3 → 11.
4. `change-comparison.md`의 본편 11 문장과 Deadlock · Watchdog 변경.
5. Futex의 Canonical 등록과 관계 3개.

## 다음 작업

GPT 검토(필요하면) → Owner 승인 → 웹 구현과 본편 · 용어 반영. 승인 전에는 구현하지 않는다.
