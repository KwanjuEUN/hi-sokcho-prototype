/**
 * 서비스 워커: 한 번 연 화면을 기기에 저장해 두고, 네트워크가 약할 때도 앱이 열리게 한다.
 * 캐시 버전과 미리 저장할 파일 목록은 빌드 스크립트(scripts/build.js)가 채운다. 버전이 바뀌면 이전 저장본은 지운다.
 */
const CACHE = 'hi-sokcho-__VERSION__';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith('hi-sokcho-') && key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// 같은 출처의 GET 요청만 처리한다. 화면(HTML)은 네트워크 우선, 사진·아이콘은 저장본 우선.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('./'))),
    );
    return;
  }
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
});
