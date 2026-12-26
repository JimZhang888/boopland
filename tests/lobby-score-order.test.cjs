'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');
const window = {};
vm.runInNewContext(read('gamelist.js'), { window });
const games = Array.from(window.GAME_LIST);
const rows = read('docs/game-ratings.md').split('## 全部评分')[1].split(/\r?\n/)
  .filter(line => /^\| \d+ \| \d+ \| /.test(line))
  .map(line => line.split('|').map(s => s.trim()));

test('大厅 · 已补评的 396 款采用总分降序，同分保留登记顺序', () => {
  assert(games.length >= 396);
  assert.equal(rows.length, games.length);
  assert.equal(new Set(games.map(g => g.path)).size, games.length);
  const policy = JSON.parse(read('docs/game-rating-policy.json'));
  assert.deepEqual(policy.lobbyFixedOrder.games, []);
  assert.deepEqual(policy.lobbyPlacementOverrides, []);
  for (const g of games.slice(0, 396)) {
    assert(Number.isFinite(g.compositeScore), g.title);
    assert(!g.lobbyRank && !g.lobbyPlacement, g.title);
  }
  const ordered = games.slice().sort((a, b) => (b.compositeScore ?? -1) - (a.compositeScore ?? -1));
  for (const [i, g] of ordered.entries()) {
    const row = rows[i];
    assert.equal(+row[1], i + 1);
    assert.equal(+row[2], Math.floor(i / 12) + 1);
    assert(row[3].includes('(.' + g.path + ')'), g.title);
    if (!Number.isFinite(g.compositeScore)) continue;
    const [score, base, minus, plus, a, b, c, d] = row.slice(4, 12).map(Number);
    assert([a, b, c, d].every(v => v >= 0 && v <= 10 && Number.isInteger(v * 2)), g.title);
    assert.equal(base, Math.round(a * 35 + b * 25 + c * 25 + d * 15) / 10, g.title);
    assert.equal(score, Math.max(0, base - minus + plus), g.title);
    assert.equal(score, g.compositeScore, g.title);
  }
});

test('大厅 · 欢迎页和游戏列表加载同一版清单', () => {
  const source = read('gamelist.js').replace(/\r\n/g, '\n');
  const digest = s => require('node:crypto').createHash('sha256').update(s).digest('hex').slice(0, 12);
  const href = read('games.html').match(/gamelist\.js\?v=([\w-]+)/)[1];
  assert([digest(source), digest(source.replace(/\n/g, '\r\n'))].includes(href));
  assert(read('index.html').includes('gamelist.js?v=' + href));
});
