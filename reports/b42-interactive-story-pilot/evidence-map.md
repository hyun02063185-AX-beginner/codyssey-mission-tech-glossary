# 실측 근거 대응

근거 저장소 `Codyssey_B4-2@6659f45`, `docs/evidence/m1.2-m1.4/`. 시각은 부모 시작 후 초이며 `src/b42Story/evidenceData.ts`가 이미 변환한 값이다. 새 실험은 하지 않았다.

| 화면의 값 | 원본 | 확인 |
| --- | --- | --- |
| 락 로그 4건 7.180 · 7.181 · 9.191 · 9.192초 | `deadlock.txt` 59 · 63 · 66 · 68행, `evidenceData.deadlock.steps` | 일치 |
| 부모 PID 48523 · Worker PID 48536 | `deadlock.txt` run.txt의 `pid` · `worker_pid` | 일치(부모 PID는 `evidenceData`에 없어 원본에서 확인) |
| Worker 마지막 관측 89.220초 | `evidenceData.deadlock.lastSeen` | 일치 |
| CPU 0% | `workerCpu` 90표본. 첫 표본은 계산 전이라 값 없음, 나머지 89개 0.0 | 일치 |
| RSS 18,560 → 18,528 KiB | `rss`. 72.231초부터 18,528. 완전히 고정된 값은 아니다 | "거의 변하지 않음"으로 표현 |
| futex_wait 81/83, 작업 스레드 둘 | `threads` TID 48601 · 48602, 각각 futex_wait 81 + do_select 2 | 일치 |
| 종료 90.026초, TERM, 시간 제한 | `duration_ms` · `wrapper_sent` · `stop_reason=max_runtime` | 일치. TERM 요청 90.022초, 종료 90.026초 |
| false 실행 | `cpu-threshold.txt` 208~560행 `m13-cpu-occ30`, `evidenceData.healthy30` | MEMORY_LIMIT 512 · CPU_MAX_OCCUPY 30 동일. 시간 제한은 150초로 다름 |
| false의 작업 스레드 2개, do_select | TID 45865 145/147 · 45870 146/146 | 일치 |
| false에 락 로그 없음 | 같은 구간에서 `LOCK` · `WAITING` · `BLOCKED` 검색 0건 | 확인 |
| false 마지막 앱 로그 149.992초 | `healthy30.load` 마지막 값 | 일치 |

## 화면에서 단정하지 않는 것

- TID 48601 · 48602와 로그의 `Worker-Thread-1` · `-2` 대응은 기록에 없다. 그림에서 짝지어 표시하지 않는다.
- 스택 추적은 확보하지 못했다. 앱 내부의 락 구현과 멈춘 코드 위치는 미확인이다.
- 주 스레드(TID 48536)의 futex_wait 83표본은 정상 실행에서도 비슷하게(147표본) 나타나므로 근거로 쓰지 않는다.
- 9의 처리 건수 10 · 11 · 12는 교육용 가상 예시이다.
- 락 획득 순서 통일은 제공 앱에서 시험하지 않은 제안이다.

## 11페이지 v0.3에서 새로 확인한 것

- Worker의 CPU는 로그가 남던 처음 9초에도 0%였다. 그래서 CPU 0%를 "멈춘 뒤 달라진 값"으로 쓰지 않고, 2단계 판단에 그대로 밝힌다.
- 스레드 표본은 대기 지점별 개수만 있고 순서는 화면 데이터에 없다. 3단계의 칸은 시간 순서가 아니라고 표시한다.
- false 실행(12:11)은 true 실행(12:16)보다 먼저 기록했다. "설정을 바꾼 뒤"가 아니라 "두 실행을 비교"로 적고, 순서는 상세 증적에 둔다.
- Wrapper는 직접 만든 실행 도구(`run-agent.sh` · `supervise.py`)이다. 메모리 · CPU 실험은 `wrapper_sent=none`으로 앱이 스스로 종료했다.

## v0.4에서 새로 확인한 것

| 화면의 말 | 근거 |
| --- | --- |
| 미션은 환경변수를 바꿔 재현과 회피를 비교하도록 요구한다 | `docs/mission/evidence.md` 필수 요구사항 7번 |
| 앱은 교육기관이 제공했다 | 같은 문서 1번 "제공 `agent-leak-app`" |
| 90초 제한은 필수 요구사항이 아니라 추가한 기능 | 필수 요구사항 목록에 없음. README "실험 실행과 종료 관리를 자동화했다": 스스로 끝나지 않는 장애가 있어 `--max-runtime`으로 끝나게 함. 충분한 증거를 모은 뒤라는 설명은 Owner 작업지시서 |
| 두 실행의 작업 스레드 2개, 동기화 대기 81/83 · 81/83 대 0/147 · 0/146 | `evidenceData`의 `threads`(주 스레드 제외) |

- "이름만 보면 ... 예상할 수 있다"는 읽는 사람이 할 수 있는 예상이다. 우리가 처음에 그렇게 예상했다는 기록은 없으므로 경험으로 쓰지 않았다.
- 작업 로그의 이름은 true가 `Worker-Thread-1 · 2`, false가 `MemoryWorker · CpuWorker`이다. 두 실행의 스레드가 같은 작업을 했다고 볼 근거가 없어 상세 증적에 밝혔다.
- "관측 없음"은 약 1초마다 본 표본에서 `futex_wait`가 없었다는 뜻이다. 표본 사이의 짧은 대기까지 없었다는 뜻은 아니다.
- "자원을 얻고 기다리는 방식이 중요하다"는 true 실행의 락 로그와 일반 개념을 합친 해석이다. 그래서 표식을 "실측과 해석"으로 했다.

## 메모리 파일럿 (5 · 6페이지, `design-memory.md`)

근거 `Codyssey_B4-2@6659f45`의 `docs/evidence/m1.2-m1.4/`. 화면 데이터는 `evidenceData.ts`의 `sim1` · `heap256` · `oomEnd256`을 그대로 넣었고 `check-replay.mjs memory`가 대조한다.

| 화면의 값 | 원본 | 확인 |
| --- | --- | --- |
| Heap 25 → 275 MB, 약 3초마다 | `oom-memoryguard.txt` 238~248행 | 일치 |
| RSS 약 18 → 268 MiB, 약 1초마다 | 같은 파일 256 실행 worker `proc.csv` 18,424 → 274,464 KiB | 일치(1024로 나눔) |
| 275MB >= 256MB, Self-terminating | 249 · 250행 | 일치 |
| oom_kill 0 → 0, 커널 로그 OOM 없음 | `wrapper-and-kernel-checks.txt` 12~18행 | 일치 |
| wrapper_sent=none, 부모 signal=KILL | 214 · 216행 | 일치 |
| 생존 시간 17.467 · 23.480 · 32.709초 | 30 · 118 · 213행 `duration_ms` | 일치. 부모 프로세스 기준 |
| 비슷한 속도로 증가 | 세 실행 모두 Heap이 약 3.05초마다 25 MB 증가 | 일치 |
| MEMORY_LIMIT 변경은 미션 요구 | `docs/mission/evidence.md` 필수 요구사항 2 · 3번 | 일치 |

화면에서 단정하지 않는 것:
- MemoryGuard가 재는 값과 Heap의 계산 방식. 그래서 한도선은 앱 로그가 직접 비교한 Heap 그래프에만 긋고 RSS 그래프에는 긋지 않았다.
- Worker가 직접 받은 종료 신호. KILL은 부모의 종료 상태로만 적었다.
- 증가 기록만으로 누수의 원인을 확정하지 않는다. "누수의 특징이 나타났다"로 적었다.
- 256과 300 MB 사이에서 상황이 바뀌는 기준.
- 200 MB 실행은 `200MB >= 200MB`에서 끝났으므로 "한도를 넘을 때"가 아니라 "한도에 이를 때"로 적었다.

## CPU 파일럿 (7 · 8페이지, `design-cpu.md`)

근거 `Codyssey_B4-2@6659f45`. 화면 데이터는 `evidenceData.ts`의 `cpu`와 `healthy30`이며 `check-replay.mjs cpu`가 대조한다. 행 번호는 `docs/evidence/m1.2-m1.4/cpu-threshold.txt` 기준이다.

| 화면의 값 | 원본 | 확인 |
| --- | --- | --- |
| Current Load 5 → 50.61%, 약 3초마다 | 168~175행 | 일치 |
| 24.043초 CPU Threshold Violated! | 176행, 시작 시각 129행 | 일치 |
| Worker CPU 사용률 최대 4.01%, 표본 23개 | 같은 실행의 worker `proc.csv` | 일치. 첫 표본은 계산값 없음 |
| 시스템 전체 최대 1.17%, CPU 시간 0.32초 | 같은 실행의 `proc.csv`, `ru_utime_s` 0.31 + `ru_stime_s` 0.01 | 일치 |
| 24.046초 종료, TERM, wrapper_sent=none | 142~145행 | 일치 |
| 30% 실행 150.023초, 감소 반복 5번 | 235~239행, `Cooldown complete` 5건 | 일치 |
| 10% 실행 150.112초, 감소 반복 14번 | 588~592행, `Cooldown complete` 14건 | 일치 |
| Worker CPU 사용률 최대 10.02%(30%), 6.00%(10%) | 각 실행의 `proc.csv` | 일치 |
| 80% 실행 5회 50.62~54.52%, 위반 6회의 Worker 최대 4~5% | `docs/reports/issue-2-cpu-threshold.md`의 표 | 일치 |
| 계산식과 100%의 기준 | `docs/monitoring.md` 119~132행 | 일치 |

화면에서 단정하지 않는 것:
- Current Load의 계산 방식. 가상의 값이라고도, 실제 CPU 사용률이라고도 적지 않았다.
- 실제 CPU 급상승. 관측하지 못했으므로 MC4는 PARTIAL이다.
- 종료 주체와 Watchdog이라는 이름. TERM은 부모의 종료 상태로만 적었다.
- 약 50%의 내부 기준. 추론으로 표시했다.
- 한도를 낮춰 실제 CPU 사용률이 나아졌다는 주장. 30% · 10% 실행의 최대값이 오히려 높다. 두 실행에서는 메모리 작업도 함께 진행되어 원인을 비교할 수 없다.

### v0.3에서 더한 근거

| 화면의 값 | 원본 | 확인 |
| --- | --- | --- |
| 반복 6회의 CPU 사용 시간 0.32~0.49초, 실행 시간 24~37초 | `ru_utime_s` + `ru_stime_s`, `duration_ms`. `cpu-threshold.txt`(m12-oom-limit512, m13-cpu-occ100), `oom-memoryguard.txt`(m12-oom-limit300), `other-runs.txt`(limit512-r2 · r3 · r4) | 일치 |
| 6회 모두 SIGTERM, wrapper_sent=none | 같은 기록의 `signal`, `wrapper_sent` | 일치 |

"모의 재현"은 원본 리포트의 추론("앱 내부에서 만든 값으로 보인다")과 같은 수준으로만 적었다.

---

# 본편 통합(원고 r3)에서 더한 근거

숫자와 그래프 데이터는 시안과 같다. 새로 쓴 문장만 적는다.

| 화면의 문장 | 원본 | 확인 |
| --- | --- | --- |
| 7-2 핵심 문장(모의 재현으로 추정) | `docs/reports/issue-2-cpu-threshold.md` 65행 "앱 내부에서 만든 값으로 보인다", `README.md` 451행 | 같은 수준의 추론. Owner가 핵심 문장으로 정함(2026-12-28 통합 작업지시서) |
| 8-1 상세 증적의 `WARNING: Recommend Under 50%`(100%에서 나옴, 30% · 10%에서는 없음) | `issue-2-cpu-threshold.md` 40행 | 일치. 원본 `app.stdout.log`는 증적 파일에 없어 리포트로만 확인 |
| 2 · 3의 "교육기관이 제공한 실습용 프로그램", "내부 구현은 공개되지 않았다" | Owner 지시문. 디컴파일 금지는 미션 조건 | 내부 구조를 확인했다는 표현 없음 |
| 11 핵심 문장(미션이 요구한 증명) | `docs/mission/evidence.md`의 공식 요구 6 | 일치 |

시안 때 "Current Load를 가상의 값이라고 적지 않았다"는 기준은 "모의 재현으로 보인다(추론)"로 바뀌었다. 내부 구현 미확인과 PARTIAL은 같은 칸에 함께 적었다. Agent 전체가 모의 재현이라고는 적지 않았다. 메모리는 실제 RSS 증가, 교착상태는 스레드의 자원 대기로 구별한다.

## 최종 콘텐츠 정비에서 더한 근거

| 화면의 문장 | 근거 | 확인 |
| --- | --- | --- |
| 5 · RSS 274,464 KiB는 약 268 MiB, 약 281 MB | 274,464 × 1,024 = 281,051,136 Byte | 계산. 268.03 MiB · 281.05 MB |
| 5 · 먼저 알기(Heap, RSS, 단위) | 일반 개념. Agent의 MB 계산 방식은 미확인 | Heap 275 MB와 RSS의 크기를 직접 비교해 단정하지 않음 |
| 6-2 · "앱의 보호 종료" | 세 실행 모두 MemoryGuard 로그 뒤 종료, `wrapper_sent=none`, `oom_kill` 0 → 0 | 이전 라벨 "한도 도달"은 RSS가 한도에 닿아 끝난 것처럼 보였다. MemoryGuard가 재는 값은 미확인 |
| 7-2 · "측정 시차만으로는 차이를 설명하기 어렵다" | 누적 CPU 사용 시간 0.32~0.49초, 반복 6회 | "측정 순간을 놓친 것이 아니다"라는 단정을 고침 |
| 11-5 · false의 "futex_wait 관측 없음" | 작업 스레드 0/147 · 0/146 | 일치. 약 1초마다 본 표본 기준이라고 상세 증적에 밝힘 |
| 2 · 로그와 관제 데이터 분석은 공식 요구, Wrapper는 추가 도구 | `docs/mission/evidence.md` 공식 요구 2 · 4 · 6 · 9, 요구 목록에 실행 래퍼 없음 | 일치 |
| 12 표 · 프로그램의 로그 / Linux의 기록 | 5~11 화면의 값(50.61%, 최대 4.01%, CPU 0%, oom_kill 0 → 0) | 새 숫자 없음 |
