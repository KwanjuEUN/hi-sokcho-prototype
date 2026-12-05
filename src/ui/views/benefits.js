/**
 * 화면: 혜택 목록과 쿠폰(S-04).
 */
import { byId, travel } from '../../engine/course.js';
import { BENEFITS, MODES, STARTS } from '../../engine/places.js';
import { sb, tabs } from '../components.js';
import { won } from '../format.js';
import { I } from '../icons.js';
import { pic } from '../photos.js';
import { S } from '../state.js';

export function bCard(b, onRoute) {
  const p = byId(b.place),
    cp = S.coupons[b.id];
  const mv = travel(STARTS[S.sit.start], p, S.sit.mode);
  const st = cp ? (cp.status === 'used' ? '사용 완료' : `쿠폰 보기 · ${cp.code}`) : '쿠폰 받기';
  return `<div class="bcard"><div class="top2"><span class="thumb">${pic(p.id)}</span><div class="grow"><b>${p.name}</b><div class="t">${b.title}</div><small>${b.cond} · 출발지에서 ${MODES[S.sit.mode]} ${mv}분</small></div></div>
    <div class="foot">${onRoute ? `<button data-a="openPlace" data-v="${p.id}">코스에서 보기</button>` : `<button data-a="addStop" data-v="${p.id}">코스에 넣기</button>`}<button data-a="getCoupon" data-v="${b.id}">${st}</button></div></div>`;
}
export function vBenefits() {
  const route = S.course ? S.course.stops : [];
  const on = Object.values(BENEFITS).filter((b) => route.includes(b.place)),
    off = Object.values(BENEFITS).filter((b) => !route.includes(b.place));
  return `<div class="scr">${sb()}<div class="top"><span style="width:44px"></span><h3>혜택</h3><span style="width:44px"></span></div><div class="body">
    <p class="muted pad" style="font-size:13px;margin:0 0 4px">할인은 상점이 부담하고, 결제 후 매장이 승인해야 사용돼요. 광고비 대신 승인된 구매에만 수수료를 받아요.</p>
    <div class="sec"><h5>내 코스 위 혜택</h5></div>
    ${on.length ? on.map((b) => bCard(b, true)).join('') : `<p class="muted pad" style="font-size:14px;margin:0 0 8px">지금 코스에는 제휴 상점이 없어요. 아래에서 코스에 넣을 수 있어요.</p>`}
    <div class="sec"><h5>근처 제휴 상점</h5></div>${off.map((b) => bCard(b, false)).join('')}
    </div>${tabs('benefits')}</div>`;
}
export function vCoupon() {
  const b = BENEFITS[S.coupon],
    p = byId(b.place),
    cp = S.coupons[b.id],
    used = cp.status === 'used';
  return `<div class="scr">${sb()}<div class="top"><button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button><h3>혜택 쿠폰</h3><span style="width:44px"></span></div><div class="body">
    <div class="cpn ${used ? 'used' : ''}"><div class="ph">${pic(p.id)}</div><div class="in">${used ? '<span class="stamp">사용 완료</span>' : ''}
      <h2>${p.name}</h2><div class="muted" style="font-size:14px">${b.title}</div>
      <div class="code" aria-label="쿠폰 번호 ${cp.code}">${cp.code
        .split('')
        .map((d) => `<span>${d}</span>`)
        .join('')}</div>
      <div class="muted" style="font-size:13px">${used ? `${cp.usedAt} 승인 · ${won(cp.pay)} 결제에 사용됐어요` : '오늘 23:59까지 · 1회 사용'}</div></div></div>
    <ol class="how"><li>결제 전에 계산대에서 쿠폰 번호 4자리를 보여 주세요</li><li>매장이 번호와 조건(${b.cond})을 확인해요</li><li>할인된 금액으로 결제하면 매장이 승인해요</li></ol>
    <p class="policy">할인은 매장이 부담하고, HI 속초는 승인된 결제에 대해서만 할인 후 결제액의 5%를 수수료로 받아요. 같은 혜택은 이번 여행 동안 같은 번호로 다시 보여 드려요.</p>
    ${used ? '' : `<p class="policy" style="color:#1f55d6">시연 팁: 시연 패널에서 ‘제휴 상점’으로 바꿔 이 번호를 승인해 보세요.</p>`}
    </div><div class="actbar"><button class="btn sec" data-a="tab" data-v="course">내 코스 보기</button><button class="btn pri grow" data-a="nav" data-v="${p.id}">${I('nav', 's')} ${p.name} 길안내</button></div></div>`;
}
