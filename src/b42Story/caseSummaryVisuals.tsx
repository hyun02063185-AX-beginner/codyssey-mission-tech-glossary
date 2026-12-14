import { Link } from 'react-router-dom';
import { b42Evidence } from './evidenceData';
import { numberLabel } from './figures';
import { screenHref, type ScreenId } from './navigation';
import { Tag } from './screenCopy';
import { ComparisonTable, failureColumns, FlowNode, Legend, WorkTypes } from './visualLayout';
import { RecapQuestions } from './B42Frame';

const { cpu, guard256, sim1, worker256 } = b42Evidence;

function SceneReferences({ ids }: { ids: readonly ScreenId[] }) {
  return <span className="b42-screen-references">{ids.map(id => <Link to={screenHref(id)} key={id}
    aria-label={id + ' 화면 보기'}>{id}</Link>)}</span>;
}

const refs = (...ids: ScreenId[][]) => ids.map((list, index) =>
  list.length ? <SceneReferences key={index} ids={list} /> : null) as unknown as [React.ReactNode, React.ReactNode, React.ReactNode];

function Decisive({ children }: { children: React.ReactNode }) {
  return <span className="b42-decisive"><Tag>판별</Tag> {children}</span>;
}

export function FailureMatrixScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 관찰 결과 <Tag>해석</Tag> 종료 주체 <Tag>개념</Tag> 근본 해결 방향(점선 행) · 셀 끝 화면 번호 = 그 칸의 근거 화면</Legend>
    <ComparisonTable className="b42v-matrix" label="세 장애의 여덟 가지 관찰 기준" columns={failureColumns} rows={[
      { label: '프로세스 생존', kind: '실측', after: refs(['4-4'],['5-3'],['6-3']), cells: [
        '끝남(17.5–32.7초)',
        '끝남(24.0–36.5초)',
        <Decisive>시간 제한까지 살아 있음</Decisive>,
      ] },
      { label: '메모리 변화 (RSS)', kind: '실측', after: refs(['4-2'],[],['6-3']), cells: [<Decisive>계속 증가(약 25 MiB/3초)</Decisive>, '약 18 MiB 근처', '평평(약 18 MiB)'] },
      { label: 'CPU 변화 (OS 측정)', kind: '실측', after: refs([],['5-2'],['6-3']), cells: ['핵심 지표 아님', '낮음 — worker 최대 4–5, 시스템 최대 1.17%', '0'] },
      { label: '로그 변화', kind: '실측', after: refs(['4-2'],['5-2'],['6-2']), cells: [
        <>Heap 증가 → <code>MemoryGuard</code></>,
        <Decisive>Load 상승 → <code>CPU Threshold Violated!</code></Decisive>,
        <Decisive><code>BLOCKED</code> 뒤 멈춤</Decisive>,
      ] },
      { label: '스레드 상태', kind: '실측', after: refs([],[],['6-3']), cells: ['핵심 지표 아님', '핵심 지표 아님', <>작업 스레드 <code>futex_wait</code></>] },
      { label: '종료 주체 (판단)', kind: '해석', after: refs(['4-3'],['5-2'],['6-3']), cells: [
        '앱 MemoryGuard · 부모 SIG' + b42Evidence.oomEnd256.signal + ' · 커널 OOM 기록 없음',
        '앱 감시 로직(Watchdog 역할) · 부모 SIG' + cpu.signal + ' · 래퍼 신호 없음',
        '래퍼 시간 제한 · 스스로 종료하지 않음',
      ] },
      { label: '임시 조치 (실측 전후)', kind: '실측', after: refs(['4-4'],['5-3'],['6-4']), cells: [
        <><code>MEMORY_LIMIT</code> 128 → 200 → 256 (<code>80 / false</code>, 각 1회) → 늦게 끝남</>,
        <><code>CPU_MAX_OCCUPY</code> 낮춤 → 150초까지 생존</>,
        <><code>MULTI_THREAD_ENABLE=false</code> · 교착 시나리오 회피</>,
      ] },
      { label: '근본 해결 방향 (미시험)', kind: '개념', cells: [
        '메모리를 해제하지 않는 코드 수정', '속도 조절 · 작업 분할', '일관된 락 획득 순서',
      ] },
    ]} />
  </figure>;
}

const reportParts = [
  ['현상', 'Description', '관측 시각·환경·대상·증상'],
  ['증거와 로그', 'Evidence & Logs', '실행 조건과 명령을 포함한 재현 경로'],
  ['근본 원인 분석', 'Root Cause Analysis', '로그와 관제 데이터에서 판단한 원인'],
  ['임시 조치와 검증', 'Workaround & Verification', 'Before & After 비교'],
];

export function ReportScene() {
  const run = sim1.find(item => item.limit === 256)!;
  return <figure className="b42-figure">
    <Legend><Tag>공식</Tag> GitHub Issue 형식 <Tag>실측</Tag> 관측 <Tag>해석</Tag> 추론 <Tag>미확인</Tag> 한계</Legend>
    <div className="b42-report-layout">
      <div>
        <h2>리포트의 네 절</h2>
        <p className="b42-graph-note">앱 로그 · 관제 데이터 CSV · 실험 기록 <code>run.txt</code> · 커널 기록 →</p>
        <ol className="b42-report-parts">{reportParts.map(([title, english, detail]) => <li key={title}>
          <FlowNode><b>{title} · {english}</b><span>{detail}</span></FlowNode>
        </li>)}</ol>
      </div>
      <div>
        <h2>MemoryGuard 사례의 문장 구분</h2>
        <dl className="b42-report-example">
          <dt><Tag>실측</Tag> E-OOM-256 · E-KERN</dt>
          <dd>{guard256[0].clock}에 앱이 자체 종료 로그를 남겼습니다. worker RSS는 {numberLabel(worker256.samples[0][1])} KiB에서 {numberLabel(worker256.samples.at(-1)![1])} KiB로 늘었고, 커널 OOM 기록은 없었습니다.</dd>
          <dt><Tag>해석</Tag> 같은 기록 대조</dt>
          <dd>앱의 MemoryGuard가 한도 초과로 종료한 것으로 판단했습니다.</dd>
          <dt><Tag>미확인</Tag> 앱 내부</dt>
          <dd>MemoryGuard가 메모리를 어떻게 재는지는 확인하지 못했습니다.</dd>
        </dl>
        <h3>리포트 전체 점검</h3>
        <dl className="b42-checklist">{[
          ['언제', '현상의 시각'], ['어디서', '현상의 실행 환경'], ['누가', '현상의 프로세스'],
          ['무엇을', '현상의 장애 증상'], ['어떻게', '증거와 로그의 재현 경로'], ['왜', '근본 원인 분석의 추론'],
        ].map(([question, section]) => <div key={question}><dt>{question}</dt><dd>{section}</dd></div>)}</dl>
      </div>
    </div>
    <p className="b42-source">{run.run} · oom-memoryguard.txt 249–291행 · wrapper-and-kernel-checks.txt 13–18행</p>
  </figure>;
}

const observationSteps = [
  { prompt: '실제로 일하는 프로세스를 보고 있는가?', ids: ['3-3'] },
  { prompt: 'PID를 확인해 프로세스가 살아 있는지 본다.', ids: [] },
  { prompt: '끝났다 → 앱 로그·종료 상태·커널 기록으로 누가 끝냈는지 본다.', ids: ['4-3', '5-2'] },
  { prompt: '살아 있다 → 로그·CPU·RSS·스레드 대기 지점으로 진행 여부를 본다.', ids: ['6-3'] },
  { prompt: 'RSS의 변화와 앱 지표·OS 측정의 차이를 확인한다.', ids: ['4-2', '5-2'] },
  { prompt: '환경변수 변경 전후를 비교해 원인과 임시 조치를 확인한다.', ids: ['4-4', '5-3', '6-4'] },
  { prompt: '관측 사실과 추론, 미확인 사항을 구분해 기록한다.', ids: ['7-2'] },
] as const;

export function ObservationScene() {
  return <figure className="b42-figure">
    <div className="b42v-recap">
      <div>
        <h2>관찰 순서</h2>
        <ol className="b42-observation">{observationSteps.map(({ prompt, ids }) => <li key={prompt}>
          <span>{prompt}</span> {ids.length > 0 && <SceneReferences ids={ids} />}
        </li>)}</ol>
      </div>
      <div>
        <h2>스스로 점검</h2>
        <RecapQuestions />
        <h3>이번 미션에서 하는 일의 종류</h3>
        <WorkTypes />
      </div>
    </div>
  </figure>;
}
