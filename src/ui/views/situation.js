/**
 * 화면: 상황 선택(S-01).
 */
import { COMPS, MODES, STARTS } from '../../engine/places.js';
import { modeIcon, sb } from '../components.js';
import { I } from '../icons.js';
import { S, WX } from '../state.js';

export function vSituation() {
  const s = S.sit;
  const durs = [
    [120, '2시간', '가볍게 2~3곳', 'clock'],
    [240, '반나절', '4시간 · 4~5곳', 'route'],
    [480, '하루', '8시간 · 여유롭게', 'sun'],
  ];
  const rows = [
    ['comp', '누구와 함께 가나요?', COMPS[s.comp], 'users'],
    ['mode', '어떻게 이동하나요?', MODES[s.mode], modeIcon()],
    ['start', '어디서 출발하나요?', STARTS[s.start].label, 'pin'],
    ['depart', '언제 출발하나요?', s.depart + (s.depart === '11:00' ? ' · 체크아웃 직후' : ''), 'clock'],
  ];
  const intents = [
    ['balanced', '전체 추천'],
    ['indoor', '실내'],
    ['sea', '바다'],
    ['market', '시장'],
    ['cafe', '카페'],
    ['seorak', '설악'],
    ['dinner', '저녁 식사'],
  ];
  const rain = S.weather === 'rain';
  return `<div class="scr">${sb()}<div class="top"><button class="ib" data-a="back" aria-label="닫기">${I('close')}</button><h3>나에게 맞는 코스</h3><span style="width:44px"></span></div>
    <div class="body">
    <div class="lab">가볍게 정하고, 바로 떠나요</div>
    <h1 class="sq">오늘은 얼마나<br>둘러볼까요?</h1><p>남은 시간에 맞춰 이동과 머무는 시간을 계산해요.</p>
    <div class="dur">${durs.map(([v, l, d, i]) => `<button data-a="dur" data-v="${v}" aria-pressed="${s.dur === v}"><span class="ck">${I('check', 'xs')}</span>${I(i)}<b>${l}</b><small>${d}</small></button>`).join('')}</div>
    ${s.dur === 180 ? `<p class="muted" style="margin:-8px 20px 12px;font-size:12.5px">바로가기로 고른 3시간 코스예요. 카드를 누르면 바꿀 수 있어요.</p>` : ''}
    ${rows.map(([k, q, a, i]) => `<button class="row" data-a="pick" data-v="${k}"><span class="ico">${I(i, 's')}</span><span class="t"><small>${q}</small><b>${a}</b></span><span class="chev">${I('chev', 's')}</span></button>`).join('')}
    <div class="lab" style="margin-top:18px">이번엔 이런 곳 위주로 (선택)</div>
    <div class="intent">${intents.map(([k, l]) => `<button data-a="intent" data-v="${k}" aria-pressed="${s.intent === k}">${l}</button>`).join('')}</div>
    <div class="wxb ${rain ? 'rain' : ''}">${I(WX[S.weather].icon)}<div><b>${rain ? '비가 와요' : '햇빛 좋은 오늘'} · ${WX[S.weather].t}</b>${rain ? '지붕 있는 곳 위주로, 바깥 장소는 짧게 넣을게요.' : '바다 장소는 빛이 좋은 뒤쪽 순서에 둘게요.'}</div></div>
    <p class="muted" style="margin:0 20px 20px;font-size:12px">고른 값은 이번 여행 코스를 짜는 데만 쓰고 저장하지 않아요.</p>
    </div>
    <div class="actbar"><button class="btn sec" data-a="clearSit">전체 지우기</button><button class="btn pri grow" data-a="build">코스 보기 ${I('arrow', 's')}</button></div></div>`;
}
