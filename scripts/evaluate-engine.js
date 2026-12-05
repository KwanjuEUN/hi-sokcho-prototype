/**
 * 코스 엔진 측정: 조건 조합마다 코스를 만들어 제약 준수(시간 초과·영업시간 위반)와 생성 시간을 잰다.
 *
 * 사용법
 *   npm run evaluate                      2시간·반나절 전체 조합 4,032건 (TIPS 제안서 기준)
 *   npm run evaluate -- --durations 120,180,240
 *   npm run evaluate -- --day-sample 24   하루 코스는 조합당 수 초가 걸려 무작위 표본으로 잰다
 *
 * GitHub Actions 에서는 결과 표를 작업 요약(GITHUB_STEP_SUMMARY)에도 남긴다.
 */
import { appendFile } from 'node:fs/promises';
import { generate } from '../src/engine/course.js';
import { checkCourse, conditionGrid, percentile } from '../src/engine/evaluation.js';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const durations = opt('durations', '120,240').split(',').map(Number);
const daySample = Number(opt('day-sample', 0));
const DUR_LABEL = { 120: '2시간', 180: '3시간', 240: '반나절', 480: '하루' };

/** 재현 가능한 표본 추출용 난수(시드 고정). */
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function measure(cases) {
  const times = [];
  const failures = [];
  for (const { sit, weather } of cases) {
    const t0 = performance.now();
    const stops = generate(sit, weather);
    times.push(performance.now() - t0);
    const problems = checkCourse(stops, sit);
    if (problems.length) failures.push({ sit, weather, problems });
  }
  times.sort((a, b) => a - b);
  return { n: cases.length, failures, p50: percentile(times, 50), p95: percentile(times, 95), max: times.at(-1) ?? 0 };
}

const groups = durations.map((dur) => ({ dur, cases: [...conditionGrid({ durations: [dur] })] }));
if (daySample > 0) {
  const all = [...conditionGrid({ durations: [480] })];
  const rand = seeded(20261206);
  const picked = all
    .map((c) => [rand(), c])
    .sort((a, b) => a[0] - b[0])
    .slice(0, daySample)
    .map(([, c]) => c);
  groups.push({ dur: 480, cases: picked, sampled: all.length });
}

const rows = [];
let total = 0;
let failed = 0;
for (const g of groups) {
  const r = measure(g.cases);
  total += r.n;
  failed += r.failures.length;
  const label = `${DUR_LABEL[g.dur] ?? g.dur + '분'}${g.sampled ? ` (표본 ${r.n}/${g.sampled})` : ''}`;
  rows.push(
    `| ${label} | ${r.n.toLocaleString('ko-KR')} | ${r.failures.length} | ${r.p50.toFixed(2)} | ${r.p95.toFixed(2)} | ${r.max.toFixed(1)} |`,
  );
  for (const f of r.failures.slice(0, 5)) console.error('위반:', JSON.stringify(f));
}

const report = [
  '### 코스 엔진 제약 준수·응답시간',
  '',
  `장소 19곳, Node ${process.version}. 위반은 총 소요가 선택 시간을 넘거나 영업시간 밖에 도착하는 경우.`,
  '',
  '| 코스 길이 | 조합 수 | 위반 | p50 (ms) | p95 (ms) | 최대 (ms) |',
  '|---|---:|---:|---:|---:|---:|',
  ...rows,
  '',
  `**합계 ${total.toLocaleString('ko-KR')}건 · 위반 ${failed}건**`,
  '',
].join('\n');

console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, report + '\n');
process.exit(failed ? 1 : 0);
