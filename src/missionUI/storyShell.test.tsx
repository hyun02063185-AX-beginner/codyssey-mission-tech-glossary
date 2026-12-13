import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Link, MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import StoryShell from './StoryShell';

type Props = ComponentProps<typeof StoryShell>;
const props: Props = {
  screenKey: 'summary',
  navigation: {
    context: <span>검토</span>, progress: <span>2 / 2</span>, hub: <Link to="/intro">소개</Link>,
    position: '2 / 2', previousTitle: '관찰', move: () => {},
  },
  index: {
    currentScreen: 'summary', currentGroup: 'review', summary: <p>한 묶음</p>, footer: <p>인덱스 끝</p>,
    groups: [{ id: 'review', title: '정리', label: '복습', screenCount: 1, content: <Link to="?scene=2" aria-current="page">정리</Link> }],
    railItems: [{ id: 'review', href: '?scene=2', label: '정리', text: '정리' }],
  },
  flow: <ol className="flow"><li>정리</li></ol>, sceneTitle: '정리', question: '무엇을 확인했나요?',
  lead: <p className="story-lead">관찰 결과를 정리합니다.</p>,
  visual: source => <p className="story-source">검토 예시 {source('출처 설명')}</p>,
  next: <p className="story-next">배운 점을 되짚습니다.</p>,
  afterNavigation: <p>강의 끝</p>,
  explanationTitle: '장면 설명', explanation: <p>정리할 내용을 확인합니다.</p>,
};

function renderShell(overrides: Partial<Props> = {}) {
  const shell = <StoryShell {...props} {...overrides} />;
  return renderToStaticMarkup(<MemoryRouter>{shell}</MemoryRouter>);
}

const finalAction = <Link to="/intro">강의 소개로 →</Link>;
const disabledNext = '<button type="button" class="story-next-button" disabled="">다음 →</button>';

describe('StoryShell final action', () => {
  it('replaces only the lower next control on the final scene', () => {
    const normal = renderShell();
    expect(normal.split(disabledNext)).toHaveLength(3);
    expect(renderShell({ navigation: { ...props.navigation, finalAction } })).toBe(
      normal.replace(`${disabledNext}<button type="button" aria-expanded="false" aria-controls="story-explanation" aria-keyshortcuts="P">설명 보기 (P)</button>`,
        '<a href="/intro" data-discover="true">강의 소개로 →</a><button type="button" aria-expanded="false" aria-controls="story-explanation" aria-keyshortcuts="P">설명 보기 (P)</button>'),
    );
  });

  it('ignores the final action while there is a next scene', () => {
    const navigation = { ...props.navigation, nextTitle: '비교' };
    const normal = renderShell({ navigation });
    expect(normal).toContain('다음: 비교 →');
    expect(renderShell({ navigation: { ...navigation, finalAction } })).toBe(normal);
  });

  it('preserves the baseline legacy markup when the slot is absent', () => {
    expect(renderLegacyShell()).toBe(LEGACY_MARKUP);
  });
});

function renderLegacyShell() {
  const html = renderToStaticMarkup(<MemoryRouter><div className="mission-story-shell story-shell--legacy-styles">
    <StoryShell {...props} legacyClasses={{ slide: 'legacy-slide', explanation: 'legacy-p', indexPanel: 'legacy-index' }}
      deckData={{ 'data-slide': 'summary' }}
      ids={{ explanation: 'legacy-p', explanationTitle: 'legacy-p-title', index: 'legacy-index', indexTitle: 'legacy-index-title',
        indexDialog: 'legacy-index-dialog', indexGroupPrefix: 'legacy-group-' }} />
  </div></MemoryRouter>);
  return html.replace(/></g, '>\n<');
}

// Static markup from the same fixture rendered with StoryShell at d4624bc.
const LEGACY_MARKUP = `<div class="mission-story-shell story-shell--legacy-styles">
<div class="story-dock-frame">
<div id="legacy-index" class="story-index-slot">
<dialog id="legacy-index-dialog" class="story-dock-panel story-index-dialog" aria-labelledby="legacy-index-title">
<nav class="legacy-index story-index-panel" aria-label="학습 인덱스">
<div class="story-index-head">
<h2 id="legacy-index-title" tabindex="-1">학습 인덱스</h2>
<div class="story-index-actions">
<button type="button">모두 접기</button>
<button type="button">닫기</button>
</div>
<p>한 묶음</p>
</div>
<div class="story-index-scroll">
<ol class="story-index-scenes">
<li>
<button class="story-index-scene-toggle" type="button" aria-expanded="true" aria-controls="legacy-group-review" data-current="true">
<span>복습</span>
<strong>정리</strong>
<span>화면 1개 <strong>· 지금 여기</strong>
</span>
</button>
<div id="legacy-group-review" class="story-index-scene-content">
<a aria-current="page" href="/?scene=2" data-discover="true">정리</a>
</div>
</li>
</ol>
<p>인덱스 끝</p>
</div>
</nav>
</dialog>
</div>
<div class="story-dock-stage">
<div class="story-deck" data-slide="summary">
<main class="legacy-slide story-slide">
<nav class="story-top-nav" aria-label="장면 이동 (위)">
<button class="story-index-trigger" type="button" aria-expanded="false" aria-controls="legacy-index">학습 인덱스</button>
<span>검토</span>
<span>2 / 2</span>
<a href="/intro" data-discover="true">소개</a>
<div class="story-top-actions">
<button type="button">← 이전</button>
<button type="button" class="story-next-button" disabled="">다음 →</button>
<button type="button" aria-expanded="false" aria-controls="legacy-p" aria-keyshortcuts="P">설명 (P)</button>
</div>
</nav>
<ol class="flow">
<li>정리</li>
</ol>
<p class="story-scene-title">정리</p>
<h1 tabindex="-1">무엇을 확인했나요?</h1>
<p class="story-lead">관찰 결과를 정리합니다.</p>
<p class="story-source">검토 예시 <button type="button" aria-expanded="false" aria-controls="legacy-p">출처 설명</button>
</p>
<p class="story-next">배운 점을 되짚습니다.</p>
<nav class="story-bottom-nav" aria-label="장면 이동 (아래)">
<button type="button">← 이전: 관찰</button>
<span>2 / 2</span>
<button type="button" class="story-next-button" disabled="">다음 →</button>
<button type="button" aria-expanded="false" aria-controls="legacy-p" aria-keyshortcuts="P">설명 보기 (P)</button>
</nav>
<p>강의 끝</p>
</main>
</div>
</div>
<dialog class="legacy-p story-dock-panel story-explanation" id="legacy-p" aria-labelledby="legacy-p-title">
<header>
<h2 id="legacy-p-title" tabindex="-1">장면 설명</h2>
<button type="button">닫기</button>
</header>
<div class="story-explanation-body" tabindex="0">
<p>정리할 내용을 확인합니다.</p>
</div>
</dialog>
</div>
</div>`;
