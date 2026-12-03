"""B3-2 (main-m06) concept map profile, layered on the mission-independent map contract.

Promoted from reports/b32-concept-map-plan/validate_draft.py (Owner-approved design c6ccb47).

- 공통 계약(mission_concept_map_common.validate_common): ID·표시 이름·끝점·유형·설명·근거·장면·비교 카드·고립 노드
- 승인 개수: 노드 30(모두 핵심) · 관계 35 · 비교 카드 10 · 확장 4 · 영역 6
- 장면: v0.7 원고(content/mission-stories/main-m06/learning-v0.7.md)의 Main 단위(###)·Side Quest 단계(####) ID와 제목
- 기본 보기가 한 덩어리로 이어짐
- 고정 좌표·영역·선 경로: 모든 노드·관계·영역, 선의 시작·끝이 각 카드에 닿음, 직각 선분, 선 교차·겹침·카드 관통 0
- 용어: 연결한 ID가 curated·생성(src/data/generated/glossary.json) 용어사전 모두에 있음
- Git ↔ 외부 AI 직접 관계 금지, 이웃하지 않는 층(Git–Python, Git–HTTP, 운영체제–HTTP, 운영체제–AI) 직결 금지
- REST·CRUD·서버 기술(Express·FastAPI·Uvicorn) 용어는 노드·관계 링크에 두지 않음(Side Quest B 확장에만)

실행: python3 -X utf8 scripts/validate_b32_concept_map.py [data.json]
"""
import json
import re
import sys
from pathlib import Path
from mission_concept_map_common import validate_common

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data/mission-story-maps/main-m06/concept-map.json'
LEARNING = ROOT / 'content/mission-stories/main-m06/learning-v0.7.md'
CURATED = ROOT / 'data/curated/glossary-master-v0.1.yaml'  # JSON-compatible YAML
GENERATED = ROOT / 'src/data/generated/glossary.json'
COUNTS = {'nodes': 30, 'core nodes': 30, 'relations': 35, 'contrasts': 10, 'extensions': 4, 'regions': 6}
NON_ADJACENT = ({'git', 'ai'}, {'git', 'python'}, {'git', 'http'}, {'os', 'http'}, {'os', 'ai'})
SERVER_TERMS = {'rest-api', 'crud', 'express', 'fastapi', 'uvicorn'}
GAP = 12  # a route end may stop this far from its card edge (arrow head room)


def _terms(path):
    raw = json.loads(path.read_text(encoding='utf-8'))
    return {t['id'] for t in (raw['terms'] if isinstance(raw, dict) else raw)}


def _touches(point, box):
    x, y = point
    inside = box['x'] - GAP <= x <= box['x'] + box['width'] + GAP and box['y'] - GAP <= y <= box['y'] + box['height'] + GAP
    edge = min(abs(x - box['x']), abs(x - box['x'] - box['width']), abs(y - box['y']), abs(y - box['y'] - box['height']))
    return inside and edge <= GAP


def _crosses(s, t):
    (a, b), (c, e) = s, t
    h1, h2 = a[1] == b[1], c[1] == e[1]
    if h1 == h2:
        return False
    h, v = ((a, b), (c, e)) if h1 else ((c, e), (a, b))
    y, x = h[0][1], v[0][0]
    return min(h[0][0], h[1][0]) < x < max(h[0][0], h[1][0]) and min(v[0][1], v[1][1]) < y < max(v[0][1], v[1][1])


def _overlaps(s, t):
    """Two collinear segments that share more than a point."""
    (a, b), (c, e) = s, t
    for axis in (0, 1):
        other = 1 - axis
        if a[axis] == b[axis] == c[axis] == e[axis]:
            lo = max(min(a[other], b[other]), min(c[other], e[other]))
            hi = min(max(a[other], b[other]), max(c[other], e[other]))
            if hi > lo:
                return True
    return False


def _through(seg, box):
    (x1, y1), (x2, y2) = seg
    l, t, r, b = box['x'], box['y'], box['x'] + box['width'], box['y'] + box['height']
    if x1 == x2:
        return l < x1 < r and max(min(y1, y2), t) < min(max(y1, y2), b)
    return t < y1 < b and max(min(x1, x2), l) < min(max(x1, x2), r)


def validate(data):
    problems = validate_common(data, _terms(CURATED))
    nodes = {n['id']: n for n in data['nodes']}
    counts = {'nodes': len(data['nodes']), 'core nodes': sum(n['importance'] == 'core' for n in data['nodes']),
              'relations': len(data['relations']), 'contrasts': len(data['contrasts']),
              'extensions': sum(len(n.get('extensions', [])) for n in data['nodes']), 'regions': len(data['regions'])}
    if counts != COUNTS:
        problems.append(f'B3-2 승인 개수와 다름: {counts}')

    v07 = {m.group(2): m.group(3).strip() for m in re.finditer(r'^(###|####) ([a-z0-9-]+) · (.+)$', LEARNING.read_text(encoding='utf-8'), re.M)}
    for scene in data['scenes']:
        if scene['id'] not in v07:
            problems.append(f"scene {scene['id']}: v0.7 원고에 없는 단위·단계")
        elif v07[scene['id']] != scene['title']:
            problems.append(f"scene {scene['id']}: 제목 불일치 ({scene['title']} ≠ {v07[scene['id']]})")

    region_of = {n['id']: n['region'] for n in data['nodes']}
    for r in data['relations']:
        pair = {region_of.get(r['from']), region_of.get(r['to'])}
        if pair == {'git', 'ai'}:
            problems.append(f"{r['id']}: Git ↔ 외부 AI 직접 관계")
        elif pair in NON_ADJACENT:
            problems.append(f"{r['id']}: 이웃하지 않는 층을 바로 잇는 관계 {region_of.get(r['from'])}→{region_of.get(r['to'])}")
        if set(r.get('relatedTermIds', [])) & SERVER_TERMS:
            problems.append(f"{r['id']}: REST·CRUD·서버 기술 용어는 관계 링크에 두지 않음")
    for n in data['nodes']:
        if set(n['termIds'] + n.get('relatedTermIds', [])) & SERVER_TERMS:
            problems.append(f"{n['id']}: REST·CRUD·서버 기술 용어는 노드 링크가 아니라 Side Quest B 확장에만")

    linked = {t for n in data['nodes'] for t in n['termIds'] + n.get('relatedTermIds', []) + [x for e in n.get('extensions', []) for x in e['termIds']]}
    linked |= {t for r in data['relations'] for t in r.get('relatedTermIds', [])}
    for t in sorted(linked - _terms(GENERATED)):
        problems.append(f'{t}: 생성 용어사전(src/data/generated/glossary.json)에 없음')

    core = {i for i, n in nodes.items() if n['importance'] == 'core'}
    adj = {i: set() for i in core}
    for r in data['relations']:
        if r['importance'] == 'core' and r['from'] in core and r['to'] in core:
            adj[r['from']].add(r['to'])
            adj[r['to']].add(r['from'])
    seen, stack = set(), sorted(core)[:1]
    while stack:
        cur = stack.pop()
        if cur not in seen:
            seen.add(cur)
            stack.extend(adj[cur] - seen)
    if seen != core:
        problems.append(f'기본 보기가 둘 이상으로 끊김: {sorted(core - seen)}')

    layout = data['layout']
    pos, routes = layout['positions'], layout['routes']
    for i in nodes:
        if i not in pos:
            problems.append(f'{i}: 고정 좌표 없음')
    for region in data['regions']:
        if region['id'] not in layout.get('regions', {}):
            problems.append(f"{region['id']}: 영역 좌표 없음")
    if set(routes) - {r['id'] for r in data['relations']}:
        problems.append(f"관계 없는 선 경로: {sorted(set(routes) - {r['id'] for r in data['relations']})}")
    segments = {}
    for r in data['relations']:
        pts = routes.get(r['id']) or []
        if len(pts) < 2:
            problems.append(f"{r['id']}: 선 경로 없음 또는 점 2개 미만")
            continue
        if r['from'] in pos and r['to'] in pos and (not _touches(pts[0], pos[r['from']]) or not _touches(pts[-1], pos[r['to']])):
            problems.append(f"{r['id']}: 선 경로의 시작·끝이 {r['from']}→{r['to']} 카드에 닿지 않음")
        segs = list(zip(pts, pts[1:]))
        if any(a[0] != b[0] and a[1] != b[1] for a, b in segs):
            problems.append(f"{r['id']}: 직각이 아닌 선분")
            continue
        for node_id, box in pos.items():
            if any(_through(s, box) for s in segs):
                problems.append(f"{r['id']}: {node_id} 카드를 관통")
        segments[r['id']] = segs
    ids = sorted(segments)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            if any(_crosses(s, t) for s in segments[a] for t in segments[b]):
                problems.append(f'선 교차 {a} × {b}')
            if any(_overlaps(s, t) for s in segments[a] for t in segments[b]):
                problems.append(f'선 겹침 {a} × {b}')
    return problems


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else DATA
    problems = validate(json.loads(path.read_text(encoding='utf-8')))
    if problems:
        print('B3-2 concept map validation FAILED')
        print('\n'.join(f'- {p}' for p in problems))
        sys.exit(1)
    print('B3-2 concept map validation PASS: nodes 30 · relations 35 · contrasts 10 · extensions 4')


if __name__ == '__main__':
    main()
