# B4-2 최종 콘텐츠 정비 독립 검토 지시서 (Claude Opus, 읽기 전용)

구현 담당(Codex)과 원고 담당이 아닌 사람의 눈으로 검토한다. 파일을 고치지 않는다. 결과는 답변으로만 낸다. 코디세이 미션을 전혀 모르는 입문자가 화면만 순서대로 본다고 가정한다.

읽을 것
- 바뀐 범위: `git` 대신 원고 `content/mission-stories/main-m08/story-r3-content-v0.1.md`와 지시서 `reports/b42-interactive-story-pilot/brief-final.md`
- 구현: `src/b42Story/`(특히 `mainCopy.ts`, `stepCopy.ts`, `mainVisuals.tsx`, `steps/`, `screenCopy.tsx`, `schedulingVisuals.tsx`)와 검사 두 개
- 근거: `reports/b42-interactive-story-pilot/evidence-map.md`, `test-results/b42-ev/`
- 화면 캡처: `test-results/b42-integrated/`. 이름은 `화면-단계-너비-테마.png`. 1 · 2 · 3 · 4 · 5-1 · 5-2 · 5-prior · 6-2 · 7-2 · 8-1 · 9-1 · 10-1 · 11-1 · 11-5 · 12 · SQ-1을 1280과 1920, Dark와 Light를 섞어 본다.

검토 기준 (Owner 지시)
1. 미션을 모르는 입문자가 읽어도 이해되는가
2. 시작 · 진행 · 발견 · 결론의 완결성이 있고, 12가 1에서 낸 문제로 돌아가는가
3. 각 장면이 앞뒤와 인과관계로 연결되는가(화면에 보이는 문장 기준. 이어받기는 설명 창에만 있다)
4. 두 종류의 기록을 비교하는 이유가 명확한가. 공식 요구와 추가 구현(Wrapper)이 구분되는가. /proc의 정보를 Linux 커널이 제공한다는 점이 그림에서 읽히는가
5. Heap · RSS · 단위의 관계가 정확하고 이해되는가. 275 MB와 268 MiB의 크기 비교를 단정하지 않는가. MemoryGuard의 지표가 미확인으로 남아 있는가
6. CPU 모의 부하라는 핵심 발견이 쉽게 보이는가. 측정 순간을 놓치지 않았다고 단정하는 곳이 없는가. 급상승 미관측과 PARTIAL이 유지되는가
7. 핵심 내용이 설명 창이나 접힌 곳에만 있지 않은가
8. 승인된 디자인 · 실측 데이터 · 시연 링크가 유지되는가
9. 본편과 사이드 퀘스트의 문체가 일관적인가(평서체)

사실 오류, 앞뒤가 어긋나는 문장, 같은 설명의 불필요한 반복, 구현 버그를 찾는다. 취향에 따른 재설계나 새 기능, 분량을 늘리는 제안은 하지 않는다.

출력: RESULT_BEGIN ~ RESULT_END 사이에 기준 1~9의 PASS/FAIL과 한 줄 근거, 이어서 지적을 심각도(반드시 고침 / 권장)와 파일:행 또는 화면-단계, 고칠 문장까지 적는다. 없으면 없다고 쓴다.
