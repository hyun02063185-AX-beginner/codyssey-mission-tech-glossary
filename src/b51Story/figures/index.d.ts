/** 장면 그림 하나. render는 viewBox 0 0 1280 height 안의 SVG 조각을 돌려준다. */
export type Figure = {
  steps: string[];
  height: number;
  /** 단계마다 높이가 다른 그림 */
  heights?: number[];
  title?: string;
  question?: string;
  alt?: string;
  status?: string | string[];
  source?: string | string[];
  caution?: string;
  /** 설명 (P)에 붙는 HTML */
  detail?: string;
  evidence?: string;
  /** status, source, caution이 HTML인 그림. 없으면 일반 문장이다 */
  html?: boolean;
  /** 단계가 순서가 아니라 주제인 그림 */
  topics?: boolean;
  /** 고를 수 있는 키(S06) */
  keys?: string[];
  keyStatus?: (key: string, step: number) => string;
  /** 재생할 수 있는 그림(S14) */
  play?: boolean;
  render: (step: number, key?: string) => string;
};
declare const figures: Record<string, Figure>;
export default figures;
export function drawFigure(id: string, step: number, key?: string): string;
