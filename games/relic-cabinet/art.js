(function (root) {
  'use strict';
  const colors = ['#8cc5bd','#daa253','#82b5cf','#b999c6','#90b674','#bd8a67'];
  const shapes = [
    '<path d="M59 16 62 107M51 28l19 2M49 93l23-1"/><path d="M60 30C29 49 34 77 61 92c27-17 29-46-1-62Z"/><path d="m43 48 34 7m-38 2 41 9m-39 0 35 9m-32 1 26 8" fill="none"/><path d="M62 104q25-1 23-22" fill="none"/>',
    '<path d="M46 28q-1-23 15-22 17 3 13 23" fill="none"/><path d="m38 30 46-1-5 12-34 1Z"/><path d="m44 42-6 49 46 2-8-52Z"/><path d="m40 93-6 12 53-1-5-11Z"/><path d="M55 45v43m13-42 2 42"/><path d="M61 48q-24 23 0 32 20-7 0-32Z" fill="#f4c57d"/>',
    '<path d="M27 94 26 46C23 1 94 -4 95 44L94 95Z" fill="#c8dfd4"/><path d="M33 43Q36 18 53 17M33 52v24m54-12 1 17" fill="none" stroke="#fffbe5" stroke-width="3"/><path d="M60 96Q66 64 54 34" fill="none"/><g fill="#7f995e" stroke-width="1.25"><path d="M56 41Q43 34 50 23Q61 25 56 41M59 54Q41 54 40 39Q56 40 59 54M60 61Q62 38 78 33Q79 51 60 61M61 70Q41 71 40 55Q56 57 61 70M62 75Q67 55 84 55Q80 72 62 75M61 86Q42 87 38 72Q54 73 61 86M61 89Q69 71 83 73Q80 85 61 89"/></g><path d="M22 94Q60 91 99 94L102 102Q61 109 20 103Z" fill="#bf9053"/><path d="M26 97H94M45 100h33" stroke="#ffdc95" fill="none"/>',
    '<path d="M21 51q-9-23 14-25 7-20 26-6 27-14 28 11 22 7 12 23Z"/><path d="M23 54v39h7V58h7v43h7V58h7v39h7V58h8v44h7V58h7v38h7V58h8v32h7V53"/><path d="m28 43 59-1m-50-7 12-2m21 0 15 1" fill="none"/>',
    '<path d="M91 30C73 9 32 26 24 56c-12 45 48 55 68 26 17-25-17-51-36-28-13 16 9 29 17 15 4-8-8-13-11-6"/><path d="M91 30q14 12 10 34M32 52q9-18 29-20m-34 29q-3 17 9 24m5 4 13 6" fill="none"/><path d="m84 24 17-6-3 20" fill="#eab583"/>',
    '<path d="M52 22a9 9 0 1 1 18 0v10H52Z"/><path d="M42 41q19-20 38 0l6 38 13 12H23l14-12Z"/><ellipse cx="61" cy="93" rx="38" ry="7"/><path d="M55 99q6 15 13 0M44 52l-4 24m38-27 4 30" fill="none"/>',
    '<path d="M29 35h55l-6 49q-20 17-43-1Z"/><ellipse cx="56" cy="34" rx="27" ry="8"/><path d="M84 44q31-5 17 24-6 11-20 6" fill="none"/><path d="M30 94q26 12 55-1m-62 7q33 14 70-1M45 43l-2 31" fill="none"/>',
    '<path d="M22 20q26 1 37 23L45 61l-13-6-6 24q20 10 46-5l-3-13 18-8 15 36q-52 38-91 7L19 48l23-5Z"/><path d="m16 88 10 6m25-42-13-3m43 32 11-5M22 20l20 23" fill="none"/>',
    '<path d="M25 41h73v46q-35 22-73-1Z"/><ellipse cx="61" cy="40" rx="37" ry="16" fill="#eadfc7"/><path d="m27 48 13 42 10-37 12 42 11-42 13 35 10-39M26 86q32 20 72 1M27 17l55 49m15-47L42 65" fill="none"/><circle cx="24" cy="14" r="5"/><circle cx="101" cy="15" r="5"/>',
    '<path d="m31 104 8-5 52-82-8-5Z"/><path d="m46 87 9 5m0-18 10 5m0-20 10 6m-1-20 10 6m-1-20 9 6"/><g fill="#554234"><circle cx="48" cy="83" r="2"/><circle cx="57" cy="69" r="2"/><circle cx="66" cy="54" r="2"/><circle cx="76" cy="39" r="2"/></g><path d="m32 103-9 3m8-5-6 0"/>',
    '<circle cx="61" cy="59" r="39"/><circle cx="61" cy="59" r="31" fill="#f3ecda"/><path d="m61 30 8 30-18 28 3-30Z" fill="#9b7162"/><path d="m61 17-4-9 10-1 1 10M61 28v7m0 48v8m-31-31h7m48 0h8M34 36l5 4m44 40 5 5M34 82l5-5m45-39 6-4" fill="none"/><circle cx="61" cy="59" r="4"/>',
    '<path d="m53 56 9 2-3 52H44l1-12h8v-9h-9l1-9h10Z"/><path d="M59 15 81 36 60 60 35 38Z"/><path d="m58 25 11 12-11 12-12-12Z" fill="#f6efdd"/><path d="m62 63-1 12"/>',
    '<path d="M35 31h52v59H35Z"/><ellipse cx="61" cy="29" rx="35" ry="11"/><ellipse cx="61" cy="92" rx="35" ry="11"/><path d="m35 40 50 7-50 2 50 9-50 2 50 8-50 2 50 8M61 18v-8m0 93v8" fill="none"/><path d="M85 68q22-7 23 15t-17 21" fill="none"/>',
    '<path d="M47 41q13-24 28 0l12 33q-5 31-27 31-25-1-26-29Z"/><path d="M60 43v59m-16-46 16 12 19-13M45 50 23 38l-7 10m20 21L12 65v13m24 9-16 10 4 10m50-57 23-14 10 11M85 68l22-5v15m-23 10 16 10-3 9" fill="none"/><path d="M50 30q-7-24-15-17m36 17q6-23 16-19" fill="none"/>',
    '<path d="m36 80 56-65-20 46-20 26Z"/><path d="m72 82-44-67 11 44 21 27Z"/><ellipse cx="35" cy="91" rx="13" ry="17"/><ellipse cx="76" cy="93" rx="13" ry="17"/><circle cx="55" cy="69" r="4" fill="#f5edd6"/><ellipse cx="35" cy="91" rx="6" ry="9" fill="#f5edd6"/><ellipse cx="76" cy="93" rx="6" ry="9" fill="#f5edd6"/>',
    '<path d="M22 62q38-27 78-1L86 91H34Z"/><path d="M29 58V26q-8-11-13 0m7 0h40q23 1 24 27" fill="none"/><path d="M18 99q44 23 85-1M37 88l-8 12m57-10 7 12" fill="none"/><path d="M34 59q24-14 49-1l-9 15H43Z" fill="#e6d8c1"/><path d="m38 31 3 15m13-16 2 14m14-9 3 10" fill="none"/>',
    '<path d="M34 95 39 37q21-31 42 0l7 58Z"/><ellipse cx="60" cy="96" rx="29" ry="9"/><path d="M69 30q-22 15 1 29-31 2-26-22" fill="#ebca85"/><g fill="#667266"><circle cx="46" cy="68" r="1.5"/><circle cx="58" cy="68" r="1.5"/><circle cx="72" cy="68" r="1.5"/><circle cx="44" cy="80" r="1.5"/><circle cx="57" cy="80" r="1.5"/><circle cx="73" cy="80" r="1.5"/></g>',
    '<path d="M61 42Q37 8 16 31l8 41q16 8 35 27l20-14 18-11 9-42Q83 9 61 42Z"/><path d="m27 47 21 7-11 13Z" fill="#f4eddf"/><path d="m74 54 22-7-10 21Z" fill="#f4eddf"/><path d="m61 45-5 33 9-1m-4-33 1-19m-8-7 8 9 8-10M27 77l-12 9m82-9 12 8" fill="none"/>',
    '<path d="M25 51q10-30 33-27 42-5 47 41 1 29-44 32-44 2-44-21Z"/><path d="M32 49q16-19 39-14M29 83q29 12 59-3m-55-7 6-3m43-13 7 2" fill="none"/><path d="M48 48q-9 8 0 15m22-15q-9 8 0 15" fill="none"/>',
    '<path d="M34 54q-8 38 27 56 36-19 26-56Z"/><path d="M25 53q5-27 35-29 30 2 37 29l-6 9-61-1Z"/><path d="M56 25q-2-15 12-20l6 5q-11 3-9 16M33 40l47 14M45 30l45 14M34 54l33-24M52 57l31-23" fill="none"/>',
    '<circle cx="58" cy="48" r="31"/><circle cx="58" cy="48" r="23" fill="#dce4dc"/><path d="m78 72 21 25q3 12-8 10L70 79Z"/><path d="M46 29q-14 8-9 20m7-22 7-2M45 65l20-31" fill="none"/>',
    '<path d="m24 42 60-21 21 62-60 23Z" fill="#e5d9be"/><path d="m26 44 42 21 16-40M45 104l14-34m42 12L75 67" fill="none"/><path d="M54 68q-22-23-8-37 25-7 23 17Z"/><path d="M55 67q0-24 8-27m-3-3q-3-17 15-21" fill="none"/>',
    '<path d="M61 19q9 17 27 11 0 22 17 32-20 8-18 29-19-4-27 14-8-19-28-14 2-22-17-30 19-9 17-30 20 6 29-12Z"/><ellipse cx="61" cy="61" rx="25" ry="22" fill="#eee3cc"/><path d="M46 57q15-8 29-1m-30 11 31-2M30 92l-9 17m12-13 54-62" fill="none"/>',
    '<path d="M63 25q-14-10-20 9-4 14-19 30-19 43 35 45 55 0 37-41L78 42q-2-17-15-17Z"/><path d="M63 24q-4-13 6-20m-5 9q18-11 29 2-16 13-29-2Z" fill="#b5c6a4"/><path d="M45 43h31L64 65l14 25H42l13-25Z" fill="#f1e7cb"/><path d="M49 87h22l-10-17Z" fill="#c5a976"/>',
    '<path d="M24 105Q47 38 93 14 113 52 67 75l-20-1-5 18Z"/><path d="M25 104 89 25M53 62l19-1m-13-8 21-4m-11-10 20-5m-42 43 6-23m6 10 2-24m9 12 2-25" fill="none"/><path d="m19 106 14 1"/>',
    '<circle cx="61" cy="62" r="34"/><circle cx="61" cy="62" r="25" fill="#ede5ce"/><circle cx="61" cy="62" r="8"/><path d="M61 17v34m0 22v34M16 62h34m23 0h34M29 30l24 24m16 16 24 24M29 94l24-24m16-16 24-24" fill="none" stroke-width="5"/><path d="m48 24 6-8 14 1 4 8"/>',
    '<path d="M47 21H75V40C100 54 111 101 86 107Q62 114 32 107C9 101 23 50 47 40Z" fill="#cbdfd2"/><path d="M47 18 45 7Q62 4 77 7L74 18Z" fill="#d9a468"/><path d="M43 17H78Q83 20 78 24H43Q38 21 43 17Z"/><path d="M30 74Q31 57 47 48M31 89V83M53 29v6" stroke="#fffef7" stroke-width="4" fill="none"/><g stroke="#476579" stroke-width="3.6" fill="none"><circle cx="61" cy="55" r="5"/><path d="M61 60V92M48 66H74M42 78Q61 105 80 78M42 86V78L49 80M73 80L80 78V86"/></g>',
    '<path d="M50 52q-26-16-14-36 17-17 34 1 13 17-5 33l8 53q-3 12-13 5Z"/><path d="M42 31q9-9 20 0m-19 7q8-7 17-1m-5 25 7 39" fill="none"/>',
    '<path d="M61 22q-28-29-41 3-8 19 15 30m27-33q24-26 38-5 14 21-8 35" fill="none"/><path d="M48 32h25v14H48Z"/><path d="M61 43 100 75 64 110 23 78Z"/><path d="m35 79 14 15h28l13-16Z" fill="#e8d9ba"/><path d="M61 57v22m0-20 18 17H61M41 101l40-1" fill="none"/>',
    '<path d="m24 34 40-19 39 21-1 53-41 22-38-23Z"/><path d="m24 34 38 23 41-21M62 57v53" fill="none"/><path d="m31 52 22 13m-22-4 22 13m-22 1 22 13m18-22 24-13m-24 25 24-13m-24 26 24-14" fill="none"/><path d="m43 34 20-9 20 11-20 10Z" fill="#e9dfc8"/>'
  ];
  const glyphs = {
    wave: '<path d="M-16-6q8-10 16 0t16 0M-16 5q8-10 16 0t16 0"/>',
    leaf: '<path d="M-14 13Q-23-11 14-16 22 13-14 13Zm0 0L9-10m-16 15 1-13m7 7 10 0"/>',
    spiral: '<path d="M-17 10C-28-23 21-28 20 1c-1 23-34 19-30 1 3-12 20-7 16 2"/>',
    star: '<path d="m0-20 6 13 14 1-11 10 3 15L0 12-13 7l4-14-11-10 14-1Z"/>',
    eye: '<path d="M-22 0Q0-25 22 0 0 25-22 0Z"/><circle r="7"/>'
  };
  let washId = 0;
  function item(id, extra = '') {
    const shape = shapes[id] || '';
    const tint = colors[Math.floor(id / 5)];
    // Each tray, register and desk SVG needs its own paint reference.
    const wash = 'relic-wash-' + ++washId;
    return `<svg viewBox="0 0 122 122" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ${extra}>
      <defs>
        <linearGradient id="${wash}" x1="8%" y1="16%" x2="89%" y2="84%">
          <stop stop-color="#f9e5b5"/><stop offset=".32" stop-color="${tint}"/>
          <stop offset=".72" stop-color="${tint}"/><stop offset="1" stop-color="#98815b"/>
        </linearGradient>
      </defs>
      <ellipse cx="59" cy="111" rx="39" ry="4" fill="#765e39" opacity=".16"/>
      <g fill="url(#${wash})" stroke="#644f37" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shape}</g>
      <g class="pencil-echo" pointer-events="none" transform="translate(-.7 -.8)" opacity=".36">${shape}</g>
      <path d="M12 115h18m64 2h13M15 112l5-1m81 3 7-1m-45 2 12-.6" stroke="#a4a48d" stroke-linecap="round" stroke-width=".8"/>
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
