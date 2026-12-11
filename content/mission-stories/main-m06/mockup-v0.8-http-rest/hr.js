/* B3-2 v0.8 사전 필수 학습 「HTTP와 REST의 이해」 r2 대표 시안 — 공통 틀(검토용). 외부 요청 없음.
   공통 색 · 글꼴은 ../mockup-v0.8-s1/shared.css, 장면 부품은 ../mockup-v0.8-rest/rest.css(r1 승인 시안)를 그대로 쓴다. */
(function () {
  const STAGES = ['HTTP 기초', 'HTTP 메서드', 'REST', '동작 이해', '미션 연결'];
  const SCENES = [
    { f: 's1-http.html', t: 'HTTP란 무엇인가?', s: 0 },
    { f: 's2-message.html', t: 'HTTP 요청과 응답의 구조', s: 0 },
    { f: 's3-methods.html', t: '대표 메서드 9개의 본래 기능', s: 1 },
    { f: 's4-safe-idempotent.html', t: '안전성과 멱등성', s: 1 },
    { f: 's5-rest.html', t: 'REST — 자원 중심의 API 설계', s: 2 },
    { f: 's6-rest-crud.html', t: 'REST와 CRUD의 관계', s: 2 },
    { f: 's7-rest-sim.html', t: 'REST CRUD 시뮬레이션', s: 3 },
    { f: 's8-mission.html', t: 'B3-2의 AI API 요청', s: 4 },
  ];
  const HUB = 'hub.html';
  const MAIN = '../mockup-v0.8-s1/a-intro.html';
  window.hrFrame = function (n, nextWhy, retWhy) {
    const prev = SCENES[n - 2], next = SCENES[n], cur = SCENES[n - 1];
    /* 웹: Main Story 장면에서 열었으면 ret로 그 장면에 돌아간다. 시안: http-response는 S1 시안 B로, api-request는 시안이 없어 S1 목차로 */
    const from = MOCK.hash.get('from');
    /* [시안 목적지, 웹의 복귀 장면, 보이는 버튼 이름(조사 포함), 마지막 장면의 다음 문장] */
    const RET = {
      'api-request': ['../mockup-v0.8-s1/index.html', 'api-request', 'S1 시안 목차로', '이 시안에는 api-request 장면이 없어 S1 시안 목차로 간다. 웹에서는 Main Story의 api-request 장면으로 돌아가 B3-2의 실제 요청을 다시 읽는다.'],
      'http-response': ['../mockup-v0.8-s1/b-http-response.html', 'http-response', 'http-response 장면으로', '이제 Main Story의 http-response 장면으로 돌아가 B3-2가 받은 응답을 다시 읽는다.'] }[from];
    const back = RET
      ? `<a class="navbtn" href="${RET[0]}" title="웹: Main Story ${RET[1]} 장면으로 복귀">◀ ${RET[2]}</a>`
      : `<a class="navbtn" href="${HUB}">◀ 학습 허브</a>`;
    const fwd = RET
      ? `<a class="navbtn go" href="${RET[0]}" title="웹: Main Story ${RET[1]} 장면으로 복귀">${RET[2]} 돌아가기 ▶</a>`
      : `<a class="navbtn go" href="${MAIN}" title="웹: Main Story 장면 1(intro)">Main Story 시작 ▶</a>`;
    const nav = cls => `<nav class="${cls}" aria-label="장면 이동">` +
      (prev ? `<a class="navbtn" href="${prev.f}${location.hash}">◀ 이전</a>` : back) +
      (next ? `<a class="navbtn" href="${next.f}${location.hash}">다음 ▶</a>` : fwd) + '</nav>';
    const dots = SCENES.map((_, i) => `<i class="${i + 1 < n ? 'done' : i + 1 === n ? 'now' : ''}"></i>`).join('');
    const stages = STAGES.map((s, i) => `<span class="stg ${i < cur.s ? 'done' : i === cur.s ? 'now' : ''}"${i === cur.s ? ' aria-current="step"' : ''}>${s}</span>`).join('<span class="sep" aria-hidden="true">›</span>');
    document.getElementById('top').innerHTML =
      `<header class="topbar"><a class="navbtn" href="${HUB}">≡ 학습 허브</a><span class="hide-sm">B3-2 · 본과정 M06</span><span class="grow"></span>` +
      `<span class="mock-flag hide-sm">HTTP와 REST r2 시안 · 검토용</span>` +
      `<button class="navbtn" id="theme" type="button">Light</button></header>` +
      `<div class="qline"><span class="pre">사전 필수 학습</span><span class="qname">HTTP와 REST의 이해</span>` +
      `<span class="stages" aria-label="학습 단계">${stages}</span><span class="dots" aria-hidden="true">${dots}</span>` +
      `<span class="cnt">장면 ${n} / 8</span><span class="grow"></span>${nav('topnav')}</div>`;
    document.getElementById('bottom').innerHTML =
      `<div class="next"><p class="why">${RET && retWhy ? RET[3] : nextWhy}</p>${nav('botnav')}</div>`;
    document.title = `HTTP와 REST r2 · 장면 ${n} — ${cur.t}`;
  };
  window.HR_SCENES = SCENES;
})();
