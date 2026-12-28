'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const window = { BooplandI18n: { register(scope, labels) { window[scope] = labels; } } };
vm.runInNewContext(read('gamelist.js'), { window });
vm.runInNewContext(read('games-i18n.js'), { window });
const games = window.GAME_LIST;
const menu = read('games.html').match(/<select id="category-filter"[^>]*>([\s\S]*?)<\/select>/)[1];
const options = [...menu.matchAll(/<option value="([^"]+)" data-i18n="(category\w+)"/g)];
const groups = [...menu.matchAll(/<optgroup label="([^"]+)" data-group="([^"]+)"/g)];

test('every category is populated and every gameplay tag has a menu entry', () => {
  const base = new Set(['休闲', '益智', '解谜', '动作', '策略', '棋牌']);
  const registered = new Set();
  for (const game of games) {
    assert(base.has(game.category), game.title);
    registered.add(game.category);
    const genres = game.genres ?? [];
    assert(Array.isArray(genres), game.title);
    assert.equal(new Set(genres).size, genres.length, game.title);
    for (const genre of genres) {
      assert(!base.has(genre), game.title);
      registered.add(genre);
    }
  }
  const values = options.map(([, value]) => value);
  assert.equal(values.length, new Set(values).size);
  assert.deepEqual(new Set(values), registered);
});

test('groups and options have distinct labels in each lobby language', () => {
  assert(groups.length > 0);
  for (const lang of ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it']) {
    assert(window.lobby[lang].picks?.trim(), lang + ' picks');
    for (const entries of [groups, options]) {
      const labels = entries.map(([, value, key]) => {
        const label = window.lobby[lang][key];
        assert(label?.trim(), lang + ' ' + key);
        if (lang === 'zh-CN') assert.equal(label, value);
        return label;
      });
      assert.equal(new Set(labels).size, labels.length, lang);
    }
  }
});

test('featured filters include older titles and cross-category collections', () => {
  function hasGenre(slug, genre) {
    const game = games.find(g => g.path === './games/' + slug + '/index.html');
    assert(game?.genres?.includes(genre), slug + ' ' + genre);
  }
  hasGenre('maxtd', '塔防');
  hasGenre('paper-wardrobe', '穿衣搭配');
  hasGenre('goddess-wardrobe', '穿衣搭配');
  hasGenre('daqian-poet', '剧情流');
  hasGenre('paper-storyteller', '剧情流');
  for (const [alias, genre] of [['噗通340', '塔防'], ['噗通3D', '3D休闲']]) {
    const collection = games.filter(g => g.searchAliases?.includes(alias));
    assert(collection.length > 0);
    for (const game of collection) assert(game.genres?.includes(genre), game.title);
  }
});
