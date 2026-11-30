export const httpOutputs = [
  ['HTTP 401·403', '인증 또는 권한 오류'], ['그 밖의 HTTP 오류', 'AI API 응답 오류 (HTTP 번호)'],
  ['네트워크 연결 실패 또는 30초 초과', '네트워크 연결에 실패'],
  ['응답이 JSON 아님', '올바른 JSON이 아닙니다'], ['content 없음 또는 빈 값', 'AI API 응답에 텍스트가 없습니다'],
];

export const endpoint = 'https://copa.codyssey.kr/v1/chat/completions';

export const requirements: Record<'commit' | 'pr', { label: string; quote: string; note?: string }[]> = {
  commit: [
    { label: '커밋 제목 한 줄과 선택 본문', quote: 'one informative subject, then an optional blank line and body' },
    { label: '제목 최대 72자, 50자 권장', quote: 'The subject must be at most 72 characters (prefer 50).', note: '50자 권장은 프롬프트에서 부탁만 함' },
    { label: '변경 내용에 근거한 요약', quote: 'Describe only changes shown in the Git context.' },
    { label: '본문이 있으면 파일 1~3개 또는 핵심 변경 1~2개 불릿', quote: '', note: '프롬프트에 없음 · 검증기에도 없음' },
    { label: '테스트 실행 주장 금지', quote: 'Do not claim tests ran.' },
  ],
  pr: [
    { label: 'PR 제목 한 줄, 최대 80자', quote: 'Title: <specific title, at most 80 characters>' },
    { label: 'Why · What · How to Test 필수', quote: '## Why\n- <reason grounded in the change>\n## What\n- <specific change>\n## How to Test' },
    { label: '각 섹션에 불릿 하나 이상', quote: 'Each section needs at least one bullet.' },
    { label: '변경 내용에 근거한 요약', quote: 'Use only the supplied Git context.' },
    { label: '테스트 실행 주장 금지', quote: 'Do not invent completed tests.' },
  ],
};
