import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { endpoint, httpOutputs, requirements } from './apiTeachingData';
import { gitComparison, prompts, validatorCases } from './storyEvidence';
import { draftPrefix, formatProbability, temperatureCandidates, temperatureProbabilities, tokenRun } from './simulationV05';
import { contextLength, evidenceOutput, evidenceTable, gitContext } from './visualDataV07';
import { Segment } from './B32VisualControlsV08';
import { Choice, ExchangeBand, Inline, Sample, VisualCard, VisualFrame } from './B32VisualPartsV07';
import type { Lens } from './parseLearningV07';

type Reply = { model: string; choices: [{ message: { content: string }; finish_reason: string }]; usage: Record<string, number> };
export const reply = JSON.parse(evidenceOutput('S4-7').split('\n').slice(1).join('\n')) as Reply;
export const drafts = evidenceOutput('S5-1');
export const pr = drafts.split('=== 검토용 초안: PR ===\n')[1].split('\n=== 끝:')[0];

export const verification = {
  commit: ['Python이 다시 검사 · 장면 12', 'Python이 다시 검사 · 장면 12 · 50자 권장: 검사하지 않음',
    '사람이 확인 · 장면 13', '프롬프트에 없음', '검사하지 않음'],
  pr: ['Python이 다시 검사 · 장면 12', 'Python이 다시 검사 · 장면 12', 'Python이 다시 검사 · 장면 12',
    '사람이 확인 · 장면 13', 'Python이 다시 검사 · 장면 12', '사람이 확인 · 장면 13'],
};

export function PromptRules({ reviewChecks = false }: { reviewChecks?: boolean }) {
  const [kind, setKind] = useState<'commit' | 'pr'>('commit');
  const [index, setIndex] = useState(0);
  const options = reviewChecks && kind === 'pr'
    ? [...requirements.pr, { label: '한국어', quote: 'You write a pull request draft in Korean.' }]
    : requirements[kind];
  const rule = options[index];
  const prompt = prompts[kind].trim();
  const start = rule.quote ? prompt.indexOf(rule.quote) : -1;
  const title = kind === 'commit' ? 'COMMIT_SYSTEM' : 'PR_SYSTEM';
  const highlighted = reviewChecks ? '프롬프트에서 짝 문장을 강조했다.' : '프롬프트에서 해당 부분을 강조했습니다.';
  const unmatched = reviewChecks ? '대응 문장을 찾지 못했다' : '대응 문장 미확인';
  return <>
    {reviewChecks ? <Segment label="작성 규칙" labels={['커밋', 'PR']} selected={kind === 'commit' ? 0 : 1}
      onSelect={value => { setKind(value === 0 ? 'commit' : 'pr'); setIndex(0); }}/>
      : <Choice label="작성 규칙" options={[{ value: 'commit', label: '커밋' }, { value: 'pr', label: 'PR' }]} value={kind}
      onChange={value => { setKind(value); setIndex(0); }}/>}
    <div className="v07-cards">
      <VisualCard title={reviewChecks ? '미션 요구사항' : '공식 요구사항'}>
        {reviewChecks ? <ul className="v08-rules">{options.map(({ label }, i) => <li key={label}>
          <button type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{label}</button>
          <small>{verification[kind][i]}</small>
        </li>)}</ul> : <Choice label="강조할 요구사항" options={options.map(({ label }, value) => ({ label, value }))}
          value={index} onChange={setIndex}/>}
        <p aria-live="polite">{rule.note || (start >= 0 ? highlighted : unmatched)}</p>
      </VisualCard>
      <VisualCard title={reviewChecks ? `system 프롬프트 · ${title}` : title} tone="python"><Sample>{start < 0 ? prompt :
        <>{prompt.slice(0, start)}<mark>{rule.quote}</mark>{prompt.slice(start + rule.quote.length)}</>}</Sample>
        {reviewChecks && <p>user 메시지 = 장면 4의 Git 문맥 · 사람이 쓴 말이 아님</p>}
      </VisualCard>
    </div>
  </>;
}

export function RequestLayers({ lens }: { lens: Lens }) {
  const check = evidenceOutput('S4-4').split('===== 3. 확인 =====')[1].trim().split('\n').slice(0, 2);
  const systemPreview = prompts.commit.trim().split(/(?<=[.!?])\s+/)[0];
  return <>
    <VisualCard title="API의 약속 · 키 이름과 구조" tone="ai" selected={lens === 'ai'}>
      <code>{'{ "model": …, "messages": ['}</code>
      <div className="v07-request-messages">
        <VisualCard title="system · 원하는 글의 형식" tone="python"><code>{'{ "role": "system", "content":'}</code>
          <Sample>{systemPreview + ' …'}</Sample><code>{'},'}</code></VisualCard>
        <VisualCard title={`user · Git 문맥 ${contextLength}자`} tone="python" selected={lens === 'git'}>
          <code>{'{ "role": "user", "content":'}</code>
          <Sample>{gitContext.split('\n').filter(Boolean).slice(0, 2).join('\n') + '\n…'}</Sample><code>{'}'}</code></VisualCard>
      </div>
      <code>{'] }'}</code>
    </VisualCard>
    <p data-emphasis={lens === 'python' || undefined}>Python 딕셔너리 → <code>json.dumps(…, ensure_ascii=False)</code> → JSON 글 → UTF-8 바이트</p>
    <p><small>Lab 06 재현 · {check.join(' · ')}</small></p>
  </>;
}

export function ParameterKeys() {
  const [index, setIndex] = useState(0);
  const cases = evidenceOutput('S4-5').trim().split('\n').map(line => line.split(/\s+→\s+/));
  return <>
    <Choice label="명령줄 옵션 사례" options={cases.map(([label], value) => ({ label, value }))} value={index} onChange={setIndex}/>
    <VisualCard title={index === 2 ? '보내지 않음 · 요청 0회' : '요청 JSON 키'} tone={index === 2 ? undefined : 'python'}>
      <p aria-live="polite"><code>{cases[index][1]}</code></p>
    </VisualCard>
    <p><code>model</code>은 유효한 요청에 필요합니다. <code>--model</code> 또는 환경변수로 정합니다.</p>
    <p>0~2 · 1~8192는 B3-2가 정한 검사 범위 · 코디세이 모델의 파라미터 지원 미확인</p>
  </>;
}

export function Temperature({ labels = {
  zeroValue: '0 · 극한',
  zeroExplanation: '0의 극한 · 가장 높은 후보에 선택이 모입니다.',
  badge: '교육용 확률 · 점선은 1.0 기준 · 공급자의 지원·계산 방식 미확인',
} }: { labels?: { sliderHint?: string; zeroValue: string; zeroExplanation: string; badge: string } }) {
  const [temperature, setTemperature] = useState(1);
  const candidates = temperatureCandidates(evidenceTable('S4-5a')).commit;
  const probabilities = temperatureProbabilities(candidates.map(candidate => candidate.probability), temperature);
  const valueText = temperature === 0 ? labels.zeroValue : temperature.toFixed(1);
  return <>
    <label className="v07-slider">temperature <output>{valueText}</output>
      <input type="range" aria-label="temperature" min={0} max={2} step={0.1} value={temperature}
        aria-valuetext={valueText} onChange={event => setTemperature(event.target.valueAsNumber)}/></label>
    {labels.sliderHint && <p>{labels.sliderHint}</p>}
    <Choice label="Temperature 대표값" options={[{ value: 0, label: '0에 가까워지면' }, ...[0.2, 1, 2].map(value => ({ value, label: value.toFixed(1) }))]}
      value={temperature} onChange={setTemperature}/>
    <ul className="v07-probabilities" aria-label="후보별 선택 확률" aria-live="polite">{candidates.map(({ label, probability }, index) =>
      <li key={label}><span>{label}</span><strong>{formatProbability(probabilities[index])}</strong>
        <div aria-hidden="true"><span style={{ width: `${probabilities[index] * 100}%` }}/><i style={{ left: `${probability * 100}%` }}/></div></li>)}</ul>
    {temperature === 0 && <p>{labels.zeroExplanation}</p>}
    <p><small>{labels.badge}</small></p>
  </>;
}

export function MaxTokens({ labels = {
  slider: '생성 한도',
  result: '검증 결과 · R12',
  badge: '교육용 단위 · 실제 토큰 수와 다름 · 공급자 지원 미확인',
} }: { labels?: { slider: string; sliderHint?: string; result: string; badge: string } }) {
  const [limit, setLimit] = useState(20);
  const [step, setStep] = useState<number | null>(null);
  const run = tokenRun(limit, false);
  useEffect(() => {
    if (step === null) return;
    const timer = window.setTimeout(() => setStep(step + 1 < run.visibleUnits ? step + 1 : null), 40);
    return () => window.clearTimeout(timer);
  }, [step, run.visibleUnits]);
  function changeLimit(value: number) {
    setLimit(value);
    setStep(null);
  }
  const count = step ?? run.visibleUnits;
  return <>
    <label className="v07-slider">{labels.slider} <output>{limit} 교육용 단위</output>
      <input type="range" aria-label={labels.slider} value={limit} min={1} max={80}
        aria-valuetext={limit + ' 교육용 단위'} onChange={event => changeLimit(event.target.valueAsNumber)}/></label>
    {labels.sliderHint && <p>{labels.sliderHint}</p>}
    <div className="v07-actions"><Choice label="한도 대표값" options={[20, 48, 52, 80].map(value => ({ value, label: String(value) }))}
      value={limit} onChange={changeLimit}/>
      <button type="button" onClick={() => setStep(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : 0)}>생성 시작</button></div>
    <div className="v07-cards">
      <VisualCard title="생성 초안" tone="ai"><Sample>{draftPrefix(count) || '생성 중…'}</Sample></VisualCard>
      <VisualCard title="생성 상태와 Python 검증" tone="python"><dl className="v07-compact-dl">
        <div><dt>만들어진 단위</dt><dd>{count} / {limit}</dd></div>
        <div><dt>생성 상태</dt><dd>{step !== null ? '생성 중' : run.complete ? '답변 완성' : '한도 도달'}</dd></div>
        <div><dt>{labels.result}</dt><dd role="status">{step !== null ? '생성 중' : run.result.result === 'pass' ? '통과 · How to Test를 정해진 문구로 교체' : run.result.message}</dd></div>
      </dl></VisualCard>
    </div>
    <p><small>{labels.badge}</small></p>
  </>;
}

export function ApiRequest({ sideHref, requestLabels = false, sideLabel }: { sideHref?: string; requestLabels?: boolean; sideLabel?: string }) {
  return <>
    <ExchangeBand direction="request">{requestLabels
      ? '전송 단계에 오면 한 번 시도 · 보내기 직전에 횟수 +1(시도 횟수) · 실패해도 다시 보내지 않음 · 대기 제한 30초'
      : 'HTTPS · 암호화된 연결'}</ExchangeBand>
    <div className="v07-cards v07-three">
      <VisualCard title="01 · URL과 메서드" tone="python"><code>POST {endpoint}</code>
        {requestLabels && <p>🔒 HTTPS · 암호화된 연결</p>}</VisualCard>
      <VisualCard title={requestLabels ? '02 · 헤더 · 인증과 본문 형식' : '02 · 인증 헤더'}><code>Authorization: Bearer ••••<br/>Content-Type: application/json</code>
        {requestLabels ? <p>API 키 = 서비스가 요청을 인증할 때 쓰는 값 · 환경변수 <code>CODYSSEY_API_KEY</code>에서 읽음</p>
          : <p>환경변수 <code>CODYSSEY_API_KEY</code>에서 읽은 키</p>}</VisualCard>
      <VisualCard title="03 · JSON 본문" tone="ai"><code>{`{"model": "${reply.model}", "messages": [ … ]}`}</code>{requestLabels ? <details><summary>장면 6의 JSON</summary><Sample>{evidenceOutput('S4-4').split('===== 3. 확인 =====')[0].trim()}</Sample></details>
        : <p>앞 단계의 요청 JSON</p>}</VisualCard>
    </div>
    <p>{requestLabels ? '키는 헤더에만 · Git 문맥 · 본문 · 화면 출력에 없음'
      : '키는 헤더에만 · 보내기 전 거부: HTTP 주소, 사용자 정보나 쿼리가 있는 주소'}</p>
    <p>{requestLabels ? '이 미션에서 만든 것: 요청을 보내는 클라이언트(요청을 처리하는 서버가 아님)' : '우리가 만든 것: 외부 API를 이용하는 클라이언트'}
      {sideHref && <> · <Link to={sideHref}>{sideLabel ?? (requestLabels ? 'REST 일반론과 CRUD → Side Quest B' : 'REST 설계 원리 · Side Quest B')}</Link></>}</p>
  </>;
}

const httpCases = [
  { label: '200 응답', state: '200', handled: '정상 응답', detail: '응답 JSON을 읽습니다.' },
  { label: '400 오류', state: '400', handled: 'HTTPError', detail: 'AI API 응답 오류 (HTTP 400)' },
  { label: '401·403 인증·권한', state: '401·403', handled: 'HTTPError', detail: httpOutputs[0][1] },
  { label: '연결 실패·시간 초과', state: '상태 코드 없음', handled: 'URLError·시간 초과', detail: httpOutputs[2][1] },
];
export function HttpOutcomes() {
  const [index, setIndex] = useState(0);
  const item = httpCases[index];
  return <>
    <Choice label="HTTP 응답 사례" options={httpCases.map(({ label }, value) => ({ value, label }))} value={index} onChange={setIndex}/>
    <ExchangeBand direction="response" broken={index === 3}>
      {index === 3 ? '응답 없음' : '응답을 보낸 HTTP 서버가 상태 코드를 넣음'} · <strong>{item.state}</strong>
    </ExchangeBand>
    <p role="status"><code>{item.handled}</code> · {item.detail} · 요청 1회 · 재시도 없음</p>
    {index === 1 && <p>실제 · 2026-11-25 · 첫 실행의 400 응답 본문은 HTML이었습니다. 키를 다시 입력한 다음에는 200을 받았습니다.</p>}
  </>;
}

export function ResponsePath({ errorBranches = false }: { errorBranches?: boolean }) {
  const { message, finish_reason } = reply.choices[0];
  return <>
    <ExchangeBand direction="response">응답 JSON</ExchangeBand>
    <p className="v07-callout">{errorBranches ? '최소 연결 테스트 응답 · 초안 요청의 응답이 아님'
      : '실제 · 최소 연결 테스트(“안녕하세요”) 응답 · 커밋·PR 초안 요청의 응답이 아님'}</p>
    <VisualCard title="API가 정한 JSON 구조" tone="ai">
      <ol className="v07-path-code">{['choices', '[0]', 'message', 'content'].map(piece => <li key={piece}><code>{piece}</code></li>)}</ol>
      <Sample label="응답 JSON 발췌">{JSON.stringify({ choices: [{ message: { content: message.content }, finish_reason }], usage: reply.usage }, null, 2)}</Sample>
    </VisualCard>
    {errorBranches ? <ul><li>JSON 구조 = API가 정함</li><li>content 안의 글 = 프로그램이 system 프롬프트로 요청한 형식</li></ul>
      : <p><code>data["choices"][0]["message"]["content"]</code> · content 안의 글 형식은 system으로 부탁합니다.</p>}
    {errorBranches && <ul className="v08-errors">
      <li>JSON이 아님 → 오류: AI API 응답이 올바른 JSON이 아닙니다.</li>
      <li>글이 없음 · 빈 글 → 오류: AI API 응답에 텍스트가 없습니다.</li>
    </ul>}
    <p><small>B3-2는 <code>usage</code>와 <code>finish_reason</code>{errorBranches ? '을 읽지 않는다.' : '을 읽지 않습니다.'}</small></p>
  </>;
}

const verdicts = [
  { label: '① 200·통과', http: '200', check: '검증 통과 · PR How to Test 교체', output: 'PR 초안', error: 'AI API 요청 횟수: 1', exit: 0, source: '실제 PR 출력 · 2026-11-25' },
  { label: '② 200·검증 실패', http: '200', check: validatorCases.find(item => item.id === 'P2')!.outcome, output: '없음', error: '오류: PR 필수 섹션 누락', exit: 1, source: '재현 · R9 P2 검증기 판정' },
  { label: '③ 400', http: '400', check: '검증 단계에 도달하지 않음', output: '없음', error: '오류: AI API 응답 오류 (HTTP 400).', exit: 1, source: '실제 400 기록 · 2026-11-25' },
  { label: '④ 응답 없음', http: '상태 코드 없음', check: '검증 단계에 도달하지 않음', output: '없음', error: '네트워크 연결에 실패', exit: 1, source: '구현 · 네트워크 오류 분기' },
];
export function Verdict({ title }: { title: string }) {
  const [index, setIndex] = useState(1);
  const item = verdicts[index];
  const caption = index < 2 ? '수업용 구성 시나리오' : index === 2 ? '실제 기록' : '구현';
  return <VisualFrame visual="sim:verdict" title={title} caption={caption}>
    <Choice label="검증 시나리오" options={verdicts.map(({ label }, value) => ({ value, label }))} value={index} onChange={setIndex}/>
    <dl className="v07-verdict" data-visual-result aria-live="polite">
      <dt>HTTP 상태 코드</dt><dd><strong>{item.http}</strong> <small>{index < 2 ? '구성 · 응답 성공을 가정' : item.source}</small></dd>
      <dt>검증 · 후처리</dt><dd>{item.check} <small>{index < 2 ? item.source : '구현 · 응답 처리'}</small></dd>
      <dt>프로그램 종료</dt><dd><strong>종료 코드 {item.exit}</strong> · 요청 1회 · <code>stdout</code> {item.output} · <code>stderr</code> {item.error}
        {' '}<small>구현 · {item.exit ? '실패 시 재시도 없음' : '성공 시 0'}</small></dd>
    </dl>
  </VisualFrame>;
}

export function DraftVsDiff({ lens, labels = {
  why: 'diff에 없는 이유 · AI의 추측',
  how: '프로그램이 넣은 문구',
  review: '내용 확인',
} }: { lens: Lens; labels?: { why: string; how: string; review: string } }) {
  const diff = gitComparison.before.diff.split('\n').filter(line => /^@@|^\+(?!\+\+)/.test(line)).join('\n');
  const commit = drafts.split('=== 검토용 초안: PR ===')[0].split('\n').find(line => line.startsWith('README.md 마지막에'))!;
  const why = pr.split('\n').find(line => line.startsWith('- AI가'))!;
  const how = pr.split('\n').find(line => line.startsWith('- 실행 권장:'))!;
  return <>
    <div className="v07-cards">
      <VisualCard title="실제 변경 · git diff" tone="git" selected={lens === 'git'}><Sample>{diff}</Sample></VisualCard>
      <VisualCard title="실제 초안 · 세 문장" tone="ai">
        <p>← <strong>diff에 근거 있음</strong> · {commit}</p>
        <p data-emphasis={lens === 'ai' || undefined}><strong>{labels.why}</strong> · {why}</p>
        <p><strong>{labels.how}</strong> · <Inline>{how.slice(2)}</Inline></p>
      </VisualCard>
    </div>
    <p>사람이 하는 일 · {labels.review} → 고치기 → git commit → push → PR 등록</p>
  </>;
}
