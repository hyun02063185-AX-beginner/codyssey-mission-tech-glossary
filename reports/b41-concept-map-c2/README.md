# B4-1 개념지도 C2 — 검토용 시안

정식 서비스와 분리된 검토용 산출물이다. 사이트 빌드·라우트·공통 엔진에 들어가지 않는다.

| 파일 | 역할 |
| --- | --- |
| `preview/` | 독립 Vite 시안 앱(공통 엔진을 읽기 전용으로 import, `linux` 라벨만 런타임 shim) |
| `layout.mjs` | 고정 배치 생성 → `content/mission-stories/main-m07/concept-map-c2-draft.json`의 `layout` 갱신 + 교차·카드 관통 검사 |
| `render-copy.mjs` | 같은 JSON에서 화면 원고 Markdown 생성 + 용어 ID 실존·내부 ID 노출 검사 |
| `capture.mjs` | 시안 캡처(Playwright, Chrome 채널) → `captures/` |

```bash
npx vite --config reports/b41-concept-map-c2/preview/vite.config.mts   # http://localhost:5187/#/missions/main-M07/story/concepts
node reports/b41-concept-map-c2/layout.mjs
node reports/b41-concept-map-c2/render-copy.mjs
node reports/b41-concept-map-c2/capture.mjs .            # 시안 서버가 떠 있어야 함
```

설계·근거: `content/mission-stories/main-m07/concept-map-c2-visual-design-v0.1.md`
