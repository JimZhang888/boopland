// node --test tests/collection-340.test.cjs
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function load(slug, ...names) {
  const sandbox = vm.createContext({});
  sandbox.window = sandbox;
  for (const name of names) {
    const filename = 'games/' + slug + '/' + name + '.js';
    vm.runInContext(read(filename), sandbox, { filename });
  }
  return sandbox;
}

test('collection 340 • each tower defense game is searchable, localized and playable offline', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'), { window });
  const list = window.GAME_LIST;
  const collection = list.filter(item => item.searchAliases?.includes('噗通340'));
  assert.equal(collection.length, 10);
  const feed = read('docs/feed-start.md').split(/\r?\n/);
  for (const item of collection) {
    const slug = item.path.match(/^\.\/games\/([a-z0-9-]+)\/index\.html$/)?.[1];
    assert(slug && item.searchAliases.includes('塔防'), item.title);
    assert.equal(list.filter(r => r.path === item.path).length, 1);
    assert.equal(item.category, '策略');
    assert.match(item.color, /^#[0-9a-f]{6}$/i);
    assert.equal(path.dirname(item.path), path.dirname(item.cover));
    const bytes = fs.readFileSync(path.join(root, item.cover));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
    for (const lang of ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it']) {
      const card = r => lang === 'zh-CN' ? r : r.locales?.[lang];
      const entry = card(item);
      assert(entry?.title.trim() && entry.description.trim(), slug + ' ' + lang);
      assert.equal(list.filter(r => card(r)?.title === entry.title).length, 1, entry.title);
    }

    const html = read(item.path);
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc=["']([^"']+)["'][^>]*>/ig)];
    assert.match(scripts[0][1], /^\.\.\/\.\.\/game-loader\.js\b/);
    const sync = scripts.slice(1).filter(([tag, src]) => !/\basync\b/.test(tag) && !src.includes('analytics.js'));
    assert.equal(Number(scripts[0][0].match(/data-scripts=["']?(\d+)/)?.[1]), sync.length, slug);
    for (const shared of ['../../i18n.js', '../../analytics.js']) {
      assert.equal(scripts.filter(([, url]) => url.split('?')[0] === shared).length, 1);
    }
    for (const [, url] of scripts) {
      assert.doesNotMatch(url, /^(?:[a-z]+:|\/)/i);
      const file = path.join(path.dirname(item.path), url.split('?')[0]);
      assert(fs.statSync(path.join(root, file)).isFile(), file);
      new vm.Script(read(file), { filename: file });
    }
    assert.match(html, /href=["']\.\.\/\.\.\/games\.html/);
    const rows = feed.filter(line => line.includes('\x60' + slug + '\x60'));
    assert.equal(rows.length, 1, slug);
    assert.equal(rows[0].includes('random=1'), scripts[0][0].includes('data-random-start'), slug);
  }
});

test('collection 340 • lobby scores match the published rating breakdown', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'), { window });
  const ratings = read('docs/game-ratings.md').split(/\r?\n/).filter(line => /^\| \d+ \| \d+ \| /.test(line));
  const collection = window.GAME_LIST.filter(g => g.searchAliases?.includes('噗通340'));
  assert.equal(collection.length, 10);
  for (const game of collection) {
    const matches = ratings.filter(row => row.includes('(.' + game.path + ')'));
    assert.equal(matches.length, 1, game.title);
    const cells = matches[0].split('|').map(x => x.trim());
    const rank = ratings.indexOf(matches[0]) + 1;
    assert.equal(Number(cells[1]), rank, game.title);
    assert.equal(Number(cells[2]), Math.ceil(rank / 12), game.title);
    const [score, base, penalty, bonus, recommendation] = cells.slice(4, 9);
    const dimensions = cells.slice(9, 13).map(Number);
    assert.equal(dimensions.length, 4);
    assert(dimensions.every(n => n >= 0 && n <= 10 && Number.isInteger(n * 2)), game.title);
    const weighted = dimensions.reduce((sum, n, i) => sum + n * [3.5, 2.5, 2.5, 1.5][i], 0);
    assert.equal(base, weighted.toFixed(1), game.title);
    assert.equal(Number(score), Math.max(0, Number(base) - Number(penalty) + Number(bonus) + Number(recommendation)), game.title);
    assert.equal(game.compositeScore, Number(score), game.title);
  }
});

test('331 • honey is lost at the nest, never at pickup', () => {
  const game = load('honey-heist', 'meadow');
  const h = vm.runInContext('Meadow', game);
  for (let id = 0; id < h.boards.length; id++) {
    const s = h.newGame(id);
    assert(h.begin(s));
    let pickup = false;
    for (let t = 0; t < 90 / h.D && s.honey === h.stock; t++) {
      h.step(s, event => {
        if (event === 'take' && !pickup) {
          assert.equal(s.honey, h.stock);
          pickup = true;
        }
        if (event === 'lost') assert(pickup && s.honey < h.stock);
      });
    }
    assert(pickup && s.honey < h.stock, 'unopposed theft on map ' + id);
  }
});

test('332 • a moving train cannot be redirected and a wave retry restores the starting state', () => {
  const rail = load('night-rail-guard', 'rail').NightRail;
  for (let i = 0; i < rail.nights.length; i++) {
    const s = rail.fresh(i);
    const from = s.lane, dest = (from + 1) % 3;
    s.status = 'run';
    const ticks = rail.transit(s, dest);
    assert(rail.order(s, dest));
    assert.equal(rail.order(s, (dest + 1) % 3), false);
    for (let n = 1; n < ticks; n++) rail.tick(s);
    assert.equal(s.lane, from);
    rail.tick(s);
    assert.equal(s.lane, dest);
    assert.equal(s.move, null);
    assert.deepEqual(rail.retry(s), rail.fresh(i));
  }
});

test('333 • count each silk crossing once, excluding tangents and the extensions past the posts', () => {
  const { Silk } = load('silkwood-watch', 'engine');
  const hits = pts => {
    const d = [0];
    for (let i = 1; i < pts.length; i++) {
      d.push(d[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]));
    }
    return Array.from(Silk.crossings({ points: pts, d }, [5, 0], [5, 10]));
  };
  assert.deepEqual(hits([[0, 4], [5, 4], [10, 4]]), [5]);
  assert.deepEqual(hits([[0, 4], [5, 5], [0, 6]]), []);
  assert.deepEqual(hits([[0, 12], [10, 12]]), []);
  assert.deepEqual(hits([[0, 2], [10, 2], [10, 6], [0, 6]]), [5, 19]);
});

test('334 • upgrading a tower chooses a branch, and selling cannot duplicate gold', () => {
  const { SpiritPass: pass } = load('mountain-spirit-pass', 'campaign', 'engine');
  const variants = [];
  for (const branch of [1, 2]) {
    const battle = new pass.Battle(0), s = battle.s;
    const gold = s.gold;
    assert.equal(battle.construct(0, 1), false);
    assert.equal(s.gold, gold);
    assert(battle.upgrade(0, branch));
    assert.equal(s.towers[0].branch, branch);
    variants.push(pass.stats(s.towers[0]));
    assert(battle.sell(0));
    assert(s.gold <= gold);
    const balance = s.gold;
    assert.equal(battle.sell(0), false);
    assert.equal(s.gold, balance);
  }
  assert.notDeepEqual(variants[0], variants[1]);
});

test('335 • rafts cross the bay, stone cannons stay put and unused purchases are reversible', () => {
  const game = load('tidal-outposts', 'tides');
  const tide = vm.runInContext('Tides', game);
  for (let i = 0; i < tide.maps.length; i++) {
    const s = tide.create(i), money = s.coins;
    for (const raft of [true, false]) {
      assert(tide.act(s, 'build', 0, 0, raft, 0));
      assert.equal(tide.act(s, 'move', 0), raft);
      assert.equal(s.towers[0].to, raft ? 1 : 0);
      assert(tide.act(s, 'sell', 0));
      assert.equal(s.coins, money);
    }
  }
});

test('336 • production and recall conserve pinecones for both ammunition types', () => {
  const { Arsenal: a } = load('acorn-arsenal', 'engine');
  for (const [id, waves] of a.levels.entries()) {
    for (let wave = 0; wave < waves.length; wave++) {
      const s = a.make(id, wave), start = s.stock;
      for (const mode of [0, 1]) {
        s.mode = mode;
        assert(a.order(s, 0));
        assert.equal(a.tally(s, 0).all[mode] * (mode + 1) + s.stock, start);
        a.recall(s, 0);
        a.recall(s, 0);
        assert.equal(s.stock, start);
        assert.equal(a.tally(s, 0).all[mode], 0);
      }
    }
  }
});

test('337 • moving a ward keeps its level, targeting and cooldown without spending coins', () => {
  const { WardGame: w } = load('frost-thunder-wards', 'engine');
  const s = w.create(0);
  assert(w.action(s, 'focus', 0));
  const [a, b] = s.towers, balance = s.coin;
  assert(w.action(s, 'go'));
  for (let i = 0; i < 30; i++) w.step(s);
  const original = JSON.stringify(a);
  assert(w.action(s, 'swap', 0, 1));
  assert.equal(s.towers[0], b);
  assert.equal(s.towers[1], a);
  assert.equal(JSON.stringify(s.towers[1]), original);
  assert.equal(s.coin, balance);
});

test('338 • turning locks the ring for its travel time and changes axis only on arrival', () => {
  const { Starhold: star } = load('clockwork-starhold', 'engine');
  const s = star.create(4);
  assert(star.command(s, 'start'));
  const [outer, inner] = s.rings;
  const initial = outer.axis, other = inner.axis;
  assert(star.command(s, 'turn', 0));
  assert.equal(star.command(s, 'turn', 0), false);
  const travel = star.duration(s, 0);
  for (let n = 1; n < travel; n++) star.tick(s);
  assert.equal(outer.axis, initial);
  star.tick(s);
  assert.equal(outer.axis, initial ^ 1);
  assert.equal(inner.axis, other);
  assert.equal(outer.turn, 0);
});

test('339 • a deployed card cannot be drawn or played twice and recalling restores the deck', () => {
  const { Origami: game } = load('origami-bastion', 'engine');
  for (let seed = 0; seed < 40; seed++) {
    const r = game.run(0, false, seed);
    const b = r.b, ink = b.ink, id = b.hand[0];
    const available = () => [...b.hand, ...b.draw].filter(i => i != null);
    assert(game.build(r, 0, 0));
    assert(!available().includes(id));
    assert.equal(game.build(r, 0, 0), false);
    assert(game.recall(r, b.towers[0]));
    assert.equal(b.ink, ink);
    assert.deepEqual(available().sort((a, b) => a-b), Array.from(r.deck.keys()));
  }
});

test('340 • recorded play matches live fire and past days never spend today’s key', () => {
  const { Yesterday: y } = load('yesterday-watch', 'watch');
  for (let index = 0; index < y.levels.length; index++) {
    const s = y.replay(index, 0, [], 7);
    const order = y.cast(s, 0, 0);
    assert(order);
    assert(!y.cast(s, 0, 0));
    for (let i = 0; i < y.HZ * 3; i++) y.step(s);
    const tape = [[order]];
    const replay = y.replay(index, 0, tape, s.tick);
    for (const key of ['enemies', 'towers', 'hp', 'kills', 'used']) assert.deepEqual(replay[key], s[key]);
    const tomorrow = y.replay(index, 1, tape, order[0] - 1);
    assert.equal(tomorrow.towers.length, 0);
    y.step(tomorrow);
    assert.equal(tomorrow.towers.length, 1);
    assert.equal(tomorrow.towers[0].day, 0);
    assert.equal(y.keys(tomorrow), 1);
  }
});
