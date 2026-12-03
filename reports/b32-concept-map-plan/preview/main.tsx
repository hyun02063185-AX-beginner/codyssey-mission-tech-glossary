// B3-2 concept map Phase A review preview. Reuses the shared engine read-only; nothing here is
// registered in the site router or the learning-material list.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import '../../../src/styles.css';
import '../../../src/repair.css';
import { MissionConceptMapEngine } from '../../../src/missionConceptMap/MissionConceptMap';
import { applyAccentTheme, storedAccentTheme } from '../../../src/accentTheme';
import { conceptPath, data, navigation } from './navigation';
import './preview.css';

function OutsidePreview() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const back = params.get('b32-map');
  return <main className="b32-preview-outside"><h1>검토용 시안 밖의 경로</h1>
    <p>정식 서비스에서는 이 링크가 <code>#{location.pathname}{location.search}</code>로 이동합니다. 시안에는 지도만 들어 있습니다.</p>
    {back !== null && <p>용어사전 화면에는 <code>b32-map</code> 복귀 안내가 붙어 <Link to={navigation.conceptHref(back)}>지도의 같은 선택으로 돌아갑니다</Link>.</p>}
    <p><Link to={conceptPath}>개념지도 시안 처음으로</Link></p></main>;
}

// Same theme start-up as the site (src/accentTheme.ts): the saved accent theme sets data-accent-theme.
applyAccentTheme(storedAccentTheme());

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><Routes>
  <Route path={conceptPath} element={<div className="b32-concept-map"><p className="b32-preview-banner">검토용 시안 · 공개 경로 아님 · Phase A</p><MissionConceptMapEngine data={data} navigation={navigation} /></div>} />
  <Route path="*" element={<OutsidePreview />} />
</Routes></HashRouter></StrictMode>);
