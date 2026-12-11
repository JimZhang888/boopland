(function (root) {
  'use strict';
  const side = 144;
  const backgrounds = ['morning-tram', 'courtyard-tea', 'riverside-ferry', 'rooftop-supper'];

  function portrait(i, noisy = false, scented = false) {
    const x = (i % 4) * side, y = Math.floor(i / 4) * side;
    return `<svg class="guest-portrait" viewBox="0 0 ${side} ${side}" aria-hidden="true" focusable="false">
      <svg width="${side}" height="${side}" viewBox="${x} ${y} ${side} ${side}" overflow="hidden">
        <image href="./assets/guest-portraits.webp" width="${4 * side}" height="${2 * side}"/>
      </svg>
      <g fill="none" stroke="#5c6d55" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" transform="scale(2)">
        ${noisy ? '<path d="M56 18q0-8 8-8t8 8-8 8-8-8Z" fill="#fbf3d9"/><path d="M63 20v-7l4 1m-4 6q-4-2-4 1 2 3 4-1Z" fill="#708064"/>' : ''}
        ${scented ? '<path d="M54 54q0-8 8-8t8 8-8 8-8-8Z" fill="#fbf3d9"/><path d="m59 59 6-10m-5 7-2-4m4 3 5-1"/><circle cx="65" cy="49" r="2" fill="#c88e7e" stroke="#9d6c5d"/>' : ''}
      </g>
    </svg>`;
  }

  function position(level, seat) {
    if (level.scene === 2) return { x: 22 + seat.x * 28, y: 20 + seat.y * 30 };
    if (level.scene === 3) return { x: 16 + seat.x * 22.6, y: 29 + seat.y * 43 };
    return { x: 14 + seat.x * 18, y: 29 + seat.y * 43 };
  }

  function table(x, y, width, letter, scene) {
    const cx = width / 2;
    return `<g transform="translate(${x} ${y})">
      <path d="M1 4Q${cx} -3 ${width - 1} 4L${width - 2} 25Q${cx} 30 2 25Z" fill="#80735a" opacity=".24" transform="translate(0 3)"/>
      <path d="M1 4Q${cx} -3 ${width - 1} 4L${width - 2} 25Q${cx} 30 2 25Z" fill="#e9d6ad" stroke="#867654"/>
      <path d="M5 7Q${cx} 2 ${width - 5} 7M5 22Q${cx} 27 ${width - 5} 22" fill="none" stroke="#a99672" opacity=".75"/>
      ${scene === 1 || scene === 3 ? '<g fill="#fbf2da" stroke="#9b896b"><ellipse cx="22" cy="14" rx="10" ry="6"/><path d="M17 12h11l-2 6h-7Zm11 1q7 0 1 3"/></g>' : ''}
      <rect x="${cx - 11}" y="5" width="22" height="18" rx="3" fill="#f9f1d9" stroke="#a79778"/>
      <text x="${cx}" y="19" fill="#525c4a" text-anchor="middle" font-family="Georgia, serif" font-size="13">${letter}</text>
    </g>`;
  }

  function scenery(scene) {
    const tables = scene === 2
      ? table(189, 102, 122, 'A', scene) + table(189, 150, 122, 'B', scene)
      : table(scene === 3 ? 44 : 29, 137, scene === 3 ? 184 : 168, 'A', scene) +
        table(scene === 3 ? 272 : 301, 137, scene === 3 ? 184 : 168, 'B', scene);
    return `<svg viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <image href="./assets/${backgrounds[scene]}.webp" width="500" height="300" preserveAspectRatio="none"/>
      <path d="${scene === 2 ? 'M75 138Q250 133 425 138' : 'M250 37Q246 150 250 263'}" fill="none" stroke="#85775f" stroke-opacity=".55" stroke-dasharray="4 6"/>
      <g stroke-linecap="round" stroke-linejoin="round">${tables}</g>
    </svg>`;
  }

  root.SeatHarmonyArt = { portrait, position, scenery };
})(typeof globalThis !== 'undefined' ? globalThis : this);
