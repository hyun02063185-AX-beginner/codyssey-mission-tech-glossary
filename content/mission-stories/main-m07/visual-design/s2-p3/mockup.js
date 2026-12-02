// S2-P3 시안 공통: ?theme=light → Light, ?state=… → 장면 상태 (정적 캡처용, 시뮬레이션 구현 아님)
const mockQuery = new URLSearchParams(location.search);
if (mockQuery.get('theme') === 'light') document.documentElement.dataset.theme = 'light';
function mockState(fallback) { return mockQuery.get('state') || fallback; }
function mockPress(selector, attr, value) {
  document.querySelectorAll(selector).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === value)));
}
