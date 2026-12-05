/**
 * 쿠폰 발급·확인·승인·취소와 수수료 정산.
 *
 * 성과 기반 수수료 모델의 규칙을 한곳에 모은 모듈이다.
 *  - 할인은 상점이 부담하고, HI 속초는 승인된 결제에 대해서만 할인 후 결제액의 5%를 받는다.
 *  - 쿠폰은 ready → used 로만 바뀌고, 승인을 취소하면 다시 ready 가 되며 그 결제의 수수료는 0원이 된다.
 *  - 같은 쿠폰 번호는 한 번만 승인할 수 있다.
 *
 * 화면과 저장소에 의존하지 않으며, 원장(ledger)은 {coupons, hist} 형태의 평범한 객체다.
 *   coupons: { [benefitId]: { code, status: 'ready' | 'used', usedAt?, pay? } }
 *   hist:    { [storeId]: [{ t, amt, code, cx, why? }] }   // amt 는 할인 후 결제액, 최신 순
 */

export const FEE_RATE = 0.05;

/** 시연용 예시 쿠폰 번호(물결카페). 발급 전에도 상점 화면에서 확인할 수 있다. */
export const DEMO_CODE = { benefitId: 'b1', code: '4821' };

/** 할인 후 결제액에 대한 수수료(원 단위 반올림). */
export const feeFor = (pay) => Math.round(pay * FEE_RATE);

/** "12,000원" 처럼 입력된 금액을 정수로 바꾼다. 숫자가 없으면 0. */
export const parseAmount = (value) => parseInt(String(value).replace(/\D/g, ''), 10) || 0;

/** 할인 전 금액과 혜택으로 결제 금액·수수료·최소 금액 충족 여부를 계산한다. */
export function quote(amount, benefit) {
  const pay = Math.max(0, amount - benefit.off);
  return { amount, off: benefit.off, pay, fee: feeFor(pay), minOk: amount >= benefit.min };
}

/** 4자리 쿠폰 번호를 새로 만든다. taken 에 있는 번호와 시연 번호는 피한다. */
export function issueCode(benefitId, taken = new Set(), random = Math.random) {
  if (benefitId === DEMO_CODE.benefitId) return DEMO_CODE.code;
  let code;
  do {
    code = String(1000 + Math.floor(random() * 9000));
  } while (taken.has(code) || code === DEMO_CODE.code);
  return code;
}

/** 원장에서 쿠폰 번호를 찾는다. 발급된 쿠폰, 시연 번호, 승인 내역 순으로 본다. */
export function findCode(ledger, code) {
  for (const [benefitId, coupon] of Object.entries(ledger.coupons))
    if (coupon.code === code) return { benefitId, coupon };
  if (code === DEMO_CODE.code)
    return { benefitId: DEMO_CODE.benefitId, coupon: { code, status: 'ready', unissued: true } };
  for (const entries of Object.values(ledger.hist)) {
    const used = entries.find((e) => e.code === code && !e.cx);
    if (used) return { used };
  }
  return null;
}

/**
 * 상점에서 입력한 쿠폰 번호를 확인한다.
 * @returns {{ok: true} | {ok: false, reason: 'unknown' | 'used' | 'other-store', benefitId?: string}}
 */
export function verifyCode(ledger, code, benefit) {
  const found = findCode(ledger, code);
  if (!found) return { ok: false, reason: 'unknown' };
  if (found.used || found.coupon.status === 'used') return { ok: false, reason: 'used' };
  if (found.benefitId !== benefit.id) return { ok: false, reason: 'other-store', benefitId: found.benefitId };
  return { ok: true };
}

/** 결제를 승인한다. 승인 내역 맨 앞에 기록하고 여행자 쿠폰을 '사용 완료'로 바꾼다. */
export function approve(ledger, { store, benefit, code, amount, at }) {
  const q = quote(amount, benefit);
  (ledger.hist[store] ||= []).unshift({ t: at, amt: q.pay, code, cx: false });
  ledger.coupons[benefit.id] = {
    ...(ledger.coupons[benefit.id] || { code }),
    code,
    status: 'used',
    usedAt: at,
    pay: q.pay,
  };
  return q;
}

/** 승인을 취소한다. 그 결제의 수수료는 0원이 되고 쿠폰은 다시 쓸 수 있게 된다. */
export function cancel(ledger, { store, index, reason }) {
  const entry = ledger.hist[store][index];
  entry.cx = true;
  entry.why = reason;
  const coupon = Object.values(ledger.coupons).find((c) => c.code === entry.code);
  if (coupon) coupon.status = 'ready';
  return entry;
}

/** 한 상점의 승인 내역 합계(취소 제외)와 수수료. */
export function summarize(entries = []) {
  const approved = entries.filter((e) => !e.cx);
  return {
    approved: approved.length,
    cancelled: entries.length - approved.length,
    sales: approved.reduce((sum, e) => sum + e.amt, 0),
    fee: approved.reduce((sum, e) => sum + feeFor(e.amt), 0),
  };
}

/** 결제 한 건의 수수료. 취소된 결제는 0원. */
export const entryFee = (entry) => (entry.cx ? 0 : feeFor(entry.amt));
