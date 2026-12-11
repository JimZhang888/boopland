(function () {
  'use strict';
  const creatures = ['fold', 'quill', 'thread', 'glow', 'cutter', 'blot', 'wisp', 'boss'];
  const terrain = { '#': 8, i: 9, c: 10 };
  const size = 144, columns = 4, rows = 3;

  function sprite(i, cls) {
    const x = i % columns * size, y = Math.floor(i / columns) * size;
    return `<svg class="${cls}" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false">
      <svg width="${size}" height="${size}" viewBox="${x} ${y} ${size} ${size}" overflow="hidden">
        <image href="./assets/beast-tokens.webp" width="${columns * size}" height="${rows * size}"/>
      </svg>
    </svg>`;
  }

  window.BeastArt = {
    svg(kind) {
      return sprite(Math.max(0, creatures.indexOf(kind)), 'beast-art');
    },
    terrain(kind) {
      if (kind in terrain) return sprite(terrain[kind], 'terrain-art');
      if (kind !== 'n') return '';
      return `<svg class="terrain-art" viewBox="0 0 60 54" aria-hidden="true" focusable="false">
        <g stroke="#827655" stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 33q1-11 22-13 20 0 24 12l-5 11q-17 8-34 1Z" fill="#cfb990"/>
          <path d="M9 32q11 12 40 2m-36 1 4 6m4-3 9 7m5-6 9 3m2-5 4 1M9 35l8 8m3 0 9 3" fill="none"/>
          <path d="M26 33q-7-3-4-12l8-10 8 16-5 8Z" fill="#f5efda"/>
          <path d="m22 21 10 5-2-15m2 15 6 1m-6-1 1 9" fill="none" opacity=".6"/>
          <path d="m13 27-4-9 8 7m29 4 4-9 4 5" fill="#afbc96"/>
        </g>
      </svg>`;
    }
  };
})();
