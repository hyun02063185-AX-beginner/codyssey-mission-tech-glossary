# B6-1 v0.3 시안 (r2)

> 구현 코드가 아니다. 방향을 검토하기 위한 시안이며 웹 사이트에서 읽지 않는다. 설계 이유와 점검 결과는 [시각 설계서](../../visual-design-v0.3.md)에 있다.

**보는 법:** HTML 파일을 브라우저로 연다. 주소 뒤에 `?theme=light`를 붙이면 밝은 테마, `?more=1`을 붙이면 "설명 더 보기"가 열린다. 이동 버튼은 모양만 있고 동작하지 않는다.

| 화면 | 시안 | 1280×720 · Dark | 1920×1080 · Light |
| --- | --- | --- | --- |
| 참조 무결성 | [s02-4](s02-4.html) | [캡처](preview/s02-4-1280-dark.png) | [캡처](preview/s02-4-1920-light.png) |
| GROUP BY | [s03-4](s03-4.html) | [캡처](preview/s03-4-1280-dark.png) | [캡처](preview/s03-4-1920-light.png) |
| 서브쿼리 | [s03-5](s03-5.html) | [캡처](preview/s03-5-1280-dark.png) | [캡처](preview/s03-5-1920-light.png) |
| 기본키와 인덱스 | [s03-6](s03-6.html) | [캡처](preview/s03-6-1280-dark.png) | [캡처](preview/s03-6-1920-light.png) |
| Q15 전후 | [s03-7](s03-7.html) | [캡처](preview/s03-7-1280-dark.png) | [캡처](preview/s03-7-1920-light.png) |
| 읽는 요청과 바꾸는 요청 | [s04-1](s04-1.html) | [캡처](preview/s04-1-1280-dark.png) | [캡처](preview/s04-1-1920-light.png) |
| 사이드 A-1 네 가지 모양 | [a-1](a-1.html) | [캡처](preview/a-1-1280-dark.png) | [캡처](preview/a-1-1920-light.png) |
| 사이드 D-3 B-tree | [d-3](d-3.html) | [캡처](preview/d-3-1280-dark.png) | [캡처](preview/d-3-1920-light.png) |
| 사이드 D-4 복합 인덱스 | [d-4](d-4.html) | [캡처](preview/d-4-1280-dark.png) | [캡처](preview/d-4-1920-light.png) |

캡처는 위에서 아래까지 전체 화면이다. r1은 커밋 `1d57e6d`에 있으며, r1과 r2의 차이는 [시각 설계서 §4-1](../../visual-design-v0.3.md)과 [화면 원고 4부](../../screen-copy-v0.3-r2.md)에 있다.

**다시 만들기**

1. 문장은 [화면 원고](../../screen-copy-v0.3-r2.md)에서만 고친다. `build.py`가 원고를 읽어 HTML을 다시 쓴다.
2. 그림은 `build.py`의 화면별 함수, 색과 글자는 `mock.css`에서 고친다. HTML을 직접 고치지 않는다.
3. 저장소 루트에서 `python3 content/mission-stories/main-m11/visual-design/v0.3/build.py`, 이어서 `node content/mission-stories/main-m11/visual-design/v0.3/capture.mjs . <출력 폴더>`를 실행한다. 캡처에는 `npm ci`와 Google Chrome이 필요하다.
4. `capture.mjs`는 가로 넘침, 역할별 최소 글자, 글자 겹침, 상자 넘침, 첫 화면 안에 그림이 들어오는지를 재고 `metrics.tsv`에 적는다.
