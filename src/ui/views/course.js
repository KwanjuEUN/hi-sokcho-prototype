/**
 * 화면: 코스 추천(S-02).
 */
import { byId, fmt, schedule } from '../../engine/course.js';
import { BENEFITS, COMPS, MODES } from '../../engine/places.js';
import { durLabel, modeIcon, nextStop, sb, tabs } from '../components.js';
import { aiReason, topPref } from '../copy.js';
import { I } from '../icons.js';
import { mapSVG } from '../map.js';
import { pic } from '../photos.js';
import { S, WX } from '../state.js';

export function vCourse() {
  if (!S.course || !S.course.stops.length) {
    return `<div class="scr">${sb()}<div class="top"><span style="width:44px"></span><h3>내 코스</h3><span style="width:44px"></span></div>
      <div class="body"><div class="empty"><b>아직 코스가 없어요</b>남은 시간과 동행만 고르면 바로 첫 코스를 짜 드려요.<button class="btn pri" data-a="go" data-v="situation">코스 만들기</button></div></div>${tabs('course')}</div>`;
  }
  const c = S.course,
    sc = schedule(c.stops, S.sit),
    nx = nextStop();
  const over = sc.total - S.sit.dur,
    closed = sc.legs.filter((l) => !l.open);
  const allDone = c.stops.every((id) => S.visited.includes(id));
  const tp = topPref();
  const items = sc.legs
    .map((l, i) => {
      const p = byId(l.id),
        done = S.visited.includes(p.id),
        isNext = p.id === nx,
        b = p.partner && BENEFITS[p.partner];
      const right = S.edit
        ? `<span class="ed"><button class="ib" data-a="mv" data-v="${i}:-1" aria-label="위로" ${i === 0 ? 'disabled' : ''}>${I('up', 's')}</button><button class="ib" data-a="mv" data-v="${i}:1" aria-label="아래로" ${i === sc.legs.length - 1 ? 'disabled' : ''}>${I('down', 's')}</button><button class="ib" data-a="rm" data-v="${i}" aria-label="빼기">${I('close', 's')}</button></span>`
        : isNext
          ? `<button class="arrive" data-a="visit" data-v="${p.id}">도착했어요</button>`
          : '';
      return `<li><div class="leg">${I(modeIcon(), 'xs')} ${MODES[S.sit.mode]} ${l.move}분</div>
      <div class="stop ${done ? 'done' : ''} ${isNext ? 'next' : ''}"><span class="num">${done ? I('check', 'xs') : i + 1}</span>
      <span class="thumb">${pic(p.id)}</span>
      <button class="main" data-a="openPlace" data-v="${p.id}"><b>${p.name}</b>${b ? ` <span class="deal">· ${b.short}</span>` : ''}
      <small>${fmt(l.arrive)} 도착 · ${p.stay}분${l.open ? '' : ' · <span class="closed">영업시간 아님</span>'}</small></button>${right}</div></li>`;
    })
    .join('');
  return `<div class="scr">${sb()}
    <div class="mapw">${mapSVG()}<div class="floattop"><button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button>
      <button class="sitbtn" data-a="go" data-v="situation">${I('clock', 's')}<span><b>${durLabel(S.sit.dur)}</b> · ${COMPS[S.sit.comp]} · ${MODES[S.sit.mode]} · ${S.sit.depart}</span></button></div></div>
    <div class="csheet"><div class="grab"></div><div class="body">
      <div class="ctitle"><b>${c.title}</b><span class="tag ${c.curated ? '' : 'deal'}">${c.curated ? '추천 코스' : '맞춤 코스'}</span></div>
      <div class="csum"><span>${c.stops.length}곳</span><span>총 <b>${sc.total}분</b></span><span>이동 ${sc.moveSum}분 · 머무름 ${sc.staySum}분</span><span>${fmt(sc.end)} 종료</span></div>
      ${over > 0 ? `<div class="warn">${durLabel(S.sit.dur)}보다 ${over}분 길어요. 한 곳을 빼거나 가까운 곳으로 바꿔 보세요.</div>` : ''}
      ${closed.length ? `<div class="warn">${closed.map((l) => byId(l.id).name).join(', ')}은(는) 도착 시각에 영업하지 않아요.</div>` : ''}
      ${S.wxChanged ? `<div class="sig">${I(WX[S.weather].icon, 's')}<div class="grow">날씨가 <b>${WX[S.weather].label}</b>(으)로 바뀌었어요</div><button data-a="replan">다시 짜기</button></div>` : ''}
      <div class="why">${I('spark', 's')}<div>${aiReason(sc)}</div></div>
      ${S.signals.length && !S.edit ? `<div class="sig">${I('refresh', 's')}<div class="grow">이번 여행 선택 <b>${S.signals.length}개</b> 반영 중${tp ? ` · ‘${tp}’ 선호` : ''}</div><button data-a="replan">남은 일정 다시 짜기</button></div>` : ''}
      ${allDone ? `<div class="done-b"><b>코스를 모두 둘러봤어요!</b><br>남은 시간 동안 더 가볼 곳을 이어서 추천해 드릴까요?<button class="btn pri" data-a="more">이어서 더 추천받기</button></div>` : ''}
      <ol class="stops">${items}</ol>
      <p class="muted" style="font-size:11.5px;margin:0 20px 16px">이동 시간·영업시간은 시연 데이터예요. 실제 서비스는 운영자가 확인한 장소 정보와 지도 API로 계산해요.</p>
    </div>
    <div class="actbar">${S.edit ? `<button class="btn pri" data-a="edit">완료</button>` : `<button class="btn line" data-a="edit">${I('swap', 's')} 순서 바꾸기</button><button class="btn pri grow" data-a="navNext">${I('nav', 's')} ${nx ? c.stops.indexOf(nx) + 1 + '번부터 길안내' : '길안내'}</button>`}</div>
    </div></div>`;
}
