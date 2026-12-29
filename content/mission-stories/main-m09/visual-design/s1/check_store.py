"""Run with python3 -B check_store.py <Codyssey_B5-1>. No real-time measurements."""
import sys

sys.path.insert(0, sys.argv[1])
from mini_redis.store import Store, OOMError


def scenario(overwrite=False):
    now = 0
    store = Store(clock=lambda: now)
    a, b, c = "user:1", "user:2", "user:3"

    def check(size, heap):
        store._check_invariants()
        assert store.used_memory == size
        assert store._heap._items[:store._heap.size()] == heap

    store.set(a, "Alice")
    assert store.get(a) == "Alice"
    store.set(b, "Bob")
    assert store.get(a) == "Alice" and store.get(b) == "Bob"
    store.set_maxmemory(30)
    check(20, [])
    assert store.used_memory + store._entry_nbytes(c, "Charlie") == 33
    store.set(c, "Charlie")
    assert not store.exists(a) and store.evicted_keys == 1
    check(22, [])
    try:
        store.set(c, "x" * 25)
    except OOMError:
        assert store.get(c) == "Charlie" and store.evicted_keys == 1
    else:
        raise AssertionError("expected OOM")
    store.expire(c, 8)
    assert store.ttl(c) == 8 and store.ttl(b) == -1
    store.expire(b, 3)
    check(22, [(3, b), (8, c)])
    store.expire(b, 5)
    check(22, [(3, b), (8, c), (5, b)])
    now = 3
    assert store._heap.size() == 3 and store.ttl(b) == 2
    check(22, [(5, b), (8, c)])
    now = 5
    assert store.get(b) is None and store.ttl(b) == -2
    assert not store.exists(b) and store.dbsize() == 1 and store.keys() == [c]
    check(13, [(8, c)])
    if overwrite:
        store.set(c, "Charlie")
        assert store.ttl(c) == -1
        now = 8
        assert store.get(c) == "Charlie"
        check(13, [])
    else:
        assert store.delete(c) == 1 and store.ttl(c) == -2
        check(0, [(8, c)])
        now = 8
        assert store.dbsize() == 0
        check(0, [])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    scenario()
    scenario(overwrite=True)
    print("S07–S12 OK")
