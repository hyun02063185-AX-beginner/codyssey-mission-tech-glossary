# B4-1 개념지도 C3 — 정식 웹 구현 증빙

> 상태와 결정은 [b4-1-concept-map-status.md](../../docs/mission-guides/b4-1-concept-map-status.md)에 있다. 이 폴더는 실행 스크립트와 증빙만 담는다.

| 파일 | 내용 |
| --- | --- |
| [promote-data.mjs](promote-data.mjs) | C2 승인 데이터 → `data/mission-story-maps/main-m07/concept-map.json` 승격 + GPT 기술 보정 문장 10곳(각 교체가 정확히 한 번 일어나는지 검사, 무조건 기록 표현 잔존 검사) |
| [codex-brief.md](codex-brief.md) | Claude → Codex 구현 작업지시(Herdr pane `w1:p7`) |
| [qa.mjs](qa.mjs) | Claude 브라우저 검수(구현 담당 이외) — 화면 29장 + 상호작용·학습 연결·새로고침·회귀 33항목 |
| [captures/](captures/) | 검수 캡처 34장(Chrome · DPR 1) · [qa-log.txt](captures/qa-log.txt) **62/62 PASS** |

## 다시 실행

```bash
# 저장소 루트
node reports/b41-concept-map-c3/promote-data.mjs      # 데이터 재생성(결과 동일해야 함)
npx vite --port 5190 --strictPort                     # 사이트 개발 서버
node reports/b41-concept-map-c3/qa.mjs                # 다른 터미널에서 검수
```

Owner 확인 주소: `http://localhost:5190/#/missions/main-M07/story/concepts`
(`?node=N15` monitor.sh · `?node=N14` 제공 Agent · `?rel=R20` 짧은 관계 · `?more=1` 보충 개념 · `?node=N21&scene=11` 스토리 출발 상태)

## 캡처 목록

| 접두사 | 상태 |
| --- | --- |
| `01-default-{1920,1440,1280,390,360}` | 기본 지도(핵심 20) |
| `02-theme-{indigo,paper,signal}-1440` | 지원 테마(Forest는 01) |
| `03-agent-*` · `04-monitor-*` · `05-*` · `06-*` | 주요 개념 선택(관련 노드 프레이밍) |
| `07-supplementary-1440` · `07-keyfile-1440` | 보충 개념 표시·보충 개념 선택 |
| `08-rel-*` | 관계 선택(긴 선 R12, 짧은 선 R09·R10·R14·R08·R20 가로 이름표) |
| `09-mobile-*` | 390·360 지도 + 아래 패널 |
| `10-reading-{1440,390,360}` | 읽기 크기 전환 |
| `11-term-return-1440` | 용어사전 상세의 B4-1 복귀 링크 |
| `12-mission-intro-1440` | 미션 소개의 개념지도 카드 |
