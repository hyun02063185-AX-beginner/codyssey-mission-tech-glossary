# B4-2 미션 스토리 S1 — 대응표 · 증거 · 독립 검토 · S2 인수인계 v0.1

> **상태:** S1 r1 — Codex 독립 검토 R1–R5 반영(R5 PASS · 남은 BLOCKER·MAJOR 0), 결과는 §7. 게이트 상태는 §8. **S2 구현에 착수하지 않는다**(B4-2 `START_GATE = PARTIAL`, `VISUAL_DESIGN_GATE` D3 시안 없음).
> **S1-D3 갱신 (2026-12-11):** 게이트 최신 상태·START_GATE 재확인·S2 인수인계 보충은 [D3 시안 기록](story-s1-d3-prototype-v0.1.md) §6–§8이 이 문서 §2·§8·§9보다 우선한다(START_GATE · MC4 PARTIAL 유지, D3·D4 완료, S2_READY NO).
> **S2 갱신 (2026-12-11):** 게이트는 [S2 착수 게이트 기록](story-s2-gate-record-v0.1.md)이 우선한다(START·STORY·CONTENT·VISUAL_DESIGN·S1 PASS, S2_READY YES, MC4 PARTIAL 유지). §3 `E-OOM-128/200/256`·`E-CPU-300`의 실행 구간 행 범위를 `6659f45` 원본과 다시 대조해 고쳤다(2행씩 어긋나 있었음, 구간 안의 개별 행 번호는 맞음).
> **짝 문서:** 화면 원고 [story-s1-content-v0.1.md](story-s1-content-v0.1.md) · 시각 설계 [story-s1-visual-design-v0.1.md](story-s1-visual-design-v0.1.md) · S0 [story-s0-plan-v0.1.md](story-s0-plan-v0.1.md)(보존, 수정하지 않음)
> **근거 고정:** 미션 저장소 [Codyssey_B4-2](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2) `6659f45`(2026-12-11 확인 시 main과 같음) · Notion [B4-2 미션 카드](https://app.notion.com/p/3d462d4e038081e4afddc74379e1602b)(2026-12-11 08:02 UTC 편집본)

---

## 1. 공식 학습 목표 대응표

**두 축을 나눈다.** "요구사항 충족 상태"는 미션 저장소 증빙 색인의 판정이고, "스토리에서 설명하는 화면"은 개념을 가르치는 곳이다. **스토리에서 설명했다고 요구사항이 충족되는 것이 아니다** — 특히 MC4(CPU 급상승 관측)는 PARTIAL 그대로다.

### 1-1. 학습 목표 네 가지 (Owner S1 작업 지시)

학습 목표 네 줄은 Owner S1 작업 지시의 표현이다. Notion 카드의 "학습 목표"는 한 줄("프로세스의 메모리·CPU·스레드 상태를 관찰하여 장애 원인을 추론하고 설명")이며, 네 줄이 공식 원문에 있는지는 **확인하지 못했다** 〔확인 필요〕.

| 학습 목표 | 설명하는 화면 | 관련 공식 요구(Mission Core) · 충족 상태(증빙 색인) |
| --- | --- | --- |
| ① 메모리 구조와 메모리 누수 | 2-1(프로세스·RSS) · 2-2(공유 주소 공간·Heap·스택) · 4-1(할당·해제·누수, 누수 ↔ 메모리 부족) · 4-2(Heap ↔ RSS) · 4-3(MemoryGuard ↔ OOM Killer, 신호) · 4-4(한도 전후, 임시 조치) | MC2 PASS · MC3 PASS |
| ② CPU 과점유와 시스템 지연 | 5-1(코어·실행 대기·두 기준) · 5-2(앱 Load ↔ OS CPU, 감시 로직) · 5-3(`CPU_MAX_OCCUPY` 전후) · Side Quest(스케줄링) | **MC4 PARTIAL**(OS 측정 급상승 미관측, `Watchdog` 명칭 없음 — 5-2 화면에 PARTIAL을 밝힘) · MC5 PASS |
| ③ 교착상태의 이해와 진단 | 2-2(스레드) · 6-1(락) · 6-2(순환 대기·네 조건·같은 순서) · 6-3(살아 있지만 멈춤의 증명) · 6-4(`false` 회피·근본 해결) | MC6 PASS · MC7 PASS |
| ④ 증거 기반 기술 보고서와 협업 커뮤니케이션 | 1-1(사실 ↔ 추론) · 3-2(기록의 작성 주체) · 3-3(두 기록 대조) · 7-1(두 기록을 함께 봄) · 7-2(리포트 네 절·육하원칙·사실/추론/미확인) · 7-3(관찰 순서) | MC8 작성·판정 대기 · MC9 작성·판정 대기 · 제출·동료평가 미완료 |

### 1-2. Mission Core 9항목 ↔ 화면

| 공식 요구 (Notion 카드) | 충족 상태 | 화면 | 화면에서 지키는 것 |
| --- | --- | --- | --- |
| MC1 실행 조건(일반 사용자·환경변수·키·포트·로그) | PASS | 3-1 | 앱 `[OK]` ≠ 포트 노출 안전 확인 |
| MC2 OOM: `monitor.sh`로 메모리 상승, MemoryGuard 종료 로그 식별 | PASS | 3-3 · 4-2 · 4-3 | 종료 주체는 판단 `[해석]` |
| MC3 `MEMORY_LIMIT` 전후 최소 2회, 생존 시간 차이 | PASS | 4-4 | 128–256 각 1회, 범위 밖 예측 금지 |
| MC4 CPU 급상승 관제 확인, Watchdog 종료 로그 식별 | **PARTIAL** | 5-2 | 미관측을 그대로, "감시 로직(Watchdog 역할)" 〔확인 필요〕 |
| MC5 `CPU_MAX_OCCUPY` 전후 | PASS | 5-3 | 비교 대상은 앱 지표·종료 여부(OS CPU 아님) |
| MC6 Deadlock: PID·CPU/MEM 정체·로그 멈춤, 스레드/락 대기 추론 | PASS | 6-2 · 6-3 | 락 구현 미확인, 주 스레드 근거 제외 |
| MC7 `MULTI_THREAD_ENABLE` 재현/회피 | PASS | 6-4 | 스레드 제거가 아니라 교착 시나리오 회피 |
| MC8 리포트 4절 | 작성·판정 대기 | 7-2 | 제출 완료로 쓰지 않음 |
| MC9 장애별 필수 증거 첨부 | 작성·판정 대기 | 메모리 4-2 ~ 4-4(`E-OOM-*` · `E-KERN`) · CPU 5-2 ~ 5-3(`E-CPU-100` · `E-CPU-ALL` · `E-CPU-LOW` · `E-LIVE`) · 교착 6-2 ~ 6-4(`E-DL1` · `E-DL2` · `E-DL-NORMAL`) · 리포트 구조 7-2 | 제출 완료로 쓰지 않음 |
| 보너스: 스케줄링 추론·장단점·적합 서비스 | 작성 | SQ-1 ~ SQ-3 | 앱 스케줄러 ≠ 커널 스케줄러 |
| 주요 기술 `ps`·`top`·`top -H`·`ps -L`·`monitor.sh` | — | 3-2 · 5-2 · 6-3(관찰 도구 이름으로만) | 옵션 풀이는 학습가이드 |
| 완료 기준: 리포트 3건 PDF/저장소 링크 제출 | 미제출 | 7-2 | "제출 전 상태"로만 |

대응 없는 필수 요구: **0건 — 확보한 Notion 카드 요약의 Mission Core 9항목 범위에 한한다.** 공식 원문 전문으로 대조하면 달라질 수 있다(§2).

---

## 2. START_GATE — 공식 원문 위치와 미충족 사항

| 항목 | 확인 결과 (2026-12-11) |
| --- | --- |
| 공식 원문 출처 | Notion 카드 "공식 원문 출처": **2026-12-03 Owner가 채팅에 제공한 공식 요구사항 전문**과 제공 ZIP. 미션 저장소 `docs/mission/START.md` §공식 원문(15–21행)도 같다 |
| 원문의 성격 | **사용자(Owner) 제공 전문**이다. 원본 PDF·공식 페이지를 직접 대조한 기록은 없다. 이 S1 문서들도 원본 PDF를 대조하지 않았다 |
| 영구 참조 위치 | **미확인.** Notion 카드 "원문 영구 위치 확인 필요", START.md "전문의 영구 보관 위치는 미확인" |
| 공식 요구사항 목록 | Notion 카드 Mission Core 9항목·보너스 1·완료 기준 — Owner가 전문에서 옮긴 요약, 전문과 글자 단위 대조 못 함(START.md 16행) |
| 학습 목표 | Notion 카드는 한 줄. S1 지시의 네 줄은 원문 대조 미확인 |
| 판정 | **`START_GATE = PARTIAL`** (미션 저장소 START.md 76–78행, Notion 카드 "현재 게이트") — 실습 환경은 PASS, 원문 전문 보관만 미해결 |

**미충족 사항과 해소 방법 (Owner 결정 필요)**

1. 공식 원문 전문을 영구 위치(저장소 밖 — 비공개 Notion 하위 페이지 또는 Owner 보관소)에 두고, 그 위치를 미션 저장소 `START.md`와 Notion 카드에 기록한다. `secret.key` 지정 값처럼 공개하면 안 되는 부분은 보관 위치에서도 공개 범위를 제한한다.
2. 전문과 §1-2 대응표·학습 목표 네 줄을 대조한다(빠진 요구 · 표현 차이).
3. 대조 결과에 따라 `START_GATE = PASS`로 올린 뒤 `STORY_GATE` 최종 판정 → S2.

AGENTS.md: "`START_GATE`가 PASS가 아니면 구현·스토리 제작을 완료 단계로 진행하지 않는다." 이번 S1은 Owner가 지시한 **설계 단계**이며, 완료 단계(S2 구현·공개)로 진행하지 않는다.

---

## 3. 증거 및 출처 대응표

경로는 미션 저장소 `6659f45` 기준. 증거 발췌 폴더 `docs/evidence/m1.2-m1.4/`는 `ev/`로 줄여 쓴다. 행 번호는 2026-12-11 확인.

| 키 | 내용 | 위치 | 쓰는 화면 |
| --- | --- | --- | --- |
| `E-README-WHY` | 왜 증거로 분석하는가(세 장애 겉모습) | `README.md` 17–26 | 1-1 |
| `E-README-B41` | B4-1과의 연계 | `README.md` 27–50 | 1-2 |
| `E-README-ARCH` | 전체 구조 · 부모와 worker · 제공/제작 구분 | `README.md` 69–122 | 3-2 · 3-3 |
| `E-README-DL` | Case 3 순환 대기 추론도 | `README.md` 431–497 | 6-2 |
| `E-README-CMP` | 세 장애 종합 비교 | `README.md` 498–512 | 7-1 |
| `E-RUNS` | 실행 15회 · 기록 14회, 조합별 시나리오·생존·종료 표 | `docs/mission/RESUME.md` 80–97 | 3-1 · 3-3 · 4-4 |
| `E-FIRST` | 첫 실행 부모 RSS 2,200 KiB 고정 · `ru_maxrss` 299,884 · 수정·재실행 32.7 대 32.8 | `docs/mission/RESUME.md` 84, 109–114 · `README.md` 99–111, 173–176 | 3-3 |
| `E-BOOT` | 부팅 점검 6단계 `[OK]`, 14회 모두 | `docs/hands-on-guide.md` 165–170 · `ev/first-run.txt` 50–63(부팅 출력), 68–82(기록된 실행별 6/6 OK) | 3-1 |
| `E-BANNER` | `Recommend Over 256MB` · `Recommend Under 50%` | `docs/hands-on-guide.md` 177–178 | 3-1 |
| `E-GUIDE-0` | 포트 노출 안전 절차 | `docs/hands-on-guide.md` 10–80(§0) | 3-1 |
| `E-SELFTEST` | 자체 시험 145/145 · 합성 바쁜 루프 proc 최대 100.61, sys 최대 17.11(M1.1)·17.06(M1.2), ncpu 6 | `docs/mission/evidence.md` 25–28 · `docs/evidence/m1.1-monitor-selftest.txt` 67–68 · `docs/evidence/m1.2-monitor-selftest.txt` 67–68 · `docs/monitoring.md` §9 | 3-2 · 5-1 |
| `E-MON-5` | CPU 두 기준(프로세스 100 = 코어 1개, 여러 스레드면 100 초과 가능 / 시스템 100 = 전체) | `docs/monitoring.md` 119–132 | 2-2 · 5-1 |
| `E-MON-6` | RSS와 앱 내부 값은 같다고 가정하지 않음 | `docs/monitoring.md` 133–138 | 2-1 · 4-2 |
| `E-OOM-128` | `128/80/false` 생존 17,467 ms · 부모 KILL · `150MB >= 128MB` · worker 첫 표본 18,348 KiB | `ev/oom-memoryguard.txt` 1–88(30 · 33 · 61–62 · 첫 표본 68) | 1-2 · 4-1 · 4-3 · 4-4 |
| `E-OOM-200` | `200/80/false` 생존 23,480 ms · `200MB >= 200MB` · 첫 표본 18,456 KiB | `ev/oom-memoryguard.txt` 89–183(118 · 121 · 151–152 · 첫 표본 158) | 4-3 · 4-4 |
| `E-OOM-256` | `256/80/false` 생존 32,709 ms · `ru_maxrss` 299,860 · `275MB >= 256MB` · worker PID 42496 · 첫 표본 18,424 · 마지막 표본 `watch` 기준 32.01 s(부모 시작 기준 +32.218 s) 274,464 KiB | `ev/oom-memoryguard.txt` 184–291(213 · 216 · 220 · 249–250 · `TARGET_GONE` 253 · 첫 표본 256 · 마지막 표본 288) | 1-2 · 3-3 · 4-2 · 4-4 · 7-2 |
| `E-CPU-300` | `300/80/false` → CPU 시나리오, 위반 51.92%, 생존 24,051 ms, 부모 TERM | `ev/oom-memoryguard.txt` 292–386(321 · 324 · 355) | 4-4 · 5-3 |
| `E-KERN` | 실행 전후 `oom_kill` 0 → 0, `dmesg` OOM 없음, 래퍼 신호 없음 | `ev/wrapper-and-kernel-checks.txt` 1–4, 58–72(128·200), 13–18(256) · `RESUME.md` 96 | 4-3 · 7-2 |
| `E-FLUSH` | 정상 시나리오 `Memory Usage Reached Limit (525MB)` → `Memory Cache Flushed`, RSS 530,856 → 18,776 · 529,684 → 68,848 KiB | `ev/cpu-threshold.txt` 335–336, 384–385, 462–469, 528–535 | 4-1 |
| `E-CPU-100` | `512/100/false` Load 5 → 50.61%, 위반 12:10:52.876, worker `proc_cpu_pct` 최대 4.01, 생존 24,046 ms, 부모 TERM, 래퍼 신호 없음 | `ev/cpu-threshold.txt` 113–207(142 · 143 · 145 · 175–176) | 5-2 · 5-3 |
| `E-CPU-ALL` | 위반 6회(300/80 · 512/80 ×4 · 512/100): Load 50.61–54.52%, worker 최대 4–5, 시스템 최대 1.17%, 24.0–36.5 s | `ev/cpu-threshold.txt` 3–112(512/80), 113–207(512/100) · `ev/other-runs.txt` 3–300 · `ev/oom-memoryguard.txt` 294–386 · `docs/reports/issue-2-cpu-threshold.md` 12, 56 | 5-2 · 5-3 · 7-1 |
| `E-CPU-LOW` | `512/30·10/false` 150 s 시간 제한까지 생존, Load가 제한 근처에서 반복 | `ev/cpu-threshold.txt` 208–560(238), 561–930(591 · 759–769) | 5-3 |
| `E-LIVE` | 실행 중 `top -H`·`ps -L` 표본(`m13-cpu-occ100`) | `ev/live-samples.txt` 1–69 | 5-2 |
| `E-DL1` | `512/30/true` 1회째: `LOCK ACQUIRED` 43.865 · 43.866, `BLOCKED` 45.876 · 45.877, 90 s 시간 제한, worker 스레드 3, 작업 스레드 `futex_wait` 81/83 | `ev/deadlock.txt` 1–170(시작 16 · 31 · 32 · 59–68 · 165–170) | 2-2 · 6-2 · 6-3 · 6-4 |
| `E-DL2` | 2회째: 60 s 시간 제한, 같은 순서, 작업 스레드 `futex_wait` 51/53 | `ev/deadlock.txt` 171–310(201 · 229–238 · 305–310) | 6-2 · 6-3 |
| `E-DL-NORMAL` | 정상(`false`) 실행의 worker 스레드 3, 작업 스레드 `do_select`, 주 스레드 `futex_wait` | `ev/cpu-threshold.txt` 550–560(occ30), 925–930(occ10) | 6-3 · 6-4 |
| `E-ISSUE-1/2/3` | 장애 리포트(4절, 사실·추론·한계) | `docs/reports/issue-1-oom-memoryguard.md` · `issue-2-cpu-threshold.md`(Workaround 70–72) · `issue-3-deadlock.md` | 4-3 · 5-2 · 5-3 · 6-3 · 6-4 · 7-2 |
| `E-INDEX` | Mission Core 판정 6 PASS · #4 PARTIAL · #8·#9 대기 | `docs/mission/evidence.md` 7–20 | 5-2 · 7-2 |
| `E-SCHED` | 스케줄러 로그 3회(A→B→C, `Preempted`, 1.08 s) | `ev/scheduler-bonus.txt` 1–80(4–28 첫 실행) | SQ-1 · SQ-2 |
| `E-BONUS` | 관측·추론·장단점·적합 서비스, `nice=10` 구분 | `docs/reports/bonus-scheduling.md` | SQ-1 ~ SQ-3 |

**이번 S1에서 원본으로 다시 확인한 값(Lead):** 조합별 환경변수(모든 실행 블록의 `env_*`), 생존 시간 `duration_ms`, 부모 `signal`·`wrapper_sent`, MemoryGuard·Threshold·LOCK·BLOCKED 로그 줄과 시각, 정리 전후 인접 표본, `m13-cpu-occ100` worker 최대 4.01, 스레드 대기 지점 표본 수, 합성 시험 최대값, 스케줄러 로그, Deadlock·CPU 실행의 RSS 범위(약 18 MiB).

---

## 4. 기술용어사전 연결 목록

### 4-1. 기존 용어 (M08 표시 28개 + 관련 기존 용어) — 화면 ⑦ 근거의 링크

| 용어 slug | 화면 |
| --- | --- |
| `process` · `process-id` | 2-1 · 3-3 · 6-3 |
| `thread` · `concurrency` | 2-2 · 5-1 · 6-1 |
| `ps` · `ps-l` · `top` · `top-h` | 2-2 · 3-2 · 5-2 · 6-3 |
| `cpu-usage` · `memory-usage` · `kernel` · `stack` | 2-1 · 2-2 · 4-2 · 4-3 · 5-1 |
| `heap-memory` | 2-2 · 4-1 · 4-2 |
| `memory-leak` · `out-of-memory` · `resource-exhaustion` | 1-1 · 4-1 ~ 4-4 |
| `cpu-spike` · `watchdog` | 1-1 · 5-1 ~ 5-3 |
| `deadlock` · `lock` · `mutex` · `race-condition` | 1-1 · 6-1 ~ 6-4 |
| `observability` | 1-1 · 1-2 · 3-2 · 7-1 · 7-3 |
| `environment-variable` · `docker` | 3-1 |
| `before-after-experiment` · `workaround` · `verification` · `root-cause-analysis` | 4-4 · 5-2 · 5-3 · 6-4 · 7-1 · 7-2 |
| `github-issue` | 7-2 |
| `scheduler` · `round-robin-scheduling` · `first-come-first-served` · `priority-scheduling` | 5-1 · SQ-1 ~ SQ-3 |

용어 데이터(canonical)는 수정하지 않았다. 모두 `drafted` 상태다.

### 4-2. 보강 후보 (대량 작성하지 않음 — 별도 작업)

| 후보 | 화면 | 비고 |
| --- | --- | --- |
| RSS (Resident Set Size) | 2-1 · 3-3 · 4-2 | 화면은 한 문장 정의로 자립, 용어는 보강 후보 |
| 부모 프로세스 · 자식 프로세스 | 3-3 | |
| Unix Signal (SIGTERM · SIGKILL) | 4-3 · 5-2 | |
| 커널 OOM Killer | 4-3 | 기존 `out-of-memory` 보강 또는 별도 항목 |
| futex | 6-3 | |
| `/proc` | 3-2 | |
| 프로세스 CPU와 시스템 CPU | 5-1 | 기존 `cpu-usage` 보강 후보 |
| Context Switch · Time Quantum · Preemption | 5-1 · 6-3 · SQ-1 | |

---

## 5. 사실의 종류 보존

| 종류 | 대표 예 | 화면 표시 |
| --- | --- | --- |
| **실제로 관측된 사실** | worker RSS 상승·MemoryGuard 메시지 · `oom_kill` 0→0 · 앱 Load 50.61% ↔ worker CPU 최대 4.01 · `BLOCKED` 뒤 로그 정지·CPU 0·`futex_wait` · 생존 시간 · 정상 실행 스레드 3 | `[실측]` |
| **관측을 바탕으로 한 추론** | 종료 주체 MemoryGuard · `MemoryWorker` 누수 · `Current Load`는 앱 내부 계산 값으로 보임 · 감시 로직(Watchdog 역할) · 순환 대기 · `false` = 교착 시나리오 회피 · Round-Robin과 가장 잘 맞음 | `[해석]` |
| **교육용 개념 모델** | SIM-2 코어·실행 대기(계산) · SIM-3 오른쪽 "같은 순서" · 6-1 락 단계 · SQ-2 세 방식 시간축 · 2-1·2-2 구조도 | `[개념도]` · `개념 모델` · `[계산]` |
| **미검증 사항** | 아래 목록 | `[미확인]` · 〔확인 필요〕 |

**미검증 사항(화면에서 단정하지 않음)** — S0 §10-2를 이어받는다: 제공 바이너리 내부(누수 자료구조 · MemoryGuard가 재는 값 · `Current Load` 정의 · 락 구현 · `false`가 바꾸는 것) · 시나리오 경계(256–300, 30–80)와 조합 · worker 자신의 종료 신호와 부모가 이어받는 구조 · 위반 임계가 50% 근처 고정값인지 · 근본 수정 효과 · 30·10의 150 s 이후 · 최종 `supervise.py`로 실제 앱 재실행 · 포트 노출 안전 확인 일부 · Linux 커널 스케줄러 방식 · 공식 원문 전문 대조 · **MC4 CPU 급상승 관측(PARTIAL — 스토리 작성으로 PASS 처리하지 않음)**.

---

## 6. S0 대비 변경과 Owner 결정 반영

| S0 | S1 | 근거 |
| --- | --- | --- |
| D-5 권고 "SIM-2 정적 개념도 우선" | 단일 코어·복수 작업 **단계 애니메이션** + 상황 전환(개념 모델, 결과 `[계산]`) | Owner S1 §7 Scene 5·§8 SIM-2 |
| 3-3 "전·후 비교" | Owner 지정 **7단계 단계 애니메이션** → 마지막에 전·후 비교 | Owner S1 §7 Scene 3 |
| 7-1과 7-3의 역할 겹침 가능성 | 7-1 = 무엇이 다른가(3×8 매트릭스, 1-1 복귀) · 7-3 = 어떤 순서로 볼 것인가(관찰 순서, 자기 설명) | Owner S1 §7 Scene 7 "중복 방지" |
| 신호(SIGTERM·SIGKILL) 설명 위치 미정 | 4-3에서 한 번, 5-2는 가리킴 | 가이드 §1-4 |
| 누수 ↔ 메모리 부족 구분 없음 | 4-1 보충 | Owner S1 §7 Scene 4 필수 구분 |
| Heap 정의 없음 | 4-2 설명 | Owner S1 §6-2 |
| D-6 "같은 순서" 처리 | S0 권고 유지 — 재생 + 정적 개념도(조작 선택지로 두지 않음) | 가이드 §1-7, Owner S1 §7 Scene 6 "별도 개념 모델 표시" |
| D-1 START_GATE | 해소되지 않음 — §2에 미충족 사항 정리, S2 착수 금지 유지 | Owner S1 §11 |
| D-2·D-3·D-4·D-7·D-8 | S0 권고대로(Scene 2 Main 2화면 · 21화면 · 5-2 중심 · "감시 로직(Watchdog 역할)" · 실습 환경 한 줄) | Owner S1 지시가 같은 방향 |

---

## 7. 독립 검토 (Codex)

**검토자:** Codex(GPT-6.2-Sol medium, Herdr 패인 `w1:p6` 에이전트 `b42-story-review`, 읽기 전용 `-s read-only`). 작성(Claude Code Opus)과 다른 모델·세션. 미션 저장소 `6659f45` 고정 사본과 대조.

### 7-1. R1 — VERDICT: REVISE (BLOCKER 1 · MAJOR 13 · MINOR 3)

| # | 등급 | 지적 | 처리 |
| --- | --- | --- | --- |
| 1 | BLOCKER | `START_GATE` PARTIAL, D3 시안·승인 커밋 없음 → S2 보류 | **수용 — 문서로 해소할 수 없는 게이트 조건.** §2·§8·§9에 S2 착수 금지와 해소 조건을 명시. 이번 판정은 문서 검토로 기록 |
| 2 | MAJOR | 6-3 "45.877초"는 경과 시간이 아니라 시각. 대기 지점 표본은 연속 띠로 복원 불가 | 원점 = `run.txt` 시작(12:16:36.685), 마지막 `BLOCKED` +9.19초. 대기 지점은 시간 띠가 아닌 **표본 집계**로 분리 |
| 3 | MAJOR | 4-2·SIM-1 시간 원점 혼용(worker `elapsed_s` ↔ 부모 시간), 사건 순서 오기 | 원점 = 부모 시작. 사건 순서 worker 마지막 관측 +32.22 → MemoryGuard +32.71 · 부모 종료 +32.71 → worker 처음 미관측 +33.22(원본 `TARGET_GONE` 행으로 확인) |
| 4 | MAJOR | RSS(MiB) 그래프의 앱 한도(MB) 수평선이 RSS를 종료 기준처럼 보이게 함 | SIM-1에서 한도선 제거, 한도 비교는 앱 로그 패널에만. 단위 테스트 9 추가 |
| 5 | MAJOR | "300부터", 조건 없는 비활성 이유, "올리면 늦게 끝남"이 관측 범위 확장 | 생존 비교 = `80 / false`에서 128·200·256 각 1회, 분기 = 같은 조건의 300·512로 한정. 512 초과는 래퍼 거부·앱 동작 미확인 |
| 6 | MAJOR | `Current Load` "실제 CPU 연산이 아니라"는 미확인 단정, "감시 기능(Watchdog)" 표기 불일치, 근본 수정 미시험 표시 없음 | 계산 방식 `[미확인]`만 남김. 표기 "감시 로직(Watchdog 역할)"으로 통일. 5-3 근본 수정 `[개념 · 미시험]` |
| 7 | MAJOR | "스레드 CPU 시간의 합" ≠ 사용률, "코어 하나 = 스레드 하나"의 일반화 | 사용률 = CPU 시간 합 ÷ 흐른 시간. 모형의 칸 = **논리 CPU**로 정의(2-2 · 5-1 · SIM-2 계산식) |
| 8 | MAJOR | 정상 사용량 "일정 범위", "MemoryGuard가 그 일을 합니다", "경보에 걸리지 않습니다"의 일반화 | 해제 = 줄어들 수 있음 `[개념]` + 관측 사례 `[실측]` · MemoryGuard 귀속 = 세 기록 교차 판단 `[해석]` + 내부 `[미확인]` · 경보 = 이번 관측 구간 해석 |
| 9 | MAJOR | 3-2 "기록 두 종류"인데 판단에 `run.txt` 필요, 3-3 첫 단계가 단일 프로세스로 오해될 수 있음 | 기록 세 종류(앱 로그 · 관제 데이터 · 실험 기록). V-3-3 1~2단계에 "관측 대상: 부모" + 자식 자리 점선 빈칸 |
| 10 | MAJOR | 256 RSS 곡선이 4-1·4-2·4-4에서 반복 | 4-1은 순환 개념도 중심 + 128 실행 작은 모양 비교, 256 자세한 곡선은 4-2 전용, 4-4는 한도 선택 결과 중심 |
| 11 | MAJOR | 7-1 24칸 읽기 부담·표 방향 불일치, 7-2 문장마다 육하원칙 요구 | 1-1·7-1 열 = 세 장애로 통일, 판별 기준 행을 앞에, 장애마다 "판별" 칸 하나 강조. 육하원칙 = 리포트 전체 점검표, 문장 = 사실·추론·미확인 |
| 12 | MAJOR | SQ-1 로그 간격을 실행 구간처럼 채움, Priority 가정 하나를 방식 전체 판정처럼 | 로그 사건 = 점(실측), 점 사이 막대 = `[해석]`. Priority 행 "이 가정에서는 불일치 — 방식 전체 배제 아님" |
| 13 | MAJOR | 비활성 버튼을 "눌러서" 이유 표시는 실제 `disabled`와 충돌. 훅 850 ms 고정인데 800·1,200 ms 명세, reduced motion 동작 불일치 | 이유 문구 항상 표시. 재생 간격 공통 850 ms, reduced motion = 재생 비활성 + 한 단계·끝으로 사용(B4-1 Scene01과 같음). 테스트 표 갱신 |
| 14 | MINOR | 17.5–32.7초의 비교 집단 불명, 32.8 = 32.7 | "보존된 누수 실험 3회", "비슷했습니다" |
| 15 | MINOR | 일부 행 범위가 구분선 포함·첫 표본 누락 | §3 E-BOOT · E-OOM 첫 표본(68·158·256) · E-CPU-ALL · E-DL1/2 범위 수정 |
| 16 | MINOR | MC9 "모든 화면 ⑦"은 너무 넓음 | §1-2 MC9를 장애별 화면·증거 키로 직접 연결 |

**R1 FACT_CHECK 요지(Codex):** 부팅 6/6 14회 · 실행 15/기록 14 · 32.8/32.7 · 부모 2,200 KiB · `ru_maxrss` 299,884/299,860 · 145/145 · 생존 17,467/23,480/32,709 ms · 첫 RSS 18,348/18,456/18,424 · 최대 274,464 · `oom_kill` 0→0 · 정리 530,856→18,776 / 529,684→68,848 · Load 50.61 / 12:10:52.876 / worker 4.01 / TERM 24,046 ms · 90,026/60,064 ms · `futex_wait` 81/83 · 51/53 · 스케줄러 1.080초 — **일치.** 불일치는 위 2·3(시간 원점)뿐이었고 수정했다.

### 7-2. R2 · R3 — 제한 재검토 (BLOCKER·MAJOR만)

| 회차 | VERDICT | 결과 | 처리 |
| --- | --- | --- | --- |
| R2 | REVISE | R1 #1(S2 보류로 기록하는 처리 적절)·2·3·4·5·6·8·9·11 해소 확인. 시각 재계산 일치(+32.22 / +32.71 / +32.71 / +33.22초, +9.19초), 논리 CPU 정의 적절. **남은 MAJOR 4 · 새 MINOR 1:** SIM-2 시스템 CPU 계산식 분모 괄호 누락 · 4-1 본문·D1/D2 표에 256 잔존과 SIM-1이 4-2 상세를 되풀이 · SQ-2 결과 표시의 일반적 "일치/불일치"와 선점 구간까지 잇는 막대 · reduced motion "최종 상태 즉시" 문구 잔존과 SIM-2 "끝으로" 누락 · 18,480–18,560 KiB ≠ 약 18.5 MiB | 계산식 `100 × 바쁜 칸 ÷ (CPU 수 × 경과 칸)` · 4-1 = 128 통일, SIM-1은 RSS 선 겹쳐 보기 + 부모 종료 × 하나(상세는 4-2) · 결과 문구에 비교 기준·가정 명시, 막대는 한 차례 안에서만 · reduced motion 규칙 한 가지로 통일, 모든 조작 목록에 "끝으로" · RSS는 KiB 원값 |
| R3 | REVISE(정합성 3건) | R2 다섯 항목 해소 확인. 남은 것: §3 `E-OOM-256` 대응 화면에 4-1 잔존 · SIM-1 "한도 변경 시 그래프 비움"이 테스트 4a(이전 선 유지)와 충돌 · V-3-3·SIM-3 일부 조작 목록에 "끝으로" 누락 | 4-1을 `E-OOM-128`로 이동 · 진행 중 재생만 멈추고 끝까지 재생한 선은 유지(테스트 7 갱신) · 조작 목록 전부에 "끝으로"(문서 전체에 "한 단계 · 재생 · 초기화" 0건 확인) |
| R4 | REVISE(MAJOR 1) | R3 세 항목 해소, §7-2·§8이 실제 검토·가이드 §8과 일치, 다른 중대 사실 오류 없음. 남은 것: 화면 원고(학습자용 ④ 조작 줄) 3-3 · 5-1 · 6-1 · 6-2와 4-4 인터랙션에 "끝으로" 누락 | 화면 원고의 조작 줄·인터랙션 전부에 "끝으로" 추가. 작성자 확인(`grep` "[한 단계] [재생] [초기화]" 0건) 뒤 R5에서 확인받음. **최종: BLOCKER 0(게이트 조건 1건은 S2 보류로 기록) · MAJOR 0 남음 · MINOR 0 남음** |
| R5 | PASS | R4 MAJOR 해소 확인, §7-2 R4 행이 실제 검토와 일치. BLOCKER 0 · MAJOR 0 | — |

**작성자 확인(Lead):** R1–R3 지적 중 사실 정정이 필요한 것은 원본으로 다시 확인한 뒤 반영했다 — `run.txt` `start_ts`(12:05:49.013 · 12:16:36.685), `events.log` `TARGET_GONE`(`last_seen` 12:06:21.231 · `first_missing` 12:06:22.230), 첫 표본 행(68 · 158 · 256), `deadlock.txt` 구분선(171), `first-run.txt` 부팅 행(50–63 · 68–82), `usePlayback.ts` 고정 간격(850 ms)과 reduced motion 동작(B4-1 `Scene01.tsx` 재생 버튼 비활성).

---

## 8. 게이트 상태

값은 가이드 §8의 `PASS / PARTIAL / BLOCKED / 미진행`. **PASS는 하나도 선언하지 않는다.**

| 게이트 | 상태 | 근거 · 남은 조건 |
| --- | --- | --- |
| `START_GATE` (B4-2 미션) | **PARTIAL** | 공식 원문 전문의 영구 위치 미확인(§2). Owner 조치 필요 |
| `STORY_GATE` (S0) | **PARTIAL** | S0 이야기 원고·대응표 완료, GPT S0 방향 검토와 Owner의 S1 진행 승인은 받음(S1 작업 지시). 장면 목록 최종 확정(PASS)은 `START_GATE` 해소 뒤 원문 대조를 거쳐야 함 |
| `CONTENT_GATE` (S1 화면 원고) | **PARTIAL** | 화면 원고 21 + 3 작성, 이어받기·다음 문장과 이야기 원고 대응(화면 원고 §4), Codex 독립 검토 R1–R5(R5 PASS, 남은 BLOCKER·MAJOR 0). 남은 조건: GPT 최종 검수 · Owner의 화면 원고 커밋 승인 |
| `VISUAL_DESIGN_GATE` (S1) | **PARTIAL** | D1 재사용 인벤토리 ✓ · D2 장면 표 ✓ · **D3 실제 시안 없음**(가이드 §8-1: 텍스트 설계서만으로 PASS 불가) · D4 시안 기준 검토 미진행(텍스트 설계 검토만) · D5 GPT 검토 미진행 · D6 Owner 승인 미진행 |
| `S1_GATE` (종합) | **PARTIAL** | 위 넷 중 PASS 없음 |
| `S2_READY` | **NO** | §9 착수 조건 ①–④ 미충족 |

---

## 9. S2 구현 범위와 인수인계

**S2 착수 조건(모두 필요):** ① `START_GATE = PASS`(§2) ② `STORY_GATE` 판정과 화면 목록 확정 ③ `CONTENT_GATE`(화면 원고 커밋 승인) ④ `VISUAL_DESIGN_GATE` D3 대표 시안(§시각 설계 6) · D5 GPT 검토 · D6 Owner 승인 커밋.

| 구분 | S2에서 할 일 | 이번에 하지 않은 것 |
| --- | --- | --- |
| 라우트·등록 | `main-M08` 스토리 라우트, `MissionStoryOverview` 목차, Registry의 기존 `main-m08` 사용(새 ID 만들지 않음) | 라우트·공개 |
| 장면 틀 | B4-1 `SceneFrame` 재사용 + 하단 이동·발표자 노트(시각 설계 §1-2 결정 후). B4-1 회귀 확인 포함 | 공통 UI 수정 |
| 원고 | 화면 원고의 `[화면]` 블록을 `screenCopy` 형식으로 옮김(① ~ ⑥, ⑦은 `Evidence`) · `발표자 노트`는 노트 서랍 | — |
| 데이터 | 증거 키 위치(§3)에서 정적 데이터 파일 추출: SIM-1(세 실행 worker 표본·로그·생존), V-3-3, V-4-1, V-4-2, V-5-2, V-5-3, V-6-3, V-SQ-1. 반올림·보간 금지, 파일마다 출처 행 번호 주석 | 데이터 추출 |
| 시뮬레이션 | SIM-1 · SIM-2 · SIM-3 · SQ-2를 순수 함수로, 조건→결과 표 행마다 단위 테스트(시각 설계 §5) | 코드 |
| 정적 시각화 | V-1-1 ~ V-7-3, V-SQ-1 · V-SQ-3(SVG, `--presentation-*` 토큰, Dark/Light) | — |
| QA | `VISUAL_QA_GATE` Q1–Q8(뷰포트 6종 × 테마), 구현 담당 이외 검수, 강사 노트를 닫은 화면 이해(Q8) | 시각 QA |
| 금지 | 제공 바이너리 분석, 미션 저장소 증거 수정, 다른 미션 콘텐츠 수정, main 병합(Owner), 배포 | — |

**S2 구현자가 다시 기획하지 않아도 되는 것:** 화면 목록·순서·질문·본문·발표자 노트·시각화 요소·라벨·조작 UI 종류·조건→결과 표·데이터 위치. **S2에서 결정할 것:** 하단 이동·발표자 노트를 `SceneFrame`에 넣는 방식(공용 파일 변경 영향), 실패·종료 의미 색이 필요한지(UI 기준 개정 여부), SIM-1 초기 상태(선택 전 / 128 선택), 대표 시안 결과에 따른 레이아웃 조정.

---

## 10. 작업 기록

| 항목 | 내용 |
| --- | --- |
| 날짜 | 2026-12-11 |
| 브랜치 | `content/b42-story-s0-plan`(S0와 같은 브랜치, S0 문서는 수정하지 않음) · 기준 `origin/main` `951db21` |
| 작성 | Claude Code(Opus) — 화면 원고 · 시각 설계 · 대응표 · 인수인계 |
| 독립 검토 | Codex(GPT-6.2-Sol medium) — Herdr 패인 `w1:p6`, 읽기 전용, R1–R5 |
| 근거 | 미션 저장소 `6659f45` 읽기 전용 사본(수정 없음), Notion 미션 카드(읽기만) |
| 바꾸지 않은 것 | 미션 저장소·증거 · 용어 데이터(canonical) · 공통 UI·B4-1/B2-1 코드 · 다른 미션 스토리 · 라우트·공개 · main |
| 만들지 않은 것 | 웹 UI·시뮬레이션 코드 · D3 시안 · 용어 대량 작성 · 바이너리 분석 |
| Push | Owner S1 작업 지시 §15("commit 및 push")에 따라 작업 브랜치에만 push. main 병합·배포는 Owner |
