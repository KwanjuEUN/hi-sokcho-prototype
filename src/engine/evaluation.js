/**
 * 코스 엔진 검증 도구: 상황 조건 조합을 만들고, 생성된 코스가 제약을 지키는지 판정한다.
 * 자동 테스트(tests/)와 측정 스크립트(scripts/evaluate-engine.js)가 함께 쓴다.
 */
import { schedule } from './course.js';
import { COMPS, MODES, STARTS } from './places.js';

export const DURATIONS = [120, 180, 240, 480];
export const DEPARTS = ['11:00', '13:00', '15:00', '17:30'];
export const WEATHERS = ['sunny', 'rain'];
export const INTENTS = ['balanced', 'indoor', 'sea', 'market', 'cafe', 'seorak', 'dinner'];

/**
 * 시간 × 동행 × 이동 수단 × 출발지 × 출발 시각 × 날씨 × 의도의 모든 조합.
 * 기본값(2시간·반나절)은 2 × 4 × 3 × 3 × 4 × 2 × 7 = 4,032건이다.
 * @param {{durations?: number[]}} [options]
 */
export function* conditionGrid({ durations = [120, 240] } = {}) {
  for (const dur of durations)
    for (const comp of Object.keys(COMPS))
      for (const mode of Object.keys(MODES))
        for (const start of Object.keys(STARTS))
          for (const depart of DEPARTS)
            for (const weather of WEATHERS)
              for (const intent of INTENTS) yield { sit: { dur, comp, mode, start, depart, intent }, weather };
}

/**
 * 코스가 지켜야 할 제약을 판정한다.
 * @returns {string[]} 위반 사항(없으면 빈 배열)
 */
export function checkCourse(stops, sit) {
  const problems = [];
  if (!stops.length) problems.push('빈 코스');
  if (new Set(stops).size !== stops.length) problems.push('같은 장소 중복');
  const sc = schedule(stops, sit);
  if (sc.total > sit.dur) problems.push(`시간 초과 ${sc.total}분 > ${sit.dur}분`);
  for (const leg of sc.legs) if (!leg.open) problems.push(`영업시간 외 도착: ${leg.id}`);
  return problems;
}

/** 백분위수(정렬된 배열 기준, nearest-rank). */
export function percentile(sorted, p) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}
