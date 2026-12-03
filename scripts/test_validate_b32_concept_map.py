"""Reject B3-2 concept map contract damage independently of React rendering."""
import copy
import json
from pathlib import Path
import unittest
from validate_b32_concept_map import validate

BASE = json.loads((Path(__file__).resolve().parents[1] / 'data/mission-story-maps/main-m06/concept-map.json').read_text(encoding='utf-8'))


def rel(d, rid):
    return next(r for r in d['relations'] if r['id'] == rid)


def node(d, nid):
    return next(n for n in d['nodes'] if n['id'] == nid)


class B32ValidatorTests(unittest.TestCase):
    def test_approved_map(self):
        self.assertEqual(validate(BASE), [])

    def test_rejects_mutations(self):
        def unknown_term(d): node(d, 'N03')['termIds'] = ['nonexistent-term']
        def unknown_scene(d): d['scenes'][0]['id'] = 'no-such-unit'
        def renamed_scene(d): d['scenes'][0]['title'] = '다른 제목'
        def git_ai_line(d): rel(d, 'R35')['to'] = 'N26'
        def git_python_line(d): rel(d, 'R35')['to'] = 'N13'
        def rest_on_node(d): node(d, 'N26')['relatedTermIds'] = ['rest-api']
        def server_on_relation(d): rel(d, 'R23')['relatedTermIds'] = ['fastapi']
        def island(d): d['relations'] = [r for r in d['relations'] if r['id'] not in {'R35', 'R36'}]
        def empty_route(d): d['layout']['routes']['R29'] = []
        def missing_position(d): del d['layout']['positions']['N05']
        def diagonal(d): d['layout']['routes']['R05'][1] = [d['layout']['routes']['R05'][1][0] + 7, d['layout']['routes']['R05'][1][1] + 7]
        def detached_start(d): d['layout']['routes']['R05'][0] = [0, 0]
        def through_card(d):
            box = d['layout']['positions']['N09']
            y = box['y'] + box['height'] / 2
            d['layout']['routes']['R01'] = [[box['x'] - 40, y], [box['x'] + box['width'] + 40, y]]
        def crossing(d):
            r = d['layout']['routes']['R07']
            d['layout']['routes']['R29'] = [[r[0][0] - 300, (r[0][1] + r[-1][1]) / 2], [r[0][0] + 300, (r[0][1] + r[-1][1]) / 2]]
        def overlap(d): d['layout']['routes']['R36'] = copy.deepcopy(d['layout']['routes']['R35'])
        def extra_node(d):
            d['nodes'].append({**copy.deepcopy(node(d, 'N05')), 'id': 'N99', 'label': '추가 노드', 'termIds': []})
        mutations = [(unknown_term, '생성 용어사전'), (unknown_scene, 'v0.7 원고에 없는'), (renamed_scene, '제목 불일치'),
                     (git_ai_line, 'Git ↔ 외부 AI'), (git_python_line, '이웃하지 않는 층'), (rest_on_node, 'Side Quest B'),
                     (server_on_relation, '관계 링크에 두지 않음'), (island, '끊김'), (empty_route, '점 2개 미만'),
                     (missing_position, '고정 좌표 없음'), (diagonal, '직각이 아닌'), (detached_start, '카드에 닿지 않음'),
                     (through_card, '관통'), (crossing, '선 교차 R07 × R29'), (overlap, '선 겹침 R35 × R36'), (extra_node, '승인 개수')]
        for mutation, expected in mutations:
            with self.subTest(mutation=mutation.__name__):
                data = copy.deepcopy(BASE)
                mutation(data)
                problems = validate(data)
                self.assertTrue(any(expected in p for p in problems), f'{mutation.__name__}: {problems}')


if __name__ == '__main__':
    unittest.main()
