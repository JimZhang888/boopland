/* The atlas is in row-major order. Each cell contains one full card illustration. */
(function () {
  'use strict';
  const cards = [
    'villager', 'guard', 'ranger', 'forest', 'meadow', 'quarry', 'river', 'ruins',
    'cave', 'berry', 'fish', 'wood', 'stone', 'clay', 'fiber', 'beacon',
    'bread', 'stew', 'seed', 'ore', 'map', 'herb', 'crystal', 'grain',
    'flour', 'coal', 'iron', 'plank', 'brick', 'rope', 'spear', 'bow',
    'bandage', 'lens', 'workbench', 'garden', 'mill', 'oven', 'smelter', 'hut',
    'palisade', 'tower', 'wolf', 'raider', 'wraith'
  ];
  const indexes = new Map(cards.map((type, i) => [type, i]));
  const size = 144, columns = 8, rows = Math.ceil(cards.length / columns);
  window.CardArt = function (type) {
    const i = indexes.get(type) ?? indexes.get('stone');
    const x = i % columns * size, y = Math.floor(i / columns) * size;
    return `<svg class="card-art" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false">
      <svg width="${size}" height="${size}" viewBox="${x} ${y} ${size} ${size}" overflow="hidden">
        <image href="./assets/valley-cards.webp" width="${columns * size}" height="${rows * size}"/>
      </svg>
    </svg>`;
  };
})();

// Small pencil marks share the same coordinate system and ink as the controls.
(function () {
  'use strict';
  const marks = {
    home: '<path fill="#f8dfb7" d="M5 10v10l5 1v-7h4v7l5-1V9"/><path fill="#d89069" d="M2 11 11.5 2 22 10l-1 2-9.5-7L3 13Z"/>',
    people: '<circle cx="16" cy="8" r="3.5" fill="#f7dbb4"/><path fill="#91ac86" d="M11 18q0-6 5-6t6 6Z"/><circle cx="9" cy="7" r="4" fill="#f7dbb4"/><path fill="#da9368" d="M2 20q0-8 7-8t7 8Z"/>',
    bread: '<path fill="#eeb968" d="M2 15C1 8 8 3 15 5c6 1 9 9 5 12-3 2-16 4-18-2Z"/><path d="M6 7q3 1 3.5 4M10 5q3 1 4 5m1-5q3 1 3.5 4M5 16q6 1 13-2"/>',
    clock: '<path fill="#fffae8" d="M11 3C0 3 0 21 12 21c13 0 12-19-1-18Z"/><path d="m12 6-.3 6L16 14"/>',
    sun: '<path fill="#f6c55e" d="M12 6c-8 0-8 12 0 12s8-12 0-12Z"/><path d="M12 1v2.5m0 17V23M1 12h2.5m17 0H23M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    flag: '<path fill="#df926d" d="M6 4c6-4 7 3 15 0l-3 5 2 4c-5 3-10-3-14 0Z"/><path d="M6 2 5 22"/>',
    cards: '<path fill="#b0c19a" d="m2 5 11-3 4 15-11 3Z"/><path fill="#fff6d9" d="m10 6 12 2-3 14-11-2Z"/><path fill="#ca815a" d="m15 10 2 4-3 3-2-4Z"/>',
    book: '<path fill="#e2b985" d="M2 6q5-2 10 1 5-3 10-1v14q-5-2-10 1-4-3-10-1Z"/><path fill="#fff6de" d="M4 3q5-1 8 2 4-3 8-2v14q-5-1-8 2-4-3-8-2Z"/><path d="M12 5v14m3-11 3-1m-3 4 2.5-.6M7 7l2 1m-2 2 2 1"/>',
    menu: '<path d="M4 6q9-1 16-.5M4 12l16-.2M4 18q8-.6 16 0"/>',
    inspect: '<circle cx="12" cy="12" r="9"/><path d="M11 11h1v6m-2 0h4m-2-10v.5"/>',
    split: '<path d="M12 3C0 3 0 21 12 21s12-18 0-18ZM8 12h8"/>',
    repeat: '<path d="M20 10a8.2 8.2 0 1 0-.6 6M20 4v6l-5-1"/>',
    close: '<path d="M6 6q6 5 12 12M18 6 6 18"/>',
    prev: '<path d="M15 5 8 12l7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    arrow: '<path d="M1 13q10-3 21-1m-6-5 6 5-6 5"/>',
    sprig: '<path d="M2 20Q12 9 22 4"/><path fill="#a3b589" d="M7 15Q3 9 10 5q1 6-3 10Zm6-5q-1-8 8-8-2 7-8 8Zm-4 4q7-5 13 0-8 4-13 0Z"/>'
  };
  window.ValleyMark = name => '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+marks[name]+'</svg>';
  for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML=ValleyMark(node.dataset.icon);
})();
