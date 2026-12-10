/* Local pencil-and-wash illustrations. No network, canvas loop or game-state RNG. */
(function (root) {
  'use strict';
  const ink = '#647364';
  const path = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const group = (x, y, scale, content) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
  const tree = (x, y, s = 1, pine = false) => group(x, y, s, pine
    ? path('M0 0V-53M-19-13-1-46 19-13ZM-15-29 0-61 16-29Z', '#a5b5a0') + path('M-6-11 3-17M0-33 7-29')
    : path('M0 1Q3-25-2-43M0-26-13-37M1-21 14-35') + path('M-17-19Q-34-27-21-39Q-29-53-11-56Q-6-72 8-59Q31-65 28-45Q41-27 20-22Q6-11-17-19Z', '#bcc9ac') + path('M-16-40q6-8 13-3M9-51q9-3 12 5'));
  const house = (x, y, s = 1, roof = '#ba927f') => group(x, y, s,
    path('M-24 0V-37L4-54 31-36V0Z', '#eee7d4') + path('M-31-35 3-60 38-36 31-31 3-49-23-29Z', roof) +
    path('M-17 0v-22h12V0M9-25h12v12H9ZM3-49V-3M-22-5H30M9-19h12M15-25v12M-7-49l9-6 13 9') +
    path('M-26 1h62', 'none', 'opacity=".35"'));
  const boat = (x, y, s = 1) => group(x, y, s,
    path('M-36 0Q0 9 41-2L25 13H-22Z', '#b9957e') + path('M0-2V-77M-27-8H29') +
    path('M-4-72Q-31-53-29-17H-4Z', '#ead8b3') + path('M3-61Q26-40 29-17H3Z', '#c5d0bd') + path('M-24-43h20M-28-25h24M3-32h21M3-48h11'));
  const wagon = (x = 0, y = 0, s = 1) => group(x, y, s,
    path('M-47-13V-47Q-43-69-17-69Q10-67 16-48V-13Z', '#e6dfc9') +
    path('M-41-15V-45Q-37-61-17-62Q4-60 9-44V-14M-27-62v47M-6-60v45M-46-33h62', 'none', 'opacity=".62"') +
    path('M-51-13H22L15 2H-45Z', '#a88c72') + path('M20-7 51-3M-44-5H15') +
    '<g fill="#f7f0dd"><circle cx="-33" cy="4" r="10"/><circle cx="7" cy="4" r="10"/></g>' +
    path('M-33-4v16m-8-8h16M7-4v16M-1 4h16') +
    path('M49-3 44-23 53-34 65-30 72-20 66-10 56-10 55 0M57-32l-1-12 6 12M65-30l4-11 2 14M46-23l-11 9M50 0l-3 15M62-10l5 25', '#c5b69b') +
    path('M-60 18Q0 22 78 18', 'none', 'opacity=".3"'));
  const mountains = (color, peaks) => path(`M260 181${peaks}L1000 205Z`, color);
  function scenery(city = 0) {
    let details = '', terrain = '';
    if (city === 0) {
      terrain = path('M0 216Q175 153 326 187T631 184T1000 177V300H0Z', '#d4debf') + path('M585 175Q473 214 575 233T627 300H1000V232Q756 268 671 218T744 176Z', '#b9d1d0') + path('M569 218q82-38 142-1l-2 14q-70-29-138 2Z', '#e5dac2') + path('M578 214v-16m25 9v-18m27 13v-17m27 17v-16m27 23v-18M576 198q55-25 110-6');
      details = house(554, 181, .8) + house(627, 170, 1.1) + house(693, 176, .65, '#8fa49b') + tree(772, 222, 1.2) + tree(460, 223, .95) +
        path('M778 149q-42-26-48 28m48-35q-20-35-41 6m46-10q38-19 39 30m-41-16q27-1 25 43m-67-29v29m-8-18v20m82-21-4 24', 'none', 'stroke="#9aaf8e" stroke-width="3"') + boat(854, 257, .48);
    } else if (city === 1) {
      terrain = path('M0 220Q210 175 375 197T698 182T1000 208V300H0Z', '#d9d8ad') + path('M351 291 556 194 618 193 484 300Z', '#eee1b9') + path('M676 192 817 300M722 191 917 300M765 195 994 282M519 199 335 270M481 201 302 247', 'none', 'stroke="#b4ad77" stroke-width="2"');
      details = house(769, 197, .9) + house(827, 209, .6) + group(608, 196, 1.1, path('M-21 0-14-74 13-74 23 0Z', '#eee5cf') + path('M-22-72 0-92 22-72Z', '#a98978') + path('M-6 0v-21H6V0M-2-68v-54H7v54M-2-68v54h9v-54M0-67h54v9H0M0-67h-54v9H0', '#c8bd99') + '<circle cy="-64" r="5" fill="#8c8d71"/>') + tree(881, 215, .7);
      for (let i = 0; i < 15; i++) details += group(475 + i * 27, 235 + (i % 3) * 13, .55, path('M0 9V-20M0-6q-13-4-11-13Q0-17 0-6M0-12q11-3 11-13Q0-24 0-12', '#c4b77d'));
    } else if (city === 2) {
      terrain = mountains('#c1cbbb', ' 440 59 486 108 564 17 667 137 735 85 854 190') + path('M489 100 564 17 612 81 569 63 545 84 533 65Z', '#eff0e3') + path('M0 238Q312 176 472 214T755 195T1000 219V300H0Z', '#c7d4b9');
      details = house(703, 230, .95, '#8f9b89') + house(762, 221, .7, '#8f9b89');
      for (const [x,y,s] of [[442,205,1.1],[484,224,1.2],[527,193,.85],[611,220,.75],[819,219,1.3],[867,245,1.1],[899,215,.9]]) details += tree(x,y,s,true);
      details += group(648, 246, 1, path('M-18-8 14-19 33-10 2 3Z', '#bba184') + path('M-18-8v10L1 13 33 1v-11M2 3v10') + '<ellipse cx="-7" cy="2" rx="5" ry="4" fill="none"/>');
    } else if (city === 3) {
      terrain = path('M0 229Q203 159 398 196Q536 94 733 191Q881 129 1000 185V300H0Z', '#e6d8b6') + path('M306 250Q571 167 782 231T1000 245V300H306Z', '#d9c69f') + path('M690 245Q774 215 858 242Q844 270 743 268Z', '#b3cebe');
      details = group(617, 206, 1, path('M-49 0v-46h30V0M-14 0v-66h40V0M36 0v-36h38V0', '#ede0c3') + path('M-16-66q22-40 44 0M-50-46q16-28 32 0M33-36q22-30 44 0', '#bca581') + path('M-2 0v-25q10-16 20 0V0M-38-28h9v12h-9M47-20h11v10H47'));
      for (const [x,y,s] of [[746,242,1],[827,230,.8],[788,212,.65]]) details += group(x,y,s,path('M0 0q-8-40 0-68', 'none', 'stroke-width="4"') + path('M0-64q-31-21-40 11M0-64q-18-35-34-19M0-64q25-34 37-11M0-64q32-12 42 17M0-64q-2-26 7-32','none','stroke="#8fa487" stroke-width="5"'));
    } else if (city === 4) {
      terrain = path('M0 217Q282 179 431 218L1000 204V300H0Z', '#c0d3d0') + path('M276 192 770 175 831 236 355 251Z', '#d5d7bd') + path('M374 239 863 222 869 235 374 253Z', '#c6b59a') + path('M400 251v24m47-25v22m45-23v22m48-25v23m48-25v20m48-23v19m48-24v23m48-23v22');
      details = house(539,218,.9,'#9caba2') + house(605,211,1.05,'#b99c92') + house(673,208,.8,'#9caba2') + group(749,198,.85,path('M-18 0v-91h36V0','#eee5ce') + path('M-32-88 0-110 32-88ZM-29-60 0-78 29-60ZM-28-31 0-49 28-31Z','#ac9a8a') + path('M-5 0v-18H5V0M-5-89v12M-5-59v12')) + boat(880,269,.95) + boat(465,278,.45);
    } else {
      terrain = mountains('#b1c6bd',' 411 109 473 168 548 69 617 157 700 39 777 159 856 89 1000 190') + path('M0 238Q308 190 449 217Q565 142 738 207Q832 179 1000 226V300H0Z','#aebfa2') + path('M420 231Q568 178 736 225M414 245Q570 193 751 240M406 261Q571 212 777 258M402 279Q602 230 811 277','none','stroke="#e3e6cb" stroke-width="7"') + path('M699 89q-16 83 26 127','none','stroke="#d1e0d6" stroke-width="10"');
      details = house(818,224,.8,'#8ca49a') + tree(878,232,.9) + tree(488,215,.65) + path('M368 169q153-20 279 0m-91-39q174-13 327 5M719 182q108-11 219 4','none','stroke="#edf0e4" stroke-width="13" opacity=".65"');
    }
    const sky = ['#e3e9df','#ece9d5','#e1e8e2','#f0e5cd','#e2eae3','#e1e8df'][city];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
      <defs><pattern id="grain-${city}" width="13" height="13" patternUnits="userSpaceOnUse"><path d="m1 3 2-1m6 7 1 1" stroke="#817d60" stroke-opacity=".12" stroke-width=".6"/></pattern><linearGradient id="fade-${city}"><stop stop-color="#f7f3e7"/><stop offset=".22" stop-color="#f7f3e7" stop-opacity=".93"/><stop offset=".38" stop-color="#f7f3e7" stop-opacity="0"/></linearGradient></defs>
      <path d="M0 0H1000V300H0Z" fill="${sky}" stroke="none"/><circle cx="812" cy="68" r="31" fill="#eee0b5" stroke="none"/>
      <g fill="none" stroke="#fffdf0" stroke-width="8" opacity=".7"><path class="scene-cloud" d="M502 62q21-13 39 0h52M696 39q20-10 34 0h34M856 109h53"/></g>
      ${path('M0 218Q172 136 301 169T524 142Q679 104 786 144T1000 123V300H0Z','#dbe2cf','stroke="none"')}${terrain}${details}
      ${path('M0 292Q240 208 408 262T691 300H0Z','#ece3c9','stroke="none"')}
      ${path('M297 282q104-10 186 9M367 272q35-4 76 3','none','stroke="#c4b99a" opacity=".7"')}
      <g class="scene-wagon">${wagon(418,265,.82)}</g>
      ${path('M731 76q5-8 11 0 5-8 11 0m19 15q4-6 9 0 4-6 9 0','none','opacity=".65"')}
      <path d="M0 0H1000V300H0Z" fill="url(#grain-${city})" stroke="none"/><path d="M0 0H1000V300H0Z" fill="url(#fade-${city})" stroke="none"/>
    </svg>`;
  }
  const goods = [
    path('M19 39Q13 26 18 21L24 17H38L44 23Q49 36 42 41Z','#dfcba1') + path('M23 18 20 12h20l-3 6M20 24q11 5 24 0M31 36V9M31 21q-10-3-8-10 9 2 8 10m0 6q9-2 9-10-9 2-9 10') + path('M31 15q9-2 9-10-9 2-9 10','#b5ba89'),
    path('M11 24 35 12 48 20 24 33Z','#c5af8c') + path('M11 24v10l13 9 24-11V20M24 33v10','#d9c49f') + '<ellipse cx="18" cy="32" rx="4" ry="5" fill="#eee0c1"/>' + path('M31 18 43 23M29 34l14-6M17 20 37 10 43 13'),
    path('M15 39 19 19 28 13 39 16 46 39Z','#dadcca') + path('M19 19q11 4 20-3M19 29l8-9 8 9 7-4M25 36l6-8 7 9','#f6f3df') + path('M21 12 28 5 34 13 29 18Z','#eef1e6') + path('M36 12 42 7 46 15 39 18Z','#f6f3df'),
    path('M16 23h26l-4 17H20Z','#a6baa2') + path('M42 25q12-1 8 9l-10 2M14 42h31M19 23q11 4 22 0') + path('M30 20Q13 17 18 6Q30 7 30 20M30 20Q31 5 43 7Q42 19 30 20','#bfcba6') + path('M30 20 22 11m8 9 8-8'),
    path('M14 14q13-8 26-2l7 7-7 22q-13-6-25 0l3-22Z','#c7b5b0') + path('M18 19q13-7 29 0M17 34q11-4 24 1M23 12l-2 23m15-22-5 22') + path('M14 14q0 11 13 8l3-6q-7 4-8-4','#e4d4c7'),
    path('M17 17q12-5 25 0l-2 23H19Z','#d5b99b') + path('M17 17 20 11h19l3 6M21 11V7h17v4M19 36q10 3 21 0') + path('m29 21 3 5 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1Z','#eee0b6')
  ];
  const ui = {
    market: 'M4 10h24L25 3H7ZM6 12v16h20V12M12 28V17h8v11M4 10q3 7 6 0 3 7 6 0 3 7 6 0 3 7 6 0',
    map: 'm3 7 9-4 9 4 8-4v22l-8 4-9-4-9 4ZM12 3v22M21 7v22',
    caravan: 'M3 21h23V10Q14-3 4 10v11M3 18h23M27 21h4M9 7v11m11-11v11M5 25a3 3 0 1 0 6 0 3 3 0 1 0-6 0m14 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    ledger: 'M7 3h20v26H7Q2 27 5 23V6Q5 3 7 3ZM7 23h20M11 9h11M11 14h9M11 19h6',
    guard: 'M16 3 28 8v8Q27 25 16 30 5 25 4 16V8ZM10 16l4 5 9-11',
    scout: 'M16 3v26M3 16h26M16 3l-6 17 6-4 6 4ZM16 29l-6-17 6 4 6-4Z',
    coin: 'M16 3a13 13 0 1 0 0 26 13 13 0 1 0 0-26M12 12h8v8h-8Z'
  };
  function symbol(name) { return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${ui[name] || ui.caravan}"/></svg>`; }
  function good(n) { return `<svg viewBox="0 0 60 48" aria-hidden="true" stroke="${ink}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" fill="none"><ellipse cx="30" cy="43" rx="20" ry="2" fill="#7b8066" opacity=".1" stroke="none"/>${goods[n]}</svg>`; }
  function mapDetails() {
    return `<g stroke="${ink}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${house(88,192,.45)}${tree(55,198,.45)}${house(166,67,.42)}${group(198,67,.4,path('M-10 0v-33H10V0','#ece1bd')+path('M-4-35v-24H4v24m-4 0h24v8H0m0-4v24H-8v-24m8 0h-24v-8H0','#c1b48b'))}${tree(310,26,.4,true)}${tree(338,30,.5,true)}${group(497,72,.5,path('M-18 0v-22H18V0M-20-22q20-29 40 0','#e3cfac'))}${boat(508,280,.5)}${house(457,238,.45,'#a7b7a7')}${house(270,255,.4)}${tree(246,258,.4)}${path('M160 136q30-13 50 0m-43 7q25-11 43 0m151 70q30-13 50 0m-43 7q25-11 43 0','none','stroke="#b1b98f"')}${wagon(105,263,.28)}</g>`;
  }
  root.CaravanArt = { scenery, good, symbol, mapDetails, wagon };
})(typeof globalThis !== 'undefined' ? globalThis : this);
