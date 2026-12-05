/**
 * HI 속초 앱 진입점.
 * 시연 패널과 앱 이벤트를 연결하고 첫 화면을 그린 뒤, 지원되는 환경에서는 오프라인용 서비스 워커를 등록한다.
 */
import { bindAppEvents } from './ui/actions.js';
import { initPanel } from './ui/panel.js';
import { render } from './ui/render.js';
import { registerServiceWorker } from './pwa.js';

initPanel();
bindAppEvents();
render();
registerServiceWorker();
