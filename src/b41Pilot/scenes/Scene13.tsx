import infographic from '../b41-summary-infographic.png';

const description = 'B4-1 Linux 서버 보안과 자동 모니터링. OrbStack Ubuntu에서 UFW와 SSH 20022, 일반 계정 인증 및 root 로그인 차단, agent-common·agent-core 그룹과 파일 권한 750을 설정합니다. 환경변수를 제공 Agent에 전달하여 agent-admin으로 실행하고 TCP 15034 대기와 CPU·메모리 반복 부하를 생성합니다. cron이 매분 monitor.sh로 프로세스·포트 및 Linux 자원을 점검해 운영 로그에 측정값을 남기며, logrotate가 하루 한 번 9 MiB 기준으로 최대 10개 파일을 유지합니다.';

export default function Scene13() {
  return <figure className="b41v-infographic" data-story-diagram>
    <a href={infographic} target="_blank" rel="noreferrer" aria-label="B4-1 종합 인포그래픽 원본 크기로 보기 (새 탭)">
      <img src={infographic} width={1672} height={941} alt={description}/>
    </a>
    <figcaption className="story-role-sub">
      원본 크기로 보려면 이미지를 클릭하세요. logrotate는 별도 타이머로 실행됩니다.
      그룹 관계는 동일한 사용자가 여러 그룹에 소속될 수 있음을 나타냅니다.
    </figcaption>
  </figure>;
}
