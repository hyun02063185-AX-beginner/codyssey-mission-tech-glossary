import { gitCases, httpCases } from './visualCasesV08';
import { Segment } from './B32VisualControlsV08';

const gitRules = ['종료 코드 0 → stdout을 결과로 씀 · stderr는 보지 않음',
  '0이 아님 → stderr 글로 오류를 알리고 그 자리에서 멈춤(stderr가 비면 기본 문구)'];
const httpRules = ['오류 상태가 아님 → 본문을 읽음', '401 · 403 → 인증 또는 권한 오류',
  '그 밖의 오류 상태 → AI API 응답 오류 (HTTP n)', '응답 없음 → 네트워크 연결에 실패'];

function Judge({ rules, active, tone }: { rules: string[]; active: number; tone: string }) {
  return <section className="judge"><h3 className="jt">Python의 판정</h3>
    {rules.map((rule, index) => <div key={rule} className={'rule' + (active === index ? ' on ' + tone : '')}>{rule}</div>)}
  </section>;
}

type ChannelProps = { index: number; compact?: boolean };

function GitChannel({ index, compact }: ChannelProps) {
  const item = gitCases[index];
  const pipes = [['stdout 통로 · 일반 출력', item.out], ['stderr 통로 · 오류 · 진단 출력', item.err]];
  return <>
    <div className="chan git" data-dir="right" data-case={index + 1}>
      <div className="src node" data-tone="git"><span className="t">Git 프로세스</span><span className="d">{item.cmd}</span></div>
      <div className="lanes">
        <div className="rowlbl r1">① 먼저 보는 값 · 성공 여부</div>
        <div className="lane exit">
          <span className="os">운영체제</span><span className="line dashed" aria-hidden="true"/>
          <span className={'pill ' + item.tone}>종료 코드 {item.code} · 끝난 상태를 알리는 숫자</span>
          <span className="cap">Git이 끝날 때 남김 · 운영체제가 따로 전달(파이프 아님)</span>
        </div>
        <div className="sep">다른 길</div>
        <div className="rowlbl r2">② 그다음 쓰는 내용 · stdout 또는 stderr</div>
        {pipes.map(([name, value]) => <div key={name} className="lane">
          <span className="pname">{name}</span><span className="line" aria-hidden="true"/><code className="pill">{value}</code>
        </div>)}
      </div>
      <Judge rules={gitRules} active={item.rule} tone={item.tone}/>
    </div>
    {!compact && <p className={'result ' + item.tone} aria-live="polite" aria-atomic="true"><strong>{item.label}</strong> · {item.next}</p>}
    {compact && <p className="source">출처 · {item.src} · 길 그림: 개념도</p>}
  </>;
}

function HttpChannel({ index, compact }: ChannelProps) {
  const item = httpCases[index];
  const labelsInEnvelope = compact && item.status !== null;
  const statusLabel = <div className="rowlbl r1">① 먼저 보는 값 · 성공 여부</div>;
  const bodyLabel = <div className="rowlbl r2">② 성공일 때만 읽는 내용</div>;
  const statusRow = <div className="cell head">
    <span className="k">상태 줄</span><span className={'pill ' + item.tone}>상태 코드 {item.status}</span>
    <span className="cap">서버가 응답에 넣은 값</span>
  </div>;
  const bodyRow = <div className="cell body"><span className="k">응답 본문</span><code className="pill">{item.body}</code></div>;
  return <>
    <div className="chan http" data-dir="left" data-case={index + 1}>
      <Judge rules={httpRules} active={item.rule} tone={item.tone}/>
      <div className="lanes">
        {!labelsInEnvelope && <>{statusLabel}{bodyLabel}</>}
        <div className="envwrap">{item.status === null
          ? <div className="broken">
            <span className="line" aria-hidden="true"/><span className="x" aria-hidden="true">✕</span><span className="line" aria-hidden="true"/>
            <span className="cap">응답 없음 · 상태 코드도 없음 (연결 실패 · 응답 전에 30초 대기 초과)</span>
          </div>
          : <><div className="envelope">
            <span className="envlbl">응답 한 통</span>
            {labelsInEnvelope ? <>
              <div className="v08-response-row">{statusLabel}{statusRow}</div>
              <div className="v08-response-row">{bodyLabel}{bodyRow}</div>
            </> : <>{statusRow}{bodyRow}</>}
          </div><span className="flowarrow" aria-hidden="true">◀━━</span></>}
        </div>
      </div>
      <div className="src node" data-tone="ai"><span className="t">외부 AI 서비스(서버)</span><span className="d">요청을 받아 처리</span></div>
    </div>
    {!compact && <p className={'result ' + item.tone} aria-live="polite" aria-atomic="true"><strong>{item.label}</strong> · {item.next}</p>}
    {compact && <p className="source">출처 · {item.src} · 길 그림: 개념도</p>}
  </>;
}

export function ChannelSimulation({ kind, index, select }: {
  kind: 'git' | 'http'; index: number; select: (index: number) => void;
}) {
  const cases = kind === 'git' ? gitCases : httpCases;
  return <>
    <Segment label="사례" labels={cases.map(item => item.label)} selected={index} onSelect={select}/>
    {kind === 'git' ? <GitChannel index={index}/> : <HttpChannel index={index}/>}
  </>;
}

export function ChannelComparison() {
  return <div className="v08-compare" aria-label="두 판정 방식 비교">
    <section><h4>장면 3 · Git 실행 결과 (Git → Python, 오른쪽 방향)</h4><GitChannel index={0} compact/></section>
    <section><h4>장면 10 · HTTP 응답 (외부 AI → Python, 왼쪽 방향)</h4><HttpChannel index={0} compact/></section>
  </div>;
}
