(() => {
  'use strict';

  // Compose the clues from the same drawings so position, time and count can
  // vary independently. The SVG viewBox keeps the whole comparison visible.
  const picture = (name, x, y, w, h) =>
    `<image href="art/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const mirror = art => `<g transform="translate(240 0) scale(-1 1)">${art}</g>`;

  function scene(name) {
    let art, box = '0 0 240 170';
    if (['giftSeed', 'giftWater', 'jug', 'pouch', 'togetherSeed', 'togetherWater'].includes(name)) {
      art = picture(name, 0, 0, 240, 160);
      box = '0 0 240 160';
    } else if (/^(day|night)/.test(name)) {
      art = picture(name.startsWith('day') ? 'sun' : 'moon', 0, 1, 80, 71)
          + picture(name.endsWith('Open') ? 'open' : 'closed', 76, 9, 163, 161);
    } else if (['birdTree', 'stoneTree', 'birdBelow', 'stoneAbove'].includes(name)) {
      const above = name === 'birdTree' || name === 'stoneAbove';
      art = picture('tree', 24, above ? 64 : 0, 160, 157)
          + picture(name.startsWith('bird') ? 'bird' : 'stone', 69, above ? 0 : 159, 70, 62);
      box = '0 0 208 222';
    } else if (name.endsWith('Gate')) {
      art = name === 'personGate'
        ? picture('person', 10, 24, 56, 144) + picture('closed', 71, 2, 168, 166)
        : picture('closed', 1, 2, 168, 166) + picture('bird', 171, 107, 68, 60);
    } else if (name.endsWith('Stone')) {
      art = name === 'personStone'
        ? picture('stone', 8, 32, 160, 132) + mirror(picture('person', 5, 5, 62, 159))
        : mirror(picture('bird', 164, 101, 73, 63)) + picture('stone', 80, 34, 157, 130);
    } else if (name.startsWith('count')) {
      const count = Number(name.at(-1));
      box = '0 0 240 136';
      art = picture('empty', 0, 1, 240, 133);
      for (let i = 0; i < count; i++) {
        const x = 97 + (i - (count - 1) / 2) * 54;
        art += `<g class="seed" transform="translate(${x} 28)">
          <ellipse cx="21" cy="40" rx="21" ry="5" fill="#813411" opacity=".36"/>
          ${picture('seed', 0, 0, 46, 46)}
        </g>`;
      }
    } else if (name === 'empty' || name === 'full') {
      art = picture(name, 7, 0, 226, 125);
      box = '0 0 240 125';
    } else if (name === 'timeline') {
      box = '0 0 260 106';
      art = picture('sun', 0, 0, 110, 106) + picture('moon', 150, 0, 110, 106)
          + '<path d="M107 53q21-2 43 0m-11-8 11 8-11 8" stroke="#906238" stroke-width="2.5" stroke-linecap="round" fill="none"/>';
    } else {
      box = '0 0 240 164';
      art = picture(name, 0, 0, 240, 164);
    }
    return `<svg class="drawing" viewBox="${box}" aria-hidden="true">${art}</svg>`;
  }

  function glyph(id) {
    const path = GlyphRules.paths[id];
    return `<svg class="glyph" viewBox="0 0 36 36" aria-hidden="true" fill="none"
        stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
      <path d="${path}" stroke-width="2.25"/>
      <path d="${path}" stroke-width=".8" opacity=".38" transform="translate(1 .9)"/>
    </svg>`;
  }

  window.GlyphArt = { scene, glyph };
})();
