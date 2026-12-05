/**
 * 화면: 숙소 안내.
 */
import { sb, tabs } from '../components.js';
import { pic } from '../photos.js';

export function vStay() {
  return `<div class="scr stay">${sb()}<div class="top"><span style="width:44px"></span><h3>숙소 안내</h3><span style="width:44px"></span></div><div class="body">
    <div style="margin:0 20px 12px;border-radius:16px;overflow:hidden;aspect-ratio:16/8">${pic('pension', 1)}</div>
    <div class="pad" style="margin-bottom:12px"><b style="font-size:20px">바다정원 펜션</b><div class="muted" style="font-size:13px">102호 · 숙소가 직접 등록한 안내예요</div></div>
    <div class="card"><b>머무는 동안</b><div class="kv"><span>체크아웃</span><span>11:00 · 짐은 15:00까지 보관</span><span>주차</span><span>숙소 앞 6대 · 체크아웃 후 2시간 무료</span><span>바비큐</span><span>18:00–21:00 · 카톡으로 예약</span><span>와이파이</span><span>객실 안내문 참고</span></div></div>
    <div class="owner"><span class="av">사장</span><div><b style="font-size:14px">사장님 한마디</b><p>체크아웃 후 3시간 정도면 시내 서점이랑 영금정 묶어서 많이들 다녀오세요. 비 오면 시장이랑 칠성조선소 추천해요.</p></div></div>
    <div class="sec" style="margin-top:6px"><h5>사장님이 자주 안내하는 코스</h5></div>
    <div class="quick">
      <button data-a="quick" data-v="checkout">${pic('yeonggeum', 1)}<span>체크아웃 후 3시간</span></button>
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
