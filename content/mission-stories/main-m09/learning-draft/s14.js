// S14 snapshots include three observations made inside Store commands.
(() => {
  const frames = window.DRAFT_S14;
  const steps = ['새 저장소', 'user:1 저장', 'user:2 저장', '만료 3초', 'GET · 찾기', 'GET · 이동',
    'SET · 33B', 'SET · LRU 제거', '만료 8초', '2초', '3초', 'GET · 만료 확인', 'GET · 결과'];
  const status = [
    '빈 저장소의 한도를 30B로 정했다. 본편의 22B 저장소와는 별개이다.',
    'user:1의 노드가 맨 앞에 연결되고 Entry가 3번 칸에 저장되었다. 사용량은 11B이다.',
    'user:2가 맨 앞에 연결되어 사용 순서는 user:2, user:1이 되었다. 사용량은 20B이다.',
    '힙과 Entry에 같은 만료 시각 3을 기록했다. 순서와 사용량은 그대로이다.',
    '해시맵에서 Entry를 찾고, 그 참조로 노드에 도착했다. 아직 순서는 바뀌지 않았다.',
    'user:1이 맨 앞으로 옮겨졌다. 이제 가장 오래 쓰지 않은 키는 user:2이다.',
    '저장 중 합계가 33B가 되어 한도를 3B 넘었다. 맨 뒤의 user:2가 제거 대상이다.',
    'user:2를 세 곳에서 함께 뺐다. 사용량은 24B, evicted_keys는 1이다.',
    '만료 시각 8이 힙의 끝에 놓였다. 부모 3보다 크므로 자리를 바꾸지 않는다.',
    '시계만 2초로 움직였다. user:1의 남은 시간은 1초이고 구조는 그대로이다.',
    '만료 시각이 되었지만 명령이 없어 user:1은 아직 남아 있다.',
    '힙에서 꺼낸 만료 시각 3이 Entry의 만료 시각 3과 같다. 이제 user:1을 지운다.',
    'user:1을 세 곳에서 뺀 뒤 (nil)을 출력했다. 13B가 남고 evicted_keys는 그대로 1이다.',
  ];
  const p = (x, y, text, cls = 'sub') => T(x, y, escapeHtml(text), cls);
  const color = key => ({ 'user:1': 'warn', 'user:2': 'py', 'user:3': 'ok' })[key];
  const keyed = (key, svg, flash = false) => `<g data-k="${key}"${flash ? ' data-flash="true"' : ''}>${svg}</g>`;
  const target = (x, y, w, h) => R(x, y, w, h, 'highlight', 6);
  const indexOf = (frame, key) => frame.buckets.findIndex(bucket => bucket.includes(key));
  const keys = ['user:3', 'user:1', 'user:2'];
  const centers = Object.fromEntries(keys.map(key => [key, cx(frames.find(f => indexOf(f, key) >= 0).buckets.findIndex(b => b.includes(key)))]));
  const position = { head: [12, 90], tail: [1206, 64] };
  keys.forEach(key => { position[key] = [centers[key] - 105, 210]; });
  const nodeY = 292, nodeH = 74;
  const entryFor = (frame, key) => frame.entries.find(e => e.key === key);
  const orderNumber = (x, y, n) => p(x, y, n, 'key c-py');

  function nodeCard(key, refs, previous, hot, removed) {
    const [x, w] = position[key], mid = x + w / 2;
    if (removed) return keyed('removed-node-' + key, R(x, nodeY, w, nodeH, 'void') + p(mid, nodeY + 32, key, 'code m') + p(mid, nodeY + 59, '제거', 'key m c-warn'));
    if (!refs) return '';
    let s = R(x, nodeY, w, nodeH, color(key));
    const widths = [64, 82, 64];
    let col = x;
    ['prev', 'data', 'next'].forEach((field, i) => {
      const value = i === 1 ? key : refs[i === 0 ? 1 : 2];
      const changed = i !== 1 && previous && previous[i === 0 ? 1 : 2] !== value;
      const width = widths[i], center = col + width / 2;
      if (i) s += L(`M${col} ${nodeY}V${nodeY + nodeH}`, 'ink', '');
      if (changed) s += R(col + 3, nodeY + 31, width - 6, 39, 'ok', 5);
      s += p(center, nodeY + 23, field, 'ev m mut') + p(center, nodeY + 56, value, (i === 1 ? 'key m' : 'sub m b') + (changed ? ' c-ok' : ''));
      col += width;
    });
    if (hot) s += target(x - 4, nodeY - 4, w + 8, nodeH + 8);
    return keyed('node-' + key, s);
  }

  function render(step) {
    const f = frames[step], prev = frames[step - 1] || f;
    const removed = prev.entries.filter(e => !entryFor(f, e.key));
    const hotKey = [null, 'user:1', 'user:2', 'user:1', 'user:1', 'user:1', 'user:3', 'user:2', 'user:3', null, null, 'user:1', 'user:1'][step];
    const activeMap = [1, 2, 3, 4, 6, 7, 8, 11, 12].includes(step);
    const activeList = [1, 2, 4, 5, 6, 7, 12].includes(step);
    const activeMemory = [0, 1, 2, 6, 7, 12].includes(step);
    const activeHeap = [3, 8, 10, 11].includes(step);
    const inserting = [1, 2, 6].includes(step);
    const expiring = [3, 8].includes(step);
    const label = { command: '명령 완료', inside: '명령 처리 중 · 코드에서 관찰', clock: '시간만 경과' }[f.kind];
    const reply = f.kind === 'inside' ? '처리 중' : f.kind === 'clock' ? '명령 없음' : f.reply;
    let s = R(0, 0, 1280, 84, 'area') + p(20, 32, f.cmd ? 'mini-redis> ' + f.cmd : '가상 시계', f.cmd ? 'code' : 'key') +
      keyed('reply', p(20, 69, reply, 'result' + (step === 12 ? ' c-ok' : '')), step === 12) +
      keyed('clock', p(1250, 32, '가상 시각 ' + f.t + '초', 'result e' + (f.kind === 'clock' ? ' c-py' : ''))) +
      p(1250, 66, label, 'key e');
    if (!step) s += p(420, 68, '새 저장소에서 시작 · 본편의 22B와 별개', 'key');
    if (f.kind === 'clock') s += orderNumber(1016, 32, '①');

    // Buckets and their fixed node positions share the same horizontal centers.
    s += p(16, 109, '해시맵', 'key');
    if (activeMap) s += orderNumber(128, 109, inserting || expiring || step === 11 ? '②' : '①');
    s += slots(120, 108, 8, i => f.buckets[i].length ? color(f.buckets[i][0]) : 'void');
    f.buckets.forEach((bucket, i) => {
      const key = bucket[0], e = entryFor(f, key), ghost = removed.find(e => indexOf(prev, e.key) === i);
      const x = GX + i * GW, mid = cx(i);
      if (ghost) s += keyed('removed-entry-' + ghost.key, R(x + 2, 145, GW - 12, 80, 'void') + p(mid, 175, ghost.key, 'code m') + p(mid, 211, '제거', 'key m c-warn'));
      if (!e) return;
      const hot = activeMap && key === hotKey;
      s += keyed('entry-' + key, p(mid, 161, key, 'code m b') + p(mid, 190, e.value, 'key m') +
        p(mid, 217, e.expire_at === null ? '만료 없음' : '만료 ' + e.expire_at, 'sub m' + (hot && [3, 8, 11].includes(step) ? ' b c-ok' : '')) +
        (hot ? target(x - 3, 117, GW - 2, 114) : ''), hot);
      const refHot = activeList && key === hotKey;
      s += keyed('ref-' + key, L(`M${mid - 55} 231V${nodeY - 5}`, refHot ? 'py' : 'ink', 'end', 'dash') + p(mid - 45, 252, 'lru_node', 'ev'), refHot);
    });

    s += p(16, 269, '이중 연결 리스트', 'key');
    if (activeList) s += orderNumber(196, 269, inserting || step === 5 ? '①' : '②');
    const chain = ['head', ...f.lru, 'tail'];
    const previousChain = ['head', ...prev.lru, 'tail'];
    let lane = 0;
    chain.slice(1).forEach((key, i) => {
      const from = chain[i], [a, aw] = position[from], [b, bw] = position[key];
      const left = a < b ? a + aw + 4 : a - 4, right = a < b ? b - 4 : b + bw + 4;
      const intervening = keys.some(k => k !== from && k !== key && position[k][0] > Math.min(a, b) && position[k][0] < Math.max(a, b));
      const changed = previousChain[previousChain.indexOf(from) + 1] !== key;
      const kind = changed ? 'ok' : 'ink';
      let d = `M${left} ${nodeY + nodeH / 2}H${right}`;
      if (intervening) {
        const bottom = 390 + lane++ * 13;
        const ax = a + aw / 2, bx = b + bw / 2;
        d = `M${ax} ${nodeY + nodeH + 5}C${ax} ${bottom} ${bx} ${bottom} ${bx} ${nodeY + nodeH + 5}`;
      }
      s += keyed('link-' + from + '-' + key, L(d, kind, 'both'), changed);
    });
    for (const key of ['head', 'tail']) {
      const [x,w] = position[key];
      s += keyed('node-' + key, R(x, nodeY + 11, w, 52, 'quiet') + p(x+w/2, nodeY+44, key, 'code m'));
    }
    keys.forEach(key => {
      const refs = f.refs.find(r => r[0] === key), earlier = prev.refs.find(r => r[0] === key);
      s += nodeCard(key, refs, earlier, activeList && hotKey === key, removed.some(e => e.key === key));
      if (refs) {
        const mru = f.lru[0] === key, lru = f.lru.at(-1) === key;
        const [x,w] = position[key];
        if (mru || lru) s += keyed('order-'+key, p(x+w/2, 284, mru && lru ? 'MRU · LRU' : mru ? 'MRU' : 'LRU', 'sub m b'+(step===5 && mru?' c-ok':'')));
      }
    });

    // The tree and array show the same heap items. A popped item is outside both.
    s += R(0, 424, 680, 290, 'area') + p(16, 451, '최소 힙', 'key');
    if (activeHeap) s += orderNumber(110, 451, step === 10 ? '②' : '①');
    const tree = [[250, 460], [122, 532], [378, 532]];
    tree.slice(1).forEach(([x,y]) => { s += L(`M250 510L${x} ${y-4}`, 'ink', ''); });
    tree.forEach(([x,y], i) => {
      const item = f.heap[i];
      const hot = activeHeap && item && ((step === 8 && i === 1) || (step !== 8 && i === 0 && step !== 11));
      const card = item ? p(x,y+22,item[0]+'초 · '+item[1],'sub m b') + p(x,y+44,'남은 '+Math.max(0,item[0]-f.t)+'초','sub m') : p(x,y+34,'빈 칸','sub m mut');
      s += keyed(item ? 'tree-'+item.join('-') : 'tree-empty-'+i, R(x-86,y,172,54,item?color(item[1]):'void',5)+card+(hot?target(x-89,y-3,178,60):''),hot);
    });
    if (step === 11) {
      const popped = prev.heap.find(item => !f.heap.some(now => now[0] === item[0] && now[1] === item[1]));
      const expires = entryFor(f,popped[1]).expire_at;
      s += keyed('popped-'+popped.join('-'), R(478,462,190,117,'void') + p(573,486,'꺼낸 알림','key m') +
        p(573,515,popped[0]+'초 · '+popped[1],'sub m b') + p(573,545,popped[0]+' = '+expires,'result m c-ok') + p(573,568,'Entry 만료 시각','ev m'),true);
    }
    if ([3, 8, 11].includes(step)) {
      const entryX = centers[hotKey] + 55;
      const [heapX, heapY] = step === 8 ? [144, 528] : step === 11 ? [573, 458] : [250, 456];
      // Start at the heap item and route around the list to its Entry.
      s += keyed('expiry-path', L(`M${heapX} ${heapY}V414H8V234H${entryX}V231`, 'py', 'end', 'dash'), true);
    }
    for (let i=0; i<8; i++) {
      const x=12+i*83, mid=x+39, item=f.heap[i];
      s += p(mid,609,i+'번','ev m');
      const card = item ? p(mid,638,item[0]+'초','key m') + p(mid,662,item[1],'sub m b') + p(mid,700,'남은 '+Math.max(0,item[0]-f.t)+'초','ev m') : p(mid,650,'빈 칸','sub m mut');
      const hot = activeHeap && item && ((step===8 && i===1) || (step!==8 && i===0 && step!==11));
      s += keyed(item?'heap-'+item.join('-'):'heap-empty-'+i,R(x,616,78,64,item?color(item[1]):'void',4)+card+(hot?target(x-2,614,82,68):''),hot);
    }

    // Byte cells follow use order. Removed cells remain as dashed traces for one frame.
    s += R(692,424,588,290,'area') + p(708,451,'메모리 · 1칸 = 1B','key');
    if (activeMemory && step !== 0) s += orderNumber(958,451,'③');
    s += keyed('used',p(708,491,'used_memory '+f.used+' / '+f.max+'B','result'+(step===6?' c-warn':'')),activeMemory) +
      keyed('evicted',p(708,534,'evicted_keys '+f.evicted,'result'+(step===7?' c-ok':'')),step===7);
    const left=710, width=16, y=574, maxX=left+f.max*width;
    const n=Math.max(f.used,f.max,prev.used);
    for(let i=0;i<n;i++) s+=R(left+i*width,y,width-2,42,'void',2);
    let offset=0;
    f.lru.forEach(key=>{
      const e=entryFor(f,key), first=offset;
      for(let i=0;i<e.nbytes;i++,offset++) {
        const x=left+offset*width;
        s+=keyed('byte-'+key+'-'+i,R(x,y,width-2,42,offset>=f.max?'warn overflow-byte':color(key),2));
      }
      s+=p(left+(first+offset)*width/2,645,key,'sub m b')+p(left+(first+offset)*width/2,670,e.nbytes+'B','sub m');
    });
    removed.forEach(e=>{
      const start=prev.lru.slice(0,prev.lru.indexOf(e.key)).reduce((sum,key)=>sum+entryFor(prev,key).nbytes,0);
      for(let i=0;i<e.nbytes;i++) s+=keyed('removed-byte-'+e.key+'-'+i,R(left+(start+i)*width,y,width-2,42,'void',2));
      s+=p(left+(start+e.nbytes/2)*width,645,e.key+' 제거','sub m c-warn b')+
        p(left+(start+e.nbytes/2)*width,670,e.nbytes+'B','sub m');
    });
    s += keyed('limit',L(`M${maxX-1} 556V622`,'warn','')+p(maxX-6,550,'한도 '+f.max+'B','key e'),step===0||step===6);
    if(step===6) s += p(1256,700,(f.used-f.max)+'B 초과','key e c-warn');
    return s;
  }

  registerScene('S14', { steps, status, height: 720, play: true, render,
    alt: '빈 저장소에서 세 키를 저장하고 해시맵에서 찾아 사용 순서를 바꾸며, 한도가 넘으면 LRU를 제거하고 시간이 지난 뒤 명령으로 만료 키를 삭제하는 흐름이다.',
    source: "미션 e7492be를 가상 시계로 실행해 얻은 상태이다. '처리 중'인 세 장면은 명령이 끝나기 전에 코드에서 관찰한 값이며 콘솔에는 나타나지 않는다.",
  });
})();
