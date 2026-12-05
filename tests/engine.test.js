import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { alternatives, byId, fmt, generate, isOpen, schedule, toMin, travel } from '../src/engine/course.js';
import { checkCourse, conditionGrid } from '../src/engine/evaluation.js';
import { PLACES, STARTS } from '../src/engine/places.js';

const base = { dur: 120, comp: 'couple', mode: 'car', start: 'pension', depart: '11:00', intent: 'balanced' };
const kindOf = (id) => byId(id).kind;

describe('시간 도우미', () => {
  it('시각 문자열과 분을 서로 바꾼다', () => {
    assert.equal(toMin('17:30'), 1050);
    assert.equal(fmt(1050), '17:30');
    assert.equal(fmt(24 * 60 + 5), '00:05');
  });

  it('도착 후 최소 30분(체류가 짧으면 체류 시간)을 머물 수 있어야 영업 중으로 본다', () => {
    const lighthouse = byId('lighthouse'); // 09:00-18:00, 체류 25분
    assert.equal(isOpen(lighthouse, toMin('17:30')), true);
    assert.equal(isOpen(lighthouse, toMin('17:40')), false);
    assert.equal(isOpen(lighthouse, toMin('08:59')), false);
  });
});

describe('이동 시간', () => {
  const a = byId('dongah');
  const b = byId('daepo');

  it('방향과 관계없이 같다', () => {
    for (const mode of ['car', 'transit', 'walk']) assert.equal(travel(a, b, mode), travel(b, a, mode));
  });

  it('먼 거리는 도보가 가장 오래 걸린다', () => {
    assert.ok(travel(a, b, 'walk') > travel(a, b, 'transit'));
    assert.ok(travel(a, b, 'walk') > travel(a, b, 'car'));
  });

  it('최소 이동 시간이 있다', () => {
    assert.ok(travel(a, a, 'car') >= 4);
    assert.ok(travel(a, a, 'walk') >= 3);
  });
});

describe('일정 계산', () => {
  it('총 소요 = 이동 합 + 체류 합, 도착·출발 시각이 이어진다', () => {
    const stops = ['dongah', 'mulgyeol', 'yeonggeum'];
    const sc = schedule(stops, base);
    assert.equal(sc.total, sc.moveSum + sc.staySum);
    assert.equal(sc.legs.length, 3);
    for (let i = 1; i < sc.legs.length; i++) assert.equal(sc.legs[i].arrive, sc.legs[i - 1].leave + sc.legs[i].move);
    assert.equal(sc.end, toMin(base.depart) + sc.total);
  });
});

describe('첫 코스 생성: 제약 준수', () => {
  it('2시간·반나절 전체 조합 4,032건에서 시간 초과·영업시간 위반이 0건이다', () => {
    const failures = [];
    let n = 0;
    for (const { sit, weather } of conditionGrid()) {
      n++;
      const problems = checkCourse(generate(sit, weather), sit);
      if (problems.length) failures.push({ sit, weather, problems });
    }
    assert.equal(n, 4032);
    assert.deepEqual(failures, []);
  });

  it('3시간 전체 조합 2,016건에서도 위반이 0건이다', () => {
    const failures = [...conditionGrid({ durations: [180] })].filter(
      ({ sit, weather }) => checkCourse(generate(sit, weather), sit).length,
    );
    assert.equal(failures.length, 0);
  });

  it('하루 코스 대표 조건에서도 위반이 없다', () => {
    const sit = { ...base, dur: 480, intent: 'seorak' };
    assert.deepEqual(checkCourse(generate(sit, 'sunny'), sit), []);
  });
});

describe('첫 코스 생성: 상황 반영', () => {
  it('비가 오면 실내 장소 비중이 늘어난다', () => {
    const indoorShare = (w) => {
      let indoor = 0;
      let all = 0;
      for (const { sit } of conditionGrid({ durations: [240] })) {
        if (sit.intent !== 'balanced') continue;
        for (const id of generate(sit, w)) {
          all++;
          if (byId(id).indoor) indoor++;
        }
      }
      return indoor / all;
    };
    assert.ok(indoorShare('rain') > indoorShare('sunny') + 0.2);
  });

  it('아이와 함께면 계단이 많은 등대전망대를 넣지 않는다', () => {
    for (const { sit, weather } of conditionGrid())
      if (sit.comp === 'kids') assert.ok(!generate(sit, weather).includes('lighthouse'), JSON.stringify(sit));
  });

  it('설악산 케이블카는 반나절 미만 코스에 넣지 않는다', () => {
    for (const { sit, weather } of conditionGrid({ durations: [120, 180] }))
      assert.ok(!generate(sit, weather).includes('cable'));
  });

  it('설악 의도의 반나절 코스에는 케이블카가 들어간다', () => {
    assert.ok(generate({ ...base, dur: 240, intent: 'seorak' }, 'sunny').includes('cable'));
  });

  it('저녁 의도면 식당이 들어간다', () => {
    const stops = generate({ ...base, dur: 180, depart: '17:30', intent: 'dinner' }, 'sunny');
    assert.ok(stops.some((id) => ['food', 'market', 'port', 'village'].includes(kindOf(id))));
  });

  it('조정 신호(prefs)가 바뀌면 코스도 그 방향으로 바뀐다', () => {
    const before = generate(base, 'sunny');
    const removedKind = kindOf(before[0]);
    const after = generate(base, 'sunny', { [removedKind]: -3 });
    assert.ok(
      after.filter((id) => kindOf(id) === removedKind).length <
        before.filter((id) => kindOf(id) === removedKind).length,
    );
  });
});

describe('남은 일정 다시 짜기 옵션', () => {
  it('이미 방문한 곳(prior)과 제외한 곳(exclude)은 다시 넣지 않는다', () => {
    const prior = ['dongah'];
    const exclude = ['mulgyeol', 'yeonggeum'];
    const rest = generate(
      { ...base, dur: 240 },
      'sunny',
      {},
      { prior, exclude, fromObj: byId('dongah'), t: toMin('11:50'), budget: 180 },
    );
    assert.ok(rest.length > 0);
    for (const id of [...prior, ...exclude]) assert.ok(!rest.includes(id));
  });

  it('남은 시간(budget) 안에서만 짠다', () => {
    const sit = { ...base, dur: 240 };
    const rest = generate(sit, 'sunny', {}, { fromObj: STARTS.pension, t: toMin('13:00'), budget: 60 });
    assert.ok(schedule(rest, sit, STARTS.pension, toMin('13:00')).total <= 60);
  });
});

describe('장소 교체 후보', () => {
  const stops = ['dongah', 'mulgyeol', 'yeonggeum'];
  const alts = alternatives(stops, 0, base, 'sunny', {});

  it('최대 4곳, 코스에 없는 곳만, 영업 중인 곳만 제안한다', () => {
    assert.ok(alts.length > 0 && alts.length <= 4);
    for (const a of alts) {
      assert.ok(!stops.includes(a.id));
      const trial = stops.slice();
      trial[0] = a.id;
      assert.equal(schedule(trial, base).legs[0].open, true);
    }
  });

  it('시간 변화(delta)는 교체 전후 총 소요의 차이다', () => {
    const before = schedule(stops, base).total;
    for (const a of alts) assert.equal(a.delta, a.total - before);
  });
});

describe('시연 데이터', () => {
  it('장소 id 가 겹치지 않고, 영업시간 형식이 올바르다', () => {
    assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
    for (const p of PLACES) assert.match(p.open, /^\d{2}:\d{2}-\d{2}:\d{2}$/);
  });
});
