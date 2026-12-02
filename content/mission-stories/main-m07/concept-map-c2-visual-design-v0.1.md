# B4-1 개념지도 C2 — 교육용 원고 확정 및 시각 설계 v0.1

> **상태:** C2 초안 · GPT 검토 → Owner 검토 대기 · **`READY_FOR_B41_CONCEPT_MAP_VISUAL_DESIGN_REVIEW`**
> **화면 원고:** [concept-map-c2-screen-copy-v0.1.md](concept-map-c2-screen-copy-v0.1.md) · **정본 데이터:** [concept-map-c2-draft.json](concept-map-c2-draft.json)
> **기준:** C1 설계 [concept-map-c1-design-v0.1.md](concept-map-c1-design-v0.1.md)(`9cf3aea`, Owner 승인) · 미션 저장소 `Codyssey_B4-1@76571114` · [미션 UI 기준](../../../docs/mission-guides/mission-ui-standard.md)
> **범위:** 원고·배치·검토용 시안. 정식 React 구현, 공통 엔진 변경, 공개 라우트 등록, 용어사전 데이터 수정, 승인된 스토리 변경, 공개 미션·개념지도 변경은 하지 않았다.

## 1. C1 승인과 기술 보정 반영

Owner가 C1을 승인했다. 승인된 방향은 다음과 같다: 두 중심(제공 Agent·monitor.sh), 5영역, 핵심 20·보충 3, C1 관계를 기준으로 하되 가독성을 위해 조정하면 근거를 남김, 보충 개념은 기본 숨김(systemd는 보충), 기존 관계 유형과 엔진 재사용, 경로 `/missions/main-M07/story/concepts`, 스토리↔지도 연결은 학습자료 메뉴 우선(장면별 링크는 후속 유지보수), 용어사전 보강은 별도 작업.

GPT 기술 보정 8건은 아래처럼 반영했다. 근거는 모두 `Codyssey_B4-1@76571114`의 `bin/monitor.sh`, `scripts/machine-setup.sh`, `docs/b4-1-permission-plan.md`, `docs/b4-1-final-evidence.md`에서 다시 확인했다.

| # | 보정 | 반영 위치 | 확인한 근거 |
| --- | --- | --- | --- |
| 1 | Health Check = 프로세스 존재 + 0.0.0.0:15034 LISTEN + LISTEN 주인 PID 일치. 확인 불가(PENDING)와 실패(FAIL) 구분 | Health Check 설명, 관계 "프로세스 실행 확인"·"0.0.0.0:15034 대기와 주인 확인", 확인 질문 | `pgrep -f` 패턴 미설정 → PENDING · 루프백·특정 주소 → FAIL · `[::]`/`*`만 → PENDING · 주인 PID 다름 → FAIL · 주인 PID 안 보임 → PENDING |
| 2 | 실행용 셸이 설정 파일을 읽어 환경변수를 준비하고 `exec`로 실행. 일반적인 자식 상속과 구분. Agent 소스 미확인 범위 유지 | 실행 설정 파일·환경변수 설명, 관계 "실행용 셸이 읽어 환경변수로 준비"·"exec로 실행할 때 그대로 전달" | 시작 명령 `bash -c 'cd ~; set -a; . /etc/default/agent-app; set +a; exec setsid …'` |
| 3 | monitor.log는 기록 단계에 도달해 쓰기에 성공한 실행에서만 한 줄. 예외(설정 오류·조기 종료·쓰기 실패) 표시. `PID:N/A` = 확인된 Agent PID 없음 | monitor.log 설명, 관계 "실행마다 값 한 줄 추가", 확인 질문 | `write_record`는 자원 수집 뒤 · 그 전 단계 오류는 기록 없음 · 쓰기 실패 → ERROR · 심볼릭 링크 거부 · `REC_PID` 기본 `N/A` |
| 4 | agent-admin은 그룹으로 monitor.sh를 **읽고 실행** | 관계 "agent-dev:agent-core 750", 파일 권한 확인 질문 | `monitor.sh` `agent-dev:agent-core 750` |
| 5 | 기본 ACL과 setgid 구분, 생성 모드·mask의 한계. "항상 같은 권한 상속" 금지 | ACL 설명, 확장 카드 "새 파일이 권한을 이어받는 두 장치", 관계 "기본 권한을 보충하는 규칙" | 권한 계획 실측: 새 파일 `rw-rw----`·mask `rw-` · `chmod g-w` → mask 하락 · `mv`는 기본 ACL 미적용 |
| 6 | UFW 활성 확인 ≠ 외부 도달성 시험. WARNING·UNKNOWN·ERROR 구분 | 관계 "활성 상태 조회", 종료 코드 설명 | active → OK · inactive → WARNING · 권한 거부·sudo 없음 → UNKNOWN · 그 밖의 실패 → ERROR |
| 7 | CPU·메모리 = 서버 전체, 디스크 = 루트 `/`. Agent 전용 사용량 아님 | 자원 사용률 요약·설명, 관계 "서버 전체 값 수집" | `/proc/stat` 1초 두 표본 · `/proc/meminfo` · `df -Pk /` |
| 8 | 종료 코드: FAIL·PENDING → 1, ERROR → 2, 그 외 0. WARNING·UNKNOWN 영향 없음. cron은 복구·기록에 쓰지 않음 | 종료 코드 설명, 관계 "판정을 0·1·2로 돌려줌", 비교 카드 "장애 ≠ 경고" | `verdict()` · cron 줄 `>/dev/null 2>&1` |

## 2. C1 대비 관계 조정 (29 → 28)

| 조정 | 내용 | 교육적 근거 |
| --- | --- | --- |
| 종료 코드 관계의 출발점 변경 | C1 "Health Check → 종료 코드 (연관)" → C2 **"monitor.sh → 종료 코드 (역할) · 판정을 0·1·2로 돌려줌"** | 보정 8에 따라 종료 코드는 Health Check만이 아니라 점검 오류(ERROR)까지 합친 **전체 판정**이다. Health Check에서 선을 그으면 "종료 코드 = Health Check 결과"로 읽힌다. 돌려주는 주체가 monitor.sh이므로 역할 관계가 맞다. |
| systemd → SSH 서버 관계 삭제 | 보충 관계 1개 제거. `ssh.service` 상시 실행 사실은 systemd 설명 문장으로 옮김 | systemd(오른쪽 아래)와 SSH 서버(왼쪽 위)를 잇는 선은 지도를 가로지르며 교차 3개 이상을 만든다. 보충 개념끼리의 관계라 학습 가치보다 시각 비용이 크다. |

결과: 관계 28 = 핵심 24·보충 4 / 역할 9·포함 3·연관 16. 비교 카드 6 · 확장 카드 7 · 확인 질문 7 · 용어 ID 44(용어사전 523개에 모두 실존). C1의 45개와 비교하면 `stdin-stdout` 1개가 늘고(확장 카드 "결과가 나가는 세 곳"), 지도 안내용 `linux`·`ubuntu` 2개가 빠졌다. 엔진의 도움말(`help`)은 일반 문장이라 용어 링크를 넣을 수 없기 때문이며, 안내 링크 위치는 C3에서 정한다(결정 항목 D-8).

## 3. 배치 설계

### 3-1. 원칙과 결정

| 원칙 | 결정 |
| --- | --- |
| Map First | 첫 화면은 지도 전체. 상세 패널은 선택할 때만 열린다(엔진 기본). |
| 두 중심을 바로 구분 | 제공 Agent와 monitor.sh를 **같은 가로줄(2행)**에 두고 그 사이에 Health Check를 둔다. "관찰 대상 → (Health Check) ← 관찰 주체"가 한 줄로 읽힌다. 두 카드만 3px 테두리(초록·황토)와 위쪽 이름표 "관찰 대상"·"관찰 주체". |
| 5영역 분리 | 왼쪽은 **준비**(① 외부 접속 경계 위, ③ Agent 실행 환경 가운데, ② 계정과 권한 아래), 오른쪽은 **관찰**(④ 점검·판정·기록), 오른쪽 아래는 **유지**(⑤ 운영 자동화). 영역마다 옅은 다른 색. |
| 흐름도가 아니다 | 선은 의미 관계만. 작업 순서(STEP)는 지도 배치에 넣지 않았고, 도움말에 "작업 순서는 미션 스토리에서 다룬다"를 적었다. |
| 교차·겹침 최소 | 직교 경로 고정. 선이 카드를 지나가지 않음(자동 검사 0). 교차는 기본 보기 1개, 보충 표시 때 2개(§3-3). |
| 선택 강조 | 엔진 기본(관련 노드·선 강조, 비교 대상 점선 테두리). 관련 없는 항목은 기본 .32/.24 대신 **.45/.30**으로 덜 어둡게(미션 CSS). |
| 패널이 탐색을 막지 않음 | PC는 오른쪽 패널·지도 영역 분리, 모바일은 지도 아래 패널(엔진 기본). |
| B2-1보다 단순 | 노드 20(기본)·23(보충), 보기 1개(B2-1은 보기 여러 개·노드 수십 개). |

### 3-2. 격자 (지도 단위 1916 × 778, 카드 206 × 76)

| 행 \ 열 | c1 (40) | c2 (296) | c3 (552) | c4 (808) | c5 (1124) | c6 (1414) | c7 (1670) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| r1 (70) ① | root 차단·보충 | SSH 서버 | LISTEN | 포트 | 방화벽 UFW | | |
| r2 (260) ③④ | 실행 설정 파일 | 환경변수 | **제공 Agent** | Health Check | **monitor.sh** | 자원 사용률 | 임계값 |
| r3 (440) ②④ | 키 파일·보충 | sudo | 사용자 계정 | | monitor.log | 종료 코드 | |
| r4 (620) ②⑤ | ACL | 파일 권한 | 그룹 | | logrotate | cron | systemd·보충 |

c4|c5, c5|c6 간격을 넓혀 세로 통로(레인)를 만들었다: x≈1060(실행 설정 파일 → monitor.sh), 1085(파일 권한 → monitor.sh·monitor.log 공용 줄기), 1360(cron → monitor.sh), 1385(monitor.sh → 종료 코드). 가로 통로: y≈200(Health Check → LISTEN), 378(③/② 사이), 748(② 아래 줄기).

### 3-3. 교차

| 보기 | 교차 | 판단 |
| --- | --- | --- |
| 기본(핵심만) | 1 — "실행 설정 파일 → monitor.sh"가 "사용자 계정 → 제공 Agent"를 가로지름 | 실행 설정 파일은 Agent 실행 환경(왼쪽)에, monitor.sh는 오른쪽에 있어야 한다. 두 영역 사이를 지나는 이 선은 "monitor.sh도 같은 파일을 직접 읽는다"는 핵심(보정 2·비교 카드 "로그인 셸 ≠ cron")을 보여 주므로 남겼다. 교차점은 영역 사이 빈 통로에 있다. |
| 보충 표시 | +1 — "키 파일 → 제공 Agent"가 같은 선과 교차 | 보충 보기에서만 보인다. |

`reports/b41-concept-map-c2/layout.mjs`가 격자·경로·영역 상자를 만들고 교차·카드 관통을 자동 검사한다(출력: `crossings: R12 × R11, R12 × R27 (보충 표시 때만)` · `routes through cards: none`).

## 4. 시안과 검토 이미지

### 4-1. Owner 확인 방법

```bash
# 저장소 루트에서 (의존성 설치가 되어 있어야 함)
npx vite --config reports/b41-concept-map-c2/preview/vite.config.mts
# 브라우저: http://localhost:5187/#/missions/main-M07/story/concepts
#   ?node=N14 (Agent 선택) · ?node=N15 (monitor.sh) · ?more=1 (보충 표시) · ?rel=R12 (관계 선택)
```

시안은 `reports/b41-concept-map-c2/preview/`의 독립 Vite 앱이다. 사이트 빌드(`vite.config.ts`, `src/`)에 들어가지 않고 공개 라우트도 없다. 공통 엔진을 **읽기 전용으로 import**하고, 런타임에서 `domainLabel.linux = 'Linux'` 한 줄만 덧붙인다(엔진 파일 변경 없음). 스토리·용어사전 링크는 시안 안의 안내 페이지로 간다. 화면 위쪽에 "검토용 시안 · 공개 경로 아님" 띠가 있다.

### 4-2. 캡처 (`reports/b41-concept-map-c2/captures/`, Chrome · DPR 1)

| 요구 상태 | 파일 | 확인한 점 |
| --- | --- | --- |
| 1 기본 지도(핵심) | `01-default-1920` · `-1440` · `-1280` · `-390` · `-1440-signal`(Signal 테마) | 20개 노드, 5영역 분리, 두 중심 구분. 1280에서도 카드 제목 읽힘. 390은 전체 맞춤이라 글자가 작음(아래 §6). |
| 2 Agent 선택 | `02-agent-1440` | 환경변수·사용자 계정·LISTEN·Health Check 강조, 보충 키 파일 임시 표시, 비교 대상 Health Check 점선 |
| 3 monitor.sh 선택 | `03-monitor-1440` | 포함 1·역할 5 + 연관(설정 파일·파일 권한·cron) 강조 |
| 4 포트·LISTEN·UFW | `04-port-1440` | 방화벽 → 포트, LISTEN → 포트 두 관문 |
| 5 파일 권한·그룹·ACL | `05-permission-1440` | 그룹·ACL·키 파일과 오른쪽 monitor.sh·monitor.log로 이어지는 줄기 |
| 6 cron·monitor.sh·monitor.log·logrotate | `06-log-1440` · `06-cron-1440` | monitor.log 선택 시 monitor.sh·logrotate·파일 권한 강조, cron은 흐리게 남음 → "cron은 기록하지 않고 실행만" 읽힘 |
| 7 보충 표시 | `07-supplementary-1440` | 23개 노드, 보충 카드는 점선 테두리 |
| 8 모바일 지도 + 상세 패널 | `08-mobile-agent-390` · `08-mobile-relation-390` | 지도 아래 패널, 가로 넘침 0 |
| 참고 | `09-relation-1920`(긴 경로 선택) · `10-short-relation-1440`(짧은 경로 선택) | §6 이름표 제약 |

`capture-log.txt`: 16장 모두 콘솔 오류 0, 가로 넘침 0. 캡처 스크립트 `reports/b41-concept-map-c2/capture.mjs`.

## 5. 엔진 재사용 범위와 C3 구현 제약

| 항목 | C2 처리 | C3에서 결정할 것 (Owner Gate) |
| --- | --- | --- |
| 데이터 형식 | `ConceptMapData` 그대로. 고정 배치(`layout.positions/regions/routes/annotations`) — B1-1과 같은 방식 | `data/mission-story-maps/main-m07/concept-map.json`로 이동, 검증기 통과 |
| Domain `linux` | 엔진 타입에 없음. 시안은 런타임 라벨 shim | **타입·라벨 추가 여부 영향 분석 후 결정**(지시대로). 대안: 기존 domain 재사용 시 카드 하단 표기가 틀려짐 |
| 범례 문구 | `missionLegend: true`면 B1-1 전용 문장("순서는 Story S3-2에서…")이 나옴 | 엔진 문구를 미션별로 받거나 B4-1은 끔 |
| 관계 배지 | 관계 `scope`를 보기 id `all`과 같게 해 '공통 관계' 대신 보기 이름 표시 | 없음 |
| 확인 질문 | 엔진에 질문 칸이 없어 확장 카드("확인 질문 · …")로 넣음. 모범 답은 화면에 없음 | 전용 칸이 필요하면 엔진 변경 |
| 두 중심 강조·영역 색·흐림 정도 | 미션 CSS(`preview.css`) — B1-1 `src/b11ConceptMap/conceptMap.css`와 같은 방식 | `src/b41ConceptMap/`로 옮김 |
| conceptType 표기 | software·port·concept·file → 엔진 기존 라벨(프로그램·통신·개념·파일) | 없음 |
| 스토리 링크 | `storyHref` → `/missions/main-M07/story?scene=N` | 학습자료 메뉴 진입은 C3, 장면별 링크는 후속 유지보수 |
| 라우트 | 없음 | `App.tsx` 등록은 C3·Owner 승인 후 |

## 6. 시각 검토 결과와 남은 문제

| # | 관찰 | 판단 |
| --- | --- | --- |
| V1 | 짧은 가로 선(카드 간격 약 50)에서 관계를 선택하면 이름표가 선 길이를 넘어 잘린다(`10-short-relation`). 엔진이 이름표를 경로 위 `textPath`로 그리기 때문 | B1-1도 같은 제약. 패널 제목에 전체 이름표가 나오므로 학습에는 지장 없음. 긴 이름표 2개를 줄임(22자 초과는 2개 남음). C3에서 간격 확대 또는 엔진 변경 여부 결정 |
| V2 | 390px 기본 화면은 전체 맞춤이라 카드 글자가 작다 | 엔진 공통 동작(다른 지도와 같음). "읽기 크기" 버튼으로 확대. C3 VISUAL_QA에서 B1-1과 비교 |
| V3 | 패널 제목에 포커스 테두리가 보인다 | 엔진 공통 접근성 동작(선택 후 포커스 이동). 변경 대상 아님 |
| V4 | 파일 권한 → monitor.sh·monitor.log 줄기가 ② 아래로 길게 돈다 | ②와 ④가 떨어져 있어 피할 수 없음. 공용 줄기로 선 수를 줄였고 교차 0 |

**Dark/Light:** UI 기준에서 프레젠테이션 Dark/Light는 슬라이드 장면에만 적용되고 개념지도 캔버스는 밝은 바탕으로 보호된다. 시안은 이 기준을 따랐다(사이트 강조 테마 Forest·Signal로 확인). 지시의 "Dark/Light 유지"를 지도 캔버스 어두운 모드까지로 해석할지는 **결정 항목 D-4**.

## 7. 역할 수행과 Herdr

- Herdr: `herdr agent list` → `server_not_running`(Herdr 0.9.5 설치됨, 서버 없음). 이 Claude 세션이 Herdr pane 안에서 실행되지 않아 기존 세션 재사용이 불가능했다. 지시대로 복구에 시간을 쓰지 않았다.
- 판단: 시안이 엔진 재사용 + 데이터 + 미션 CSS만으로 가능해 Codex 구현이 필요 없었다. Claude 단독으로 원고·배치·시안·캡처를 만들었다. **Codex 시각 검토는 수행하지 못했다** → GPT 독립 검토와 Owner 검토가 구현 담당 이외의 검토를 맡는다. C3 `VISUAL_QA_GATE`는 별도 검수자가 필요하다.

## 8. 결정 항목 (Owner)

| ID | 항목 | 제안 |
| --- | --- | --- |
| D-1 | 관계 조정 2건(§2) 승인 | 승인 |
| D-2 | 기본 보기 교차 1개 유지(§3-3) | 유지 |
| D-3 | 확인 질문 7개를 확장 카드로 노출(모범 답은 화면 밖) | 유지, 강의 자료에서 답 사용 |
| D-4 | Dark/Light 해석(§6) | UI 기준대로 지도 캔버스는 밝은 바탕 |
| D-5 | Domain `linux` 추가 | C3 영향 분석 후(지시대로) |
| D-6 | 짧은 선 이름표(§6 V1) | C3에서 간격 확대 우선 검토, 엔진 변경은 하지 않음 |
| D-7 | 범례 문구(§5) | B4-1은 범례 미션 문장 끔 또는 엔진 문구 일반화 — C3 |
| D-8 | `linux`·`ubuntu` 용어 안내 링크(§2) | C3에서 학습자료 메뉴 또는 지도 머리글에 둘지 결정 |
