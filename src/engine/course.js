/**
 * 코스 엔진: 이동 시간, 일정 계산, 장소 점수, 방문 순서, 첫 코스 생성, 교체 후보.
 * DOM 에 의존하지 않으므로 Node 테스트와 측정 스크립트에서 그대로 불러 쓴다.
 */
import { PLACES, STARTS } from './places.js';

export const byId = (id) => PLACES.find((p) => p.id === id);
export const toMin = (s) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};
export const fmt = (m) => {
  m = ((m % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
export const isOpen = (p, t) => {
  const [a, b] = p.open.split('-').map(toMin);
  return t >= a && t + Math.min(p.stay, 30) <= b;
};

/**
 * 두 지점 사이 이동 시간(분). 시연 지도 좌표 1단위 ≈ 15m 로 환산한다.
 * @param {{x:number,y:number,extra?:number}} a 출발 지점
 * @param {{x:number,y:number,extra?:number}} b 도착 지점
 * @param {'car'|'transit'|'walk'} mode 이동 수단
 */
export function travel(a, b, mode) {
  const km = Math.hypot(a.x - b.x, a.y - b.y) * 0.015;
  const extra = (a.extra || 0) + (b.extra || 0);
  if (mode === 'walk') return Math.max(3, Math.round(km * 15)) + extra * 3;
  if (mode === 'transit') return Math.round(6 + km * 3.2) + extra;
  return Math.max(4, Math.round(3 + km * 2)) + extra;
}

/**
 * 코스 일정 계산: 출발점에서 각 장소의 도착·출발 시각과 영업 여부를 구한다.
 * @param {string[]} stopIds 방문 순서대로 나열한 장소 id
 * @param {object} sit 상황(dur, comp, mode, start, depart, intent)
 * @param {object} [from] 출발 지점(기본값: sit.start)
 * @param {number} [t0] 출발 시각(분, 기본값: sit.depart)
 * @returns {{legs: {id:string, move:number, arrive:number, leave:number, open:boolean}[], moveSum:number, staySum:number, total:number, end:number}}
 */
export function schedule(stopIds, sit, from, t0) {
  let cur = from || STARTS[sit.start],
    t = t0 ?? toMin(sit.depart),
    legs = [],
    moveSum = 0,
    staySum = 0;
  for (const id of stopIds) {
    const p = byId(id),
      mv = travel(cur, p, sit.mode);
    t += mv;
    moveSum += mv;
    legs.push({ id, move: mv, arrive: t, leave: t + p.stay, open: isOpen(p, t) });
    t += p.stay;
    staySum += p.stay;
    cur = p;
  }
  return { legs, moveSum, staySum, total: moveSum + staySum, end: t };
}

export const INTENT_W = {
  balanced: {
    books: 2.5,
    cafe: 2,
    sea: 3,
    view: 1,
    market: 1.2,
    village: 1,
    walk: 0.8,
    port: 0.6,
    museum: 0.6,
    mountain: 0.3,
    food: 0.5,
    dessert: 0.5,
  },
  indoor: { books: 2.5, cafe: 2, museum: 2.5, market: 2, view: 1, food: 1, dessert: 1 },
  sea: { sea: 3.5, view: 2.5, walk: 2, port: 2, cafe: 1, village: 1, dessert: 1 },
  market: { market: 4, village: 3, food: 2.5, port: 2, dessert: 1, cafe: 0.5 },
  cafe: { cafe: 4, dessert: 2.5, books: 2, walk: 1.5, sea: 1 },
  seorak: { mountain: 6, walk: 1.5, cafe: 1.5, food: 1.5, sea: 1 },
  dinner: { food: 4, market: 3, port: 2.5, village: 2, sea: 1, walk: 1, dessert: 1 },
};

/**
 * 장소 점수: 상황(날씨·동행·의도) + 이번 여행에서 쌓인 조정 신호(prefs).
 * prefs 는 장소 종류별 가중치로, 교체·제외·방문 확인 때마다 바뀐다.
 */
export function score(p, sit, weather, prefs) {
  const w = INTENT_W[sit.intent] || INTENT_W.balanced;
  let s = (w[p.kind] ?? 0.2) + p.base * 0.6;
  if (weather === 'rain') s += p.indoor ? 2 : -3;
  if (sit.comp === 'kids') s += (p.kid - 1) * 1.4 + (p.id === 'lighthouse' ? -2 : 0);
  if (sit.comp === 'solo' && p.kind === 'books') s += 1;
  if (sit.comp === 'friends' && (p.kind === 'market' || p.kind === 'food')) s += 0.8;
  if (sit.comp === 'couple' && (p.kind === 'cafe' || p.kind === 'sea')) s += 0.4;
  if (p.kind === 'mountain') s += sit.dur < 240 ? -99 : sit.dur >= 480 ? 2.5 : 0;
  s += (prefs[p.kind] || 0) * 1.2;
  return s;
}

/**
 * 정해진 장소 묶음의 방문 순서를 정한다. 영업시간을 지키는 순열 가운데 이동이 가장 짧은 것을 고르고,
 * 바다·전망은 뒤쪽, 디저트는 식사 뒤에 오도록 작은 벌점을 더한다.
 * 모든 순열을 보므로 장소 수가 늘면 계산량이 급격히 커진다(하루 코스 약 2.5초). 휴리스틱 탐색으로 바꾸는 것이 1년차 개발 과제다.
 * @returns {{ids:string[], move:number} | null} 가능한 순서가 없으면 null
 */
export function bestOrder(ids, sit, fromObj, t0) {
  let best = null,
    bestMove = 1e9,
    bestCost = 1e9;
  const perm = (arr, l) => {
    if (l === arr.length) {
      let cur = fromObj,
        t = t0,
        mv = 0,
        pen = 0,
        ate = false;
      arr.forEach((id, i) => {
        const p = byId(id),
          m = travel(cur, p, sit.mode);
        t += m;
        if (!isOpen(p, t)) pen = 1e6;
        mv += m;
        t += p.stay;
        cur = p;
        if (p.kind === 'sea' || p.kind === 'view') pen += (arr.length - 1 - i) * 1.5; // 바다는 뒤쪽에
        if (p.kind === 'dessert' && !ate && arr.some((x) => byId(x).kind === 'food')) pen += 4; // 디저트는 식사 뒤
        if (p.kind === 'food') ate = true;
      });
      if (pen >= 1e6) return;
      if (mv + pen < bestCost) {
        bestCost = mv + pen;
        bestMove = mv;
        best = arr.slice();
      }
      return;
    }
    for (let i = l; i < arr.length; i++) {
      [arr[l], arr[i]] = [arr[i], arr[l]];
      perm(arr, l + 1);
      [arr[l], arr[i]] = [arr[i], arr[l]];
    }
  };
  perm(ids.slice(), 0);
  return best ? { ids: best, move: bestMove } : null;
}

/**
 * 규칙 기반 첫 코스 생성. 점수가 높은 장소를 하나씩 더하되 매번 최단 순서로 다시 배치해
 * 영업시간과 시간 예산(예: 2시간 코스는 이동+체류 120분 이내)을 지킨다.
 * @param {object} sit 상황(dur, comp, mode, start, depart, intent)
 * @param {'sunny'|'rain'} weather 날씨
 * @param {Record<string, number>} [prefs] 이번 여행의 조정 신호
 * @param {{budget?:number, max?:number, exclude?:string[], prior?:string[], fromObj?:object, t?:number}} [opts]
 *   남은 일정 다시 짜기에서 쓰는 옵션(남은 시간, 최대 장소 수, 제외 장소, 이미 방문한 장소, 출발 지점·시각)
 * @returns {string[]} 방문 순서대로 나열한 장소 id
 */
export function generate(sit, weather, prefs = {}, opts = {}) {
  const budget = opts.budget ?? sit.dur;
  const maxStops = opts.max ?? (sit.dur <= 120 ? 3 : sit.dur <= 240 ? 5 : 8);
  const exclude = new Set(opts.exclude || []);
  const from = opts.fromObj || STARTS[sit.start];
  const t0 = opts.t ?? toMin(sit.depart);
  const kindCap = sit.dur >= 480 ? 2 : 1;
  let chosen = [],
    stay = 0,
    move = 0;
  while (chosen.length < maxStops) {
    const kinds = {};
    let meals = 0;
    [...(opts.prior || []), ...chosen].forEach((id) => {
      const k = byId(id).kind;
      kinds[k] = (kinds[k] || 0) + 1;
      if (k === 'food') meals++;
    });
    let best = null,
      bestV = -1e9;
    for (const p of PLACES) {
      if (exclude.has(p.id) || chosen.includes(p.id) || (opts.prior || []).includes(p.id)) continue;
      if ((kinds[p.kind] || 0) >= kindCap) continue;
      if (p.kind === 'food' && meals >= (sit.dur >= 480 ? 2 : 1)) continue;
      if (stay + p.stay + move > budget) continue;
      const ord = bestOrder([...chosen, p.id], sit, from, t0);
      if (!ord || ord.move + stay + p.stay > budget) continue;
      let v = score(p, sit, weather, prefs) - (ord.move - move) / 5;
      if (p.kind === 'food') {
        const sc = schedule(ord.ids, sit, from, t0),
          h = sc.legs.find((l) => l.id === p.id).arrive / 60;
        if ((h >= 11.5 && h <= 13.5) || (h >= 17.3 && h <= 19.5)) v += 1.5;
        else v -= 1;
      }
      if (v > bestV) {
        bestV = v;
        best = { p, ord };
      }
    }
    if (!best) break;
    chosen = best.ord.ids;
    move = best.ord.move;
    stay += best.p.stay;
  }
  return chosen;
}

/**
 * 장소 교체 후보 최대 4곳. 같은 자리에 넣었을 때 영업 중인 곳만, 총 소요 시간 변화(delta)와 함께 돌려준다.
 */
export function alternatives(stopIds, idx, sit, weather, prefs) {
  const base = schedule(stopIds, sit).total;
  const out = [];
  for (const p of PLACES) {
    if (stopIds.includes(p.id)) continue;
    if (p.kind === 'mountain' && sit.dur < 240) continue;
    const trial = stopIds.slice();
    trial[idx] = p.id;
    const sc = schedule(trial, sit),
      leg = sc.legs[idx];
    if (!leg.open) continue;
    const same = p.kind === byId(stopIds[idx]).kind ? 1 : 0;
    out.push({
      id: p.id,
      delta: sc.total - base,
      total: sc.total,
      v: score(p, sit, weather, prefs) + same * 0.8 - Math.max(0, sc.total - sit.dur) / 6,
    });
  }
  return out.sort((a, b) => b.v - a.v).slice(0, 4);
}
