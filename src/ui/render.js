/**
 * 화면 그리기와 토스트.
 */
import { renderPanel } from './panel.js';
import { resetSceneIds } from './scenes.js';
import { app, S } from './state.js';
import { vBenefits, vCoupon } from './views/benefits.js';
import { vCourse } from './views/course.js';
import { vHome } from './views/home.js';
import { vLoading } from './views/loading.js';
import { vPlace } from './views/place.js';
import { vQR } from './views/qr.js';
import { vSheet } from './views/sheet.js';
import { vSituation } from './views/situation.js';
import { vStay } from './views/stay.js';
import { updateForm, vStore } from './views/store.js';

export const VIEWS = {
  qr: vQR,
  home: vHome,
  situation: vSituation,
  loading: vLoading,
  course: vCourse,
  place: vPlace,
  benefits: vBenefits,
  coupon: vCoupon,
  stay: vStay,
};
let lastKey = '';
/** 다음 render 에서 스크롤 위치를 유지하지 않도록 한다. */
export function invalidate() {
  lastKey = '';
}
export function render() {
  resetSceneIds();
  const key = S.role === 'store' ? 'store-' + S.stab : S.screen;
  const keep = key === lastKey ? [...app.querySelectorAll('.body')].map((b) => b.scrollTop) : null;
  app.innerHTML =
    (S.role === 'store' ? vStore() : VIEWS[S.screen]()) +
    vSheet() +
    (S.toast ? `<div class="toast" role="status">${S.toast}</div>` : '');
  if (keep)
    app.querySelectorAll('.body').forEach((b, i) => {
      if (keep[i]) b.scrollTop = keep[i];
    });
  lastKey = key;
  const rail = document.getElementById('rail');
  if (rail)
    rail.addEventListener('scroll', () => {
      const i = Math.round(rail.scrollLeft / rail.clientWidth);
      document.getElementById('cnt').textContent = i + 1 + '/2';
    });
  if (S.role === 'store' && S.stab === 'approve') updateForm();
  renderPanel();
}
let toastT;
export function toast(t) {
  S.toast = t;
  clearTimeout(toastT);
  toastT = setTimeout(() => {
    S.toast = null;
    const el = app.querySelector('.toast');
    if (el) el.remove();
  }, 2600);
}
