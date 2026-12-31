'use strict';
// Run with node --test tests/collection-476.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'),
  path = require('node:path'),
  fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.resolve(root, f), 'utf8');
const window = {};
vm.runInNewContext(read('gamelist.js'), { window });
const catalogue = window.GAME_LIST;
const group = catalogue.filter((g) => g.searchAliases?.includes('噗通476'));
const dir = (n) => path.resolve(root, path.dirname(catalogue[n - 1].path));
const lang = ['en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];

test('噗通476 能检索全部 10 款，入口、14 语、脚本、封面和评分与清单一致', () => {
  assert.equal(group.length, 10);
  const report = read('docs/game-rating-reports/collection-476.md');
  const ratings = read('docs/game-ratings.md').split('## 全部评分')[1].split(/\r?\n/);
  const titles = new Set();
  for (const [i, game] of group.entries()) {
    const { title, description, locales, cover, searchAliases, compositeScore } = game;
    const n = i + 467,
      base = dir(n);
    assert.equal(catalogue[n - 1], game);
    assert.equal(catalogue.filter((g) => g.path === game.path).length, 1);
    assert(title && description && !titles.has(title));
    titles.add(title);
    assert(searchAliases.includes(String(n)));
    for (const l of lang) assert(locales[l].title && locales[l].description, title + ' ' + l);
    assert.equal(path.dirname(cover), path.dirname(game.path));
    assert.equal(fs.readFileSync(path.join(root, cover)).toString('ascii', 8, 12), 'WEBP');
    const page = read(game.path);
    assert(page.includes('../../games.html') && page.includes('../../i18n.js'), title);
    const loader = page.match(/<script[^>]+game-loader\.js[^>]*data-scripts="(\d+)"[^>]*>/);
    assert(loader && loader.index < page.indexOf('<body'), title);
    const sources = [...page.slice(page.indexOf('<body')).matchAll(/<script[^>]*src="([^"]+)"/g)];
    assert.equal(sources.length, Number(loader[1]), title);
    for (const [, file] of sources) {
      const filename = path.resolve(base, file.split('?')[0]);
      new vm.Script(read(filename), { filename });
    }
    const row = report.split(/\r?\n/).find((line) => line.startsWith('| ' + n + ' |'));
    assert(row?.includes(title));
    // The collection report is a dated snapshot. Later reviews update the live table.
    const initial = row.split(' | ');
    const dims = initial.slice(3, 7).map(Number);
    assert(dims.every((v) => v > 0 && v <= 10 && Number.isInteger(v * 2)));
    assert.equal(
      Math.round(dims.reduce((sum, v, i) => sum + v * [35, 25, 25, 15][i], 0)) / 10,
      Number(initial[7]),
      title,
    );
    const current = ratings.find((line) => line.includes('(.' + game.path + ')'));
    assert(current, title);
    assert.equal(Number(current.split('|')[4]), compositeScore, title);
  }
});

const entries = (ids) =>
  ids.map((n) => ({
    ...catalogue[n - 1],
    n,
    slug: path.basename(dir(n)),
  }));
test('噗通476 · 战局交互与14 语对齐', () => {
  for (const { title, slug, locales, path: src } of entries([467, 471])) {
    const folder = path.dirname(src);
    const messages = {};
    vm.runInNewContext(read(path.join(folder, 'words.js')), {
      BooplandI18n: {
        register(scope, t) {
          assert.equal(scope, slug);
          Object.assign(messages, t);
        },
      },
    });
    for (const l of ['zh-CN', ...lang]) {
      assert.equal(messages[l].title, l === 'zh-CN' ? title : locales[l].title);
      assert.deepEqual(Object.keys(messages[l]), Object.keys(messages['zh-CN']));
      for (const [k, v] of Object.entries(messages[l])) {
        assert.equal(typeof v, 'string');
        assert(v.length);
        const vars = (s) => [...s.matchAll(/{(w+)}/g)].map((x) => x[1]).sort();
        assert.deepEqual(vars(v), vars(messages['zh-CN'][k]), l + ' ' + k);
      }
    }
  }
});

{
  const { test } = require('node:test'),
    assert = require('node:assert/strict'),
    vm = require('node:vm'),
    fs = require('node:fs'),
    path = require('node:path');
  const load = (slug) => {
    const base = path.resolve(__dirname, '../games', slug),
      window = {};
    vm.runInNewContext(fs.readFileSync(path.join(base, 'levels.js'), 'utf8'), { window });
    return {
      r: require(path.join(base, 'rules.js')),
      levels: JSON.parse(JSON.stringify(window.BattleBook)),
    };
  };
  for (const [slug, count] of [
    ['matchstick-quest', 144],
    ['rogue-backs', 108],
  ]) {
    const { r, levels } = load(slug);
    test(slug + ' · 逐关和远征全题库验证最优解，不能通过跳步或覆盖原局获胜', () => {
      assert.equal(levels.length, count);
      assert.equal(new Set(levels.map(([row]) => JSON.stringify(row))).size, count);
      for (const [row, score] of levels) {
        let s = r.begin(row);
        const { line, score: best } = r.solve(s);
        assert.equal(best, score);
        for (const m of line) {
          assert(r.moves(s).includes(m));
          const frozen = JSON.stringify(s);
          const next = r.play(s, m);
          assert.equal(JSON.stringify(s), frozen);
          if (r.masks) {
            const a = r.values(s),
              b = r.options(s).find((x) => x.m === m).values;
            const diffs = a.map((v, i) => r.masks[v] ^ r.masks[b[i]]);
            assert.equal(diffs.filter(Boolean).length, 2);
            assert(diffs.every((n) => !(n & (n - 1))));
            const sum = (ds) =>
              ds.reduce((n, x) => n + r.masks[x].toString(2).replaceAll('0', '').length, 0);
            assert.equal(sum(a), sum(b));
            const { lock } = r.incoming(s);
            if (lock >= 0) assert.equal(a[lock], b[lock]);
          } else {
            assert(next.next.length <= 2);
            if (m < r.ROCK) assert.equal(next.next.at(-1), r.spawn(r.back(s.hand[m])));
          }
          s = next;
        }
        assert.equal(s.end, 1);
        assert.equal(r.value(s), score);
        assert.deepEqual(r.moves(s), []);
        if (r.masks) assert(s.hp > 0 && s.foe === 0);
        else assert(s.hp > 0 && !s.next.length && !s.queue.length);
        assert.throws(() => r.play(s, line.at(-1)));
      }
    });
  }
  test('借一笔打魔王 · 同样开局，单击需要剑，双击必须给盾', () => {
    const { r, levels } = load('matchstick-quest');
    for (const i of [0, 1]) {
      const s = r.begin(levels[i][0]),
        victories = r.moves(s).filter((m) => r.play(s, m).end === 1);
      assert.equal(victories.length, 2);
      assert(victories.every((m) => Math.floor(r.decode(m)[1] / 7) === (i ? 1 : 2)));
      assert.throws(() => r.play(s, r.encode(5, 1)));
    }
    const saved = r.play(r.begin([1, 8, 5, 1, 9, 3]), r.encode(5, 11));
    assert.equal(saved.shield, 3);
    assert.equal(saved.hp, 1);
    assert.equal(saved.sword, 1);
    const exact = r.play(r.begin([1, 6, 5, 1, 69]), r.encode(5, 14));
    assert.equal(exact.error, 'over');
  });
  test('打出去的牌成精了 · 顺序、连爆、回合上限与欠下的牌背', () => {
    const { r, levels } = load('rogue-backs');
    const play = (...log) => log.reduce(r.play, r.begin(levels[0][0]));
    assert.equal(play(0, 1).end, 0);
    assert.equal(play(0, 1, 9, 8).end, 1);
    assert.equal(play(1, 0, 9, 8).end, -1);
    const initial = r.begin([2, 1, [0], [13], 0]);
    assert.equal(r.play(initial, 0).error, 'time');
    assert.deepEqual(r.strike([1, 1, 13], -1).queue, []);
    assert.deepEqual(r.strike([1, 44], -1).queue, [41]);
    assert.equal(r.damage([31, 1]), 3);
    for (const [row] of levels) {
      const s = r.begin(row);
      assert(!r.solve({ ...s, hand: [] }));
      if (s.swaps) assert(!r.solve({ ...s, swaps: 0 }));
    }
  });
}

{
  const { test } = require('node:test');
  const assert = require('node:assert/strict');
  const vm = require('node:vm');
  const fs = require('node:fs'),
    path = require('node:path');
  const data = entries([468, 469]);
  const gameFile = (n) => path.join(__dirname, '../games', data[n - 468].slug, 'game.js');
  const read = (n) => fs.readFileSync(gameFile(n), 'utf8');
  const inspect = (n) => (s) =>
    s.replace(
      /return \{\s+draw,\s+update,/,
      'return { peek(){return {' +
        (n === 468
          ? 'shopping,gear,reserve,kit,wave,rider,herd,jumps,brakes,caught,during,saved,chosen,available,spot,guide,select,shoot,advise,history'
          : 'series,round,completed,reward,repairSlot,charged,ball,mode,bricks,loose,slots,px,choice,darts,focus,hp,flight,chain,caught,guide,uses,bounces,impact,grab,press,count,target') +
        '}},draw,update,',
    );
  function game(n, stage, shuffle = 11) {
    let txt = read(n).split('const ink =')[1].split('boot(window.BooplandFeed')[0];
    txt = 'const ink =' + inspect(n)(txt);
    const stub = {
      W: n === 468 ? 528 : 460,
      H: n === 468 ? 490 : 544,
      phase: 'live',
      shuffle,
      keys: new Set(),
      t: (x) => x,
      spark() {},
      book: { best: [], medals: [] },
      save() {
        stub.banked = { points: stub.book.best[stage], cleared: stub.book.medals[stage] };
      },
      now: 0,
      stage,
      free: 32,
      tour: Math.max(0, stage - 23),
      reduced: { matches: false },
      result: null,
      complete(points, stars) {
        stub.result = { points, stars };
        stub.phase = 'ending';
      },
    };
    vm.runInNewContext(
      txt +
        '\n game=create(tour?Math.min(23,4+2*tour):stage);' +
        (n === 468
          ? 'this.supplies=supplies;this.formations=formations;this.plan=plan;this.carries=carries;this.column=column;this.nextOrder=nextOrder'
          : 'this.contact=contact;this.pattern=pattern;this.boards=boards;this.catchZone=catchZone;this.projection=projection'),
      stub,
    );
    let api = stub.game,
      inputs = [];
    const send = (name, ...args) => {
      api[name](...args);
      inputs.push([stub.now, name, ...args]);
    };
    const advance = (dt = 1 / 120) => {
      while (!stub.result && dt > 1e-9) {
        let d = Math.min(1 / 120, dt);
        stub.now += d;
        api.update(d);
        dt -= d;
      }
    };
    return { stub, api, send, advance, inputs };
  }
  function ride(stage, shuffle = 11) {
    let { stub: h, api: g, send, advance, inputs } = game(468, stage, shuffle),
      rounds = [];
    for (let i = 0; i < 32 && !h.result; i++) {
      let state = g.peek(),
        { herd, jumps, brakes, spot, rider } = state;
      let m = h.nextOrder(
        herd,
        jumps,
        brakes,
        herd.find((b) => b.id === rider),
      );
      if (!m) throw Error('No solution ' + stage);
      let p = spot(herd.find((b) => b.id === m.id));
      send('down', p.x, p.y, 1);
      send('action', Number(m.hold), true);
      send('action', Number(m.hold), false);
      if (!g.peek().during) throw Error('no shot');
      rounds.push([m.id, Number(m.hold)]);
      advance(1.67);
    }
    return { stage, result: h.result, waves: g.peek().saved, rounds, inputs };
  }
  function bat(stage, shuffle = 11, attempt = 0, maxTime = 135) {
    let { stub: h, api: g, send, advance, inputs } = game(469, stage, shuffle),
      drag = false,
      prev = -1,
      ev = 0,
      lastSeq = 0;
    let recall = 0,
      throwCount = 0,
      served = 0,
      gum = 0;
    function act(i) {
      send('action', i, true);
      send('action', i, false);
      drag = false;
    }
    const tap = (x, y) => {
      send('down', x, y, 2);
      send('up', x, y, 2);
    };
    let v = g.peek();
    for (let frame = 0; frame < maxTime * 16 && !h.result; frame++) {
      v = g.peek();
      let targets = v.bricks.filter((b) => b.hp && b.type === 'G');
      if (!targets.length) break;
      let { ball, mode, px, focus, slots, loose } = v;
      if (mode === 'shop') {
        act(0);
      } else if (mode === 'aim' || mode === 'throw') {
        let x = mode === 'aim' ? ball.x : px + 58 * (v.choice - 1),
          y = mode === 'aim' ? ball.y : 430;
        let path = (b) => {
          let m = (x - b.x) / (y - b.y);
          return v.bricks.filter(
            (p) =>
              p.hp &&
              !targets.includes(p) &&
              p.y > b.y &&
              Math.abs(x - (y - p.y) * m - p.x) < 37 + Math.abs(m) * 21,
          ).length;
        };
        targets.sort((a, b) => path(a) - path(b) || (attempt % 2 ? 1 : -1) * (a.x - b.x));
        let b = targets[attempt > 1 && ev++ % 4 === 2 ? targets.length - 1 : 0];
        if (mode === 'aim' && v.uses === 0 && stage === 0 && served === 0)
          b = targets.find((b) => b.x === 230) || b;
        if (mode === 'aim') served++;
        else throwCount++;
        tap(b.x, b.y);
        drag = false;
        prev = -1;
      } else if (mode === 'fly') {
        if (
          v.charged &&
          v.darts.length === 0 &&
          slots.some(Boolean) &&
          v.uses + v.bounces + v.caught > 0 &&
          ball.vy < 0 &&
          ball.y > 310
        ) {
          act(0);
        } else if (
          focus >= 3 &&
          ((ball.vy > 0 && ball.y > 403 && Math.abs(ball.x - px) > 64) ||
            (ball.y > 376 && ball.vy < 0 && v.bounces > 0 && v.bounces !== lastSeq))
        ) {
          act(1);
          recall++;
          lastSeq = v.bounces;
        } else {
          let x = px;
          if (ball.vy > 0 && ball.y > 166) {
            let dt = (445 - ball.y) / ball.vy,
              aim = ball.x + ball.vx * dt;
            while (aim < 25 || aim > 435) {
              if (aim < 25) aim = 50 - aim;
              if (aim > 435) aim = 870 - aim;
            }
            let b = targets[(attempt + v.bounces) % targets.length],
              theta = Math.atan2(b.x - aim, 445 - b.y);
            x = aim - 52 * theta;
          } else if (loose.length && loose[0].y > 240) x = loose[0].x;
          else if (ball.y < 290) x = ball.x;
          x = Math.round(x);
          if (Math.abs(prev - x) > 4) {
            send(drag ? 'move' : 'down', x, 480, 1);
            drag = true;
            prev = x;
          }
        }
      }
      advance(1 / 16);
    }
    v = g.peek();
    return {
      stage,
      result: h.result,
      time: +h.now.toFixed(2),
      score: v.count + '/' + v.target,
      uses: v.uses,
      hp: v.hp,
      caught: v.caught,
      bounces: v.bounces,
      recall,
      throwCount,
      served,
      inputs,
    };
  }

  for (const row of entries([468, 469])) {
    const dir = path.join(__dirname, '../games', row.slug);
    test(row.slug + ' • static data and language contract', () => {
      let read = (name) => fs.readFileSync(path.join(dir, name), 'utf8'),
        html = read('index.html'),
        src = read('game.js'),
        dict = {};
      new vm.Script(src);
      assert.match(html, /data-random-start/);
      assert.match(src, /BooplandFeed\?\.pick\(stages\)/);
      assert.match(src, /BooplandFeed\?\.storage/);
      assert.match(html, /game-loader\.js\?v=2/);
      assert.equal(fs.readFileSync(path.join(dir, 'cover.webp')).slice(8, 12).toString(), 'WEBP');
      vm.runInNewContext(read('words.js'), {
        BooplandI18n: {
          register(k, d) {
            assert.equal(k, row.slug);
            dict = d;
          },
        },
      });
      assert.deepEqual(Object.keys(dict), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it']);
      for (const [lang, words] of Object.entries(dict)) {
        assert.deepEqual(Object.keys(words), Object.keys(dict['zh-CN']));
        assert.equal(words.title, lang === 'zh-CN' ? row.title : row.locales[lang].title);
        assert.equal(words.guide, lang === 'zh-CN' ? row.description : row.locales[lang].description);
        for (const [, key] of src.matchAll(/\b(?:t|tell|notice)\('([a-zA-Z]+)'/g))
          assert(words[key], lang + ' missing ' + key);
        for (const [, key] of html.matchAll(/data-i18n(?:-label|-title)?="[^."]+\.([^"]+)"/g))
          if (key !== 'back') assert(words[key], key);
        for (const text of Object.values(words)) assert(text.trim());
      }
    });
  }
  test('468 • 24 base and 8 chain challenges each play through by pointing and firing', () => {
    let waves = 0,
      total = 0;
    for (let level = 0; level < 32; level++) {
      let run = ride(level);
      assert.equal(run.result?.stars, 3, 'level ' + level);
      waves += run.waves;
      total += run.rounds.length;
    }
    assert.equal(waves, 45);
    assert(total > 100);
  });
  test('468 • every sampled three-wave remix clears, including seed zero', () => {
    let distinct = new Set();
    for (let i = 0; i < 72; i++) {
      let r = ride(32, i * 319);
      assert.equal(r.result?.stars, 3);
      assert.equal(r.waves, 3);
      distinct.add(JSON.stringify(r.rounds));
    }
    assert(distinct.size > 35);
  });
  test('468 • first and later transfers both necessary in real boards', () => {
    const h = game(468, 0).stub;
    function wins(herd, jumps, brakes, rider, chain = []) {
      if (herd.length === 1) return [chain];
      if (herd.some((b) => b.col >= 6)) return [];
      const choices = herd.filter((b) => h.carries(rider, b, jumps)),
        paths = [];
      for (const v of choices)
        for (let stop = 0; stop <= Math.min(1, brakes); stop++) {
          const now = h.plan(herd, v.id, stop).filter((b) => b.hp > 0);
          paths.push(
            ...wins(
              now,
              jumps - Number(!!rider && rider.id !== v.id),
              brakes - stop,
              now.find((b) => b.id === v.id),
              [...chain, v.id],
            ),
          );
        }
      return paths;
    }
    const route = (level) => {
      let [map, j, k] = h.formations[level][0];
      return wins(h.column(map), j, k, null).map((a) => a.findIndex((v) => v !== a[0]));
    };
    assert.deepEqual(route(1), [1]);
    assert.deepEqual(route(4), [2]);
    let [code, j] = h.formations[10][0];
    assert.equal(wins(h.column(code), j, 0, null).length, 0);
  });
  test('468 • a missed transfer can be undone after a breach and replayed with a hint', () => {
    let { api, advance, send, stub } = game(468, 1);
    const fire = () => {
      send('action', 0, true);
      advance(1.75);
    };
    fire();
    assert.equal(api.peek().available().length, 2);
    fire();
    fire();
    assert(api.peek().caught);
    send('key', 'KeyZ', true);
    assert.equal(api.peek().caught, false);
    send('key', 'KeyZ', true);
    assert.equal(api.peek().herd.length, 2);
    send('key', 'KeyH', true);
    assert.equal(api.peek().guide.id, 0);
    fire();
    assert.equal(stub.result.stars, 1);
  });
  test('468 • strict range, armored hits, protected driver and chained bomb in special 1', () => {
    let h = game(468, 24).stub,
      [code] = h.formations[24][0];
    let next = h.plan(h.column(code), 3, false);
    assert.equal(next.filter((v) => v.hp).length, 1);
    let [driver, other] = h.plan(
      [
        { id: 0, col: 4, lane: 0, hp: 1, pace: 1 },
        { id: 1, col: 3, lane: 0, hp: 2, pace: 1 },
      ],
      0,
      true,
    );
    assert.equal(driver.col, 4);
    assert.equal(other.hp, 1);
    assert.equal(other.col, 3);
    assert(!h.carries({ id: 1, col: 5, lane: 0 }, { id: 0, col: 3, lane: 1 }, 1));
    assert(!h.carries({ id: 1, col: 5, lane: 0 }, { id: 0, col: 4, lane: 2 }, 1));
  });
  test('469 • ordinary, limited and randomized layouts all clear in simulated play', () => {
    let caught = 0,
      throws = 0;
    for (let level = 0; level <= 32; level++) {
      const r = bat(level);
      assert(r.result?.stars > 0, 'level ' + level);
      assert(r.bounces > 0);
      assert(r.throwCount <= r.bounces);
      caught += r.caught;
      throws += r.throwCount;
    }
    assert(caught > 60);
    assert(throws > 60);
  });
  test('469 • serving once and waiting is insufficient on all fixed boards', () => {
    for (let n = 0; n < 32; n++) {
      let { stub, send, advance } = game(469, n);
      send('action', 0, true);
      advance(25);
      assert(!stub.result?.stars, 'idle level ' + n);
    }
  });
  test('469 • all maps and both rail extrema keep every tile inside the rim', () => {
    let { stub } = game(469, 0);
    assert.equal(stub.boards.length, 32);
    for (let n = 0; n < 32; n++)
      for (let b of stub.pattern(n, 0).list) {
        let dx = b.moving ? 42 : 0;
        assert(b.x - dx - 28 >= 16 && b.x + dx + 28 <= 444);
        assert('GHLRSPaX'.includes(b.type));
      }
  });
  test('469 • fixed seams choose a wing with a repeatable angle from both inbound sides', () => {
    const { stub } = game(469, 0),
      slots = ['L', 'S', 'R'];
    assert.equal(stub.contact(slots, -29).kind, 'L');
    assert.equal(stub.contact(slots, -28.999).kind, 'S');
    assert.equal(stub.contact(slots, 28.999).kind, 'S');
    assert.equal(stub.contact(slots, 29).kind, 'R');
    for (let side of [-1, 1])
      for (let dx of [-30, 0, 30]) {
        const a = game(469, 0),
          v = a.api.peek();
        v.slots.splice(0, 3, ...slots);
        Object.assign(v.ball, { x: 230 + 32 * side, y: 445, vx: dx, vy: 245 });
        v.impact();
        assert(v.ball.vy < 0);
        assert.equal(Math.sign(v.ball.vx), -side);
        let out = v.ball.vx;
        v.impact();
        assert.equal(v.ball.vx, out);
        assert.equal(a.api.peek().bounces, 1);
      }
  });
  test('469 • trajectory guide meets a raised ramp before the flat surface', () => {
    const { stub } = game(469, 0),
      slots = ['L', null, null],
      ball = { x: 150, y: 380, vx: 90, vy: 230 };
    let start = stub.projection(230, slots, ball);
    assert(start.inside && start.h.kind === 'L');
    assert(start.x < ball.x + ((446 - ball.y) * ball.vx) / ball.vy);
  });
  test('469 • spring pierces two, gum allows re-aim, limited mode rejects a second part', () => {
    let game1 = game(469, 1),
      g = game1.api;
    for (let type of ['S', 'P']) {
      let v = g.peek();
      v.grab({ x: 230, type });
      v.ball.y = 430;
      v.ball.vy = 180;
      v.impact();
      if (type === 'S') {
        assert.equal(v.ball.power, 2);
        v.slots[1] = null;
      } else {
        assert.equal(g.peek().mode, 'aim');
        assert.equal(v.slots[1], null);
      }
    }
    let special = game(469, 24).api.peek();
    special.grab({ x: 230, type: 'P' });
    assert.equal(special.slots.filter(Boolean).length, 1);
  });
  test('469 • throwing requires a catch, consumes one charge and restores aiming after cancel', () => {
    let { api: g } = game(469, 0);
    g.action(1, true);
    assert.equal(g.peek().mode, 'aim');
    g.action(0, true);
    let v = g.peek();
    v.ball.y = 446;
    v.ball.vy = 122;
    v.impact();
    assert(g.peek().charged);
    g.action(0, true);
    assert.equal(g.peek().mode, 'throw');
    g.action(1, true);
    assert.equal(g.peek().mode, 'fly');
    g.action(0, true);
    g.action(0, true);
    assert(!g.peek().charged);
    assert.equal(g.peek().darts.length, 1);
    assert.equal(g.peek().slots[0], null);
  });
  test('469 • three-round cup can be completed, and endless banks the first clear immediately', () => {
    let cup = bat(33);
    assert(cup.result?.stars > 0);
    let { api, stub, send, advance } = game(469, 34),
      replay = bat(34, 11, 0, 80);
    for (let [at, k, ...args] of replay.inputs) {
      advance(at - stub.now);
      if (api.peek().mode === 'shop') break;
      send(k, ...args);
    }
    assert.equal(api.peek().mode, 'shop');
    assert(stub.banked?.points > 0);
    assert.equal(stub.banked.cleared, 1);
    let slots = api.peek().slots;
    slots[0] = 'L';
    send('down', 230, 454, 1);
    send('down', 230, 330, 1);
    send('action', 0, true);
    assert.equal(api.peek().slots[0], 'L');
    assert.equal(api.peek().slots[1], 'S');
    assert.equal(api.peek().mode, 'aim');
  });

  test('468 • all 24 supply layouts require a token and allow either loadout', () => {
    const { stub: h } = game(468, 33);
    const ordinary = new Set(h.formations.flat().map((v) => v[0]));
    assert.equal(new Set(h.supplies).size, 24);
    for (let code of h.supplies) {
      assert(!ordinary.has(code));
      const herd = h.column(code);
      assert.equal(h.nextOrder(herd, 1, 0, null), null);
      assert(h.nextOrder(herd, 1, 1, null));
      assert(h.nextOrder(herd, 2, 0, null));
    }
  });
  test('468 • three and five waves accept all 8 token sequences, and unspent tokens persist', () => {
    for (let seq of ['01', '10', '0011', '0101', '0110', '1001', '1010', '1100']) {
      const g = game(468, seq.length === 2 ? 33 : 34, 123 + Number(seq));
      const { api, stub, send, advance } = g;
      let n = 0;
      for (let turns = 0; turns < 45 && !stub.result; turns++) {
        let v = api.peek();
        if (v.shopping) {
          let k = Number(seq[n]);
          const before = v.reserve.slice();
          if (!v.reserve[1 - k]) {
            send('action', 1 - k, true);
            assert(api.peek().shopping);
          }
          send('action', k, true);
          assert.equal(api.peek().reserve[k], before[k] - 1);
          send('key', 'KeyZ', true);
          assert(api.peek().shopping);
          assert.deepEqual(api.peek().reserve, before);
          send('action', k, true);
          n++;
          continue;
        }
        let move = stub.nextOrder(
          v.herd,
          v.jumps,
          v.brakes,
          v.herd.find((b) => b.id === v.rider),
        );
        assert(move);
        let spot = v.spot(v.herd.find((b) => b.id === move.id));
        send('down', spot.x, spot.y, 1);
        send('action', Number(move.hold), true);
        advance(1.7);
      }
      assert.equal(stub.result?.stars, 3);
      assert.equal(api.peek().saved, seq.length + 1);
      assert.equal(api.peek().reserve.join(''), '00');
    }
  });
}

{
  const fs = require('node:fs'),
    path = require('node:path'),
    assert = require('node:assert/strict'),
    test = require('node:test');
  const root = path.resolve(__dirname, '../games');
  const engines = {};
  const meta = [
    [470, 'lying-chair', 'hear,options,forecast'],
    [473, 'sideways-orchard', 'trace,travel,direction'],
    [474, 'claw-duel', 'clash,split,hit'],
  ];
  for (let [n, dir, fn] of meta) {
    let js = fs.readFileSync(path.join(root, dir, 'game.js'), 'utf8');
    engines[n] = Function(
      js.slice(0, js.indexOf('const el = id => document')) +
        ';return {levels,reserve,solve,done,play,boot,series,restore,' +
        fn +
        '}',
    )();
  }
  function roundtrip(n, l, actions) {
    const { boot, play, done, restore } = engines[n];
    let s = boot(l),
      states = [s];
    for (const a of actions) {
      assert(!done(l, s));
      s = play(l, s, a);
      assert(s);
      states.push(s);
    }
    assert(done(l, s));
    const r = restore(l, { actions: [...actions, 'go'], cursor: actions.length - 1 });
    assert.deepEqual(r.states, states);
    assert(!done(l, r.states[r.cursor]));
    assert(done(l, r.states[r.cursor + 1]));
    assert.equal(play(l, s, 'go'), undefined);
    assert.equal(restore(l, { actions: [null, 'go'], cursor: 27 }).cursor, 0);
  }
  for (let [n] of meta) {
    test(n + ' · 60 stages and 144 reserve puzzles · 1000 reproducible sets', () => {
      const e = engines[n];
      assert.equal(e.levels.length, 60);
      assert.equal(e.reserve.length, 144);
      assert.equal(new Set([...e.levels, ...e.reserve].map(JSON.stringify)).size, 204);
      const found = new Set(),
        sets = new Set();
      for (let i = 0; i < 1000; i++) {
        const group = e.series(i);
        assert.deepEqual(group, e.series(i));
        assert.equal(new Set(group).size, 5);
        group.forEach((l) => found.add(l));
        sets.add(JSON.stringify(group));
      }
      assert.equal(found.size, 144);
      assert.equal(sets.size, 1000);
    });
  }
  test('470 · every possible chestnut and chair, every swap, every candidate verdict', () => {
    const { levels, reserve, options, hear, forecast, solve, boot, play } = engines[470];
    assert.deepEqual(options(levels[0])[levels[0].secret], [1, 0]);
    assert.deepEqual(solve(levels[0]), [[2, 3]]);
    for (let l of levels.concat(reserve)) {
      const n = l.q.length,
        possibilities = [];
      const ask = (box, lie, a, b) =>
        Array.from(l.q, (_, i) => {
          const k = +l.q[i === a ? b : i === b ? a : i];
          const yes =
            k === 0
              ? box < i
              : k === 1
                ? box > i
                : k === 2
                  ? box === i
                  : k === 3
                    ? Math.abs(i - box) === 1
                    : k === 4
                      ? Math.abs(i - box) === 2
                      : i % 2 === box % 2;
          return Number(i === lie ? !yes : yes);
        }).join('');
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) if (ask(i, j) === l.bits) possibilities.push([i, j]);
      assert(possibilities.length >= 3);
      assert.deepEqual(options(l), possibilities);
      let ok = [];
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const table = possibilities.map(([b, c]) => ask(b, c, i, j));
          assert.deepEqual(table, forecast(l, [i, j]).table);
          const unique = table.length === new Set(table).size;
          const k = ['a' + i, 'a' + j, 'go'].reduce((s, a) => play(l, s, a), boot(l));
          assert.equal(k.reveal, unique);
          if (unique) ok.push([i, j]);
        }
      assert.equal(ok.length, 1);
      assert.deepEqual(ok, solve(l));
      for (let [k, [box, chair]] of possibilities.entries())
        roundtrip(470, { ...l, secret: k }, [
          ...ok[0].map((i) => 'a' + i),
          'go',
          'b' + box,
          'a' + chair,
          'go',
        ]);
    }
  });
  test('473 · every mask, exit lane, star, twin and merged basket', () => {
    const { levels, reserve, trace, solve, boot, play } = engines[473];
    assert.deepEqual(solve(levels[0]), [1]);
    let count = 0,
      stars = 0,
      twins = 0,
      shared = 0;
    for (let l of levels.concat(reserve)) {
      if (l.keys.length) stars++;
      if (l.rows.flat().length > l.size) twins++;
      if (new Set(l.fruit.map((f) => f[1])).size !== l.fruit.length) shared++;
      let answers = [];
      for (let m = 0; m < 1 << l.size; m++) {
        count++;
        const runs = l.fruit.map(([start, goal]) => {
          let x = start,
            p = [start];
          for (let row of l.rows) {
            const pad = row.find(([a, w]) => x >= a && x < a + w);
            if (pad) {
              const [a, w, k, invert] = pad,
                dx = Boolean(m & (1 << k)) !== Boolean(invert) ? 1 : -1;
              while (x >= a && x < a + w) x += dx;
            }
            p.push(x);
          }
          return p;
        });
        const t = trace(l, m);
        assert.deepEqual(
          t.runs.map((r) => r.track),
          runs,
        );
        const ok =
          runs.every((p, i) => p.at(-1) === l.fruit[i][1]) &&
          l.keys.every(([y, x]) => runs.some((p) => p[y] === x));
        assert.equal(ok, t.ok);
        if (ok) answers.push(m);
      }
      assert.equal(answers.length, 1);
      assert.deepEqual(answers, solve(l));
      assert.notEqual(answers[0], l.start);
      assert.equal(play(l, play(l, boot(l), 'go'), 'go'), undefined);
      let path = [];
      for (let i = 0; i < l.size; i++) if ((answers[0] ^ l.start) & (1 << i)) path.push('a' + i);
      roundtrip(473, l, ['go', ...path, 'go']);
    }
  });
  test('474 · beat resolution, simultaneous KO, carried HP and all reachable branches', () => {
    const { levels, reserve, solve, clash } = engines[474];
    assert.deepEqual(solve(levels[0]), [[1]]);
    assert.deepEqual(solve(levels[1]), [[2]]);
    assert.deepEqual(clash(levels[0].waves[0], 0, 2).beats, [
      [2, 2],
      [0, 0],
    ]);
    let rounds = 0,
      choices = 0,
      multi = 0;
    for (let l of levels.concat(reserve)) {
      let good = [];
      function tree(hp, i, actions) {
        if (i === l.waves.length) {
          good.push(actions);
          return;
        }
        let w = l.waves[i],
          poss = 0;
        for (let k = 0; k < 4 - w[2]; k++) {
          choices++;
          let a = [],
            b = [];
          w[0].forEach((v, j) => (j === k || j === k + w[2] ? a : b).push(v));
          let x = hp,
            y = w[1],
            beats = [];
          for (let j = 0; j < 2 && x * y > 0; j++) {
            rounds++;
            let left = a[j],
              right = b[j];
            if (left === 'R') {
              left = Math.max(0, Number(right) || 0);
              right = 0;
            }
            if (right === 'R') {
              right = Math.max(0, Number(left) || 0);
              left = 0;
            }
            const u = Math.max(0, left),
              v = Math.max(0, right);
            x = Math.max(0, x - Math.max(0, v - Math.max(0, -left)));
            y = Math.max(0, y - Math.max(0, u - Math.max(0, -right)));
            beats.push([x, y]);
          }
          assert.deepEqual(beats, clash(w, k, hp).beats);
          if (x > 0 && y === 0) {
            poss++;
            tree(x, i + 1, actions.concat(k));
          }
        }
        if (poss > 1) multi++;
      }
      tree(l.hp, 0, []);
      assert.equal(good.length, 1);
      assert.deepEqual(good, solve(l));
      roundtrip(
        474,
        l,
        good[0].flatMap((k) => ['a' + k, 'go']),
      );
    }
  });

  test('473 · every blind-drop budget is attainable without preview or undo', () => {
    const e = engines[473];
    let seen = new Set();
    for (let i = 0; i < 1000; i++)
      for (let l of e.series(i)) {
        if (seen.has(l)) continue;
        seen.add(l);
        const target = e.solve(l)[0];
        const minimum = (l.start ^ target).toString(2).split('1').length - 1;
        let s = e.boot(l);
        for (let j = 0; j < l.size; j++) if ((s.mask ^ target) & (1 << j)) s = e.play(l, s, 'a' + j);
        assert.equal(s.flips, minimum);
        assert(e.done(l, e.play(l, s, 'go')));
      }
    assert.equal(seen.size, 144);
  });
  test('474 · five-puzzle survival sets are beatable without sacrificing a life', () => {
    const e = engines[474];
    const lengths = [];
    for (let c = 0; c < 1000; c++) {
      const pack = e.series(c);
      lengths.push(pack.reduce((v, l) => v + l.waves.length, 0));
      for (let l of pack) {
        let s = e.boot(l);
        for (let i of e.solve(l)[0]) {
          s = e.play(l, e.play(l, s, 'a' + i), 'go');
          assert(!s.failed);
        }
        assert(e.done(l, s));
      }
    }
    assert.equal(lengths[5], 15);
    assert.equal(Math.max(...lengths), 15);
  });
}

{
  // Standalone regression suite. Reads the production game scripts.
  const fs = require('node:fs'),
    path = require('node:path'),
    assert = require('node:assert/strict'),
    test = require('node:test');
  const rows = entries([472, 475, 476]);
  const dir = (n) => path.resolve(__dirname, '../games', rows.find((v) => v.n === n).slug);
  function model(n) {
    const src = fs.readFileSync(path.join(dir(n), 'game.js'), 'utf8');
    return Function(
      src.slice(src.indexOf('const pi ='), src.indexOf('function at(')) +
        src.slice(src.indexOf('const M = (() =>'), src.indexOf('const app = (() =>')) +
        'return M',
    )();
  }

  {
    test('472 · all 72 routes preserve donor motion exactly through catches and landing', () => {
      const m = model(472);
      let handoffs = 0,
        timed = 0,
        segments = 0;
      for (let variant of [0, 1])
        for (let i = 0; i < 36; i++) {
          let state = m.initial(i, variant);
          while (!state.end) {
            let prepared = m.assist(state);
            assert.ok(prepared);
            let arc = m.segment(prepared);
            assert.equal(arc.ok, true, [i, variant, prepared.j, prepared.p].join('/'));
            assert.ok(arc.err <= 7);
            if (arc.mid) handoffs++;
            if (arc.board.timed) timed++;
            for (let j = 0; j < arc.points.length; j++) {
              const [dx, dy] = m.vector(prepared.k, j / 100);
              assert.deepEqual(arc.points[j], [arc.start[0] + dx, arc.start[1] + dy]);
            }
            assert.equal(arc.ms, (m.recordings[prepared.k][2] * (arc.points.length - 1)) / 100);
            if (arc.board.bar && !arc.mid) assert.ok(arc.chimed > 0);
            state = m.advance(prepared);
            assert.equal(state.k, null);
            assert.ok(state.steps.length <= 6);
            segments++;
          }
          assert.deepEqual(m.film(i, variant, state.steps).s, state);
        }
    });
    test('472 · starts can shift without changing curvature, first obstacle stops preview, no false bell credit', () => {
      const m = model(472),
        v = m.initial(0);
      const arc = m.segment({ ...v, k: 1 });
      assert.equal(arc.reason, 'blocked');
      assert.ok(arc.points.length < 101);
      const bad = m.advance({ ...v, k: 1 }, arc);
      assert.equal(bad.miss, 1);
      assert.equal(bad.k, null);
      assert.equal(bad.steps.length, 0);
      const a = m.segment({ ...v, k: 0 }),
        b = m.segment({ ...v, k: 0, x: v.x + 9 });
      for (let j = 0; j < 101; j++) {
        assert.ok(Math.abs(a.points[j][0] + 9 - b.points[j][0]) < 0.0001);
        assert.equal(a.points[j][1], b.points[j][1]);
      }
      const s = m.initial(1);
      assert.equal(m.segment({ ...s, k: 2, x: 217 }).reason, 'silent');
      assert.equal(m.film(1, 0, [[7, 1, 0]]), null);
    });
    test('475 · every castle starts balanced and a verified solution exists inside the ammunition limit', () => {
      const m = model(475),
        routes = [
          [[3, 450, 401, false]],
          [[3, 450, 401, false]],
          [[3, 562, 401, false]],
          [
            [0, 488, 409, false],
            [6, 488, 409, false],
          ],
          [
            [6, 488, 409, false],
            [0, 562, 401, false],
          ],
          [
            [0, 488, 409, false],
            [2, 562, 401, false],
          ],
          [
            [3, 506, 401, false],
            [2, 562, 401, false],
          ],
          [[3, 562, 401, false]],
          [[3, 451, 363, true]],
          [[0, 450, 401, false]],
          [
            [6, 488, 409, false],
            [0, 562, 401, false],
          ],
          [
            [0, 451, 363, true],
            [2, 544, 317, false],
          ],
          [
            [4, 562, 401, false],
            [1, 562, 401, false],
          ],
          [
            [3, 562, 401, false],
            [0, 562, 401, false],
          ],
          [
            [6, 506, 401, false],
            [3, 562, 401, false],
          ],
          [
            [0, 562, 401, false],
            [8, 562, 401, false],
          ],
          [
            [6, 562, 401, false],
            [0, 562, 401, false],
          ],
          [
            [0, 562, 355, false],
            [2, 562, 355, false],
          ],
          [
            [0, 562, 401, true],
            [2, 562, 401, true],
            [6, 562, 401, true],
          ],
          [
            [3, 450, 401, false],
            [0, 450, 401, false],
          ],
          [
            [6, 506, 401, false],
            [3, 562, 263, false],
          ],
          [
            [0, 562, 401, false],
            [8, 562, 401, false],
          ],
          [
            [6, 562, 401, false],
            [3, 562, 401, true],
            [0, 562, 355, false],
          ],
          [
            [0, 562, 401, true],
            [2, 562, 401, true],
            [6, 562, 401, true],
          ],
        ];
      let shots = 0;
      for (let i = 0; i < 24; i++) {
        let s = m.initial(i),
          next = routes[i];
        for (const pile of s.castles) {
          assert.equal(m.balance(pile).fallen.length, 0);
          assert.equal(m.balance(pile).lost, false);
        }
        assert.ok(next.length <= m.allowance(i));
        for (const [id, x, y, high] of next) {
          const v = m.attempt(s, id, [x, y], high);
          assert.equal(v.pull.lost, false);
          assert.ok(v.arc.hit);
          const [X, Y] = m.launcher(s.turn, high);
          for (let k = 0; k < v.arc.points.length; k++) {
            const dt = k / 120;
            const [x, y] = v.arc.points[k];
            assert.ok(Math.abs(x - (X + v.arc.vx * dt + (m.wind(s) * dt * dt) / 2)) < 1e-6);
            assert.ok(Math.abs(y - (Y + v.arc.vy * dt + 356 * dt * dt)) < 1e-6);
          }
          s = v.next;
          shots++;
        }
        assert.equal(s.winner, 0);
        assert.deepEqual(m.replay(i, 0, next), s);
      }
    });
    test('475 · extraction precedes impact. Intact bricks transfer once and the opponent can fire one without losing a support', () => {
      const m = model(475),
        s = m.initial(0, 2);
      const own = m.attempt(s, 40, [450, 401], false);
      assert.equal(own.reason, 'own');
      assert.equal(own.next.winner, 1);
      assert.equal(own.arc, undefined);
      assert.deepEqual(own.next.castles[1], s.castles[1]);
      const next = m.attempt(s, 41, [450, 355], false).next;
      assert.equal(next.turn, 1);
      assert.equal(next.bins[1].length, 1);
      const toss = m.attempt(next, -1, [170, 355]);
      assert.ok(toss?.arc);
      assert.equal(toss.next.bins[1].length, 0);
      assert.deepEqual(toss.next.castles[1], next.castles[1]);
      assert.equal(m.attempt(next, -2, [170, 355]), null);
      assert.equal(m.replay(0, 2, [[99, 0, 0, false]]), null);
    });
    test('475 · all 24 AI pairs resolve within 24 turns and round-trip through replay', () => {
      const m = model(475);
      for (let i = 0; i < 24; i++) {
        let s = m.initial(i, 1);
        while (s.winner === -1) {
          s = m.ai(s).next;
          assert.ok(s.shots.length <= 24);
        }
        assert.deepEqual(m.replay(i, 1, s.shots), s);
      }
    });
    test('476 · every weather commission starts open, has a complete rainbow solution and reaches it via legal hinted moves', () => {
      const m = model(476);
      let moves = 0,
        ordered = 0;
      for (let i = 0; i < 36; i++) {
        const s = m.initial(i);
        assert.equal(m.trace(s.cells, s.cols).ok, false);
        for (let k = 0; k < 100; k++) {
          const h = m.hint(s);
          if (!h.length) break;
          assert.equal(m.run(s, ...h), true);
        }
        let v = m.trace(s.cells, s.cols);
        assert.ok(v.ok && v.rainbow && v.full);
        assert.equal(v.steps[0].p, v.steps.at(-1).p);
        assert.equal(v.steps.filter((t) => !t.steam && t.out === true).length, 1);
        assert.equal(v.steps.length, s.cells.filter((t) => t.k !== 'E').length + 1);
        assert.equal(v.steps[0].steam, false);
        assert.equal(v.steps.at(-1).steam, true);
        assert.equal(v.blooms, v.need);
        assert.equal(v.blades, v.mills);
        if (v.mills === 2) ordered++;
        moves += s.moves;
      }
    });
    test('476 · full-loop authentication, alternate layouts, order and challenge round-trip', () => {
      const m = model(476);
      const s = m.initial(0, 1),
        c = m.encode(s.cells);
      assert.equal(c.length, 16);
      assert.equal(m.encode(m.decode(c)), c);
      assert.ok(m.trace(m.decode(c), 4).ok);
      const alt = m.decode(c);
      alt[alt.findIndex((t) => t.k === 'D')].k = 'W';
      assert.equal(m.trace(alt, 4).ok, true);
      assert.equal(m.trace(alt, 4).rainbow, false);
      const challenge = m.initial(0, 2, c);
      for (let i = 0; i < 100; i++) {
        const h = m.hint(challenge);
        if (!h.length) break;
        m.run(challenge, ...h);
      }
      assert.equal(m.encode(challenge.cells), c);
      const d = m.decode(c),
        a = d.find((t) => t.k === 'M'),
        b = d.find((t) => t.k === 'N');
      a.k = 'N';
      b.k = 'M';
      assert.equal(m.trace(d, 4).reason, 'sequence');
      const demo = m.solution(0);
      demo.cells[2].d = 0;
      assert.equal(m.trace(demo.cells, 2).reason, 'noMist');
      const loop = m.decode(c);
      loop[4].d = 2;
      loop[8].d = 0;
      assert.equal(m.trace(loop, 4).reason, 'cycle');
      assert.equal(m.decode('aaaaaaaaaaaaaaaa'), null);
      assert.equal(m.decode('<script>'), null);
    });
  }

  if (require.main === module)
    test('472 · six-stop voyage validates saved progress, three misses lose, and precision wagers pay only for center hits', () => {
      const m = model(472);
      for (let i = 1; i <= 384; i++) {
        let s = m.voyage(i);
        for (let j = 0; j < 9; j++) {
          let a = m.assist(s);
          assert.ok(a);
          a.trip.risk = true;
          s = m.sail(a);
        }
        assert.equal(s.end, true);
        assert.equal(s.trip.leg, 5);
        assert.equal(s.trip.streak, 9);
        assert.equal(s.trip.lives, 3);
        assert.equal(m.verifyTrip(s), true);
        s.trip.points++;
        assert.equal(m.verifyTrip(s), false);
      }
      let s = m.voyage(3724);
      for (let j = 0; j < 3; j++) {
        s.k = [0, 1, 2].find((k) => !m.segment({ ...s, k }).ok);
        s = m.sail(s);
      }
      assert.equal(s.trip.lives, 0);
      assert.equal(s.trip.points, 0);
      assert.ok(m.verifyTrip(s));
    });
}
