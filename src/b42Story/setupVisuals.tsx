import { b42Evidence } from './evidenceData';
import { ResponsiveSvg } from './figures';
import { Tag } from './screenCopy';
import { ComparisonTable, Concept, failureColumns, FlowNode, Legend } from './visualLayout';

export function RebootScene() {
  return <figure className="b42-figure">
    <Concept><Tag>공식</Tag> 세 장애의 겉모습</Concept>
    <div className="b42-reboot-layout">
      <div>
        <ResponsiveSvg label="장애, 재부팅, 정상처럼 보임, 같은 조건, 다시 장애" height={236}>
          {width => {
            const mid = width / 2;
            const node = Math.min(150, width * .34);
            return <>
              <ellipse className="b42-loop" cx={mid} cy="118" rx={Math.max(width / 2 - node / 2 - 4, 40)} ry="92" />
              <path className="b42-flow-head" d={`M ${mid + node / 2 + 16} 26 l -14 -7 v 14 z M ${mid - node / 2 - 16} 210 l 14 -7 v 14 z`} />
              {[['장애', mid, 26], ['재부팅', width - node / 2 - 4, 118], ['정상처럼 보임', mid, 210], ['같은 조건', node / 2 + 4, 118]].map(([label, x, y]) =>
                <g key={label}><rect className="b42-node" x={Number(x) - node / 2} y={Number(y) - 22} width={node} height={44} rx={8} />
                  <text className="b42-node-label" x={x} y={y} textAnchor="middle" dominantBaseline="central">{label}</text></g>)}
            </>;
          }}
        </ResponsiveSvg>
        <p className="b42-branch">관찰과 기록 → 원인</p>
      </div>
      <ComparisonTable className="b42v-faces" label="세 장애의 겉모습" columns={failureColumns} rows={[
        { label: '겉으로 보이는 모습', cells: ['점점 무거워지다가 갑자기 종료', '느려지거나 감시 로직에 의해 종료', '종료되지 않았는데 아무 일도 하지 않음'] },
        { label: '무엇을 봐야 할까?', cells: ['?', '?', '?'] },
      ]} />
    </div>
  </figure>;
}

const elapsed = b42Evidence.sim1.map(run => ({ seconds: run.durationMs / 1000, label: (run.durationMs / 1000).toFixed(1) }));

export function SamplingScene() {
  return <figure className="b42-figure">
    <Legend><Tag>개념도</Tag> 관측 간격 <Tag>실측</Tag> 누수 실험 {b42Evidence.sim1.length}회 종료</Legend>
    <ResponsiveSvg label="60초 시간축에서 B4-1 매분 점검과 B4-2 1초 관측 비교. 누수 세 실험 모두 다음 분 전에 종료."
      height={262}>{width => {
      const x = (seconds: number) => 24 + (width - 54) * seconds / 60;
      const ticks = width < 560 ? [0, 30, 60] : [0, 10, 20, 30, 40, 50, 60];
      return <>
        <rect className="b42-band" x={x(elapsed[0].seconds)} width={x(elapsed.at(-1)!.seconds) - x(elapsed[0].seconds)} y={38} height={150} />
        <text x={0} y={22} className="b42-svg-title">B4-1 · 서버 전체 · 매분</text>
        <text x={0} y={118} className="b42-svg-title">B4-2 · 특정 프로세스 · 1초</text>
        <line className="b42-axis-base" x1={x(0)} x2={x(60)} y1={66} y2={66} />
        <g className="b42-series">{[0, 60].map(t => <circle key={t} cx={x(t)} cy={66} r={8} />)}</g>
        <text x={x(30)} y={92} className="b42-svg-note" textAnchor="middle">다음 점검까지 기록 없음</text>
        <g className="b42-series b42-series-app">{Array.from({ length: 61 }, (_, t) => <circle key={t} cx={x(t)} cy={160} r={2.6} />)}</g>
        {elapsed.map(({ seconds }) => <line key={seconds} className="b42-event-guide" x1={x(seconds)} x2={x(seconds)} y1={38} y2={196} />)}
        <text x={x(elapsed.at(-1)!.seconds) + 10} y={214} className="b42-end-label">종료 {elapsed.map(item => item.label).join(' · ')}초</text>
        <g className="b42-axis">{ticks.map(t => <text key={t} x={x(t)} y={252} textAnchor="middle">{t}초</text>)}</g>
      </>;
    }}</ResponsiveSvg>
    <figcaption className="b42-caption">종료 · {elapsed.map(item => item.label).join(' / ')}초. 보존된 실험은 모두 다음 매분 점검 전에 끝났습니다.</figcaption>
    <p className="b42-source">{b42Evidence.sim1.map(run => run.run).join(' · ')} · oom-memoryguard.txt 1–291행</p>
  </figure>;
}

export function ProcessScene() {
  return <figure className="b42-figure">
    <Concept />
    <div className="b42-structure">
      <FlowNode><b>운영체제</b><span>CPU 시간 · 메모리 공간을 나눠 줌</span></FlowNode>
      <span className="b42-arrow" aria-hidden="true">↓</span>
      <div className="b42-structure-row">
        <FlowNode><b>실행 중</b><span>프로세스 · PID 1234 (예시)</span></FlowNode>
        <span className="b42-arrow" aria-hidden="true">→</span>
        <FlowNode><b>재는 값</b><span>CPU 사용률 (%) · RSS (KiB)</span></FlowNode>
      </div>
      <span className="b42-arrow">↑ 실행</span>
      <FlowNode><b>디스크</b><code>agent-leak-app</code></FlowNode>
    </div>
    <div className="b42-fork">
      <FlowNode><code>agent-leak-app</code></FlowNode><span className="b42-arrow">두 번 실행 →</span>
      <div className="b42-process-examples">
        <FlowNode>프로세스 · PID 예시 A</FlowNode>
        <FlowNode>프로세스 · PID 예시 B</FlowNode>
      </div>
    </div>
  </figure>;
}

export function ThreadsScene() {
  const threadCount = new Set(b42Evidence.deadlock.threads.map(sample => sample.tid)).size;
  return <figure className="b42-figure">
    <Concept>스레드 수는 교착 실행에서 관측한 worker와 같은 예시</Concept>
    <div className="b42-thread-layout">
      <div className="b42-container">
        <h2>프로세스</h2>
        <FlowNode><b>함께 쓰는 주소 공간</b><span>코드 · 데이터 · Heap</span></FlowNode>
        <div className="b42-thread-grid">{Array.from({ length: threadCount }, (_, index) =>
          <FlowNode key={index}><b>스레드 {index + 1}</b><span>자기 스택 · 실행 위치</span>
            <span className={index === 0 ? 'b42-state b42-active' : 'b42-state'}>{index === 0 ? '실행' : '대기'}</span>
          </FlowNode>)}</div>
      </div>
      <div className="b42-container b42-cpu-container">
        <h2>논리 CPU</h2>
        <FlowNode><b>CPU 1</b><span>스레드 1 실행</span></FlowNode>
        <FlowNode><b>CPU 2</b><span>빈 칸</span></FlowNode>
      </div>
    </div>
    <figcaption className="b42-caption">한 논리 CPU에는 한 번에 스레드 하나가 올라갑니다. 프로세스 CPU 사용률은 스레드들의 CPU 시간 합을 흐른 시간으로 나눈 비율입니다.</figcaption>
  </figure>;
}

const runs = [
  [b42Evidence.sim1.map(run => run.limit).join(' · '), '80', 'false', '메모리 누수'],
  ['300 · 512', '80', 'false', 'CPU 부하'],
  ['512', '100', 'false', 'CPU 부하'],
  ['512', '30', 'true', 'Deadlock'],
  ['512', '30 · 10', 'false', '정상'],
  ['256과 300 사이', '80', 'false', '시험하지 않음'],
];

export function RunsScene() {
  return <figure className="b42-figure">
    <Legend><Tag>공식</Tag> 앱의 시작 점검 여섯 단계 <Tag>실측</Tag> 기록이 남은 실행</Legend>
    <ol className="b42v-boot" aria-label="앱의 시작 점검 여섯 단계와 결과">
      {[1, 2, 3, 4, 5, 6].map(step => <li key={step}><span className="b42v-step-no">점검 {step}</span><b>[OK]</b></li>)}
      <li className="b42v-boot-result"><span>기록이 남은 실행</span><b>14회 모두 통과</b></li>
    </ol>
    <Legend><Tag>실측</Tag> 시험한 조합 <Tag>미확인</Tag> 점선 행 = 시험하지 않은 조합</Legend>
    <p className="b42-caption"><Tag>공식</Tag> 허용 범위 · <code>MEMORY_LIMIT</code> 50–512 · <code>CPU_MAX_OCCUPY</code> 10–100</p>
    <table className="b42-table b42-runs" aria-label="시험한 환경변수 조합">
      <thead><tr><th scope="col"><code>MEMORY_LIMIT</code></th><th scope="col"><code>CPU_MAX_OCCUPY</code></th>
        <th scope="col"><code>MULTI_THREAD_ENABLE</code></th><th scope="col">시나리오</th></tr></thead>
      <tbody>{runs.map(([memory, cpu, threads, outcome]) => <tr key={memory + cpu + threads}
        className={outcome === '시험하지 않음' ? 'b42v-untested' : undefined}>
        <td>{memory}</td><td>{cpu}</td><td><code>{threads}</code></td><td>{outcome}{outcome === '시험하지 않음' && <> <Tag>미확인</Tag></>}</td>
      </tr>)}</tbody>
    </table>
    <p className="b42-source">조합별 실행 · docs/mission/RESUME.md 80–97행 · 부팅 점검 first-run.txt 50–82행</p>
  </figure>;
}

export function MonitoringScene() {
  return <figure className="b42-figure">
    <Concept>
      <Tag>설계</Tag>
      <span className="b42-monitor-key"><i className="b42-monitor-run" aria-hidden="true" />실행 실선</span>
      <span className="b42-monitor-key"><i className="b42-monitor-watch" aria-hidden="true" />관찰 점선</span>
      <span className="b42-monitor-key"><i className="b42-monitor-write" aria-hidden="true" />기록 짧은 점선</span>
    </Concept>
    <div className="b42-monitor-roles">
      <FlowNode>
        <b>실행 래퍼</b><Tag>직접 개발</Tag>
        <span><code>run-agent.sh</code> · <code>supervise.py</code></span>
        <span>앱 시작 · 시간 제한</span>
      </FlowNode>
      <i className="b42-monitor-link b42-monitor-run" aria-label="래퍼가 앱을 실행" role="img" />
      <FlowNode>
        <b><code>agent-leak-app</code></b><Tag>제공 프로그램</Tag>
        <span>부모 → worker</span>
      </FlowNode>
      <i className="b42-monitor-link b42-monitor-watch" aria-label="운영체제가 앱의 상태를 공개" role="img" />
      <FlowNode><b>커널</b><code>/proc</code></FlowNode>
      <i className="b42-monitor-link b42-monitor-watch" aria-label="watch가 커널의 값을 읽음" role="img" />
      <FlowNode>
        <b><code>monitor.sh watch</code></b><Tag>직접 개발</Tag>
        <span>프로세스별 1초 관찰</span>
      </FlowNode>
    </div>
    <p className="b42-monitor-reuse"><Tag>B4-1 재사용</Tag> <code>monitor.sh health</code> · 기존 생존 점검과 서버 자원 경고</p>
    <div className="b42-records">
      <FlowNode><span>앱이 씀</span><i className="b42-monitor-link b42-monitor-write" aria-hidden="true" />
        <b>앱 로그</b><span>앱의 계산·판단</span></FlowNode>
      <FlowNode><span><code>watch</code>가 씀</span><i className="b42-monitor-link b42-monitor-write" aria-hidden="true" />
        <b>관제 데이터 CSV</b><span>운영체제가 잰 값</span></FlowNode>
      <FlowNode><span>래퍼가 씀</span><i className="b42-monitor-link b42-monitor-write" aria-hidden="true" />
        <b>실험 기록 <code>run.txt</code></b><span>시작·종료·신호</span></FlowNode>
    </div>
    <figcaption className="b42-monitor-selftest">
      관제 도구는 실제 앱 대신 합성 프로세스로 자체 시험 145/145를 통과했습니다(조건부 제외 5개) <Tag>시험 입력</Tag>.
    </figcaption>
  </figure>;
}
