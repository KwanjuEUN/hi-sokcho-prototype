/**
 * 바텀시트(위치 허용, 선택지, 장소 교체, 길안내, 승인 결과, 승인 취소).
 */
import { alternatives, byId } from '../../engine/course.js';
import { BENEFITS, COMPS, KIND_LABEL, MODES, STARTS } from '../../engine/places.js';
import { feeFor } from '../../coupon/settlement.js';
import { nextStop } from '../components.js';
import { won } from '../format.js';
import { I } from '../icons.js';
import { pic } from '../photos.js';
import { S } from '../state.js';

export function vSheet() {
  const sh = S.sheet;
  if (!sh) return '';
  let h = '',
    body = '';
  if (sh.type === 'loc') {
    h = '위치와 날씨를 써도 될까요?';
    body = `<p class="muted" style="margin:0 0 6px;font-size:14px">현재 위치는 첫 코스의 출발점과 이동 시간 계산에만 써요. 원하지 않으면 지역을 직접 고를 수 있어요.</p>
      <button class="opt" data-a="loc" data-v="allow">${I('pin')}<span class="grow"><b>위치 사용하기</b><small>시연에서는 실제 위치 대신 숙소 주변으로 설정해요</small></span></button>
      <button class="opt" data-a="loc" data-v="manual">${I('search')}<span class="grow"><b>지역 직접 고르기</b><small>위치 제공 없이 이용해요</small></span></button>`;
  } else if (sh.type === 'area' || (sh.type === 'pick' && sh.key === 'start')) {
    h = '어디서 출발하나요?';
    body = Object.entries(STARTS)
      .map(
        ([k, v]) =>
          `<button class="opt" data-a="${sh.type === 'area' ? 'area' : 'setSit'}" data-v="${sh.type === 'area' ? k : 'start:' + k}" aria-pressed="${S.sit.start === k}">${I('pin')}<span class="grow"><b>${v.label}</b></span></button>`,
      )
      .join('');
  } else if (sh.type === 'pick') {
    const map = {
      comp: [
        '누구와 함께 가나요?',
        COMPS,
        {
          couple: '카페·바다 위주',
          solo: '서점처럼 혼자 머물기 좋은 곳',
          kids: '이동 짧게, 아이와 가기 좋은 곳',
          friends: '시장·먹거리 위주',
        },
      ],
      mode: [
        '어떻게 이동하나요?',
        MODES,
        { car: '주차 시간 포함', transit: '대기 시간 포함', walk: '가까운 곳끼리 묶어요' },
      ],
      depart: [
        '언제 출발하나요?',
        {
          '11:00': '11:00 · 체크아웃 직후',
          '13:00': '13:00 · 점심 먹고',
          '15:00': '15:00 · 오후',
          '17:30': '17:30 · 저녁 무렵',
        },
        {},
      ],
    };
    const [title, opts, sub] = map[sh.key];
    h = title;
    body = Object.entries(opts)
      .map(
        ([k, v]) =>
          `<button class="opt" data-a="setSit" data-v="${sh.key}:${k}" aria-pressed="${S.sit[sh.key] === k}"><span class="grow"><b>${v}</b>${sub[k] ? `<small>${sub[k]}</small>` : ''}</span>${S.sit[sh.key] === k ? I('check') : ''}</button>`,
      )
      .join('');
  } else if (sh.type === 'replace') {
    const stops = S.course.stops,
      idx = stops.indexOf(sh.id),
      p = byId(sh.id);
    h = `${p.name} 대신 어디로 갈까요?`;
    const alts = alternatives(stops, idx, S.sit, S.weather, S.prefs);
    body =
      `<p class="muted" style="margin:0 0 6px;font-size:13px">같은 순서에 넣었을 때 전체 시간이 어떻게 바뀌는지 보여 드려요. 고르신 선택은 이번 여행 추천에 반영돼요.</p>` +
      alts
        .map((a) => {
          const q = byId(a.id),
            b = q.partner && BENEFITS[q.partner];
          return `<button class="opt" data-a="doReplace" data-v="${idx}:${a.id}"><span class="thumb" style="width:48px;height:48px;border-radius:10px;overflow:hidden;flex:none">${pic(q.id)}</span><span class="grow"><b>${q.name}</b> <span class="tag">${KIND_LABEL[q.kind]}</span>${b ? ` <span class="tag deal">${b.short}</span>` : ''}<small>${q.why[0]}</small><small style="color:${a.total > S.sit.dur ? '#b45309' : '#0f9d58'}">${a.delta === 0 ? '전체 시간 그대로' : a.delta > 0 ? `전체 ${a.delta}분 늘어요` : `전체 ${-a.delta}분 줄어요`}${a.total > S.sit.dur ? ' · 예정 시간 초과' : ''}</small></span></button>`;
        })
        .join('') +
      `<button class="opt" data-a="removeStop" data-v="${sh.id}">${I('minus')}<span class="grow"><b>이 장소 빼기</b><small>다른 곳을 넣지 않고 코스에서 빼요</small></span></button>`;
  } else if (sh.type === 'nav') {
    const p = byId(sh.id),
      q = encodeURIComponent('속초 ' + p.name);
    h = `${p.name} 길안내`;
    body = p.real
      ? `<p class="muted" style="margin:0 0 6px;font-size:13px">쓰시는 지도 앱으로 열어요. 도착하면 ‘도착했어요’를 눌러 다음 장소로 이어 가세요.</p>
      <a class="opt" style="text-decoration:none;color:inherit" href="https://map.kakao.com/link/search/${q}" target="_blank" rel="noopener">${I('nav')}<span class="grow"><b>카카오맵으로 열기</b><small>새 창에서 열려요</small></span></a>
      <a class="opt" style="text-decoration:none;color:inherit" href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">${I('nav')}<span class="grow"><b>네이버 지도로 열기</b><small>새 창에서 열려요</small></span></a>`
      : `<p style="font-size:14px;margin:4px 0 12px">${p.name}은(는) 아직 지도 연결이 준비되지 않았어요. 실제 서비스에서는 제휴 상점 주소로 바로 길안내해요.</p>`;
    if (nextStop() === p.id)
      body += `<button class="opt" data-a="visit" data-v="${p.id}">${I('flag')}<span class="grow"><b>여기 도착했어요</b><small>방문 확인은 다음 추천에 반영돼요</small></span></button>`;
  } else if (sh.type === 'approved') {
    h = '';
    body = `<div class="ok-big"><div class="c">${I('check')}</div><b>${won(sh.pay)} 결제 승인</b><p class="muted" style="font-size:14px;margin:6px 0 14px">쿠폰 ${sh.code} · 할인 ${won(sh.off)} · 수수료 ${won(feeFor(sh.pay))}<br>여행자 쿠폰도 ‘사용 완료’로 바뀌었어요.</p></div>
      <div style="display:flex;gap:8px;margin-bottom:8px"><button class="btn sec" style="flex:1" data-a="closeSheet">새 쿠폰 승인</button><button class="btn pri" style="flex:1" data-a="stab" data-v="hist">승인 내역 보기</button></div>`;
  } else if (sh.type === 'cancel') {
    const e = S.hist[S.store][sh.i];
    h = `${won(e.amt)} 승인을 취소할까요?`;
    body =
      `<p class="muted" style="margin:0 0 6px;font-size:13px">취소하면 이 결제의 수수료도 0원이 되고 합계에서 빠져요. 사유를 골라 주세요.</p>` +
      ['손님 요청으로 주문 취소', '금액을 잘못 입력함', '같은 쿠폰을 두 번 승인함']
        .map(
          (r) =>
            `<button class="opt" data-a="doCancel" data-v="${sh.i}:${r}"><span class="grow"><b>${r}</b></span></button>`,
        )
        .join('') +
      `<button class="btn sec" style="width:100%;margin:6px 0" data-a="closeSheet">취소하지 않기</button>`;
  }
  return `<div class="sheetw" data-a="closeSheet"><div class="sheet" data-a="noop" role="dialog" aria-modal="true" aria-label="${h || '안내'}"><div class="grab"></div>${h ? `<h4>${h}</h4>` : ''}<div class="sbody">${body}</div><div style="height:10px"></div></div></div>`;
}
