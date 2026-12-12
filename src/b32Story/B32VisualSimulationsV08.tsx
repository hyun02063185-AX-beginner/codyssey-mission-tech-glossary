import { gitContext, contextLength } from './visualDataV07';
import { recordedPrLines } from './visualEvidenceV08';
import { Annotated, Arrow, Checks, Segment } from './B32VisualControlsV08';
import {
  contextCases, contextChecks, contextLbl, requestCases, requestGates,
  outputCases, outputChecks, outputLbl, HOWTO_AI,
} from './visualCasesV08';

type SimulationSelection = { index: number; select: (index: number) => void };

const contextLabels = ['① 실제 README 한 줄', '② 가상 .env 변경', '③ 가상 이메일이 섞인 줄'];
const requestLabels = ['① 지정 안 함', '② temperature 0.2 · max_tokens 500 지정', '③ temperature 3 지정'];
const outputLabels = ['① 실제 PR 초안', '② How to Test 없음', '③ “테스트를 통과했습니다”', '④ “검증을 마쳤습니다”'];
const gateResult: Record<string, string> = { ok: '✓ 통과', na: '– 지정 안 함', stop: '✕ 범위 밖' };
const contextSource = gitContext.split(/\n(?=전체 글자 수:)/)[0];

function CheckLegend({ regexLabel = '정규식 · 모양 찾기' }: { regexLabel?: string }) {
  return <span className="legend"><span className="tag regex">{regexLabel}</span>{' '}
    <span className="tag len">글자 수 · 정규식 아님</span></span>;
}

export function ContextCheck({ index, select }: SimulationSelection) {
  const item = contextCases[index];
  return <>
    <Segment label="경우" labels={contextLabels} selected={index} onSelect={select}/>
    <div className="ctx" data-case={index + 1}>
      <section className="col in">
        <h3>입력 <Annotated text={item.tag}/></h3>
        <div className="kv"><span className="k">바뀐 파일 이름</span><span className="fname"><Annotated text={item.fname}/></span></div>
        <div className="kv"><span className="k">추가한 줄</span><pre className="term"><Annotated text={item.line}/></pre></div>
      </section>
      <Arrow/>
      <section className="col">
        <h3>검사 순서 <CheckLegend regexLabel="정규식 · 정해 둔 모양의 글자를 찾는 규칙"/></h3>
        <Checks checks={contextChecks} statuses={item.st} labels={contextLbl} notes={item.note}/>
      </section>
      <Arrow/>
      <section className="col out">
        <h3>결과</h3>
        <Annotated text={item.state}/>
        <pre className="term"><Annotated text={item.term}/></pre>
        <p className="outnote">{item.outnote}</p>
        {index === 0 && <details><summary>Git 문맥 {contextLength}자</summary><pre className="term">{contextSource}</pre></details>}
      </section>
    </div>
    <p className="sr-only" aria-live="polite" aria-atomic="true">{item.live}</p>
  </>;
}

function SettingRow({ name, value, range }: { name: string; value: string | null; range: string }) {
  return <div className={'jrow' + (value === null ? ' absent' : '')}>
    <code className="key">"{name}"</code><span className="slot">{value ?? '넣지 않음 · 서비스 기본 동작'}</span>
    <span className="req opt">선택</span><span className="why">{range} · 지정했을 때만</span>
  </div>;
}

export function RequestJson({ index, select }: SimulationSelection) {
  const item = requestCases[index];
  return <>
    <Segment label="생성 설정" labels={requestLabels} selected={index} onSelect={select}/>
    <div className="rq" data-case={index + 1}>
      <section className="col prep">
        <h3>보내기 전 준비 확인</h3>
        <ol className="gates">{requestGates.map((gate, i) => <li className={'gate ' + item.g[i]} key={gate}>
          <span>{gate}{i === 3 && item.gnote && <small className="gnote">{item.gnote}</small>}</span><b>{gateResult[item.g[i]]}</b>
        </li>)}</ol>
        <p className="gnote">형식과 입력 여부만 봄 · 키가 유효한지는 보내 봐야 앎</p>
      </section>
      <Arrow/>
      <section className="col body">
        <h3>요청 본문(JSON)</h3>
        <div className="layer-legend"><span className="lg api">테두리 · 키 이름 = API가 정한 이름과 구조</span>
          <span className="lg ours">면 = 프로그램이 채운 값</span></div>
        {item.stop ? <div className="state stop">본문을 만들지 않음</div>
          : <div className="json">
            <div className="jrow"><code className="key">"model"</code><span className="slot">gpt-5-mini</span>
              <span className="req must">필수</span><span className="why">환경변수 또는 명령 옵션 · 기본값 없음</span></div>
            <div className="jrow"><code className="key">"messages"</code><span className="req must">필수</span><span className="why">메시지 두 개</span></div>
            <div className="msgs">
              <div className="jrow sub"><code className="key">"role": "system", "content"</code><span className="slot">원하는 글의 규칙</span><span className="from">← 장면 5 규칙</span></div>
              <div className="jrow sub"><code className="key">"role": "user", "content"</code><span className="slot">Git 문맥 {contextLength}자</span><span className="from">← 장면 4 문맥</span></div>
            </div>
            <SettingRow name="temperature" value={item.t} range="0~2"/>
            <SettingRow name="max_tokens" value={item.m} range="1~8192"/>
          </div>}
        <p className="keynote">JSON의 “키”는 값의 이름표이다. 인증에 쓰는 API 키(비밀값)와 다르며, API 키는 본문이 아니라 헤더에 들어간다(장면 7). 두 설정의 원리는 장면 8 · 9에서 본다.</p>
      </section>
      <Arrow/>
      <section className="col out">
        <h3>결과</h3>
        <Annotated text={item.state}/>
        <pre className="term"><Annotated text={item.term}/></pre>
        <p className="outnote">{item.note}</p>
      </section>
    </div>
    <p className="sr-only" aria-live="polite" aria-atomic="true">{item.live}</p>
  </>;
}

export function OutputCheck({ index, select }: SimulationSelection) {
  const item = outputCases[index];
  const tone = item.exit === 0 ? 'ok' : 'stop';
  return <>
    <Segment label="초안" labels={outputLabels} selected={index} onSelect={select}/>
    <div className="layers">
      <span className="ly"><b>{item.http ?? '성공 응답을 받았다고 가정'}</b> · 장면 10</span><span className="ar" aria-hidden="true">›</span>
      <span className={'ly ' + tone}>출력 검증 <b>{item.post ? '통과' : '거부'}</b></span><span className="ar" aria-hidden="true">›</span>
      <span className={'ly ' + tone}>프로그램 종료 코드 <b>{item.exit}</b> · 셸에 남기는 값</span>
      {item.post && <><span className="ar" aria-hidden="true">›</span><span className="ly warn">형식 통과 · <b>사실인지는 사람이 확인</b>(장면 13)</span></>}
    </div>
    <div className="vx" data-case={index + 1}>
      <section className="col draft">
        <h3>AI가 쓴 초안 <Annotated text={item.tag}/></h3>
        <div className="dtext">
          <div className="dseg"><div className="dl">Title<span className="marks">① ② ③</span></div><div className="ln">{recordedPrLines.title}</div></div>
          <div className="dseg"><div className="dl">## Why<span className="marks">① ③ ④</span></div><div className="ln">{recordedPrLines.why}</div></div>
          <div className={'dseg' + (item.extra ? ' flag' : '')}><div className="dl">## What<span className="marks">① ③ ④</span></div>
            <div className="ln">{recordedPrLines.what}</div>{item.extra && <div className="ln"><span className={item.extra.cls}>{item.extra.text}</span></div>}
          </div>
          <div className={'dseg' + (item.howto ? '' : ' missing')}><div className="dl">## How to Test{item.howto && <span className="marks">① ④</span>}</div>
            <div className={'ln' + (item.post ? ' struck' : '')}>{item.howto ? HOWTO_AI : '(이 부분이 없음)'}</div>
          </div>
        </div>
      </section>
      <Arrow/>
      <section className="col">
        <h3>검사 네 가지 <CheckLegend/></h3>
        <Checks checks={outputChecks} statuses={item.st} labels={outputLbl} notes={item.note}/>
        <div className={'post ' + tone}>{item.post ? <><b>통과 → 후처리</b> · How to Test를 AI의 문장 대신{' '}
          <span className="hl-ok">실행 권장 한 줄</span>로 바꿈 · 테스트 기록이 아닌 안내</>
          : <><b>거부</b> · 고치거나 다시 요청하지 않음 · 초안은 출력하지 않음</>}</div>
      </section>
      <Arrow/>
      <section className="col out">
        <h3>터미널 출력 <Annotated text={item.otag}/></h3>
        <div className="olbl">stdout · 초안</div><pre className="term"><Annotated text={item.stdout}/></pre>
        <div className="olbl">stderr · 오류와 요청 횟수</div><pre className="term"><Annotated text={item.stderr}/></pre>
        <div className="exit">프로그램 종료 코드 <span className={'state ' + tone}>{item.exit}</span></div>
        {item.warn && <p className="warn">{item.warn}</p>}
      </section>
    </div>
    <p className="sr-only" aria-live="polite" aria-atomic="true">{item.live}</p>
  </>;
}
