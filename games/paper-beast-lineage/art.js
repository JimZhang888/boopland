(function () {
  'use strict';
  const creatures = ['fold', 'quill', 'thread', 'glow', 'cutter', 'blot', 'wisp', 'boss'];
  const tiles = { '#': 8, i: 9, c: 10, n: 11 };
  const size = 240;

  // Clip in the sheet's coordinate space, including inside the pedigree SVG.
  function sprite(index, cls, position = '') {
    const x = (index % 4) * size, y = Math.floor(index / 4) * size;
    return `<svg class="${cls}" ${position} viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      <svg width="240" height="240" viewBox="${x} ${y} 240 240" overflow="hidden">
        <image href="./assets/pieces.webp" width="960" height="720"/>
      </svg>
    </svg>`;
  }

  const icons = {
    book: '<path fill="#f4dfb0" d="M2 5Q6 3 12 7Q17 3 22 5L22 19Q17 17 12 21Q7 17 2 19Z"/><path d="M12 7V21M5 9l4 1.3M5 13l4 1.3M15 11l4-2"/>',
    leaf: '<path fill="#b3c891" d="M4 18Q1 5 21 3Q20 22 4 18Z"/><path d="M2 22Q7 15 17 7M9 15l1-6M10 14l6-1"/>',
    heart: '<path fill="#d9826f" stroke="#97594b" d="M12 21L3 12C-3 3 8 0 12 7C17-1 27 5 21 12Z"/>',
    shield: '<path fill="#a5bdc6" d="M3 6L12 2L21 6Q21 18 12 22Q3 17 3 6Z"/><path d="M12 3V21M4 7l8 4 8-4"/>',
    steps: '<path fill="#c8d5a6" d="M5 13Q1 8 5 5Q11 3 9 13ZM5 16h4v2q-2 4-4 0ZM15 10Q12 1 18 2Q22 4 19 10ZM15 13l4 .2q0 6-4 3Z"/>',
    time: '<path d="M5 3L19 3M5 21L19 21M7 4Q6 9 12 12Q6 16 7 20H17Q18 16 12 12Q18 8 17 4"/><path fill="#cc9750" stroke="none" d="M9 7h6l-3 4ZM8 20l4-4 4 4Z"/>',
    star: '<path fill="#edc177" d="M11 3L14 10L21 12L14 15L11 22L8 15L1 12L8 9Z"/><path d="M19 2v5m-2-2h5"/>',
    tree: '<path d="M5 6h14M12 6v7M6 18v-5h12v5"/><g fill="#cbdba9"><circle cx="5" cy="6" r="3.4"/><circle cx="19" cy="6" r="3.4"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/></g>',
    sprig: '<path d="M1 20Q12 17 22 4"/><path fill="#9db689" d="M5 18Q1 11 5 7Q10 13 5 18ZM11 15Q18 12 21 16Q16 19 11 15ZM13 12Q10 5 15 2Q17 7 13 12Z"/><circle fill="#db9962" cx="21" cy="5" r="2.3"/>',
    reset: '<path d="M4 11a8.5 8.5 0 1 1 2 7M3 4l1 7 6-2"/>',
    help: '<path d="M12 2C26 2 25 22 12 22C-1 23-2 3 12 2ZM9 9c0-5 8-4 6 0-1 2-3 2-3 5m0 3v.4"/>'
  };
  function icon(key) {
    return `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
  }
  window.BeastArt = {
    icon,
    svg: (kind, position) => sprite(creatures.indexOf(kind), 'beast-art', position),
    terrain: kind => kind in tiles ? sprite(tiles[kind], 'terrain-art') : ''
  };
})();
