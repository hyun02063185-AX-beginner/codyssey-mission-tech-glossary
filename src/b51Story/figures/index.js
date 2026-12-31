import { DEFS, scopeMarkers } from './kit.js';
import visuals from './scenes.js';
import S14 from './s14.js';

const figures = { ...visuals, S14 };
export default figures;

/** 그림 한 상태의 SVG 내용. 그림마다 화살촉 id를 따로 둔다. */
export const drawFigure = (id, step, key) => scopeMarkers(id, DEFS + figures[id].render(step, key));
