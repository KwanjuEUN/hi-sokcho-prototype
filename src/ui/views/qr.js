/**
 * 화면: 숙소 QR 진입.
 */
import { sb } from '../components.js';
import { I } from '../icons.js';
import { pic } from '../photos.js';

export function vQR() {
  return `<div class="scr qr">${sb()}<div class="body">
    <div class="top" style="padding-left:20px"><span class="chip b">${I('qr', 'xs')} 바다정원 펜션 · 102호 객실 QR</span></div>
    <div class="hero">${pic('pension')}</div>
    <h2>바다정원 펜션에<br>오신 걸 환영해요</h2>
    <p>오늘 속초 여행, 어디부터 갈지 지금 상황에 맞춰 골라 드릴게요.</p>
    <div class="msg"><b>[바다정원 펜션] 예약 안내</b><br>12월 5일 체크인 · 102호 · 체크아웃 11:00<br>여행 코스 추천: <span class="lnk">hi-sokcho.kr/s/sea102</span></div>
    <ul class="bul"><li>${I('check', 's')} 앱 설치·회원가입 없이 바로 시작</li><li>${I('check', 's')} 긴 취향 설문 없이 남은 시간과 동행만</li><li>${I('check', 's')} 코스 위 제휴 상점 혜택까지 연결</li></ul>
    <div style="height:16px"></div></div>
    <div class="actbar"><button class="btn pri" data-a="start">여행 시작하기 ${I('arrow', 's')}</button></div></div>`;
}
