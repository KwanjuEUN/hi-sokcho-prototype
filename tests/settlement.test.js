import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BENEFITS } from '../src/engine/places.js';
import {
  approve,
  cancel,
  DEMO_CODE,
  entryFee,
  FEE_RATE,
  feeFor,
  issueCode,
  parseAmount,
  quote,
  summarize,
  verifyCode,
} from '../src/coupon/settlement.js';

const sora = BENEFITS.b2; // 2,000원 할인, 2만 원 이상
const cafe = BENEFITS.b1; // 1,000원 할인, 최소 금액 없음
const emptyLedger = () => ({ coupons: {}, hist: { mulgyeol: [], sora: [] } });

describe('결제 금액과 수수료', () => {
  it('수수료는 할인 후 결제액의 5%다', () => {
    assert.equal(FEE_RATE, 0.05);
    const q = quote(28000, sora);
    assert.deepEqual(q, { amount: 28000, off: 2000, pay: 26000, fee: 1300, minOk: true });
  });

  it('수수료는 원 단위로 반올림한다', () => {
    assert.equal(feeFor(8500), 425);
    assert.equal(feeFor(8510), 426);
  });

  it('최소 결제 금액 미만이면 쓸 수 없다', () => {
    assert.equal(quote(19999, sora).minOk, false);
    assert.equal(quote(20000, sora).minOk, true);
  });

  it('할인보다 적은 금액이어도 결제액이 음수가 되지 않는다', () => {
    assert.equal(quote(500, cafe).pay, 0);
    assert.equal(quote(500, cafe).fee, 0);
  });

  it('입력 금액의 쉼표·단위를 무시한다', () => {
    assert.equal(parseAmount('28,000원'), 28000);
    assert.equal(parseAmount(''), 0);
  });
});

describe('쿠폰 번호 발급', () => {
  it('4자리이고, 이미 쓰인 번호와 시연 번호를 피한다', () => {
    const seq = [0.1, 0.1, 0.5];
    const random = () => seq.shift();
    const taken = new Set(['1900']);
    assert.equal(issueCode('b2', taken, random), '5500');
  });

  it('시연용 혜택은 안내 화면과 같은 고정 번호를 쓴다', () => {
    assert.equal(issueCode(DEMO_CODE.benefitId), DEMO_CODE.code);
  });

  it('여러 번 발급해도 형식이 같다', () => {
    for (let i = 0; i < 200; i++) assert.match(issueCode('b3'), /^[1-9]\d{3}$/);
  });
});

describe('쿠폰 확인', () => {
  it('없는 번호, 다른 매장 번호를 구분한다', () => {
    const ledger = emptyLedger();
    ledger.coupons.b2 = { code: '5500', status: 'ready' };
    assert.deepEqual(verifyCode(ledger, '9999', sora), { ok: false, reason: 'unknown' });
    assert.deepEqual(verifyCode(ledger, '5500', cafe), { ok: false, reason: 'other-store', benefitId: 'b2' });
    assert.deepEqual(verifyCode(ledger, '5500', sora), { ok: true });
  });

  it('시연 번호는 발급 전에도 해당 매장에서 확인된다', () => {
    assert.deepEqual(verifyCode(emptyLedger(), DEMO_CODE.code, cafe), { ok: true });
  });
});

describe('승인과 취소', () => {
  it('승인하면 내역에 기록되고 쿠폰이 사용 완료가 되어 다시 쓸 수 없다', () => {
    const ledger = emptyLedger();
    ledger.coupons.b2 = { code: '5500', status: 'ready' };
    const q = approve(ledger, { store: 'sora', benefit: sora, code: '5500', amount: 28000, at: '12:30' });
    assert.equal(q.pay, 26000);
    assert.deepEqual(ledger.hist.sora[0], { t: '12:30', amt: 26000, code: '5500', cx: false });
    assert.equal(ledger.coupons.b2.status, 'used');
    assert.deepEqual(verifyCode(ledger, '5500', sora), { ok: false, reason: 'used' });
  });

  it('승인을 취소하면 그 결제의 수수료가 0원이 되고 쿠폰을 다시 쓸 수 있다', () => {
    const ledger = emptyLedger();
    ledger.coupons.b2 = { code: '5500', status: 'ready' };
    approve(ledger, { store: 'sora', benefit: sora, code: '5500', amount: 28000, at: '12:30' });
    const entry = cancel(ledger, { store: 'sora', index: 0, reason: '금액을 잘못 입력함' });
    assert.equal(entry.cx, true);
    assert.equal(entryFee(entry), 0);
    assert.equal(ledger.coupons.b2.status, 'ready');
    assert.deepEqual(verifyCode(ledger, '5500', sora), { ok: true });
  });

  it('승인 내역 합계와 수수료는 취소 건을 빼고 계산한다', () => {
    const entries = [
      { t: '13:05', amt: 8500, code: '2264', cx: false },
      { t: '12:20', amt: 9000, code: '7718', cx: true },
      { t: '11:40', amt: 15000, code: '5190', cx: false },
      { t: '10:12', amt: 11000, code: '3307', cx: false },
    ];
    assert.deepEqual(summarize(entries), { approved: 3, cancelled: 1, sales: 34500, fee: 425 + 750 + 550 });
    assert.deepEqual(summarize([]), { approved: 0, cancelled: 0, sales: 0, fee: 0 });
  });
});
