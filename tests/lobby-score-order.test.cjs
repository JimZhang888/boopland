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

test('大厅 · 推荐分只计一次，榜单按总分降序，同分保留登记顺序', () => {
  assert(games.length >= 396);
  assert.equal(rows.length, games.length);
  assert.equal(new Set(games.map(g => g.path)).size, games.length);
  const policy = JSON.parse(read('docs/game-rating-policy.json'));
  const recommendations = Object.fromEntries(games
    .filter(g => g.recommendationScore !== undefined)
    .map(g => [g.path.split('/')[2], g.recommendationScore]));
  assert.deepEqual(recommendations, policy.lobbyRecommendationScores);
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
    if (!Number.isFinite(g.compositeScore)) {
      assert.equal(row[4], '—', g.title);
      assert.equal(row[8], '—', g.title);
      continue;
    }
    const [score, base, minus, plus, recommendation, a, b, c, d] = row.slice(4, 13).map(Number);
    assert.equal(recommendation, g.recommendationScore ?? 0, g.title);
    assert([a, b, c, d].every(v => v >= 0 && v <= 10 && Number.isInteger(v * 2)), g.title);
    assert.equal(base, Math.round(a * 35 + b * 25 + c * 25 + d * 15) / 10, g.title);
    assert.equal(score, Math.round(Math.max(0, base - minus + plus + recommendation) * 10) / 10, g.title);
    assert.equal(score, g.compositeScore, g.title);
  }
});

test('大厅 · 指定游戏各有 1 分推荐分', () => {
  for (const slug of ['marble-works', 'maxtd', 'paper-wardrobe', 'corner-coffee', 'cat-merge']) {
    const game = games.find(g => g.path === './games/' + slug + '/index.html');
    assert.equal(game.recommendationScore, 1, slug);
  }
});

test('大厅 · 推荐页只引用 12 个不同的已登记游戏，每款仍在原榜单中出现一次', () => {
  const picks = Array.from(window.GAME_PICKS);
  assert.equal(picks.length, 12);
  assert.equal(new Set(picks).size, picks.length);
  for (const id of picks) {
    const entry = './games/' + id + '/index.html';
    assert.equal(games.filter(game => game.path === entry).length, 1, id);
    assert.equal(rows.filter(row => row[3].includes('(.' + entry + ')')).length, 1, id);
  }
});

test('大厅 · 欢迎页和游戏列表加载同一版清单和译文', () => {
  const digest = s => require('node:crypto').createHash('sha256').update(s).digest('hex').slice(0, 12);
  for (const file of ['gamelist.js', 'games-i18n.js']) {
    const source = read(file).replace(/\r\n/g, '\n');
    const versions = [source, source.replace(/\n/g, '\r\n')].map(s => file + '?v=' + digest(s));
    const url = versions.find(version => read('games.html').includes(version));
    assert(url && read('index.html').includes(url), file);
  }
});
