/* ---------- 시연 데이터: 실제 장소(real:true)와 가상 제휴 상점(real:false) ---------- */
const PLACES = [
  {id:'dongah', name:'동아서점', area:'중앙동', kind:'books', indoor:true, kid:1, x:205,y:212, stay:40, open:'09:00-21:00', real:true, base:2,
   why:['1956년부터 이어온 속초의 오래된 동네 서점','지역 작가·바다 관련 큐레이션 서가가 있어요'], scene:'books'},
  {id:'munwoo', name:'문우당서림', area:'교동', kind:'books', indoor:true, kid:1, x:175,y:270, stay:40, open:'09:00-22:00', real:true, base:1,
   why:['책과 문구를 함께 둘러보기 좋은 큰 서점','비 오는 날 오래 머물기 좋아요'], scene:'books'},
  {id:'mulgyeol', name:'물결카페', area:'동명동', kind:'cafe', indoor:true, kid:1, x:260,y:200, stay:30, open:'10:00-21:00', real:false, base:1.5, partner:'b1',
   why:['창가 자리에서 동명항이 보여요','서점과 바다 사이, 동선 중간에 있어요'], scene:'cafe'},
  {id:'chilseong', name:'칠성조선소', area:'청초호', kind:'cafe', indoor:true, kid:1, x:228,y:252, stay:50, open:'11:00-20:00', real:true, base:1.5,
   why:['옛 조선소를 살린 카페·전시 공간','청초호를 바라보며 쉬어 가기 좋아요'], scene:'dock'},
  {id:'yeonggeum', name:'영금정', area:'동명동', kind:'sea', indoor:false, kid:1, x:326,y:188, stay:30, open:'00:00-24:00', real:true, base:2,
   why:['바위 위 정자에서 동해가 한눈에 보여요','파도 소리가 거문고 같다는 이름의 유래'], scene:'pavilion'},
  {id:'lighthouse', name:'속초등대전망대', area:'영랑동', kind:'view', indoor:false, kid:0, x:318,y:170, stay:25, open:'09:00-18:00', real:true, base:1,
   why:['설악산과 바다를 함께 볼 수 있는 전망대','계단이 많아 짐 없이 가는 게 좋아요'], scene:'lighthouse'},
  {id:'market', name:'속초관광수산시장', area:'중앙동', kind:'market', indoor:true, kid:2, x:215,y:230, stay:50, open:'08:00-24:00', real:true, base:2, meal:true,
   why:['닭강정·오징어순대 등 먹거리가 모여 있어요','지붕이 있어 비가 와도 다니기 편해요'], scene:'market'},
  {id:'abai', name:'아바이마을·갯배', area:'청호동', kind:'village', indoor:false, kid:2, x:300,y:274, stay:40, open:'06:00-22:00', real:true, base:1.5, meal:true,
   why:['줄을 당겨 건너는 갯배가 아이들에게 인기','실향민 마을의 순대·냉면 골목'], scene:'ferry'},
  {id:'expo', name:'청초호 호수공원', area:'조양동', kind:'walk', indoor:false, kid:2, x:262,y:300, stay:30, open:'00:00-24:00', real:true, base:0.5,
   why:['평지 산책로라 유모차로도 편해요','엑스포타워에서 호수와 시내가 보여요'], scene:'lake'},
  {id:'beach', name:'속초해수욕장', area:'조양동', kind:'sea', indoor:false, kid:2, x:305,y:330, stay:35, open:'00:00-24:00', real:true, base:0.5,
   why:['숙소에서 가까워 언제든 들를 수 있어요','모래사장이 넓어 아이와 놀기 좋아요'], scene:'beach'},
  {id:'sokchoeye', name:'속초아이 대관람차', area:'조양동', kind:'view', indoor:true, kid:2, x:298,y:316, stay:30, open:'10:00-22:00', real:true, base:1,
   why:['해변 바로 앞 대관람차','실내 곤돌라라 바람·비를 피할 수 있어요'], scene:'wheel'},
  {id:'oeongchi', name:'외옹치 바다향기로', area:'대포동', kind:'walk', indoor:false, kid:1, x:310,y:378, stay:40, open:'06:00-20:00', real:true, base:1.5,
   why:['바다 바로 옆 데크 산책로','해 질 무렵 걷기 좋은 코스'], scene:'boardwalk'},
  {id:'daepo', name:'대포항', area:'대포동', kind:'port', indoor:false, kid:1, x:300,y:440, stay:40, open:'00:00-24:00', real:true, base:1, meal:true,
   why:['활어회·튀김 골목이 있는 항구','남쪽 끝이라 마지막 코스로 좋아요'], scene:'port'},
  {id:'museum', name:'속초시립박물관', area:'노학동', kind:'museum', indoor:true, kid:2, x:110,y:360, stay:60, open:'09:00-18:00', real:true, base:1,
   why:['실향민 문화촌 등 속초 이야기를 볼 수 있어요','실내 위주라 날씨 영향이 적어요'], scene:'museum'},
  {id:'yeongnang', name:'영랑호 둘레길', area:'영랑동', kind:'walk', indoor:false, kid:1, x:230,y:122, stay:50, open:'00:00-24:00', real:true, base:1,
   why:['설악산이 비치는 호수를 한 바퀴','차가 적어 조용히 걷기 좋아요'], scene:'lake'},
  {id:'cable', name:'설악산 케이블카', area:'설악동', kind:'mountain', indoor:false, kid:1, x:30,y:470, stay:120, open:'08:30-17:00', real:true, base:2, extra:12,
   why:['권금성까지 케이블카로 올라가요','하루 일정이면 설악산을 꼭 넣어 보세요'], scene:'mountain'},
  {id:'sora', name:'소라물회', area:'동명동', kind:'food', indoor:true, kid:1, x:290,y:206, stay:50, open:'10:30-21:00', real:false, base:1.5, meal:true, partner:'b2',
   why:['동명항 앞 물회·회덮밥 식당','2인 이상이면 할인 혜택이 있어요'], scene:'food'},
  {id:'gaetbae', name:'갯배식당', area:'청호동', kind:'food', indoor:true, kid:2, x:285,y:288, stay:50, open:'09:00-20:00', real:false, base:1.5, meal:true, partner:'b3',
   why:['아바이순대·순두부 백반','아이 메뉴와 아기 의자가 있어요'], scene:'food'},
  {id:'pado', name:'파도젤라또', area:'조양동', kind:'dessert', indoor:true, kid:2, x:294,y:338, stay:20, open:'11:00-21:00', real:false, base:1, partner:'b4',
   why:['해변 앞 젤라또 가게','짧게 쉬어 가기 좋은 디저트'], scene:'cafe'},
];
const BENEFITS = {
  b1:{id:'b1', place:'mulgyeol', title:'음료 2잔 이상 주문 시 1,000원 할인', off:1000, cond:'음료 2잔 이상 주문', min:0, short:'1,000원 할인'},
  b2:{id:'b2', place:'sora', title:'2인 이상 식사 시 2,000원 할인', off:2000, cond:'2인 이상 식사 · 2만 원 이상', min:20000, short:'2,000원 할인'},
  b3:{id:'b3', place:'gaetbae', title:'아이 동반 시 음료 1병 서비스(1,500원 상당)', off:1500, cond:'아이 동반 · 1만 5천 원 이상', min:15000, short:'음료 서비스'},
  b4:{id:'b4', place:'pado', title:'2컵 이상 500원 할인', off:500, cond:'젤라또 2컵 이상', min:0, short:'500원 할인'},
};
const STARTS = {
  pension:{label:'숙소 · 바다정원 펜션', x:288, y:350},
  current:{label:'현재 위치 · 중앙동 부근', x:222, y:238},
  beach:{label:'속초 해변 주변', x:303, y:326},
};
const MODES = {car:'자가용', transit:'대중교통·택시', walk:'도보'};
const COMPS = {couple:'둘이 함께', solo:'혼자', kids:'아이와 함께', friends:'친구와 함께'};
const DURS = {120:'2시간', 180:'3시간', 240:'반나절', 480:'하루'};
const KIND_LABEL = {books:'서점', cafe:'카페', sea:'바다', view:'전망', market:'시장', village:'마을', walk:'산책', port:'항구', museum:'박물관', mountain:'설악', food:'식당', dessert:'디저트'};

const byId = id => PLACES.find(p => p.id === id);
const toMin = s => { const [h,m] = s.split(':').map(Number); return h*60+m; };
const fmt = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
const isOpen = (p, t) => { const [a,b] = p.open.split('-').map(toMin); return t >= a && t + Math.min(p.stay, 30) <= b; };

/* 이동 시간(분): 지도 1단위 ≈ 15m */
function travel(a, b, mode) {
  const km = Math.hypot(a.x-b.x, a.y-b.y) * 0.015;
  const extra = (a.extra||0) + (b.extra||0);
  if (mode === 'walk') return Math.max(3, Math.round(km * 15)) + extra*3;
  if (mode === 'transit') return Math.round(6 + km * 3.2) + extra;
  return Math.max(4, Math.round(3 + km * 2)) + extra;
}

/* 코스 일정 계산: 출발점 → 각 장소의 도착·출발 시각 */
function schedule(stopIds, sit, from, t0) {
  let cur = from || STARTS[sit.start], t = t0 ?? toMin(sit.depart), legs = [], moveSum = 0, staySum = 0;
  for (const id of stopIds) {
    const p = byId(id), mv = travel(cur, p, sit.mode);
    t += mv; moveSum += mv;
    legs.push({id, move:mv, arrive:t, leave:t+p.stay, open:isOpen(p, t)});
    t += p.stay; staySum += p.stay; cur = p;
  }
  return {legs, moveSum, staySum, total: moveSum+staySum, end:t};
}

const INTENT_W = {
  balanced:{books:2.5, cafe:2, sea:3, view:1, market:1.2, village:1, walk:0.8, port:0.6, museum:0.6, mountain:0.3, food:0.5, dessert:0.5},
  indoor:  {books:2.5, cafe:2, museum:2.5, market:2, view:1, food:1, dessert:1},
  sea:     {sea:3.5, view:2.5, walk:2, port:2, cafe:1, village:1, dessert:1},
  market:  {market:4, village:3, food:2.5, port:2, dessert:1, cafe:0.5},
  cafe:    {cafe:4, dessert:2.5, books:2, walk:1.5, sea:1},
  seorak:  {mountain:6, walk:1.5, cafe:1.5, food:1.5, sea:1},
  dinner:  {food:4, market:3, port:2.5, village:2, sea:1, walk:1, dessert:1},
};

/* 장소 점수: 상황(날씨·동행·의도) + 이번 여행에서 쌓인 조정 신호 */
function score(p, sit, weather, prefs) {
  const w = INTENT_W[sit.intent] || INTENT_W.balanced;
  let s = (w[p.kind] ?? 0.2) + p.base * 0.6;
  if (weather === 'rain') s += p.indoor ? 2 : -3;
  if (sit.comp === 'kids') s += (p.kid - 1) * 1.4 + (p.id === 'lighthouse' ? -2 : 0);
  if (sit.comp === 'solo' && p.kind === 'books') s += 1;
  if (sit.comp === 'friends' && (p.kind === 'market' || p.kind === 'food')) s += 0.8;
  if (sit.comp === 'couple' && (p.kind === 'cafe' || p.kind === 'sea')) s += 0.4;
  if (p.kind === 'mountain') s += sit.dur < 240 ? -99 : sit.dur >= 480 ? 2.5 : 0;
  s += (prefs[p.kind] || 0) * 1.2;
  return s;
}

/* 정해진 장소 묶음의 가장 짧은 방문 순서 (영업시간을 지키는 순열 중 이동 최소) */
function bestOrder(ids, sit, fromObj, t0) {
  let best = null, bestMove = 1e9, bestCost = 1e9;
  const perm = (arr, l) => {
    if (l === arr.length) {
      let cur = fromObj, t = t0, mv = 0, pen = 0, ate = false;
      arr.forEach((id, i) => {
        const p = byId(id), m = travel(cur, p, sit.mode); t += m; if (!isOpen(p, t)) pen = 1e6; mv += m; t += p.stay; cur = p;
        if (p.kind === 'sea' || p.kind === 'view') pen += (arr.length - 1 - i) * 1.5;   // 바다는 뒤쪽에
        if (p.kind === 'dessert' && !ate && arr.some(x => byId(x).kind === 'food')) pen += 4; // 디저트는 식사 뒤
        if (p.kind === 'food') ate = true;
      });
      if (pen >= 1e6) return;
      if (mv + pen < bestCost) { bestCost = mv + pen; bestMove = mv; best = arr.slice(); }
      return;
    }
    for (let i = l; i < arr.length; i++) { [arr[l], arr[i]] = [arr[i], arr[l]]; perm(arr, l+1); [arr[l], arr[i]] = [arr[i], arr[l]]; }
  };
  perm(ids.slice(), 0);
  return best ? {ids:best, move:bestMove} : null;
}

/* 규칙 기반 첫 코스: 점수가 높은 장소를 하나씩 더하되, 매번 최단 순서로 다시 배치해
   영업시간과 시간 예산(RQ-5: 2시간 코스는 120분 이내)을 지킨다 */
function generate(sit, weather, prefs = {}, opts = {}) {
  const budget = opts.budget ?? sit.dur;
  const maxStops = opts.max ?? (sit.dur <= 120 ? 3 : sit.dur <= 240 ? 5 : 8);
  const exclude = new Set(opts.exclude || []);
  const from = opts.fromObj || STARTS[sit.start];
  const t0 = opts.t ?? toMin(sit.depart);
  const kindCap = sit.dur >= 480 ? 2 : 1;
  let chosen = [], stay = 0, move = 0;
  while (chosen.length < maxStops) {
    const kinds = {}; let meals = 0;
    [...(opts.prior || []), ...chosen].forEach(id => { const k = byId(id).kind; kinds[k] = (kinds[k]||0)+1; if (k === 'food') meals++; });
    let best = null, bestV = -1e9;
    for (const p of PLACES) {
      if (exclude.has(p.id) || chosen.includes(p.id) || (opts.prior || []).includes(p.id)) continue;
      if ((kinds[p.kind] || 0) >= kindCap) continue;
      if (p.kind === 'food' && meals >= (sit.dur >= 480 ? 2 : 1)) continue;
      if (stay + p.stay + move > budget) continue;
      const ord = bestOrder([...chosen, p.id], sit, from, t0);
      if (!ord || ord.move + stay + p.stay > budget) continue;
      let v = score(p, sit, weather, prefs) - (ord.move - move) / 5;
      if (p.kind === 'food') {
        const sc = schedule(ord.ids, sit, from, t0), h = sc.legs.find(l => l.id === p.id).arrive / 60;
        if ((h >= 11.5 && h <= 13.5) || (h >= 17.3 && h <= 19.5)) v += 1.5; else v -= 1;
      }
      if (v > bestV) { bestV = v; best = {p, ord}; }
    }
    if (!best) break;
    chosen = best.ord.ids; move = best.ord.move; stay += best.p.stay;
  }
  return chosen;
}

/* 장소 교체 후보: 같은 자리에 넣었을 때의 시간 변화와 함께 */
function alternatives(stopIds, idx, sit, weather, prefs) {
  const base = schedule(stopIds, sit).total;
  const out = [];
  for (const p of PLACES) {
    if (stopIds.includes(p.id)) continue;
    if (p.kind === 'mountain' && sit.dur < 240) continue;
    const trial = stopIds.slice(); trial[idx] = p.id;
    const sc = schedule(trial, sit), leg = sc.legs[idx];
    if (!leg.open) continue;
    const same = p.kind === byId(stopIds[idx]).kind ? 1 : 0;
    out.push({id:p.id, delta: sc.total - base, total: sc.total,
      v: score(p, sit, weather, prefs) + same*0.8 - Math.max(0, sc.total - sit.dur)/6});
  }
  return out.sort((a,b) => b.v - a.v).slice(0, 4);
}

if (typeof module !== 'undefined') module.exports = {PLACES, BENEFITS, STARTS, schedule, generate, alternatives, travel, fmt, byId};
