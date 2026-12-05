/* ---------- 공통 조각 ---------- */
const durLabel = d => DURS[d] || (d/60) + '시간';
const sb = () => `<div class="sb"><span>9:41</span><span style="display:flex;gap:6px;align-items:center;font-size:12px">LTE <svg width="24" height="12" viewBox="0 0 24 12" aria-hidden="true"><rect x=".5" y=".5" width="20" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2" y="2" width="15" height="8" rx="1.5" fill="currentColor"/><rect x="21.5" y="4" width="2" height="4" rx="1" fill="currentColor"/></svg></span></div>`;
const tabs = cur => `<nav class="tabs" aria-label="하단 메뉴">${[['home','홈','home'],['course','내 코스','route'],['benefits','혜택','ticket'],['stay','숙소 안내','bed']].map(([k,l,i]) => `<button data-a="tab" data-v="${k}" ${cur===k?'aria-current="page"':''}>${I(i)}${l}</button>`).join('')}</nav>`;
const modeIcon = () => ({car:'car', walk:'walk', transit:'bus'})[S.sit.mode];
const openShort = p => p.open === '00:00-24:00' ? '24시간' : p.open.split('-').map(x => x.replace(':00','시').replace(/^0/,'')).join('–');
const nextStop = () => S.course ? S.course.stops.find(id => !S.visited.includes(id)) : null;

/* ---------- 지도 ---------- */
function mapSVG() {
  const st = STARTS[S.sit.start], stops = S.course.stops.map(byId), pts = [st, ...stops];
  let x0 = Math.min(...pts.map(p => p.x)) - 40, x1 = Math.max(...pts.map(p => p.x)) + 40;
  let y0 = Math.min(...pts.map(p => p.y)) - 20, y1 = Math.max(...pts.map(p => p.y)) + 20;
  if (x1 - x0 < 190) { const c = (x0+x1)/2; x0 = c-95; x1 = c+95; }
  if (y1 - y0 < 150) { const c = (y0+y1)/2; y0 = c-75; y1 = c+75; }
  let k = Math.max((x1-x0)/360, (y1-y0)/300);
  x0 -= 40*k; x1 += 40*k; y0 -= 110*k; y1 += 40*k;            // 라벨·상단 버튼 자리
  k = Math.max((x1-x0)/360, (y1-y0)/320);
  const w = x1 - x0, h = y1 - y0;
  const nx = nextStop();
  const others = PLACES.filter(p => !S.course.stops.includes(p.id)).map(p => `<circle cx="${p.x}" cy="${p.y}" r="${3*k}" fill="#b8bfca"/>`).join('');
  const route = `<polyline points="${pts.map(p => p.x+','+p.y).join(' ')}" fill="none" stroke="#2b6bff" stroke-width="${3.2*k}" stroke-dasharray="${7*k} ${5*k}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fs = 12*k, ph = 26*k;
  const placed = [[st.x - 28*k, st.y + 6*k, 56*k, 24*k], [x0 - 999, y0 - 999, w + 2000, 999 + 58*k], ...stops.map(q => [q.x - 6*k, q.y - 6*k, 12*k, 12*k])];
  const hit = (a) => placed.some(b => a[0] < b[0]+b[2] && b[0] < a[0]+a[2] && a[1] < b[1]+b[3] && b[1] < a[1]+a[3]);
  const marks = stops.map((p, i) => {
    const done = S.visited.includes(p.id), sel = p.id === nx;
    const label = p.name.length > 8 ? p.name.slice(0, 7) + '…' : p.name;
    const pw = (label.length * 12.4 + 40 + (p.partner ? 18 : 0)) * k;
    const cands = [[p.x - pw/2, p.y - ph - 10*k, 'up'], [p.x - pw/2, p.y + 10*k, 'down'], [p.x + 9*k, p.y - ph/2, 'side'], [p.x - pw - 9*k, p.y - ph/2, 'side'],
      [p.x - pw/2, p.y - 2*ph - 14*k, 'far'], [p.x - pw/2, p.y + ph + 14*k, 'far']];
    const free = cands.find(c => !hit([c[0], c[1], pw, ph])) || cands[0];
    let [bx, by, pos] = free; const below = pos === 'down';
    placed.push([bx, by, pw, ph]);
    const fill = sel ? '#2b6bff' : done ? '#e5e7eb' : '#fff', tc = sel ? '#fff' : done ? '#9ca3af' : '#111827';
    const tip = below ? `M${p.x-5*k} ${by+1}L${p.x} ${p.y+4*k}L${p.x+5*k} ${by+1}z` : pos === 'up' ? `M${p.x-5*k} ${by+ph-1}L${p.x} ${p.y-4*k}L${p.x+5*k} ${by+ph-1}z` : '';
    const lead = pos === 'far' ? `<path d="M${p.x} ${p.y}L${bx+pw/2} ${by < p.y ? by+ph : by}" stroke="${sel?'#2b6bff':'#6b7280'}" stroke-width="${1.2*k}"/>` : '';
    return `<g class="mk" data-a="openPlace" data-v="${p.id}" role="button" aria-label="${i+1}번 ${p.name}">
      ${lead}${tip ? `<path d="${tip}" fill="${fill}"/>` : ''}
      <rect x="${bx}" y="${by}" width="${pw}" height="${ph}" rx="${ph/2}" fill="${fill}" stroke="${sel?'#2b6bff':'#d4d9e2'}" stroke-width="${k}"/>
      <circle cx="${bx+ph/2}" cy="${by+ph/2}" r="${9.5*k}" fill="${sel?'#fff':done?'#c7ccd6':'#111827'}"/>
      <text x="${bx+ph/2}" y="${by+ph/2+4.3*k}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${sel?'#2b6bff':'#fff'}">${i+1}</text>
      <text x="${bx+ph+3*k}" y="${by+ph/2+4.3*k}" font-size="${fs}" font-weight="700" fill="${tc}">${label}</text>
      ${p.partner ? `<circle cx="${bx+pw-12*k}" cy="${by+ph/2}" r="${8*k}" fill="${sel?'#fff':'#2b6bff'}"/><text x="${bx+pw-12*k}" y="${by+ph/2+3.8*k}" text-anchor="middle" font-size="${10.5*k}" font-weight="800" fill="${sel?'#2b6bff':'#fff'}">%</text>` : ''}
      <circle cx="${p.x}" cy="${p.y}" r="${4*k}" fill="${sel?'#2b6bff':'#111827'}" stroke="#fff" stroke-width="${1.5*k}"/></g>`;
  }).join('');
  const sl = S.sit.start === 'pension' ? '숙소' : S.sit.start === 'current' ? '현재 위치' : '출발';
  const startMk = `<g><rect x="${st.x - 26*k}" y="${st.y + 8*k}" width="${52*k}" height="${20*k}" rx="${10*k}" fill="#111827"/><text x="${st.x}" y="${st.y + 22*k}" text-anchor="middle" font-size="${11*k}" font-weight="700" fill="#fff">${sl}</text><circle cx="${st.x}" cy="${st.y}" r="${6*k}" fill="#111827" stroke="#fff" stroke-width="${2*k}"/></g>`;
  const lbl = (x, y, t, c='#6d8fae') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${11*k}" fill="${c}" font-weight="600">${t}</text>`;
  return `<svg class="map" viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="코스 지도">
    <rect x="-600" y="-600" width="1600" height="1800" fill="#f2efe6"/>
    <path d="M-600 380L60 400L130 540L-600 1100z" fill="#dfe8d3"/>
    <path d="M330-600L330 0L322 60L318 120L326 170L338 190L318 205L312 235L322 255L313 268L306 300L304 330L314 380L300 440L306 520L312 1200L1000 1200L1000-600z" fill="#cfe3f3"/>
    <ellipse cx="255" cy="268" rx="34" ry="22" fill="#cfe3f3"/><path d="M285 266L316 262" stroke="#cfe3f3" stroke-width="8"/>
    <ellipse cx="225" cy="105" rx="42" ry="28" fill="#cfe3f3"/>
    <g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M250-200L258 120L240 200L232 240L268 300L288 360L294 460L298 900" stroke-width="7"/><path d="M232 240L150 300L110 360L40 470L-100 560" stroke-width="5"/><path d="M200 212L300 202M215 232L300 274M262 300L305 330" stroke-width="3.5"/></g>
    ${lbl(372, 250, '동해')}${lbl(255, 272, '청초호')}${lbl(225, 109, '영랑호')}${lbl(40, 520, '설악산 방면', '#7d9a6e')}
    ${others}${route}${startMk}${marks}</svg>`;
}

/* ---------- 화면: QR 진입 ---------- */
function vQR() {
  return `<div class="scr qr">${sb()}<div class="body">
    <div class="top" style="padding-left:20px"><span class="chip b">${I('qr','xs')} 바다정원 펜션 · 102호 객실 QR</span></div>
    <div class="hero">${pic('pension')}</div>
    <h2>바다정원 펜션에<br>오신 걸 환영해요</h2>
    <p>오늘 속초 여행, 어디부터 갈지 지금 상황에 맞춰 골라 드릴게요.</p>
    <div class="msg"><b>[바다정원 펜션] 예약 안내</b><br>12월 5일 체크인 · 102호 · 체크아웃 11:00<br>여행 코스 추천: <span class="lnk">hi-sokcho.kr/s/sea102</span></div>
    <ul class="bul"><li>${I('check','s')} 앱 설치·회원가입 없이 바로 시작</li><li>${I('check','s')} 긴 취향 설문 없이 남은 시간과 동행만</li><li>${I('check','s')} 코스 위 제휴 상점 혜택까지 연결</li></ul>
    <div style="height:16px"></div></div>
    <div class="actbar"><button class="btn pri" data-a="start">여행 시작하기 ${I('arrow','s')}</button></div></div>`;
}

/* ---------- 화면: S-00 메인 ---------- */
function vHome() {
  const loc = S.loc === 'allow' ? '숙소 주변' : STARTS[S.sit.start].label.split(' · ').pop();
  const list = CURATED.filter(c => S.cat === 'all' || c.cat === S.cat);
  const catName = (CATS.find(c => c[0] === S.cat) || [])[1];
  const cards = list.map(c => {
    const sit = {...S.sit, dur:c.dur || S.sit.dur}, sc = schedule(c.stops, sit), allOpen = sc.legs.every(l => l.open);
    return `<button class="ccard" data-a="curated" data-v="${c.id}" style="margin-bottom:12px">
      <div class="ph">${pic(c.photo)}<span class="chip">${I(c.cat==='indoor'?'indoor':S.weather==='rain'?'rain':'sun','xs')} ${c.sub}</span><span class="go">${I('arrow','s')}</span></div>
      <div class="in"><b>${c.title}</b><div class="rt">${c.stops.map(id => byId(id).name).join(' → ')}</div>
      <div class="meta"><span>${c.stops.length}곳 · 약 ${Math.floor(sc.total/60)}시간 ${sc.total%60}분 · ${S.sit.depart} 출발 기준</span><span class="${allOpen?'open':'closed'}">${allOpen?'● 영업 중':'일부 영업 종료'}</span></div></div></button>`;
  }).join('');
  return `<div class="scr">${sb()}<div class="body">
    <div class="hhead"><span class="logo"><i>HI</i> 속초.</span><span class="wx">${I(WX[S.weather].icon,'xs')} ${WX[S.weather].label} ${WX[S.weather].t} · ${loc}</span></div>
    <h1 class="htitle">오늘의 속초,<br>어디부터 가볼까요?</h1>
    <button class="search" data-a="go" data-v="situation">${I('search')}<span class="t"><b>지금 갈 코스 찾기</b><small>남은 시간과 동행만 고르면 돼요</small></span><span class="go">${I('arrow','s')}</span></button>
    <div class="cats" role="tablist">${CATS.map(([k,l,i]) => `<button data-a="cat" data-v="${k}" aria-pressed="${S.cat===k}">${I(i)}${l}</button>`).join('')}</div>
    <div class="sec"><h5>${S.cat==='all' ? (S.weather==='rain'?'비 오는 날, 이런 코스 어때요?':'햇살 좋은 날, 속초 한 바퀴') : catName + ' 추천 코스'}</h5></div>
    ${cards}
    <div class="sec"><h5>이런 순간이라면</h5></div>
    <div class="quick">
      <button data-a="quick" data-v="checkout">${pic('beach')}<span>체크아웃 후 3시간</span></button>
      <button data-a="quick" data-v="dinner">${pic('sora')}<span>저녁 먹으러</span></button>
      <button data-a="quick" data-v="rainy">${pic('dongah')}<span>비 오는 날 실내</span></button>
      <button data-a="quick" data-v="kids">${pic('abai',1)}<span>아이와 함께</span></button>
    </div></div>${tabs('home')}</div>`;
}

/* ---------- 화면: S-01 상황 선택 ---------- */
function vSituation() {
  const s = S.sit;
  const durs = [[120,'2시간','가볍게 2~3곳','clock'],[240,'반나절','4시간 · 4~5곳','route'],[480,'하루','8시간 · 여유롭게','sun']];
  const rows = [['comp','누구와 함께 가나요?',COMPS[s.comp],'users'],['mode','어떻게 이동하나요?',MODES[s.mode],modeIcon()],['start','어디서 출발하나요?',STARTS[s.start].label,'pin'],['depart','언제 출발하나요?',s.depart + (s.depart==='11:00'?' · 체크아웃 직후':''),'clock']];
  const intents = [['balanced','전체 추천'],['indoor','실내'],['sea','바다'],['market','시장'],['cafe','카페'],['seorak','설악'],['dinner','저녁 식사']];
  const rain = S.weather === 'rain';
  return `<div class="scr">${sb()}<div class="top"><button class="ib" data-a="back" aria-label="닫기">${I('close')}</button><h3>나에게 맞는 코스</h3><span style="width:44px"></span></div>
    <div class="body">
    <div class="lab">가볍게 정하고, 바로 떠나요</div>
    <h1 class="sq">오늘은 얼마나<br>둘러볼까요?</h1><p>남은 시간에 맞춰 이동과 머무는 시간을 계산해요.</p>
    <div class="dur">${durs.map(([v,l,d,i]) => `<button data-a="dur" data-v="${v}" aria-pressed="${s.dur===v}"><span class="ck">${I('check','xs')}</span>${I(i)}<b>${l}</b><small>${d}</small></button>`).join('')}</div>
    ${s.dur === 180 ? `<p class="muted" style="margin:-8px 20px 12px;font-size:12.5px">바로가기로 고른 3시간 코스예요. 카드를 누르면 바꿀 수 있어요.</p>` : ''}
    ${rows.map(([k,q,a,i]) => `<button class="row" data-a="pick" data-v="${k}"><span class="ico">${I(i,'s')}</span><span class="t"><small>${q}</small><b>${a}</b></span><span class="chev">${I('chev','s')}</span></button>`).join('')}
    <div class="lab" style="margin-top:18px">이번엔 이런 곳 위주로 (선택)</div>
    <div class="intent">${intents.map(([k,l]) => `<button data-a="intent" data-v="${k}" aria-pressed="${s.intent===k}">${l}</button>`).join('')}</div>
    <div class="wxb ${rain?'rain':''}">${I(WX[S.weather].icon)}<div><b>${rain?'비가 와요':'햇빛 좋은 오늘'} · ${WX[S.weather].t}</b>${rain?'지붕 있는 곳 위주로, 바깥 장소는 짧게 넣을게요.':'바다 장소는 빛이 좋은 뒤쪽 순서에 둘게요.'}</div></div>
    <p class="muted" style="margin:0 20px 20px;font-size:12px">고른 값은 이번 여행 코스를 짜는 데만 쓰고 저장하지 않아요.</p>
    </div>
    <div class="actbar"><button class="btn sec" data-a="clearSit">전체 지우기</button><button class="btn pri grow" data-a="build">코스 보기 ${I('arrow','s')}</button></div></div>`;
}

/* ---------- 화면: 로딩 ---------- */
function vLoading() {
  const steps = [`${WX[S.weather].label} · ${WX[S.weather].t} 날씨 확인`, '지금 영업 중인 곳 고르기', `${MODES[S.sit.mode]} 이동 시간 계산`, '추천 이유 정리'];
  return `<div class="scr">${sb()}<div class="load"><div class="spin"></div><h3>${durLabel(S.sit.dur)}에 맞는 코스를<br>짜고 있어요</h3>
    <ul class="steps">${steps.map((t,i) => `<li class="${i < S.loadStep ? 'on' : ''}"><span class="dot">${i < S.loadStep ? I('check','xs') : ''}</span>${t}</li>`).join('')}</ul></div></div>`;
}

/* ---------- 화면: S-02 코스 추천 ---------- */
function vCourse() {
  if (!S.course || !S.course.stops.length) {
    return `<div class="scr">${sb()}<div class="top"><span style="width:44px"></span><h3>내 코스</h3><span style="width:44px"></span></div>
      <div class="body"><div class="empty"><b>아직 코스가 없어요</b>남은 시간과 동행만 고르면 바로 첫 코스를 짜 드려요.<button class="btn pri" data-a="go" data-v="situation">코스 만들기</button></div></div>${tabs('course')}</div>`;
  }
  const c = S.course, sc = schedule(c.stops, S.sit), nx = nextStop();
  const over = sc.total - S.sit.dur, closed = sc.legs.filter(l => !l.open);
  const allDone = c.stops.every(id => S.visited.includes(id));
  const tp = topPref();
  const items = sc.legs.map((l, i) => {
    const p = byId(l.id), done = S.visited.includes(p.id), isNext = p.id === nx, b = p.partner && BENEFITS[p.partner];
    const right = S.edit
      ? `<span class="ed"><button class="ib" data-a="mv" data-v="${i}:-1" aria-label="위로" ${i===0?'disabled':''}>${I('up','s')}</button><button class="ib" data-a="mv" data-v="${i}:1" aria-label="아래로" ${i===sc.legs.length-1?'disabled':''}>${I('down','s')}</button><button class="ib" data-a="rm" data-v="${i}" aria-label="빼기">${I('close','s')}</button></span>`
      : isNext ? `<button class="arrive" data-a="visit" data-v="${p.id}">도착했어요</button>` : '';
    return `<li><div class="leg">${I(modeIcon(),'xs')} ${MODES[S.sit.mode]} ${l.move}분</div>
      <div class="stop ${done?'done':''} ${isNext?'next':''}"><span class="num">${done ? I('check','xs') : i+1}</span>
      <span class="thumb">${pic(p.id)}</span>
      <button class="main" data-a="openPlace" data-v="${p.id}"><b>${p.name}</b>${b ? ` <span class="deal">· ${b.short}</span>` : ''}
      <small>${fmt(l.arrive)} 도착 · ${p.stay}분${l.open ? '' : ' · <span class="closed">영업시간 아님</span>'}</small></button>${right}</div></li>`;
  }).join('');
  return `<div class="scr">${sb()}
    <div class="mapw">${mapSVG()}<div class="floattop"><button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button>
      <button class="sitbtn" data-a="go" data-v="situation">${I('clock','s')}<span><b>${durLabel(S.sit.dur)}</b> · ${COMPS[S.sit.comp]} · ${MODES[S.sit.mode]} · ${S.sit.depart}</span></button></div></div>
    <div class="csheet"><div class="grab"></div><div class="body">
      <div class="ctitle"><b>${c.title}</b><span class="tag ${c.curated?'':'deal'}">${c.curated?'추천 코스':'맞춤 코스'}</span></div>
      <div class="csum"><span>${c.stops.length}곳</span><span>총 <b>${sc.total}분</b></span><span>이동 ${sc.moveSum}분 · 머무름 ${sc.staySum}분</span><span>${fmt(sc.end)} 종료</span></div>
      ${over > 0 ? `<div class="warn">${durLabel(S.sit.dur)}보다 ${over}분 길어요. 한 곳을 빼거나 가까운 곳으로 바꿔 보세요.</div>` : ''}
      ${closed.length ? `<div class="warn">${closed.map(l => byId(l.id).name).join(', ')}은(는) 도착 시각에 영업하지 않아요.</div>` : ''}
      ${S.wxChanged ? `<div class="sig">${I(WX[S.weather].icon,'s')}<div class="grow">날씨가 <b>${WX[S.weather].label}</b>(으)로 바뀌었어요</div><button data-a="replan">다시 짜기</button></div>` : ''}
      <div class="why">${I('spark','s')}<div>${aiReason(sc)}</div></div>
      ${S.signals.length && !S.edit ? `<div class="sig">${I('refresh','s')}<div class="grow">이번 여행 선택 <b>${S.signals.length}개</b> 반영 중${tp ? ` · ‘${tp}’ 선호` : ''}</div><button data-a="replan">남은 일정 다시 짜기</button></div>` : ''}
      ${allDone ? `<div class="done-b"><b>코스를 모두 둘러봤어요!</b><br>남은 시간 동안 더 가볼 곳을 이어서 추천해 드릴까요?<button class="btn pri" data-a="more">이어서 더 추천받기</button></div>` : ''}
      <ol class="stops">${items}</ol>
      <p class="muted" style="font-size:11.5px;margin:0 20px 16px">이동 시간·영업시간은 시연 데이터예요. 실제 서비스는 운영자가 확인한 장소 정보와 지도 API로 계산해요.</p>
    </div>
    <div class="actbar">${S.edit ? `<button class="btn pri" data-a="edit">완료</button>` : `<button class="btn line" data-a="edit">${I('swap','s')} 순서 바꾸기</button><button class="btn pri grow" data-a="navNext">${I('nav','s')} ${nx ? (c.stops.indexOf(nx)+1)+'번부터 길안내' : '길안내'}</button>`}</div>
    </div></div>`;
}

/* ---------- 화면: S-03 장소 상세 ---------- */
function vPlace() {
  const p = byId(S.place), stops = S.course.stops, idx = stops.indexOf(p.id);
  const sc = schedule(stops, S.sit), leg = sc.legs[idx];
  const b = p.partner && BENEFITS[p.partner], cp = b && S.coupons[b.id];
  const done = S.visited.includes(p.id), isNext = nextStop() === p.id;
  return `<div class="scr"><div class="body">
    <div class="gal"><div class="rail" id="rail" data-id="${p.id}"><div>${pic(p.id,0)}</div><div>${pic(p.id,1)}</div></div>
      <span class="cnt" id="cnt">1/2</span>
      <div class="floattop"><button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button></div></div>
    <div class="pinfo">
      <div class="tags"><span class="tag">${idx+1}번째 장소</span><span class="tag">${KIND_LABEL[p.kind]}</span>${p.indoor?'<span class="tag">실내</span>':''}${done?'<span class="tag real">방문 완료</span>':''}</div>
      <h2>${p.name}</h2><div class="area">강원 속초시 ${p.area}</div>
      <div class="facts"><div><small>도착 예정</small><b>${fmt(leg.arrive)}</b></div><div><small>머무는 시간</small><b>${p.stay}분</b></div><div><small>영업시간</small><b>${openShort(p)}</b></div></div>
      <b>이곳을 고른 이유</b>
      <ul class="reasons">${placeReasons(p, leg, idx, stops).map(r => `<li>${I('check','s')}<span>${r}</span></li>`).join('')}</ul>
      ${b ? `<button class="dealcard" data-a="getCoupon" data-v="${b.id}">${I('ticket')}<span class="grow"><b>${b.title}</b><small>${cp ? (cp.status==='used' ? '사용 완료된 쿠폰' : `쿠폰 번호 ${cp.code} · 오늘 23:59까지`) : '쿠폰을 받아 계산대에서 보여 주세요'}</small></span>${I('chev','s')}</button>` : ''}
      ${isNext ? `<button class="btn line visit" data-a="visit" data-v="${p.id}">${I('flag','s')} 여기 도착했어요</button>` : ''}
      <p class="src">영업시간 확인일 2026.12.01 · 시연 데이터 · 실제 서비스는 운영자 확인 정보와 사진 출처를 함께 표시해요.</p>
    </div></div>
    <div class="actbar"><button class="btn sec" data-a="replace" data-v="${p.id}">${I('swap','s')} 다른 곳으로</button><button class="btn pri grow" data-a="nav" data-v="${p.id}">${I('nav','s')} 여기로 길안내</button></div></div>`;
}

/* ---------- 화면: S-04 혜택 목록 / 쿠폰 ---------- */
function bCard(b, onRoute) {
  const p = byId(b.place), cp = S.coupons[b.id];
  const mv = travel(STARTS[S.sit.start], p, S.sit.mode);
  const st = cp ? (cp.status === 'used' ? '사용 완료' : `쿠폰 보기 · ${cp.code}`) : '쿠폰 받기';
  return `<div class="bcard"><div class="top2"><span class="thumb">${pic(p.id)}</span><div class="grow"><b>${p.name}</b><div class="t">${b.title}</div><small>${b.cond} · 출발지에서 ${MODES[S.sit.mode]} ${mv}분</small></div></div>
    <div class="foot">${onRoute ? `<button data-a="openPlace" data-v="${p.id}">코스에서 보기</button>` : `<button data-a="addStop" data-v="${p.id}">코스에 넣기</button>`}<button data-a="getCoupon" data-v="${b.id}">${st}</button></div></div>`;
}
function vBenefits() {
  const route = S.course ? S.course.stops : [];
  const on = Object.values(BENEFITS).filter(b => route.includes(b.place)), off = Object.values(BENEFITS).filter(b => !route.includes(b.place));
  return `<div class="scr">${sb()}<div class="top"><span style="width:44px"></span><h3>혜택</h3><span style="width:44px"></span></div><div class="body">
    <p class="muted pad" style="font-size:13px;margin:0 0 4px">할인은 상점이 부담하고, 결제 후 매장이 승인해야 사용돼요. 광고비 대신 승인된 구매에만 수수료를 받아요.</p>
    <div class="sec"><h5>내 코스 위 혜택</h5></div>
    ${on.length ? on.map(b => bCard(b, true)).join('') : `<p class="muted pad" style="font-size:14px;margin:0 0 8px">지금 코스에는 제휴 상점이 없어요. 아래에서 코스에 넣을 수 있어요.</p>`}
    <div class="sec"><h5>근처 제휴 상점</h5></div>${off.map(b => bCard(b, false)).join('')}
    </div>${tabs('benefits')}</div>`;
}
function vCoupon() {
  const b = BENEFITS[S.coupon], p = byId(b.place), cp = S.coupons[b.id], used = cp.status === 'used';
  return `<div class="scr">${sb()}<div class="top"><button class="ib" data-a="back" aria-label="뒤로">${I('back')}</button><h3>혜택 쿠폰</h3><span style="width:44px"></span></div><div class="body">
    <div class="cpn ${used?'used':''}"><div class="ph">${pic(p.id)}</div><div class="in">${used?'<span class="stamp">사용 완료</span>':''}
      <h2>${p.name}</h2><div class="muted" style="font-size:14px">${b.title}</div>
      <div class="code" aria-label="쿠폰 번호 ${cp.code}">${cp.code.split('').map(d => `<span>${d}</span>`).join('')}</div>
      <div class="muted" style="font-size:13px">${used ? `${cp.usedAt} 승인 · ${won(cp.pay)} 결제에 사용됐어요` : '오늘 23:59까지 · 1회 사용'}</div></div></div>
    <ol class="how"><li>결제 전에 계산대에서 쿠폰 번호 4자리를 보여 주세요</li><li>매장이 번호와 조건(${b.cond})을 확인해요</li><li>할인된 금액으로 결제하면 매장이 승인해요</li></ol>
    <p class="policy">할인은 매장이 부담하고, HI 속초는 승인된 결제에 대해서만 할인 후 결제액의 5%를 수수료로 받아요. 같은 혜택은 이번 여행 동안 같은 번호로 다시 보여 드려요.</p>
    ${used ? '' : `<p class="policy" style="color:#1f55d6">시연 팁: 시연 패널에서 ‘제휴 상점’으로 바꿔 이 번호를 승인해 보세요.</p>`}
    </div><div class="actbar"><button class="btn sec" data-a="tab" data-v="course">내 코스 보기</button><button class="btn pri grow" data-a="nav" data-v="${p.id}">${I('nav','s')} ${p.name} 길안내</button></div></div>`;
}

/* ---------- 화면: 숙소 안내 ---------- */
function vStay() {
  return `<div class="scr stay">${sb()}<div class="top"><span style="width:44px"></span><h3>숙소 안내</h3><span style="width:44px"></span></div><div class="body">
    <div style="margin:0 20px 12px;border-radius:16px;overflow:hidden;aspect-ratio:16/8">${pic('pension',1)}</div>
    <div class="pad" style="margin-bottom:12px"><b style="font-size:20px">바다정원 펜션</b><div class="muted" style="font-size:13px">102호 · 숙소가 직접 등록한 안내예요</div></div>
    <div class="card"><b>머무는 동안</b><div class="kv"><span>체크아웃</span><span>11:00 · 짐은 15:00까지 보관</span><span>주차</span><span>숙소 앞 6대 · 체크아웃 후 2시간 무료</span><span>바비큐</span><span>18:00–21:00 · 카톡으로 예약</span><span>와이파이</span><span>객실 안내문 참고</span></div></div>
    <div class="owner"><span class="av">사장</span><div><b style="font-size:14px">사장님 한마디</b><p>체크아웃 후 3시간 정도면 시내 서점이랑 영금정 묶어서 많이들 다녀오세요. 비 오면 시장이랑 칠성조선소 추천해요.</p></div></div>
    <div class="sec" style="margin-top:6px"><h5>사장님이 자주 안내하는 코스</h5></div>
    <div class="quick">
      <button data-a="quick" data-v="checkout">${pic('yeonggeum',1)}<span>체크아웃 후 3시간</span></button>
      <button data-a="quick" data-v="rainkids">${pic('market')}<span>비 오는 날 아이와</span></button>
      <button data-a="quick" data-v="dinner">${pic('daepo')}<span>저녁은 시장·항구</span></button>
      <button data-a="quick" data-v="seorak">${pic('cable')}<span>설악산 반나절</span></button>
    </div>
    <div class="sec" style="margin-top:0"><h5>자주 묻는 질문</h5></div>
    <div class="faq">
      <details><summary>근처 편의점이 있나요?</summary><p>숙소에서 해변 방향으로 걸어서 3분 거리에 24시간 편의점이 있어요.</p></details>
      <details><summary>체크아웃 후 짐을 맡길 수 있나요?</summary><p>네, 15:00까지 1층 보관함에 맡길 수 있어요. 코스 끝나고 찾으러 오시면 돼요.</p></details>
      <details><summary>늦은 체크아웃이 되나요?</summary><p>다음 예약이 없으면 12:00까지 가능해요. 전날 저녁까지 카톡으로 알려 주세요.</p></details>
    </div></div>${tabs('stay')}</div>`;
}

/* ---------- 화면: 상점 S-05 / S-06 ---------- */
const storeBenefit = () => Object.values(BENEFITS).find(b => b.place === S.store);
function lookup(code) {
  for (const [bid, c] of Object.entries(S.coupons)) if (c.code === code) return {bid, c};
  if (code === '4821') return {bid:'b1', c:{code:'4821', status:'ready', unissued:true}};
  for (const h of Object.values(S.hist)) { const x = h.find(e => e.code === code && !e.cx); if (x) return {used:x}; }
  return null;
}
function vStore() {
  const p = byId(S.store), b = storeBenefit(), f = S.form;
  const head = `${sb()}<div class="shead"><span class="thumb">${pic(p.id)}</span><div class="grow"><small>제휴 상점 · 인증됨(시연)</small><b>${p.name}</b></div>
    <select data-c="store" aria-label="상점 선택">${Object.values(BENEFITS).map(x => `<option value="${x.place}" ${x.place===S.store?'selected':''}>${byId(x.place).name}</option>`).join('')}</select></div>
    <div class="stabs"><button data-a="stab" data-v="approve" aria-pressed="${S.stab==='approve'}">쿠폰 승인</button><button data-a="stab" data-v="hist" aria-pressed="${S.stab==='hist'}">승인 내역</button></div>`;
  if (S.stab === 'approve') {
    return `<div class="scr">${head}<div class="body">
      <h3 class="fh">손님의 쿠폰을 확인해 주세요</h3><p>쿠폰 번호와 할인 전 금액을 넣으면 결제 금액을 바로 계산해요.</p>
      <div class="fld"><label for="fcode">쿠폰 번호</label><div class="ln"><input id="fcode" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4자리" value="${f.code}"><span class="ok" id="fcok"></span></div></div>
      <div class="vmsg" id="vmsg"></div>
      <div class="fld"><label for="famt">할인 전 금액</label><div class="ln"><input id="famt" inputmode="numeric" autocomplete="off" placeholder="0" value="${f.amt}"><span>원</span></div></div>
      <label class="cond"><input type="checkbox" id="fcond" ${f.cond?'checked':''}><span>${b.cond} 확인했어요</span></label>
      <div class="calc" id="calc"></div>
      <p class="muted" style="margin:0 20px 16px;font-size:12px">혜택: ${b.title}${S.store==='mulgyeol' ? ' · 예시 번호 4821' : ' · 여행자 화면에서 받은 번호를 넣어 보세요'}</p>
      </div><div class="actbar"><button class="btn pri" id="approve" data-a="approve" disabled>승인하기</button></div></div>`;
  }
  const h = S.hist[S.store] || [], ok = h.filter(e => !e.cx), sum = ok.reduce((a,e) => a+e.amt, 0), fee = ok.reduce((a,e) => a+Math.round(e.amt*0.05), 0);
  const d = `${today.getMonth()+1}월 ${today.getDate()}일 ${'일월화수목금토'[today.getDay()]}요일`;
  return `<div class="scr">${head}<div class="body">
    <div class="tot"><small>${d} · 할인 후 결제 합계 (취소 제외)</small><div class="amt">${sum.toLocaleString('ko-KR')}<span>원</span></div>
      <div class="r"><span>HI 속초 수수료 (5%)</span><b>${won(fee)}</b></div><div class="r" style="border:0;margin-top:2px;padding-top:2px"><span>승인 ${ok.length}건 · 취소 ${h.length-ok.length}건</span><span></span></div></div>
    ${h.length ? `<ul class="hist">${h.map((e,i) => `<li class="${e.cx?'cx':''}"><span class="ico">${I('receipt','s')}</span><div class="grow"><b>${won(e.amt)}</b><small>${e.t} · 쿠폰 ${e.code} · 수수료 ${e.cx ? '0원' : won(Math.round(e.amt*0.05))}${e.cx ? ` · 취소: ${e.why}` : ''}</small></div>${e.cx ? '<span class="tag">취소됨</span>' : `<button class="cxb" data-a="cancel" data-v="${i}">승인 취소</button>`}</li>`).join('')}</ul>`
      : `<div class="empty" style="padding:40px 28px"><b>아직 승인 내역이 없어요</b>여행자가 받은 쿠폰을 승인하면 여기에 쌓여요.</div>`}
    <div class="settle">매주 월요일, 승인·취소 내역을 대조해 할인 후 결제액의 5%를 정산해요. 마감 이후 취소는 다음 정산에서 빼 드려요.</div>
    </div><div class="actbar"><button class="btn pri" data-a="stab" data-v="approve">새 쿠폰 승인</button></div></div>`;
}
function updateForm() {
  const f = S.form, b = storeBenefit(), vm = document.getElementById('vmsg'), ok = document.getElementById('fcok'), calc = document.getElementById('calc'), btn = document.getElementById('approve');
  if (!vm) return;
  let valid = false, msg = '', cls = '';
  if (f.code.length === 4) {
    const r = lookup(f.code);
    if (!r) { msg = '확인되지 않는 번호예요. 번호를 다시 확인해 주세요.'; cls = 'bad'; }
    else if (r.used || r.c.status === 'used') { msg = '이미 사용된 쿠폰이에요.'; cls = 'bad'; }
    else if (r.bid !== b.id) { msg = `다른 매장(${byId(BENEFITS[r.bid].place).name}) 쿠폰이에요.`; cls = 'bad'; }
    else { msg = `확인됐어요 · ${b.title}`; cls = 'good'; valid = true; }
  }
  vm.className = 'vmsg ' + cls; vm.textContent = msg; ok.innerHTML = valid ? I('check') : '';
  const amt = parseInt(String(f.amt).replace(/\D/g,''), 10) || 0;
  const minOk = amt >= b.min, pay = Math.max(0, amt - b.off), fee = Math.round(pay * 0.05);
  calc.innerHTML = `<h6>결제 미리보기</h6>
    <div class="r"><span>할인 전 금액</span><b>${won(amt)}</b></div>
    <div class="r"><span>쿠폰 할인</span><b style="color:#1f55d6">−${won(amt ? b.off : 0)}</b></div>
    <div class="r big"><span>손님 결제 금액</span><b>${won(amt ? pay : 0)}</b></div>
    <div class="r fee"><span>HI 속초 수수료 5% (할인 후 결제액 기준)</span><b>${won(amt ? fee : 0)}</b></div>
    ${amt && !minOk ? `<div class="vmsg bad" style="margin:8px 0 0">${won(b.min)} 이상 결제부터 쓸 수 있는 혜택이에요.</div>` : ''}`;
  btn.disabled = !(valid && amt > 0 && minOk && f.cond);
  btn.textContent = amt && valid ? `${won(pay)} 결제 승인` : '승인하기';
}

/* ---------- 시트 ---------- */
function vSheet() {
  const sh = S.sheet; if (!sh) return '';
  let h = '', body = '';
  if (sh.type === 'loc') {
    h = '위치와 날씨를 써도 될까요?';
    body = `<p class="muted" style="margin:0 0 6px;font-size:14px">현재 위치는 첫 코스의 출발점과 이동 시간 계산에만 써요. 원하지 않으면 지역을 직접 고를 수 있어요.</p>
      <button class="opt" data-a="loc" data-v="allow">${I('pin')}<span class="grow"><b>위치 사용하기</b><small>시연에서는 실제 위치 대신 숙소 주변으로 설정해요</small></span></button>
      <button class="opt" data-a="loc" data-v="manual">${I('search')}<span class="grow"><b>지역 직접 고르기</b><small>위치 제공 없이 이용해요</small></span></button>`;
  } else if (sh.type === 'area' || (sh.type === 'pick' && sh.key === 'start')) {
    h = '어디서 출발하나요?';
    body = Object.entries(STARTS).map(([k,v]) => `<button class="opt" data-a="${sh.type==='area'?'area':'setSit'}" data-v="${sh.type==='area'?k:'start:'+k}" aria-pressed="${S.sit.start===k}">${I('pin')}<span class="grow"><b>${v.label}</b></span></button>`).join('');
  } else if (sh.type === 'pick') {
    const map = {comp:['누구와 함께 가나요?', COMPS, {couple:'카페·바다 위주', solo:'서점처럼 혼자 머물기 좋은 곳', kids:'이동 짧게, 아이와 가기 좋은 곳', friends:'시장·먹거리 위주'}],
      mode:['어떻게 이동하나요?', MODES, {car:'주차 시간 포함', transit:'대기 시간 포함', walk:'가까운 곳끼리 묶어요'}],
      depart:['언제 출발하나요?', {'11:00':'11:00 · 체크아웃 직후', '13:00':'13:00 · 점심 먹고', '15:00':'15:00 · 오후', '17:30':'17:30 · 저녁 무렵'}, {}]};
    const [title, opts, sub] = map[sh.key]; h = title;
    body = Object.entries(opts).map(([k,v]) => `<button class="opt" data-a="setSit" data-v="${sh.key}:${k}" aria-pressed="${S.sit[sh.key]===k}"><span class="grow"><b>${v}</b>${sub[k] ? `<small>${sub[k]}</small>` : ''}</span>${S.sit[sh.key]===k ? I('check') : ''}</button>`).join('');
  } else if (sh.type === 'replace') {
    const stops = S.course.stops, idx = stops.indexOf(sh.id), p = byId(sh.id);
    h = `${p.name} 대신 어디로 갈까요?`;
    const alts = alternatives(stops, idx, S.sit, S.weather, S.prefs);
    body = `<p class="muted" style="margin:0 0 6px;font-size:13px">같은 순서에 넣었을 때 전체 시간이 어떻게 바뀌는지 보여 드려요. 고르신 선택은 이번 여행 추천에 반영돼요.</p>` +
      alts.map(a => { const q = byId(a.id), b = q.partner && BENEFITS[q.partner]; return `<button class="opt" data-a="doReplace" data-v="${idx}:${a.id}"><span class="thumb" style="width:48px;height:48px;border-radius:10px;overflow:hidden;flex:none">${pic(q.id)}</span><span class="grow"><b>${q.name}</b> <span class="tag">${KIND_LABEL[q.kind]}</span>${b ? ` <span class="tag deal">${b.short}</span>` : ''}<small>${q.why[0]}</small><small style="color:${a.total > S.sit.dur ? '#b45309' : '#0f9d58'}">${a.delta === 0 ? '전체 시간 그대로' : a.delta > 0 ? `전체 ${a.delta}분 늘어요` : `전체 ${-a.delta}분 줄어요`}${a.total > S.sit.dur ? ' · 예정 시간 초과' : ''}</small></span></button>`; }).join('') +
      `<button class="opt" data-a="removeStop" data-v="${sh.id}">${I('minus')}<span class="grow"><b>이 장소 빼기</b><small>다른 곳을 넣지 않고 코스에서 빼요</small></span></button>`;
  } else if (sh.type === 'nav') {
    const p = byId(sh.id), q = encodeURIComponent('속초 ' + p.name);
    h = `${p.name} 길안내`;
    body = p.real ? `<p class="muted" style="margin:0 0 6px;font-size:13px">쓰시는 지도 앱으로 열어요. 도착하면 ‘도착했어요’를 눌러 다음 장소로 이어 가세요.</p>
      <a class="opt" style="text-decoration:none;color:inherit" href="https://map.kakao.com/link/search/${q}" target="_blank" rel="noopener">${I('nav')}<span class="grow"><b>카카오맵으로 열기</b><small>새 창에서 열려요</small></span></a>
      <a class="opt" style="text-decoration:none;color:inherit" href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">${I('nav')}<span class="grow"><b>네이버 지도로 열기</b><small>새 창에서 열려요</small></span></a>`
      : `<p style="font-size:14px;margin:4px 0 12px">${p.name}은(는) 아직 지도 연결이 준비되지 않았어요. 실제 서비스에서는 제휴 상점 주소로 바로 길안내해요.</p>`;
    if (nextStop() === p.id) body += `<button class="opt" data-a="visit" data-v="${p.id}">${I('flag')}<span class="grow"><b>여기 도착했어요</b><small>방문 확인은 다음 추천에 반영돼요</small></span></button>`;
  } else if (sh.type === 'approved') {
    h = '';
    body = `<div class="ok-big"><div class="c">${I('check')}</div><b>${won(sh.pay)} 결제 승인</b><p class="muted" style="font-size:14px;margin:6px 0 14px">쿠폰 ${sh.code} · 할인 ${won(sh.off)} · 수수료 ${won(Math.round(sh.pay*0.05))}<br>여행자 쿠폰도 ‘사용 완료’로 바뀌었어요.</p></div>
      <div style="display:flex;gap:8px;margin-bottom:8px"><button class="btn sec" style="flex:1" data-a="closeSheet">새 쿠폰 승인</button><button class="btn pri" style="flex:1" data-a="stab" data-v="hist">승인 내역 보기</button></div>`;
  } else if (sh.type === 'cancel') {
    const e = S.hist[S.store][sh.i]; h = `${won(e.amt)} 승인을 취소할까요?`;
    body = `<p class="muted" style="margin:0 0 6px;font-size:13px">취소하면 이 결제의 수수료도 0원이 되고 합계에서 빠져요. 사유를 골라 주세요.</p>` +
      ['손님 요청으로 주문 취소','금액을 잘못 입력함','같은 쿠폰을 두 번 승인함'].map(r => `<button class="opt" data-a="doCancel" data-v="${sh.i}:${r}"><span class="grow"><b>${r}</b></span></button>`).join('') +
      `<button class="btn sec" style="width:100%;margin:6px 0" data-a="closeSheet">취소하지 않기</button>`;
  }
  return `<div class="sheetw" data-a="closeSheet"><div class="sheet" data-a="noop" role="dialog" aria-modal="true" aria-label="${h || '안내'}"><div class="grab"></div>${h ? `<h4>${h}</h4>` : ''}<div class="sbody">${body}</div><div style="height:10px"></div></div></div>`;
}

/* ---------- 렌더 ---------- */
const VIEWS = {qr:vQR, home:vHome, situation:vSituation, loading:vLoading, course:vCourse, place:vPlace, benefits:vBenefits, coupon:vCoupon, stay:vStay};
let lastKey = '';
function render() {
  sid = 0;
  const key = S.role === 'store' ? 'store-' + S.stab : S.screen;
  const keep = key === lastKey ? [...app.querySelectorAll('.body')].map(b => b.scrollTop) : null;
  app.innerHTML = (S.role === 'store' ? vStore() : VIEWS[S.screen]()) + vSheet() + (S.toast ? `<div class="toast" role="status">${S.toast}</div>` : '');
  if (keep) app.querySelectorAll('.body').forEach((b, i) => { if (keep[i]) b.scrollTop = keep[i]; });
  lastKey = key;
  const rail = document.getElementById('rail');
  if (rail) rail.addEventListener('scroll', () => { const i = Math.round(rail.scrollLeft / rail.clientWidth); document.getElementById('cnt').textContent = (i + 1) + '/2'; });
  if (S.role === 'store' && S.stab === 'approve') updateForm();
  renderPanel();
}
let toastT;
function toast(t) { S.toast = t; clearTimeout(toastT); toastT = setTimeout(() => { S.toast = null; const el = app.querySelector('.toast'); if (el) el.remove(); }, 2600); }

/* ---------- 동작 ---------- */
function setCourse(stops, curated, title) {
  S.course = {stops, curated, title: title || courseTitle(stops)}; S.visited = []; S.edit = false; S.wxChanged = false; S.signals = [];
}
function build() {
  const stops = generate(S.sit, S.weather, S.prefs);
  if (!stops.length) { toast('조건에 맞는 장소가 없어요. 출발 시각이나 시간을 바꿔 보세요.'); render(); return; }
  setCourse(stops, false); S.screen = 'loading'; S.loadStep = 0; render();
  const tick = () => { if (S.screen !== 'loading') return; S.loadStep++; if (S.loadStep > 4) { S.screen = 'course'; S.tab = 'course'; render(); } else { render(); setTimeout(tick, 380); } };
  setTimeout(tick, 380);
}
function signal(text) { S.signals.push(text); }
function retitle() { if (S.course.curated) { S.course.curated = false; } S.course.title = courseTitle(S.course.stops); }
function replan(extra = 0) {
  const c = S.course, prefix = c.stops.filter(id => S.visited.includes(id));
  const pre = schedule(prefix, S.sit), last = prefix.length ? byId(prefix[prefix.length-1]) : null;
  const budget = S.sit.dur - pre.total + extra;
  const maxAll = S.sit.dur <= 120 ? 3 : S.sit.dur <= 240 ? 5 : 8;
  const rest = generate(S.sit, S.weather, S.prefs, {fromObj:last || STARTS[S.sit.start], t:pre.end, budget, prior:prefix, exclude:[...(S.removed||[])], max:Math.max(1, maxAll - prefix.length + (extra ? 2 : 0))});
  const before = c.stops.join();
  c.stops = [...prefix, ...rest]; retitle(); S.signals = []; S.wxChanged = false;
  toast(c.stops.join() === before ? '지금 코스가 이미 가장 잘 맞아요.' : rest.length ? '고르신 선택을 반영해 남은 일정을 다시 짰어요.' : '남은 시간에 맞는 곳이 더 없어요.');
}
const QUICK = {
  checkout:{dur:180, depart:'11:00', intent:'balanced'}, dinner:{dur:180, depart:'17:30', intent:'dinner'},
  rainy:{dur:120, intent:'indoor'}, kids:{comp:'kids', intent:'balanced'}, rainkids:{comp:'kids', intent:'indoor'}, seorak:{dur:240, intent:'seorak', depart:'11:00'},
};
const A = {
  noop(){}, closeSheet(){ S.sheet = null; },
  start(){ S.sheet = {type:'loc'}; },
  loc(v){ if (v === 'allow') { S.loc = 'allow'; S.sit.start = 'pension'; S.sheet = null; S.screen = 'home'; S.tab = 'home'; toast('시연: 실제 위치 대신 숙소 주변으로 맞췄어요.'); } else S.sheet = {type:'area'}; },
  area(v){ S.sit.start = v; S.loc = 'manual'; S.sheet = null; S.screen = 'home'; S.tab = 'home'; },
  go(v){ S.prev = S.screen; S.screen = v; },
  back(){ S.screen = ({place:'course', coupon:S.from || 'benefits', situation:(S.prev === 'course' ? 'course' : 'home'), course:'home'})[S.screen] || 'home'; if (['home','course','benefits','stay'].includes(S.screen)) S.tab = S.screen; },
  tab(v){ S.tab = v; S.screen = v; S.sheet = null; S.edit = false; },
  cat(v){ S.cat = v; },
  curated(v){ const c = CURATED.find(x => x.id === v); if (c.dur) S.sit.dur = c.dur; setCourse(c.stops.slice(), true, c.title); S.screen = 'course'; S.tab = 'course'; },
  quick(v){ Object.assign(S.sit, QUICK[v]); build(); return true; },
  dur(v){ S.sit.dur = +v; if (S.sit.intent === 'seorak' && +v < 240) S.sit.intent = 'balanced'; },
  pick(v){ S.sheet = {type:'pick', key:v}; },
  setSit(v){ const [k, x] = v.split(/:(.+)/); S.sit[k] = x; S.sheet = null; },
  intent(v){ S.sit.intent = v; if (v === 'seorak' && S.sit.dur < 240) { S.sit.dur = 240; toast('설악산은 반나절 이상이 필요해서 반나절로 바꿨어요.'); } if (v === 'dinner' && toMin(S.sit.depart) < 16*60) { S.sit.depart = '17:30'; toast('저녁 식사에 맞춰 17:30 출발로 바꿨어요.'); } },
  clearSit(){ S.sit = DEFAULT_SIT(); toast('기본값으로 되돌렸어요.'); },
  build(){ build(); return true; },
  openPlace(v){ if (!S.course || !S.course.stops.includes(v)) return; S.place = v; S.screen = 'place'; S.sheet = null; },
  edit(){ S.edit = !S.edit; if (!S.edit) toast('바뀐 순서로 시간을 다시 계산했어요.'); },
  mv(v){ const [i, d] = v.split(':').map(Number), a = S.course.stops, j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; signal('순서 변경'); retitle(); },
  rm(v){ const id = S.course.stops.splice(+v, 1)[0], p = byId(id); S.prefs[p.kind] = (S.prefs[p.kind]||0) - 1; (S.removed = S.removed || []).push(id); signal(`${p.name} 제외`); retitle(); if (!S.course.stops.length) S.edit = false; },
  visit(v){ const p = byId(v); if (!S.visited.includes(v)) S.visited.push(v); S.prefs[p.kind] = (S.prefs[p.kind]||0) + 0.5; signal(`${p.name} 방문`); S.sheet = null; const nx = nextStop();
    if (nx) { const sc = schedule(S.course.stops, S.sit), l = sc.legs.find(x => x.id === nx); toast(`방문 확인! 다음은 ${byId(nx).name}, ${MODES[S.sit.mode]}로 ${l.move}분이에요.`); } else toast('코스를 모두 둘러봤어요. 즐거운 여행 되세요!');
    if (S.screen === 'place') S.screen = 'course'; },
  replan(){ replan(); }, more(){ replan(90); },
  replace(v){ S.sheet = {type:'replace', id:v}; },
  doReplace(v){ const [i, id] = v.split(':'), old = byId(S.course.stops[+i]), q = byId(id);
    S.course.stops[+i] = id; S.prefs[old.kind] = (S.prefs[old.kind]||0) - 1; S.prefs[q.kind] = (S.prefs[q.kind]||0) + 1; (S.removed = S.removed || []).push(old.id);
    signal(`${old.name} → ${q.name}`); retitle(); S.sheet = null; S.screen = 'course'; toast(`${old.name} 대신 ${q.name}(으)로 바꾸고 동선을 다시 계산했어요.`); },
  removeStop(v){ const i = S.course.stops.indexOf(v); A.rm(String(i)); S.sheet = null; S.screen = 'course'; toast(`${byId(v).name}을(를) 코스에서 뺐어요.`); },
  nav(v){ S.sheet = {type:'nav', id:v}; },
  navNext(){ const nx = nextStop(); if (nx) S.sheet = {type:'nav', id:nx}; else toast('모든 장소를 방문했어요.'); },
  getCoupon(v){ if (!S.coupons[v]) { S.coupons[v] = {code:newCode(v), status:'ready'}; toast(`쿠폰 번호 ${S.coupons[v].code}이(가) 발급됐어요.`); } S.coupon = v; S.from = S.screen; S.screen = 'coupon'; },
  addStop(v){ if (!S.course) setCourse([], false);
    const a = S.course.stops; let best = null;
    for (let i = 0; i <= a.length; i++) { if (i < a.length && S.visited.includes(a[i])) continue; const t = [...a.slice(0,i), v, ...a.slice(i)], tot = schedule(t, S.sit).total; if (!best || tot < best.tot) best = {t, tot}; }
    S.course.stops = best.t; S.prefs[byId(v).kind] = (S.prefs[byId(v).kind]||0) + 0.5; signal(`${byId(v).name} 추가`); retitle();
    toast(`${byId(v).name}을(를) 동선이 가장 짧은 자리에 넣었어요.`); },
  stab(v){ S.stab = v; S.sheet = null; },
  approve(){ const f = S.form, b = storeBenefit(), amt = parseInt(String(f.amt).replace(/\D/g,''), 10), pay = amt - b.off;
    const now = new Date(), t = fmt(now.getHours()*60 + now.getMinutes());
    S.hist[S.store].unshift({t, amt:pay, code:f.code, cx:false});
    S.coupons[b.id] = {...(S.coupons[b.id] || {code:f.code}), code:f.code, status:'used', usedAt:t, pay};
    S.sheet = {type:'approved', pay, off:b.off, code:f.code}; S.form = {code:'', amt:'', cond:false}; },
  cancel(v){ S.sheet = {type:'cancel', i:+v}; },
  doCancel(v){ const [i, why] = v.split(/:(.+)/), e = S.hist[S.store][+i]; e.cx = true; e.why = why;
    const cp = Object.values(S.coupons).find(c => c.code === e.code); if (cp) cp.status = 'ready';
    S.sheet = null; toast('승인을 취소했어요. 수수료도 함께 취소됐어요.'); },
};
app.addEventListener('click', e => {
  if (e.target.closest('a[href]')) { setTimeout(() => { S.sheet = null; render(); }, 50); return; }
  const el = e.target.closest('[data-a]'); if (!el || !app.contains(el) || el.disabled) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (fn(el.dataset.v, el) !== true) render();
});
app.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'fcode') { e.target.value = e.target.value.replace(/\D/g,'').slice(0,4); S.form.code = e.target.value; }
  else if (id === 'famt') { const n = e.target.value.replace(/\D/g,''); S.form.amt = n ? Number(n).toLocaleString('ko-KR') : ''; e.target.value = S.form.amt; }
  else if (id === 'fcond') S.form.cond = e.target.checked;
  else return;
  updateForm();
});
app.addEventListener('change', e => { if (e.target.dataset.c === 'store') { S.store = e.target.value; S.form = {code:'', amt:'', cond:false}; render(); } if (e.target.id === 'fcond') { S.form.cond = e.target.checked; updateForm(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.sheet) { S.sheet = null; render(); } });

/* ---------- 시연 패널 ---------- */
const panel = document.getElementById('panel'), fab = document.getElementById('fab'), scrim = document.getElementById('scrim');
const JUMPS = [['qr','QR 진입'],['home','메인'],['situation','상황 선택'],['course','코스 추천'],['place','장소 상세'],['coupon','혜택 쿠폰'],['approve','쿠폰 승인'],['hist','승인 내역']];
const TESTS = [
  ['kids','아이 동반 가족','메인 → 상황 선택 → 코스 추천 · 설치 없이 시작하는 방식, 지도와 목록 중 무엇을 먼저 보는지'],
  ['couple','20대 커플','코스 추천 → 장소 상세 → 혜택 쿠폰 · 책방·바다 동선, 할인 문구 가독성, 추천 이유 신뢰'],
  ['owner','펜션 사장님','메인 · 숙소 안내 탭 · 반복 안내가 줄어드는지'],
  ['store','제휴 후보 상점','쿠폰 승인 → 승인 내역 · 할인 전/후 금액 구분, 5% 수수료 이해'],
];
document.getElementById('roleSeg').innerHTML = [['traveler','여행자'],['store','제휴 상점']].map(([k,l]) => `<button data-p="role" data-v="${k}">${l}</button>`).join('');
document.getElementById('wxSeg').innerHTML = [['sunny','맑음'],['rain','비']].map(([k,l]) => `<button data-p="wx" data-v="${k}">${l}</button>`).join('');
document.getElementById('jump').innerHTML = JUMPS.map(([k,l]) => `<button data-p="jump" data-v="${k}">${l}</button>`).join('');
document.getElementById('credits').innerHTML = Object.entries(CR).map(([id, c]) => `<li><b>${byId(id) ? byId(id).name : '첫 화면·숙소 안내'}</b> — ${[...new Set(c.map(x => x[2] ? `<a href="${x[2]}" target="_blank" rel="noopener">${x[0]}</a> (${x[1]})` : `${x[0]} (${x[1]})`))].join(', ')}</li>`).join('');
document.getElementById('tests').innerHTML = TESTS.map(([k,t,d]) => `<button data-p="test" data-v="${k}"><b>${t}</b><span>${d}</span></button>`).join('');
function renderPanel() {
  panel.querySelectorAll('[data-p=role]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.role));
  panel.querySelectorAll('[data-p=wx]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.weather));
}
const ensureCourse = () => { if (!S.course || !S.course.stops.length) { const c = CURATED[0]; setCourse(c.stops.slice(), true, c.title); } };
const PA = {
  role(v){ S.role = v; S.sheet = null; },
  wx(v){ if (S.weather === v) return; S.weather = v; if (S.course && S.course.stops.length) S.wxChanged = true; toast(v === 'rain' ? '비가 오기 시작했어요. 코스 화면에서 다시 짤 수 있어요.' : '날이 갰어요.'); },
  jump(v){ S.sheet = null;
    if (v === 'approve' || v === 'hist') { S.role = 'store'; S.stab = v; return; }
    S.role = 'traveler';
    if (v === 'course') ensureCourse();
    if (v === 'place') { ensureCourse(); S.place = nextStop() || S.course.stops[0]; }
    if (v === 'coupon') { ensureCourse(); if (!S.coupons.b1) S.coupons.b1 = {code:'4821', status:'ready'}; S.coupon = 'b1'; S.from = 'course'; }
    if (['home','course','benefits','stay'].includes(v)) S.tab = v;
    S.screen = v; },
  test(v){ S.sheet = null; S.role = 'traveler';
    if (v === 'kids') { S.sit = {...DEFAULT_SIT(), comp:'kids'}; S.screen = 'qr'; }
    if (v === 'couple') { S.sit = DEFAULT_SIT(); const c = CURATED[0]; setCourse(c.stops.slice(), true, c.title); S.screen = 'course'; S.tab = 'course'; }
    if (v === 'owner') { S.screen = 'stay'; S.tab = 'stay'; }
    if (v === 'store') { S.role = 'store'; S.stab = 'approve'; } },
  reset(){ S = fresh(); lastKey = ''; },
};
panel.addEventListener('click', e => {
  const el = e.target.closest('[data-p]'); if (!el) return;
  PA[el.dataset.p](el.dataset.v); render();
  if (window.matchMedia('(max-width:760px)').matches) { panel.classList.remove('open'); scrim.classList.remove('open'); }
});
fab.addEventListener('click', () => { panel.classList.add('open'); scrim.classList.add('open'); });
scrim.addEventListener('click', () => { panel.classList.remove('open'); scrim.classList.remove('open'); });
render();
