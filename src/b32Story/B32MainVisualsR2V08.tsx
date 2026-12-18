import { useEffect, useState } from 'react';
import { requirements } from './apiTeachingData';
import { drafts, pr, reply, verification } from './B32VisualAiV07';
import { Segment } from './B32VisualControlsV08';
import { learning } from './learningV08';
import type { Lens } from './parseLearningV08';
import { draftPrefix, formatProbability, temperatureCandidates, temperatureProbabilities, tokenRun } from './simulationV05';
import { gitComparison, prompts } from './storyEvidence';
import { evidenceTable } from './visualDataV07';
import { commitDraft, introDiff, prDraft, recordedPrLines } from './visualEvidenceV08';
import './b32MainVisualsR2V08.css';

const overview = [
  { tone: 'user', detail: 'commit 또는 pr 명령으로 실행' },
  { tone: 'git', actor: 'Python → Git → Python', detail: 'Git 명령을 여섯 번 실행해 저장소와 변경 정보를 받음' },
  { tone: 'python', detail: '보낼 글 한 편을 만들고 검사' },
  { tone: 'python', detail: '규칙 · 문맥 · 설정을 JSON에 담아 HTTPS로 보냄' },
  { tone: 'ai', detail: '글을 만듦 · 안은 볼 수 없어 개념 시뮬레이션으로 봄' },
  { tone: 'python', detail: '성공인지 보고 초안을 꺼냄' },
  { tone: 'python', detail: '형식 검사 · 통과하면 출력' },
  { tone: 'user', detail: '처음 변경과 비교하고, 커밋 · push · PR을 직접 함' },
];

export function OverviewR2() {
  return <div className="b32-main-r2">
    <div className="r2-overview-flow" role="list" aria-label="처리 흐름 일곱 단계">
      {learning.flow.map((stage, i) => <div className="r2-stage" data-flow-stage={stage.id}
        data-tone={overview[i].tone} role="listitem" key={stage.id}>
        <strong>{stage.number !== '—' && stage.number + ' '}{stage.name}</strong>
        <span className="r2-actor">{overview[i].actor ?? stage.actor}</span>
        <span>{overview[i].detail}</span>
      </div>)}
    </div>
    <div className="r2-intro-io">
      <dl className="r2-intro-preview">
        <div><dt>처음의 변경</dt><dd><code>{introDiff.split('\n').find(line => line.length > 1)}</code></dd></div>
        <div><dt>commit 초안</dt><dd><code>{commitDraft.split('\n')[1]}</code></dd></div>
        <div><dt>pr 초안</dt><dd><code>Title: {recordedPrLines.title}</code></dd></div>
      </dl>
      <p className="r2-note">README.md 끝에 추가한 두 줄(빈 줄 · 메모 한 줄) · 커밋하지 않은 같은 변경으로 commit 한 번, pr 한 번 실행</p>
      <p className="r2-note">⑥ 검증 뒤 터미널에 나온 초안 → ⑦ 사람이 읽고 판단 · <code>AI API 요청 횟수: 1</code>은 초안이 아닌 진행 정보</p>
      <details className="r2-intro-details">
        <summary>실제 출력 전체 보기</summary>
        <div className="r2-intro-full">
          <div>
            <h3>처음의 변경</h3>
            <pre className="r2-code" data-output="diff">{' (기존 마지막 줄 …)\n' + introDiff}</pre>
            <h3>commit 초안</h3>
            <pre className="r2-code" data-output="commit">{commitDraft}</pre>
          </div>
          <div><h3>pr 초안</h3><pre className="r2-code" data-output="pr">{prDraft}</pre></div>
        </div>
      </details>
    </div>
  </div>;
}

export function PromptRulesR2() {
  const [kind, setKind] = useState<'commit' | 'pr'>('commit');
  const [index, setIndex] = useState(0);
  const options = kind === 'pr'
    ? [...requirements.pr, { label: '한국어', quote: 'You write a pull request draft in Korean.' }]
    : requirements.commit;
  const rule = options[index];
  const prompt = prompts[kind];
  const start = rule.quote ? prompt.indexOf(rule.quote) : -1;
  const title = kind === 'commit' ? 'COMMIT_SYSTEM' : 'PR_SYSTEM';
  return <div className="b32-main-r2">
    <Segment label="작성 규칙" labels={['커밋', 'PR']} selected={kind === 'commit' ? 0 : 1}
      onSelect={value => { setKind(value === 0 ? 'commit' : 'pr'); setIndex(0); }}/>
    <div className="r2-prompt-pair">
      <section>
        <h3>미션 요구사항</h3>
        <ul className="r2-rule-list">{options.map(({ label }, i) => <li key={label}>
          <button type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>
            <span className="r2-rule-symbol" aria-hidden="true">{index === i ? '↔' : '·'}</span>
            <span><strong>{label}</strong><small>{verification[kind][i]}</small></span>
          </button>
        </li>)}</ul>
      </section>
      <section>
        <h3>system 프롬프트 · <code>{title}</code></h3>
        <p className="r2-match-note" aria-live="polite">{start < 0 ? rule.note || '대응 문장을 찾지 못했다' :
          <>↔ 프롬프트에서 짝 문장을 강조했다.{rule.note && ' · ' + rule.note}</>}</p>
        <pre className="r2-code r2-prompt" aria-label="실제 system 프롬프트">{start < 0 ? prompt :
          <>{prompt.slice(0, start)}<mark>{rule.quote}</mark>{prompt.slice(start + rule.quote.length)}</>}</pre>
        <p className="r2-note">user 메시지 = 장면 4의 Git 문맥 · 사람이 쓴 말이 아님</p>
      </section>
    </div>
  </div>;
}

const candidates = temperatureCandidates(evidenceTable('S4-5a')).commit;

export function TemperatureR2() {
  const [temperature, setTemperature] = useState(1);
  const probabilities = temperatureProbabilities(candidates.map(candidate => candidate.probability), temperature);
  const valueText = temperature === 0 ? '0 · 가장 높은 후보만' : temperature.toFixed(1);
  return <div className="b32-main-r2">
    <div className="r2-simulator">
      <div className="r2-controls">
        <label className="r2-range">temperature
          <output><strong>{temperature.toFixed(temperature === 0 ? 0 : 1)}</strong>{temperature === 0 && <span> · 가장 높은 후보만</span>}</output>
          <input type="range" aria-label="temperature" min={0} max={2} step={0.1} value={temperature}
            aria-valuetext={valueText} onChange={event => setTemperature(event.target.valueAsNumber)}/>
        </label>
        <div className="r2-choices" role="group" aria-label="Temperature 대표값">
          {[0, 0.2, 1, 2].map(value => <button type="button" key={value} aria-pressed={value === temperature}
            onClick={() => setTemperature(value)}>{value === 0 ? '0에 가까워지면' : value.toFixed(1)}</button>)}
        </div>
        <p className="r2-note">낮을수록 확률 높은 후보로 모임 · 높을수록 여러 후보로 퍼짐</p>
      </div>
      <div className="r2-results">
        <h3>후보별 선택 확률</h3>
        <ul className="r2-probabilities" aria-label="후보별 선택 확률" aria-live="polite">
          {candidates.map(({ label, probability }, index) => <li key={label} data-unsupported={label.includes('변경에 없는 내용') || undefined}>
            <div className="r2-probability-label"><span>{label}</span><strong>{formatProbability(probabilities[index])}</strong></div>
            <div className="r2-probability-track" aria-hidden="true">
              <span style={{ width: `${probabilities[index] * 100}%` }}/><i style={{ left: `${probability * 100}%` }}/>
            </div>
          </li>)}
        </ul>
        <div className="r2-scale" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
        <p className="r2-baseline"><span aria-hidden="true"/>점선 = temperature 1.0의 확률</p>
        {temperature === 0 && <p>이 시뮬레이션에서 0을 고르면 가장 높은 후보만 고른다(식에는 0을 넣을 수 없어 따로 보여 줌).</p>}
      </div>
    </div>
    <p className="r2-note">교육용 시뮬레이션 · 실제 서비스 관찰 아님 · 코디세이 지원과 계산 방식 미확인</p>
  </div>;
}

export function MaxTokensR2() {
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
  const generating = step !== null;
  const pass = run.result.result === 'pass';
  const status = generating ? '생성 중' : run.complete ? '답변 완성' : '한도 도달';
  const validation = generating ? '생성 중' : pass ? '통과 · How to Test를 정해진 문구로 교체' : '거부 · ' + run.result.message;
  return <div className="b32-main-r2">
    <div className="r2-simulator">
      <div className="r2-controls">
        <label className="r2-range">max_tokens · 생성 한도
          <output><strong>{limit}</strong> 교육용 단위</output>
          <input type="range" aria-label="max_tokens · 생성 한도" value={limit} min={1} max={80}
            aria-valuetext={limit + ' 교육용 단위'} onChange={event => changeLimit(event.target.valueAsNumber)}/>
        </label>
        <div className="r2-choices" role="group" aria-label="한도 대표값">
          {[20, 48, 52, 80].map(value => <button type="button" key={value} aria-pressed={value === limit}
            onClick={() => changeLimit(value)}>{value}</button>)}
        </div>
        <button className="r2-generate" type="button" onClick={() => setStep(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : 0)}>생성 시작</button>
        <p className="r2-note">한도 전에 끝날 수도 있고, 한도에 닿으면 문장 중간에서 끊길 수도 있음</p>
      </div>
      <div className="r2-results">
        <dl className="r2-token-summary"><div><dt>만들어진 단위</dt><dd>{count} / {limit} <span>교육용 단위</span></dd></div></dl>
        <div className="r2-token-track" role="img" aria-label={`만들어진 교육용 단위 ${count}, 한도 ${limit}, 전체 눈금 80`}>
          <span style={{ width: `${count / 80 * 100}%` }}/><i style={{ left: `${limit / 80 * 100}%` }}/>
        </div>
        <div className="r2-scale" aria-hidden="true"><span>0</span><span>20</span><span>40</span><span>60</span><span>80</span></div>
        <p className="r2-baseline"><span aria-hidden="true"/>세로선 = 생성 한도</p>
        <h3>생성 초안</h3>
        <pre className="r2-code r2-generated">{draftPrefix(count) || '생성 중…'}{!generating && !run.complete && <span className="r2-cut" aria-label="끊긴 자리"> ┃끊김</span>}{!generating && run.complete && <span className="r2-finished"> ✓ 완성</span>}</pre>
        <dl className="r2-token-status">
          <div><dt>생성 상태</dt><dd data-state={generating ? 'running' : run.complete ? 'complete' : 'cut'}>{status}</dd></div>
          <div><dt>Python 검증 결과 · 시험 입력 R12</dt><dd role="status" data-state={generating ? 'running' : pass ? 'pass' : 'reject'}>{validation}</dd></div>
        </dl>
      </div>
    </div>
    <p className="r2-note">교육용 시뮬레이션 · 1단위 = 공백 · 줄바꿈으로 나눈 조각 · 실제 토큰 수와 다름 · 토큰 수는 글자 수(72자 규칙)와 바로 비교할 수 없음 · 코디세이 지원 미확인</p>
  </div>;
}

const path = ['choices', '[0]', 'message', 'content'];
const pathMarks = ['①', '②', '③', '④'];
const { message, finish_reason } = reply.choices[0];
const responseJson = JSON.stringify({ choices: [{ message: { content: message.content }, finish_reason }], usage: reply.usage }, null, 2);
const responseLines = responseJson.split('\n');
const choiceIndex = responseLines.findIndex(line => line.includes('"choices":'));
const usageIndex = responseLines.findIndex(line => line.includes('"usage":'));

export function ResponsePathR2() {
  return <div className="b32-main-r2">
    <p className="r2-response-warning">최소 연결 테스트 응답 · 초안 요청의 응답이 아님</p>
    <h3>API가 정한 JSON 구조</h3>
    <ol className="r2-response-path" aria-label="텍스트 추출 경로">{path.map((piece, i) => <li key={piece}>
      <span>{pathMarks[i]}</span><code>{piece}</code>
    </li>)}</ol>
    <pre className="r2-code r2-response-json" aria-label="응답 JSON 발췌"><code>{responseLines.map((line, i) => {
      const key = line.trimStart();
      const stage = i === choiceIndex ? 0 : i === choiceIndex + 1 ? 1 : key.startsWith('"message":') ? 2 : key.startsWith('"content":') ? 3 : -1;
      const ignored = key.startsWith('"finish_reason":') || i === usageIndex;
      return <span key={i} className="r2-json-line" data-path-mark={stage >= 0 ? pathMarks[stage] : undefined}
        data-content={stage === 3 || undefined} data-muted={ignored || (i > usageIndex && i < responseLines.length - 1) || undefined}>
        <span data-unused={ignored || undefined}>{line}</span>{i !== responseLines.length - 1 && '\n'}</span>;
    })}</code></pre>
    <p className="r2-note">④ content의 값 = 꺼낼 글 · B3-2는 <code>usage</code>와 <code>finish_reason</code>을 읽지 않는다.</p>
    <div className="r2-response-support">
      <p className="r2-response-direction" role="group" aria-label="외부 AI에서 Python으로 응답"><strong>Python</strong><span>⟵ 응답 JSON ⟵</span><strong>외부 AI</strong></p>
      <ul><li>JSON 구조 = API가 정함</li><li>content 안의 글 = 프로그램이 system 프롬프트로 요청한 형식</li></ul>
      <ul className="r2-response-errors"><li>JSON이 아님 → 오류: AI API 응답이 올바른 JSON이 아닙니다.</li><li>글이 없음 · 빈 글 → 오류: AI API 응답에 텍스트가 없습니다.</li></ul>
    </div>
  </div>;
}

const diff = gitComparison.before.diff.split('\n').filter(line => /^@@|^\+(?!\+\+)/.test(line));
const commit = drafts.split('=== 검토용 초안: PR ===')[0].split('\n').find(line => line.startsWith('README.md 마지막에'))!;
const why = pr.split('\n').find(line => line.startsWith('- AI가'))!;
const how = pr.split('\n').find(line => line.startsWith('- 실행 권장:'))!;

export function DraftVsDiffR2({ lens }: { lens: Lens }) {
  return <div className="b32-main-r2">
    <div className="r2-draft-comparison">
      <section className="r2-diff-source" data-emphasis={lens === 'git' || undefined}>
        <h3>실제 변경 · git diff</h3>
        <pre className="r2-code">{diff.map((line, i) => <span key={i} data-evidence={line.startsWith('+') && line.length > 1 || undefined}>
          {line}{i < diff.length - 1 && '\n'}
        </span>)}</pre>
      </section>
      <section>
        <h3>실제 초안 · 세 문장</h3>
        <ol className="r2-draft-rows">
          <li data-verdict="grounded"><div className="r2-draft-verdict"><span aria-hidden="true">↔</span><strong>diff에 근거 있음</strong></div>
            <p className="r2-note">commit 본문</p><blockquote>{commit}</blockquote></li>
          <li data-verdict="guess" data-emphasis={lens === 'ai' || undefined}><div className="r2-draft-verdict"><span aria-hidden="true">?</span><strong>diff에 없는 이유 · AI의 추측 · 사람이 판단</strong></div>
            <p className="r2-note">PR Why</p><blockquote>{why}</blockquote></li>
          <li data-verdict="inserted"><div className="r2-draft-verdict"><span aria-hidden="true">■</span><strong>프로그램이 넣은 문구 · 테스트 기록 아님</strong></div>
            <p className="r2-note">PR How to Test</p><blockquote>{how}</blockquote></li>
        </ol>
      </section>
    </div>
    <div className="r2-human-steps"><h3>사람이 하는 일</h3><ol>{['문장마다 diff에서 근거 찾기', '고치기', 'git commit', 'push', 'PR 등록'].map(step => <li key={step}>{step}</li>)}</ol></div>
  </div>;
}
