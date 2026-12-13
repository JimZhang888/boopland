(function () {
  'use strict';
  const wrap = (body, box = '0 0 48 42') => '<svg viewBox="' + box + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  const icons = {
    cup: '<path fill="#f8f5e9" d="m13 8 23 1-3 27-17-1Z"/><path d="m11 8 27 1m-24 13 20 1"/>',
    ice: '<path fill="#dce6e4" d="m8 12 13-4 4 14-14 4Zm18 10 12-1 2 13-14 2Z"/><path d="m12 14 6-2m11 14 6-1"/>',
    espresso: '<path fill="#d5ddc9" d="M8 6h31v27H8Z"/><path d="M12 11h22v10H12Zm10 12v5m-8 7h20"/><path fill="#735841" d="M19 27h10l-2 8h-6Z"/><circle cx="29" cy="16" r="2"/>',
    water: '<path fill="#dce5e0" d="M15 13h19l4 22H12ZM16 13l3-7h10l3 7M12 19 5 15l7 14m23-10c12-4 12 11 3 10"/>',
    milk: '<path fill="#f6f3e4" d="m13 13 6-7h15v29H13Zm0 0h21M19 6l5 7v22"/><path fill="#b9c9ac" d="M14 20h9v10h-9m11-10h9v10h-9"/>',
    syrup: '<path fill="#dbc195" d="M17 15h14l3 6v15H14V21Zm3 0V8h8v7M21 8V4h14v4"/><path d="M17 25h14v6H17"/>',
    lid: '<path fill="#b5b9a4" d="m10 16 3-6h23l3 6 3 4v4H7v-4Zm0 0h29M18 13h11"/>'
  };
  function drawCup(cup, placement, id) {
    const has = item => cup.parts.includes(item);
    const body = 'M-32 9Q0 15 32 9L25 85Q0 93-25 85Z';
    const liquid = (has('espresso') ? 22 : 0) + (has('milk') || has('water') ? 37 : 0);
    const surface = 86 - liquid;
    const baseFill = has('milk') ? '#f5ebd4' : '#cbdad5';
    const coffeeFill = has('milk') ? '#c69e74' : '#88684e';
    const fill = has('espresso') ? coffeeFill : baseFill;
    let contents = '';
    if (liquid) {
      contents += '<path fill="' + fill + '" stroke="none" d="M-33 ' + surface + 'q33-4 67 0v85h-67Z"/>';
      contents += '<ellipse cx="0" cy="' + surface + '" rx="32" ry="3" fill="' + (has('espresso') ? '#d6ab78' : '#e4ece4') + '"/>';
    }
    if (has('syrup')) contents += '<path d="M-22 27q4 12 3 24t4 27m32-51q-5 10-3 26t-3 19" fill="none" stroke="#a87343" stroke-width="2.4"/>';
    if (has('ice')) {
      const y = Math.min(71, surface + 1);
      contents += '<g transform="translate(0 ' + y + ')" stroke="#92a9a4" fill="#e0ece7" fill-opacity=".87"><rect x="-20" y="-7" width="13" height="12" rx="2" transform="rotate(-12)"/><rect x="4" y="-6" width="13" height="12" rx="2" transform="rotate(10)"/></g>';
    }
    const steam = has('espresso') && !has('ice') && !has('lid') ? '<path d="M-7-3q-5-5 0-10t0-9m10 18q5-5 1-9" fill="none" stroke="#fff9e9" stroke-width="2.5"/>' : '';
    const lid = has('lid') ? '<path d="M-35 9l3-7q32-6 64 0l3 7v5q-34 7-70 0Z" fill="#91704e"/><path d="M-34 9q32 6 68 0m-63-6 11-1m32 1 8 0" fill="none" stroke="#e6cba3"/>' : '';
    return `<g transform="${placement}" stroke="#76674f" stroke-width="1.1">
      <ellipse cx="2" cy="88" rx="31" ry="4" fill="#af9267" opacity=".27" stroke="none"/>
      <defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
      <path fill="#fbf5e6" d="${body}"/><g clip-path="url(#${id})">${contents}</g>
      <path d="${body}" fill="url(#cup-wash)"/>
      <path d="M-27 19l2 17m3 31 1 12M-23 82q19 5 44 0" stroke="#fffdf2" opacity=".76" stroke-width="1.6"/>
      <path d="M-33 8v4q33 8 66 0V8" fill="#edddc1"/>
      <ellipse cy="8" rx="33" ry="4.8" fill="#fffaf0"/>
      <ellipse cy="8.4" rx="30" ry="3.1" fill="#dbc7a8" stroke="#ad9474" stroke-width=".7"/>
      <path d="M-30 41q30 5 60 0l-2 20q-27 5-56 0Z" fill="#eabb80"/>
      <path d="M-30 41q30 5 60 0l-2 20q-27 5-56 0Z" fill="url(#sleeve-ribs)" stroke="#96623f"/>
      <path d="M-28 43q26 5 56 .2" stroke="#ffedba"/><path d="M-25 45l1 14m48-14-1 13" stroke="#aa774d" stroke-dasharray="2 2"/>
      <g transform="rotate(32 0 53)">
        <ellipse cy="53" rx="5" ry="6.8" fill="#886144" stroke="#68462e"/>
        <path d="M0 47c-4 4 4 8 0 12" stroke="#f4ca8e" fill="none"/>
      </g>
      ${steam}${lid}</g>`;
  }

  function counter(cup, compact, parkedCups, brewing, book) {
    const scene = `<image href="workbench.webp" width="440" height="220"/>
      <defs>
        <linearGradient id="cup-wash" x1="0" y1="0" x2="1" y2=".05">
          <stop stop-color="#8a542b" stop-opacity=".14"/><stop offset=".26" stop-color="#ffefd0" stop-opacity=".16"/>
          <stop offset=".58" stop-color="#fff6dd" stop-opacity=".03"/><stop offset="1" stop-color="#82522d" stop-opacity=".21"/>
        </linearGradient>
        <pattern id="sleeve-ribs" patternUnits="userSpaceOnUse" width="3.4" height="8" patternTransform="rotate(-3)">
          <path d="M0 0V8" stroke="#9c663c" opacity=".45" stroke-width=".85"/>
        </pattern>
      </defs>`;
    const drink = cup ? drawCup(cup, 'translate(260 106)', 'cup-active') :
      '<g stroke="#a78d6c" opacity=".75" fill="none"><ellipse cx="260" cy="196" rx="32" ry="5" stroke-dasharray="3 3"/><path d="M256 194h8m-4-3v6"/></g>';
    const tray = parkedCups.map((parked, i) => drawCup(parked,
      'translate(' + (parkedCups.length === 1 ? 194 : 167 + i * 42) + ' 136) scale(.62)', 'cup-parked-' + i)).join('');
    const stream = brewing ? '<g><path class="coffee-stream" d="M69 140v11" stroke="#895f40" stroke-width="1.8"/><path fill="#faf1d9" stroke="#89785b" d="M63 152h14l-2 8H65Zm14 1q6-2 3 3l-4 1"/></g>' : '';
    const tokens = { pairs:'<path d="M0 0v-7m0 6-4-2" stroke="#7c9376"/><g fill="#faf0d6"><circle cy="-9" r="3"/><circle cx="-3" cy="-6" r="3"/><circle cx="3" cy="-6" r="3"/></g><circle cy="-7" r="2" fill="#d8af68"/>', rush:'<path fill="#b5cbd0" d="m-8-5 8 2 7-5-1 6 5-1-5 4-5 1-7-3Z"/>', gold:'<path d="m0-10 2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1Z" fill="#e2c98f"/>' };
    const keepsakes = Object.keys(tokens).map((route, row) => Array.from({length: book[route]}, (_, i) =>
      '<g transform="translate(' + (165 + i * 13 + row * 51) + ' 74)" stroke="#8c8d77" stroke-width=".9">' + tokens[route] + '</g>').join('')).join('');
    return wrap(scene + keepsakes + stream + tray + drink, compact ? '142 28 204 192' : '0 0 440 220');
  }
  window.CoffeeArt = { icon: key => wrap(icons[key]), counter };
})();
