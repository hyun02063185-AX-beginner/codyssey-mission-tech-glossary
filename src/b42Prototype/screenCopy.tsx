import type { ReactNode } from 'react';
import { b42Evidence } from './evidenceData';
import { numberLabel } from './figures';
import { cpuLog, deadlockLog, memoryLog } from './logExcerpts';

export const screenOrder = ['3-3', '4-4', '5-2', '6-2'] as const;
export type ScreenId = typeof screenOrder[number];

type ScreenCopy = {
  part: string;
  question: ReactNode;
  message: string;
  intro: ReactNode;
  source: string;
  supplement: ReactNode[];
  next: ReactNode;
  notes: string;
  detail: ReactNode;
  evidence: ReactNode;
};

export function Tag({ children }: { children: ReactNode }) {
  return <span className="b42-tag">{children}</span>;
}

const { firstRun, commit, evidenceDir, repo } = b42Evidence;
const sourceRoot = `https://github.com/${repo}/blob/${commit}/`;

function Reference({ file, start, end, children }: { file: string; start: number; end?: number; children?: ReactNode }) {
  const range = end === undefined ? `${start}` : `${start}–${end}`;
  return <a href={`${sourceRoot}${file}#L${start}${end === undefined ? '' : `-L${end}`}`}>
    {children ?? `${file.split('/').at(-1)} ${range}행`}
  </a>;
}

export const screens: Record<ScreenId, ScreenCopy> = {
  '3-3': {
    part: '장애 관제 시스템 만들기',
    question: '기록에 아무 변화도 없었는데, 왜 장애가 없었던 것이 아닐까?',
    message: '관찰 대상을 잘못 고르면 장애가 있어도 기록에 나타나지 않습니다.',
    intro: <>첫 실험(<code>256 / 80 / false</code>)에서 <code>watch</code>가 기록한 RSS는 약 {numberLabel(firstRun.parentRssKiB)} KiB에서 변하지 않았지만, 종료 뒤 래퍼가 받은 최대 RSS(<code>ru_maxrss</code>)는 {numberLabel(firstRun.ruMaxrssKiB)} KiB였습니다. 두 기록이 어긋난 이유를 따라가 봅니다.</>,
    source: `출처 · Codyssey_B4-2@${commit} · E-FIRST · E-OOM-256 · E-RUNS`,
    supplement: [
      <><Tag>개념</Tag> 프로세스는 다른 프로세스를 만들 수 있으며, 만든 쪽을 부모, 만들어진 쪽을 자식이라 합니다.</>,
      <><code>ru_maxrss</code>는 부모가 거둔 자식의 최대값도 반영하므로 부모 자신만의 값이라고 단정할 수 없습니다.</>,
      <><Tag>실측</Tag> 첫 실행 기록은 worker 기록이 없어 지우고 같은 조건으로 다시 실행했습니다({firstRun.durationS}초 ↔ 32.7초). 실행은 15회였고 그중 14회의 기록을 보존했습니다.</>,
    ],
    next: 'worker의 메모리는 한 방향으로만 늘다가 프로세스가 끝났습니다. 늘어난 메모리가 무엇이고, 왜 끝났는지 분석합니다.',
    notes: '“기록이 평평하면 장애가 없는 걸까요?”로 시작해 단계 4(불일치)에서 멈추고 학습자가 이유를 추측하게 한 뒤 단계 5로 넘긴다. 래퍼가 자식을 찾는 방법(시작 후 15초 동안 첫 자식을 찾아 두 번째 watch를 붙임)은 근거 접힘의 README 설계 4로 보낸다. 이 실수를 Owner가 저질렀다고 쓰지 않는다 — 수행 기록의 결함과 수정으로만 말한다.',
    detail: <p>첫 실험은 메모리 누수 시나리오가 시작되는 조건이었습니다. 두 기록이 맞지 않는 이유를 찾자, 앱은 처음 실행된 부모 프로세스가 자식 프로세스(worker)를 하나 만들고 실제 작업은 worker에서 하는 구조였습니다. 관찰 대상을 worker까지 넓혀 같은 조건으로 다시 실행하자, worker RSS가 {numberLabel(b42Evidence.worker256.samples[0][1])} KiB에서 {numberLabel(b42Evidence.worker256.samples.at(-1)![1])} KiB까지 늘어나는 모습이 보였습니다.</p>,
    evidence: <>
      <ul>
        <li><b>E-FIRST</b> · <Reference file="docs/mission/RESUME.md" start={84} /> · <Reference file="docs/mission/RESUME.md" start={109} end={114} /> · <Reference file="README.md" start={99} end={111} />. 첫 실행 표본은 보존되지 않았습니다.</li>
        <li><b>E-OOM-256</b> · <Reference file={evidenceDir + 'oom-memoryguard.txt'} start={186} end={293} /></li>
        <li><b>E-RUNS</b> · <Reference file="docs/mission/RESUME.md" start={80} end={97} /></li>
      </ul>
      <p>래퍼는 시작 후 15초 동안 첫 자식을 찾아 두 번째 <code>watch</code>를 붙입니다. <Reference file="README.md" start={175}>README 설계 4 · 175행</Reference></p>
      <pre><code>worker 미관측(결함): 첫 실행에서 watch가 부모(RSS 2,200 KiB 고정)만 기록했다. ru_maxrss는 299,884 KiB였다.</code></pre>
    </>,
  },
  '4-4': {
    part: 'Memory Leak과 OOM',
    question: <><code>MEMORY_LIMIT</code>을 바꾸면 무엇이 달라지고, 그것은 해결일까?</>,
    message: '한도는 메모리가 늘어나는 기울기가 아니라 끝나는 시점을 바꿉니다 — 임시 조치입니다.',
    intro: <>다른 값(<code>80 / false</code>)을 그대로 두고 <code>MEMORY_LIMIT</code>만 바꾼 실행을 재생합니다. worker의 메모리가 늘어나는 속도와 부모 프로세스가 끝나는 시점을 비교해 봅니다.</>,
    source: `출처 · Codyssey_B4-2@${commit} · E-OOM-128/200/256 · E-CPU-300 · 실측 재생`,
    supplement: [
      <><Tag>미확인</Tag> 한도별 1회, 128–256 구간만 측정했습니다. 256과 300 사이는 시험하지 않았습니다.</>,
      <><Tag>실측</Tag> 같은 조건(<code>80 / false</code>)에서 300·512는 CPU 부하 시나리오를 시작했습니다.</>,
      <>근본 해결은 메모리를 해제하지 않는 코드를 고치는 것입니다. 제공 앱에서 시험하지 않았습니다.</>,
    ],
    next: '한도를 올리자 앱이 다른 장애로 넘어갔습니다. 이번에는 CPU를 봅니다.',
    notes: '세 곡선을 차례로 재생해 기울기가 같다는 것을 먼저 보게 한 뒤 질문: “한도를 1,000으로 올리면요?” — 시험하지 않았다고 답한다. 관측한 사실은 같은 조건(80 / false)에서 300·512를 주자 CPU 부하 시나리오가 시작되었다는 것뿐이다. 512를 넘는 값은 실행 래퍼의 검증 규칙이 거부하며, 앱 자체가 그 값을 어떻게 다루는지는 확인하지 않았다.',
    detail: <p><code>CPU_MAX_OCCUPY=80</code>, <code>MULTI_THREAD_ENABLE=false</code>를 그대로 두고 <code>MEMORY_LIMIT</code>만 128·200·256으로 바꿔 각각 한 번씩 실행했습니다. 한도가 클수록 생존 시간이 길어졌습니다. 메모리가 늘어나는 속도는 거의 같고 끝나는 높이만 달랐으므로, 이 조건에서는 끝나는 시점을 늦춘 임시 조치입니다.</p>,
    evidence: <>
      <ul>
        <li><b>E-OOM-128/200/256</b> · <Reference file={evidenceDir + 'oom-memoryguard.txt'} start={3} end={90} /> · <Reference file={evidenceDir + 'oom-memoryguard.txt'} start={91} end={185} /> · <Reference file={evidenceDir + 'oom-memoryguard.txt'} start={186} end={293} /></li>
        <li><b>E-CPU-300</b> · <Reference file={evidenceDir + 'oom-memoryguard.txt'} start={294} end={386} /></li>
      </ul>
      <pre><code>{memoryLog}</code></pre>
    </>,
  },
  '5-2': {
    part: 'CPU Spike',
    question: '앱이 기록한 부하와 운영체제가 측정한 CPU 사용률은 왜 다르게 보였을까?',
    message: '앱이 스스로 계산한 부하와 운영체제가 잰 CPU는 다른 지표입니다. 이 실행에서 운영체제 측정으로는 CPU 급상승을 관측하지 못했습니다.',
    intro: <>같은 실행(<code>512 / 100 / false</code>)에서 앱 로그의 <code>Current Load</code>와 운영체제가 잰 worker CPU 표본을 같은 시간축에 놓았습니다.</>,
    source: `출처 · Codyssey_B4-2@${commit} · E-CPU-100 · E-CPU-ALL · E-INDEX`,
    supplement: [
      <><Tag>개념</Tag> 감시 로직(Watchdog 역할)은 작업이 자원을 지나치게 쓰거나 응답하지 않을 때 작업을 멈추거나 다시 시작합니다.</>,
      <><Tag>해석</Tag> 이 앱은 자기 부하 지표가 기준을 넘으면 스스로 끝나는 것으로 보입니다.</>,
      <><Tag>확인 필요</Tag> 로그에는 <code>Watchdog</code>이라는 단어가 없습니다. 이 메시지를 과제의 Watchdog 종료 로그로 볼지는 확인이 필요합니다.</>,
    ],
    next: <>그렇다면 <code>CPU_MAX_OCCUPY</code>를 바꾸면 무엇이 달라지고, 그 비교로 무엇을 말할 수 있을까요?</>,
    notes: '“왜 다를까?”의 답을 확정하지 않는다 — 관측된 사실(두 지표의 차이)과 미확인(앱 지표의 계산 방식)만 말한다. “80과 100 모두 약 50%에서 위반했다”는 관찰에서 위반 기준이 50% 근처로 보인다는 해석은 근거 접힘에만 [해석]으로 둔다(두 값에서 본 해석).',
    detail: <p>앱 로그의 <code>Current Load</code>는 처음 기록된 뒤 약 3초마다 올라갔고, 마지막 부하 기록 약 0.1초 뒤에 <code>CPU Threshold Violated!</code>를 남겼습니다. 부모는 <code>SIGTERM</code>으로 끝났고 래퍼는 신호를 보내지 않았습니다. <code>Current Load</code>가 무엇을 어떻게 계산하는지는 확인할 수 없습니다. 확인한 것은 두 지표가 이 실행에서 크게 달랐다는 사실까지입니다.</p>,
    evidence: <>
      <ul>
        <li><b>E-CPU-100</b> · <Reference file={evidenceDir + 'cpu-threshold.txt'} start={113} end={207} /> · <Reference file={evidenceDir + 'cpu-threshold.txt'} start={168} end={176}>아래 로그 9줄 · 168–176행</Reference></li>
        <li><b>E-CPU-ALL</b> · <Reference file="docs/reports/issue-2-cpu-threshold.md" start={12} /> · <Reference file="docs/reports/issue-2-cpu-threshold.md" start={56} /></li>
        <li><b>E-INDEX</b> · <Reference file="docs/mission/evidence.md" start={7} end={20}>Mission Core #4 PARTIAL · 증빙 색인 7–20행</Reference></li>
      </ul>
      <pre><code>{cpuLog}</code></pre>
      <p><Tag>해석</Tag> 80과 100에서 모두 약 50%에서 위반했습니다. 이 두 값에서는 기준이 50% 근처로 보이지만 앱의 계산 방식은 확인하지 못했습니다.</p>
    </>,
  },
  '6-2': {
    part: 'Deadlock',
    question: '두 스레드가 두 자원을 어떤 순서로 잡으면 서로를 영원히 기다릴까?',
    message: '두 스레드가 자원을 반대 순서로 잡으면 대기 화살표가 원을 이룹니다(순환 대기). 같은 순서로 잡으면 원이 생기지 않습니다.',
    intro: <>각자 하나씩 자원을 쥔 두 스레드가 서로가 가진 자원을 기다리며 어느 쪽도 진행하지 못하는 상태를 교착상태(Deadlock)라 합니다.</>,
    source: `출처 · Codyssey_B4-2@${commit} · E-DL1 · E-DL2 · E-README-DL`,
    supplement: [
      <><Tag>개념</Tag> 한 번에 한 스레드만 쓰는 <b>상호 배제</b>, 자원을 쥔 채 기다리는 <b>점유 대기</b>, 쓰는 자원을 빼앗지 않는 <b>비선점</b>, 서로를 기다리는 <b>순환 대기</b>가 함께 있으면 교착상태가 생깁니다.</>,
      <><Tag>미확인</Tag> 이번 로그는 네 조건과 맞지만 앱의 실제 락 구현은 확인할 수 없습니다.</>,
    ],
    next: '로그는 멈췄지만 프로세스는 살아 있었습니다. 이것이 정상이 아니라는 것을 무엇으로 증명할까요?',
    notes: '네 조건의 예방·회피·탐지 알고리즘은 용어사전으로. 두 번째 실행(60초 제한)도 같은 순서·같은 결과였음을 근거 접힘에서 가리킨다.',
    detail: <p><code>MULTI_THREAD_ENABLE=true</code>(<code>512 / 30 / true</code>)로 실행하자 시작 약 7초 뒤 작업 스레드 두 개가 생겼습니다. Thread-1은 <code>Shared_Memory_A</code>를, Thread-2는 <code>Socket_Pool_B</code>를 획득했고, 약 2초 뒤 각자 상대가 가진 자원을 기다린다는 <code>BLOCKED</code> 로그를 남긴 뒤 로그가 더 늘지 않았습니다. 두 스레드가 자원 두 개를 서로 반대 순서로 잡아 각자 하나를 쥔 채 상대의 자원을 기다리는 순환 대기가 생긴 것으로 봅니다.</p>,
    evidence: <>
      <ul>
        <li><b>E-DL1</b> · <Reference file={evidenceDir + 'deadlock.txt'} start={1} end={170} /> · <Reference file={evidenceDir + 'deadlock.txt'} start={59} end={68}>아래 로그 4줄 · 59–68행</Reference></li>
        <li><b>E-DL2</b> · <Reference file={evidenceDir + 'deadlock.txt'} start={171} end={310} />. 두 번째 실행에서도 같은 획득·대기 순서가 나타났고 60초 시간 제한으로 끝났습니다.</li>
        <li><b>E-README-DL</b> · <Reference file="README.md" start={431} end={497}>README 순환 대기 추론도 · 431–497행</Reference></li>
      </ul>
      <pre><code>{deadlockLog}</code></pre>
    </>,
  },
};
