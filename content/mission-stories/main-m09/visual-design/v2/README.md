# B5-1 학습용 시안 v2

> **상태:** 학습용 시안이며 구현 코드가 아니다. Owner가 학습 설명과 시각화 방향을 승인했다(2026-12-29). 정식 게이트 판정은 별도이다. `STORY_GATE = PARTIAL`, `VISUAL_DESIGN_GATE` 미판정.
> **원고:** [전체 이야기](../../story-refine-s0-v0.1.md) · [사이드 퀘스트](../../side-quests-s0-v0.1.md) · **판단·목표 대응:** [판단·대응표](../../story-refine-design-v0.1.md#3-1-장면별-학습-목표) · **이전 시안:** [v1](../v1/README.md)

| 시안 | 장면 | 학습 목표 | 대표 이미지 | 다른 단계 | 조작 |
| --- | --- | --- | --- | --- | --- |
| V1 캐시 어사이드 | 본편 I1 | Miss에서 원본을 조회하고 저장하는 주체가 애플리케이션임을 설명한다 | [Dark](images/i1-step4-1920-dark.png) · [Light](images/i1-step4-1920-light.png) · [1280](images/i1-step4-1280-dark.png) | [0](images/i1-step0-1920-dark.png) [1](images/i1-step1-1920-dark.png) [2](images/i1-step2-1920-dark.png) [3](images/i1-step3-1920-dark.png) | [i1.html](i1.html) |
| V2 데이터 증가와 시간 복잡도 | SQ1 1-2 | 최대 횟수, 이상적인 예시, 실측 평균을 구분한다 | [Dark](images/sq1-step3-1920-dark.png) · [Light](images/sq1-step3-1920-light.png) · [1280](images/sq1-step3-1280-dark.png) | [0](images/sq1-step0-1920-dark.png) [1](images/sq1-step1-1920-dark.png) [2](images/sq1-step2-1920-dark.png) | [sq1.html](sq1.html) |
| V3-1 키 → 해시값 → 인덱스 | 본편 S03 | 19를 8로 나눈 나머지로 칸을 정한다 | [Dark](images/s03-step3-1920-dark.png) · [Light](images/s03-step3-1920-light.png) · [1280](images/s03-step3-1280-dark.png) | [0](images/s03-step0-1920-dark.png) [1](images/s03-step1-1920-dark.png) [2](images/s03-step2-1920-dark.png) | [s03.html](s03.html) |
| V3-2 두 충돌과 체이닝 | 본편 S04 | 어디까지 같은지로 두 충돌을 구분한다 | [Dark](images/s04-step3-1920-dark.png) · [Light](images/s04-step3-1920-light.png) · [1280](images/s04-step3-1280-dark.png) | [0](images/s04-step0-1920-dark.png) [1](images/s04-step1-1920-dark.png) [2](images/s04-step2-1920-dark.png) | [s04.html](s04.html) |
| V3-3 로드 팩터와 재해싱 | 본편 S05 | 6/8, 7/8, 7/16의 판정과 새 위치를 계산한다 | [Dark](images/s05-step3-1920-dark.png) · [Light](images/s05-step3-1920-light.png) · [1280](images/s05-step3-1280-dark.png) | [0](images/s05-step0-1920-dark.png) [1](images/s05-step1-1920-dark.png) [2](images/s05-step2-1920-dark.png) | [s05.html](s05.html) |
| V3-4 버킷 배열의 유지 | 본편 N1 | 키 수가 줄어도 버킷 수가 그대로임을 설명한다 | [Dark](images/n1-step2-1920-dark.png) · [Light](images/n1-step2-1920-light.png) · [1280](images/n1-step2-1280-dark.png) | [0](images/n1-step0-1920-dark.png) [1](images/n1-step1-1920-dark.png) [3](images/n1-step3-1920-dark.png) | [n1.html](n1.html) |
| 실제 해시값과 이진수 | SQ2 2-2 | 실제 FNV-1a 값의 끝자리로 인덱스를 구한다 | [Dark](images/sq2-fnv-step2-1920-dark.png) · [Light](images/sq2-fnv-step2-1920-light.png) · [1280](images/sq2-fnv-step2-1280-dark.png) | [0](images/sq2-fnv-step0-1920-dark.png) [1](images/sq2-fnv-step1-1920-dark.png) | [sq2-fnv.html](sq2-fnv.html) |
| 버킷 축소 정책 | SQ2 2-5 | 두 기준 사이에 여유가 필요한 이유를 설명한다 | [Dark](images/sq2-shrink-step3-1920-dark.png) · [Light](images/sq2-shrink-step3-1920-light.png) · [1280](images/sq2-shrink-step3-1280-dark.png) | [0](images/sq2-shrink-step0-1920-dark.png) [1](images/sq2-shrink-step1-1920-dark.png) [2](images/sq2-shrink-step2-1920-dark.png) | [sq2-shrink.html](sq2-shrink.html) |
| V4-1 배열의 칸과 노드 | 본편 N2 | 위치의 순서와 참조의 순서를 구분한다 | [Dark](images/n2-step3-1920-dark.png) · [Light](images/n2-step3-1920-light.png) · [1280](images/n2-step3-1280-dark.png) | [0](images/n2-step0-1920-dark.png) [1](images/n2-step1-1920-dark.png) [2](images/n2-step2-1920-dark.png) | [n2.html](n2.html) |
| V4-2 칸 이동과 참조 수정 | 본편 N3 | 이동할 때 바뀌는 것을 두 구조에서 비교한다 | [Dark](images/n3-step2-1920-dark.png) · [Light](images/n3-step2-1920-light.png) · [1280](images/n3-step2-1280-dark.png) | [0](images/n3-step0-1920-dark.png) [1](images/n3-step1-1920-dark.png) | [n3.html](n3.html) |
| V4-3 해시맵과 LRU | 본편 S06 | GET한 노드가 MRU가 되는 과정과 O(1)의 조건을 설명한다 | [Dark](images/s06-step4-1920-dark.png) · [Light](images/s06-step4-1920-light.png) · [1280](images/s06-step4-1280-dark.png) | [0](images/s06-step0-1920-dark.png) [1](images/s06-step1-1920-dark.png) [2](images/s06-step2-1920-dark.png) [3](images/s06-step3-1920-dark.png) | [s06.html](s06.html) |
| V5 최소 힙의 두 가지 표현 | SQ4 4-2~4-5 | 트리와 배열이 함께 바뀌는 과정을 따라간다 | [v1의 V5 그대로](../v1/images/v5-step2-1920-dark.png) | [v1 표](../v1/README.md) | [v5.html](../v1/v5.html) |

설명 패널(P): [S05](images/s05-step3-1920-dark-p.png) · [S06](images/s06-step4-1920-dark-p.png). 이미 맨 앞인 키를 GET한 상태: [GET A](images/s06-getA-step4-1920-dark.png)

## v1에서 바뀐 것

| v1 | v2 | 이유 |
| --- | --- | --- |
| V1: 요청이 캐시를 지나 DB로 이어지는 한 줄 | 애플리케이션을 가운데 두고 ① 확인 ② 조회 ③ 저장을 나눔 | Redis가 DB를 대신 조회하는 것처럼 읽혔다 |
| V2: 세 방법의 횟수를 같은 자격으로 나열 | 최대 비교 횟수 / 이상적인 예시 / 실측 평균으로 나누고, 키마다 비교 횟수를 막대로 표시 | 평균 O(1)이 항상 한 번 비교한다는 뜻으로 읽힐 수 있었다. n = 64의 평균 1.125는 v1에서 1.12, v2에서 1.13으로 적었다(반올림 방식의 차이) |
| V3: 사이드 퀘스트 한 화면에서 실제 해시값으로 설명 | 본편 네 화면(S03, S04, S05, N1)에서 19와 27로 계산. 실제 값의 이진수 설명은 SQ2에 남김 | 한 화면에 개념이 많았고, 핵심 조건이 본편에 없었다 |
| — | 버킷 축소 정책(SQ2) | 일반적인 정책과 미션의 선택을 구분한다 |
| V4: 배열과 가지런한 리스트를 한 화면에서 비교 | 세 화면(N2, N3, S06). 노드를 떨어진 자리에 고정하고 prev·data·next를 표시. GET할 키를 고를 수 있음 | 리스트가 나란히 저장된 것처럼 보였고, 참조가 실제로 무엇인지 드러나지 않았다 |
| V5 | 그대로 | 트리와 배열의 동시 표현을 유지하기로 했다 |

## 장면 간 연결 검토

작성자의 점검이다. GPT 독립 검토에서 이야기의 연속성과 학습목표 대응이 적합하다는 판정을 받았고, 기술적 표현의 지적은 [반영표](../../story-refine-design-v0.1.md#1-2-독립-검토-반영)에 적었다.

| 장면 | 이어받는 것 | 남기는 것 | 다음 질문 |
| --- | --- | --- | --- |
| S03 | 빠른 조회가 필요하다 | 나머지로 칸을 정한다 | 같은 칸을 얻으면? |
| S04 | 19와 27의 나머지가 같다 | 체인에서 실제 키로 구분한다 | 언제 칸을 늘릴까? |
| S05 | S04의 `cat`, `dog` | 7개일 때 늘리고 다시 배치한다 | 지우면 줄어들까? |
| N1 | S05의 키 7개와 16칸 | 배열은 유지된다 | 사용 순서는 어떻게 저장할까? |
| N2 | 용량 관리에 순서가 필요하다 | 위치의 순서와 참조의 순서 | 순서를 바꾸면? |
| N3 | N2의 A~D와 노드 | 참조 6개만 바꾼다. 단, 노드를 알아야 한다 | 누가 노드를 알려 줄까? |
| S06 | S03의 해시맵과 N3의 이동 | 해시맵이 찾고 리스트가 순서를 바꾼다 | 언제 지울까? |

S04의 `fox`는 두 충돌을 비교할 때만 쓰고 S05에서 뺀다. S06은 A~D로 과정을 본 뒤 본 저장소의 `user:1`, `user:2`로 돌아와 S07로 이어진다.

## 기술적 정확성 검토

| 화면의 주장 | 확인 방법 |
| --- | --- |
| 19와 27은 8칸에서 모두 3번, 16칸에서 3번과 11번 | 미션 `HashMap`에 이 해시값을 넣어 실행 |
| 6/8은 유지, 7번째 키에서 16칸, 확장 뒤 7/16 | 같은 실행의 `capacity`, `load_factor` |
| 한 칸에 6개가 모여도 8칸 유지 | 모든 키의 해시값을 3으로 두고 실행 |
| 해시값이 같은 두 키도 각자의 값을 돌려줌 | `cat`, `fox`에 19를 넣어 실행 |
| 버킷을 줄이는 코드가 없음 | `_resize` 호출은 `put`의 두 배 확장 하나. 1,000개 저장 후 전부 삭제해도 2,048칸 |
| 버킷 수의 상한이 없음 | `hashmap.py`를 읽어 상한을 검사하는 코드가 없음을 확인 |
| D를 옮길 때 해제 뒤 4개, 재연결 뒤 6개의 참조가 처음과 다름 | `DoublyLinkedList`를 단계별로 실행 |
| 이동할 때 대입은 8번 | 노드의 `prev`, `next` 대입을 셈 |
| 기존 키의 값 변경은 확장을 일으키지 않음 | 키 6개에서 `cat`의 값을 5번 바꾸어 실행 |
| 확장 뒤에도 남는 충돌이 있음 | 해시값 3과 19를 16칸에서 확인 |
| 키를 모두 지우면 사용량은 0, 버킷은 2,048칸 | 미션 `Store`로 1,000개 저장 후 삭제 |
| 사용 순서는 성공한 SET·GET에서만 갱신 | 조회·확인 명령 뒤 순서가 그대로임을 확인 |
| GET A, B, C, D 뒤의 순서와 없는 키의 GET | 미션 `Store` 실행. 노드가 같은 객체인지도 확인 |
| 해시맵의 비교 횟수와 평균 | 미션 `HashMap`의 체인에서 키마다 셈 |

축소 정책 그림의 39번과 0번은 미션 코드가 아니라 화면에 적은 규칙으로 센 **개념 모형**이다. 노드의 자리는 가상의 위치이며, 배열 그림은 파이썬 `list`의 칸이 참조를 담는다는 점을 생략하고 P에서 밝혔다.

## 다시 보기와 검사

```sh
# 저장소 루트에서
python3 -m http.server 4176 --bind 127.0.0.1
# http://127.0.0.1:4176/content/mission-stories/main-m09/visual-design/v2/s06.html  (?step=0 &theme=light &p=1 &key=D)
python3 -B content/mission-stories/main-m09/visual-design/v2/check_values.py <Codyssey_B5-1 경로>
node content/mission-stories/main-m09/visual-design/v2/capture.mjs <node_modules가 있는 저장소>
```

화면은 v1의 `mock.css`, `mock.js`, `data.js`를 함께 쓴다. `capture.mjs`는 1920×1080, 1440×900, 1280×720 × Dark, Light에서 모든 단계와 P, S06의 네 키를 버튼으로 열어 글자 크기, 폭, 넘침, 글자 겹침, 선과 글자의 겹침을 검사한다. 학습 인덱스와 이전·다음 버튼은 자리만 있다.
