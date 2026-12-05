/**
 * 장소 사진과 출처 표기.
 */
import CR from './photo-credits.json';
import { byId } from '../engine/course.js';
import { scene } from './scenes.js';

export function pic(id, v = 0) {
  const c = CR[id];
  if (!c) {
    const p = byId(id);
    return scene(p ? p.scene : id, v);
  }
  const n = Math.min(v, c.length - 1) + 1,
    p = byId(id);
  return `<img class="ph-img" src="img/${id}-${n}.jpg" alt="${p ? p.name : '속초'} 사진" loading="lazy" decoding="async">`;
}
export function credit(id, v = 0) {
  const c = CR[id];
  if (!c) return '시연용 일러스트';
  const [a, l, u] = c[Math.min(v, c.length - 1)];
  return u ? `사진: <a href="${u}" target="_blank" rel="noopener">${a}</a> · ${l} · 위키미디어 공용` : `사진: ${a}`;
}
