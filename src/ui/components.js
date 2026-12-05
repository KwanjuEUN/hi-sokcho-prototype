/**
 * 여러 화면이 함께 쓰는 조각(상태 표시줄, 하단 탭 등).
 */
import { DURS } from '../engine/places.js';
import { I } from './icons.js';
import { S } from './state.js';

export const durLabel = (d) => DURS[d] || d / 60 + '시간';
export const sb = () =>
  `<div class="sb"><span>9:41</span><span style="display:flex;gap:6px;align-items:center;font-size:12px">LTE <svg width="24" height="12" viewBox="0 0 24 12" aria-hidden="true"><rect x=".5" y=".5" width="20" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2" y="2" width="15" height="8" rx="1.5" fill="currentColor"/><rect x="21.5" y="4" width="2" height="4" rx="1" fill="currentColor"/></svg></span></div>`;
export const tabs = (cur) =>
  `<nav class="tabs" aria-label="하단 메뉴">${[
    ['home', '홈', 'home'],
    ['course', '내 코스', 'route'],
    ['benefits', '혜택', 'ticket'],
    ['stay', '숙소 안내', 'bed'],
  ]
    .map(
      ([k, l, i]) =>
        `<button data-a="tab" data-v="${k}" ${cur === k ? 'aria-current="page"' : ''}>${I(i)}${l}</button>`,
    )
    .join('')}</nav>`;
export const modeIcon = () => ({ car: 'car', walk: 'walk', transit: 'bus' })[S.sit.mode];
export const openShort = (p) =>
  p.open === '00:00-24:00'
    ? '24시간'
    : p.open
        .split('-')
        .map((x) => x.replace(':00', '시').replace(/^0/, ''))
        .join('–');
export const nextStop = () => (S.course ? S.course.stops.find((id) => !S.visited.includes(id)) : null);
