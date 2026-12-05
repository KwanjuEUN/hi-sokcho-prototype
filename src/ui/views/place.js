/**
 * 화면: 장소 상세(S-03).
 */
import { byId, fmt, schedule } from '../../engine/course.js';
import { BENEFITS, KIND_LABEL } from '../../engine/places.js';
import { nextStop, openShort } from '../components.js';
import { placeReasons } from '../copy.js';
import { I } from '../icons.js';
import { pic } from '../photos.js';
import { S } from '../state.js';

export function vPlace() {
  const p = byId(S.place),
    stops = S.course.stops,
    idx = stops.indexOf(p.id);
  const sc = schedule(stops, S.sit),
    leg = sc.legs[idx];
  const b = p.partner && BENEFITS[p.partner],
    cp = b && S.coupons[b.id];
  const done = S.visited.includes(p.id),
    isNext = nextStop() === p.id;
  return `<div class="scr"><div class="body">
    <div class="gal"><div class="rail" id="rail" data-id="${p.id}"><div>${pic(p.id, 0)}</div><div>${pic(p.id, 1)}</div></div>
      <span class="cnt" id="cnt">1/2</span>
      <div class="floattop"><button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button></div></div>
    <div class="pinfo">
      <div class="tags"><span class="tag">${idx + 1}번째 장소</span><span class="tag">${KIND_LABEL[p.kind]}</span>${p.indoor ? '<span class="tag">실내</span>' : ''}${done ? '<span class="tag real">방문 완료</span>' : ''}</div>
      <h2>${p.name}</h2><div class="area">강원 속초시 ${p.area}</div>
      <div class="facts"><div><small>도착 예정</small><b>${fmt(leg.arrive)}</b></div><div><small>머무는 시간</small><b>${p.stay}분</b></div><div><small>영업시간</small><b>${openShort(p)}</b></div></div>
      <b>이곳을 고른 이유</b>
      <ul class="reasons">${placeReasons(p, leg, idx, stops)
        .map((r) => `<li>${I('check', 's')}<span>${r}</span></li>`)
        .join('')}</ul>
      ${b ? `<button class="dealcard" data-a="getCoupon" data-v="${b.id}">${I('ticket')}<span class="grow"><b>${b.title}</b><small>${cp ? (cp.status === 'used' ? '사용 완료된 쿠폰' : `쿠폰 번호 ${cp.code} · 오늘 23:59까지`) : '쿠폰을 받아 계산대에서 보여 주세요'}</small></span>${I('chev', 's')}</button>` : ''}
      ${isNext ? `<button class="btn line visit" data-a="visit" data-v="${p.id}">${I('flag', 's')} 여기 도착했어요</button>` : ''}
      <p class="src">영업시간 확인일 2026.12.01 · 시연 데이터 · 실제 서비스는 운영자 확인 정보와 사진 출처를 함께 표시해요.</p>
    </div></div>
    <div class="actbar"><button class="btn sec" data-a="replace" data-v="${p.id}">${I('swap', 's')} 다른 곳으로</button><button class="btn pri grow" data-a="nav" data-v="${p.id}">${I('nav', 's')} 여기로 길안내</button></div></div>`;
}
