# B5-1 학습 검토용 웹 초안

Owner가 직접 배우고 시연하며 고치기 위해 만든 **로컬 전용** 화면이다. 공개 사이트의 빌드에 포함되지 않는다. 2026-12-31에 `src/b51Story/`로 정식 통합했다. 원고 3종은 두 화면이 같은 파일을 읽지만, **그림은 `src/b51Story/figures/`로 옮긴 사본**이므로 이제 그쪽을 고친다.

> **2027-01-02부터 이 초안은 R4까지의 기록이다.** 함께 읽는 원고 3종이 본편 18장면으로 바뀌어 `I3`와 `N2`가 열리지 않고, 사이드 퀘스트의 이론과 그림이 맞지 않는다. 당시 화면을 보려면 `942bd0b`를 별도 작업 폴더에 꺼내어 연다. 지금 화면은 `npm run dev`로 확인한다.

```sh
# 저장소 루트에서 (Windows에서 python3가 없으면 python)
python3 -m http.server 8511 --bind 127.0.0.1
```

브라우저에서 <http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/> 를 연다. 끝낼 때는 터미널에서 Ctrl-C를 누른다. 장면을 바로 열려면 주소 끝에 `#S05`, 단계까지는 `#S05/2`를 붙인다(단계는 0부터). ←/→는 장면 이동, P는 설명이다. 옛 주소 `#I2`는 I1의 설명을 연다. S14는 재생과 일시정지가 있으며 저절로 시작하지 않는다.

현재 초안은 R4(2026-12-31)이다. I1, S01, S02, S11은 단계 없이 한 장으로 본다. S06은 GET할 키를 고르고 N3과 같은 세 단계로 본다. 단계가 없어진 장면의 예전 주소(`#S11/3`)는 그 장면의 처음을 연다. 본편 19장면과 사이드 퀘스트 4종은 Owner가 R4(`b5eb00a`)로 승인했고, 지금 원고는 편집 표시를 지운 게시 원고이다([바꾼 것](../story-refine-design-v0.1.md#1-6-게시-원고-정비)).

| 고칠 것 | 파일 |
| --- | --- |
| 제목, 본문, 주의, 다음 질문, P | `../screen-s1.md` — 저장하고 새로고침하면 반영된다 |
| P의 자세한 설명, 이해 확인 | `../story-refine-s0-v0.1.md`, `../side-quests-s0-v0.1.md` |
| I1, I3, S01, S02, S06~S13, SQ3의 그림, N2와 N3에 덧붙인 부분 | `scenes.js` |
| S14의 통합 애니메이션 | `s14.js` |
| 장면에서 여는 사이드 퀘스트의 절 | `app.js`의 `sideLinks` |
| S03~S05, N1~N3, SQ1, SQ2, SQ4의 그림 | 승인된 시안을 그대로 불러온다. 바꾸려면 시안을 고치지 말고 `scenes.js`에 새로 등록한다 |
| 명령의 응답과 상태 값 | 손으로 고치지 않는다. `build_states.py <Codyssey_B5-1>`로 다시 만든다 |

고친 뒤에는 저장소 루트에서 확인한다. 브라우저 검사에는 시스템 Chrome과 `@playwright/test`가 설치된 저장소가 필요하다.

```sh
python3 -B content/mission-stories/main-m09/learning-draft/build_states.py ../Codyssey_B5-1 --check
node content/mission-stories/main-m09/learning-draft/qa/screens.mjs . <node_modules가 있는 저장소> <캡처 폴더>   # 끝에 S06,S10을 붙이면 그 장면만
node content/mission-stories/main-m09/learning-draft/qa/flow.mjs . <node_modules가 있는 저장소>
```

의견은 [학습·시연 반복 기록](../../../../reports/b51-story-learning-refine/learning-log.md)에 적는다.
