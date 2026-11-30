import { useState } from 'react';
import { gitComparison, gitContext, gitMemo, record } from './integratedEvidence';
import { captureCases, gitCases } from './simulationV05';
import { parseGfmTable } from './parseStoryboardV04';
import { evidenceOutput, evidenceTable } from './visualDataV07';
import { Choice, Flow, Inline, Sample, VisualCard } from './B32VisualPartsV07';
import type { Lens } from './parseLearningV07';

export function CliEntry() {
  const help = record(0).split('\n');
  const first = help.findIndex(line => line.startsWith('usage:'));
  const positional = help.indexOf('positional arguments:');
  return <>
    <div className="v07-cards v07-three">
      <VisualCard title="터미널"><code>$ python3 main.py commit --temperature 0.2</code></VisualCard>
      <VisualCard title="운영체제"><p>명령을 받아 새 프로세스를 시작합니다.</p></VisualCard>
      <VisualCard title="Python 프로세스" tone="python"><code>argparse → command = 'commit'<br/>temperature = 0.2</code>
        <p>교육용 옵션 · 이어서 운영체제에 Git 실행 요청 →</p></VisualCard>
    </div>
    <Sample label="R0 사용법 발췌">{[...help.slice(first, first + 2), '…', ...help.slice(positional, positional + 2)].join('\n')}</Sample>
  </>;
}

export function GitAsk({ lens }: { lens: Lens }) {
  const rows = parseGfmTable(evidenceTable('S2-5'))!.slice(1);
  return <>
    <Flow from="Python" to="Git" reverse><span>사전 확인 <code>git rev-parse --is-inside-work-tree</code></span></Flow>
    <div className="v07-table"><table><thead><tr><th>Git 명령</th><th>Git이 알려 주는 것</th><th>Git 문맥의 칸</th></tr></thead>
      <tbody>{rows.map(([command, result, destination], index) => <tr key={command} data-emphasis={lens === 'git' && index >= rows.length - 2 || undefined}>
        {[command, result, destination].map(value => <td key={value}><Inline>{value}</Inline></td>)}</tr>)}</tbody></table></div>
  </>;
}

export function CaptureCompare() {
  const [direct, capture] = captureCases(evidenceOutput('S3-4'));
  return <div className="v07-cards">
    <VisualCard title="① 일반 실행" tone="git"><Flow from="Git" to="터미널">물려받은 출력 통로</Flow>
      <Sample>{direct.split('\n').slice(1).join('\n')}</Sample></VisualCard>
    <VisualCard title="② capture_output=True, text=True" tone="python"><Flow from="Git" to="Python">운영체제의 stdout·stderr 파이프</Flow>
      <Sample>{capture.split('\n').slice(1).join('\n')}</Sample></VisualCard>
  </div>;
}

export function ProcessChannels({ lens }: { lens: Lens }) {
  const cases = gitCases(evidenceOutput('S3-5'));
  const [index, setIndex] = useState(1);
  const item = cases[index];
  const pipes = [{ name: 'stdout', value: item.stdout }, { name: 'stderr', value: item.stderr }];
  return <>
    <Choice label="Git 실행 사례" options={cases.map((item, value) => ({ value, label: item.name }))} value={index} onChange={setIndex}/>
    <p className="v07-command"><code>subprocess.run({JSON.stringify(item.command.split(' '))}, capture_output=True, text=True)</code></p>
    <div className="v07-process-diagram" role="group" aria-label="Git의 출력 통로와 운영체제 종료 상태 경로">
      <section className="v07-process-git" data-tone="git" data-emphasis={lens === 'git' || undefined}>
        <h3>Git 프로세스</h3><span>출력을 쓰고 종료 상태를 남김</span>
      </section>
      <div className="v07-process-pipes">
        {pipes.map(({ name, value }) => <div key={name} className="v07-pipe" data-pipe={name}>
          <strong><code>{name}</code> 파이프</strong><code className="v07-pipe-value">{value}</code>
        </div>)}
      </div>
      <section className="v07-process-python" data-tone="python">
        <h3>Python 프로세스</h3>
        {pipes.map(({ name }) => <code key={name}>result.{name}</code>)}
      </section>
      <div className="v07-process-os" data-exit-route>
        <span>Git 종료</span><span><strong>운영체제</strong><small>종료 상태 전달 · 출력 통로가 아님</small></span>
        <code>result.returncode = {item.returncode}</code>
      </div>
    </div>
    <p role="status" data-emphasis={lens === 'python' || undefined}><code>_git()</code> · {item.returncode === 0 ? '성공 · stdout 사용' : '실패 · GitError'}</p>
    {index >= 2 && <p className="v07-process-case">실행 폴더 <code>{item.cwd}</code> · {index === 2
      ? '일반 Git의 동작 예시 · B3-2는 git clone을 실행하지 않습니다.' : '저장소 밖에서 실행해 실패한 사례입니다.'}</p>}
  </>;
}

export function ContextBuild() {
  const [mask, setMask] = useState(false);
  const [excerpt, length] = gitContext.split(/\n(?=전체 글자 수:)/);
  const headings = [...excerpt.matchAll(/^(Branch|Status|Changed files|Untracked files \(names only\)|Staged diff|Unstaged diff):[ \t]*/gm)];
  const blocks = headings.map((heading, index) => [heading[1],
    excerpt.slice(heading.index + heading[0].length, headings[index + 1]?.index).trim()]);
  return <>
    <div className="v07-cards v07-three">
      <VisualCard title="GitChanges · 여섯 칸" tone="git"><dl className="v07-compact-dl">{blocks.map(([name, content]) =>
        <div key={name}><dt>{name}</dt><dd><code>{name.endsWith('diff') ? content.split('\n').filter(line => /^\+(?!\+\+)/.test(line)).join('\n') || '비어 있음' : content.trim() || '비어 있음'}</code></dd></div>)}</dl></VisualCard>
      <VisualCard title="prepare_context() · 세 가지 검사" tone="python"><ol><li>위험 경로 발견 → 멈춤</li>
        <li>이메일·인증 토큰·<code>api_key</code> 할당 → 가리고 계속</li><li>16,000자 초과 → 멈춤</li></ol></VisualCard>
      <VisualCard title={length ?? 'Git 문맥'}><Sample>{excerpt}</Sample></VisualCard>
    </div>
    <button type="button" aria-pressed={mask} onClick={() => setMask(!mask)}>가림 예시 보기</button>
    <p aria-live="polite">교육용 예시 · <code>{mask ? '[REDACTED EMAIL]' : '이메일 값'}</code></p>
  </>;
}

export function StagingMystery() {
  const [header, ...lines] = evidenceOutput('S2-3').split('\n');
  return <div className="v07-table"><table>
    <thead><tr>{header.split(/\s{2,}/).map(value => <th key={value}>{value}</th>)}</tr></thead>
    <tbody>{lines.map(line => {
      const [label, before, after] = line.split(/\s{2,}/);
      return <tr key={label}><th scope="row"><code>{label.startsWith('diff') ? 'git ' + label : 'git status --short'}</code></th>
        <td>{before}</td><td data-emphasis={label === 'diff' || undefined}>{after}{label === 'diff' && <strong> · 변경은 어디로?</strong>}</td></tr>;
    })}</tbody></table></div>;
}

export function GitAreas() {
  const [step, setStep] = useState(0);
  const options = ['파일 수정', 'git add', 'git commit'].map((label, value) => ({ value, label, disabled: value > step + 1 }));
  return <>
    <div className="v07-cards v07-git-areas">
      <VisualCard title="작업 폴더" tone="git"><p>{gitMemo}</p></VisualCard>
      <VisualCard title="스테이징 영역" tone="git" selected={step === 1}><p>{step >= 1 ? gitMemo : '메모 없음'}</p></VisualCard>
      <VisualCard title="로컬 저장소 (.git)" tone="git" selected={step === 2}><p>{step === 2 ? '새 커밋에 메모가 있음' : '메모 없음'}</p></VisualCard>
      <VisualCard title="원격 저장소"><p>이 탐구와 B3-2의 범위 밖</p></VisualCard>
    </div>
    <Choice label="Git으로 변경 저장" options={options} value={step} onChange={setStep}/>
    <button type="button" onClick={() => setStep(0)}>처음으로</button>
    <p aria-live="polite"><code>git status --short</code> · <code>{[gitComparison.before.status, gitComparison.after.status, '출력 없음'][step]}</code></p>
  </>;
}

export function DiffPairs() {
  const [after, setAfter] = useState(0);
  const result = after ? gitComparison.after : gitComparison.before;
  return <>
    <Choice label="add 전후 비교" options={[{ value: 0, label: 'add 이전' }, { value: 1, label: 'add 이후' }]} value={after} onChange={setAfter}/>
    <div className="v07-cards v07-three">
      {['마지막 커밋 (HEAD)', '스테이징 영역', '작업 폴더'].map((title, index) =>
        <VisualCard title={title} tone="git" key={title}><p>{index === 2 || index === 1 && after ? '메모 있음' : '메모 없음'}</p></VisualCard>)}
    </div>
    <div className="v07-cards">
      <VisualCard title="git diff --cached · HEAD ↔ 스테이징"><Sample>{result.cached || '메모 줄 차이 없음'}</Sample></VisualCard>
      <VisualCard title="git diff · 스테이징 ↔ 작업 폴더"><Sample>{result.diff || '메모 줄 차이 없음'}</Sample></VisualCard>
    </div>
    <p aria-live="polite"><code>{result.status}</code> · 왼쪽: HEAD ↔ 스테이징 · 오른쪽: 스테이징 ↔ 작업 폴더</p>
  </>;
}

export function TwoDiffs() {
  const options = [{ value: 'before', label: 'add 안 함' }, { value: 'after', label: '전부 add' },
    { value: 'mm', label: 'add한 뒤 한 줄 더 추가' }] as const;
  const [state, setState] = useState<keyof typeof gitComparison>('before');
  return <>
    <Choice label="사용자 변경 상태" options={options} value={state} onChange={setState}/>
    <div className="v07-cards">
      <VisualCard title="Staged diff:" tone="git"><Sample>{gitComparison[state].cached || '비어 있음'}</Sample></VisualCard>
      <VisualCard title="Unstaged diff:" tone="python"><Sample>{gitComparison[state].diff || '비어 있음'}</Sample></VisualCard>
    </div>
    <p>diff를 하나만 읽으면 다른 칸의 변경을 놓칩니다.</p>
  </>;
}
