/**
 * 여행자·상점 화면의 동작(data-a)과 입력 이벤트.
 */
import { byId, fmt, generate, schedule, toMin } from '../engine/course.js';
import { MODES, STARTS } from '../engine/places.js';
import { approve as approveCoupon, cancel as cancelApproval, parseAmount } from '../coupon/settlement.js';
import { nextStop } from './components.js';
import { courseTitle } from './copy.js';
import { render, toast } from './render.js';
import { app, CURATED, DEFAULT_SIT, newCode, S } from './state.js';
import { storeBenefit, updateForm } from './views/store.js';

export function setCourse(stops, curated, title) {
  S.course = { stops, curated, title: title || courseTitle(stops) };
  S.visited = [];
  S.edit = false;
  S.wxChanged = false;
  S.signals = [];
}
export function build() {
  const stops = generate(S.sit, S.weather, S.prefs);
  if (!stops.length) {
    toast('조건에 맞는 장소가 없어요. 출발 시각이나 시간을 바꿔 보세요.');
    render();
    return;
  }
  setCourse(stops, false);
  S.screen = 'loading';
  S.loadStep = 0;
  render();
  const tick = () => {
    if (S.screen !== 'loading') return;
    S.loadStep++;
    if (S.loadStep > 4) {
      S.screen = 'course';
      S.tab = 'course';
      render();
    } else {
      render();
      setTimeout(tick, 380);
    }
  };
  setTimeout(tick, 380);
}
export function signal(text) {
  S.signals.push(text);
}
export function retitle() {
  if (S.course.curated) {
    S.course.curated = false;
  }
  S.course.title = courseTitle(S.course.stops);
}
export function replan(extra = 0) {
  const c = S.course,
    prefix = c.stops.filter((id) => S.visited.includes(id));
  const pre = schedule(prefix, S.sit),
    last = prefix.length ? byId(prefix[prefix.length - 1]) : null;
  const budget = S.sit.dur - pre.total + extra;
  const maxAll = S.sit.dur <= 120 ? 3 : S.sit.dur <= 240 ? 5 : 8;
  const rest = generate(S.sit, S.weather, S.prefs, {
    fromObj: last || STARTS[S.sit.start],
    t: pre.end,
    budget,
    prior: prefix,
    exclude: [...(S.removed || [])],
    max: Math.max(1, maxAll - prefix.length + (extra ? 2 : 0)),
  });
  const before = c.stops.join();
  c.stops = [...prefix, ...rest];
  retitle();
  S.signals = [];
  S.wxChanged = false;
  toast(
    c.stops.join() === before
      ? '지금 코스가 이미 가장 잘 맞아요.'
      : rest.length
        ? '고르신 선택을 반영해 남은 일정을 다시 짰어요.'
        : '남은 시간에 맞는 곳이 더 없어요.',
  );
}
export const QUICK = {
  checkout: { dur: 180, depart: '11:00', intent: 'balanced' },
  dinner: { dur: 180, depart: '17:30', intent: 'dinner' },
  rainy: { dur: 120, intent: 'indoor' },
  kids: { comp: 'kids', intent: 'balanced' },
  rainkids: { comp: 'kids', intent: 'indoor' },
  seorak: { dur: 240, intent: 'seorak', depart: '11:00' },
};
export const A = {
  noop() {},
  closeSheet() {
    S.sheet = null;
  },
  start() {
    S.sheet = { type: 'loc' };
  },
  loc(v) {
    if (v === 'allow') {
      S.loc = 'allow';
      S.sit.start = 'pension';
      S.sheet = null;
      S.screen = 'home';
      S.tab = 'home';
      toast('시연: 실제 위치 대신 숙소 주변으로 맞췄어요.');
    } else S.sheet = { type: 'area' };
  },
  area(v) {
    S.sit.start = v;
    S.loc = 'manual';
    S.sheet = null;
    S.screen = 'home';
    S.tab = 'home';
  },
  go(v) {
    S.prev = S.screen;
    S.screen = v;
  },
  back() {
    S.screen =
      {
        place: 'course',
        coupon: S.from || 'benefits',
        situation: S.prev === 'course' ? 'course' : 'home',
        course: 'home',
      }[S.screen] || 'home';
    if (['home', 'course', 'benefits', 'stay'].includes(S.screen)) S.tab = S.screen;
  },
  tab(v) {
    S.tab = v;
    S.screen = v;
    S.sheet = null;
    S.edit = false;
  },
  cat(v) {
    S.cat = v;
  },
  curated(v) {
    const c = CURATED.find((x) => x.id === v);
    if (c.dur) S.sit.dur = c.dur;
    setCourse(c.stops.slice(), true, c.title);
    S.screen = 'course';
    S.tab = 'course';
  },
  quick(v) {
    Object.assign(S.sit, QUICK[v]);
    build();
    return true;
  },
  dur(v) {
    S.sit.dur = +v;
    if (S.sit.intent === 'seorak' && +v < 240) S.sit.intent = 'balanced';
  },
  pick(v) {
    S.sheet = { type: 'pick', key: v };
  },
  setSit(v) {
    const [k, x] = v.split(/:(.+)/);
    S.sit[k] = x;
    S.sheet = null;
  },
  intent(v) {
    S.sit.intent = v;
    if (v === 'seorak' && S.sit.dur < 240) {
      S.sit.dur = 240;
      toast('설악산은 반나절 이상이 필요해서 반나절로 바꿨어요.');
    }
    if (v === 'dinner' && toMin(S.sit.depart) < 16 * 60) {
      S.sit.depart = '17:30';
      toast('저녁 식사에 맞춰 17:30 출발로 바꿨어요.');
    }
  },
  clearSit() {
    S.sit = DEFAULT_SIT();
    toast('기본값으로 되돌렸어요.');
  },
  build() {
    build();
    return true;
  },
  openPlace(v) {
    if (!S.course || !S.course.stops.includes(v)) return;
    S.place = v;
    S.screen = 'place';
    S.sheet = null;
  },
  edit() {
    S.edit = !S.edit;
    if (!S.edit) toast('바뀐 순서로 시간을 다시 계산했어요.');
  },
  mv(v) {
    const [i, d] = v.split(':').map(Number),
      a = S.course.stops,
      j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    signal('순서 변경');
    retitle();
  },
  rm(v) {
    const id = S.course.stops.splice(+v, 1)[0],
      p = byId(id);
    S.prefs[p.kind] = (S.prefs[p.kind] || 0) - 1;
    (S.removed = S.removed || []).push(id);
    signal(`${p.name} 제외`);
    retitle();
    if (!S.course.stops.length) S.edit = false;
  },
  visit(v) {
    const p = byId(v);
    if (!S.visited.includes(v)) S.visited.push(v);
    S.prefs[p.kind] = (S.prefs[p.kind] || 0) + 0.5;
    signal(`${p.name} 방문`);
    S.sheet = null;
    const nx = nextStop();
    if (nx) {
      const sc = schedule(S.course.stops, S.sit),
        l = sc.legs.find((x) => x.id === nx);
      toast(`방문 확인! 다음은 ${byId(nx).name}, ${MODES[S.sit.mode]}로 ${l.move}분이에요.`);
    } else toast('코스를 모두 둘러봤어요. 즐거운 여행 되세요!');
    if (S.screen === 'place') S.screen = 'course';
  },
  replan() {
    replan();
  },
  more() {
    replan(90);
  },
  replace(v) {
    S.sheet = { type: 'replace', id: v };
  },
  doReplace(v) {
    const [i, id] = v.split(':'),
      old = byId(S.course.stops[+i]),
      q = byId(id);
    S.course.stops[+i] = id;
    S.prefs[old.kind] = (S.prefs[old.kind] || 0) - 1;
    S.prefs[q.kind] = (S.prefs[q.kind] || 0) + 1;
    (S.removed = S.removed || []).push(old.id);
    signal(`${old.name} → ${q.name}`);
    retitle();
    S.sheet = null;
    S.screen = 'course';
    toast(`${old.name} 대신 ${q.name}(으)로 바꾸고 동선을 다시 계산했어요.`);
  },
  removeStop(v) {
    const i = S.course.stops.indexOf(v);
    A.rm(String(i));
    S.sheet = null;
    S.screen = 'course';
    toast(`${byId(v).name}을(를) 코스에서 뺐어요.`);
  },
  nav(v) {
    S.sheet = { type: 'nav', id: v };
  },
  navNext() {
    const nx = nextStop();
    if (nx) S.sheet = { type: 'nav', id: nx };
    else toast('모든 장소를 방문했어요.');
  },
  getCoupon(v) {
    if (!S.coupons[v]) {
      S.coupons[v] = { code: newCode(v), status: 'ready' };
      toast(`쿠폰 번호 ${S.coupons[v].code}이(가) 발급됐어요.`);
    }
    S.coupon = v;
    S.from = S.screen;
    S.screen = 'coupon';
  },
  addStop(v) {
    if (!S.course) setCourse([], false);
    const a = S.course.stops;
    let best = null;
    for (let i = 0; i <= a.length; i++) {
      if (i < a.length && S.visited.includes(a[i])) continue;
      const t = [...a.slice(0, i), v, ...a.slice(i)],
        tot = schedule(t, S.sit).total;
      if (!best || tot < best.tot) best = { t, tot };
    }
    S.course.stops = best.t;
    S.prefs[byId(v).kind] = (S.prefs[byId(v).kind] || 0) + 0.5;
    signal(`${byId(v).name} 추가`);
    retitle();
    toast(`${byId(v).name}을(를) 동선이 가장 짧은 자리에 넣었어요.`);
  },
  stab(v) {
    S.stab = v;
    S.sheet = null;
  },
  approve() {
    const f = S.form,
      b = storeBenefit(),
      now = new Date();
    const { pay } = approveCoupon(S, {
      store: S.store,
      benefit: b,
      code: f.code,
      amount: parseAmount(f.amt),
      at: fmt(now.getHours() * 60 + now.getMinutes()),
    });
    S.sheet = { type: 'approved', pay, off: b.off, code: f.code };
    S.form = { code: '', amt: '', cond: false };
  },
  cancel(v) {
    S.sheet = { type: 'cancel', i: +v };
  },
  doCancel(v) {
    const [i, why] = v.split(/:(.+)/);
    cancelApproval(S, { store: S.store, index: +i, reason: why });
    S.sheet = null;
    toast('승인을 취소했어요. 수수료도 함께 취소됐어요.');
  },
};
/** 앱 화면의 클릭·입력·키보드 이벤트를 한 번만 연결한다(이벤트 위임). */
export function bindAppEvents() {
  app.addEventListener('click', (e) => {
    if (e.target.closest('a[href]')) {
      setTimeout(() => {
        S.sheet = null;
        render();
      }, 50);
      return;
    }
    const el = e.target.closest('[data-a]');
    if (!el || !app.contains(el) || el.disabled) return;
    const fn = A[el.dataset.a];
    if (!fn) return;
    if (fn(el.dataset.v, el) !== true) render();
  });
  app.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'fcode') {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
      S.form.code = e.target.value;
    } else if (id === 'famt') {
      const n = e.target.value.replace(/\D/g, '');
      S.form.amt = n ? Number(n).toLocaleString('ko-KR') : '';
      e.target.value = S.form.amt;
    } else if (id === 'fcond') S.form.cond = e.target.checked;
    else return;
    updateForm();
  });
  app.addEventListener('change', (e) => {
    if (e.target.dataset.c === 'store') {
      S.store = e.target.value;
      S.form = { code: '', amt: '', cond: false };
      render();
    }
    if (e.target.id === 'fcond') {
      S.form.cond = e.target.checked;
      updateForm();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && S.sheet) {
      S.sheet = null;
      render();
    }
  });
}
