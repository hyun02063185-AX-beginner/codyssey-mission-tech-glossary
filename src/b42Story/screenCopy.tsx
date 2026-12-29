import type { ReactNode } from 'react';
import { b42Evidence } from './evidenceData';
import { isDeepScreen, type ScreenId, type SideScreenId } from './navigation';
import { mainCopy } from './mainCopy';
import { preventionCopy } from './preventionCopy';
import { Tag } from './tag';

type ScreenCopy = {
  part: string;
  short: string;
  question: string;
  message: string;
  intro: ReactNode;
  source: ReactNode;
  supplement: readonly ReactNode[];
  next: ReactNode;
  notes: string;
  detail: ReactNode;
  evidence: ReactNode;
  terms: readonly string[];
};

export { Tag };

const { commit, evidenceDir, repo } = b42Evidence;
const sourceRoot = 'https://github.com/' + repo + '/blob/' + commit + '/';

function Reference({ file, start, end, children }: { file: string; start?: number; end?: number; children?: ReactNode }) {
  const path = file.startsWith('ev/') ? evidenceDir + file.slice(3) : file;
  const fragment = start === undefined ? '' : '#L' + start + (end === undefined ? '' : '-L' + end);
  const location = start === undefined ? path : path + ' ' + (end === undefined ? start : start + '–' + end) + '행';
  return <a href={sourceRoot + path + fragment}>{children ?? location}</a>;
}

type ReferenceEntry = readonly [key: string, file: string, start?: number, end?: number];

function References({ entries }: { entries: readonly ReferenceEntry[] }) {
  return <ul>{entries.map(([key, file, start, end]) =>
    <li key={key + file + start}><b>{key}</b> · <Reference file={file} start={start} end={end} /></li>)}</ul>;
}

export const screenGroups: readonly { title: string; ids: readonly ScreenId[] }[] = [
  { title: '장애 분석 준비', ids: ['1', '2', '3', '4'] },
  { title: '메모리', ids: ['5', '6'] },
  { title: 'CPU', ids: ['7', '8'] },
  { title: '교착상태', ids: ['9', '10', '11'] },
  { title: '종합', ids: ['12'] },
  { title: '보너스 · Side Quest', ids: ['SQ-1', 'SQ-2', 'SQ-3'] },
  { title: '교착상태 심화 · Side Quest', ids: ['DP-1', 'DP-2', 'DP-3'] },
];

export const termTitles: Record<string, string> = {
  "memory-leak": "Memory Leak",
  "cpu-spike": "CPU Spike",
  "deadlock": "Deadlock",
  "futex": "Futex",
  "observability": "Observability",
  "process-id": "PID",
  "process": "Process",
  "cpu-usage": "CPU",
  "memory-usage": "MEM",
  "kernel": "커널",
  "thread": "Thread",
  "stack": "Stack",
  "heap-memory": "Heap Memory",
  "concurrency": "Concurrency",
  "ps-l": "ps -L",
  "top-h": "top -H",
  "environment-variable": "환경 변수",
  "docker": "Docker",
  "ps": "ps",
  "top": "top",
  "out-of-memory": "OOM",
  "resource-exhaustion": "Resource Exhaustion",
  "workaround": "Workaround",
  "before-after-experiment": "Before/After Experiment",
  "root-cause-analysis": "Root Cause Analysis",
  "scheduler": "Scheduler",
  "watchdog": "Watchdog",
  "verification": "Verification",
  "lock": "Lock",
  "mutex": "Mutex",
  "race-condition": "Race Condition",
  "github-issue": "Issue",
  "round-robin-scheduling": "Round-Robin",
  "first-come-first-served": "FCFS",
  "priority-scheduling": "Priority",
};

export const sideCopy: Record<SideScreenId, ScreenCopy> = {
  'SQ-1': {
    part: "Side Quest · 스케줄링 추론",
    short: "실제 로그의 실행 순서",
    question: "로그에서 읽는 작업 실행 순서",
    message: "로그 시각과 순서에서 앱 내부 스케줄러의 차례와 한 번의 실행 몫을 읽는다.",
    intro: "스케줄링은 여러 작업이 실행 기회를 나눠 쓰는 순서를 정하는 방법이다. 정상 시나리오의 앱 로그에는 Thread-A·B·C가 번갈아 실행한 기록이 있다.",
    source: <>출처 · Codyssey_B4-2@{commit} · {<><Tag>{"실측"}</Tag>{" E-SCHED · "}<Tag>{"해석"}</Tag>{" 같은 차례 안의 실행 구간"}</>}</>,
    supplement: [
      <>로그 줄은 A → B → C 순서로 돌아가며, 각 작업이 한 차례에 최대 두 단계(약 100 ms)를 기록하고 <code>Preempted. Progress saved</code>를 남긴 뒤 다음 차례에 이어 갔다. 마지막 차례에는 남은 한 단계만 기록하고 끝났고, 정상 실행 3회 모두 같은 순서였다. <Tag>실측</Tag></>,
      <>{"로그 사건 사이를 실행 구간으로 보는 것은 해석이다. 이 앱 로그로 Linux 커널의 스케줄링 방식은 판단할 수 없다. "}<Tag>{"해석"}</Tag>{" "}<Tag>{"미확인"}</Tag></>,
    ],
    next: "이 실행 순서가 대표적인 세 스케줄링 방식 가운데 어느 것과 맞는지 비교한다.",
    notes: "앱이 시작할 때 남긴 `nice=10`은 커널에 대한 우선순위 힌트이며 앱 내부 작업 스케줄링과 별개라는 점을 근거 접힘에만.",
    detail: <p>{"정상 실행 기록에서 세 작업이 같은 순서를 반복했고, 한 차례의 진행률과 중단 뒤 이어 가는 시각이 앱 로그에 남았다. 단계 로그와 로그 사이의 해석 구간을 나누어 읽는다."}</p>,
    evidence: <><References entries={[
      ["E-SCHED", "ev/scheduler-bonus.txt", 4, 28],
      ["E-SCHED 반복 기록", "ev/scheduler-bonus.txt", 1, 80],
      ["E-BONUS", "docs/reports/bonus-scheduling.md"],
    ]} /><pre><code>{b42Evidence.scheduler.events.map(({ clock, who, text }) => clock + ' [' + who + '] ' + text).join('\n')}</code></pre></>,
    terms: ["scheduler", "round-robin-scheduling"],
  },
  'SQ-2': {
    part: "Side Quest · 스케줄링 추론",
    short: "FCFS · Round-Robin · Priority 비교",
    question: "세 스케줄링 방식의 시간축 비교",
    message: "같은 세 작업의 실행 순서와 한 차례의 몫을 비교하면 방식별 차이가 보인다.",
    intro: "FCFS는 먼저 도착한 작업을 끝까지 실행한다. Round-Robin은 고정된 몫만큼 번갈아 실행하고 Priority는 우선순위가 높은 작업을 먼저 실행한다.",
    source: <>출처 · Codyssey_B4-2@{commit} · {<><Tag>{"개념도"}</Tag>{" 실행 규칙 비교 · "}<Tag>{"계산"}</Tag>{" 시간 결과 · E-SCHED"}</>}</>,
    supplement: [
      <>{"로그에서 A가 끝나기 전에 B가 시작됐고, 작업마다 같은 몫을 받았다. 고정된 몫과 순환 순서는 Round-Robin과 가장 잘 맞는다. "}<Tag>{"해석"}</Tag></>,
      <>{"Priority의 그림은 C > B > A라는 가정의 예이다. 같은 우선순위에서 Round-Robin을 쓰는 혼합 방식은 로그로 배제할 수 없다. "}<Tag>{"해석"}</Tag></>,
    ],
    next: "Round-Robin과 다른 방식이 각각 어떤 서비스에 어울리는지 살펴본다.",
    notes: "Priority 가정(C > B > A)은 비교를 위한 연출 가정이며 앱의 실제 우선순위가 아님을 강조한다.",
    detail: <p>{<><strong>{"FCFS(First-Come, First-Served)"}</strong>{"는 먼저 도착한 작업을 끝까지 실행한 뒤 다음 작업을 실행한다. "}<strong>{"Round-Robin"}</strong>{"은 작업마다 정해진 시간 몫만큼 돌아가며 실행하고, 끝나지 않은 작업은 다음 차례에 이어서 실행한다. "}<strong>{"Priority Scheduling"}</strong>{"은 우선순위가 높은 작업을 먼저 실행한다 "}<code>{"[개념]"}</code>{". 같은 세 작업을 세 방식으로 그린 시간축을 SQ-1의 실제 로그와 "}<strong>{"순서와 한 차례의 몫"}</strong>{"으로 비교하면, 고정된 몫과 순환 순서가 보이는 Round-Robin과 가장 잘 맞는다 "}<code>{"[해석]"}</code>{"."}</>}</p>,
    evidence: <><References entries={[
      ["E-SCHED", "ev/scheduler-bonus.txt", 4, 28],
      ["E-BONUS", "docs/reports/bonus-scheduling.md"],
    ]} /></>,
    terms: ["first-come-first-served", "round-robin-scheduling", "priority-scheduling", "scheduler"],
  },
  'SQ-3': {
    part: "Side Quest · 스케줄링 추론",
    short: "장단점과 어울리는 서비스",
    question: "스케줄링 방식별 장단점과 어울리는 서비스",
    message: "응답성·처리량·중요도 가운데 서비스가 우선하는 요구에 맞춰 방식을 고른다.",
    intro: "세 방식은 작업에 차례를 주는 기준이 다르다. 그 차이가 응답 시간, 작업 전환, 오래 밀리는 작업에 영향을 준다.",
    source: <>출처 · Codyssey_B4-2@{commit} · {<><Tag>{"개념"}</Tag>{" E-BONUS의 장단점과 서비스 예"}</>}</>,
    supplement: [
      <>{"짧은 응답이 필요한 대화형·시분할 서비스에는 Round-Robin을 쓸 수 있다. "}<Tag>{"개념"}</Tag></>,
      <>{"순서가 중요한 배치 처리에는 FCFS를, 중요한 작업의 지연을 줄여야 하는 실시간·제어에는 Priority를 쓸 수 있다. "}<Tag>{"개념"}</Tag></>,
    ],
    next: "본편 흐름으로 돌아간다.",
    notes: "공식 보너스 요구(장단점·적합 서비스)에 대응하는 화면. 기아·우선순위 역전·aging은 용어 링크로만.",
    detail: <p>{<>{"Round-Robin은 모든 작업이 짧은 간격으로 차례를 받아 응답 시간이 고르지만, 작업을 자주 바꾸는 비용이 들고 긴 작업은 늦게 끝난다. FCFS는 단순하고 작업 전환이 적지만, 긴 작업 하나가 뒤의 짧은 작업을 모두 붙잡을 수 있다. Priority는 중요한 작업을 먼저 처리하지만, 우선순위가 낮은 작업이 계속 밀리는 기아 문제가 생길 수 있다 "}<code>{"[개념]"}</code>{"."}</>}</p>,
    evidence: <><References entries={[
      ["E-BONUS", "docs/reports/bonus-scheduling.md"],
    ]} /></>,
    terms: ["round-robin-scheduling", "first-come-first-served", "priority-scheduling", "scheduler"],
  },
};

export function titleOf(id: ScreenId) {
  if (isDeepScreen(id)) return preventionCopy[id].title;
  return id in sideCopy ? sideCopy[id as SideScreenId].short : mainCopy[id as keyof typeof mainCopy].title;
}
