(() => {
  'use strict';
  // The counter is drawn at 440 × 220. Anchor drinks at their bases on the maple slab.
  function drawCup(cup, x, scale, order, active) {
    const has = item => cup.parts.includes(item);
    const level = 83 - (has('espresso') ? 23 : 0) - (has('milk') || has('water') ? 37 : 0);
    const fill = has('espresso') ? (has('milk') ? '#bc8250' : '#704426') : has('milk') ? '#ffefd0' : '#bad5da';
    const top = has('espresso') ? '#e2a660' : '#f7f5e9';
    const ice = has('ice') ? `<g transform="translate(0 ${Math.min(70, level)})" stroke="#87a5aa" fill="#def3f6" fill-opacity=".90">
      <path d="m-23-6 13-3 3 12-13 4Zm16 6 12-4 5 12-13 3ZM8-9l14 2-2 12-12-2Z"/>
      <path d="m-20-4 7-2M11-6l8 1M-3 1l6-2" stroke="white" stroke-width="2"/></g>` : '';
    const caramel = has('syrup') ? '<path d="M-27 24q8 4 7 18t6 33m38-47q-8 6-7 25t-6 28" stroke="#b36a22" stroke-width="3" opacity=".78"/>' : '';
    const steam = has('espresso') && !has('ice') && !has('lid') ?
      '<path class="steam" d="M-8-3c10-12-9-10 0-24M5-6c9-9-6-11 1-17" stroke="#ba8855" stroke-width="2" opacity=".7"/>' : '';
    const lid = has('lid') ? `<path d="M-35 9l4-9q31-7 62 0l4 9v5q-34 7-70 0Z" fill="#795039"/>
      <path d="M-34 9q32 6 68 0m-63-8q20-4 44-2M-28 4l17 1" stroke="#d7ad81"/>` : '';
    return `<g transform="translate(${x} 201) scale(${scale}) translate(0 -88)" stroke="#785438" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" fill="none">
      <ellipse cy="88" rx="35" ry="5" fill="#814a20" opacity=".24" stroke="none"/>
      <path fill="#fffaea" d="M-32 9Q0 15 32 9L25 85Q0 93-25 85Z"/>
      <g clip-path="url(#tumbler)">
        ${level < 83 ? `<path fill="${fill}" stroke="none" d="M-33 ${level}h66v85h-66Z"/><ellipse cy="${level}" rx="32" ry="4" fill="${top}" stroke="none"/>` : ''}
        ${caramel}${ice}
      </g>
      <path fill="url(#wash)" d="M-32 9Q0 15 32 9L25 85Q0 93-25 85Z"/>
      <path d="M-27 19l2 15m3 36 1 9M-23 82q19 5 44 0" stroke="#fffdf2" opacity=".72" stroke-width="2"/>
      <path d="M-33 8v4q33 8 66 0V8" fill="#edddc1"/>
      <ellipse cy="8" rx="33" ry="5.4" fill="#fffaf0"/>
      <ellipse cy="8.4" rx="30" ry="3.3" fill="#dfc6a0" stroke="#ad9474" stroke-width=".7"/>
      <path d="M-31 36q30 5 62 0l-2 28q-30 6-58 0Z" fill="url(#ribs)"/>
      <path d="M-29 38q26 5 58 0" stroke="#ffe7bb"/>
      <path d="M-26 41l1 19m51-19-1 19" stroke="#a07650" stroke-dasharray="2 2"/>
      <ellipse cy="52" rx="18" ry="12" fill="${active ? '#526b50' : '#855735'}" stroke="#fff2ca"/>
      <text x="0" y="57" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="white" stroke="none" text-anchor="middle">${order ? '#' + order : '·'}</text>
      ${steam}${lid}</g>`;
  }

  function counter(cup, selected, parked, brewing) {
    const active = cup ? drawCup(cup, 292, 1.58, selected, true) :
      '<g stroke="#99754e" stroke-width="2" fill="none"><path stroke-dasharray="5 5" d="M252 96q40 9 80 0l-9 98q-30 9-62 0Z"/><ellipse cx="292" cy="96" rx="40" ry="7" stroke-dasharray="5 5"/><g transform="translate(292 146) rotate(35)"><ellipse rx="10" ry="15"/><path d="M0-15C-10-5 10 4 0 15"/></g></g>';
    const tray = parked.map((order, i) => drawCup(order.parked, i ? 292 : 200, 1.08, order.id, false)).join('');
    const stream = brewing ? `<g stroke="#70432c"><path class="coffee-stream" d="M72 126v17m16-17v17" stroke-width="2"/>
      <path fill="#ffefd6" d="M65 142h30l-4 16q-11 6-22 0Zm29 2q12-2 6 7l-8 2"/><ellipse cx="80" cy="142" rx="15" ry="2" fill="#945b34"/></g>` : '';
    return `<svg viewBox="0 0 440 220" aria-hidden="true">
      <defs>
        <clipPath id="tumbler"><path d="M-32 9Q0 15 32 9L25 85Q0 93-25 85Z"/></clipPath>
        <linearGradient id="wash" x2="1" y2=".05">
          <stop stop-color="#6a3b16" stop-opacity=".25"/><stop offset=".26" stop-color="#ffefd0" stop-opacity=".16"/>
          <stop offset=".58" stop-color="#fff6dd" stop-opacity=".03"/><stop offset="1" stop-color="#82522d" stop-opacity=".31"/>
        </linearGradient>
        <pattern id="ribs" patternUnits="userSpaceOnUse" width="3.4" height="8" patternTransform="rotate(-3)">
          <rect width="3.5" height="8" fill="#ecc087"/><path d="M0 0V8" stroke="#9c663c" opacity=".5"/>
        </pattern>
      </defs>
      <image href="counter.webp" width="440" height="220"/>
      ${stream}${tray}${parked.length < 2 ? active : ''}
    </svg>`;
  }
  const icon = key => '<i class="drawing ' + key + '" aria-hidden="true"></i>';
  function keepsakes(book) {
    const badges = {
      pairs: '<path fill="#fff7d1" d="M9 7C3 1 0 11 6 11c-5 6 5 9 5 3 5 6 11-2 5-4 6-6-3-9-4-4-1-6-8-4-3 1Z"/><circle cx="11" cy="10" r="2" fill="#da9639"/>',
      rush: '<path fill="#a6c9d4" d="M1 7l9 3 7-6-1 5 5-1-5 5-6 2-6-2Z"/>',
      gold: '<path fill="#edbf60" d="m11 2 3 6 6 1-5 5 1 6-5-3-6 3 1-6-5-5 7-1Z"/>'
    };
    return Object.entries(badges).map(([key, shape]) =>
      ('<svg viewBox="0 0 22 22" stroke="#9c7046">' + shape + '</svg>').repeat(book[key])).join('');
  }
  window.CoffeeArt = { icon, counter, keepsakes };
})();
