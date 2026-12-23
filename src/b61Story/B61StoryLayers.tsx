import type {Screen} from './content';
export default function B61StoryLayers({kind}:{kind:NonNullable<Screen['html']>}){
  if(kind==='join-result')return <div className="b61-result b61-card"><table><caption>B6-1 실제 결과 · Q05 일부 (전체 26행)</caption><thead><tr><th scope="col">학생</th><th scope="col">수업</th><th scope="col">요일</th></tr></thead><tbody><tr><td>김민준</td><td>중등 수학 기초</td><td>월</td></tr><tr><td>김민준</td><td>중등 영어 독해</td><td>화</td></tr></tbody></table></div>;
  if(kind==='flow')return <ol className="b61-flow" aria-label="질문에서 결과까지"><li><b>질문</b><span>김민준은 어떤 수업을 들을까?</span></li><li><b>SQL</b><span>필요한 열 · 표 · 조건을 적어 요청</span></li><li><b>DBMS</b><span>B6-1에서는 SQLite<br/>문법 확인 → 실행 → 규칙 검사</span></li><li className="is-highlighted"><b>결과 표</b><span>중등 수학 기초 · 중등 영어 독해</span></li></ol>;
  return <div className="b61-html"><p className="b61-example">교육용 예시 · B6-1 데이터로 실행해 확인한 결과</p><ol className="b61-flow"><li><b>요청</b><span>모든 학생의 수강 수업 목록</span></li><li><b>AI 초안 · INNER JOIN</b><span>26행 · 학생 14명<br/>✕ 문태양이 없다</span></li><li><b>구조로 확인</b><span>ERD의 동그라미<br/>= 수강 0건인 학생도 있다</span></li><li className="is-highlighted"><b>LEFT JOIN</b><span>27행 · 학생 15명 ✓</span></li></ol></div>;
}
