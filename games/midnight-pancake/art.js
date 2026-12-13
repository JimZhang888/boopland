(() => {
  'use strict';
  const paths = ['egg', 'crisp', 'lettuce', 'sausage', 'onion'].map(name =>
    '<image href="' + name + '.webp" x="2" y="2" width="44" height="44"/>');
  const ingredient = index => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#6c6755" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${paths[index]}</svg>`;
  function guest(index) {
    const colors = ['#a6b6a3', '#c9a494', '#a4b4c1', '#c4b383', '#b8a6bc', '#a6bcb5'];
    const hair = [
      '<path fill="#727363" d="M19 33c-6-28 38-35 43-7l-6 3-4-12c-8 12-15 5-22 13l-1 6Z"/>',
      '<path fill="#8b7662" d="M16 42c-7-40 45-48 49-8l-3 20-8-7 1-23c-9 4-13-3-19-6l-10 17 1 14Z"/>',
      '<path fill="#a2b2b6" d="M17 25C18 6 52 2 61 22l-2 8-43 2Z"/><path d="m17 26 44-3"/>',
      '<path fill="#aca99b" d="M17 31C8 14 23 9 30 14c3-14 22-13 23-1 15-2 18 16 7 21l-6-13-13 2-14-2-3 14Z"/>',
      '<path fill="#847468" d="M18 33C6 2 58-10 64 28l-10 3-5-14c-8 9-16 6-23 11l-3 9Z"/><path fill="#847468" d="M55 20c18-13 28 10 12 15Z"/>',
      '<path fill="#baad8c" d="m17 25 7-15 28-3 9 18Z"/><path fill="#baad8c" d="M11 27c12-8 43-9 55-1l-4 6-48 1Z"/>'
    ];
    const creases = [
      'M24 24q10-13 24-7m-21 9q9-7 15-7',
      'M19 34q2-15 15-19m-11 21q2-11 8-16m26 3q4 6 4 14',
      'M25 20q12-12 27-3m-24 5 8-2m4 2 12-1',
      'M19 23q3-8 11-8m2 3q2-8 10-8m6 4 5 2',
      'M22 23q12-14 26-9m12 8q7-2 8 4m-41-1 8-4',
      'm27 13 20-2m-23 7 29-2m-29 5 11-1'
    ];
    return `<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#626758" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path fill="${colors[index]}" d="M10 79c1-23 16-25 29-25s31 1 32 25"/>
      <path fill="#ead9bb" d="M20 29C18 10 57 9 60 31l-2 12c-3 20-34 19-37 0Z"/>
      ${hair[index]}<path d="${creases[index]}" stroke="#e3d4b6" stroke-width=".9" opacity=".6"/>
      <path d="M29 36v3m20-4v3m-14 9c3 3 6 3 10-1"/>
      <path d="M28 33q2-2 4-1m14 0q3-1 5 1m-12 6-1 3h2" stroke="#8b7962" stroke-width=".9"/>
      <path stroke="#c49481" stroke-width="3" opacity=".5" d="m24 43 5 1m22-1 5-1"/>
      <path d="m31 59 9 9 9-10m-8 10v11"/><path d="M20 73q3-7 7-8m27 0q6 3 8 9" stroke="#f1e5ca" stroke-width="1" stroke-dasharray="2 2"/>
      ${index === 3 ? '<path d="M24 33h13v10H24Zm20 0h13v10H44Zm-7 4h7"/>' : ''}
    </svg>`;
  }
  function pan() {
    return `<svg class="pan-art" viewBox="0 20 360 240" aria-hidden="true" fill="none" stroke="#676b5d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="180" cy="242" rx="125" ry="12" fill="#b9b7a0" opacity=".15" stroke="none"/>
      <path fill="#d1aa74" d="m58 184 14 51c54 16 157 16 213-1l18-49Z"/><path d="m72 233 3 8m205-7-3 9"/>
      <path class="flame" stroke="#bc9167" stroke-width="3" d="m133 224 3-9m16 12 2-9m17 11 1-9m18 9v-9m18 8-1-9m18 6-2-8"/>
      <image x="15" y="63" width="330" height="169" preserveAspectRatio="none" href="./skillet.webp" pointer-events="none"/>
      <g class="batter">
        <path class="pancake-base" fill="#f5ce88" d="M72 143c3-34 54-56 110-53 60-3 108 24 108 58 3 34-48 62-108 61-62 1-111-25-110-66Z"/>
        <path opacity=".35" d="M80 139c11-29 54-44 103-43 51-1 95 18 99 48M86 170c17 24 61 34 96 32"/>
        <g class="brown-spots" fill="#bc955c" stroke="none" opacity=".45"><ellipse cx="115" cy="132" rx="6" ry="3"/><ellipse cx="155" cy="112" rx="4" ry="2"/><ellipse cx="224" cy="126" rx="7" ry="4"/><ellipse cx="238" cy="171" rx="4" ry="3"/><ellipse cx="137" cy="179" rx="7" ry="3"/><ellipse cx="179" cy="165" rx="5" ry="3"/><ellipse cx="198" cy="193" rx="5" ry="2"/></g>
        <path d="M96 147q-2 9 5 16m3 4 5 3m7 6 5 2m132-55 7 5m2 4 2 4m-69 61 16-3" stroke="#af8a5c" stroke-width="1" opacity=".55"/>
        <path class="spread-swirl" d="M180 150c27 19 65-3 47-22-24-27-98-16-105 13-10 41 109 57 141 15" stroke="#c1a672" opacity=".65"/>
        <g class="topping topping-0" transform="translate(101 106) scale(1.92 1.2)">${paths[0]}</g>
        <g class="topping topping-2" transform="translate(179 109) scale(1.7 1.12)">${paths[2]}</g>
        <g class="topping topping-1" transform="translate(161 143) rotate(-8) scale(1.6 1.03)">${paths[1]}</g>
        <g class="topping topping-3" transform="translate(130 140) rotate(-10) scale(1.5 .8)">${paths[3]}</g>
        <g class="topping topping-4" stroke="#6f8657" stroke-width="3.5"><path d="m120 145 4 3m39-19 4-3m53 28 4 3m-45 23 3-3m-36-13 4 2m76-31 4-3m-29 56 5-1"/></g>
      </g>
      <g class="wrapped-art"><image href="wrap.webp" x="110" y="66" width="140" height="146"/></g>
      <g class="empty-art" stroke="#7a836c" opacity=".7"><path d="M170 139h20m-10-10v20"/><ellipse cx="180" cy="139" rx="29" ry="19" stroke-dasharray="3 5"/></g>
      <g class="steam" opacity=".6" stroke="#9ca28f"><path d="M142 83c-16-21 15-28 2-47m35 39c-13-21 16-25 4-47m35 57c-13-18 14-24 3-42"/></g>
      <g class="burn-marks" stroke="#58584b" stroke-width="3"><path d="m148 131 12 10m0-12-11 13m44-7 12 10m0-12-11 13m-34 23c8-10 18-9 28-2"/></g>
    </svg>`;
  }
  window.PancakeArt = { ingredient, guest, pan };
})();
