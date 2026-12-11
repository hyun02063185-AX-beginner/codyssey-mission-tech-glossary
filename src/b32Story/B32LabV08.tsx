import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import B32Lab from './B32Lab';
import B32WhereV07 from './B32WhereV07';
import Markdown from './B32MarkdownV04';
import { learning, labCauses, lensPath } from './learningV08';
import { lessonV05 } from './lessonV05';
import { getLab } from './labContent';
import { hubHref, labBackHref, labHrefV08, labTokenFromHashV08, labTokenV08, readLabV08, storyHref } from './routeV08';
import './b32V07.css';

export default function B32LabV08() {
  const { labId } = useParams();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const { context, canonical, notice } = readLabV08(labId, search, hash);
  const { lens, from } = context;
  const path = lensPath(lens);
  const current = getLab(labId);
  const [recovery, setRecovery] = useState<{ location: string; text: string }>();
  const message = notice || (recovery?.location === canonical ? recovery.text : '');
  useEffect(() => {
    if (notice) setRecovery({ location: canonical, text: notice });
    else setRecovery(previous => previous?.location === canonical ? previous : undefined);
    if (pathname + search + hash !== canonical) navigate(canonical, { replace: true });
  }, [canonical, hash, navigate, notice, pathname, search]);
  const plain = (id?: string, anchor?: string) => labHrefV08(id, { lens }, anchor);
  const same = (anchor: string) => labHrefV08(current?.id, context, anchor);
  function rewrite(href: string) {
    if (!href.startsWith('#')) return;
    if (/^#lab-0[1-9]$/.test(href)) return plain(href.slice(-2));
    if (href === '#실습-정리') return plain('09', href);
    if (/^#(?:results|b|c|a)$/.test(href) && current) return same(href);
    return plain(undefined, href);
  }
  return <div className="v07-lab-shell">
    <B32Lab integratedScreens={lessonV05.screens} edition={{
      indexHeader: <section className="b32-v07 v07-lab-heading"><h2>{learning.practice.title}</h2>
        <p>관점: {path.name} · Practice {path.labs.length}</p><Markdown>{learning.practice.intro}</Markdown>
        <Link to={hubHref(lens)}>학습 허브로</Link></section>,
      practiceHeader: id => {
        const practice = learning.labs.get(id)!;
        const index = path.labs.indexOf(id);
        const causes = labCauses(lens, id);
        return <section className="b32-v07 v07-lab-heading" data-lens={lens}>
          <B32WhereV07 structure={learning} location={practice.location} practice/>
          <p><strong>Practice · {path.name} · Lab {id}{index >= 0 && ` (${index + 1} / ${path.labs.length})`}</strong></p>
          {index < 0 && <p>이 관점의 Practice 목록 밖 Lab</p>}
          {['07', '08'].includes(id) && <p>API 키 필요 · 실제 요청 1회 · 사용량·비용 발생 가능</p>}
          <dl><dt>실행</dt><dd><Markdown>{practice.action}</Markdown></dd>
            <dt>관찰</dt><dd><Markdown>{practice.question}</Markdown></dd>
            {causes.length > 0 && <><dt>원인 이해</dt><dd><ul>{causes.map(cause =>
              <li key={cause}><Link to={storyHref({ lens, id: cause })}>{(learning.units.get(cause) ?? learning.steps.get(cause))!.title}</Link></li>)}</ul></dd></>}
          </dl>
          {id === '01' && causes.length === 0 && <p>준비 Lab</p>}
        </section>;
      },
      returnHref: current && labBackHref(current.id, context),
      returnId: from,
      anchorHref: same,
      termValue: id => labTokenFromHashV08(id, pathname + search + hash) ?? labTokenV08(id, context),
      latestTermValue: id => labTokenFromHashV08(id, window.location.hash.slice(1)),
      navigation: {
        labs: path.labs.map(id => getLab(id)!),
        hubHref: hubHref(lens), href: plain, rewriteMarkdownLink: rewrite,
        resultTermValue: row => labTokenV08(undefined, { lens }, '', row),
        notice: message && <p role="status">{message} <button type="button" onClick={() => setRecovery(undefined)}>안내 닫기</button></p>,
      },
    }}/>
  </div>;
}
