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
