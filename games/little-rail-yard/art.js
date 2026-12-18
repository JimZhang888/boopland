'use strict';
const LineArt = (function() {
  const colors=['#e67f64','#77aeca','#efbc5c','#b49bc2','#57968a'];
  const dark=['#974c38','#466988','#a16b28','#785487','#3d6659'];
  const icons=[
    `<path d="M0 -11C-21 -22 -23 5 -11 14Q-6 18 0 15Q7 18 12 13C23 0 18 -20 0 -11Z" fill="#fff5d9"/>
     <path d="M0 -10Q1 -16 -4 -20M1 -13Q4 -23 13 -21Q12 -13 1 -13" fill="#aac278"/><path d="M-11 -3l2 -3" stroke="#ec9778" stroke-width="3"/>`,
    `<path d="M0 -19C-4 -11 -16 -2 -15 7C-14 23 14 23 15 7C16 -2 4 -12 0 -19Z" fill="#ebf8fb"/><path d="M-9 5q-1 5 4 7" fill="none" stroke-width="3.5" stroke="#87bdd2"/>`,
    `<path d="M0 -20L6 -7 20 -5 10 5 12 19 0 12 -12 18 -10 5 -20 -5 -6 -7Z" fill="#fff9d8"/>`,
    `<path d="M-19 -12L18 -13 19 13 -18 14Z" fill="#fff8dc"/><path d="M-17 12L0 -2 18 11M-18 -11L0 4 18 -12" fill="#fff9ee"/>`
  ];
  const chassis=`<g stroke="#534636" stroke-width="2">
   <ellipse cx="-2" cy="4" rx="39" ry="42" fill="#775338" opacity=".14" stroke="none"/>
   <path d="M-5 -49H5V50H-5Z" fill="#6e624f"/>
   <rect x="-29" y="-35" width="58" height="70" rx="7" fill="#8c745f"/>
   ${[-1,1].map(x=>[-1,1].map(y=>`<g transform="scale(${x} ${y})"><rect x="24" y="14" rx="3" width="12" height="16" fill="#554d44"/>
    <path d="M31 17v9" stroke="#b1a787"/><path d="M8 36h10v7H8Z" fill="#a6865c"/></g>`).join('')).join('')}
   </g>`;
  const defs=`<defs><linearGradient id="wash" x1="0" x2="1" y1="0" y2=".35">
   <stop stop-color="#613528" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".03"/><stop offset=".79" stop-color="#fff9d3" stop-opacity=".25"/><stop offset="1" stop-color="#854720" stop-opacity=".12"/></linearGradient>
   ${icons.map((icon,i)=>`<g id="cargo${'abcd'[i]}" stroke="${dark[i]}" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">
   ${chassis}
   <rect x="-32" y="-39" width="64" height="78" rx="${i===1?29:8}" fill="${colors[i]}"/>
   <rect x="-32" y="-39" width="64" height="78" rx="${i===1?29:8}" fill="url(#wash)"/>
   ${i===1?`<path d="M-30 -18H30M-31 18H31" stroke-width="4"/><path d="M-30 -19H30M-30 17H30" stroke-width="2" stroke="#ddd8c4"/>`:
   `<path fill="none" d="M-27 -28L26 -29 27 27 -27 29ZM-25 -36h49M-25 34H24" opacity=".7"/>
    <path stroke="#fff6df" opacity=".7" d="M-22 -26h46v47M23 32H8" fill="none"/>
    <path d="M-23 -23L22 21M24 -23L-22 23" opacity=".4" stroke-width="3"/>`}
   <path d="M-24 22l4 4m-4 -10l8 9m-2 -4l4 4" stroke-width="1" opacity=".55"/>
   <path d="M20 -22L23 -17M24 -13v4" stroke="#fff5e5" stroke-width="3" opacity=".6"/>
   ${icon}</g>`).join('')}
   <g id="cargol" stroke="#50483a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    ${chassis}
    <path fill="#bc6248" d="M-26 -30L-20 -47Q0 -53 20 -47L26 -30Z"/>
    <path d="M-12 -45l-2 7M-5 -45v7M5 -45v7M12 -45l2 7"/>
    <rect x="-21" y="-38" width="42" height="57" rx="11" fill="#599b88"/>
    <rect x="-21" y="-38" width="42" height="55" rx="11" fill="url(#wash)"/>
    <rect x="-25" y="-14" width="50" height="7" rx="3" fill="#ecc06f"/>
    <path fill="#ce9f5c" d="M-30 -29H-23V5H-30ZM23 -29H30V5H23Z"/>
    <path d="M-27 -26V-4M26 -26V-3" stroke="#fff6d5" stroke-width="2"/>
    <circle cy="-26" r="16" fill="#4b6961"/><circle cy="-26" r="11" fill="#3b4340"/>
    <path d="M-7 -31q7 -8 15 1" fill="none" stroke="#bfcac0"/>
    <circle cy="1" r="8" fill="#f1bd5e"/><circle cx="2" cy="-2" r="3" fill="#fff9db" stroke="none"/>
    <path d="M-34 9Q0 4 34 9L35 39Q2 43 -35 39Z" fill="#3d7365"/>
    <path d="M-35 8Q0 4 35 8L36 14H-36Z" fill="#ecb267"/>
    <path d="M-28 20h20v13h-20ZM8 20H28V33H8Z" fill="#f8e5a5"/>
    <path d="M-23 28l6 -5M14 29l7 -6" stroke="#fffdf5"/>
    <path d="M-30 38H31" stroke="#9bc3a7"/>
   </g>
  </defs>`;
  return {defs};
})();
if(typeof module!=='undefined')module.exports=LineArt;
