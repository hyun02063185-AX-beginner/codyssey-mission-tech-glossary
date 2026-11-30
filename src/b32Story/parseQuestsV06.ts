import type { RootContent, Table } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { splitLearningCheck } from '../../content/mission-stories/main-m06/_tools/storyboard-v02.mjs';
import type { parseStoryboardV05 } from './parseStoryboardV05';

export const axes = ['git', 'python', 'ai'] as const;
export type Axis = typeof axes[number];
export const goalOrder = ['도입', '3', '4', '2', '1', '5', '정리'] as const;
const sideStages = ['궁금증 발견', '실제 관찰', '관련 기술 등장', '동작 원리', '미션과 다시 연결'];
const sections = ['학습 허브', '공식 목표 이름', '원본 화면 기술 축', 'Main Quest', 'Side Quest', 'Practice Lab — README 한 줄의 여행'];
const roles = ['user', 'python', 'git', 'ai', 'draft'] as const;
type Role = typeof roles[number];
type Original = ReturnType<typeof parseStoryboardV05>['screens'][number];
export type OriginalBlock = 'figure' | 'table' | 'result' | 'practice';
export type Memo = { id: number; text: string; done: boolean };
export type CrudLesson = { memos: Memo[]; nextId: number; rules: string; resetNote: string; table: string; rows: string[][] };
type OwnMaterial = { kind: 'table'; table: string } | { kind: 'code'; blocks: { lang: string; value: string }[] }
  | { kind: 'crud'; lesson: CrudLesson };
type Material = { kind: 'original'; source: Original; block: OriginalBlock } | { kind: 'self'; material: OwnMaterial } | { kind: 'goals' };
type Field = { value: string; body: RootContent[] };

const parser = unified().use(remarkParse).use(remarkGfm, { singleTilde: false });
const fail = (context: string, reason: string): never => { throw new Error(`B3-2 v0.6 ${context} · ${reason}`); };
const sequence = (length: number, prefix: string) => Array.from({ length }, (_, index) => `${prefix}${String(index + 1).padStart(2, '0')}`);
const same = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((value, index) => value === b[index]);

export function parseQuestsV06(markdown: string, originals: readonly Original[], termExists?: (id: string) => boolean) {
  const source = markdown.replace(/\r\n/g, '\n');
  const raw = (node: { position?: RootContent['position'] }) => source.slice(node.position!.start.offset, node.position!.end.offset);
  const nodes = parser.parse(source).children;
  const originalById = new Map(originals.map(screen => [screen.id, screen]));
  function partition(block: RootContent[], depth: number) {
    const headings = block.flatMap((node, index) => node.type === 'heading' && node.depth === depth
      ? [{ title: raw(node).slice(depth + 1), line: node.position!.start.line, index }] : []);
    return {
      intro: block.slice(0, headings[0]?.index ?? block.length),
      children: headings.map((heading, index) => ({ ...heading, nodes: block.slice(heading.index + 1, headings[index + 1]?.index) })),
    };
  }

  function fields(block: RootContent[], context: string, allowed: string[]) {
    const found = new Map<string, Field>();
    let field: Field | undefined;
    for (const node of block) {
      const match = node.type === 'paragraph' && /^\*\*([^*\n]+)\*\*(?:[ \t]+([\s\S]*))?$/.exec(raw(node));
      if (match && allowed.includes(match[1])) {
        if (found.has(match[1])) fail(context, `중복 필드 ${match[1]} (줄 ${node.position!.start.line})`);
        field = { value: match[2]?.trim() ?? '', body: [] };
        found.set(match[1], field);
      } else if (node.type === 'heading' || match || !field) {
        fail(context, `예상하지 않은 항목 (줄 ${node.position!.start.line})`);
      } else if (field) {
        field.body.push(node);
      }
    }
    return found;
  }

  function value(fields: Map<string, Field>, key: string, context: string, optional = false) {
    const field = fields.get(key);
    if (!field && optional) return '';
    if (!field?.value || field.body.length) return fail(context, `${key} 값이 필요합니다`);
    return field.value;
  }

  function table(block: RootContent[], headers: string[], count: number, context: string, intro = false) {
    const tables = intro ? block.filter(node => node.type === 'table') : block;
    const node = tables[0];
    if (tables.length !== 1 || node?.type !== 'table') return fail(context, '표 한 개가 필요합니다');
    const rows = readTable(node);
    if (!same(rows[0], headers) || rows.length !== count + 1 || rows.some(row => row.length !== headers.length || row.some(cell => !cell))) {
      fail(context, '표의 제목·열·행을 확인해 주세요');
    }
    return rows.slice(1);
  }

  function readTable(node: Table) {
    return node.children.map(row => row.children.map(cell =>
      cell.children.length ? source.slice(cell.children[0].position!.start.offset, cell.children.at(-1)!.position!.end.offset).trim() : ''));
  }

  function list(text: string, delimiter: string, context: string) {
    const values = text ? text.split(delimiter) : [];
    if (values.some(item => !item || item.trim() !== item) || new Set(values).size !== values.length) fail(context, '목록에 빈 값 또는 중복 항목이 있습니다');
    return values;
  }

  function readAxes(text: string, context: string): Axis[] {
    const values = list(text, ', ', context);
    if (!values.length || values.some(item => !axes.includes(item as Axis))) fail(context, '잘못된 기술 축');
    return values as Axis[];
  }

  function readOriginals(text: string, context: string) {
    return list(text, ', ', context).map(id => originalById.get(id) ?? fail(context, `알 수 없는 원본 ${id}`));
  }

  function entries(block: RootContent[], depth: number, expected: string[], context: string) {
    const { intro, children } = partition(block, depth);
    if (children.length !== expected.length) fail(context, `${expected.length}개 항목이 필요합니다`);
    return { intro, children: children.map((section, index) => {
      const id = expected[index];
      const prefix = `${id} · `;
      if (!section.title.startsWith(prefix) || section.title === prefix) fail(context, `${id} 제목 오류 (줄 ${section.line})`);
      return { id, title: section.title.slice(prefix.length), nodes: section.nodes };
    }) };
  }

  const { children: content } = partition(nodes, 2);
  if (!same(content.map(section => section.title), sections)) fail('문서', 'H2 구획 또는 순서 오류');
  const [hubSection, goalsSection, axesSection, mainSection, sideSection, labSection] = content;
  const hubFields = fields(hubSection.nodes, '허브', ['허브 부제', '구조도 노드', '구조도 연결', '구조도 원본', '구조도 설명', '기술 축 안내',
    'Main 소개', 'Side 소개', 'Practice 소개', '전체 경로 소개', '학습 안내', '강의 안내']);
  const hubValue = (key: string) => value(hubFields, key, '허브');
  const hubNodes = table(fieldBody(hubFields, '구조도 노드', '허브'), ['노드', '이름', '역할', '기술 축'], roles.length, '구조도 노드')
    .map(([role, name, description, axis]) => {
      if (!roles.includes(role as Role) || axis !== (axes.includes(role as Axis) ? role : '—')) fail('허브', `잘못된 노드 ${role}`);
      return { role: role as Role, name, description, axis: axis === '—' ? undefined : axis as Axis };
    });
  if (new Set(hubNodes.map(node => node.role)).size !== roles.length) fail('허브', '구조도 노드가 중복됩니다');
  const expectedEdges = ['user:python:한쪽', 'git:python:양쪽', 'python:ai:양쪽', 'python:draft:한쪽'];
  const edges = table(fieldBody(hubFields, '구조도 연결', '허브'), ['출발', '도착', '방향', '작은 설명'], expectedEdges.length, '구조도 연결')
    .map(([from, to, direction, description]) => ({ from: from as Role, to: to as Role, direction, description }));
  if (!same(edges.map(edge => `${edge.from}:${edge.to}:${edge.direction}`).sort(), [...expectedEdges].sort())) fail('허브', '구조도 연결이 승인된 연결과 다릅니다');
  const hub = {
    subtitle: hubValue('허브 부제'), nodes: hubNodes, edges,
    original: originalById.get(hubValue('구조도 원본')) ?? fail('허브', '구조도 원본 오류'),
    description: hubValue('구조도 설명'), axisGuide: hubValue('기술 축 안내'),
    introductions: { main: hubValue('Main 소개'), side: hubValue('Side 소개'), lab: hubValue('Practice 소개') },
    full: hubValue('전체 경로 소개'), learning: hubValue('학습 안내'), teaching: hubValue('강의 안내'),
  };
  const goals = new Map(table(goalsSection.nodes, ['목표', '짧은 이름'], 5, '목표', true).map(([id, title], index) => {
    if (id !== String(index + 1)) fail('목표', '목표 번호 오류');
    return [id, title];
  }));
  const originalAxes = new Map(table(axesSection.nodes, ['화면', '기술 축'], originals.length, '원본 기술 축', true)
    .map(([id, axis]) => [id, readAxes(axis, id)]));
  if (originalAxes.size !== originals.length || originals.some(screen => !originalAxes.has(screen.id))) fail('원본 기술 축', '원본 화면 집합이 다릅니다');

  function fieldBody(f: Map<string, Field>, key: string, context: string) {
    const field = f.get(key);
    if (!field || field.value) return fail(context, `${key} 블록이 필요합니다`);
    return field.body;
  }

  function fenced(block: RootContent[], context: string) {
    if (!block.length) fail(context, '코드 펜스가 필요합니다');
    return block.map(node => {
      if (node.type !== 'code' || !node.lang || !/^```/.test(raw(node)) || !/\n```+[ \t]*$/.test(raw(node))) {
        return fail(context, '언어와 닫는 펜스가 필요합니다');
      }
      return { lang: node.lang, value: node.value };
    });
  }

  function ownMaterial(f: Map<string, Field>, context: string): OwnMaterial {
    const kind = value(f, '도식', context);
    if (kind === 'code') return { kind, blocks: fenced(fieldBody(f, '코드 비교', context), context) };
    const block = fieldBody(f, '도식 표', context);
    const node = block[0];
    if (block.length !== 1 || node?.type !== 'table') return fail(context, '도식 표 한 개가 필요합니다');
    if (kind === 'table') return { kind, table: raw(node) };
    if (kind !== 'interactive:I13:crud' || context !== 'SQ03-4') return fail(context, '알 수 없는 도식');
    const rows = table(block, ['요청', '상태 코드', '응답 본문', '저장소 변화', 'CRUD'], 11, context);
    const codes = fenced(fieldBody(f, '초기 메모', context), context);
    if (codes.length !== 1 || codes[0].lang !== 'json') fail(context, '초기 메모 JSON 펜스 한 개가 필요합니다');
    let memos: unknown;
    try { memos = JSON.parse(codes[0].value); } catch { fail(context, '초기 메모가 JSON이 아닙니다'); }
    function isMemo(item: unknown): item is Memo {
      if (!item || typeof item !== 'object') return false;
      const { id, text, done } = item as Partial<Memo>;
      return Object.keys(item).length === 3 && typeof id === 'number' && Number.isSafeInteger(id) && id > 0
        && typeof text === 'string' && !!text.trim() && typeof done === 'boolean';
    }
    if (!Array.isArray(memos) || !memos.length || !memos.every(isMemo) || new Set(memos.map(memo => memo.id)).size !== memos.length) {
      return fail(context, '초기 메모의 ID·text·done을 확인해 주세요');
    }
    const nextField = f.get('다음 ID');
    const next = nextField?.value ?? '';
    const resetNode = nextField?.body[0];
    if (resetNode && (nextField?.body.length !== 1 || resetNode.type !== 'paragraph' || !raw(resetNode).startsWith('**초기화**는 '))) {
      return fail(context, '다음 ID 뒤의 초기화 안내 문단을 확인해 주세요');
    }
    const nextId = Number(next);
    if (!/^\d+$/.test(next) || !Number.isSafeInteger(nextId) || nextId <= Math.max(...memos.map(memo => memo.id))) fail(context, '다음 ID 오류');
    return { kind: 'crud', lesson: { memos, nextId, rows, table: raw(node), rules: value(f, '표 실행 규칙', context), resetNote: resetNode ? raw(resetNode) : '' } };
  }

  const makeLinks = (f: Map<string, Field>, id: string, optional = false) => list(value(f, '이어 보기', id, optional), ' · ', id);
  function parseStep(entry: { id: string; title: string; nodes: RootContent[] }, path: 'main' | 'side', group?: string, sequenceIndex?: number) {
    const { id, title } = entry;
    const extra = ['도식', '근거', '도식 표', '코드 비교', ...(id === 'SQ03-4' ? ['초기 메모', '다음 ID', '표 실행 규칙'] : [])];
    const f = fields(entry.nodes, id, [path === 'main' ? '목표' : '단계', '기술 축', '원본', '자료', '핵심 메시지', '학습 질문',
      '화면 해설', '이해 확인', '이어 보기', '추가 용어', ...(path === 'side' ? extra : [])]);
    const label = value(f, path === 'main' ? '목표' : '단계', id);
    if (path === 'side' && label !== sideStages[sequenceIndex!]) fail(id, '탐구 단계 순서 오류');
    const sourceScreens = readOriginals(value(f, '원본', id), id);
    const tokens = list(value(f, '자료', id), ' · ', id);
    const self = tokens.includes('self') ? ownMaterial(f, id) : undefined;
    if (!self && extra.some(key => f.has(key))) fail(id, '자체 자료에 self가 필요합니다');
    if (self) {
      const expected = self.kind === 'code' ? ['도식', '근거', '코드 비교']
        : ['도식', '근거', '도식 표', ...(self.kind === 'crud' ? ['표 실행 규칙', '초기 메모', '다음 ID'] : [])];
      if (extra.some(key => f.has(key) !== expected.includes(key))) fail(id, '도식 유형과 필드가 일치하지 않습니다');
    }
    const badges = self ? list(value(f, '근거', id), '; ', id) : [];
    if (badges.some(badge => !/^(?:실제|재현|구현|교육용 예시|교육용 시뮬레이션|미확인)(?:$| · | \()/.test(badge))) fail(id, '근거 종류 오류');
    const materials: Material[] = tokens.map(token => {
      if (token === 'self' && self) return { kind: 'self', material: self };
      if (token === 'goals' && path === 'main' && (label === '도입' || label === '정리')) return { kind: 'goals' };
      const [sourceId, block, extra] = token.split(':');
      const screen = sourceScreens.find(screen => screen.id === sourceId);
      if (extra !== undefined || !screen || !['figure', 'table', 'result', 'practice'].includes(block) ||
        !screen[block as OriginalBlock] || (block === 'practice' && path === 'main') ||
        (block === 'figure' && !['svg', 'interactive'].includes(screen.figure.kind))) return fail(id, `자료를 찾을 수 없습니다: ${token}`);
      return { kind: 'original', source: screen, block: block as OriginalBlock };
    });
    const question = value(f, '이해 확인', id);
    const checkReference = /^(S[1-6]-\d+[a-z]?)(:마무리)?$/.exec(question);
    const check = checkReference
      ? sourceScreens.find(screen => screen.id === checkReference[1])?.[checkReference[2] ? 'wrapUp' : 'check']
      : { ...splitLearningCheck(question), label: '이해 확인' };
    if (!check?.question || !check.answer) return fail(id, '이해 확인 참조 또는 문항 오류');
    const appendix = f.get('화면 해설');
    const explanation = appendix && [appendix.value, ...appendix.body.map(raw)].filter(Boolean).join('\n\n');
    if (!explanation) return fail(id, '화면 해설이 필요합니다');
    const extraTerms = list(value(f, '추가 용어', id, true), ', ', id);
    if (extraTerms.some(term => !/^[a-z0-9-]+$/.test(term) || (termExists && !termExists(term)))) fail(id, '추가 용어 ID 오류');
    return { id, title, path, group: group ?? label, label, check, explanation, materials, badges, sourceScreens, extraTerms,
      axes: readAxes(value(f, '기술 축', id), id), message: value(f, '핵심 메시지', id), question: value(f, '학습 질문', id), related: makeLinks(f, id, path === 'side') };
  }

  const mainEntries = entries(mainSection.nodes, 3, sequence(15, 'M'), 'Main');
  const mainIntro = fields(mainEntries.intro, 'Main', ['경로 제목', '경로 질문']);
  const main = {
    title: value(mainIntro, '경로 제목', 'Main'), question: value(mainIntro, '경로 질문', 'Main'),
    steps: mainEntries.children.map(entry => parseStep(entry, 'main')),
  };
  if (!same([...new Set(main.steps.map(step => step.group))], goalOrder) ||
    main.steps.some((step, index) => index > 0 && goalOrder.indexOf(step.group as typeof goalOrder[number]) < goalOrder.indexOf(main.steps[index - 1].group as typeof goalOrder[number]))) {
    fail('Main', '목표 구획 순서 오류');
  }
  const sideEntries = entries(sideSection.nodes, 3, sequence(5, 'SQ'), 'Side');
  if (sideEntries.intro.length) fail('Side', '예상하지 않은 서문');
  const side = sideEntries.children.map(({ id, title, nodes }) => {
    const branch = entries(nodes, 4, sideStages.map((_, index) => `${id}-${index + 1}`), id);
    const intro = fields(branch.intro, id, ['출발 궁금증', '이어 보기']);
    return { id, title, question: value(intro, '출발 궁금증', id), related: makeLinks(intro, id),
      steps: branch.children.map((entry, index) => parseStep(entry, 'side', id, index)) };
  });
  const practiceEntries = entries(labSection.nodes, 3, sequence(9, 'P'), 'Practice');
  const practiceIntro = fields(practiceEntries.intro, 'Practice', ['경로 제목', '이야기']);
  const practice = {
    title: value(practiceIntro, '경로 제목', 'Practice'), story: value(practiceIntro, '이야기', 'Practice'),
    steps: practiceEntries.children.map(({ id, title, nodes }) => {
      const f = fields(nodes, id, ['Lab', '기술 축', '원본', '관찰 질문', '보충', '이어 보기']);
      const lab = value(f, 'Lab', id);
      if (lab !== id.slice(1)) fail(id, 'Lab ID가 단계와 다릅니다');
      return { id, title, lab, observation: value(f, '관찰 질문', id), supplement: value(f, '보충', id, true),
        axes: readAxes(value(f, '기술 축', id), id), sourceScreens: readOriginals(value(f, '원본', id), id), related: makeLinks(f, id) };
    }),
  };
  const stages = [...main.steps, ...side.flatMap(quest => quest.steps)];
  const destinations = new Set([...stages, ...side].map(item => item.id));
  for (const entry of [...stages, ...side, ...practice.steps]) {
    if (entry.related.some(id => id === entry.id || (!destinations.has(id) && !/^lab:0[1-9]$/.test(id)))) fail(entry.id, '이어 보기 참조 오류');
  }
  const covered = new Set([...stages, ...practice.steps].flatMap(step => step.sourceScreens.map(screen => screen.id)));
  const interactions = new Set(stages.flatMap(step => step.materials.flatMap(material =>
    material.kind === 'original' && material.block === 'figure' && material.source.figure.kind === 'interactive' ? [material.source.figure.id] : [])));
  if (covered.size !== originals.length || interactions.size !== 12) fail('문서', '원본 33화면 또는 I1–I12가 누락되었습니다');
  if (!stages.find(step => step.id === 'SQ03-4')?.materials.some(item => item.kind === 'self' && item.material.kind === 'crud')) fail('SQ03-4', 'I13 도식 누락');
  return { hub, goals, originalAxes, main, side, practice, stages, originalById };
}

export type QuestContent = ReturnType<typeof parseQuestsV06>;
export type QuestStep = QuestContent['stages'][number];
