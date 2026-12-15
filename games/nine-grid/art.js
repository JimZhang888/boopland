(() => {
  'use strict';
  // Painted in layers so the travelling companions keep distinct silhouettes
  // even on the smallest map. Keep the stitching and hatching light at board scale.
  function companion(herb) {
    const coat = herb ? '#c08a73' : '#708c9c', trim = herb ? '#f0bd87' : '#b4c8c6';
    return `<g stroke="#644d3a" stroke-width="1.25">
      <ellipse cx="50" cy="94" rx="31" ry="3.3" stroke="none" fill="#866742" opacity=".17"/>
      <path fill="#ab8155" d="M27 44q-13-2-14 18l2 12 15 4 10-26Z"/>
      <path fill="#ddb47a" d="M21 44q-8-1-10 11l1 7 15 1 6-16Zm-7 21 11 1-2 8-8-2z"/><path d="m17 55-2 10h5l1-10z" fill="#9e724e"/>
      <path d="M33 74l2 15 11-1 3-9 6 10 11-1-1-15Z" fill="#f3dfbb"/>
      <path d="m34 85 11 1q8 6 2 7-7 2-14-1zM54 85l11-1q10 3 7 8l-17 1Z" fill="#866348"/><path stroke="#e3b889" d="m38 88 3 1m17-2 4 1"/>
      <path d="M37 45q-9 6-11 18l-7 14q13 9 32 4l5-12 3 11 15-4-10-24-10-9Z" fill="${coat}"/>
      <path d="m32 59-7 16q8 5 24 3m13-2 8-2-5-11" stroke="${trim}" stroke-dasharray="2 2"/>
      <path fill="#fff0c7" d="m56 51 2 17-6 12 8-1Z"/>
      <path d="M23 38Q9 24 30 16q10-15 33-6 18 5 12 21l-5 11Q50 52 26 43Z" fill="${herb ? '#734f37' : '#584336'}"/>
      <path d="M40 23q-4 5-9 10-7-4-6 3 2 7 9 5 18 14 34 1 6-6 1-18l-7-5Z" fill="#ffdfb4"/>
      <path d="M33 35q0-10 12-13l-5 8q12-1 17-9l3 7 4-6 7 7-2-13-31-1-10 9Z" fill="#77543e"/>
      <path d="M30 25q-6 9 2 16m-10-9q-2 9 6 11m10-18 8-6m2 6 5-4" stroke="#aa7953"/>
      <g fill="#48372f" stroke="none"><ellipse cx="48" cy="34" rx="1.7" ry="2.9"/><ellipse cx="65" cy="33" rx="1.5" ry="2.6"/></g>
      <path d="m45 30 4-1m13 0h4m-8 6 1 1m-6 4q3 3 6-1"/>
      <path d="m41 38 4 1m20-2 3-1" stroke="#ed9a76" stroke-width="3" opacity=".65"/>
      ${herb ?
      '<path d="M20 26Q14 6 39 5q24-6 36 14L58 18Q31 28 20 26Z" fill="#96a774"/><path d="M17 24 71 13l8 5Q50 19 20 30Z" fill="#bdc890"/><path d="m24 26 40-9" stroke="#edf0bd" stroke-dasharray="2 3"/><path fill="#86a86b" d="M33 19Q15 19 13 7q15 1 20 12M31 15Q29 5 36 2q6 8-5 13Z"/><circle cx="30" cy="18" r="4" fill="#cc6851"/><path d="M21 34q-12 2-6 9-8 4 1 8l-3 8q10 0 8-9 9-4 3-9Z" fill="#88563d"/>' :
      '<path d="M17 27Q21 1 46 4q20-3 26 14l-29 1Z" fill="#809ba1"/><path d="M20 22q29-10 51-7l9 6q-27-1-61 7Z" fill="#b7c9be"/><path d="M26 20q2-10 16-14m2 11 4-11m7 9q1-6-3-9" stroke="#536b79"/><path d="M24 25q21-7 48-7" stroke-dasharray="2 3" stroke="#f4e4b9"/><circle cx="47" cy="5" r="3" fill="#c78752"/>'
      }
      <path d="m34 44-7 5 18 6 7-4 5 7 11-6-4-7q-10 7-30-1Z" fill="#d8a154"/>
      <path d="M38 52Q16 64 39 71l15-3-2-11-10 2" fill="${trim}"/>
      <path d="M49 59q5-6 9 1l1 7-10 1Z" fill="#ffddae"/>
      ${herb ?
      '<path fill="#c6e0d1" d="m66 46 12-2 1 10q18 13-1 19-17 2-14-10l5-8Z"/><path d="M66 62q9 2 17-3 7 11-7 12-11 0-10-9Z" fill="#74b2af" stroke="none"/><path d="m66 48-2-6 12-2 1 6Z" fill="#aa7049"/><path d="m71 60-2 5" stroke="#fffbe0" stroke-width="3"/>' :
      '<path d="M55 54q14 1 24-8l6 17q1 9-9 19-18-4-19-17Z" fill="#cb945e"/><path d="M60 58q10 0 17-6l4 13q0 6-6 12-12-3-13-13Z" fill="#64857e"/><path d="m71 56 6 7-3 9-7-6Z" fill="#f8d98b"/>'
      }
      <g stroke-width=".7" fill="none" opacity=".64">
        <path stroke="#fff1cb" d="M39 32q-2 4 1 6m-9 15-4 6m8 6q3 2 7 1m-18 7 3-8m6 25 6 1m19-1 5-1M24 17q2-6 9-8"/>
        <path opacity=".7" d="m27 68-1 6m4-5-1 6m4-5-1 5m5-4-1 4m6-4-1 4m6-5-1 5m-31-8-1 3m4-3-1 4m5-3-1 3m9-13 2-3m1 3 2-4m7 7 3-3m-1 5 3-3M37 87l4 2m-4 0 4-2m18 0 5 2m-4 0 3-3"/>
        <path stroke="#a6573d" d="m41 37-1 2m3-2-1 3m3-2-1 2m22-4-1 2m3-3-1 3"/>
      </g>
    </g>`;
  }
  const shapes = {
    keeper: companion(false), herbalist: companion(true),
    dew: '<path d="M48 7C42 30 18 47 21 65a30 29 0 0 0 60-5Q79 44 48 7Z" fill="#7bbaca" stroke="#356b84" stroke-width="4"/><path d="M39 47q-14 22 3 27" stroke="#eefaf3" stroke-width="7"/>',
    thorn: '<path d="M9 81Q42 23 88 37M23 55 10 31l25 10M50 34l3-23 12 21M36 52l21 16-30 1M75 37l10 23-23-19" fill="#bd7761" stroke="#80402f" stroke-width="5"/>',
    vines: '<path d="M2 66Q9 85 31 87Q69 94 94 73Q82 93 51 92Q12 91 2 66Z" stroke="#94543c" fill="#bf7954"/><path d="M8 77 7 64l8 18m4 2 6-8 1 10m5 2 7 7 2-6m27 0-1-8 8 5m6-2 7 3-2-7m2-3 1-9 4 7" stroke="#94543c" fill="#bf7954" stroke-width="1.5"/>',
    waves: '<path d="M8 64q6 4 17 1t24-1 24 0 18-2M17 70q5 3 13 0m35 0q8 3 17-1" stroke="#64959a"/><ellipse cx="51" cy="62" rx="32" ry="5" fill="#a6d3ce" stroke="none"/>',
    flower: '<path d="M51 51q-9 18 0 42M48 84Q25 83 22 65q15-2 26 19m-1-4q4-20 27-18-4 19-27 18" fill="#99b079" stroke-width="3"/><path d="M36 27C27 2 63-2 62 25 85 8 98 38 72 45 94 65 62 78 54 55 43 80 16 62 30 48 5 46 11 12 36 27Z" fill="#ecae97" stroke="#96593d" stroke-width="3"/><circle cx="48" cy="38" r="12" fill="#f8d679"/><path stroke="#fff1b4" stroke-width="4" d="m41 35 5-4"/>',
    kitchen: '<path d="M17 48h65l-7 32q-26 11-52 0Z" fill="#bb8161"/><ellipse cx="49" cy="47" rx="33" ry="8" fill="#edc264"/><path d="M14 47h-6v13l12 1m64-14h8v12l-11 2M47 50l28-32q9-8 10 0L52 50" fill="#d3a871" stroke-width="3"/><path d="M31 39q-9-4-3-13t-1-13m17 19q-7-6 1-15" stroke="#ae997b" stroke-width="4"/><path d="M29 62l3 13m6-13 1 10" stroke="#f9d49c" stroke-width="3"/>',
    forge: '<path d="M15 74l7-23h54l8 23-4 7-61 2Z" fill="#859486"/><path d="M49 58Q25 42 51 12q-3 15 9 19t4 22Z" fill="#e0a15c"/><path d="M43 58q-3-10 9-19l6 16" fill="#ffe19a"/><path d="M15 57h65l2 11-70 1Zm17 1v10m32-10v10M47 70v10" fill="#b0b9a8" stroke-width="2.5"/><path d="m27 29-7-8m52 7 5-10" stroke="#cb8155" stroke-width="3"/>',
    well: '<path d="M18 58v24q29 13 64 0V58Z" fill="#b9baa4"/><ellipse cx="50" cy="58" rx="32" ry="8" fill="#85bfc4"/><path d="m21 58 2-29h6v29m43 0-2-29h6l2 29" fill="#cb9a6b"/><path d="M9 32 45 10h12l34 22-10 5-34-14-28 15Z" fill="#c17c5e"/><path d="M52 24v22m-9-5 2 13h12l3-13Z" fill="#b08354"/><path d="M19 71q29 11 62 0m-30-6v11m-17-2v11m34-11v10" stroke-width="2"/>',
    wolf: '<image href="./wolf.webp" x="6" y="6" width="88" height="88"/>',
    spirit: `<image href="./spirit.webp" x="8" y="6" width="84" height="88"/>`,
    guardian: '<image href="./guardian.webp" x="6" y="6" width="88" height="88"/>',
    chest: `<image x="5" y="3" width="90" height="91" preserveAspectRatio="xMidYMid meet" href="./treasure.webp" pointer-events="none"/>`,
    supply: `<image href="./tonic.webp" x="8" y="6" width="84" height="88"/>`,
    exit: `<image href="./portal.webp" x="8" y="6" width="84" height="88"/>`,
    camp: '<image href="./camp.webp" x="6" y="6" width="88" height="88"/>',
    path: `<path d="M30 81q-13-10 9-19 24-11 10-19-15-12 7-24" fill="none" stroke="#aeb79e" stroke-dasharray="3 6"/><path d="m23 49-4-9m4 9 5-7m41 26 1-10m-1 10 7-5M60 84l5-4" stroke="#b2bb9e"/><path d="m35 27 3-5m38 14 4 2" stroke="#c3c9b5"/>`,
    sword: `<path d="m28 77 39-48 13-7-1 17-43 44m-6-19 20 16m-23-4-8 9m-3-4 7 8" fill="#dce0d2" stroke-width="4"/><path d="m41 65 28-32" stroke="#9daa8e" stroke-width="2"/>`,
    shield: `<path d="M23 27q29 5 53-1l-3 36q-2 15-23 25-22-10-25-24Z" fill="#c0cbae" stroke-width="3"/><path d="M32 37q20 2 35-1l-3 26q-4 11-14 16-13-6-15-16Z" fill="none" stroke="#879975"/><path d="m50 44 1 22m-10-11 20-1" stroke="#e8ebda" stroke-width="3"/>`,
    coin: `<circle cx="50" cy="53" r="29" fill="#d9c18e" stroke-width="3"/><ellipse cx="50" cy="53" rx="21" ry="22" fill="none" stroke="#af9768"/><path d="m50 38 2 28m-8-20q15-6 14 4-1 5-12 5-6 7 10 7" fill="none" stroke="#a58e60" stroke-width="3"/>`,
    potion: `<path d="M37 21h25v10l-4 7q20 13 15 36-5 17-24 16-25 0-26-21-3-19 17-31l-3-7Z" fill="#d6b5a6" stroke-width="3"/><path d="M28 57q21 8 42-1v16q-3 13-20 13-20-1-22-17Z" fill="#b68b78" stroke="none"/><path d="M38 20v-7h23v7m-28 8h32" fill="#c5b68c"/><path d="m37 48-4 7m2 9 1 7" stroke="#f4e5d6" stroke-width="4"/>`,
    leaf: `<path d="M24 77Q9 28 77 19q6 55-47 57m-9 10 44-53M37 65l-6-21m19 9 18-2" fill="#ccd5ba" stroke-width="2.5"/>`,
    rune: `<path d="m50 12 27 39-26 38-28-39Z" fill="#d9cea5" stroke-width="2.5"/><path d="m50 29-14 22 15 22 13-22Zm0 0 1 44m-15-22h28" fill="none" stroke="#a59b72"/>`
  };
  const sprites = new Set(['hero', 'slime']);
  window.NineGridArt = (name, className = '') => `<svg class="${className}" viewBox="0 0 100 100" fill="none" stroke="#65715a" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sprites.has(name) ? `<image href="./assets/boop-${name}.webp" x="4" y="3" width="92" height="94"/>` : shapes[name] || shapes.leaf}</svg>`;
})();
