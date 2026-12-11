import { Link, useLocation } from 'react-router-dom';
import { termReturnV08 } from './routeV08';

export default function B32LearningReturnV08() {
  const target = termReturnV08(useLocation().search);
  if (!target) return null;
  return <nav className="b61-story-return" aria-label="B3-2 학습 복귀">
    {target.notice && <p role="status">{target.notice}</p>}
    <Link to={target.href}>{target.kind === 'lab' ? '← B3-2 Lab의 이전 화면으로 돌아가기' : '← B3-2 학습으로 돌아가기'}</Link>
  </nav>;
}
