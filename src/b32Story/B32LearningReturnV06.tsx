import { Link, useLocation } from 'react-router-dom';
import { termReturnV06 } from './routeV06';

export default function B32LearningReturnV06() {
  const target = termReturnV06(useLocation().search);
  if (!target) return null;
  return <nav className="b61-story-return" aria-label={target.kind === 'lab' ? 'B3-2 Lab으로 복귀' : 'B3-2 학습으로 복귀'}>
    <Link to={target.href}>{target.kind === 'lab' ? '← B3-2 Lab의 이전 화면으로 돌아가기' : '← B3-2 학습으로 돌아가기'}</Link>
  </nav>;
}
