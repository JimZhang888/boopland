(function (root) {
  'use strict';
  const colors = ['#8cc5bd','#daa253','#82b5cf','#b999c6','#90b674','#bd8a67'];
  // IDs are stable across the tray, the catalogue and saved cases.
  const shapes = Array.from({ length:30 }, (_, id) => './curio-' + id + '.webp');
  const glyphs = {
    wave: '<path d="M-16-6q8-10 16 0t16 0M-16 5q8-10 16 0t16 0"/>',
    leaf: '<path d="M-14 13Q-23-11 14-16 22 13-14 13Zm0 0L9-10m-16 15 1-13m7 7 10 0"/>',
    spiral: '<path d="M-17 10C-28-23 21-28 20 1c-1 23-34 19-30 1 3-12 20-7 16 2"/>',
    star: '<path d="m0-20 6 13 14 1-11 10 3 15L0 12-13 19l4-15-11-10 14-1Z"/>',
    eye: '<path d="M-22 0Q0-25 22 0 0 25-22 0Z"/><circle r="7"/>'
  };
  function item(id, extra = '') {
    return `<svg viewBox="0 0 122 122" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ${extra}>
      <ellipse cx="61" cy="111" rx="36" ry="4" fill="#795132" opacity=".15"/>
      <image href="${shapes[id]}" x="7" y="5" width="108" height="106" preserveAspectRatio="xMidYMax meet"/>
    </svg>`;
  }
  function glyph(mark) { return `<svg viewBox="-27 -27 54 54" aria-hidden="true"><g stroke="#566957" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${glyphs[mark]}</g></svg>`; }
  function crest(family) {
    const shapes=[
      'M4 8h12q6 0 4-4t-5 1M3 13h14q5 0 4 4t-5 0M5 18h6',
      'M4 14v-3M8 17V7M12 21V3M16 18V6M20 15V9',
      'M3 21l6-13L21 3l-5 13ZM9 8l7 8M3 3l2 2M19 19l2 2',
      'M18 18Q6 20 8 4A10 10 0 1 0 20 18ZM17 4v8M13 8h8',
      'M4 20L20 4Q10 1 6 11l4-1-5 4ZM12 20h9',
      'M4 8q4-5 8 0t8 0M4 13q4-5 8 0t8 0M4 18q4-5 8 0t8 0'
    ];
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[family]}" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function pouch(bag, opened=false) {
    const cloth=['#8fb9ac','#dca873','#99b1c9','#c79688','#aabd85'][bag];
    return `<svg class="pouch" viewBox="0 0 110 112" aria-hidden="true">
      <ellipse cx="55" cy="101" rx="42" ry="6" fill="#8f633b" opacity=".18"/>
      <g stroke="#725841" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path fill="${cloth}" d="M40 31Q33 22 27 12Q28 6 42 10Q50 3 56 9Q69 5 71 12Q82 8 81 15L69 31C87 42 96 70 92 86Q88 103 70 101Q53 105 34 101C10 102 10 81 17 62Q23 44 40 31Z"/>
        <path fill="#5d4e3f" opacity=".15" stroke="none" d="M71 14L62 29Q77 44 69 62Q90 51 85 78Q81 98 24 97Q59 110 86 96Q100 84 88 54Q80 38 69 31L81 15ZM34 13L42 31L49 31Z"/>
        <path fill="#fff9de" opacity=".38" stroke="none" d="M26 72Q24 49 45 38L35 68L27 79ZM49 14L52 31L57 11ZM51 34Q58 35 53 52L47 62Z"/>
        <path fill="none" stroke-width="1" d="M38 15L44 27M61 14L59 24M69 16L65 24M44 35Q36 38 32 51M49 37L45 45M64 36L71 48M19 82L24 91M83 90L87 84"/>
        <path fill="none" stroke="#fff8db" stroke-dasharray="3 4" d="M23 63Q6 100 54 97Q99 97 85 67"/>
        <path fill="#e3b054" d="M38 27Q55 30 69 26Q73 27 71 33Q57 36 38 33Q35 32 38 27Z"/>
        <path fill="none" stroke-width="2.2" d="M65 31Q90 19 86 31Q85 38 67 31Q64 50 74 62M68 32Q81 40 83 52"/>
        <circle fill="#d48455" cx="67" cy="31" r="4"/><circle fill="#efc980" cx="74" cy="62" r="3"/><circle fill="#efc980" cx="83" cy="52" r="3"/>
        <path fill="#fff2ce" d="M34 59L64 53L70 83L39 88Z"/>
        <path fill="none" stroke-dasharray="2 2" stroke-width=".9" d="M37 61L62 56L67 81L41 85Z"/>
      </g>
      <text x="51" y="78" text-anchor="middle" transform="rotate(-10 51 71)" font-family="Georgia,serif" font-size="23" font-weight="bold" fill="#714633">${String.fromCharCode(65+bag)}</text>
      ${opened?'<path fill="none" d="M74 81l6 6 13-17" stroke="#375c42" stroke-width="5" stroke-linecap="round"/>':''}
    </svg>`;
  }
  function portrait(kind, mood='idle') {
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
        <path d="M28 35Q31 32 36 34M47 34Q50 32 53 34${mood==="good"?"M36 51Q42 60 49 51":mood==="bad"?"M38 55Q42 51 48 54":"M38 53Q43 56 48 51"}M20 45L19 42M12 38Q15 29 21 28" fill="none"/>
        <g class="blink" fill="#503e30" stroke="none"><ellipse cx="34" cy="40" rx="1.8" ry="2.4"/><ellipse cx="51" cy="40" rx="1.8" ry="2.4"/></g>
        <path d="M43 40L45 47H42" fill="none"/>
        <ellipse cx="30" cy="47" rx="5" ry="2.6" fill="#e39976" stroke="none" opacity=".57"/>
        <path d="M23 61L38 73L29 79L18 66ZM48 62L38 73L46 79L55 65Z" fill="#f6e4c0"/>
        <path d="M38 74V96M16 79L19 95M58 81L57 94M44 84H54V90Q49 93 44 90Z" fill="none"/>
        <path d="M18 35Q18 20 39 20Q35 31 26 32L23 43L21 36Z" fill="${hair}"/>
        <path d="M20 33Q21 27 29 25M23 37L26 30M41 23Q44 27 51 26M17 78L20 88M59 78L58 88" fill="none" stroke="#ffe8bf" stroke-width=".85"/>
        <path d="M11 72Q21 66 24 72L35 95L9 93Z" fill="#fff4cc" stroke="none" opacity=".25"/>
        <path d="M13 74L18 92M49 89H52M51 67L46 75" fill="none" stroke-width=".9" stroke-dasharray="2 2"/>
        <circle cx="39" cy="82" r="1.7" fill="#e5b051"/><circle cx="39" cy="91" r="1.7" fill="#e5b051"/>
        ${kind===1?'<path d="M23 51Q30 60 36 57Q45 61 55 53Q54 67 39 67Q28 66 23 51" fill="#c6b69c"/>':''}
        <g fill="${coats[kind]}">${hats[kind]}</g>
        <path fill="none" stroke="#fff0cb" stroke-width=".9" d="M23 18Q30 12 37 13M23 20L28 17"/>
        ${kind===3?'<path d="M17 22Q12 9 7 12Q3 18 17 22Q16 11 22 11Q27 16 17 22" fill="#c37760"/>':''}
        ${kind===5?'<path d="M29 74L34 97H43L47 74L38 78Z" fill="#4c7976"/><path d="M30 75L38 81L46 75" fill="none" stroke="#f4ebce"/>':''}
        ${kind===2?'<path d="M17 66L49 96H56L23 64Z" fill="#9d6644"/><path d="M23 68L51 94" stroke="#f5ddbb" fill="none" stroke-dasharray="2 3"/>':''}
        ${kind===1 || kind===4?'<g fill="none"><circle cx="33" cy="41" r="7"/><circle cx="51" cy="41" r="7"/><path d="M40 40H44M26 40L20 38"/></g>':''}
      </g></svg>`;
  }
  const api = { item, glyph, crest, pouch, portrait, shapes, colors };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.RelicArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
