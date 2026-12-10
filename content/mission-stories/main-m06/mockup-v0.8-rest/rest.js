/* B3-2 v0.8 Side Quest B r1 대표 시안 — 공통 틀(검토용). 외부 요청 없음. */
(function () {
  const SCENES = [
    { f: 'r1-client-server.html', t: '메모 서비스로 보는 클라이언트와 서버' },
    { f: 'r2-resource-address.html', t: '기능 이름 주소와 자원 주소, 그리고 REST' },
    { f: 'r3-crud-map.html', t: 'CRUD · HTTP 메서드 · 자원 주소는 서로 다른 층이다' },
    { f: 'r4-rest-sim.html', t: '가상 메모 서버에 REST 요청 보내기' },
    { f: 'r5-post-compare.html', t: '같은 POST, 다른 일 — 메모 만들기와 B3-2의 AI 요청' },
  ];
  window.sideFrame = function (n, nextWhy) {
    const prev = SCENES[n - 2], next = SCENES[n];
    const nav = (cls) => `<nav class="${cls}" aria-label="장면 이동">` +
      (prev ? `<a class="navbtn" href="${prev.f}">◀ 이전</a>` : '<a class="navbtn" href="../mockup-v0.8-s1/index.html" title="웹: Side Quest를 연 Main Quest 장면(직접 열었으면 api-request)으로 복귀">◀ Main Quest로</a>') +
      (next ? `<a class="navbtn" href="${next.f}">다음 ▶</a>` : '<a class="navbtn" href="../mockup-v0.8-s1/index.html" title="웹: Side Quest를 연 Main Quest 장면(직접 열었으면 api-request)으로 복귀">Main Quest로 ▶</a>') + '</nav>';
    const dots = SCENES.map((_, i) => `<i class="${i + 1 < n ? 'done' : i + 1 === n ? 'now' : ''}"></i>`).join('');
    document.getElementById('top').innerHTML =
      `<header class="topbar"><span class="navbtn">≡ 학습 인덱스</span><span class="hide-sm">B3-2 · 본과정 M06</span><span class="grow"></span>` +
      `<span class="mock-flag hide-sm">Side Quest B r1 시안 · 검토용</span><span class="navbtn hide-sm">학습 허브</span>` +
      `<button class="navbtn" id="theme" type="button">Light</button></header>` +
      `<div class="qline"><span class="qname">Side Quest B — REST API와 CRUD</span><span class="dots" aria-hidden="true">${dots}</span>` +
      `<span>장면 ${n} / 5</span><span class="grow"></span>${nav('topnav')}</div>`;
    document.getElementById('bottom').innerHTML =
      `<div class="next"><p class="why">${nextWhy}</p>${nav('botnav')}</div>`;
  };
})();
