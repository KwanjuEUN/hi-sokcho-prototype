/**
 * 화면: 코스 생성 중.
 */
import { MODES } from '../../engine/places.js';
import { durLabel, sb } from '../components.js';
import { I } from '../icons.js';
import { S, WX } from '../state.js';

export function vLoading() {
  const steps = [
    `${WX[S.weather].label} · ${WX[S.weather].t} 날씨 확인`,
    '지금 영업 중인 곳 고르기',
    `${MODES[S.sit.mode]} 이동 시간 계산`,
    '추천 이유 정리',
  ];
  return `<div class="scr">${sb()}<div class="load"><div class="spin"></div><h3>${durLabel(S.sit.dur)}에 맞는 코스를<br>짜고 있어요</h3>
    <ul class="steps">${steps.map((t, i) => `<li class="${i < S.loadStep ? 'on' : ''}"><span class="dot">${i < S.loadStep ? I('check', 'xs') : ''}</span>${t}</li>`).join('')}</ul></div></div>`;
}
