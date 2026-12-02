// B4-1 concept map C2 review preview. Reuses the shared engine read-only; nothing here is
// registered in the site router. The only runtime shim is the 'linux' domain label (see README).
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import '../../../src/styles.css';
import '../../../src/repair.css';
import { MissionConceptMapEngine } from '../../../src/missionConceptMap/MissionConceptMap';
import { readMapState, stateParams } from '../../../src/missionConceptMap/conceptMapAdapter';
import { domainLabel } from '../../../src/missionConceptMap/conceptMapTypes';
import type { ConceptMapData } from '../../../src/missionConceptMap/conceptMapTypes';
import type { ConceptMapNavigation } from '../../../src/missionConceptMap/ConceptMapNavigation';
import source from '../../../content/mission-stories/main-m07/concept-map-c2-draft.json';
import './preview.css';

// C3 decision E-5: the shared Domain type has no 'linux'. Preview-only label shim.
(domainLabel as Record<string, string>).linux = 'Linux';

const data = source as unknown as ConceptMapData;
const conceptPath = '/missions/main-M07/story/concepts', storyPath = '/missions/main-M07/story';
const validScene = (value: string | null) => value && /^(1[0-3]|[1-9])$/.test(value) ? value : null;
function mapQuery(query: string) {
  const input = new URLSearchParams(query.slice(0, 2049));
  const result = stateParams(readMapState(data, input).state);
  const origin = validScene(input.get('scene'));
  if (origin) result.set('scene', origin);
  return result.toString();
}
const navigation: ConceptMapNavigation = {
  missionId: 'main-m07', title: data.title, originKey: 'scene', defaultScene: '1', returnKey: 'b41-map',
  origin: validScene, scene: validScene, sceneLabel: id => `장면 ${id}`,
  storyHref: id => `${storyPath}?scene=${id}`,
  conceptHref: query => conceptPath + (mapQuery(query) ? '?' + mapQuery(query) : ''), mapQuery,
  searchPlaceholder: '포트, cron, 권한…', initialFit: true, missionLegend: true,
  help: '위와 왼쪽은 Agent를 안전하게 실행하기 위한 준비(외부 접속 경계·Agent 실행 환경·계정과 권한), 오른쪽은 monitor.sh의 관찰(점검·판정·기록), 오른쪽 아래는 점검을 사람 없이 이어 가는 도구(운영 자동화)입니다. 지도는 기술 사이의 의미 관계이며, 작업 순서는 미션 스토리에서 다룹니다.',
};

function OutsidePreview() {
  const location = useLocation();
  return <main className="b41-preview-outside"><h1>검토용 시안 밖의 경로</h1>
    <p>정식 서비스에서는 이 링크가 <code>#{location.pathname}{location.search}</code>로 이동합니다. 시안에는 지도만 들어 있습니다.</p>
    <p><Link to={conceptPath}>개념지도 시안으로 돌아가기</Link></p></main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><Routes>
  <Route path={conceptPath} element={<div className="b41-concept-map"><p className="b41-preview-banner">검토용 시안 · 공개 경로 아님 · C2</p><MissionConceptMapEngine data={data} navigation={navigation} /></div>} />
  <Route path="*" element={<OutsidePreview />} />
</Routes></HashRouter></StrictMode>);
