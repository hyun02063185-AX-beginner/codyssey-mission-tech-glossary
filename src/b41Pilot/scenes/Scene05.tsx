import { useState } from 'react';
import { accessCopy } from '../copy';
import { folderAccess, folderGroups, memberships } from '../simulation';

const description = '세 계정의 그룹 소속과 디렉터리의 소유 그룹을 연결하고, 권한 2770에 따른 읽기·쓰기 결과를 표시합니다.';
const groups = ['common', 'core'] as const;
const accountRoles = ['운영 계정', '개발 계정', '제한 계정 (검증용)'];
const accountY = (index: number) => 48 + index * 170;
const groupY = { common: 70, core: 300 };
const folderY = (index: number) => 48 + index * 175;

const memberMobilePaths = [
  ['M55,108 C55,146 76,146 76,180', 'M55,108 C55,152 235,152 235,180'],
  ['M164,108 C164,153 88,153 88,180', 'M164,108 C164,150 249,150 249,180'],
  ['M273,108 C273,156 100,156 100,180'],
];
const ownerMobilePaths = [
  'M81,268 V280 H14 V374 H34',
  'M248,268 V280 H314 V474 H304',
  'M314,474 V574 H304',
];

type DiagramProps = {
  account: number;
  access: ReturnType<typeof folderAccess>;
  memberOf: ReadonlySet<string>;
};

function DesktopDiagram({ account, access, memberOf }: DiagramProps) {
  return <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 560" role="img" aria-label={description}>
    <g className="u-sub faint" fontWeight="700">
      <text x="0" y="24">계정 <tspan fontWeight="500">← STEP 3</tspan></text>
      <text x="440" y="24">그룹 <tspan fontWeight="500">← STEP 3</tspan></text>
      <text x="920" y="24" className="t-sel">디렉터리 — 권한 <tspan className="mono">2770</tspan></text>
    </g>
    <g className="u-sub faint" textAnchor="middle">
      <text x="370" y="24">소속</text><text x="870" y="24">소유 그룹</text>
    </g>
    {memberships.map((memberGroups, index) => memberGroups.map(group => {
      const from = accountY(index) + 60;
      const to = groupY[group] + 75;
      return <path key={group + index} className={index === account ? 'edge e-sel' : 'edge thin'}
        d={`M300,${from} C370,${from} 370,${to} 440,${to}`}/>;
    }))}
    {folderGroups.map((group, index) => {
      const from = groupY[group] + 75 + (group === 'core' ? (index === 1 ? -14 : 14) : 0);
      const to = folderY(index) + 80;
      return <path key={index} className={access[index] === 'rw' ? 'edge e-ok' : 'edge e-off'}
        d={`M820,${from} C870,${from} 870,${to} 920,${to}`}/>;
    })}
    {accessCopy.accounts.map((name, index) => {
      const y = accountY(index);
      const selected = index === account;
      return <g key={name} className={selected ? undefined : 'quiet'} data-account={name}>
        <rect x="0" y={y} width="300" height="120" rx="14" className={selected ? 'node n-sel' : 'node'}/>
        <text x="22" y={y + 50} className="u-key mono">{name}</text>
        <text x="22" y={y + 90} className="u-sub muted">{accountRoles[index]}</text>
      </g>;
    })}
    {groups.map(group => {
      const y = groupY[group];
      const member = memberOf.has(group);
      return <g key={group} className={member ? undefined : 'quiet'}>
        <rect x="440" y={y} width="380" height="150" rx="14" className="node"/>
        <text x="462" y={y + 44} className="u-key mono">{accessCopy.groups[group]}</text>
        <text x="462" y={y + 80} className="u-sub muted">구성원 {group === 'common' ? 'admin · dev · test' : 'admin · dev'}</text>
        <text x="462" y={y + 124} className={member ? 'u-key t-sel' : 'u-key t-no'}>
          {member ? '✓ 선택한 계정이 구성원' : '✕ 선택한 계정은 구성원 아님'}
        </text>
      </g>;
    })}
    {account === 2 && <text x="440" y="496" className="u-sub muted">
      agent-test는 구성원도 아니고 ACL 항목도
      <tspan x="440" dy="26">없어 ‘그 외 사용자’ 권한 <tspan className="mono">---</tspan> 이 적용</tspan>
    </text>}
    {accessCopy.folders.map((folder, index) => {
      const y = folderY(index);
      const allowed = access[index] === 'rw';
      return <g key={folder} data-folder={index} data-access={access[index]}>
        <rect x="920" y={y} width="360" height="160" rx="14" className="node"/>
        <text x="942" y={y + 42} className="u-key mono">{folder}</text>
        <text x="942" y={y + 74} className="u-sub muted">소유 그룹 <tspan className="mono">{accessCopy.groups[folderGroups[index]]}</tspan></text>
        <rect x="942" y={y + 92} width="316" height="52" rx="10" className={allowed ? 'res-ok' : 'res-no'}/>
        <text x="1100" y={y + 128} textAnchor="middle" className={allowed ? 'u-result res-ok-t' : 'u-result res-no-t'}>
          {allowed ? '✓ 읽기 · 쓰기' : '✕ 거부'}
        </text>
      </g>;
    })}
  </svg>;
}

function MobileDiagram({ account, access, memberOf }: DiagramProps) {
  return <svg className="b41v-svg b41v-narrow" viewBox="0 0 328 680" role="img" aria-label={description} fontSize="14">
    <text x="6" y="24" fontWeight="800" className="faint">계정</text>
    <text x="322" y="24" textAnchor="end" className="faint">소속 · 실측 S3-A</text>

    {memberMobilePaths.map((paths, index) => paths.map(path => <path key={path} d={path}
      className={index === account ? 'edge e-sel' : 'edge thin'}/>))}
    {accessCopy.accounts.map((name, index) => {
      const x = 6 + 109 * index;
      const selected = index === account;
      return <g key={name} className={selected ? undefined : 'quiet'} data-account={name}>
        <rect x={x} y="42" width="98" height="66" rx="9" className={selected ? 'node n-sel' : 'node'}/>
        <text x={x + 49} y="63" textAnchor="middle" fontWeight="800" className="mono">
          agent-<tspan x={x + 49} dy="17">{name.slice('agent-'.length)}</tspan>
        </text>
        <text x={x + 49} y="99" textAnchor="middle" className="muted">{accountRoles[index].split(' (')[0]}</text>
      </g>;
    })}

    {ownerMobilePaths.map((path, index) => <path key={path} d={path}
      className={access[index] === 'rw' ? 'edge e-ok' : 'edge e-off'}/>)}
    {groups.map((group, index) => {
      const x = index === 0 ? 6 : 173;
      const member = memberOf.has(group);
      return <g key={group} className={member ? undefined : 'quiet'}>
        <rect x={x} y="180" width="149" height="88" rx="9" className="node"/>
        <text x={x + 12} y="204" className="mono" fontSize="16" fontWeight="800">{accessCopy.groups[group]}</text>
        <text x={x + 12} y="225" className="muted">{group === 'common' ? 'admin · dev · test' : 'admin · dev'}</text>
        <text x={x + 12} y="250" fontWeight="700" className={member ? 't-sel' : 'k-no'}>
          {member ? '✓ 구성원' : '✕ 구성원 아님'}
        </text>
      </g>;
    })}

    <text x="34" y="301" fontWeight="800">디렉터리 · 권한 2770</text>
    <text x="34" y="322" className="faint">소유 그룹 실측 S3-B1 · 결과 회귀 기록</text>
    {accessCopy.folders.map((folder, index) => {
      const y = 334 + index * 100;
      const allowed = access[index] === 'rw';
      return <g key={folder} data-folder={index} data-access={access[index]}>
        <rect x="34" y={y} width="270" height="82" rx="9" className="node"/>
        <text x="46" y={y + 25} fontSize="16" fontWeight="800" className="mono">{folder}</text>
        <text x="46" y={y + 51} className="muted">소유 그룹</text>
        <text x="46" y={y + 70} className="mono muted">{accessCopy.groups[folderGroups[index]]}</text>
        <rect x="183" y={y + 43} width="106" height="28" rx="6" className={allowed ? 'res-ok' : 'res-no'}/>
        <text x="236" y={y + 62} textAnchor="middle" fontSize="15" className={allowed ? 'res-ok-t' : 'res-no-t'}>
          {allowed ? '✓ 읽기 · 쓰기' : '✕ 거부'}
        </text>
      </g>;
    })}
    {account === 2 && <text x="34" y="640" className="muted">
      agent-test는 소유 그룹과 ACL에 없어
      <tspan x="34" dy="21">‘그 외 사용자’ 권한 --- 이 적용된다.</tspan>
    </text>}
  </svg>;
}

export default function Scene05() {
  const [account, setAccount] = useState(0);
  const access = folderAccess(account);
  const memberOf = new Set<string>(memberships[account]);

  return <>
    <section className="b41v-panel b41v-install-tree" aria-label="Ubuntu 설치 환경의 파일 배치">
      <h2 className="story-role-key">파일 구조와 역할별 접근 권한</h2>
      <div className="b41v-tree-columns">
        <ul className="b41v-tree"><li><code>/opt/agent-app/</code>
          <ul><li><code>bin/</code>
            <ul><li><code>agent-app-linux-x86</code><span>제공 Agent 실행 프로그램 · STEP 6</span></li>
            <li><code>monitor.sh</code><span>직접 개발 · agent-dev:agent-core · 750 (STEP 7)</span></li></ul>
          </li><li><code>upload_files/</code><span>공용 작업 공간</span></li>
          <li><code>api_keys/</code><span>보안 정보 저장 공간</span>
            <ul><li><code>secret.key</code><span>키 파일 · STEP 5</span></li></ul>
          </li></ul>
        </li></ul>
        <div>
          <ul className="b41v-tree"><li><code>/etc/default/agent-app</code><span>실행 환경 설정 파일 · STEP 5</span></li></ul>
          <ul className="b41v-tree"><li><code>/var/log/agent-app/</code>
            <ul><li><code>agent_app.log</code><span>Agent 실행 시 자체 동작 기록</span></li>
            <li><code>monitor.log</code><span>monitor.sh의 점검 기록 · STEP 9</span></li></ul>
          </li></ul>
        </div>
      </div>
      <p className="story-role-sub">GitHub 소스와 별도로 Ubuntu에 설치되는 경로입니다. /opt/agent-app 경로 선택은 자체 설계이며 로그 파일은 실행·기록에 따라 생성됩니다.</p>
    </section>
  <section className="b41v-panel b41v-refine-panel b41v-file-permissions" aria-label="monitor.sh 파일 권한">
    <h2 className="story-role-key">같은 그룹이어도 파일 소유자에 따라 권한이 달라집니다.</h2>
    <div className="b41v-permission-layout">
      <div className="b41v-file-identity">
        <code className="story-role-code-key">monitor.sh</code>
        <dl><dt>소유자</dt><dd><code>agent-dev</code></dd><dt>소유 그룹</dt><dd><code>agent-core</code></dd><dt>권한</dt><dd><code>750</code></dd></dl>
        <div className="b41v-mode-bits">
          <span><b>7 · rwx</b>소유자</span><span><b>5 · r-x</b>그룹</span><span><b>0 · ---</b>기타</span>
        </div>
      </div>
      <table className="b41v-permission-table">
        <thead><tr><th scope="col">계정 · 역할</th><th scope="col">읽기</th><th scope="col">수정</th><th scope="col">실행</th></tr></thead>
        <tbody>{[
          ['agent-dev', '개발 · 소유자', true, true, true],
          ['agent-admin', '운영 · core 그룹', true, false, true],
          ['agent-test', '테스트 · 기타', false, false, false],
        ].map(([name, role, ...permissions]) => <tr key={String(name)}>
          <th scope="row"><code>{name}</code><small>{role}</small></th>
          {permissions.map((allowed, index) => <td key={index} className={allowed ? 'b41v-text-ok' : 'b41v-text-no'}>{allowed ? '✓ 가능' : '✕ 불가'}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <p className="story-role-sub">STEP 7에서 적용할 파일 권한 · 실제 시연은 개발 계정으로 권한 검증, 운영 계정으로 Agent와 monitor.sh 실행</p>
  </section>
    <div className="b41v-controls">
      <div className="b41v-control-set">
        <span className="b41v-control-label">계정 선택</span>
        <div className="b41v-seg b41v-account-options" role="group" aria-label="계정 선택">
          {accessCopy.accounts.map((name, index) => <button className="b41v-mono" key={name} type="button"
            aria-pressed={index === account} onClick={() => setAccount(index)}>{name}</button>)}
        </div>
      </div>
    </div>
    <div className="b41v-drawing">
      <DesktopDiagram account={account} access={access} memberOf={memberOf}/>
      <MobileDiagram account={account} access={access} memberOf={memberOf}/>
      <p className="b41v-sr-only" role="status">
        {accessCopy.accounts[account]} 소속 {Array.from(memberOf, group => 'agent-' + group).join(', ')}. 실측 S3-A.
        {' '}{accessCopy.folders.map((folder, index) => folder + ' ' + (access[index] === 'rw' ? '읽기·쓰기' : '접근 거부')).join(', ')}. 회귀 기록.
      </p>
    </div>
  </>;
}
