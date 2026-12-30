'use strict';
const assert = require('node:assert/strict');
// The road grid is inset by 55 drawing units and has a 490-unit span.
function roadGrid(p, size) {
  const at = async ([x, y]) =>
    p.evaluate(
      ([u, v, gap]) => {
        const q = new DOMPoint(55 + u * gap, 55 + v * gap).matrixTransform(
          document.getElementById('board').getScreenCTM(),
        );
        return [q.x, q.y];
      },
      [x, y, 490 / (size - 1)],
    );

  return at;
}

// Pan the painted scroll until a target is in view, then tap it in map coordinates.
function lanternInput({ p, loc, tap, hand, point, hit }) {
  const k = 'boopland-gusu-journey-v3';
  const choose = async (n) => {
    await tap('#book');
    if (!(await loc('#sheet[data-page="relay"]').count())) await tap('#lantern-book');
    await tap('.request[data-page="' + n + '"]');
    await p.waitForFunction(([k, n]) => JSON.parse(localStorage.getItem(k)).page === n, [k, n]);
  };
  let f;
  const take = async (id) => {
    const obj = await p.evaluate(
      (id) =>
        Journey.plan(+JSON.parse(localStorage.getItem('boopland-gusu-journey-v3')).page).targets.find(
          (o) => o.id === id,
        ),
      id,
    );
    f ??= await hand();
    for (let tries = 0; tries < 16; tries++) {
      const [x, y] = await loc('#map').evaluate((m, o) => {
        const b = m.viewBox.baseVal;
        return [(o.x - b.x) / b.width, (o.y - b.y) / b.height];
      }, obj);
      if (x > 0.025 && x < 0.975 && y > 0.025 && y < 0.975) {
        assert(await loc('#find-' + id).count(), id);
        await hit('#viewport', x, y);
        return;
      }
      if (x <= 0.025 || x >= 0.975) {
        await tap(x < 0.5 ? '#west' : '#east');
        continue;
      }
      const a = y > 0.5 ? 0.85 : 0.15;
      await f.down(...(await point('#viewport', 0.5, a)));
      await f.move(...(await point('#viewport', 0.5, 1 - a)));
      await f.up();
    }
    assert.fail(id);
  };

  return { k, choose, take };
}
module.exports = { roadGrid, lanternInput };
