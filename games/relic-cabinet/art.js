(function (root) {
  'use strict';
  const colors = ['#8cc5bd','#daa253','#82b5cf','#b999c6','#90b674','#bd8a67'];
  // IDs are stable across the tray, the catalogue and saved cases.
  const shapes = Array.from({ length:30 }, (_, id) => './curio-' + id + '.webp');
  const glyphs = {
    wave: '<path d="M-16-6q8-10 16 0t16 0M-16 5q8-10 16 0t16 0"/>',
    leaf: '<path d="M-14 13Q-23-11 14-16 22 13-14 13Zm0 0L9-10m-16 15 1-13m7 7 10 0"/>',
    spiral: '<path d="M-17 10C-28-23 21-28 20 1c-1 23-34 19-30 1 3-12 20-7 16 2"/>',
    star: '<path d="m0-20 6 13 14 1-11 10 3 15L0 12-13 7l4-14-11-10 14-1Z"/>',
    eye: '<path d="M-22 0Q0-25 22 0 0 25-22 0Z"/><circle r="7"/>'
  };
  function item(id, extra = '') {
    return `<svg viewBox="0 0 122 122" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ${extra}>
      <ellipse cx="61" cy="111" rx="36" ry="4" fill="#795132" opacity=".15"/>
      <image href="${shapes[id]}" x="7" y="5" width="108" height="106" preserveAspectRatio="xMidYMax meet"/>
    </svg>`;
  }
  function glyph(mark) { return `<svg viewBox="-27 -27 54 54" aria-hidden="true"><g stroke="#566957" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${glyphs[mark]}</g></svg>`; }
  function portrait(kind) {
    const coats = ['#a6bdb7','#c5ab90','#bbc7d4','#b4c2a3','#c3b6c6','#cfbd95'];
    const hats = [
      '<path d="M14 26Q14 11 28 12Q40 6 55 15L56 27Z"/><path d="M15 23Q38 17 57 23L65 27Q51 31 15 28Z" fill="#507167"/>',
      '<path d="M15 26C13 3 52 3 54 22L54 27Z"/><path d="M14 21Q35 17 55 21L56 28L15 27Z" fill="#a4734e"/>',
      '<path d="M14 26L11 17Q37 1 57 19L55 26Z"/><path d="M14 23L56 21L65 26Q41 31 14 27Z" fill="#728a96"/><circle cx="38" cy="16" r="3" fill="#edc17d"/>',
      '<path d="M16 28L22 12Q40 6 52 14L57 28Z" fill="#e8c482"/><path d="M18 22H55V29H18Z"/><path d="M3 29Q32 20 70 28Q57 35 3 29Z" fill="#f3d99b"/>',
      '<circle cx="17" cy="20" r="11" fill="#755644"/><path d="M12 30Q19 1 46 13L54 25Q45 19 34 22L22 35Z" fill="#775b49"/>',
      '<path d="M14 24Q21 8 35 10Q52 9 56 24L55 30H15Z"/><path d="M13 21Q33 17 58 21V29Q34 26 13 29Z" fill="#be904b"/>'
    ];
    const hair=kind===1?'#948573':'#71503b';
    return `<svg viewBox="0 0 74 100" aria-hidden="true">
      <g stroke="#674e39" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 96L10 76Q12 66 29 62H47Q63 66 65 80L68 96Q37 99 6 96Z" fill="${coats[kind]}"/>
        <path d="M26 53L27 65L39 75L47 65L46 54" fill="#f0bc8f"/>
        <path d="M12 35Q10 10 40 13Q60 13 56 43L40 60L19 56Z" fill="${hair}"/>
        <path d="M22 39Q12 34 16 46Q18 51 23 50C29 67 55 66 56 48L60 45L57 41L55 27Q42 31 36 23Q33 32 25 33Z" fill="#f6d3ac"/>
        <path d="M28 35Q31 32 36 34M47 34Q50 32 53 34M38 53Q43 56 48 51M20 45L19 42M12 38Q15 29 21 28" fill="none"/>
        <g fill="#503e30" stroke="none"><ellipse cx="34" cy="40" rx="1.8" ry="2.4"/><ellipse cx="51" cy="40" rx="1.8" ry="2.4"/></g>
        <path d="M43 40L45 47H42" fill="none"/>
        <ellipse cx="30" cy="47" rx="5" ry="2.6" fill="#e39976" stroke="none" opacity=".57"/>
        <path d="M23 61L38 73L29 79L18 66ZM48 62L38 73L46 79L55 65Z" fill="#f6e4c0"/>
        <path d="M38 74V96M16 79L19 95M58 81L57 94M44 84H54V90Q49 93 44 90Z" fill="none"/>
        <g fill="${coats[kind]}">${hats[kind]}</g>
        ${kind===1 || kind===4?'<g fill="none"><circle cx="33" cy="41" r="7"/><circle cx="51" cy="41" r="7"/><path d="M40 40H44M26 40L20 38"/></g>':''}
      </g></svg>`;
  }
  const api = { item, glyph, portrait, shapes, colors };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.RelicArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
