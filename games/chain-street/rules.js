const Rules = (() => {
  const levels = [
    {
      guests: [
        [0, 0],
        [1, 0],
        [0, 0],
      ],
      prices: [2, 2, 4, 3, 3],
      order: [4, 2, 1, 3, 0],
      target: 40,
    },
    {
      guests: [
        [1, 0],
        [2, 0],
        [0, 1],
        [0, 1],
      ],
      prices: [2, 2, 4, 3, 3],
      order: [0, 1, 2, 3, 4],
      target: 49,
    },
    {
      guests: [
        [1, 0],
        [0, 0],
        [2, 1],
        [1, 1],
        [1, 1],
      ],
      prices: [5, 4, 2, 6, 2],
      order: [2, 3, 4, 1, 0],
      target: 63,
    },
    {
      guests: [
        [0, 0],
        [2, 0],
        [0, 1],
      ],
      prices: [4, 6, 2, 4, 2],
      order: [2, 4, 0, 3, 1],
      target: 44,
    },
    {
      guests: [
        [0, 0],
        [1, 0],
        [0, 1],
        [0, 1],
      ],
      prices: [4, 5, 3, 3, 2],
      order: [2, 3, 4, 1, 0],
      target: 52,
    },
    {
      guests: [
        [0, 0],
        [1, 0],
        [2, 1],
        [1, 1],
        [2, 1],
      ],
      prices: [2, 2, 2, 4, 6, 3],
      order: [3, 1, 4, 5, 0, 2],
      target: 75,
    },
    {
      guests: [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      prices: [5, 3, 3, 6, 3, 3],
      order: [4, 2, 0, 5, 1, 3],
      target: 58,
    },
    {
      guests: [
        [0, 0],
        [1, 0],
        [2, 1],
        [1, 1],
      ],
      prices: [2, 5, 3, 6, 2, 6],
      order: [5, 2, 4, 0, 1, 3],
      target: 77,
    },
    {
      guests: [
        [2, 0],
        [1, 0],
        [0, 1],
        [2, 1],
        [2, 1],
      ],
      prices: [4, 2, 5, 6, 4, 2],
      order: [3, 5, 1, 2, 4, 0],
      target: 95,
    },
    {
      guests: [
        [1, 0],
        [1, 0],
        [2, 1],
      ],
      prices: [5, 3, 4, 5, 3, 5],
      order: [2, 0, 5, 3, 1, 4],
      target: 66,
    },
    {
      guests: [
        [1, 0],
        [0, 0],
        [2, 1],
        [2, 1],
      ],
      prices: [3, 6, 2, 2, 6, 4],
      order: [0, 2, 5, 1, 3, 4],
      target: 78,
    },
    {
      guests: [
        [1, 0],
        [0, 0],
        [0, 1],
        [2, 1],
        [0, 1],
      ],
      prices: [3, 4, 5, 3, 4, 6],
      order: [3, 4, 1, 0, 5, 2],
      target: 100,
    },
    {
      guests: [
        [0, 0],
        [2, 0],
        [2, 1],
      ],
      prices: [6, 5, 5, 3, 3, 6],
      order: [3, 1, 4, 2, 0, 5],
      target: 73,
    },
    {
      guests: [
        [0, 0],
        [2, 0],
        [1, 1],
        [2, 1],
      ],
      prices: [4, 3, 6, 6, 5, 5],
      order: [4, 5, 0, 2, 1, 3],
      target: 89,
    },
    {
      guests: [
        [1, 0],
        [0, 0],
        [1, 1],
        [1, 1],
        [1, 1],
      ],
      prices: [2, 5, 2, 2, 3, 2],
      order: [0, 4, 1, 3, 5, 2],
      target: 70,
    },
    {
      guests: [
        [0, 0],
        [2, 0],
        [1, 1],
      ],
      prices: [2, 6, 3, 2, 6, 4],
      order: [4, 3, 0, 2, 5, 1],
      target: 62,
    },
    {
      guests: [
        [2, 0],
        [1, 0],
        [0, 1],
        [2, 1],
      ],
      prices: [4, 2, 5, 2, 3, 6],
      order: [5, 3, 4, 0, 1, 2],
      target: 73,
    },
    {
      guests: [
        [0, 0],
        [2, 0],
        [2, 1],
        [0, 1],
        [2, 1],
      ],
      prices: [5, 5, 6, 5, 5, 4],
      order: [1, 5, 4, 0, 2, 3],
      target: 121,
    },
  ];
  // Noodles, tea, games, skewers, candy, ice cream. Need in, need out.
  const shops = [
    [0, 1],
    [1, 2],
    [2, 0],
    [0, 2],
    [2, 1],
    [1, 0],
  ];
  function sale({ guests, prices }, order) {
    let total = 0;
    let rows = guests.map(([need, reverse]) => {
      let cash = 0,
        steps = [];
      for (let i = 0; i < order.length; i++) {
        let k = reverse ? order.length - 1 - i : i,
          id = order[k],
          [wants, next] = shops[id],
          before = need,
          price = 0;
        if (wants === need) {
          need = next;
          price = prices[id];
          cash += price;
        }
        steps[k] = { id, before, need, price, wants };
      }
      total += cash;
      return { cash, steps };
    });
    return { total, rows };
  }
  // Putting one misplaced shop in its destination splits a permutation cycle.
  // This is the exact minimum, even when two solutions share as many fixed shops.
  function swaps(order, goal) {
    const current = order.slice();
    let count = 0;
    for (let i = 0; i < current.length; i++) {
      if (current[i] === goal[i]) continue;
      const k = current.indexOf(goal[i]);
      [current[i], current[k]] = [current[k], current[i]];
      count++;
    }
    return count;
  }
  function best(l, order = l.order) {
    let high = -1,
      routes = [];
    function walk(path, rest) {
      if (!rest.length) {
        let n = sale(l, path).total;
        if (n > high) {
          high = n;
          routes = [];
        }
        if (n === high) routes.push(path);
        return;
      }
      for (let v of rest)
        walk(
          [...path, v],
          rest.filter((k) => k !== v),
        );
    }
    walk([], order);
    routes.sort((a, b) => swaps(order, a) - swaps(order, b));
    return { high, routes, min: swaps(order, routes[0]) };
  }
  function swapped(order, [a, b]) {
    const result = order.slice();
    [result[a], result[b]] = [result[b], result[a]];
    return result;
  }
  function project(level, order, moves) {
    const layout = moves.reduce(swapped, order);
    const { rows, total } = sale(level, layout);
    const old = sale(level, order);
    const changes = rows.map(({ cash, steps }, i) => ({
      cash: cash - old.rows[i].cash,
      // A shop may have moved and still have served exactly the same guests.
      steps: steps.map(({ price, id }) => price - old.rows[i].steps[order.indexOf(id)].price),
    }));
    return { layout, rows, total, delta: total - old.total, changes };
  }
  return { levels, shops, sale, swaps, best, swapped, project };
})();
if (typeof module !== 'undefined') module.exports = Rules;
