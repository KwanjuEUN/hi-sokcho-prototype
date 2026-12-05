/**
 * 홈 화면 설치(PWA) 지원.
 * GitHub Pages 처럼 https 로(개발 중에는 localhost 로) 직접 열린 경우에만 서비스 워커를 등록한다.
 * 다른 페이지에 끼워 넣어 열리는 경우(iframe)나 file:// 로 열 때는 아무것도 하지 않는다.
 */
export function registerServiceWorker() {
  try {
    const topLevel = window.top === window.self;
    if (
      !topLevel ||
      !('serviceWorker' in navigator) ||
      !(location.protocol === 'https:' || location.hostname === 'localhost')
    )
      return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        /* 설치 기능만 빠질 뿐 앱 동작에는 영향 없음 */
      });
    });
  } catch {
    /* 샌드박스 환경에서 window.top 접근이 막히면 등록하지 않는다 */
  }
}
