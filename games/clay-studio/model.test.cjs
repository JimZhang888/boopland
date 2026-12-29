'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const code = fs.readFileSync(path.join(__dirname, 'model.js'), 'utf8');
const Clay = vm.runInNewContext(code + '\nClay;');

test('the fine brush can trace every order from either end', () => {
  for (const order of Clay.orders) {
    for (const step of [1, 2, 4, 5]) {
      for (const reverse of [false, true]) {
        const piece = Clay.fresh(order.id);
        const points = order.r.map((x, i) => ({x, i})).filter(p => p.i % step === 0);
        if (reverse) points.reverse();
        const stroke = {};
        points.forEach((pt, j) => Clay.sculpt(piece, points[j-1] || pt, pt, true, stroke));
        const score = Clay.match(piece);
        assert.equal(Clay.stars(score), 3,
          'order ' + (order.id+1) + ', step ' + step + ', reverse ' + reverse + ', score ' + score);
        assert.ok(piece.r.every(r => r >= Clay.min && r <= Clay.max));
      }
    }
  }
});

test('star thresholds and ungraded free work are independent of the brush', () => {
  assert.deepEqual([74, 75, 87, 88, 95, 96].map(Clay.stars), [0, 1, 1, 2, 2, 3]);
  assert.equal(Clay.match(Clay.fresh(-1)), null);
});
