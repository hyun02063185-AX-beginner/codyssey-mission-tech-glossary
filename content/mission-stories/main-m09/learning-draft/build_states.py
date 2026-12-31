"""Generate read-only snapshots from Mini Redis. Run from the glossary root."""
import argparse
import json
from pathlib import Path
import sys

COMMANDS = {
    0: [
        'SET user:1 "Alice"', 'GET user:1', 'GET user:9',
        'SET user:2 "Bob"', 'GET user:1', 'GET user:2',
        'CONFIG SET maxmemory 30', 'INFO memory', 'SET user:3 "Charlie"',
        'GET user:1', 'SET user:3 "' + 'x' * 25 + '"',
        'EXPIRE user:3 8', 'TTL user:3', 'TTL user:2',
        'EXPIRE user:2 3', 'EXPIRE user:2 5',
    ],
    3: ['TTL user:2'],
    5: [
        'GET user:2', 'TTL user:2', 'EXISTS user:2', 'DBSIZE', 'KEYS',
        'DEL user:3', 'DBSIZE', 'TTL user:3', 'INFO memory',
    ],
    8: ['DBSIZE'],
}
# S14 uses a separate, initially empty store. A number moves the virtual clock only.
S14 = [
    'CONFIG SET maxmemory 30', 'SET user:1 "Alice"', 'SET user:2 "Bob"',
    'EXPIRE user:1 3', 'GET user:1', 'SET user:3 "Charlie"', 'EXPIRE user:3 8',
    2, 3, 'GET user:1',
]
# The one internal moment to show for these S14 commands (index -> hook name).
INSIDE = {4: 'move', 5: 'over-limit', 9: 'expired'}


def snapshot(store, now, cmd, reply):
    # Read the structures directly. Store query methods could purge TTLs.
    chains = [chain if chain is not None else [] for chain in store._map._buckets]
    return dict(
        t=now, cmd=cmd, reply=reply,
        buckets=[[pair.key for pair in chain] for chain in chains],
        lru=list(store._lru), used=store.used_memory,
        max=store.maxmemory, evicted=store.evicted_keys,
        heap=store._heap._items[:store._heap.size()],
        entries=[
            dict(key=entry.key, value=entry.value, nbytes=entry.nbytes,
                 expire_at=entry.expire_at)
            for chain in chains for entry in (pair.value for pair in chain)
        ],
    )


def integrated_frames(execute, tokenize, Store):
    """Run S14 and observe three moments inside the unmodified mission code."""
    now = 0
    store = Store(clock=lambda: now)
    frames, seen = [], []

    def add(kind, cmd, reply, at='', state=None):
        frame = state or snapshot(store, now, cmd, reply)
        refs = [
            [node.data, node.prev.data or 'head', node.next.data or 'tail']
            for node in store._lru.iter_nodes()
        ] if state is None else frame.pop('refs')
        frames.append(dict(frame, kind=kind, at=at, refs=refs))

    def watch(owner, method, name, when=lambda: True):
        original = getattr(owner, method)

        def wrapped(*args):
            if when():
                state = snapshot(store, now, cmd, None)
                state['refs'] = [
                    [node.data, node.prev.data or 'head', node.next.data or 'tail']
                    for node in store._lru.iter_nodes()
                ]
                seen.append((name, state))
            return original(*args)

        setattr(owner, method, wrapped)

    # Instance attributes only: the mission classes and files stay unchanged.
    watch(store._lru, 'move_to_front', 'move')
    watch(store, '_evict_until_fit', 'over-limit',
          lambda: 0 < store.maxmemory < store.used_memory)
    watch(store, '_remove_entry', 'expired',
          lambda: store.maxmemory >= store.used_memory)
    for index, cmd in enumerate(S14):
        if isinstance(cmd, int):
            now = cmd
            add('clock', None, None)
            continue
        seen.clear()
        reply = execute(store, tokenize(cmd))
        store._check_invariants()
        if index in INSIDE:
            (state,) = [state for name, state in seen if name == INSIDE[index]]
            add('inside', cmd, None, INSIDE[index], state)
        add('command', cmd, reply)
    return frames


def extra_checks(execute, tokenize, Store):
    """Replies needed by S09 and S08 that the main 27 commands do not include."""
    now = 0
    store = Store(clock=lambda: now)
    for cmd in COMMANDS[0][:14]:
        execute(store, tokenize(cmd))
    missing = snapshot(store, now, 'TTL user:1', execute(store, tokenize('TTL user:1')))
    store = Store(clock=lambda: now)
    for cmd in ('CONFIG SET maxmemory 30', 'SET user:1 "Alice"', 'SET user:2 "Bob"', 'EXPIRE user:1 3'):
        execute(store, tokenize(cmd))
    before, now = store.used_memory, 3
    cmd = 'SET user:3 "' + 'x' * 25 + '"'
    rejected = snapshot(store, now, cmd, execute(store, tokenize(cmd)))
    return dict(ttlMissing=missing, oomAfterExpiry=dict(rejected, usedBefore=before))


def lesson_values(execute, tokenize, Store, hash_fn):
    """R3 static figures: S02 errors, S06 lookup path, S10 clock and heap records."""
    now = 0
    clock = lambda: now
    run = lambda store, cmd: execute(store, tokenize(cmd))

    store = Store(clock=clock)
    errors = [dict(cmd=cmd, reply=run(store, cmd), used=store.used_memory)
              for cmd in ('SET user:1', 'SAVE user:1')]

    values = dict(A='apple', B='bread', C='coffee', D='donut')
    lookups = {}
    for pick in 'ABCD':
        store = Store(clock=clock)
        for key in 'DCBA':
            run(store, 'SET {} {}'.format(key, values[key]))
        before = list(store._lru)
        entry = store._map.get(pick)
        node = entry.lru_node
        assert node.data == pick
        index = store._map._bucket_index(pick)
        buckets = snapshot(store, now, None, None)['buckets']
        assert pick in buckets[index]
        reply = run(store, 'GET ' + pick)
        assert store._map.get(pick).lru_node is node
        store._check_invariants()
        lookups[pick] = dict(
            hash='{:016x}'.format(hash_fn(pick)), index=index, buckets=buckets,
            compared=buckets[index].index(pick) + 1, value=entry.value, reply=reply,
            before=before, after=list(store._lru))

    store = Store(clock=clock)
    for cmd in ('SET user:2 "Bob"', 'SET user:3 "Charlie"', 'EXPIRE user:3 8', 'EXPIRE user:2 3'):
        run(store, cmd)
    ticks = []
    for now in (0, 1):
        state = snapshot(store, now, None, None)
        ticks.append(dict(t=now, heap=state['heap'],
                          ttl={key: run(store, 'TTL ' + key) for key in ('user:2', 'user:3')}))
    assert ticks[0]['heap'] == ticks[1]['heap'] == snapshot(store, now, None, None)['heap']

    now = 0
    store = Store(clock=clock)
    records = []
    for cmd in ('SET user:2 "Bob"', 'EXPIRE user:2 3', 'GET user:2', 'EXPIRE user:2 5', 'EXPIRE user:2 0'):
        reply = run(store, cmd)
        state = snapshot(store, now, cmd, reply)
        records.append(dict(cmd=cmd, reply=reply, heap=state['heap'], entries=state['entries']))
        store._check_invariants()
    return dict(errors=errors, lookups=lookups, ticks=ticks, records=records)


def r4_values(execute, tokenize, Store):
    """R4: references while a node moves (S06) and TTLs set at different times (S10)."""
    now = 0
    clock = lambda: now
    run = lambda store, cmd: execute(store, tokenize(cmd))

    def refs(lru, nodes):
        name = lambda node: None if node is None else (
            'head' if node is lru.head else 'tail' if node is lru.tail else node.data)
        every = dict(nodes, head=lru.head, tail=lru.tail)
        return {key: [name(node.prev), name(node.next)] for key, node in every.items()}

    moves = {}
    for pick in 'ABCD':
        store = Store(clock=clock)
        for key in 'DCBA':
            run(store, 'SET {} x'.format(key))
        lru = store._lru
        nodes = {node.data: node for node in lru.iter_nodes()}
        states = [refs(lru, nodes)]
        link_after = lru._link_after

        def watched(anchor, node):
            states.append(refs(lru, nodes))  # after _unlink, before _link_after
            link_after(anchor, node)

        lru._link_after = watched  # instance attribute only
        run(store, 'GET ' + pick)
        states.append(refs(lru, nodes))
        store._check_invariants()
        moves[pick] = states if len(states) == 3 else [states[0], states[0], states[-1]]

    store = Store(clock=clock)
    for key in 'ABC':
        run(store, 'SET {} x'.format(key))
    deadlines = []
    for now, cmd in ((0, 'EXPIRE A 5'), (1, 'EXPIRE B 4'), (1, 'EXPIRE C 3'), (3, None), (4, 'DBSIZE'), (5, 'DBSIZE')):
        reply = run(store, cmd) if cmd else None
        state = snapshot(store, now, cmd, reply)
        deadlines.append(dict(t=now, cmd=cmd, reply=reply, heap=state['heap'],
                              keys=sorted(e['key'] for e in state['entries'])))
        store._check_invariants()
    return dict(moves=moves, deadlines=deadlines)


def generate(repo):
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(repo.resolve()))
    from mini_redis.commands import execute
    from mini_redis.hashmap import fnv1a_64
    from mini_redis.parser import tokenize
    from mini_redis.store import Store

    now = 0
    store = Store(clock=lambda: now)
    states = []
    for now, commands in COMMANDS.items():
        for cmd in commands:
            reply = execute(store, tokenize(cmd))
            states.append(snapshot(store, now, cmd, reply))
    return ('// Generated by build_states.py. Do not edit.\n'
            'window.DRAFT_STATES = ' + json.dumps(states, ensure_ascii=False, indent=2) + ';\n'
            'window.DRAFT_S14 = ' + json.dumps(integrated_frames(execute, tokenize, Store), ensure_ascii=False) + ';\n'
            'window.DRAFT_EXTRA = ' + json.dumps(extra_checks(execute, tokenize, Store), ensure_ascii=False) + ';\n'
            'window.DRAFT_R3 = ' + json.dumps(
                lesson_values(execute, tokenize, Store, fnv1a_64), ensure_ascii=False) + ';\n'
            'window.DRAFT_R4 = ' + json.dumps(
                r4_values(execute, tokenize, Store), ensure_ascii=False) + ';\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    target = Path(__file__).with_name('states.js')
    output = generate(args.repo)
    if args.check:
        if target.read_text(encoding='utf-8') != output:
            raise SystemExit('states.js differs from the mission output')
        print('states.js OK ({} commands)'.format(sum(map(len, COMMANDS.values()))))
    else:
        with target.open('w', encoding='utf-8', newline='\n') as file:  # Python 3.9
            file.write(output)


if __name__ == '__main__':
    main()
