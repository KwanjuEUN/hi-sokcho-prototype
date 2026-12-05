/**
 * 사진이 없는 장소에 쓰는 SVG 일러스트.
 */
let sid = 0;
/** 화면을 새로 그릴 때마다 SVG gradient id 를 0부터 다시 매긴다. */
export function resetSceneIds() {
  sid = 0;
}
export function scene(kind, v = 0) {
  const k = 's' + sid++;
  const sky = v ? ['#ffcf9e', '#ffe9d1'] : ['#8ec5f3', '#dcefff'];
  const sea = v ? '#4a78b8' : '#2f7fd0';
  const g = `<defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="320" height="200" fill="url(#${k})"/>`;
  const sun = v
    ? '<circle cx="250" cy="70" r="22" fill="#ffb15e"/>'
    : '<circle cx="262" cy="42" r="16" fill="#fff6c9"/>';
  const seaBand = (y = 120) =>
    `<rect y="${y}" width="320" height="${200 - y}" fill="${sea}"/><path d="M0 ${y + 14}q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#ffffff55" stroke-width="3" fill="none"/>`;
  const mtn =
    '<path d="M-10 128L60 70l40 32 50-48 70 74z" fill="#7fa58b"/><path d="M150 54l-18 18 14-2 10 8 8-10z" fill="#ffffffaa"/>';
  const S = {
    books: `<rect width="320" height="200" fill="#f6ead8"/>${[0, 1, 2].map((r) => `<rect x="20" y="${30 + r * 55}" width="280" height="6" fill="#8a5a33"/>` + [...Array(14)].map((_, i) => `<rect x="${24 + i * 20}" y="${r * 55 + (i % 3 ? 4 : 10)}" width="15" height="${26 - (i % 3 ? 0 : 6)}" fill="${['#d9534f', '#2b6bff', '#f0ad4e', '#5cb85c', '#6f42c1', '#20c997'][(i + r) % 6]}" rx="2"/>`).join('')).join('')}<rect x="120" y="150" width="80" height="50" fill="#b07a4a"/>`,
    cafe: `${g}${seaBand(110)}${sun}<rect x="0" y="0" width="320" height="200" fill="none" stroke="#5b4636" stroke-width="18"/><rect x="0" y="150" width="320" height="50" fill="#c99a6b"/><path d="M130 128h46v22a23 23 0 0 1-46 0z" fill="#fff"/><path d="M176 134h8a7 7 0 0 1 0 14h-8" stroke="#fff" stroke-width="5" fill="none"/><ellipse cx="153" cy="130" rx="21" ry="5" fill="#7b4a2b"/>`,
    dock: `${g}<path d="M0 120h320v80H0z" fill="#6aa6c9"/><rect x="30" y="60" width="110" height="64" fill="#e6d3b8"/><path d="M24 64l61-30 61 30z" fill="#9a4b3b"/><rect x="70" y="92" width="28" height="32" fill="#5a3d2b"/><path d="M190 140h90l-12 18h-66z" fill="#fff"/><rect x="228" y="112" width="4" height="30" fill="#555"/>`,
    pavilion: `${g}${seaBand(118)}${sun}<path d="M90 200l20-58 60-14 60 20 20 52z" fill="#5d5a55"/><rect x="138" y="96" width="44" height="34" fill="#c2463a"/><path d="M128 98l32-22 32 22z" fill="#3a3f47"/><rect x="142" y="104" width="6" height="26" fill="#2b2b2b"/><rect x="172" y="104" width="6" height="26" fill="#2b2b2b"/><path d="M60 200q40-30 80-6" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>`,
    lighthouse: `${g}${seaBand(130)}${mtn}<rect x="196" y="58" width="26" height="80" fill="#fff"/><rect x="196" y="78" width="26" height="12" fill="#d9534f"/><rect x="192" y="48" width="34" height="12" fill="#333"/><path d="M150 200l40-64h40l40 64z" fill="#6b6b6b"/>`,
    market: `<rect width="320" height="200" fill="#f2e6cf"/>${[0, 1, 2, 3].map((i) => `<path d="M${i * 80} 40h80l-6 34H${i * 80 + 6}z" fill="${['#d9534f', '#2b6bff', '#f0ad4e', '#20a36b'][i]}"/><path d="M${i * 80} 40h80" stroke="#fff" stroke-width="4" stroke-dasharray="10 10"/><rect x="${i * 80 + 10}" y="74" width="60" height="70" fill="#e7d2ae"/><circle cx="${i * 80 + 28}" cy="132" r="9" fill="#e8a43b"/><circle cx="${i * 80 + 50}" cy="130" r="9" fill="#c9562c"/>`).join('')}<rect y="144" width="320" height="56" fill="#cbb38f"/>`,
    ferry: `${g}<rect y="96" width="320" height="104" fill="#3d86c6"/><path d="M0 70h320" stroke="#444" stroke-width="3"/><rect x="104" y="118" width="120" height="26" fill="#9aa3ad"/><rect x="104" y="112" width="120" height="8" fill="#d9534f"/><path d="M150 112V70M180 112V70" stroke="#444" stroke-width="3"/><rect x="0" y="40" width="60" height="58" fill="#e7e2d6"/><rect x="262" y="34" width="58" height="64" fill="#e7e2d6"/>`,
    lake: `${g}${mtn}<rect y="120" width="320" height="80" fill="#5d9ec4"/><path d="M-10 120L60 160l40-24 50 36 70-52z" fill="#7fa58b" opacity=".35"/><rect x="246" y="58" width="12" height="62" fill="#d9d9d9"/><circle cx="252" cy="54" r="10" fill="#bfc6cf"/>`,
    beach: `${g}${seaBand(96)}${sun}<path d="M0 150q160-40 320 0v50H0z" fill="#f1dcae"/><path d="M90 92v68" stroke="#7a5a3a" stroke-width="3"/><path d="M50 98q40-30 80 0z" fill="#f05a5a"/><circle cx="230" cy="165" r="6" fill="#2b6bff"/>`,
    wheel: `${g}${seaBand(140)}<circle cx="170" cy="90" r="62" fill="none" stroke="#fff" stroke-width="5"/>${[
      ...Array(10),
    ]
      .map((_, i) => {
        const a = (i * Math.PI) / 5;
        return `<path d="M170 90L${170 + 62 * Math.cos(a)} ${90 + 62 * Math.sin(a)}" stroke="#ffffffaa" stroke-width="2"/><circle cx="${170 + 62 * Math.cos(a)}" cy="${90 + 62 * Math.sin(a)}" r="7" fill="${i % 2 ? '#2b6bff' : '#f0ad4e'}"/>`;
      })
      .join('')}<path d="M150 200l20-110 20 110" stroke="#fff" stroke-width="5" fill="none"/>`,
    boardwalk: `${g}${seaBand(100)}${sun}<path d="M-10 200L140 120h40L120 200z" fill="#b58a5e"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${120 - i * 22} ${124 + i * 13}h${44 + i * 2}" stroke="#8a6440" stroke-width="2"/>`).join('')}<path d="M240 200l40-70 50 0v70z" fill="#5d5a55"/>`,
    port: `${g}${seaBand(120)}${[0, 1, 2].map((i) => `<path d="M${40 + i * 90} 140h70l-12 16h-46z" fill="${['#fff', '#f05a5a', '#2b6bff'][i]}"/><rect x="${70 + i * 90}" y="104" width="3" height="36" fill="#555"/><path d="M${73 + i * 90} 106l22 26h-22z" fill="#fff"/>`).join('')}`,
    museum: `${g}<rect y="150" width="320" height="50" fill="#a8c49a"/><rect x="70" y="78" width="180" height="74" fill="#efe7da"/><path d="M60 80l100-40 100 40z" fill="#8c5c3c"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${86 + i * 34}" y="92" width="10" height="60" fill="#d8ccb8"/>`).join('')}`,
    mountain: `${g}<path d="M-10 200L80 60l50 60 60-90 140 170z" fill="#5f8a6c"/><path d="M190 30l-22 30 16-4 8 10 10-14z" fill="#fff"/><path d="M20 150L300 40" stroke="#333" stroke-width="2"/><rect x="150" y="88" width="24" height="20" rx="3" fill="#d9534f"/><path d="M162 88v-8" stroke="#333" stroke-width="2"/>`,
    food: `<rect width="320" height="200" fill="#e9dccb"/><ellipse cx="160" cy="118" rx="96" ry="52" fill="#fff"/><ellipse cx="160" cy="112" rx="74" ry="36" fill="#e8553e"/><path d="M110 104q50-24 100 0" stroke="#fff3" stroke-width="10" fill="none"/><circle cx="140" cy="104" r="9" fill="#f6d365"/><circle cx="178" cy="100" r="8" fill="#9ccf6b"/><path d="M262 40v120M276 40v120" stroke="#8a6440" stroke-width="5"/>`,
    pension: `${g}${seaBand(104)}${sun}<path d="M0 132q160-14 320 0v68H0z" fill="#e8d9b0"/><path d="M0 150q160-10 320 0v50H0z" fill="#9cc68a"/><rect x="70" y="70" width="150" height="70" fill="#fff"/><path d="M60 74l85-40 85 40z" fill="#2b6bff"/>${[0, 1, 2].map((i) => `<rect x="${86 + i * 44}" y="88" width="28" height="22" fill="#9fc6ef"/>`).join('')}<rect x="132" y="112" width="26" height="28" fill="#7b5a3a"/>`,
  };
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="시연용 일러스트">${S[kind] || S.beach}</svg>`;
}
