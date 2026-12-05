/**
 * 코스 제목·추천 이유 등 화면 문구 생성.
 */
import { byId } from '../engine/course.js';
import { COMPS, DURS, KIND_LABEL, MODES, STARTS } from '../engine/places.js';
import { jong } from './format.js';
import { S, WX } from './state.js';

export function courseTitle(ids) {
  const W = {
    books: '책',
    cafe: '커피',
    sea: '바다',
    view: '전망',
    market: '시장',
    village: '갯배',
    walk: '산책',
    port: '항구',
    museum: '박물관',
    mountain: '설악',
    food: '맛집',
    dessert: '디저트',
  };
  const ws = [...new Set(ids.map((id) => W[byId(id).kind]))];
  if (!ws.length) return '나만의 코스';
  if (ws.length === 1) return ws[0] + ' 코스';
  if (ws.length === 2) return `${ws[0]}${jong(ws[0]) ? '과' : '와'} ${ws[1]}`;
  const more = ws.length > 3 ? ` 외 ${ws.length - 3}곳` : '';
  return `${ws[0]}${jong(ws[0]) ? '과' : '와'} ${ws[1]}, 그리고 ${ws[2]}${more}`;
}
export function topPref() {
  const e = Object.entries(S.prefs)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  return e.length ? KIND_LABEL[e[0][0]] : null;
}
export function aiReason(sc) {
  const s = S.sit,
    parts = [];
  parts.push(
    `${WX[S.weather].label} · ${DURS[s.dur] || Math.round(s.dur / 60) + '시간'} · ${COMPS[s.comp]} · ${MODES[s.mode]} 기준이에요.`,
  );
  if (S.weather === 'rain') parts.push('비가 와서 지붕이 있는 곳 위주로 골랐어요.');
  else if (S.course.stops.some((id) => ['sea', 'view'].includes(byId(id).kind)))
    parts.push('바다는 빛이 좋은 뒤쪽 순서에 두었어요.');
  if (s.comp === 'kids') parts.push('아이 체력을 생각해 이동을 짧게 묶었어요.');
  parts.push(`이동은 모두 ${sc.moveSum}분이에요.`);
  const tp = topPref();
  if (tp) parts.push(`고르신 선택을 보고 ‘${tp}’ 비중을 높였어요.`);
  return parts.join(' ');
}
export function placeReasons(p, leg, idx, stops) {
  const r = [...p.why];
  const prev = idx === 0 ? STARTS[S.sit.start].label.split(' · ').pop() : byId(stops[idx - 1]).name;
  let dyn = `${prev}에서 ${MODES[S.sit.mode]}로 ${leg.move}분이에요.`;
  if (S.weather === 'rain')
    dyn = p.indoor ? '비가 와도 실내라 일정이 흔들리지 않아요.' : '지금은 비가 와서 짧게 들르는 걸 추천해요.';
  else if (S.sit.comp === 'kids' && p.kid >= 2) dyn = '아이와 함께 가기 좋은 곳으로 확인된 장소예요.';
  r.push(dyn);
  return r.slice(0, 3);
}
