/**
 * 앱 상태(S)와 초깃값, 큐레이션 코스·카테고리 등 화면 상수.
 */
import { issueCode } from '../coupon/settlement.js';

export const today = new Date();
export const DEMO_CODES_TAKEN = new Set(['3307', '5190', '2264', '7718']);
export const seedHistory = () => ({
  mulgyeol: [
    { t: '13:05', amt: 8500, code: '2264', cx: false },
    { t: '12:20', amt: 9000, code: '7718', cx: true, why: '손님 요청으로 주문 취소' },
    { t: '11:40', amt: 15000, code: '5190', cx: false },
    { t: '10:12', amt: 11000, code: '3307', cx: false },
  ],
  sora: [],
  gaetbae: [],
  pado: [],
});
export const fresh = () => ({
  role: 'traveler',
  screen: 'qr',
  tab: 'home',
  weather: 'sunny',
  loc: null,
  cat: 'all',
  sit: { dur: 120, comp: 'couple', mode: 'car', start: 'pension', depart: '11:00', intent: 'balanced' },
  course: null,
  edit: false,
  visited: [],
  prefs: {},
  signals: [],
  place: null,
  coupon: null,
  coupons: {},
  store: 'mulgyeol',
  stab: 'approve',
  form: { code: '', amt: '', cond: false },
  hist: seedHistory(),
  sheet: null,
  toast: null,
  from: null,
});
export let S = fresh();
/** 시연 패널의 "처음부터 다시": 상태를 초깃값으로 되돌린다. */
export function resetState() {
  S = fresh();
}
export const app = document.getElementById('app');
export const WX = { sunny: { label: '맑음', t: '4°C', icon: 'sun' }, rain: { label: '비', t: '6°C', icon: 'rain' } };
export const DEFAULT_SIT = () => ({
  dur: 120,
  comp: 'couple',
  mode: 'car',
  start: 'pension',
  depart: '11:00',
  intent: 'balanced',
});

/* 큐레이션 코스(메인 카드) */
export const CURATED = [
  {
    id: 'c1',
    cat: 'sea',
    title: '책과 커피, 그리고 바다',
    stops: ['dongah', 'mulgyeol', 'yeonggeum'],
    photo: 'yeonggeum',
    sub: '햇살 좋은 날, 속초 한 바퀴',
  },
  {
    id: 'c2',
    cat: 'indoor',
    title: '비 와도 좋은 실내 코스',
    stops: ['museum', 'dongah', 'market'],
    photo: 'dongah',
    sub: '우산 없이 다니기 좋은 곳',
  },
  {
    id: 'c3',
    cat: 'market',
    title: '시장 한 바퀴와 갯배',
    stops: ['market', 'abai', 'gaetbae'],
    photo: 'market',
    sub: '먹거리 따라 걷는 오후',
  },
  {
    id: 'c4',
    cat: 'cafe',
    title: '호수 카페와 바다 디저트',
    stops: ['chilseong', 'expo', 'pado'],
    photo: 'expo',
    sub: '천천히 쉬어 가는 코스',
  },
  {
    id: 'c5',
    cat: 'seorak',
    title: '설악 반나절',
    stops: ['cable', 'chilseong', 'market'],
    photo: 'cable',
    sub: '케이블카로 권금성까지',
    dur: 240,
  },
];
export const CATS = [
  ['all', '전체', 'spark'],
  ['indoor', '실내', 'indoor'],
  ['sea', '바다', 'wave'],
  ['market', '시장', 'basket'],
  ['cafe', '카페', 'cup'],
  ['seorak', '설악', 'mount'],
];

/** 혜택 쿠폰 번호 발급. 시연 승인 내역과 이미 발급한 번호는 피한다. */
export const newCode = (bid) =>
  issueCode(bid, new Set([...DEMO_CODES_TAKEN, ...Object.values(S.coupons).map((c) => c.code)]));
