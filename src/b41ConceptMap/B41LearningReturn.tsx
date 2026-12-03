import { Link, useLocation } from 'react-router-dom';
import { readMapReturn } from './navigation';
import '../b61Story/storyReturn.css';

export default function B41LearningReturn() {
  const { pathname, search } = useLocation();
  const map = readMapReturn(pathname, search);
  if (!map) return null;
  return <nav className="b61-story-return" aria-label="B4-1 학습으로 복귀">
    <Link to={map.canonical}>← B4-1 개념지도로 돌아가기</Link>
    {map.origin && <Link to={map.origin}>스토리의 이전 화면으로 돌아가기</Link>}
  </nav>;
}
