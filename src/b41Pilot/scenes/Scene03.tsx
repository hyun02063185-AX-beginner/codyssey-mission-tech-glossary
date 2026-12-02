import { useState } from 'react';
import { accessCopy } from '../copy';
import { folderAccess, folderGroups, memberships } from '../simulation';

const description = '세 계정의 그룹 소속, 세 폴더의 소유 그룹과 권한 2770, 계정별로 시험한 읽기·쓰기 결과를 잇는 관계도';
const groups = ['common', 'core'] as const;
const accountRoles = ['운영 계정', '개발 계정', '제한 계정 (검증용)'];
const memberDesktopPaths = [
  ['M440,135 C570,135 570,190 700,190', 'M440,135 C580,135 560,480 700,480'],
  ['M440,345 C580,345 560,200 700,200', 'M440,345 C570,345 570,470 700,470'],
  ['M440,555 C590,555 550,210 700,210'],
];
const ownerDesktopPaths = [
  'M1100,200 C1220,200 1220,130 1340,130',
  'M1100,470 C1220,470 1220,350 1340,350',
  'M1100,490 C1220,490 1220,570 1340,570',
];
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
  return <svg className="b41-diagram b41-wide" viewBox="0 0 1800 680" preserveAspectRatio="xMidYMid meet"
    role="img" aria-label={description}>
    <g fontSize="26" fontWeight="800" className="faint">
      <text x="40" y="32">계정</text>
      <text x="700" y="32">그룹</text>
      <text x="1340" y="32">폴더 <tspan fontWeight="600">— 세 폴더 모두 권한 <tspan className="mono">2770</tspan></tspan></text>
    </g>
    <g fontSize="26" className="faint" textAnchor="middle">
      <text x="570" y="32">소속</text>
      <text x="1220" y="32">소유 그룹</text>
    </g>

    {memberDesktopPaths.map((paths, index) => paths.map(path => <path key={path} d={path}
      className={index === account ? 'edge e-sel' : 'edge thin'}/>))}
    {ownerDesktopPaths.map((path, index) => <path key={path} d={path}
      className={access[index] === 'rw' ? 'edge e-ok' : 'edge e-off'}/>)}

    {accessCopy.accounts.map((name, index) => {
      const y = 70 + index * 210;
      const selected = index === account;
      return <g key={name} className={selected ? undefined : 'quiet'} data-account={name}>
        <rect x="40" y={y} width="400" height="130" rx="14" className={selected ? 'node n-sel' : 'node'}/>
        <text x="66" y={y + 54} fontSize="36" fontWeight="800" className="mono">{name}</text>
        <text x="66" y={y + 98} fontSize="26" className="muted">{accountRoles[index]}</text>
      </g>;
    })}

    {groups.map((group, index) => {
      const y = 120 + index * 280;
      const member = memberOf.has(group);
      return <g key={group} className={member ? undefined : 'quiet'}>
        <rect x="700" y={y} width="400" height="160" rx="14" className="node"/>
        <text x="726" y={y + 58} fontSize="36" fontWeight="800" className="mono">{accessCopy.groups[group]}</text>
        <text x="726" y={y + 102} fontSize="26" className="muted">구성원 {group === 'common' ? 'admin · dev · test' : 'admin · dev'}</text>
        <text x="726" y={y + 142} fontSize="26" fontWeight="700" className={member ? 't-sel' : 'k-no'}>
          {member ? '✓ 선택한 계정이 구성원' : '✕ 선택한 계정은 구성원 아님'}
        </text>
      </g>;
    })}
    {account === 2 && <text x="700" y="606" fontSize="26" className="muted">
      agent-test는 구성원도 아니고 ACL 항목도
      <tspan x="700" dy="34">없어 ‘그 외 사용자’ 권한 <tspan className="mono">---</tspan> 이 적용</tspan>
    </text>}

    {accessCopy.folders.map((folder, index) => {
      const y = 40 + index * 220;
      const allowed = access[index] === 'rw';
      return <g key={folder} data-folder={index} data-access={access[index]}>
        <rect x="1340" y={y} width="420" height="180" rx="14" className="node"/>
        <text x="1364" y={y + 52} fontSize={index === 2 ? 32 : 34} fontWeight="800" className="mono">{folder}</text>
        <text x="1364" y={y + 92} fontSize="26" className="muted">소유 그룹 <tspan className="mono">{accessCopy.groups[folderGroups[index]]}</tspan></text>
        <rect x="1364" y={y + 110} width="372" height="54" rx="10" className={allowed ? 'res-ok' : 'res-no'}/>
        <text x="1550" y={y + 147} fontSize="28" textAnchor="middle" className={allowed ? 'res-ok-t' : 'res-no-t'}>
          {allowed ? '✓ 읽기 · 쓰기' : '✕ 거부'}
        </text>
      </g>;
    })}
  </svg>;
}

function MobileDiagram({ account, access, memberOf }: DiagramProps) {
  return <svg className="b41-diagram b41-narrow" viewBox="0 0 328 680" role="img" aria-label={description} fontSize="14">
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

    <text x="34" y="301" fontWeight="800">폴더 · 권한 2770</text>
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

export default function Scene03() {
  const [account, setAccount] = useState(0);
  const access = folderAccess(account);
  const memberOf = new Set<string>(memberships[account]);

  return <>
    <div className="b41-stage-controls">
      <div className="b41-control-set">
        <span className="b41-control-label">계정 선택</span>
        <div className="b41-seg b41-account-options" role="group" aria-label="계정 선택">
          {accessCopy.accounts.map((name, index) => <button className="b41-mono" key={name} type="button"
            aria-pressed={index === account} onClick={() => setAccount(index)}>{name}</button>)}
        </div>
      </div>
    </div>
    <div className="b41-drawing">
      <DesktopDiagram account={account} access={access} memberOf={memberOf}/>
      <MobileDiagram account={account} access={access} memberOf={memberOf}/>
      <p className="b41-sr-only" role="status">
        {accessCopy.accounts[account]} 소속 {Array.from(memberOf, group => 'agent-' + group).join(', ')}. 실측 S3-A.
        {' '}{accessCopy.folders.map((folder, index) => folder + ' ' + (access[index] === 'rw' ? '읽기·쓰기' : '거부')).join(', ')}. 회귀 기록.
      </p>
    </div>
  </>;
}
