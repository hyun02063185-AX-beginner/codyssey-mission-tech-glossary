import json, re
from pathlib import Path
from webtoon_publication import approved_webtoons

ROOT=Path(__file__).resolve().parents[1]; CUR=ROOT/'data/curated'; OUT=ROOT/'src/data/generated'; TERMS=ROOT/'content/terms'; WEB=ROOT/'content/webtoons'; IMAGE_DIR=ROOT/'public/webtoons'; OPENBOOK=ROOT/'content/peer-review/main-m01-openbook.yaml'; REGISTRY=ROOT/'data/knowledge-maps/map-registry.json'; CLASSIFICATIONS=ROOT/'data/knowledge-maps/atlas/term-field-classification.json'; MISSION_ROUTING=ROOT/'data/knowledge-maps/atlas/mission-map-routing.json'; CONNECTIONS=CUR/'concept-connections-v1.json'
def detail_path(term_id): return ROOT/'content/readme-term.md' if term_id=='readme' else TERMS/f'{term_id}.md'
def prose(text):
    """본문 절은 화면에서 평문으로 렌더링된다. 마크다운의 inline code 백틱이 글자로
    그대로 보이므로 걷어낸다. 원본 마크다운은 그대로 두어 되돌릴 수 있게 한다.
    코드 블록(`코드 예`)에는 적용하지 않는다 — 그쪽은 <pre> 로 나간다."""
    # Plain-text consumers get the alternative explanation; richSections retain
    # the original Markdown so only the web renderer embeds registered assets.
    text = re.sub(r'!\[([^\]]*)\]\([^)]+\)', r'\1', text)
    text = re.sub(r'`([^`\n]*)`', r'\1', text)
    return text.replace('`', '')  # 짝이 맞지 않는 백틱도 화면에는 글자로 보인다
def sections(path):
    if not path.exists(): return {}
    text=path.read_text(encoding='utf-8'); found=re.split(r'^## ', text, flags=re.M)[1:]; out={}
    for part in found:
        title,_,body=part.partition('\n'); out[title.strip()]=body.strip()
    return out
def main():
    master=json.loads((CUR/'glossary-master-v0.1.yaml').read_text(encoding='utf-8'))['terms']; mission_map=json.loads((CUR/'mission-term-map-v0.1.yaml').read_text(encoding='utf-8'))['missions']; pilots=[]
    pilots=approved_webtoons(ROOT,{term['id'] for term in master})
    for t in master:
        s=sections(detail_path(t['id'])); related=[line.removeprefix('- ').strip().strip('`') for line in s.get('관련 용어','').splitlines() if line.startswith('- ')]
        rich_sections = [{'heading': heading, 'body': s[heading]} for heading in ['한 줄 설명','쉽게 설명하면','정확한 설명','EC2 Key Pair와 SSH 접속의 관계','서버를 믿는 키와 나를 증명하는 키는 다릅니다','코드 예','개인키를 GitHub에 올리거나 공유하면 안 되는 이유','왜 `/16`, `/24`, `/32`를 서로 다르게 쓸까','`0.0.0.0/0`과 `/32`의 차이','전체 주소 개수와 AWS에서 쓸 수 있는 개수','흔한 오해','이 미션에서는 왜 필요한가','동료평가 질문'] if heading in s] if t['id'] in {'ssh-key','cidr'} else []
        t.update({'termKo':t.pop('term_ko'),'termEn':t.pop('term_en'),'missionRefs':[dict(r,context=prose(r.get('context') or '')) for r in t.pop('mission_refs')],'relatedTerms':t.pop('related_terms'),'contentStatus':t.pop('content_status'),'hasDetailedContent':bool(s),'hasWebtoon':any(x['termId']==t['id'] or any(link['termId']==t['id'] for link in x['relatedTerms']) for x in pilots),'summary':prose(s.get('한 줄 설명','')),'easyExplanation':prose(s.get('쉽게 설명하면','')),'technicalExplanation':prose(s.get('정확한 설명','')),'howItWorks':prose(s.get('동작 원리','')),'missionContext':prose(s.get('이 미션에서는 왜 필요한가','')),'codeExample':re.sub(r'^```[a-zA-Z]*\s*\n|\n```\s*$','',s.get('코드 예','')),'limitationsOrEdgeCases':prose(s.get('주의할 점 / 경계 조건','')),'detailRelatedTerms':related,'commonMisconceptions':prose(s.get('흔한 오해','')),'comparisons':prose(s.get('비슷한 개념과의 차이','')),'peerReviewQuestions':prose(s.get('동료평가 질문','')),'richSections':rich_sections})
        if t['id'] in {'erd', 'foreign-key', 'join', 'primary-key', 'inner-join', 'left-join', 'dom', 'event-handler', 'generator', 'public-ip', 'private-ip', 'packet', 'responsive-web-design', 'browser-rendering', 'tcp', 'http', 'deadlock', 'watchdog', 'futex'}:
            # Preserve source order and every authored section. Related terms
            # already have their own validated-link renderer in RichTerm.
            t['richSections'] = [{'heading': heading, 'body': body} for heading, body in s.items() if heading != '관련 용어']
    openbook=json.loads(OPENBOOK.read_text(encoding='utf-8')); connections=json.loads(CONNECTIONS.read_text(encoding='utf-8')); ids={x['id'] for x in master}; assert len(ids)==len(master); assert all(r['source_status'] in {'direct','required','related'} for x in master for r in x['missionRefs']); assert all(x['termId'] is None or x['termId'] in ids for x in pilots); assert all(x in ids for x in openbook['quick_terms']); assert all(x in ids for r in openbook['requirements'] for x in r['term_refs'])
    assert connections['schemaVersion']=='1.0' and connections['artifactType']=='curated-concept-connections'
    connection_ids=[item['id'] for item in connections['connections']]; assert len(connection_ids)==len(set(connection_ids)) and len(connection_ids)>0
    for connection in connections['connections']:
        assert connection['status']=='PUBLISHED' and all(connection.get(field) for field in ('title','type','question','summary','terms','sections','misconceptions','missionLinks'))
        assert len(connection['terms'])==len(set(connection['terms'])) and all(term_id in ids for term_id in connection['terms'])
        node_ids={node['id'] for node in connection['diagram']['nodes']}; assert len(node_ids)==len(connection['diagram']['nodes'])
        assert all((node.get('termId') in ids if node.get('termId') else node.get('label')) for node in connection['diagram']['nodes'])
        assert all(edge['from'] in node_ids and edge['to'] in node_ids and edge['label'] for edge in connection['diagram']['edges'])
    quick_context=openbook.get('quick_term_context',{}); required_context_fields={'quick_explanation','mission_relevance','screen_check','code_check','peer_question','common_trap','aliases'}; assert len(openbook['quick_terms'])==23; assert set(quick_context)==set(openbook['quick_terms'])
    for term_id, item in quick_context.items():
        assert set(item)==required_context_fields, f'{term_id}: unexpected quick context fields'; assert all(item[field] for field in required_context_fields-{'aliases'}), f'{term_id}: blank quick context field'
        normalized_aliases=[re.sub(r'[\s_-]+','',alias).lower() for alias in item['aliases']]; assert all(item['aliases']) and len(normalized_aliases)==len(set(normalized_aliases)), f'{term_id}: duplicate or blank alias'
    banned_placeholders={'미션에서 확인된 기술용어입니다.','코디세이 미션에서 반복해 쓰이는 핵심 개념입니다.','중요한 기술용어입니다.'}; assert not any(value in banned_placeholders for item in quick_context.values() for value in item.values() if isinstance(value,str))
    for term_id in openbook['quick_terms']:
        detail=sections(detail_path(term_id)); assert all(detail.get(field,'').strip() for field in {'한 줄 설명','쉽게 설명하면','정확한 설명','이 미션에서는 왜 필요한가','동료평가 질문'}), f'{term_id}: incomplete detailed content'
    registry=json.loads(REGISTRY.read_text(encoding='utf-8')); field_counts={};
    for item in json.loads(CLASSIFICATIONS.read_text(encoding='utf-8'))['classifications']: field_counts[item['primaryField']]=field_counts.get(item['primaryField'],0)+1
    generated_maps=[]; OUT.mkdir(parents=True,exist_ok=True)
    for entry in registry['maps']:
        generated=dict(entry); generated['fieldTermCount']=field_counts.get(entry['fieldId'],0)
        if entry['status']=='implemented':
            graph=json.loads((ROOT/entry['dataPath']).read_text(encoding='utf-8')); node_ids={node['id'] for node in graph['nodes']}; assert graph['mapId']==entry['mapId']; assert all(node.get('termId') in ids for node in graph['nodes'] if node.get('termId')); assert all(edge['from'] in node_ids and edge['to'] in node_ids for edge in graph['edges'])
            (OUT/f"{entry['mapId']}-knowledge-map.json").write_text(json.dumps(graph,ensure_ascii=False),encoding='utf-8'); generated['nodeCount']=len(graph['nodes']); generated['termIds']=[node['termId'] for node in graph['nodes'] if node.get('termId')]; generated['overlays']=[]
            for overlay_path in entry['overlayPaths']:
                overlay=json.loads((ROOT/overlay_path).read_text(encoding='utf-8')); assert overlay['mapId']==entry['mapId']; assert set(overlay['nodeIds']) <= node_ids; assert all(ref['termId'] in ids for ref in overlay['nodeRefs']); (OUT/f"{entry['mapId']}-overlay-{overlay['missionId']}.json").write_text(json.dumps(overlay,ensure_ascii=False),encoding='utf-8'); generated['overlays'].append({'missionId':overlay['missionId'],'termIds':[ref['termId'] for ref in overlay['nodeRefs']]})
        generated_maps.append(generated)
    routing=json.loads(MISSION_ROUTING.read_text(encoding='utf-8')); assert len(routing['missions'])==len(mission_map)
    (OUT/'glossary.json').write_text(json.dumps(master,ensure_ascii=False),encoding='utf-8'); (OUT/'missions.json').write_text(json.dumps(mission_map,ensure_ascii=False),encoding='utf-8'); (OUT/'webtoons.json').write_text(json.dumps(pilots,ensure_ascii=False),encoding='utf-8'); (OUT/'openbook-main-m01.json').write_text(json.dumps(openbook,ensure_ascii=False),encoding='utf-8'); (OUT/'concept-connections.json').write_text(json.dumps(connections,ensure_ascii=False),encoding='utf-8'); (OUT/'map-registry.json').write_text(json.dumps({'schemaVersion':'1.0','maps':generated_maps},ensure_ascii=False),encoding='utf-8'); (OUT/'mission-map-routing.json').write_text(json.dumps(routing,ensure_ascii=False),encoding='utf-8')
if __name__=='__main__': main()
