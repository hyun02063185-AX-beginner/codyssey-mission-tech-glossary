import { SRC } from './kit.js';

// S06의 학습 질문과 설명 (P). 그림은 scenes.js에 있다.
export default {
  question: 'GET 한 번으로 사용 순서는 어떻게 바뀔까?',
  caution: '노드를 이미 참조하고 있을 때만 이동이 O(1)이다. 여기서는 해시맵의 Entry가 그 참조를 알려 준다. 사용 순서는 성공한 SET과 GET에서만 갱신한다. 없는 키의 GET이나 EXISTS는 순서를 바꾸지 않는다.',
  detail: '<h3>코드로 보기</h3><pre>entry = self._expire_if_needed(key, now)\nif entry is None:\n    return None\nself._lru.move_to_front(entry.lru_node)\nreturn entry.value</pre><p>확인용 코드 한 줄을 뺀 미션의 <code>Store.get</code>이다. 먼저 만료를 확인하고, 살아 있는 키만 앞으로 옮긴다. 만료된 노드를 빼는 것은 삭제이며 사용 순서의 갱신이 아니다.</p><h3>SET의 경우</h3><p>새 키는 맨 앞에 넣고, 이미 있는 키는 값을 바꾼 뒤 맨 앞으로 옮긴다. 한도보다 커서 거부된 SET은 순서를 바꾸지 않는다.</p>',
  evidence: `<p><a href="${SRC}mini_redis/store.py">store.py</a>의 <code>Entry.lru_node</code>, <code>Store.get</code> · <a href="${SRC}mini_redis/dlinkedlist.py">dlinkedlist.py</a>의 <code>move_to_front</code></p>`,
};
