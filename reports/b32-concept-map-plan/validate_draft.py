"""B3-2 concept map Phase A — draft data check (review aid, not registered in the build).

Runs the shared contract (scripts/mission_concept_map_common.py validate_common) on the draft,
then B3-2-specific checks: v0.7 unit/step IDs and titles, fixed-layout completeness, no Git ↔ AI
line, REST/CRUD only as Side Quest B extensions. Run: python reports/b32-concept-map-plan/validate_draft.py
"""
import json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from mission_concept_map_common import validate_common  # noqa: E402

DRAFT = os.path.join(ROOT, 'content', 'mission-stories', 'main-m06', 'concept-map-draft-v0.1.json')
GLOSSARY = os.path.join(ROOT, 'data', 'curated', 'glossary-master-v0.1.yaml')  # JSON-compatible YAML
LEARNING = os.path.join(ROOT, 'content', 'mission-stories', 'main-m06', 'learning-v0.7.md')

data = json.load(open(DRAFT, encoding='utf-8'))
glossary = {t['id']: t for t in json.load(open(GLOSSARY, encoding='utf-8'))['terms']}
problems = validate_common(data, set(glossary))

# v0.7 units (### id · title) and Side Quest steps (#### id · title)
v07 = {m.group(2): m.group(3).strip() for m in re.finditer(r'^(###|####) ([a-z0-9-]+) · (.+)$', open(LEARNING, encoding='utf-8').read(), re.M)}
for scene in data['scenes']:
    if scene['id'] not in v07:
        problems.append(f"scene {scene['id']}: v0.7 원고에 없는 단위·단계")
    elif v07[scene['id']] != scene['title']:
        problems.append(f"scene {scene['id']}: 제목 불일치 ({scene['title']} ≠ {v07[scene['id']]})")

layout = data['layout']
for n in data['nodes']:
    if n['id'] not in layout['positions']:
        problems.append(f"{n['id']}: 고정 좌표 없음")
for r in data['relations']:
    if len(layout['routes'].get(r['id']) or []) < 2:
        problems.append(f"{r['id']}: 선 경로 없음 또는 점 2개 미만")
for region in data['regions']:
    if region['id'] not in layout['regions']:
        problems.append(f"{region['id']}: 영역 좌표 없음")

region_of = {n['id']: n['region'] for n in data['nodes']}
for r in data['relations']:
    if {region_of[r['from']], region_of[r['to']]} == {'git', 'ai'}:
        problems.append(f"{r['id']}: Git ↔ 외부 AI 직접 관계")
    if {region_of[r['from']], region_of[r['to']]} in ({'git', 'python'}, {'git', 'http'}, {'os', 'http'}, {'os', 'ai'}):
        problems.append(f"{r['id']}: 이웃하지 않는 층을 바로 잇는 관계 {region_of[r['from']]}→{region_of[r['to']]}")

server_terms = {'rest-api', 'crud', 'express', 'fastapi', 'uvicorn'}
for n in data['nodes']:
    if set(n['termIds'] + n.get('relatedTermIds', [])) & server_terms:
        problems.append(f"{n['id']}: REST·CRUD·서버 기술 용어는 노드 링크가 아니라 Side Quest B 확장에만")
for r in data['relations']:
    if set(r.get('relatedTermIds', [])) & server_terms:
        problems.append(f"{r['id']}: REST·CRUD·서버 기술 용어는 관계 링크에 두지 않음")

# Generated glossary (what the site actually links to) must also hold every linked ID.
generated = json.load(open(os.path.join(ROOT, 'src', 'data', 'generated', 'glossary.json'), encoding='utf-8'))
generated = {t['id'] for t in (generated['terms'] if isinstance(generated, dict) else generated)}
all_terms = {t for n in data['nodes'] for t in n['termIds'] + n.get('relatedTermIds', []) + [x for e in n.get('extensions', []) for x in e['termIds']]}     | {t for r in data['relations'] for t in r.get('relatedTermIds', [])}
for t in sorted(all_terms - generated):
    problems.append(f"{t}: 생성 용어사전(src/data/generated/glossary.json)에 없음")

# One connected map in the default (core) view: no island of concepts.
core_ids = {n['id'] for n in data['nodes'] if n['importance'] == 'core'}
adj = {i: set() for i in core_ids}
for r in data['relations']:
    if r['importance'] == 'core' and r['from'] in core_ids and r['to'] in core_ids:
        adj[r['from']].add(r['to']); adj[r['to']].add(r['from'])
seen, stack = set(), [next(iter(sorted(core_ids)))]
while stack:
    cur = stack.pop()
    if cur in seen: continue
    seen.add(cur); stack.extend(adj[cur] - seen)
if seen != core_ids:
    problems.append(f"기본 보기가 둘 이상으로 끊김: {sorted(core_ids - seen)}")

# Fixed routes: orthogonal, start at the from-card edge, end at the to-card edge, no crossings.
pos = layout['positions']
def near(pt, box, gap=12):
    x, y = pt
    inside_x = box['x'] - gap <= x <= box['x'] + box['width'] + gap
    inside_y = box['y'] - gap <= y <= box['y'] + box['height'] + gap
    on_edge = min(abs(x - box['x']), abs(x - box['x'] - box['width']), abs(y - box['y']), abs(y - box['y'] - box['height'])) <= gap
    return inside_x and inside_y and on_edge
segments = {}
for r in data['relations']:
    pts = layout['routes'].get(r['id']) or []
    if len(pts) < 2: continue  # reported above
    if not near(pts[0], pos[r['from']]) or not near(pts[-1], pos[r['to']]):
        problems.append(f"{r['id']}: 선 경로의 시작·끝이 {r['from']}→{r['to']} 카드에 닿지 않음")
    segs = list(zip(pts, pts[1:]))
    if any(a[0] != b[0] and a[1] != b[1] for a, b in segs):
        problems.append(f"{r['id']}: 직각이 아닌 선분")
    segments[r['id']] = segs
def crosses(s, t):
    (a, b), (c, e) = s, t
    h1, h2 = a[1] == b[1], c[1] == e[1]
    if h1 == h2: return False
    h, v = ((a, b), (c, e)) if h1 else ((c, e), (a, b))
    y, x = h[0][1], v[0][0]
    return min(h[0][0], h[1][0]) < x < max(h[0][0], h[1][0]) and min(v[0][1], v[1][1]) < y < max(v[0][1], v[1][1])
ids = sorted(segments)
for i, a in enumerate(ids):
    for b in ids[i + 1:]:
        if any(crosses(s, t) for s in segments[a] for t in segments[b]):
            problems.append(f"선 교차 {a} × {b}")

core = [n for n in data['nodes'] if n['importance'] == 'core']
core_rel = [r for r in data['relations'] if r['importance'] == 'core']
linked = sorted({t for n in data['nodes'] for t in n['termIds'] + n.get('relatedTermIds', []) + [x for e in n.get('extensions', []) for x in e['termIds']]}
                | {t for r in data['relations'] for t in r.get('relatedTermIds', [])})
print(f"nodes {len(data['nodes'])} (core {len(core)}) · relations {len(data['relations'])} (core {len(core_rel)}) · "
      f"contrasts {len(data['contrasts'])} · extensions {sum(len(n.get('extensions', [])) for n in data['nodes'])} · "
      f"scenes {len(data['scenes'])} · linked terms {len(linked)}")
print('kinds', {k: sum(1 for r in data['relations'] if r.get('kind') == k) for k in sorted({r.get('kind') for r in data['relations']})})
if problems:
    print('FAIL'); print('\n'.join(problems)); sys.exit(1)
print('PASS')
