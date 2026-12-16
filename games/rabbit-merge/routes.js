(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RabbitRoutes = api;
})(globalThis, function () {
  'use strict';

  // Fixed fabric bolsters. The ellipse above the basket floor is both the drawing and the collider.
  const pad = (x, rx, ry) => ({ x, y: 548, rx, ry, fixed: true, vx: 0, vy: 0 });
  const baskets = [
    [], [pad(220, 60, 100)], [pad(22, 120, 92), pad(418, 120, 92)],
    [pad(22, 118, 170), pad(331, 48, 57)]
  ];

  // Orders use the visible 1-based levels. L/R refers to the centre of the pair at contact.
  // C = uninterrupted evolution of one bunny, S = consecutive drops that each lead to a merge.
  const book = [
    [0, '112211', '2 3'],
    [1, '112121122', 'L2 R3'],
    [2, '21123112', 'C2 4'],
    [3, '1221212231', 'S2 3'],
    [1, '11211223211221', 'R2 L2 R3 L3'],
    [0, '321121131221', 'C3 3'],
    [3, '23112313212231', 'L3 R4 5'],
    [2, '2123113223122211', 'S3 C2'],
    [1, '321123121132231212', 'L4 R4 C2 5'],
    [3, '13221231122341321221', 'R3 C3 L4 5'],
    [2, '4321123132124321322112', 'C4 S3'],
    [1, '3221132113322121314321124321', 'L3 R4 C3 5 S2 6']
  ];
  function dateKey(date = new Date()) {
    return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  }
  function route(id = 'free0', day = dateKey()) {
    if (id === 'daily') {
      let seed = day;
      const deck = [0, 0];
      for (let i = 2; i < 30; i++) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        deck.push([0,0,0,1,1,1,2,2,3][Math.floor(seed / 4294967296 * 9)]);
      }
      return { id, day, basket: seed % 4, deck, orders: [] };
    }
    if (/^free[0-3]$/.test(id)) return { id, basket: Number(id[4]), deck: [], orders: [] };
    const index = Number(id.slice(1));
    if (id !== 'q' + index || !book[index]) throw new Error('Unknown route');
    const [basket, sequence, goals] = book[index];
    const orders = goals.split(' ').map(code => ({ type: code.length === 2 ? code[0] : 'any', value: Number(code.slice(-1)) }));
    return { id, basket, index, deck: Array.from(sequence, v => Number(v) - 1), orders };
  }
  function match(game, event) {
    const goal = game.route.orders[game.done];
    if (!goal) return false;
    if (goal.type === 'C') return event.cascade >= goal.value;
    if (goal.type === 'S') return game.streak >= goal.value && event.first;
    return event.level + 1 === goal.value &&
      (goal.type === 'any' || (event.x < 220 ? 'L' : 'R') === goal.type);
  }
  return { baskets, count: book.length, dateKey, route, match };
});
