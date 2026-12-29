"""시안 v2의 값(data.js)을 미션 소스로 다시 계산해 비교한다.

사용: python3 -B check_values.py <Codyssey_B5-1 경로> [--write]
횟수와 상태만 계산하며 실행 시간은 재지 않는다.
"""
import inspect
import json
import os
import sys

sys.path.insert(0, sys.argv[1])
from mini_redis.dlinkedlist import DoublyLinkedList
from mini_redis.hashmap import HashMap, fnv1a_64
from mini_redis.store import Store

TOY = [["cat", 19], ["dog", 27], ["k0", 0], ["k1", 1], ["k2", 2], ["k4", 4], ["k5", 5]]


def looked(n):
    """user:1..n을 넣고 각 키를 찾을 때 비교한 키의 수."""
    table = HashMap()
    keys = ["user:%d" % i for i in range(1, n + 1)]
    for key in keys:
        table.put(key, None)
    chains = [(key, table._buckets[table._bucket_index(key)]) for key in keys]
    return [next(i for i, node in enumerate(chain.iter_nodes(), 1) if node.data.key == key) for key, chain in chains]


def state(table):
    places = {}
    for index, chain in enumerate(table._buckets):
        for pair in chain or ():
            places[pair.key] = index
    return [table.size(), table.capacity(), table.load_factor(), places]


def toy():
    """교육용 해시값을 넣은 실제 HashMap의 저장, 확장, 삭제."""
    table = HashMap(hash_fn=dict((k, h) for k, h in TOY).get)
    states = {}
    for key, _ in TOY:
        table.put(key, key)
        states["put%d" % table.size()] = state(table)
    table.remove("dog")
    states["del1"] = state(table)
    for key, _ in TOY:
        table.remove(key)
    states["del7"] = state(table)
    table.put("cat", "cat")
    states["again"] = state(table)
    return states


def collisions():
    """충돌만으로는 확장되지 않고, 해시값이 같아도 키로 구분된다."""
    same = HashMap(hash_fn=lambda key: 3)
    for i in range(6):
        same.put(str(i), i)
    twin = HashMap(hash_fn={"cat": 19, "dog": 27, "fox": 19}.get)
    for key in ("cat", "dog", "fox"):
        twin.put(key, key.upper())
    assert [twin.get(k) for k in ("cat", "dog", "fox")] == ["CAT", "DOG", "FOX"]
    return {"six": state(same)[:3], "three": state(twin)}


def thousand():
    table = HashMap()
    for i in range(1000):
        table.put("user:%d" % i, None)
    full = [table.size(), table.capacity()]
    for i in range(1000):
        table.remove("user:%d" % i)
    return [full, [table.size(), table.capacity()]]


def refs(chain, nodes):
    names = {id(node): name for name, node in nodes.items()}
    return {n: [names.get(id(node.prev)), names.get(id(node.next))] for n, node in nodes.items()}


def moves():
    """D를 맨 앞으로 옮길 때 처음과 달라진 참조."""
    chain = DoublyLinkedList()
    nodes = {n: chain.insert_back(n) for n in "ABCD"}
    nodes.update(head=chain.head, tail=chain.tail)
    start = refs(chain, nodes)
    chain._unlink(nodes["D"])
    cut = refs(chain, nodes)
    chain._link_after(chain.head, nodes["D"])
    end = refs(chain, nodes)
    diff = lambda new: sorted("%s.%s" % (n, f) for n in new for i, f in enumerate(("prev", "next")) if new[n][i] != start[n][i])
    return {"cut": diff(cut), "end": diff(end)}


def gets():
    """실제 Store에서 GET 뒤의 순서와 노드가 같은 객체인지."""
    result = {}
    for key in "ABCDX":
        store = Store()
        for name in "DCBA":
            store.set(name, name.lower())
        entry = store._map.get(key) if hasattr(store, "_map") else None
        node = entry.lru_node if entry else None
        store.get(key)
        if entry:
            assert entry.lru_node is node
        result[key] = "".join(list(store._lru))
    return result


source = inspect.getsource(HashMap)
assert source.count("_resize(") == 2 and "self._resize(self.capacity() * 2)" in source  # 정의 1 + 두 배 확장 1
assert "_resize" not in inspect.getsource(HashMap.remove)
data = {
    "looked": {str(n): looked(n) for n in (8, 16, 32, 64)},
    "toy": toy(), "collisions": collisions(), "thousand": thousand(), "moves": moves(), "gets": gets(),
    "hashes": {k: "%016x" % fnv1a_64(k) for k in ("user:1", "user:2")},
}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data.js")
if "--write" in sys.argv:
    with open(path, "w", encoding="utf-8") as f:
        f.write("// check_values.py가 미션 소스(e7492be)로 계산한 값. 손으로 고치지 않는다.\n")
        f.write("window.V2 = " + json.dumps(data, ensure_ascii=False) + ";\n")
with open(path, encoding="utf-8") as f:
    saved = json.loads(f.read().split("window.V2 = ", 1)[1].rstrip().rstrip(";"))
print("일치" if saved == data else "불일치")
sys.exit(saved != data)
