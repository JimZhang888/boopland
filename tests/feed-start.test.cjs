const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = name => fs.readFileSync(path.join(root, name), 'utf8');
const loader = new vm.Script(source('game-loader.js'), { filename: 'game-loader.js' });

// Run the real loader up to DOMContentLoaded, as seen by the game's startup script.
function open({ slug = 'pocket-traffic', query = 'random=1', optIn = true, lobby = false,
  db = new Map(), random = 0 } = {}) {
  const location = new URL('https://example.test/games/' + slug + '/index.html?' + query);
  const window = {
    frameElement: lobby ? { booplandPlayer: { reportProgress() {} } } : null,
    addEventListener() {}
  };
  const document = {
    currentScript: {
      src: new URL('../../game-loader.js', location).href,
      dataset: {}, hasAttribute: key => optIn && key === 'data-random-start'
    },
    createElement: () => ({ dataset: {} }), head: { append() {} }, addEventListener() {}
  };
  loader.runInNewContext({
    window, document, location, URL, setTimeout() {}, performance: { now: () => 0 },
    Math: Object.assign(Object.create(Math), { random: () => random }),
    localStorage: { getItem: key => db.get(key) ?? null, setItem: (key, value) => db.set(key, value) }
  });
  return window.BooplandFeed;
}

test('only opted-in direct entries with random=1 use the feed', () => {
  for (const query of ['', 'lang=zh-CN', 'random', 'random=0', 'random=true', 'random=1&trial=daily']) {
    assert.equal(open({ query }), undefined);
  }
  assert.equal(open({ lobby: true }), undefined);
  assert.equal(open({ optIn: false }), undefined);
  assert.equal(open({ query: 'lang=zh-CN&random=1' }).pick(99), 0);
});

test('the first half rounds down, including for odd and small catalogues', () => {
  for (const total of [1, 2, 3, 4, 6, 35, 72, 99, 100]) {
    const upper = Math.max(1, Math.floor(total / 2)) - 1;
    assert.equal(open({ random: 0.999999 }).pick(total), upper);
    const db = new Map();
    const recent = [];
    for (let i = 0; i < 15; i++) {
      const feed = open({ db });
      const index = feed.pick(total);
      assert.ok(index >= 0 && index <= upper && !recent.includes(index));
      assert.equal(feed.pick(total), index);
      recent.unshift(index);
      recent.splice(Math.min(5, upper));
    }
  }
});

test('only recent starts cross visits, scoped to one game even when language changes', () => {
  const db = new Map([['progress', 'ordinary']]);
  const first = open({ db });
  assert.equal(first.pick(99), 0);
  assert.equal(first.storage.getItem('progress'), null);
  first.storage.setItem('progress', 17);
  assert.equal(first.storage.getItem('progress'), '17');
  const next = open({ db, query: 'random=1&lang=ja' });
  assert.equal(next.pick(99), 1);
  assert.equal(next.storage.getItem('progress'), null);
  first.storage.removeItem('progress');
  assert.equal(first.storage.getItem('progress'), null);
  assert.equal(db.get('progress'), 'ordinary');
  assert.equal(open({ db, slug: 'cat-sokoban' }).pick(72), 0);
  assert.equal(db.size, 3);
});

test('invalid or unavailable storage does not prevent a fresh game', () => {
  const db = new Map();
  open({ db }).pick(99);
  const key = [...db.keys()][0];
  db.set(key, 'malformed');
  assert.equal(open({ db }).pick(99), 0);
  db.set(key, '[100,0,1,"2",null,-1]');
  assert.equal(open({ db }).pick(6), 2);
  const blocked = open({ db: null, random: 0.5 });
  assert.equal(blocked.pick(99), 24);
  blocked.storage.setItem('key', 'ok');
  assert.equal(blocked.storage.getItem('key'), 'ok');
});

test('the lobby stores plain paths and only independent entries opt in', () => {
  const window = {};
  vm.runInNewContext(source('gamelist.js'), { window });
  const enabled = new Set();
  for (const game of window.GAME_LIST) {
    assert.doesNotMatch(game.path, /[?&]random=/);
    const entry = source(game.path);
    if (/<script\b[^>]*game-loader\.js[^>]*\bdata-random-start\b/.test(entry)) enabled.add(game.path);
  }
  assert.ok(enabled.has('./games/pocket-traffic/index.html'));
  assert.ok(!enabled.has('./games/clockwork-town/index.html'));
});
