"""Render the data tables of concept-map-design-v0.1.md from the draft JSON (single source).

Replaces the blocks between <!-- TABLE:name --> and <!-- /TABLE:name --> in the design doc.
Run: python reports/b32-concept-map-plan/render_tables.py
"""
import json, os, re
from urllib.parse import urlencode

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DRAFT = os.path.join(ROOT, 'content', 'mission-stories', 'main-m06', 'concept-map-draft-v0.1.json')
DOC = os.path.join(ROOT, 'content', 'mission-stories', 'main-m06', 'concept-map-design-v0.1.md')
GLOSSARY = os.path.join(ROOT, 'src', 'data', 'generated', 'glossary.json')

d = json.load(open(DRAFT, encoding='utf-8'))
g = json.load(open(GLOSSARY, encoding='utf-8'))
terms = {t['id']: t for t in (g['terms'] if isinstance(g, dict) else g)}
node = {n['id']: n for n in d['nodes']}
region = {r['id']: r['label'].split(' · ')[0] for r in d['regions']}
title = {s['id']: s['title'] for s in d['scenes']}

# v0.7 lens paths (content/mission-stories/main-m06/learning-v0.7.md 「학습 관점」 순서)
paths = {
    'all': 'intro git-ask git-result context prompt request-json params temperature max-tokens api-request http-response response-extract validate-exit human-judgment'.split(),
    'git': 'git-ask diff-hunk git-result context request-json human-judgment'.split(),
    'python': 'cli-entry capture git-result context request-json params api-request http-response response-extract validate-exit'.split(),
    'ai': 'prompt request-json api-request temperature max-tokens http-response response-extract human-judgment'.split(),
}
side = lambda s: s.startswith('stage-') or s.startswith('rest-')

def lens_for(scene, current='all'):
    if side(scene) or scene in paths[current]:
        return current
    if scene in paths['all']:
        return 'all'
    return next(l for l in ('git', 'python', 'ai') if scene in paths[l])

def story_url(scene, lens):
    q = [('side' if side(scene) else 'unit', scene)] + ([('lens', lens)] if lens != 'all' else [])
    return '/missions/main-M06/story?' + urlencode(q)

def esc(s):
    return s.replace('|', '\\|')

def label(id):
    return node[id]['label']

def t_nodes():
    rows = ['| ID | 이름 | 영역 | 구분 | 주 용어(termIds) | 선정 근거 |', '| --- | --- | --- | --- | --- | --- |']
    for n in d['nodes']:
        main = ', '.join(f'`{t}`' for t in n['termIds']) or '— (미등록·고유 개념)'
        rows.append(f"| {n['id']} | {esc(n['label'])} | {region[n['region']]} | {'핵심' if n['importance'] == 'core' else '보충'} | {main} | {esc(n['rationale'])} |")
    return rows

def t_relations():
    rows = ['| ID | 관계 (A → B) | 엔진 유형 | 의미 | 이름표 | 근거 | 중요도 |', '| --- | --- | --- | --- | --- | --- | --- |']
    for r in d['relations']:
        rows.append(f"| {r['id']} | {esc(label(r['from']))} → {esc(label(r['to']))} | {r['type']} | {r['kind']} | {esc(r['label'])} | {', '.join(r['source'])} | {'핵심' if r['importance'] == 'core' else '보충'} |")
    return rows

def t_contrasts():
    rows = ['| ID | 비교 | 붙는 노드 | 선을 긋지 않은 이유 |', '| --- | --- | --- | --- |']
    for c in d['contrasts']:
        rows.append(f"| {c['id']} | {esc(c['title'])} | {', '.join(label(i) for i in c['nodeIds'])} | {esc(c['noLineReason'])} |")
    return rows

def t_extensions():
    rows = ['| ID | 붙는 노드 | 제목 | 용어 |', '| --- | --- | --- | --- |']
    for n in d['nodes']:
        for e in n.get('extensions', []):
            rows.append(f"| {e['id']} | {esc(n['label'])} | {esc(e['title'])} | {', '.join(f'`{t}`' for t in e['termIds'])} |")
    return rows

def t_links():
    rows = ['| 노드 | 스토리 단위·단계 (전체 관점에서 열었을 때의 주소) | 용어사전 |', '| --- | --- | --- |']
    for n in d['nodes']:
        scenes = '<br>'.join(f"{'Side' if side(s) else 'Main'} `{s}` {esc(title[s])} → `{story_url(s, lens_for(s))}`" for s in n['storyScenes'])
        ts = n['termIds'] + n.get('relatedTermIds', []) + [t for e in n.get('extensions', []) for t in e['termIds']]
        rows.append(f"| {n['id']} {esc(n['label'])} | {scenes} | {', '.join(f'`{t}`' for t in ts) or '—'} |")
    return rows

tables = {'nodes': t_nodes, 'relations': t_relations, 'contrasts': t_contrasts, 'extensions': t_extensions, 'links': t_links}
doc = open(DOC, encoding='utf-8').read()
for name, fn in tables.items():
    pattern = re.compile(rf'(<!-- TABLE:{name} -->\n).*?(<!-- /TABLE:{name} -->)', re.S)
    if not pattern.search(doc):
        raise SystemExit(f'marker {name} missing')
    doc = pattern.sub(lambda m: m.group(1) + '\n'.join(fn()) + '\n' + m.group(2), doc)
open(DOC, 'w', encoding='utf-8', newline='\n').write(doc)
print('rendered', ', '.join(tables))
