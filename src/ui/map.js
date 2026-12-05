/**
 * 코스 지도 SVG.
 */
import { byId } from '../engine/course.js';
import { PLACES, STARTS } from '../engine/places.js';
import { nextStop } from './components.js';
import { S } from './state.js';

export function mapSVG() {
  const st = STARTS[S.sit.start],
    stops = S.course.stops.map(byId),
    pts = [st, ...stops];
  let x0 = Math.min(...pts.map((p) => p.x)) - 40,
    x1 = Math.max(...pts.map((p) => p.x)) + 40;
  let y0 = Math.min(...pts.map((p) => p.y)) - 20,
    y1 = Math.max(...pts.map((p) => p.y)) + 20;
  if (x1 - x0 < 190) {
    const c = (x0 + x1) / 2;
    x0 = c - 95;
    x1 = c + 95;
  }
  if (y1 - y0 < 150) {
    const c = (y0 + y1) / 2;
    y0 = c - 75;
    y1 = c + 75;
  }
  let k = Math.max((x1 - x0) / 360, (y1 - y0) / 300);
  x0 -= 40 * k;
  x1 += 40 * k;
  y0 -= 110 * k;
  y1 += 40 * k; // 라벨·상단 버튼 자리
  k = Math.max((x1 - x0) / 360, (y1 - y0) / 320);
  const w = x1 - x0,
    h = y1 - y0;
  const nx = nextStop();
  const others = PLACES.filter((p) => !S.course.stops.includes(p.id))
    .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${3 * k}" fill="#b8bfca"/>`)
    .join('');
  const route = `<polyline points="${pts.map((p) => p.x + ',' + p.y).join(' ')}" fill="none" stroke="#2b6bff" stroke-width="${3.2 * k}" stroke-dasharray="${7 * k} ${5 * k}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fs = 12 * k,
    ph = 26 * k;
  const placed = [
    [st.x - 28 * k, st.y + 6 * k, 56 * k, 24 * k],
    [x0 - 999, y0 - 999, w + 2000, 999 + 58 * k],
    ...stops.map((q) => [q.x - 6 * k, q.y - 6 * k, 12 * k, 12 * k]),
  ];
  const hit = (a) =>
    placed.some((b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]);
  const marks = stops
    .map((p, i) => {
      const done = S.visited.includes(p.id),
        sel = p.id === nx;
      const label = p.name.length > 8 ? p.name.slice(0, 7) + '…' : p.name;
      const pw = (label.length * 12.4 + 40 + (p.partner ? 18 : 0)) * k;
      const cands = [
        [p.x - pw / 2, p.y - ph - 10 * k, 'up'],
        [p.x - pw / 2, p.y + 10 * k, 'down'],
        [p.x + 9 * k, p.y - ph / 2, 'side'],
        [p.x - pw - 9 * k, p.y - ph / 2, 'side'],
        [p.x - pw / 2, p.y - 2 * ph - 14 * k, 'far'],
        [p.x - pw / 2, p.y + ph + 14 * k, 'far'],
      ];
      const free = cands.find((c) => !hit([c[0], c[1], pw, ph])) || cands[0];
      let [bx, by, pos] = free;
      const below = pos === 'down';
      placed.push([bx, by, pw, ph]);
      const fill = sel ? '#2b6bff' : done ? '#e5e7eb' : '#fff',
        tc = sel ? '#fff' : done ? '#9ca3af' : '#111827';
      const tip = below
        ? `M${p.x - 5 * k} ${by + 1}L${p.x} ${p.y + 4 * k}L${p.x + 5 * k} ${by + 1}z`
        : pos === 'up'
          ? `M${p.x - 5 * k} ${by + ph - 1}L${p.x} ${p.y - 4 * k}L${p.x + 5 * k} ${by + ph - 1}z`
          : '';
      const lead =
        pos === 'far'
          ? `<path d="M${p.x} ${p.y}L${bx + pw / 2} ${by < p.y ? by + ph : by}" stroke="${sel ? '#2b6bff' : '#6b7280'}" stroke-width="${1.2 * k}"/>`
          : '';
      return `<g class="mk" data-a="openPlace" data-v="${p.id}" role="button" aria-label="${i + 1}번 ${p.name}">
      ${lead}${tip ? `<path d="${tip}" fill="${fill}"/>` : ''}
      <rect x="${bx}" y="${by}" width="${pw}" height="${ph}" rx="${ph / 2}" fill="${fill}" stroke="${sel ? '#2b6bff' : '#d4d9e2'}" stroke-width="${k}"/>
      <circle cx="${bx + ph / 2}" cy="${by + ph / 2}" r="${9.5 * k}" fill="${sel ? '#fff' : done ? '#c7ccd6' : '#111827'}"/>
      <text x="${bx + ph / 2}" y="${by + ph / 2 + 4.3 * k}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${sel ? '#2b6bff' : '#fff'}">${i + 1}</text>
      <text x="${bx + ph + 3 * k}" y="${by + ph / 2 + 4.3 * k}" font-size="${fs}" font-weight="700" fill="${tc}">${label}</text>
      ${p.partner ? `<circle cx="${bx + pw - 12 * k}" cy="${by + ph / 2}" r="${8 * k}" fill="${sel ? '#fff' : '#2b6bff'}"/><text x="${bx + pw - 12 * k}" y="${by + ph / 2 + 3.8 * k}" text-anchor="middle" font-size="${10.5 * k}" font-weight="800" fill="${sel ? '#2b6bff' : '#fff'}">%</text>` : ''}
      <circle cx="${p.x}" cy="${p.y}" r="${4 * k}" fill="${sel ? '#2b6bff' : '#111827'}" stroke="#fff" stroke-width="${1.5 * k}"/></g>`;
    })
    .join('');
  const sl = S.sit.start === 'pension' ? '숙소' : S.sit.start === 'current' ? '현재 위치' : '출발';
  const startMk = `<g><rect x="${st.x - 26 * k}" y="${st.y + 8 * k}" width="${52 * k}" height="${20 * k}" rx="${10 * k}" fill="#111827"/><text x="${st.x}" y="${st.y + 22 * k}" text-anchor="middle" font-size="${11 * k}" font-weight="700" fill="#fff">${sl}</text><circle cx="${st.x}" cy="${st.y}" r="${6 * k}" fill="#111827" stroke="#fff" stroke-width="${2 * k}"/></g>`;
  const lbl = (x, y, t, c = '#6d8fae') =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${11 * k}" fill="${c}" font-weight="600">${t}</text>`;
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
