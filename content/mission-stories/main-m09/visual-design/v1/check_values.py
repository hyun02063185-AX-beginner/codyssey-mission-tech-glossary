"""시안의 값(data.js)을 미션 소스로 다시 계산해 비교한다.

사용: python3 -B check_values.py <Codyssey_B5-1 경로> [--write]
실행 시간이 아니라 횟수와 상태만 계산한다.
"""
import json
import os
import sys

sys.path.insert(0, sys.argv[1])
from mini_redis.dlinkedlist import DoublyLinkedList
from mini_redis.hashmap import HashMap, fnv1a_64
from mini_redis.minheap import MinHeap


def counts(n):
    keys = ["user:%d" % i for i in range(1, n + 1)]
    table, chain = HashMap(), DoublyLinkedList()
    for key in keys:
        table.put(key, None)
        chain.insert_back(key)
    looked = []
    walked = []
    for key in keys:
        bucket = table._buckets[table._bucket_index(key)]
        looked.append(next(i for i, node in enumerate(bucket.iter_nodes(), 1) if node.data.key == key))
        walked.append(next(i for i, data in enumerate(chain, 1) if data == key))
    heap = MinHeap()
    for value in range(n, 1, -1):
        heap.push(value)
    heap.push(1)  # n번째로 가장 작은 값을 넣으면 루트까지 올라간다
    index, depth = n - 1, 0
    while index:
        index, depth = (index - 1) // 2, depth + 1
    assert heap.peek() == 1
    return {"hashAvg": round(sum(looked) / n, 2), "hashMax": max(looked),
            "listAvg": sum(walked) / n, "heapMax": depth}


def heap_states():
    heap = MinHeap()
    view = lambda: [list(heap._items[i]) for i in range(heap.size())]
    for item in ((10, "A"), (30, "B"), (20, "C"), (40, "D")):
        heap.push(item)
    start = view()
    heap.push((5, "E"))
    pushed = view()
    popped = list(heap.pop())
    return {"start": start, "pushed": pushed, "popped": popped, "after": view()}


def resizes(n):
    table, moves = HashMap(), []
    for i in range(1, n + 1):
        before = table.capacity()
        table.put("user:%d" % i, None)
        if table.capacity() != before:
            moves.append([i, i])
    return {"n": n, "at": [m[0] for m in moves], "moved": sum(m[1] for m in moves)}


data = {
    "counts": {str(n): counts(n) for n in (8, 16, 32, 64)},
    "hashes": {k: "%016x" % fnv1a_64(k) for k in ("user:1", "user:9", "user:3", "이름", "user:01")},
    "heap": heap_states(),
    "resizes": resizes(1024),
}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data.js")
if "--write" in sys.argv:
    with open(path, "w", encoding="utf-8") as f:
        f.write("// check_values.py가 미션 소스(ed230c5와 같은 제품 코드)로 계산한 값. 손으로 고치지 않는다.\n")
        f.write("window.M09 = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
with open(path, encoding="utf-8") as f:
    saved = json.loads(f.read().split("window.M09 = ", 1)[1].rstrip().rstrip(";"))
print("일치" if saved == data else "불일치")
sys.exit(saved != data)
