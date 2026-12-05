/**
 * 화면: 메인(S-00).
 */
import { byId, schedule } from '../../engine/course.js';
import { STARTS } from '../../engine/places.js';
import { sb, tabs } from '../components.js';
import { I } from '../icons.js';
import { pic } from '../photos.js';
import { CATS, CURATED, S, WX } from '../state.js';

export function vHome() {
  const loc = S.loc === 'allow' ? '숙소 주변' : STARTS[S.sit.start].label.split(' · ').pop();
  const list = CURATED.filter((c) => S.cat === 'all' || c.cat === S.cat);
  const catName = (CATS.find((c) => c[0] === S.cat) || [])[1];
  const cards = list
    .map((c) => {
      const sit = { ...S.sit, dur: c.dur || S.sit.dur },
        sc = schedule(c.stops, sit),
        allOpen = sc.legs.every((l) => l.open);
      return `<button class="ccard" data-a="curated" data-v="${c.id}" style="margin-bottom:12px">
      <div class="ph">${pic(c.photo)}<span class="chip">${I(c.cat === 'indoor' ? 'indoor' : S.weather === 'rain' ? 'rain' : 'sun', 'xs')} ${c.sub}</span><span class="go">${I('arrow', 's')}</span></div>
      <div class="in"><b>${c.title}</b><div class="rt">${c.stops.map((id) => byId(id).name).join(' → ')}</div>
      <div class="meta"><span>${c.stops.length}곳 · 약 ${Math.floor(sc.total / 60)}시간 ${sc.total % 60}분 · ${S.sit.depart} 출발 기준</span><span class="${allOpen ? 'open' : 'closed'}">${allOpen ? '● 영업 중' : '일부 영업 종료'}</span></div></div></button>`;
    })
    .join('');
  return `<div class="scr">${sb()}<div class="body">
    <div class="hhead"><span class="logo"><i>HI</i> 속초.</span><span class="wx">${I(WX[S.weather].icon, 'xs')} ${WX[S.weather].label} ${WX[S.weather].t} · ${loc}</span></div>
    <h1 class="htitle">오늘의 속초,<br>어디부터 가볼까요?</h1>
    <button class="search" data-a="go" data-v="situation">${I('search')}<span class="t"><b>지금 갈 코스 찾기</b><small>남은 시간과 동행만 고르면 돼요</small></span><span class="go">${I('arrow', 's')}</span></button>
    <div class="cats" role="tablist">${CATS.map(([k, l, i]) => `<button data-a="cat" data-v="${k}" aria-pressed="${S.cat === k}">${I(i)}${l}</button>`).join('')}</div>
    <div class="sec"><h5>${S.cat === 'all' ? (S.weather === 'rain' ? '비 오는 날, 이런 코스 어때요?' : '햇살 좋은 날, 속초 한 바퀴') : catName + ' 추천 코스'}</h5></div>
    ${cards}
    <div class="sec"><h5>이런 순간이라면</h5></div>
    <div class="quick">
      <button data-a="quick" data-v="checkout">${pic('beach')}<span>체크아웃 후 3시간</span></button>
      <button data-a="quick" data-v="dinner">${pic('sora')}<span>저녁 먹으러</span></button>
      <button data-a="quick" data-v="rainy">${pic('dongah')}<span>비 오는 날 실내</span></button>
      <button data-a="quick" data-v="kids">${pic('abai', 1)}<span>아이와 함께</span></button>
    </div></div>${tabs('home')}</div>`;
}
