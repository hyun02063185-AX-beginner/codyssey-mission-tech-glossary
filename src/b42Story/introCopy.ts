export const workTypes = [
  ['제공 프로그램', 'agent-leak-app (고치지 않고 관찰만 함)'],
  ['직접 개발', 'monitor.sh watch, 실행 래퍼'],
  ['기존 도구 활용', 'B4-1 monitor.sh health, Linux ps·top·/proc'],
  ['환경 설정', '실행 계정, 환경변수, 키 파일'],
] as const;

export const introCopy = {
  code: 'B4-2',
  title: '컴퓨터가 갑자기 느려지거나 멈췄을 때 원인 찾기',
  lead: "이 미션은 제공 프로그램으로 세 가지 장애 — 메모리 누수(Memory Leak), CPU 과점유(CPU Spike), 교착상태(Deadlock) — 를 일부러 일으키고, 각 장애의 원인을 관찰 기록으로 설명합니다.",
  question: "컴퓨터가 갑자기 느려지거나 멈췄을 때, 무엇을 관찰해야 원인을 알아낼 수 있을까?",
  flow: '1 문제 인식 → 2 운영체제와 실행 자원 → 3 장애 관제 시스템 → 4 Memory Leak과 OOM → 5 CPU Spike → 6 Deadlock → 7 세 장애 비교와 원인 분석 · Side Quest 스케줄링 추론',
  goals: [
    "메모리 구조를 이해하고, 메모리 누수가 시스템 전체에 미치는 영향을 설명할 수 있다.",
    "특정 프로세스의 CPU 과점유가 시스템 지연을 유발하는 원리를 설명할 수 있다.",
    "자원 경쟁으로 인해 발생하는 교착상태(Deadlock)의 개념을 이해하고, 프로세스가 멈춘 상태를 시스템 도구로 식별하여 진단할 수 있다.",
    "로그와 관제 데이터를 증거로 제시하여 육하원칙에 맞게 장애 상황을 기술하고, GitHub Issue를 통해 동료 개발자와 명확하게 소통할 수 있다."
  ],
};
