/**
 * 화면: 제휴 상점 쿠폰 승인(S-05)과 승인 내역(S-06).
 */
import { byId } from '../../engine/course.js';
import { BENEFITS } from '../../engine/places.js';
import { entryFee, parseAmount, quote, summarize, verifyCode } from '../../coupon/settlement.js';
import { sb } from '../components.js';
import { won } from '../format.js';
import { I } from '../icons.js';
import { pic } from '../photos.js';
import { S, today } from '../state.js';

export const storeBenefit = () => Object.values(BENEFITS).find((b) => b.place === S.store);
export function vStore() {
  const p = byId(S.store),
    b = storeBenefit(),
    f = S.form;
  const head = `${sb()}<div class="shead"><span class="thumb">${pic(p.id)}</span><div class="grow"><small>제휴 상점 · 인증됨(시연)</small><b>${p.name}</b></div>
    <select data-c="store" aria-label="상점 선택">${Object.values(BENEFITS)
      .map((x) => `<option value="${x.place}" ${x.place === S.store ? 'selected' : ''}>${byId(x.place).name}</option>`)
      .join('')}</select></div>
    <div class="stabs"><button data-a="stab" data-v="approve" aria-pressed="${S.stab === 'approve'}">쿠폰 승인</button><button data-a="stab" data-v="hist" aria-pressed="${S.stab === 'hist'}">승인 내역</button></div>`;
  if (S.stab === 'approve') {
    return `<div class="scr">${head}<div class="body">
      <h3 class="fh">손님의 쿠폰을 확인해 주세요</h3><p>쿠폰 번호와 할인 전 금액을 넣으면 결제 금액을 바로 계산해요.</p>
      <div class="fld"><label for="fcode">쿠폰 번호</label><div class="ln"><input id="fcode" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4자리" value="${f.code}"><span class="ok" id="fcok"></span></div></div>
      <div class="vmsg" id="vmsg"></div>
      <div class="fld"><label for="famt">할인 전 금액</label><div class="ln"><input id="famt" inputmode="numeric" autocomplete="off" placeholder="0" value="${f.amt}"><span>원</span></div></div>
      <label class="cond"><input type="checkbox" id="fcond" ${f.cond ? 'checked' : ''}><span>${b.cond} 확인했어요</span></label>
      <div class="calc" id="calc"></div>
      <p class="muted" style="margin:0 20px 16px;font-size:12px">혜택: ${b.title}${S.store === 'mulgyeol' ? ' · 예시 번호 4821' : ' · 여행자 화면에서 받은 번호를 넣어 보세요'}</p>
      </div><div class="actbar"><button class="btn pri" id="approve" data-a="approve" disabled>승인하기</button></div></div>`;
  }
  const h = S.hist[S.store] || [],
    tot = summarize(h);
  const d = `${today.getMonth() + 1}월 ${today.getDate()}일 ${'일월화수목금토'[today.getDay()]}요일`;
  return `<div class="scr">${head}<div class="body">
    <div class="tot"><small>${d} · 할인 후 결제 합계 (취소 제외)</small><div class="amt">${tot.sales.toLocaleString('ko-KR')}<span>원</span></div>
      <div class="r"><span>HI 속초 수수료 (5%)</span><b>${won(tot.fee)}</b></div><div class="r" style="border:0;margin-top:2px;padding-top:2px"><span>승인 ${tot.approved}건 · 취소 ${tot.cancelled}건</span><span></span></div></div>
    ${
      h.length
        ? `<ul class="hist">${h.map((e, i) => `<li class="${e.cx ? 'cx' : ''}"><span class="ico">${I('receipt', 's')}</span><div class="grow"><b>${won(e.amt)}</b><small>${e.t} · 쿠폰 ${e.code} · 수수료 ${won(entryFee(e))}${e.cx ? ` · 취소: ${e.why}` : ''}</small></div>${e.cx ? '<span class="tag">취소됨</span>' : `<button class="cxb" data-a="cancel" data-v="${i}">승인 취소</button>`}</li>`).join('')}</ul>`
        : `<div class="empty" style="padding:40px 28px"><b>아직 승인 내역이 없어요</b>여행자가 받은 쿠폰을 승인하면 여기에 쌓여요.</div>`
    }
    <div class="settle">매주 월요일, 승인·취소 내역을 대조해 할인 후 결제액의 5%를 정산해요. 마감 이후 취소는 다음 정산에서 빼 드려요.</div>
    </div><div class="actbar"><button class="btn pri" data-a="stab" data-v="approve">새 쿠폰 승인</button></div></div>`;
}
export function updateForm() {
  const f = S.form,
    b = storeBenefit(),
    vm = document.getElementById('vmsg'),
    ok = document.getElementById('fcok'),
    calc = document.getElementById('calc'),
    btn = document.getElementById('approve');
  if (!vm) return;
  let valid = false,
    msg = '',
    cls = '';
  if (f.code.length === 4) {
    const r = verifyCode(S, f.code, b);
    if (r.ok) {
      msg = `확인됐어요 · ${b.title}`;
      cls = 'good';
      valid = true;
    } else if (r.reason === 'unknown') {
      msg = '확인되지 않는 번호예요. 번호를 다시 확인해 주세요.';
      cls = 'bad';
    } else if (r.reason === 'used') {
      msg = '이미 사용된 쿠폰이에요.';
      cls = 'bad';
    } else {
      msg = `다른 매장(${byId(BENEFITS[r.benefitId].place).name}) 쿠폰이에요.`;
      cls = 'bad';
    }
  }
  vm.className = 'vmsg ' + cls;
  vm.textContent = msg;
  ok.innerHTML = valid ? I('check') : '';
  const amt = parseAmount(f.amt),
    { minOk, pay, fee } = quote(amt, b);
  calc.innerHTML = `<h6>결제 미리보기</h6>
    <div class="r"><span>할인 전 금액</span><b>${won(amt)}</b></div>
    <div class="r"><span>쿠폰 할인</span><b style="color:#1f55d6">−${won(amt ? b.off : 0)}</b></div>
    <div class="r big"><span>손님 결제 금액</span><b>${won(amt ? pay : 0)}</b></div>
    <div class="r fee"><span>HI 속초 수수료 5% (할인 후 결제액 기준)</span><b>${won(amt ? fee : 0)}</b></div>
    ${amt && !minOk ? `<div class="vmsg bad" style="margin:8px 0 0">${won(b.min)} 이상 결제부터 쓸 수 있는 혜택이에요.</div>` : ''}`;
  btn.disabled = !(valid && amt > 0 && minOk && f.cond);
  btn.textContent = amt && valid ? `${won(pay)} 결제 승인` : '승인하기';
}
