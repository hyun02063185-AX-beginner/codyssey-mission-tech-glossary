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
