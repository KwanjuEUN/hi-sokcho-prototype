/**
 * 시연 패널: 역할·날씨 전환, 화면 바로 가기, 고객 테스트 시나리오.
 */
import CR from './photo-credits.json';
import { byId } from '../engine/course.js';
import { setCourse } from './actions.js';
import { nextStop } from './components.js';
import { invalidate, render, toast } from './render.js';
import { CURATED, DEFAULT_SIT, resetState, S } from './state.js';

const panel = document.getElementById('panel'),
  fab = document.getElementById('fab'),
  scrim = document.getElementById('scrim');
export const JUMPS = [
  ['qr', 'QR 진입'],
  ['home', '메인'],
  ['situation', '상황 선택'],
  ['course', '코스 추천'],
  ['place', '장소 상세'],
  ['coupon', '혜택 쿠폰'],
  ['approve', '쿠폰 승인'],
  ['hist', '승인 내역'],
];
export const TESTS = [
  [
    'kids',
    '아이 동반 가족',
    '메인 → 상황 선택 → 코스 추천 · 설치 없이 시작하는 방식, 지도와 목록 중 무엇을 먼저 보는지',
  ],
  ['couple', '20대 커플', '코스 추천 → 장소 상세 → 혜택 쿠폰 · 책방·바다 동선, 할인 문구 가독성, 추천 이유 신뢰'],
  ['owner', '펜션 사장님', '메인 · 숙소 안내 탭 · 반복 안내가 줄어드는지'],
  ['store', '제휴 후보 상점', '쿠폰 승인 → 승인 내역 · 할인 전/후 금액 구분, 5% 수수료 이해'],
];
export function renderPanel() {
  panel.querySelectorAll('[data-p=role]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === S.role));
  panel.querySelectorAll('[data-p=wx]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === S.weather));
}
export const ensureCourse = () => {
  if (!S.course || !S.course.stops.length) {
    const c = CURATED[0];
    setCourse(c.stops.slice(), true, c.title);
  }
};
export const PA = {
  role(v) {
    S.role = v;
    S.sheet = null;
  },
  wx(v) {
    if (S.weather === v) return;
    S.weather = v;
    if (S.course && S.course.stops.length) S.wxChanged = true;
    toast(v === 'rain' ? '비가 오기 시작했어요. 코스 화면에서 다시 짤 수 있어요.' : '날이 갰어요.');
  },
  jump(v) {
    S.sheet = null;
    if (v === 'approve' || v === 'hist') {
      S.role = 'store';
      S.stab = v;
      return;
    }
    S.role = 'traveler';
    if (v === 'course') ensureCourse();
    if (v === 'place') {
      ensureCourse();
      S.place = nextStop() || S.course.stops[0];
    }
    if (v === 'coupon') {
      ensureCourse();
      if (!S.coupons.b1) S.coupons.b1 = { code: '4821', status: 'ready' };
      S.coupon = 'b1';
      S.from = 'course';
    }
    if (['home', 'course', 'benefits', 'stay'].includes(v)) S.tab = v;
    S.screen = v;
  },
  test(v) {
    S.sheet = null;
    S.role = 'traveler';
    if (v === 'kids') {
      S.sit = { ...DEFAULT_SIT(), comp: 'kids' };
      S.screen = 'qr';
    }
    if (v === 'couple') {
      S.sit = DEFAULT_SIT();
      const c = CURATED[0];
      setCourse(c.stops.slice(), true, c.title);
      S.screen = 'course';
      S.tab = 'course';
    }
    if (v === 'owner') {
      S.screen = 'stay';
      S.tab = 'stay';
    }
    if (v === 'store') {
      S.role = 'store';
      S.stab = 'approve';
    }
  },
  reset() {
    resetState();
    invalidate();
  },
};
/** 시연 패널의 버튼을 그리고 이벤트를 연결한다. */
export function initPanel() {
  document.getElementById('roleSeg').innerHTML = [
    ['traveler', '여행자'],
    ['store', '제휴 상점'],
  ]
    .map(([k, l]) => `<button data-p="role" data-v="${k}">${l}</button>`)
    .join('');
  document.getElementById('wxSeg').innerHTML = [
    ['sunny', '맑음'],
    ['rain', '비'],
  ]
    .map(([k, l]) => `<button data-p="wx" data-v="${k}">${l}</button>`)
    .join('');
  document.getElementById('jump').innerHTML = JUMPS.map(
    ([k, l]) => `<button data-p="jump" data-v="${k}">${l}</button>`,
  ).join('');
  document.getElementById('credits').innerHTML = Object.entries(CR)
    .map(
      ([id, c]) =>
        `<li><b>${byId(id) ? byId(id).name : '첫 화면·숙소 안내'}</b> — ${[...new Set(c.map((x) => (x[2] ? `<a href="${x[2]}" target="_blank" rel="noopener">${x[0]}</a> (${x[1]})` : `${x[0]} (${x[1]})`)))].join(', ')}</li>`,
    )
    .join('');
  document.getElementById('tests').innerHTML = TESTS.map(
    ([k, t, d]) => `<button data-p="test" data-v="${k}"><b>${t}</b><span>${d}</span></button>`,
  ).join('');
  panel.addEventListener('click', (e) => {
    const el = e.target.closest('[data-p]');
    if (!el) return;
    PA[el.dataset.p](el.dataset.v);
    render();
    if (window.matchMedia('(max-width:760px)').matches) {
      panel.classList.remove('open');
      scrim.classList.remove('open');
    }
  });
  fab.addEventListener('click', () => {
    panel.classList.add('open');
    scrim.classList.add('open');
  });
  scrim.addEventListener('click', () => {
    panel.classList.remove('open');
    scrim.classList.remove('open');
  });
}
