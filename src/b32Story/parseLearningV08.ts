import type { RootContent, Table } from 'mdast';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { splitLearningCheck } from '../../content/mission-stories/main-m06/_tools/storyboard-v02.mjs';
import { validateCrudV07, visualEvidence as previousEvidence } from './parseLearningV07';
import type { CrudLesson, Memo } from './parseQuestsV06';

export const lensIds = ['all', 'git', 'python', 'ai'] as const;
export type Lens = typeof lensIds[number];
export type Visual = keyof typeof visualEvidence;
type Evidence = { screen?: string; field?: 'table' | 'result' | 'explanation'; contains?: string; records?: readonly string[] };

export const visualEvidence = {
  'flow:overview': { ...previousEvidence['figure:draft-vs-diff'], records: ['Lab03', 'Lab08'] },
  'figure:git-ask-order': previousEvidence['figure:git-ask'],
  'sim:git-result': previousEvidence['sim:process-channels'],
  'sim:context-check': previousEvidence['sim:context-build'],
  'sim:prompt-rules-check': previousEvidence['sim:prompt-rules'],
  'sim:request-json': { ...previousEvidence['figure:request-layers'], records: ['R4'] },
  'figure:api-request-v08': previousEvidence['figure:api-request'],
  'sim:http-response': previousEvidence['sim:http-outcomes'],
  'figure:response-path-v08': previousEvidence['figure:response-path'],
  'sim:output-check': previousEvidence['sim:verdict'],
  'sim:temperature': previousEvidence['sim:temperature'],
  'sim:max-tokens': previousEvidence['sim:max-tokens'],
  'figure:draft-vs-diff': previousEvidence['figure:draft-vs-diff'],
  'figure:cli-entry': previousEvidence['figure:cli-entry'],
  'figure:capture-compare': previousEvidence['figure:capture-compare'],
  'svg:f3-diff-v03:main': previousEvidence['svg:f3-diff-v03:main'],
  'figure:staging-mystery': previousEvidence['figure:staging-mystery'],
  'sim:git-areas': previousEvidence['sim:git-areas'],
  'sim:diff-pairs': previousEvidence['sim:diff-pairs'],
  'sim:two-diffs': previousEvidence['sim:two-diffs'],
  'figure:client-server': previousEvidence['figure:client-server'],
  'figure:api-layers': previousEvidence['figure:api-layers'],
  'sim:crud': previousEvidence['sim:crud'],
  'figure:status-vs-body': previousEvidence['figure:status-vs-body'],
  'figure:provider-consumer': previousEvidence['figure:provider-consumer'],
} as const satisfies Record<string, Evidence>;

type RecordV07 = { output: string; badge: string };
export type SourceScreen = { id: string; scene: string; result: RecordV07 | null; table?: string; explanation: string };
export type LearningSources = {
  screens: readonly SourceScreen[];
  labIds: readonly string[];
  legacyIds?: readonly string[];
  termExists?: (id: string) => boolean;
  readSvg?: (name: string) => string | undefined;
  hasRecord?: (id: string) => boolean;
};

export type Location = { id: string; kind: '연결' | '구획' | '노드'; target: string; name: string };
export type LearningSlide = {
  id: string; title: string; location?: string; visual: Visual; message: string; evidence: string[];
  explanation: string; table?: string; code: { lang: string; value: string }[]; crud?: CrudLesson;
  check: { question: string; answer: string }; labs: string[]; quests: string[]; terms: string[];
};
export const flowIds = ['user', 'git', 'context', 'request', 'inside', 'response', 'verify', 'judge'] as const;
export type FlowId = typeof flowIds[number];
export type FlowStage = { id: FlowId; number: string; name: string; actor: string; ticks: string[] };
export type FlowPosition = { stage: FlowId; tick?: string };
export type MainCopy = {
  carry?: string; description: string; supplement?: string; next: string; caption: string;
  speakerNotes: string; goalReview?: { title: string; scenes: number[]; text: string }[];
};
type LensQuestion = { question: string; note?: string; carry?: string; next?: string };
export type MainUnit = LearningSlide & {
  goal: string; flow: FlowPosition; copy?: MainCopy; questions: Map<Lens, LensQuestion>;
};
const legacyUnits = new Set(['cli-entry', 'capture', 'diff-hunk']);
const nextExceptions = new Set(['human-judgment']);
export type SideStep = LearningSlide & { quest: string; stage: string; question: string };
export type SideQuest = { id: string; title: string; question: string; intro: string; connection: string; steps: SideStep[] };
export type LensPath = { id: Lens; name: string; question: string; intro: string; order: string[]; side: string[]; labs: string[] };
export type Practice = { id: string; location: string; action: string; question: string; causes: string[] };
const sections = ['학습 허브', '공식 목표 이름', '처리 흐름', '동작 위치', '학습 관점', '학습 단위', 'Side Quest', 'Practice Lab', '단위 별칭', '이전 주소 대응'];
const nodeIds = ['user', 'git', 'python', 'ai', 'draft'];
const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const legacyId = /^(?:M(?:0[1-9]|1[0-5])|SQ0[1-5]-[1-5]|S[1-6]-[1-9][0-9]*[a-z]?)$/;
const ast = unified().use(remarkParse).use(remarkGfm, { singleTilde: false });

function fail(context: string, cause: string): never {
  throw new Error(`B3-2 v0.8 · ${context} · ${cause}`);
}

function unique<T>(items: readonly T[], context: string) {
  if (new Set(items).size !== items.length) fail(context, '중복 값');
}

export function readLabIdsV08(guide: string) {
  return ast.parse(guide).children.flatMap(node => {
    if (node.type !== 'heading' || node.depth !== 2) return [];
    const first = node.children[0];
    const id = first?.type === 'text' && /^Lab (0[1-9])\. /.exec(first.value)?.[1];
    return id ? [id] : [];
  });
}

export function parseLearningV08(markdown: string, sources: LearningSources) {
  const source = markdown.replace(/\r\n/g, '\n');
  const raw = (node: { position?: RootContent['position'] }) => source.slice(node.position!.start.offset, node.position!.end.offset);
  function partition(nodes: RootContent[], depth: number) {
    const intro: RootContent[] = [];
    const entries: { name: string; nodes: RootContent[] }[] = [];
    for (const node of nodes) {
      if (node.type === 'heading' && node.depth === depth) entries.push({ name: raw(node).slice(depth + 1), nodes: [] });
      else (entries.at(-1)?.nodes ?? intro).push(node);
    }
    return { intro, entries };
  }
  function named(name: string) {
    const [id, ...parts] = name.split(' · ');
    const title = parts.join(' · ');
    if (!idPattern.test(id) || !title) return fail(name, 'ID · 제목 형식 필요');
    return { id, title };
  }
  function fields(nodes: RootContent[], context: string, allowed: string[]) {
    const found = new Map<string, { value: string; body: RootContent[] }>();
    let field: { value: string; body: RootContent[] } | undefined;
    for (const node of nodes) {
      const first = node.type === 'paragraph' ? node.children[0] : undefined;
      const name = first?.type === 'strong' && first.children.length === 1 && first.children[0].type === 'text' ? first.children[0].value : '';
      if (allowed.includes(name) && /^(?:\s|$)/.test(raw(node).slice(raw(first!).length))) {
        if (found.has(name)) fail(context, `중복 필드 ${name}`);
        field = { value: raw(node).slice(raw(first!).length).trim(), body: [] };
        found.set(name, field);
      } else if (node.type === 'heading') fail(context, `예상 밖 제목 ${raw(node)}`);
      else field?.body.push(node);
    }
    return {
      value(key: string, optional = false) {
        const current = found.get(key);
        if (!current && optional) return '';
        if (!current?.value || current.value.includes('\n') || current.body.length) return fail(context, `${key} 한 줄 필요`);
        return current.value;
      },
      body(key: string, optional = false) {
        const current = found.get(key);
        if (!current && optional) return [];
        if (!current || current.value || !current.body.length) return fail(context, `${key} 블록 필요`);
        return current.body;
      },
      has: (key: string) => found.has(key),
    };
  }
  type Fields = ReturnType<typeof fields>;
  function rows(nodes: RootContent[], header: string[], context: string) {
    const tables = nodes.filter((node): node is Table => node.type === 'table');
    if (tables.length !== 1 || nodes.some(node => node.type !== 'table' && node.type !== 'paragraph')) return fail(context, '표 한 개 필요');
    const result = tables[0].children.map(row => row.children.map(cell => cell.children.length
      ? source.slice(cell.children[0].position!.start.offset, cell.children.at(-1)!.position!.end.offset).trim() : ''));
    if (result[0]?.join('|') !== header.join('|') || result.slice(1).some(row => row.length !== header.length || row.some(cell => !cell))) fail(context, '표 헤더 또는 셀 오류');
    return result.slice(1);
  }
  function list(value: string, separator = ' · ') {
    if (!value) return [];
    const values = value.split(separator);
    unique(values, value);
    if (values.some(item => !item)) fail(value, '빈 항목');
    return values;
  }
  function tableField(f: Fields, key: string) {
    const nodes = f.body(key, true);
    if (!nodes.length) return;
    if (nodes.length !== 1 || nodes[0].type !== 'table') return fail(key, '표 한 개 필요');
    return raw(nodes[0]);
  }
  function codeFields(f: Fields, key: string) {
    return f.body(key, true).map(node => {
      if (node.type !== 'code' || !node.lang || !/^(`{3,}|~{3,})/.test(raw(node)) ||
          !/\n(?:`{3,}|~{3,})[ \t]*$/.test(raw(node))) return fail(key, '언어가 지정된 코드 펜스 필요');
      return { lang: node.lang, value: node.value };
    });
  }

  const doc = partition(ast.parse(source).children, 2).entries;
  if (doc.map(entry => entry.name).join('|') !== sections.join('|')) fail('문서', 'H2 구획 오류');
  const [hubSection, goalSection, flowSection, locationSection, pathsSection, unitSection, sideSection, labSection, aliasSection, legacySection] = doc;
  const hubFields = fields(hubSection.nodes, '허브', ['허브 제목', '허브 부제', '구조도 설명', '관점 안내', '목표 안내', '학습 안내', '강의 안내', '구조도 노드', '구조도 연결', 'Python 구획']);
  const nodes = rows(hubFields.body('구조도 노드'), ['노드', '이름', '역할', '관점'], '구조도 노드').map(([id, name, role, lens]) => {
    if (!nodeIds.includes(id) || lens !== (id === 'git' || id === 'python' || id === 'ai' ? id : '—')) fail(id, '노드/관점 오류');
    return { id, name, role, lens: lens === '—' ? undefined : lens as Lens };
  });
  unique(nodes.map(node => node.id), '구조도 노드');
  if (nodes.length !== nodeIds.length) fail('구조도', '필수 노드 누락');
  const edges = rows(hubFields.body('구조도 연결'), ['출발', '도착', '방향', '작은 설명'], '구조도 연결')
    .map(([from, to, direction, label]) => ({ from, to, both: direction === '양쪽', direction, label }));
  if (edges.map(e => `${e.from}:${e.to}:${e.direction}`).sort().join('|') !==
      ['user:python:한쪽', 'git:python:양쪽', 'python:ai:양쪽', 'python:draft:한쪽'].sort().join('|')) fail('구조도', '프로그램 연결 오류');
  const divisions = rows(hubFields.body('Python 구획'), ['구획', '이름'], 'Python 구획').map(([id, name]) => ({ id, name }));
  if (divisions.map(d => d.id).join('|') !== 'context|request|verify') fail('구조도', 'Python 구획 오류');
  const hub = { title: hubFields.value('허브 제목'), subtitle: hubFields.value('허브 부제'), description: hubFields.value('구조도 설명'),
    lensGuide: hubFields.value('관점 안내'), goalGuide: hubFields.value('목표 안내'), learning: hubFields.value('학습 안내'), teaching: hubFields.value('강의 안내'),
    nodes, edges, divisions };
  const goals = rows(goalSection.nodes, ['목표', '짧은 이름'], '공식 목표');
  if (goals.map(([goal]) => goal).join('') !== '12345') fail('공식 목표', '목표 번호 오류');
  const tickName = (tick: string) => tick.replace(/[←→]/g, '').trim();
  const flow: FlowStage[] = rows(flowSection.nodes, ['단계', '번호', '이름', '주체', '눈금'], '처리 흐름')
    .map(([id, number, name, actor, ticks]) => ({
      id: id as FlowId, number, name, actor, ticks: ticks === '—' ? [] : list(ticks),
    }));
  const expectedTicks = ['', '묻기|결과', '', '규칙|본문|전송', '', '판정|꺼내기', '', ''];
  if (flow.map(stage => stage.id).join('|') !== flowIds.join('|') || flow.some((stage, index) =>
    stage.number !== ['①', '②', '③', '④', '—', '⑤', '⑥', '⑦'][index] || stage.ticks.map(tickName).join('|') !== expectedTicks[index])) {
    fail('B4', '처리 흐름 단계 · 번호 · 눈금 오류');
  }
  const locationRows = rows(locationSection.nodes, ['위치', '종류', '대상', '이름'], '동작 위치');
  unique(locationRows.map(([id]) => id), '동작 위치');
  const locations = new Map<string, Location>(locationRows.map(([id, kind, target, name]) => {
    const [from, to] = target.split(' → ');
    const valid = kind === '연결' ? target === `${from} → ${to}` && edges.some(edge =>
      (edge.from === from && edge.to === to) || (edge.both && edge.from === to && edge.to === from))
      : kind === '구획' ? divisions.some(d => target === `python:${d.id}`) : kind === '노드' && nodeIds.includes(target);
    if (!idPattern.test(id) || !valid) return fail(id, '동작 위치 대상 오류');
    return [id, { id, kind: kind as Location['kind'], target, name }];
  }));

  const usedVisuals: Visual[] = [];
  const slideFields = ['시각화', '시각화 명세', '근거', '핵심 메시지', '해설', '비교 표', '이해 확인', '관련 실습', '용어'];
  const oldScreens = new Map(sources.screens.map(screen => [screen.id, screen]));
  function slide(id: string, title: string, f: Fields, side = false): LearningSlide {
    const place = side ? f.value('미션 위치') : undefined;
    const location = place === '없음' && side ? undefined : place;
    if (location && !locations.has(location)) fail(id, `알 수 없는 위치 ${location}`);
    const visual = f.value('시각화') as Visual;
    if (!Object.hasOwn(visualEvidence, visual)) fail(id, `알 수 없는 시각화 ${visual}`);
    usedVisuals.push(visual);
    if (visual.startsWith('svg:')) {
      if (f.has('시각화 명세')) fail(id, 'SVG에는 시각화 명세를 넣지 않음');
      const [, asset, state] = visual.split(':');
      if (sources.readSvg) for (const variant of ['desktop', 'mobile']) {
        const svg = sources.readSvg(`${asset}-${variant}.svg`);
        const states = svg?.match(/\bdata-states="([^"]+)"/)?.[1].split(/\s+/) ?? [];
        if (!states.includes(state)) fail(id, `SVG 또는 상태 누락 ${variant}`);
      }
    } else {
      const spec = f.body('시각화 명세');
      if (spec.length !== 1 || spec[0].type !== 'list') fail(id, '시각화 명세 목록 한 개 필요');
    }
    const ref: Evidence = visualEvidence[visual];
    if (ref.screen && ref.field) {
      const field = oldScreens.get(ref.screen)?.[ref.field];
      const value = typeof field === 'string' ? field : field?.output;
      if (!value || (ref.contains && !value.includes(ref.contains))) fail(id, `근거 ${ref.screen} ${ref.field} 누락`);
    }
    for (const record of ref.records ?? []) if (sources.hasRecord && !sources.hasRecord(record)) fail(id, `근거 ${record} 누락`);
    const explanation = f.body('해설');
    if (explanation.some(node => node.type !== 'paragraph')) fail(id, '해설 문단 형식 오류');
    const check = splitLearningCheck(f.value('이해 확인'));
    if (!check.question || !check.answer) fail(id, '이해 확인 질문·답 필요');
    const terms = list(f.value('용어'), ', ');
    if (terms.some(term => !idPattern.test(term) || (sources.termExists && !sources.termExists(term)))) fail(id, '용어 ID 오류');
    const labs = list(f.value('관련 실습', true)).map(link => {
      const match = /^lab:(0[1-9])$/.exec(link);
      if (!match || !sources.labIds.includes(match[1])) return fail(id, `Lab 참조 오류 ${link}`);
      return match[1];
    });
    const evidence = list(f.value('근거'), '; ');
    if (evidence.some(badge => !/^(실제|재현|구현|교육용 예시|교육용 시뮬레이션|미확인|실측|시험 입력|회귀 기록|해석|교육용 가상 예시|시뮬레이션|개념도)(?:$| · | \()/.test(badge))) fail(id, '근거 표시 오류');
    return { id, title, location, visual, message: f.value('핵심 메시지', !side), evidence, explanation: explanation.map(raw).join('\n\n'),
      table: tableField(f, '비교 표'), code: side ? codeFields(f, '코드 비교') : [], check, labs, quests: side ? [] : list(f.value('관련 탐구', true)), terms };
  }

  const copyKeys = ['이어받기', '설명', '보충', '다음 단계', '출처', '발표자 노트', '목표 되짚기'];
  const blank = (value: string) => value === '—' ? undefined : value;
  function readCopy(f: Fields, id: string): MainCopy | undefined {
    if (legacyUnits.has(id)) {
      if (!f.value('핵심 메시지') || copyKeys.some(key => f.has(key))) fail(id, '두 문장 형식 혼용');
      return;
    }
    if (f.has('핵심 메시지')) fail(id, '두 문장 형식 혼용');
    if (id === 'intro' && f.has('이어받기')) fail(id, '도입에는 이어받기 필드를 넣지 않음');
    const speaker = f.body('발표자 노트');
    if (speaker.length !== 1 || speaker[0].type !== 'list' || speaker[0].ordered) fail(id, '발표자 노트 목록 필요');
    const review = f.body('목표 되짚기', id !== 'human-judgment');
    if (id !== 'human-judgment' && review.length) fail(id, '목표 되짚기 위치 오류');
    let goalReview: MainCopy['goalReview'];
    if (review.length) {
      const [node] = review;
      if (review.length !== 1 || node.type !== 'list' || !node.ordered || node.children.length !== 5) {
        return fail(id, '목표 되짚기 번호 목록 필요');
      }
      goalReview = node.children.map(item => {
        const match = /^(.+) — 장면 ([\d ·]+) — (.+)$/.exec(raw(item.children[0]));
        if (!match) return fail(id, '목표 되짚기 장면 링크 형식 오류');
        const scenes = match[2].split(' · ').map(Number);
        if (scenes.some(n => n < 1 || n > 13)) fail(id, '목표 되짚기 장면 링크 범위 오류');
        return { title: match[1], scenes, text: match[3] };
      });
    }
    return { carry: f.value('이어받기', id === 'intro') || undefined, description: f.value('설명'),
      supplement: f.value('보충', true) || undefined, next: f.value('다음 단계'), caption: f.value('출처'),
      speakerNotes: raw(speaker[0]), goalReview };
  }
  const unitRows = partition(unitSection.nodes, 3).entries.map(({ name, nodes }): MainUnit => {
    const { id, title } = named(name);
    const f = fields(nodes, id, [...slideFields, ...copyKeys, '목표', '위치', '흐름', '관점 질문', '관련 탐구']);
    if (f.has('위치')) fail(id, 'Main 위치는 처리 흐름으로 지정');
    const goal = f.value('목표');
    if (!/^(도입|[1-5](?: · [1-5])?)$/.test(goal)) fail(id, '목표 번호 오류');
    list(goal);
    const [stageId, tick, extra] = f.value('흐름').split(' · ');
    const stage = flow.find(row => row.id === stageId);
    if (!stage || extra !== undefined || (tick !== undefined && !stage.ticks.map(tickName).includes(tick))) {
      return fail(id, 'B4 처리 흐름 단계 · 눈금 오류');
    }
    const questions = rows(f.body('관점 질문'), ['관점', '학습 질문', '관점 메모', '이어받기', '다음 단계'], id);
    unique(questions.map(row => row[0]), id);
    if (questions.some(([lens]) => !lensIds.includes(lens as Lens))) fail(id, '관점 질문 키 오류');
    const copy = readCopy(f, id);
    const lensQuestions = new Map(questions.map(([lens, question, note, carry, next]) =>
      [lens as Lens, { question, note: blank(note), carry: blank(carry), next: blank(next) }] as const));
    const base = slide(id, title, f);
    if (copy) {
      const unquote = (value: string) => value.replace(/“[^”]*”/g, '');
      const carries = [copy.carry, ...Array.from(lensQuestions.values(), row => row.carry ?? copy.carry)];
      if (carries.some(carry => (unquote([carry, copy.description].filter(Boolean).join(' ')).match(/다\.|\?/g) ?? []).length > 3)) {
        fail(id, 'B1 이어받기 · 설명은 세 문장 이하');
      }
      const prose = [copy.carry, copy.description, copy.supplement, copy.next, base.explanation, base.check.answer,
        ...Array.from(lensQuestions.values()).flatMap(row => [row.note, row.carry, row.next])];
      if (prose.some(value => value && /(?:습니다\.|(?<!아)니다\.|세요|해요|에요)(?=$|[\s.!?…,)])/m.test(unquote(value).replace(/(\x60+)[\s\S]*?\1/g, '').replace(/\*/g, '')))) {
        fail(id, 'B2 존댓말 어미');
      }
    } else if (questions.some(row => row[3] !== '—' || row[4] !== '—')) fail(id, '관점 전용 단위의 문장 형식 오류');
    return { ...base, goal, flow: { stage: stage.id, tick }, copy, questions: lensQuestions };
  });
  const units = new Map(unitRows.map(unit => [unit.id, unit]));
  const sideRows = partition(sideSection.nodes, 3).entries.map(({ name, nodes }): SideQuest => {
    const { id, title } = named(name);
    const parts = partition(nodes, 4);
    const f = fields(parts.intro, id, ['출발 질문', '소개', '미션 연결']);
    const connection = f.value('미션 연결');
    if (!units.has(connection) || !parts.entries.length) fail(id, '미션 연결 또는 Side 단계 누락');
    const steps = parts.entries.map(({ name, nodes }): SideStep => {
      const step = named(name);
      if (!step.id.startsWith(id + '-')) fail(step.id, '퀘스트 접두사 오류');
      const g = fields(nodes, step.id, [...slideFields, '탐구 단계', '미션 위치', '학습 질문', '도식 표', '표 실행 규칙', '초기 메모', '다음 ID', '코드 비교']);
      const base = slide(step.id, step.title, g, true);
      const crudFields = ['도식 표', '표 실행 규칙', '초기 메모', '다음 ID'];
      if (base.visual === 'sim:crud') {
        const table = tableField(g, '도식 표') ?? fail(step.id, 'CRUD 도식 표 누락');
        const examples = rows(g.body('도식 표'), ['요청', '상태 코드', '응답 본문', '저장소 변화', 'CRUD'], step.id);
        const code = codeFields(g, '초기 메모');
        if (code.length !== 1 || code[0].lang !== 'json') fail(step.id, '초기 메모 JSON 필요');
        let parsed: unknown;
        try { parsed = JSON.parse(code[0].value); } catch { fail(step.id, '초기 메모 JSON 오류'); }
        const memos = parsed as Memo[];
        if (!Array.isArray(memos) || !memos.length || memos.some(m => !m || Object.keys(m).length !== 3 || !Number.isSafeInteger(m.id) ||
          m.id <= 0 || typeof m.text !== 'string' || !m.text.trim() || typeof m.done !== 'boolean')) fail(step.id, '초기 메모 값 오류');
        unique(memos.map(m => m.id), step.id);
        const nextId = Number(g.value('다음 ID'));
        if (!Number.isSafeInteger(nextId) || nextId <= Math.max(...memos.map(m => m.id))) fail(step.id, '다음 ID 오류');
        base.crud = { memos, nextId, rows: examples, table, rules: g.value('표 실행 규칙'), resetNote: '' };
        validateCrudV07(base.crud);
      } else if (crudFields.some(key => g.has(key))) fail(step.id, 'CRUD에만 있는 필드');
      return { ...base, quest: id, stage: g.value('탐구 단계'), question: g.value('학습 질문') };
    });
    return { id, title, connection, question: f.value('출발 질문'), intro: f.value('소개'), steps };
  });
  if (sideRows.length !== 2) fail('Side Quest', '정확히 두 편 필요');
  const stepRows = sideRows.flatMap(quest => quest.steps);
  const ids = [...unitRows, ...stepRows, ...sideRows].map(item => item.id);
  unique(ids, '학습 ID');
  if (ids.some(id => /^(?:m(?:0[1-9]|1[0-5])|sq0[1-5](?:-[1-5])?|s[1-6]-[1-9][0-9]*[a-z]?|p0[1-9])$/.test(id))) fail('학습 ID', '이전 ID와 충돌');
  unique(usedVisuals, '시각화');
  if (usedVisuals.length !== Object.keys(visualEvidence).length) fail('시각화', '등록된 도식 누락');
  const quests = new Map(sideRows.map(quest => [quest.id, quest]));
  const steps = new Map(stepRows.map(step => [step.id, step]));
  if (unitRows.some(unit => unit.quests.some(id => !quests.has(id)))) fail('단위', '관련 탐구 ID 오류');

  const labParts = partition(labSection.nodes, 3);
  const labFields = fields(labParts.intro, 'Practice', ['경로 제목', '소개']);
  const practice = { title: labFields.value('경로 제목'), intro: labFields.value('소개') };
  const labRows = labParts.entries.map(({ name, nodes }): Practice => {
    const id = /^Lab (0[1-9])$/.exec(name)?.[1] ?? fail(name, 'Lab 제목 오류');
    const f = fields(nodes, name, ['미션 위치', '실행', '관찰', '원인 이해']);
    const location = f.value('미션 위치');
    const causes = list(f.value('원인 이해'));
    if (!locations.has(location) || causes.some(cause => !units.has(cause) && !steps.has(cause))) fail(name, '위치 또는 원인 이해 오류');
    return { id, location, action: f.value('실행'), question: f.value('관찰'), causes };
  });
  unique(labRows.map(lab => lab.id), 'Lab');
  if (labRows.map(lab => lab.id).sort().join('|') !== [...sources.labIds].sort().join('|')) fail('Practice', 'Lab 원고 ID 불일치');
  const labs = new Map(labRows.map(lab => [lab.id, lab]));
  const pathRows = partition(pathsSection.nodes, 3).entries.map(({ name, nodes }): LensPath => {
    const { id, title } = named(name);
    if (!lensIds.includes(id as Lens)) fail(name, '관점 ID 오류');
    const f = fields(nodes, id, ['경로 질문', '소개', '순서', 'Side Quest', 'Practice']);
    const order = list(f.value('순서'));
    const side = list(f.value('Side Quest'));
    const pathLabs = list(f.value('Practice'));
    if (order.some(unit => !units.has(unit)) || side.some(quest => !quests.has(quest))) fail(id, '경로 참조 오류');
    for (const lab of pathLabs) {
      const practiceLab = labs.get(lab);
      if (!practiceLab || (!(id === 'git' && lab === '01') && !practiceLab.causes.some(unit => order.includes(unit)))) fail(id, `Lab ${lab} 원인 이해 오류`);
    }
    return { id: id as Lens, name: title, question: f.value('경로 질문'), intro: f.value('소개'), order, side, labs: pathLabs };
  });
  unique(pathRows.map(path => path.id), '학습 관점');
  if (pathRows.length !== lensIds.length) fail('학습 관점', '관점 4개 필요');
  const paths = new Map(pathRows.map(path => [path.id, path]));
  for (const unit of unitRows) {
    const membership = pathRows.filter(path => path.order.includes(unit.id)).map(path => path.id);
    if (!membership.length || membership.length !== unit.questions.size || membership.some(lens => !unit.questions.has(lens))) fail(unit.id, '경로와 관점 질문 불일치');
  }
  const mainOrder = paths.get('all')!.order;
  if (mainOrder.length !== 13 || unitRows.length !== 16 || mainOrder.some(id => !units.get(id)!.copy)) {
    fail('전체', '전체 13단위 · 관점 전용 3단위 필요');
  }
  const goalSequence = mainOrder.flatMap(id => units.get(id)!.goal.split(' · '));
  if (goalSequence[0] !== '도입' || [...new Set(goalSequence.filter(goal => goal !== '도입'))].join('') !== '34215') fail('전체', '공식 목표 순서 또는 누락 오류');
  const stages = mainOrder.map(id => flowIds.indexOf(units.get(id)!.flow.stage));
  if (stages.some((index, i) => i > 0 && index < stages[i - 1])) fail('전체', 'B5 처리 흐름 순서 오류');
  for (const path of pathRows.filter(path => path.id !== 'all')) {
    path.order.forEach((id, index) => {
      const unit = units.get(id)!;
      if (!unit.copy) return;
      const question = unit.questions.get(path.id)!;
      const mainIndex = mainOrder.indexOf(id);
      if (unit.copy.carry?.includes('앞 장면') && mainOrder[mainIndex - 1] !== path.order[index - 1] && !question.carry) {
        fail(id, 'B3 ' + path.id + ' 이어받기 누락');
      }
      const next = path.order[index + 1];
      if (!nextExceptions.has(id) && !legacyUnits.has(next) && mainOrder[mainIndex + 1] !== next && !question.next) {
        fail(id, 'B3 ' + path.id + ' 다음 단계 누락');
      }
    });
  }
  const aliasNoticeIndex = aliasSection.nodes.findIndex(node => node.type === 'paragraph' && raw(node).startsWith('**별칭 안내**'));
  if (aliasNoticeIndex === -1) fail('단위 별칭', 'B6 별칭 안내 누락');
  const aliasRows = rows(aliasSection.nodes.slice(0, aliasNoticeIndex), ['이전 단위', 'v0.8'], '단위 별칭');
  unique(aliasRows.map(([id]) => id), '단위 별칭');
  if (!aliasRows.length || aliasRows.some(([id, target]) => !idPattern.test(id) || ids.includes(id) ||
      flowIds.includes(id as FlowId) || !units.has(target))) fail('단위 별칭', 'B6 별칭 ID 또는 대상 오류');
  const aliases = new Map(aliasRows.map(([id, target]) => [id, target] as const));
  const aliasNotice = fields(aliasSection.nodes.slice(aliasNoticeIndex), '단위 별칭', ['별칭 안내']).value('별칭 안내');

  const firstNotice = legacySection.nodes.findIndex(node => node.type === 'paragraph' && raw(node).startsWith('**이동 안내**'));
  if (firstNotice === -1) fail('이전 주소 대응', '안내 누락');
  const legacyRows = rows(legacySection.nodes.slice(0, firstNotice), ['이전 주소', 'v0.8', '안내'], '이전 주소 대응');
  unique(legacyRows.map(([id]) => id), '이전 주소 대응');
  if (sources.legacyIds && legacyRows.map(([id]) => id).sort().join('|') !== [...sources.legacyIds].sort().join('|')) fail('이전 주소 대응', '기존 화면 ID 집합 불일치');
  const noticeFields = fields(legacySection.nodes.slice(firstNotice), '이전 주소', ['이동 안내', '보관 안내', '일부 이동 안내']);
  const noticeKeys = { 이동: '이동 안내', 보관: '보관 안내', '보관 내용 일부 이동': '일부 이동 안내' } as const;
  const legacy = new Map(legacyRows.map(([id, target, type]) => {
    if (target === 'params' || aliases.has(target)) fail(id, 'B6 이전 주소의 별칭 대상 오류');
    if (!legacyId.test(id) || !Object.hasOwn(noticeKeys, type) || (type === '보관' ? target !== '허브' : !units.has(target) && !steps.has(target))) fail(id, '이전 주소 대응 오류');
    return [id, { target: target === '허브' ? undefined : target, notice: noticeFields.value(noticeKeys[type as keyof typeof noticeKeys]) }];
  }));

  return { hub, goals, locations, paths, units, quests, steps, labs, practice, legacy, flow, aliases, aliasNotice };
}

