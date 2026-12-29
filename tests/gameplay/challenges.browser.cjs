'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { launch, root, waitForGame } = require('./suite.cjs');
let browser;
before(async () => {
  browser = await launch();
});
after(async () => browser?.close());
function challenge(slug, play) {
  test(slug, async () => {
    const dir = path.join(root, 'games', slug);
    const load = s => require(path.join(dir, s)),
      source = s => fs.readFileSync(path.join(dir, s), 'utf8');
    let errors = [],
      ctx;
    const page = async ({
      width = 390,
      height = 844,
      lang = 'zh-CN',
      before,
      query = '',
      isMobile = true,
    } = {}) => {
      if (ctx) await ctx.close();
      ctx = await browser.newContext({
        viewport: { width, height },
        hasTouch: isMobile,
        isMobile,
        reducedMotion: 'reduce',
        locale: lang,
      });
      let p = await ctx.newPage();
      p.on('pageerror', error => errors.push(String(error.stack || error)));
      p.on('requestfailed', req => {
        if (!req.failure().errorText.includes('ERR_ABORTED'))
          errors.push(req.url() + ' ' + req.failure().errorText);
      });
      p.setDefaultTimeout(5000);
      if (before) await p.addInitScript(before);
      await p.goto(pathToFileURL(path.join(dir, 'index.html')).href + '?lang=' + lang + query);
      await waitForGame(p);
      return p;
    };

    try {
      await play({ load, source, page, assert });
      assert.deepEqual(errors, []);
    } finally {
      if (ctx) await ctx.close();
    }
  });
}
// The Folio games register through mount(). Exercise the shipped step function at a fixed rate.
const folio = (source, L = 0) => {
  const ink = source('../../assets/folio/ink.js');
  const run = Function(
    'L',
    'document',
    ink +
      '\n' +
      `let G,s={},R=random(719+L*2503),T=0,finished=null,historySteps=[],noticeTime=0,paused=false,reduce=true;
 const mount=g=>G=g,t=k=>k,flash=()=>{},tell=()=>{},end=(ok,stars)=>{finished={ok,stars}};
 const remember=()=>historySteps.push(structuredClone(s)),save=()=>{},snapshot=remember,mark=remember;
 ` +
      source('play.js') +
      `
 G.init();return {G,s,get result(){return finished},step:(n=1)=>{while(!finished&&n-->0){T+=1/60;G.step(1/60)}}};`
  );
  return run(L, { querySelector: () => ({ getContext: () => ({}) }) });
};

challenge('cozy-cat-quilt', async ({ assert, page, load }) => {
  const Q = load('quilt.js'),
    W = load('watch.js');
  const failures = [];
  let total = 0;
  for (const radius of [36, 63])
    for (let id = 0; id < Q.nights + 8; id++)
      for (let variant = 1; variant <= 6; variant++) {
        let l = Q.level(id),
          s = l.rest,
          plan = W.plan(l, variant);
        assert.deepEqual(plan, W.plan(l, variant));
        assert.equal(new Set(plan.events.map(e => e.kind)).size, plan.events.length);
        const tuck = () => {
          for (let n = 0; n < 12; n++) {
            const poly = Q.outline(s),
              stats = l.cats.map(c => Q.coverage(c, poly)),
              pins = Q.grips(l, s, stats);
            if (stats.every(k => k.warm)) return true;
            let hint = Q.suggest(l, s, stats, pins, radius);
            if (!hint) return false;
            let p = s[hint.k],
              grab = Q.grabAt(s, pins, p, radius);
            s = Q.drag(
              l,
              s,
              grab.k,
              hint.to.x - p.x,
              hint.to.y - p.y,
              grab.fixed.map(p => p.k)
            );
          }
          return false;
        };
        assert.ok(tuck());
        let last = 0;
        for (let [index, e] of plan.events.entries()) {
          assert.ok(!last || e.at - last > W.grace);
          last = e.stop;
          const next = W.tug(l, s, e),
            alt = W.tug(l, s, e, true);
          assert.ok(Q.dist(s[next.k], alt.to[next.k]) <= Q.dist(s[next.k], next.to[next.k]) + 1e-6);
          const used = radius === 63 && index < plan.braces;
          s = used ? alt.to : next.to;
          l.cats = e.to;
          assert.ok(!Q.crosses(Q.outline(s)));
          if (!tuck()) {
            failures.push({ id, variant, index, radius });
            break;
          }
          total++;
        }
      }
  assert.deepEqual(failures, []);
  assert.ok(total > 1000);
  const p = await page();
  await p.waitForSelector('#mix');
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland:cozy-cat-quilt:v1')));
  const tap = async sel => {
    let b = await p.locator(sel).boundingBox();
    assert.ok(b, sel);
    await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  };
  const advance = async ms => {
    while (ms > 0) {
      let n = Math.min(150, ms);
      await p.clock.fastForward(n);
      ms -= n;
    }
  };
  await tap('#mix');
  const variant = (await read()).current.variant;
  assert.ok(variant > 0);
  await p.clock.install({ time: 10000 });
  await p.clock.pauseAt(12000);
  const b = await p.locator('#bed').boundingBox(),
    move = (x, y) => p.mouse.move(b.x + (x * b.width) / 640, b.y + (y * b.height) / 740);
  await move(551, 510);
  await p.mouse.down();
  await move(526, 305);
  await p.mouse.up();
  await advance(100);
  await tap('#brace');
  assert.deepEqual((await read()).current.braces, [0]);
  await tap('#brace');
  assert.deepEqual((await read()).current.braces, []);
  await tap('#brace');
  await advance(3800);
  await tap('#pause');
  const mid = (await read()).current;
  assert.ok(mid.from);
  await p.reload();
  await p.waitForSelector('#modal');
  assert.deepEqual((await read()).current, mid);
  await tap('#close');
  await advance(1700);
  assert.ok(await p.locator('#brace').isDisabled());
  await advance(30000);
  const win = await read();
  assert.equal(win.current.won, true);
  assert.equal(win.photos[0].variant, variant);
  await tap('#album');
  await tap('#photos button');
  await p.waitForSelector('#picture');
  await tap('#close');
  await tap('#reset');
  const retry = (await read()).current;
  assert.notEqual(retry.variant, variant);
  assert.equal(retry.mode, 'mix');
});

challenge('nut-mystery', async ({ assert, page, source }) => {
  let total = 0,
    planned = 0;
  for (let l = 0; l < 10; l++) {
    for (const secret of folio(source, l).s.set) {
      const a = folio(source, l),
        { s, G } = a;
      s.secret = secret;
      G.act('hint');
      const old = s.a.slice(),
        before = s.set.slice(),
        tries = s.left;
      const expected = Math.sign(secret) * old[Math.abs(secret) - 1] || 0;
      const plans = {};
      for (let [i, sign] of [1, 0, -1].entries()) {
        const branch = before.filter(v => Math.sign(v) * old[Math.abs(v) - 1] === sign);
        G.down(75 + 135 * i, 92);
        if (!branch.length) {
          assert.equal(s.preview, null);
          continue;
        }
        assert.equal(s.preview, sign);
        assert.ok(G.hud().endsWith('→ ' + branch.length));
        if (branch.length > 1 && tries > 1) {
          G.down(210 + (i - (s.cols - 1) / 2) * 97, 201 + (3 - Math.ceil(old.length / s.cols)) * 36);
          assert.equal(s.plans[sign][i], 1);
          plans[sign] = s.plans[sign].slice();
        }
        G.act('backToScale');
        assert.deepEqual(s.a, old);
        assert.deepEqual(s.set, before);
        assert.equal(s.hints, 1);
        assert.equal(s.left, tries);
      }
      G.act('weigh');
      assert.equal(s.dir || 0, expected);
      assert.ok(s.set.includes(secret));
      if (plans[expected]) {
        assert.deepEqual(s.a, plans[expected]);
        planned++;
      }
      total++;
    }
  }
  assert.equal(total, 114);
  assert.ok(planned > 90);
  const p = await page(),
    tap = async (x, y) => {
      let r = await p.locator('canvas').boundingBox();
      await p.touchscreen.tap(r.x + (r.width * x) / 420, r.y + (r.height * y) / 440);
    };
  await p.locator('#level').tap();
  await p.locator('#list button').last().tap();
  await p.evaluate(() => (s.secret = 12));
  await tap(64.5, 201);
  await tap(161.5, 201);
  await tap(161.5, 201);
  await tap(210, 91);
  assert.equal(await p.evaluate(() => s.preview), 0);
  await tap(258.5, 201);
  await tap(355.5, 201);
  await tap(355.5, 201);
  await p.locator('[data-act=backToScale]').tap();
  assert.deepEqual(await p.evaluate(() => s.a.slice(0, 4)), [1, -1, 0, 0]);
  await p.locator('[data-act=weigh]').tap();
  await p.locator('[data-act=weigh]').tap();
  assert.deepEqual(await p.evaluate(() => s.a.slice(0, 4)), [0, 0, 1, -1]);
  assert.deepEqual(await p.evaluate(() => [s.left, s.hints, s.set.length]), [2, 0, 20]);
});

challenge('wok-flip', async ({ assert, page, source }) => {
  const coeff = (s, it) => (s.bias * [1, 0.82, 1.22][it.type]) / 100;
  const gesture = (a, x, h, dx = 0) => {
    const { G } = a;
    G.down(x, 352);
    G.move(x + dx, 352 - h);
    G.up(x + dx, 352 - h);
    assert.ok(a.s.flight);
    a.step(72);
  };
  let twinCount = 0,
    orders = 0;
  for (let l = 0; l < 12; l++) {
    const a = folio(source, l),
      { s, G } = a;
    G.act('pair');
    assert.ok(s.pair);
    G.act('solo');
    assert.equal(s.pair, null);
    G.act('pair');
    for (let n = 0; n < s.goal; n++) {
      if (s.type === s.pair.type && s.gold !== s.pair.gold) twinCount++;
      let height = 75;
      while ([s, s.pair].some(item => Math.abs(Math.cos(Math.PI * height * coeff(s, item))) < 0.4)) height++;
      assert.ok(height < 290);
      for (let [x, item, still] of [
        [179, s, s.pair],
        [241, s.pair, s],
      ]) {
        let mustGold = Math.cos(Math.PI * height * coeff(s, item)) > 0;
        if (item.gold !== mustGold) {
          const unchanged = still.gold;
          gesture(a, x, 1 / coeff(s, item));
          assert.equal(still.gold, unchanged);
          assert.equal(item.gold, mustGold);
        }
      }
      gesture(a, 210, height, s.side * 111);
      assert.equal(s.served, n + 1);
      assert.equal(s.lives, 3);
      orders++;
    }
    assert.equal(a.result.ok, true);
  }
  assert.equal(orders, 54);
  assert.equal(twinCount, 18);
  const bad = folio(source, 0);
  bad.G.act('pair');
  gesture(bad, 210, 99, bad.s.side * 111);
  assert.equal(bad.s.served, 1);
  gesture(bad, 210, 100, bad.s.side * 111);
  assert.equal(bad.s.lives, 2);
  assert.equal(bad.s.served, 1);
  const p = await page();
  await p.locator('[data-act=pair]').tap();
  const swipe = async (x, h, dx = 0) => {
    let box = await p.locator('canvas').boundingBox(),
      at = (x, y) => p.mouse.move(box.x + (x * box.width) / 420, box.y + (y * box.height) / 440);
    await at(x, 322);
    await p.mouse.down();
    await at(x + dx, 322 - h);
    await p.mouse.up();
    await p.waitForFunction(() => !s.flight);
  };
  await swipe(210, 100, await p.evaluate(() => s.side * 111));
  assert.deepEqual(await p.evaluate(() => [s.served, s.gold, s.pair.gold]), [1, false, true]);
  await swipe(241, 100);
  assert.deepEqual(await p.evaluate(() => [s.served, s.gold, s.pair.gold]), [1, false, false]);
  await swipe(210, 100, await p.evaluate(() => s.side * 111));
  assert.deepEqual(await p.evaluate(() => [s.served, s.lives]), [2, 3]);
});

challenge('chain-street', async ({ assert, page, load }) => {
  const R = load('rules');
  let checked = 0;
  for (const l of R.levels) {
    const old = R.sale(l, l.order),
      moves = [];
    for (let i = 0; i < l.order.length; i++) for (let j = 0; j < i; j++) moves.push([i, j]);
    for (const a of moves)
      for (const b of moves) {
        const v = R.project(l, l.order, [a, b]);
        const order = l.order.slice();
        for (let [i, j] of [a, b]) [order[i], order[j]] = [order[j], order[i]];
        const fresh = R.sale(l, order);
        assert.deepEqual(v.layout, order);
        assert.equal(v.delta, fresh.total - old.total);
        v.changes.forEach(({ cash, steps }, i) => {
          assert.equal(cash, fresh.rows[i].cash - old.rows[i].cash);
          assert.equal(
            steps.reduce((a, b) => a + b, 0),
            cash
          );
          steps.forEach((cost, j) =>
            assert.equal(cost, fresh.rows[i].steps[j].price - old.rows[i].steps.find(q => q.id === order[j]).price)
          );
        });
        checked++;
      }
  }
  assert.equal(checked, 3425);
  const p = await page(),
    tap = async a => p.locator('[data-action=' + a + ']').tap();
  const shop = async i => {
    let b = await p.locator('#board').boundingBox();
    await p.touchscreen.tap(b.x + (b.width * (64 + (i + 0.5) * 94)) / 600, b.y + b.height * 0.1);
  };
  await tap('plan');
  await shop(0);
  await shop(4);
  assert.match(await p.locator('#note').innerText(), /合计 [+-]?\d+/);
  await p.reload();
  await p.waitForSelector('[data-action=adopt]:enabled');
  await tap('undo');
  await tap('cancel');
  assert.equal(
    await p.locator('#score strong').first().innerText(),
    String(R.sale(R.levels[0], R.levels[0].order).total)
  );
  await p.keyboard.press('p');
  for (let i of [0, 4, 1, 2]) await shop(i);
  assert.equal(await p.locator('#score strong').first().innerText(), '40');
  assert.equal(await p.locator('#score strong').last().innerText(), '0 + 2');
  assert.equal(await p.locator('#popup').isVisible(), false);
  await tap('adopt');
  await p.waitForSelector('#popup');
  assert.equal(await p.locator('#score strong').last().innerText(), '2 / 2');
  await tap('back');
  await tap('undo');
  assert.equal(await p.locator('#score strong').last().innerText(), '1 / 2');
});

challenge('rebound-hoop', async ({ source, page, assert }) => {
  const C = Function(source('court.js') + ';return Court')();
  for (let id = 0; id < C.count; id++)
    for (let mirror of [false, true])
      for (let lap of [0, 12]) {
        const l = C.stage(id, mirror, lap),
          s = C.fresh(l);
        assert.ok(C.recoverable(l, s));
        function play(b) {
          if (b.outcome) return b.outcome === 'won';
          if (b.jumps > l.par) return false;
          return [-1, 0, 1].some(d => {
            const next = { ...b, hoop: C.center(l, C.xRatio(b.flight.to) + (d * l.half * 2) / 3) };
            if (C.landingScore(next) < l.goals.length && !C.preview(l, next)?.hits.length) return false;
            C.advance(l, next, next.flight.duration, () => {});
            return play(next);
          });
        }
        assert.ok(play(s), id + ' ' + mirror + ' ' + lap);
      }
  const p = await page();
  await p.waitForSelector('#main');
  await p.clock.install({ time: 10000 });
  await p.clock.pauseAt(12000);
  const tap = async sel => {
    let box = await p.locator(sel).boundingBox();
    assert.ok(box, sel);
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  };
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland:rebound-hoop:1')));
  await tap('#main');
  await p.clock.runFor(40);
  await tap('#queue');
  assert.equal(await p.getAttribute('#queue', 'aria-pressed'), 'true');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Enter');
  assert.equal(await p.getAttribute('#queue', 'aria-pressed'), 'false');
  await p.keyboard.press('Enter');
  const field = await p.locator('#field').boundingBox(),
    target = C.xRatio(4);
  await p.touchscreen.tap(field.x + field.width * target, field.y + field.height * 0.6);
  await p.clock.runFor(100);
  await tap('#pause');
  let rec = await read();
  assert.ok(Math.abs(rec.queued - target) < 0.005);
  assert.ok(Math.abs(rec.hoop - C.fresh(C.stage(0)).hoop) < 0.005);
  await tap('#actions .primary');
  await p.clock.runFor(3000);
  rec = await read();
  assert.equal(rec.turns.length, 1);
  assert.equal(rec.queued, null);
  assert.ok(Math.abs(rec.hoop - target) < 0.005);
  assert.ok(Math.abs(rec.turns[0] - C.fresh(C.stage(0)).hoop) < 0.005);
  await p.clock.runFor(4400);
  assert.equal((await read()).awards[0], 2);
});

challenge('animal-ferry', async ({ assert, load, page }) => {
  const E = load('ferry.js');
  for (const route of E.routes) {
    const s = E.begin(route),
      ops = E.solve(route, s, 1);
    assert.ok(ops?.length);
    const states = E.rehearse(route, s, ops.slice(0, -1));
    assert.equal(states.length, ops.length);
    assert.deepEqual(s, E.begin(route));
    assert.ok(E.sail(route, states.at(-1)).record.every(n => n >= 1));
    assert.equal(E.rehearse(route, s, ['x0']), null);
    assert.equal(E.rehearse(route, s, ['>']), null);
  }
  const p = await page(),
    tap = id => p.locator(id).tap(),
    read = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland.animal-ferry.v1')));
  await tap('#levels');
  await tap('#levelList button:nth-child(20)');
  const route = E.routes[19],
    ops = E.solve(route, E.begin(route), 1);
  let s = E.begin(route);
  await tap('#plan');
  assert.equal(await p.locator('#plan-simulate').isDisabled(), true);
  for (const op of ops.slice(0, -1)) {
    if (op === '>') await tap('#plan-simulate');
    else {
      const old = s.board.indexOf(op[0]);
      await tap(old === -1 ? '[data-rider="' + op[0] + '"]' : '[data-seat="' + old + '"]');
      await tap('[data-seat="' + op[1] + '"]');
    }
    s = E.play(route, s, op);
    assert.deepEqual(
      await p.locator('.plan-seats small').evaluateAll(es => es.map(e => +e.innerText)),
      E.balance(E.legOf(route, s), s.board).heights
    );
  }
  assert.equal((await read()).log.length, 0);
  await tap('#plan-useSeats');
  assert.deepEqual((await read()).log, ops.slice(0, ops.indexOf('>')));
  await p.reload();
  let expected = 0;
  for (let stop = 0; stop < 5; stop++) {
    if (stop) {
      await tap('#plan');
      await tap('#plan-useSeats');
    }
    expected = ops.indexOf('>', expected) + 1;
    await tap('#sail');
    await p.waitForFunction(
      n => JSON.parse(localStorage.getItem('boopland.animal-ferry.v1')).log.length === n,
      expected
    );
    assert.deepEqual((await read()).log, ops.slice(0, expected));
  }
  assert.equal((await read()).stars[19], 3);
  assert.equal((await read()).assisted, false);
});

challenge('gin-rummy', async ({ page, assert, load }) => {
  const E = load('engine.js');
  let fixture,
    analyzed = 0;
  for (let n = 0; n < 30; n++) {
    const m = new E.Match(73 + n, n % 2 === 0);
    assert.equal(E.archive(m), null);
    while (!m.state.result) m.play(E.chooseAction(m.state, n % 3));
    const old = E.archive(m),
      review = E.review(old, 1),
      decisions = E.decisions(review);
    assert.ok(review);
    const streak = decisions.map(({ i, gap }) => {
      const f = review.frames[i];
      assert.equal(f.player, 0);
      assert.equal(f.action.type, 'discard');
      const options = E.options(f.before, f.forbidden, f.out, f.known);
      assert.equal(gap, options.find(o => o.card === f.action.card).analysis.points - options[0].analysis.points);
      if (options[0].analysis.points <= 10) analyzed++;
      return gap;
    });
    assert.deepEqual(
      streak,
      streak.slice().sort((a, b) => b - a)
    );
    if (!old.cup && decisions.length > 1 && !fixture) fixture = old;
    m.play({ type: 'nextRound' });
    m.play(E.chooseAction(m.state, 1));
    assert.deepEqual(E.archive(m), old);
  }
  assert.ok(analyzed > 0);
  const p = await page(),
    tap = q => p.locator(q).tap(),
    read = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland-gin-rummy-v1')));
  await p.evaluate(v => localStorage.setItem('boopland-gin-rummy-v1', JSON.stringify(v)), fixture);
  await p.reload();
  await tap('#close-dialog');
  await tap('#new-game');
  await tap('#dialog-actions .primary-button');
  assert.equal((await read()).club.past[0].seed, fixture.seed);
  await p.reload();
  await tap('#club');
  await tap('.mode-list button:last-child');
  await tap('#dialog-content details summary');
  await tap('#dialog-content details button.archive');
  await p.locator('.scrub').waitFor();
  await tap('#dialog-actions button:first-child');
  const buttons = p.locator('[data-practice]');
  assert.equal(await buttons.count(), 11);
  const before = await read();
  await p.locator('[data-practice]:enabled').first().tap();
  assert.ok((await p.locator('#dialog-content').innerText()).includes('→'));
  await tap('#dialog-actions button:last-child');
  assert.equal(await buttons.count(), 11);
  assert.deepEqual(await read(), before);
  await tap('#dialog-actions button:first-child');
  await p.locator('.scrub').waitFor();
});

challenge('hearts', async ({ page, assert, load }) => {
  const E = load('engine.js'),
    P = load('practice.js'),
    S = load('strategy.js');
  let fixture,
    changes = 0,
    leaders = 0;
  for (let n = 0; n < 18; n++) {
    let s = E.create(n),
      level = n % 3,
      actions = [];
    function act(a) {
      E.apply(s, a);
      actions.push(a);
    }
    act(S.action(s, S.planPass(s.hands[0]), level));
    while (!s.result)
      act(s.phase === 'collect' ? { type: 'collect' } : { type: 'play', player: s.turn, card: S.bot(s, level) });
    const tricks = s.completed,
      untouched = JSON.stringify(s);
    for (let i = 0; i < 13; i++) {
      const own = tricks.slice(i).map(r => r.plays.find(x => x.player === 0).card);
      const replay = P.branch(tricks, i, own, level);
      assert.deepEqual(replay.completed, tricks);
      assert.deepEqual(replay.result.delta, s.result.delta);
      const fork = P.branch(tricks, i, [], level),
        alt = E.legalCards(fork).find(c => c !== own[0]);
      if (!alt) continue;
      const choices = [alt];
      let b = P.branch(tricks, i, choices, level);
      if (tricks[i].plays[0].player === 0) leaders++;
      while (!b.result) {
        choices.push(E.legalCards(b).at(-1));
        b = P.branch(tricks, i, choices, level);
      }
      if (b.result.delta[0] !== s.result.delta[0]) changes++;
      assert.deepEqual(b.completed.slice(0, i), tricks.slice(0, i));
      assert.equal(
        b.result.raw.reduce((a, b) => a + b),
        26
      );
      if (i >= 7 && i < 11 && !fixture)
        fixture = { raw: { version: 1, seed: n, actions, level }, i, alt, choices, b };
    }
    assert.equal(JSON.stringify(s), untouched);
    assert.throws(() => P.branch(tricks.slice(0, 12), 2));
  }
  assert.ok(leaders > 0 && changes > 0);
  const p = await page(),
    tap = id => p.locator(id).tap();
  await p.evaluate(v => localStorage.setItem('boopland-hearts-v1', JSON.stringify(v)), fixture.raw);
  await p.reload();
  await p.locator('#dialog[data-kind=result]').waitFor();
  const read = () => p.evaluate(() => localStorage.getItem('boopland-hearts-v1')),
    before = await read();
  await tap('#dialog-actions button:first-child');
  await p.locator('.picker button').nth(fixture.i).tap();
  await tap('#branch');
  await tap('[data-branch-card="' + fixture.alt + '"]');
  await tap('#dialog-actions button:nth-child(2)');
  for (const c of fixture.choices) await tap('[data-branch-card="' + c + '"]');
  assert.equal(await p.locator('[data-branch-card]').count(), 0);
  assert.ok((await p.locator('.open-hands>div').first().innerText()).includes('→ +' + fixture.b.result.delta[0]));
  assert.equal(await read(), before);
});

challenge('checkers', async ({ page, assert, load }) => {
  const E = load('engine.js'),
    uniq = new Set();
  function win(g, n) {
    const r = E.outcome(g);
    if (r) return r.winner === 1;
    if (n === 0) return false;
    const move = m => win(E.applyMove(g, m), n - 1);
    const targets = E.legalMoves(g);
    return g.turn === 1 ? targets.some(move) : targets.every(move);
  }
  for (let day = 20750; day < 21115; day++)
    for (let variant = 1; variant <= 2; variant++) {
      let s = E.createSession({ mode: 'daily', day, variant }),
        goal = variant + 1,
        g = s.game;
      assert.ok(
        g.board.every((p, i) => !p || (((i % 8) + (i >> 3)) % 2 && !((p === 1 && i < 8) || (p === -1 && i >= 56))))
      );
      assert.equal(E.limit(s), goal);
      const m = E.legalMoves(g);
      assert.ok(m.length >= 2);
      assert.equal(m.filter(a => win(E.applyMove(g, a), goal * 2 - 2)).length, 1);
      assert.equal(win(g, goal * 2 - 3), false);
      uniq.add(g.board.join());
      while (!E.resultOf(s)) {
        s = E.playPath(s, E.studyMove(s).path);
        assert.deepEqual(E.restore(E.serialize(s)), s);
      }
      assert.equal(E.resultOf(s).winner, 1);
      assert.equal(s.game.ply, goal * 2 - 1);
    }
  assert.ok(uniq.size >= 680);
  let old = E.createSession({ mode: 'daily', day: 20881, variant: 0 });
  assert.ok(!Object.hasOwn(JSON.parse(E.serialize(old)), 'variant'));
  assert.deepEqual(E.restore(E.serialize(old)), old);
  const p = await page(),
    tap = id => p.locator(id).tap();
  await tap('#daily');
  await tap('#variants button:last-child');
  await tap('#start');
  const saved = () => p.evaluate(() => localStorage.getItem('boopland-checkers-v1'));
  let s = E.restore(await saved());
  assert.equal(s.variant, 2);
  for (let turn = 0; turn < 3; turn++) {
    const m = E.studyMove(s);
    for (const sq of m.path) await tap('[data-square="' + E.squareName(sq) + '"]');
    await p.waitForFunction(
      n => JSON.parse(localStorage.getItem('boopland-checkers-v1')).moves.length >= n,
      Math.min(5, turn * 2 + 2)
    );
    s = E.restore(await saved());
  }
  assert.equal(E.resultOf(s).winner, 1);
  await p.reload();
  assert.equal(E.restore(await saved()).variant, 2);
});

challenge('corner-polyomino', async ({ assert, page, load }) => {
  const E = load('engine.js'),
    S = load('session.js'),
    L = load('lessons.js'),
    book = L.empty();
  function value(g) {
    if (g.status === 'over') return E.score(g).placed[0] - E.score(g).placed[1];
    const children = E.legalMoves(g).map(m => value(E.applyMove(g, m)));
    return g.turn === 0 ? Math.max(...children) : Math.min(...children);
  }
  assert.equal(L.courses.length - L.lessons.length, 16);
  for (let i = 12; i < 28; i++) {
    let s = L.start(i);
    const start = s;
    const scores = E.legalMoves(s.game).map(m => value(E.applyMove(s.game, m)));
    const target = L.courses[i].target;
    assert.equal(Math.max(...scores), target);
    assert.equal(scores.filter(n => n === target).length, 1);
    assert.ok(Math.min(...scores) < 0);
    s = S.play(s, E.solve(s.game).line[0]);
    assert.equal(s.game.turn, 1);
    assert.ok(E.legalMoves(s.game).length > 1);
    s = S.play(s, L.reply(s.game));
    assert.deepEqual(S.undo(s), start);
    while (s.game.status !== 'over') {
      s = S.play(s, s.game.turn === 0 ? E.solve(s.game).line[0] : L.reply(s.game));
    }
    assert.equal(L.gain(i, s.game), target);
    book.best[i] = book.lines[i] = L.progress(i, s.game);
    book.current = i;
    book.activeDuel = true;
  }
  assert.deepEqual(L.restore(JSON.stringify(book)), book);
  const p = await page(),
    tap = id => p.locator(id).tap();
  await tap('#lessons');
  await tap('#duel-jump');
  await tap('[data-lesson="12"]');
  assert.match(await p.locator('#round').innerText(), /净胜格/);
  await tap('#hint');
  await tap('#place');
  await p.waitForFunction(() => document.body.dataset.turn === 'you');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('boopland-corner-polyomino-v1-lessons')));
  assert.equal(saved.current, 12);
  assert.equal(saved.lines[12][1].player, 1);
  await p.reload();
  await p.locator('#undo').waitFor();
  assert.match(await p.locator('#round').innerText(), /净胜格/);
  await tap('#undo');
  assert.equal(await p.locator('#undo').isDisabled(), true);
  for (let i = 0; i < 8; i++) {
    if (await p.locator('#result-dialog').isVisible()) break;
    await tap('#hint');
    await tap('#place');
    await p.waitForFunction(() => document.body.dataset.turn !== 'ai');
  }
  await p.locator('#result-dialog').waitFor();
  assert.match(await p.locator('#result-detail').innerText(), /净胜格 5\/5/);
});

challenge('backpack-frontier', async ({ assert, page, load }) => {
  const E = load('engine.js');
  const s = E.newGame(19);
  s.items = ['knife', 'hammer', 'bow', 'spear', 'sling'].map((type, i) => ({
    type,
    x: [0, 1, 4, 0, 1][i],
    y: [0, 0, 0, 2, 2][i],
    rot: 0,
    uid: i + 1,
  }));
  s.nextId = 6;
  const raw = E.serialize(s);
  assert.deepEqual(E.drill(E.profile(s.items)), { 1: 6, 2: 1, 3: 1, 4: 3, 5: 4 });
  for (let n = 1; n <= 5; n++) {
    assert.ok(E.setReserve(s, n));
    const p = E.profile(s.items);
    assert.equal(p.reserve, n);
    const counts = E.drill(p),
      duel = E.fight(s.items, [], 16, 99);
    for (const w of p.weapons)
      assert.equal(counts[w.uid], duel.events.filter(e => e.side === 0 && e.item === w.type && e.t <= 12).length);
    assert.equal(E.profile(E.restore(E.serialize(s)).state.items).reserve, n);
  }
  assert.equal(E.setReserve(s, 0), false);
  assert.ok(E.move(s, 5, null, null, 0).ok);
  assert.ok(!E.profile(s.items).reserve);
  E.setReserve(s, 2);
  E.runRound(s);
  assert.equal(E.setReserve(s, 4), false);
  const p = await page();
  await p.evaluate(v => localStorage.setItem(FrontierApp.storageKey, v), raw);
  await p.reload();
  await p.locator('#startButton').tap();
  await p.locator('#budget').tap();
  const priority = p.locator('[data-reserve="2"]');
  await priority.tap();
  assert.equal(await priority.getAttribute('aria-pressed'), 'true');
  assert.match(await priority.innerText(), /1 → 3/);
  await p.reload();
  await p.locator('#startButton').tap();
  await p.locator('#fight').tap();
  assert.equal(await p.evaluate(() => FrontierApp.snapshot().report.profiles[0].reserve), 2);
});

challenge('deep-lamp-keeper', async ({ assert, page, load }) => {
  const E = load('engine.js');
  const go = (s, dir) => {
    let cell = s.y * 11 + s.x;
    for (let n = 0; n < 180; n++) {
      E.tick(s, 1 / 60, { dir });
      if (s.y * 11 + s.x !== cell) return;
    }
    throw Error('blocked');
  };
  const ride = s => {
    s.paused = false;
    assert.ok(E.returnHome(s));
    let n = 0;
    while (s.y && ++n < 2000) E.tick(s, 1 / 60);
    assert.equal(s.y, 0);
    return n / 60;
  };
  for (let i = 0; i < 3; i++) {
    let s = E.create(i, 17);
    go(s, 'down');
    go(s, 'down');
    assert.ok(!E.layTrack(s));
    for (let j = 0; j < 8; j++) go(s, 'down');
    const old = E.snapshot(s);
    delete old.track;
    const slow = ride(E.restore(old));
    const t = E.commute(s).seconds;
    assert.ok(Math.abs(slow - t) < 0.2);
    const bank = s.bank,
      ore = s.cargo;
    assert.ok(E.layTrack(s));
    assert.equal(s.bank, bank - 3);
    assert.ok(!E.layTrack(s));
    assert.equal(s.track.filter(Boolean).length, 10);
    const fast = E.commute(s);
    assert.ok(fast.seconds < t * 0.62);
    const restored = E.restore(E.snapshot(s));
    assert.deepEqual(restored.track, s.track);
    const quick = ride(restored);
    assert.ok(quick < slow * 0.65);
    assert.equal(restored.bank, bank + ore - 3);
    const bad = E.snapshot(s);
    bad.track[0] = true;
    assert.equal(E.restore(bad), null);
  }
  const s = E.create();
  s.map.fill(0);
  s.y = 8;
  for (let j = 1; j < 9; j++) s.track[j * 11 + 4] = true;
  assert.ok(E.pathHome(s).length > 8);
  E.startWave(s);
  assert.equal(E.layTrack(s), false);
  const p = await page();
  await p.locator('#start').tap();
  await p.keyboard.down('s');
  await p.waitForFunction(() => LampGame.inspect().state.y >= 3);
  await p.keyboard.up('s');
  assert.match(await p.locator('#return').innerText(), /≈/);
  await p.locator('#workshop').tap();
  assert.ok(await p.evaluate(() => LampGame.inspect().state.track.filter(Boolean).length >= 3));
  await p.locator('#return').tap();
  await p.waitForFunction(() => LampGame.inspect().state.y === 0);
  assert.ok(await p.locator('#workshop').isEnabled());
});

challenge('desk-skate', async ({ assert, page, source }) => {
  const swipe = (G, n) => {
    G.down(160, 350);
    G.move(160, 350 - n);
    G.up(160, 350 - n);
  };
  const route = q => {
    for (let n = 21; n <= 255; n++) {
      let h = 0,
        v = 350 + n * 1.25;
      for (let i = 1; i < 120; i++) {
        let prev = h;
        v -= 930 / 60;
        h += v / 60;
        const u = (q.v * i) / 60;
        if (u >= 101 && u <= 254 && h < q.y) {
          if (prev >= q.y && u < 245) return n;
          break;
        }
        if (u > 254) break;
      }
    }
  };
  for (let l = 0; l < 10; l++) {
    const a = folio(source, l),
      { G, s, step } = a;
    const n = s.list.length;
    for (let i = 0; i < n; i++) {
      let q = s.list[i];
      if (!q.rail) {
        swipe(G, 255);
        G.down();
        G.up();
        step(32);
        G.down();
        assert.equal(s.heldCatch, true);
        step(6);
      } else {
        let jump = route(q);
        assert.ok(jump);
        swipe(G, jump);
        for (let j = 0; j < 100 && !s.grind; j++) step();
        assert.ok(s.grind);
        G.down();
        G.up();
        assert.ok(s.popped && s.fly && s.flipping);
        step(42);
        G.down();
      }
      G.up();
      assert.equal(s.spin, 1);
      step(120);
      assert.equal(s.falls, 0);
    }
    assert.ok(a.result.ok);
    assert.equal(s.pts, n * 2 + s.list.filter(x => x.rail).length);
  }
  let a = folio(source);
  swipe(a.G, 255);
  a.G.down();
  a.G.up();
  a.step(32);
  a.G.down();
  a.G.cancel();
  a.step(6);
  assert.ok(a.s.flipping);
  a.step(100);
  assert.equal(a.s.falls, 1);
  const p = await page(),
    r = await p.locator('canvas').boundingBox(),
    at = y => p.mouse.move(r.x + r.width / 3, r.y + (r.height * y) / 440);
  await at(355);
  await p.mouse.down();
  await at(85);
  await p.mouse.up();
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForFunction(() => s.flipping);
  await p.evaluate(() => {
    s.a = 4.5;
    rate = 0.25;
  });
  await p.mouse.down();
  await p.waitForFunction(() => s.spin === 1);
  await p.mouse.up();
  assert.equal(await p.evaluate(() => s.falls), 0);
});

challenge('pencil-mines', async ({ page, assert, load }) => {
  const { Game, LEVELS } = load('engine.js');
  function solve(s) {
    let steps = 0;
    while (!s.finished) {
      assert.ok(++steps < 145);
      const clues = [];
      for (const [i, c] of s.cells.entries())
        if (c.open) {
          const around = s.neighbors(i),
            u = around.filter(j => !s.cells[j].open && !s.cells[j].flag);
          if (u.length) clues.push([u, c.adjacent - around.filter(j => s.cells[j].flag).length]);
        }
      clues.push([[], 0]);
      let done = false;
      for (const [a, n] of clues) {
        for (const [b, m] of clues) {
          if (a.length <= b.length || b.some(i => !a.includes(i))) continue;
          const diff = a.filter(i => !b.includes(i));
          if (n === m) done = s.reveal(diff[0]);
          if (n - m === diff.length) done = s.toggleFlag(diff[0]);
          if (done) break;
        }
        if (done) break;
      }
      assert.ok(done);
    }
    assert.equal(s.status, 'won');
  }
  let n = 0;
  for (const [l, { size }] of Object.entries(LEVELS))
    for (let i = 0; i < size * size; i++)
      for (let r = 0; r < 3; r++) {
        let seed = 17 + i * 2;
        let g = new Game(
          l,
          r === 0
            ? () => 0
            : r === 1
              ? () => 0.5
              : () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
        );
        const neighbor = g.neighbors(i)[0];
        g.toggleFlag(neighbor);
        assert.ok(g.reveal(i));
        assert.equal(g.flags, 1);
        assert.equal(g.cells[i].adjacent, 0);
        assert.equal(g.cells[neighbor].open, false);
        g.toggleFlag(neighbor);
        solve(g);
        n++;
      }
  assert.equal(n, 924);
  const p = await page({
    before: () => {
      let seed = 1,
        orig = Math.random;
      Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    },
  });
  await p.locator('[data-level=hard]').tap();
  const cells = p.locator('#board .cell');
  let pair;
  for (let i = 0; i < 6 && !pair; i++) {
    if (i) {
      await p.locator('#restart').tap();
      await p.locator('#confirm-restart').tap();
    }
    await cells.nth(65).tap();
    pair = await cells.evaluateAll(els => {
      function clue(x, i) {
        let unknown = [],
          left = +x.dataset.number;
        if (!left) return null;
        for (let j = 0; j < 144; j++)
          if (
            !els[j].classList.contains('is-open') &&
            Math.abs((j % 12) - (i % 12)) < 2 &&
            Math.abs(((j / 12) | 0) - ((i / 12) | 0)) < 2
          )
            unknown.push(j);
        return unknown.length ? { i, left, unknown } : null;
      }
      const c = els.map(clue).filter(Boolean);
      for (const a of c)
        for (const b of c)
          if (b.unknown.length > a.unknown.length && a.unknown.every(i => b.unknown.includes(i)))
            return { a: a.i, b: b.i, n: b.left - a.left, m: b.unknown.length - a.unknown.length };
    });
  }
  assert.ok(pair);
  const before = await p.locator('.cell.is-open').count();
  await cells.nth(pair.a).tap();
  await cells.nth(pair.b).tap();
  assert.equal(await p.locator('.cell.clue').count(), 2);
  assert.equal(await p.locator('.cell.inspected').count(), pair.m);
  assert.ok((await p.locator('#status').innerText()).includes(pair.m + ' 格有 ' + pair.n + ' 雷'));
  assert.equal(await p.locator('.cell.is-open').count(), before);
});

challenge('paper-beat', async ({ assert, load, page }) => {
  const E = load('reflex-engine.js');
  for (let index of [4, 5]) {
    const s = new E.Session(index, 160),
      cues = [];
    while (s.phase !== 'finish') {
      const count = index - 2;
      for (let i = 0; i < count; i++) {
        const time = s.started + ((s.until - s.started) * i) / (count - 1);
        s.tick(time);
        assert.equal(s.frame, i);
        assert.equal(s.visible, s.card.slice(i * 2, i * 2 + 2));
        assert.equal(s.phase, i === count - 1 ? 'show' : 'wait');
      }
      const ans = (s.card.includes('L') ? 1 : 0) + (s.card.includes('S') ? 2 : 0);
      cues.push(ans);
      if (ans === 3) {
        s.press(1, s.opened + 125);
        s.press(2, s.opened + 170);
      } else if (ans) s.press(ans, s.opened + 250);
      else s.tick(s.until + 1);
      assert.equal(s.log.at(-1).reason, 'ok');
      assert.equal(s.visible, s.card);
      s.tick(s.until + 1);
    }
    assert.equal(new Set(cues).size, 4);
    assert.equal(s.stats.stars, 3);
    const raw = E.restore({ index });
    raw.records[index].log = s.log;
    assert.deepEqual(E.restore(raw).records[index].log, s.log);
    const e = new E.Session(index, 160);
    e.press(1, 300);
    assert.equal(e.log[0].reason, 'early');
  }
  const p = await page(),
    act = a => p.locator('[data-act="' + a + '"]').tap();
  await p.locator('#beans').tap();
  await act('pick5');
  await act('study');
  const see = async () => await p.locator('#scene .bud').evaluateAll(es => es.map(e => e.getAttribute('href')));
  const shown = await see();
  for (let i = 0; i < 2; i++) {
    await act('flip');
    shown.push(...(await see()));
  }
  const mask = (shown.includes('#leaf-bean') ? 1 : 0) + (shown.includes('#star-bean') ? 2 : 0);
  if (mask) await p.locator('[data-bit="' + mask + '"]').tap();
  else await act('pass');
  assert.equal(await p.locator('#scene svg').count(), 6);
  assert.equal(await p.locator('#signal.yes').count(), 1);
  await act('next');
  await p.locator('#freeze').tap();
  await act('resume');
  assert.equal(await p.locator('[data-act=flip]').count(), 1);
  await p.keyboard.press('Escape');
  await act('menu');
  await act('pick4');
  await act('test');
  await p.locator('#scene .memory').waitFor();
  await p.keyboard.press('f');
  assert.equal(await p.locator('#signal.no').count(), 1);
  assert.equal(await p.locator('#scene svg').count(), 4);
});

challenge('brick-breaker', async ({ load, source, page, assert }) => {
  const E = load('engine.js');
  function power(offset, seconds = 18) {
    const s = E.create();
    E.launch(s);
    E.collect(s, 'wide');
    s.effects.wide = seconds;
    let b = s.balls[0];
    Object.assign(b, { x: s.paddle.x + offset * 85, y: s.paddle.y - 8, vx: 0, vy: 310 });
    E.advance(s, 0.01);
    return s;
  }
  for (let dir of [-1, 1]) {
    let s = power(0.8 * dir),
      b = s.balls[0];
    assert.equal(b.shot, dir);
    assert.ok(Math.abs(s.effects.wide - 14.99) < 1e-6);
    E.collect(s, 'multi');
    assert.ok(s.balls.slice(1).every(x => !x.shot));
    s.balls = [b];
    s.bricks = [0, 1, -1, 2, -2].map(i => ({
      x: 330 + i * dir * 95,
      w: 60,
      y: 350,
      h: 18,
      hp: 2,
      row: 3,
      col: i,
    }));
    s.bricks.push({ ...s.bricks[1], y: 280, row: 2 });
    s.bricks[1].axis = 'column';
    s.bricks[1].hp = 1;
    Object.assign(b, { x: 360, y: 377, vx: 0, vy: -340 });
    E.advance(s, 0.02);
    assert.equal(b.shot, 0);
    assert.deepEqual(
      s.bricks.map(x => x.hp),
      [1, 0, 2, 2, 2, 1]
    );
    assert.equal(s.events.filter(x => x.type === 'beam').length, 1);
    Object.assign(b, { x: 360, y: 377, vx: 0, vy: -340 });
    E.advance(s, 0.02);
    assert.deepEqual(
      s.bricks.map(x => x.hp),
      [0, 0, 2, 2, 2, 1]
    );
  }
  assert.ok(!power(0.4).balls[0].shot);
  assert.ok(!power(0.99, 2.9).balls[0].shot);
  const run = Function(
    'E',
    'assert',
    source('campaign-check.cjs')
      .split('function fold')[1]
      .split('const report=')[0]
      .replace(/^/, 'function fold') + ';return run;'
  )(E, assert);
  assert.equal(run(20261201, 900).levelsCompleted, 24);
  assert.equal(run(7319, 430).levelsCompleted, 24);
  const p = await page({
    before: () => {
      let lib;
      Object.defineProperty(window, 'PencilBreaker', {
        get() {
          return lib;
        },
        set(v) {
          lib = v;
          const make = v.create;
          v.create = opts => (window.sim = make(opts));
        },
      });
    },
  });
  await p.locator('#primary').tap();
  await p.locator('#launch').tap();
  await p.evaluate(() => {
    let s = window.sim;
    PencilBreaker.collect(s, 'wide');
    Object.assign(s.balls[0], { x: s.paddle.x + 73, y: s.paddle.y - 7.6, vx: 0, vy: 300 });
  });
  await p.waitForFunction(() => window.sim.balls[0].shot === 1);
  await p.evaluate(() => {
    let s = window.sim;
    s.balls[0].y = s.height * 0.48;
    document.getElementById('toast').hidden = false;
  });
  await p.waitForFunction(() => document.getElementById('toast').style.opacity === '0.12');
  await p.locator('#pause').tap();
  assert.equal(await p.evaluate(() => window.sim.status), 'paused');
});

challenge('old-things-renewal', async ({ assert, load, page }) => {
  const E = load('engine.js'),
    points = [
      { x: 0, y: 0 },
      { x: 95, y: 105 },
    ];
  for (let id = 0; id < 27; id++) {
    const forms = new Set();
    for (let v = 0; v < 6; v++) {
      let s = E.initial(id, points, 'atelier', v);
      assert.equal(E.total(s), 0);
      assert.equal(E.progress(s, 0), 0);
      const order = E.tasks(s).slice(0, 2);
      assert.ok(['JP', 'PJ'].includes(order));
      for (let kind of order) {
        const match = [0, 1, 2].map(i => E.match(s, i));
        assert.equal(new Set(match).size, 3);
        if (kind === 'J') forms.add(match.join(''));
        assert.equal(E.repair(s, 0, (match[0] + 1) % 3, 0.2), 'mismatch');
        for (let i = 0; i < 3; i++) {
          for (let k = 0; k < (kind === 'J' ? 1 : 5); k++) {
            E.repair(s, i, match[i], 0.22);
            const prev = E.pack(s);
            s = E.restore(prev, E.initial(id, points, 'atelier'));
            assert.deepEqual(E.pack(s), prev);
          }
        }
      }
      const [a, b] = E.pressWindow(s);
      assert.equal(E.repair(s, 0, E.mark(s), a - 0.05), 'early');
      assert.equal(E.repair(s, 0, E.mark(s), b + 0.05), 'late');
      assert.equal(E.repair(s, 0, E.mark(s), (a + b) / 2), 'done');
      assert.equal(E.progress(s, 0), 100);
      assert.equal(s.errors, 4);
    }
    assert.equal(forms.size, 6);
  }
  const p = await page({
    before: () => {
      const k = 'boopland-old-things-renewal-v1';
      if (!localStorage.getItem(k))
        localStorage.setItem(
          k,
          JSON.stringify({ version: 2, current: 0, mode: 'free', seen: true, jobs: {}, collected: [true] })
        );
    },
  });
  const snap = () => p.evaluate(() => RenewalApp.snapshot()),
    tap = s => p.locator(s).tap();
  await p.waitForFunction(() => window.RenewalApp);
  await tap('#shelf');
  await tap('[data-object="0"]');
  await tap('#start-atelier');
  assert.equal((await snap()).phase, 'J');
  const hit = async (k, ms = 0) => {
    let s = (await snap()).state;
    await tap('[data-choice="' + (s.step === 3 ? E.mark(s) : E.match(s, k)) + '"]');
    const { x, y } = k < 3 ? E.sites(0)[k] : { x: 423, y: 265 },
      r = await p.locator('#bench').boundingBox();
    await p.mouse.move(r.x + (x / 600) * r.width, r.y + (y / 440) * r.height);
    await p.mouse.down();
    if (ms) await p.waitForTimeout(ms);
    await p.mouse.up();
  };
  await hit(2);
  await p.reload();
  await p.waitForFunction(() => window.RenewalApp);
  assert.deepEqual((await snap()).state.work, [0, 0, 1]);
  await hit(0);
  await hit(1);
  assert.equal((await snap()).phase, 'P');
  for (let i = 0; i < 3; i++) await hit(i, 690);
  assert.equal((await snap()).phase, 'S');
  await hit(3, 710);
  assert.ok((await snap()).state.done);
  assert.equal((await snap()).state.errors, 0);
  await tap('#again');
  assert.equal((await snap()).phase, 'P');
  assert.equal((await snap()).state.variant, 1);
  assert.equal((await snap()).stamps.filter(Boolean).length, 0);
  assert.equal((await snap()).collected.filter(Boolean).length, 1);
});

challenge('two-key-hero', async ({ load, page, assert }) => {
  const E = load('engine.js');
  for (const [difficulty] of Object.entries(E.DIFF)) {
    for (let level = 0; level < 24; level++) {
      const run = new E.Run({ difficulty, level });
      const replay = new E.Run({ mode: 'practice', origin: 'campaign', missAt: 10, difficulty, level });
      assert.equal(replay.enemies.length, 15);
      for (const enemy of replay.enemies) {
        const source = run.enemies[8 + (enemy.id % 5)];
        assert.equal(enemy.side, source.side);
        assert.equal(enemy.type, source.type);
        if (enemy.id % 5 !== 0) {
          const old = run.enemies[source.id - 1];
          assert(
            Math.abs(enemy.center - replay.enemies[enemy.id - 1].center - (source.center - old.center)) < 1e-7
          );
        }
        for (let k = 0; k < enemy.hits; k++)
          assert.equal(replay.press(replay.side(enemy), enemy.center + 0.42 * k).result, 'perfect');
      }
      assert.equal(replay.misses, 0);
      assert.equal(replay.kills, 15);
      const restored = E.Run.restore(replay.snapshot());
      assert.equal(restored.perfect, replay.perfect);
      assert.equal(run.press(-1, 0).result, 'early');
      assert.equal(run.focus, 0);
      run.advance(run.enemies[1].center + 1);
      assert(run.focus > 0);
    }
  }
  const p = await page({
    before: () =>
      localStorage.setItem(
        'boopland-two-key-hero-v1',
        JSON.stringify({ version: 1, tutorial: true, difficulty: 'sharp', unlocked: 0 })
      ),
  });
  await p.tap('#start');
  for (let i = 0; i < 4; i++) {
    await p.waitForTimeout(150);
    await p.tap('#left');
  }
  await p.tap('#drill');
  const current = () => p.evaluate(() => HeroInspect());
  assert.equal((await current()).options.origin, 'campaign');
  assert.equal((await current()).options.mode, 'practice');
  await p.tap('#pause');
  await p.tap('#leave');
  await p.tap('#return-run');
  assert.equal((await current()).options.mode, 'campaign');
  assert.equal((await current()).score, 0);
  assert.equal((await current()).hp, 4);
});

challenge('bird-parade', async ({ source, page, assert }) => {
  const src = source('game.js');
  const gen = Function(
    source('flocks.js') +
      '\n' +
      src.slice(src.indexOf('  const directions='), src.indexOf('  const storage=')) +
      src.slice(src.indexOf('  function flock('), src.indexOf('  if(!window.BooplandProgress')) +
      src.slice(src.indexOf('  function continuation('), src.indexOf('  function suggest(')) +
      ';return reshuffle'
  )();
  const plan = board => {
    const birds = board.list,
      all = birds.map(b => b.id);
    const safe = (k, set) => !birds[k].path.some(i => set.has(i));
    const search = (remaining, prev, path) => {
      let best = path;
      for (const k of remaining)
        if (safe(k, remaining) && birds[k].path.includes(prev)) {
          const next = new Set(remaining);
          next.delete(k);
          const q = search(next, k, [...path, k]);
          if (q.length > best.length) best = q;
        }
      return best;
    };
    for (const initial of all) {
      const left = new Set(all),
        route = [];
      for (;;) {
        const k = Array.from(left).find(i => i !== initial && safe(i, left));
        if (k === undefined) break;
        left.delete(k);
        route.push(k);
      }
      assert(safe(initial, left));
      left.delete(initial);
      const chain = search(left, initial, [initial]);
      if (chain.length !== board.goal) continue;
      route.push(...chain);
      chain.forEach(k => left.delete(k));
      while (left.size) {
        const k = Array.from(left).find(i => safe(i, left));
        assert.notEqual(k, undefined);
        route.push(k);
        left.delete(k);
      }
      return route;
    }
    throw Error('Target cannot be achieved');
  };
  for (let level = 0; level < 60; level++)
    for (let seed = 1; seed <= 12; seed++) {
      const g = gen(level, seed);
      assert(g.goal >= 2);
      assert.equal(plan(g).length, g.list.length);
    }
  const p = await page({ width: 320, height: 568 });
  const get = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland.bird-parade.v1')));
  await p.tap('.bird[data-id="0"]');
  await p.tap('#picker');
  await p.tap('#shuffle');
  const s = await get(),
    seed = s.practice.seed,
    g = gen(0, seed),
    path = plan(g);
  for (let id of path.slice(0, 2)) await p.tap('[data-id="' + id + '"]');
  await p.tap('#undo');
  assert.deepEqual((await get()).practice.moves, path.slice(0, 1));
  await p.reload();
  assert.equal((await get()).practice.seed, seed);
  for (let id of path.slice(1)) await p.tap('[data-id="' + id + '"]');
  await p.waitForSelector('#finish:visible');
  const final = await get();
  assert.equal(final.practice.best, g.goal);
  assert.deepEqual(final.moves[0], [0]);
  assert.equal(final.open, 0);
  await p.tap('#album');
  await p.locator('#choices button').first().tap();
  assert.equal((await get()).practice, null);
  assert.equal(await p.locator('.bird').count(), g.list.length - 1);
});

challenge('ink-bloom', async ({ page, source, assert }) => {
  const [field, daily, gardens] = Function(
    source('field.js') + '\n' + source('gardens.js') + ';return [makeField,butterflyGarden,gardens]'
  )();
  const boards = new Set(),
    first = new Set();
  for (let i = 0; i < 365; i++) {
    let d = new Date(2027, 0, 1 + i),
      seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(),
      raw = daily(seed);
    assert.deepEqual(raw, daily(seed));
    const g = field(raw);
    boards.add(raw[0]);
    assert.equal(g.cells.filter(c => c.butterfly).length, 4);
    let mask = g.initial;
    const path = g.solve(mask);
    first.add(path[0]);
    assert(path.length >= 3);
    for (const c of path) {
      const bits = g.gains(mask)[c];
      assert(bits);
      mask |= bits;
      for (let [x, y] of raw[2]) assert.equal(!!(mask & g.cells[x].bit), !!(mask & g.cells[y].bit));
    }
    assert.equal(mask, g.full);
  }
  assert.equal(boards.size, 365);
  assert.equal(first.size, 4);
  for (const raw of gardens) {
    const g = field(raw);
    assert(g.solve(g.initial).length > 0);
  }
  const p = await page();
  const get = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland-ink-bloom-v1')));
  await p.tap('#choose');
  await p.getByText('每日蝶园').tap();
  const current = await get();
  assert.equal(current.index, 48);
  let g = field(daily(current.today)),
    path = g.solve(g.initial);
  const tap = async c => p.locator('.stamp').nth(+c).tap();
  await tap(path[0]);
  await p.tap('#undo');
  assert.equal((await get()).records[48].path, '');
  await tap(path[0]);
  await p.reload();
  assert.equal((await get()).records[48].path, path[0]);
  for (const c of path.slice(1)) await tap(c);
  assert.equal((await get()).records[48].best, path.length);
  assert((await get()).records.slice(0, 48).every(r => !r.best));
  await p.waitForSelector('dialog[open]');
  await p.tap('#panel .primary');
  await p.locator('.plot').first().tap();
  assert.equal((await get()).index, 0);
});

challenge('odd-buddies', async ({ page, assert }) => {
  const p = await page({
    width: 320,
    height: 568,
    before: () => {
      if (!localStorage.getItem('boopland.odd-buddies.v1'))
        localStorage.setItem(
          'boopland.odd-buddies.v1',
          JSON.stringify({
            page: 4,
            index: 5,
            stars: Array(12).fill(1),
            perfect: true,
            best: 0,
            chain: 0,
            first: 0,
            question: null,
          })
        );
    },
  });
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland.odd-buddies.v1')));
  const q = (await read()).question;
  assert.equal(q.pairs[q.odd], 3);
  const stats = await p.locator('.tile canvas').evaluateAll(tiles => {
    const urls = tiles.map(t => t.toDataURL());
    return urls.map(s => urls.filter(v => v === s).length);
  });
  assert.equal(stats[q.odd], 1);
  assert.equal(stats.filter(k => k === 1).length, 1);
  assert.equal(new Set(q.pairs).size, 4);
  await p.reload();
  assert.deepEqual((await read()).question, q);
  const tile = p.locator('.tile'),
    first = tile.first(),
    second = tile.nth(1);
  await first.focus();
  await p.keyboard.down('Shift');
  await p.keyboard.press('ArrowRight');
  const lens = p.locator('#lens.compare');
  const box = await lens.boundingBox();
  assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= 321 && box.y + box.height <= 569);
  await p.keyboard.up('Shift');
  assert(!(await lens.isVisible()));
  const a = await first.boundingBox(),
    b = await second.boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.waitForSelector('#lens:visible');
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  assert(await lens.isVisible());
  await p.mouse.up();
  assert.deepEqual((await read()).question, q);
  await tile.nth(q.odd).tap();
  await p.waitForSelector('dialog[open]');
  assert.equal((await read()).stars[4], 2);
});

challenge('hidden-eraser', async ({ source, page, assert }) => {
  const A = Function('let window={};\n' + source('art.js') + '\nreturn window.Sketch')();
  const digits = ['012345', '12', '01346', '01236', '1256', '02356', '023456', '012', '0123456', '012356'];
  const cases = [];
  for (let i = 12; i < 12 + A.variations[11]; i++) {
    const q = A.equation(i),
      answers = [];
    for (let k = 0; k < 3; k++)
      for (const stroke of digits[q.nums[k]]) {
        const d = digits.indexOf(digits[q.nums[k]].replace(stroke, ''));
        if (d < 0) continue;
        const copy = q.nums.slice();
        copy[k] = d;
        if (copy[0] - copy[1] === copy[2]) answers.push([k, +stroke]);
      }
    assert.deepEqual(answers, [[q.i, q.stroke]]);
    const x = [124, 295, 474][q.i];
    const moves = [
      [-27, -64, 27, -64],
      [36, -54, 36, -8],
      [36, 7, 36, 53],
      [-27, 64, 27, 64],
      [-36, 8, -36, 54],
      [-36, -53, -36, -7],
      [-27, 0, 27, 0],
    ][q.stroke].map((u, j) => u + (j % 2 ? 204 : x));
    cases.push({ n: 11, v: i, paths: [moves] });
  }
  for (let i = 12; i < 12 + A.variations[16]; i++) {
    const [hour, h] = A.clockFace(i);
    assert.notEqual(hour, h);
    const point = r => [
      Math.round(291 + r * Math.sin((h * Math.PI) / 6)),
      Math.round(223 - r * Math.cos((h * Math.PI) / 6)),
    ];
    cases.push({ n: 16, v: i, paths: [[...point(15), ...point(80)]] });
  }
  for (let i = 12; i < 24; i++) {
    const paths = [];
    A.toppings(i).forEach((n, k) => {
      for (const [dx, dy] of [
        [38, 97],
        [101, 37],
      ].slice(0, n - 1)) {
        const x = Math.round(288 + dx * Math.cos((k * Math.PI) / 2) - dy * Math.sin((k * Math.PI) / 2));
        const y = Math.round(221 + dx * Math.sin((k * Math.PI) / 2) + dy * Math.cos((k * Math.PI) / 2));
        paths.push([x, y, x + 5, y]);
      }
    });
    cases.push({ n: 19, v: i, paths });
  }
  const p = await page({ isMobile: false });
  const save = async data => {
    await p.evaluate(d => localStorage.setItem('boopland.hidden-eraser.v1', JSON.stringify(d)), data);
    await p.reload();
  };
  for (let entry of cases) {
    await save(entry);
    assert(await p.isVisible('#next'), JSON.stringify(entry));
  }
  const [{ n, v, paths }] = cases;
  await save({ n, v, paths: [] });
  const rect = await p.locator('#drawing').boundingBox();
  const [x, y, u, w] = paths[0];
  await p.mouse.move(rect.x + (rect.width * x) / 600, rect.y + (rect.height * y) / 460);
  await p.mouse.down();
  await p.mouse.move(rect.x + (rect.width * u) / 600, rect.y + (rect.height * w) / 460, { steps: 4 });
  await p.mouse.up();
  assert(await p.isVisible('#next'));
  await p.click('#reset');
  assert.notEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('boopland.hidden-eraser.v1')).v), v);
});

challenge('pin-rescue', async ({ source, page, assert }) => {
  const [R, normal, paired] = Function(
    source('engine.js') + '\n' + source('levels.js') + ';return [Rescue,Levels,Tandem]'
  )();
  assert.equal(normal.length, 24);
  assert.equal(paired.length, 12);
  let early = 0;
  for (const room of [...normal, ...paired]) {
    const pins = room.pins.filter(p => p.partner !== undefined);
    if (paired.includes(room)) {
      assert.equal(pins.length, 2);
      const [a, b] = pins;
      const sa = R.pull(room, room.initial, a.id),
        sb = R.pull(room, room.initial, b.id);
      assert.deepEqual(sa, sb);
      assert.equal(sa.mask, (1 << a.id) | (1 << b.id));
      if (!R.solve(room, sa, true)) early++;
    }
    for (const want of [false, true]) {
      const route = R.solve(room, room.initial, want);
      assert(route);
      const state = route.reduce((s, p) => R.pull(room, s, p), room.initial);
      assert.equal(state.end, 'win');
      if (want) assert(state.star);
    }
  }
  assert(early >= 8);
  const p = await page();
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland-pin-rescue-v1')));
  await p.tap('[data-pin="0"]');
  await p.tap('#levels');
  await p.locator('.map').nth(1).locator('button').first().tap();
  assert.equal((await read()).index, 24);
  await p.tap('[data-pin="1"]');
  assert.equal((await read()).path.join(''), '1');
  await p.tap('#undo');
  assert.equal(await p.locator('.pin').count(), 4);
  for (let id of [2, 0, 3]) await p.tap('[data-pin="' + id + '"]');
  assert.deepEqual((await read()).records[24].star, [2, 0, 3]);
  await p.reload();
  assert.equal((await read()).index, 24);
  assert(await p.isVisible('#next'));
  await p.tap('#next');
  assert.equal((await read()).index, 25);
});

challenge('sushi-scroll', async ({ page, load, assert }) => {
  const K = load('kitchen.js').SushiKitchen;
  let designs = new Set();
  for (let i = 0; i < 500; i++) {
    for (let design of [undefined, (i + 1).toString(6).padStart(12, '0'), K.levels[i % 24].target]) {
      const level = K.order(i, design),
        plan = K.solve(level, level.start);
      assert.deepEqual(level, K.order(i, design));
      assert.equal(plan.moves.length, level.limit);
      const board = plan.moves.reduce((b, [c, p]) => K.paint(level, b, c, p), level.start);
      assert.deepEqual(K.compare(K.slice(board, plan.reverse), level.target).wrong, []);
      if (!design) designs.add(level.target);
      else assert.equal(level.target, design);
    }
  }
  assert(designs.size > 490);
  const p = await page();
  const get = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland:sushi-scroll:1')));
  await p.tap('#menu');
  await p.getByText('随机新委托').tap();
  const d = (await get()).drafts[25],
    level = K.order(d.seed),
    plan = K.solve(level, K.blank);
  await p.tap('#action');
  await p.tap('#action');
  if (plan.reverse) await p.tap('#flip');
  for (let [c, pos] of plan.moves) {
    await p.tap('[data-color="' + c + '"]');
    await p.tap('[data-pos="' + pos + '"]');
  }
  await p.reload();
  await p.waitForSelector('#cells:visible');
  const m = (await get()).drafts[25];
  assert.deepEqual(m.history, plan.moves);
  assert.equal(m.seed, d.seed);
  await p.tap('#action');
  await p.getByRole('button', { name: '切开', exact: true }).last().tap();
  await p.waitForFunction(() => document.querySelector('#action').textContent === '下一卷');
  assert.deepEqual((await get()).cleared, []);
  await p.tap('#action');
  assert.notEqual((await get()).drafts[25].seed, d.seed);
});

challenge('liquid-kitty', async ({ load, page, assert }) => {
  const K = load('engine.js'),
    Glass = load('flow.js');
  for (let i = 0; i < 18; i++) {
    for (const reverse of [false, true]) {
      const g = K.build(i, reverse),
        s = K.solve(g);
      assert.equal(s.stars, 2);
      assert(K.valid(g, s.best));
      assert.equal(s.best.at(-1), g.goal);
      assert.notEqual(g.fish, K.build(i, !reverse).fish);
      if (reverse) {
        const edges = g.valves;
        assert(edges.length > 0);
        for (const [a, b] of edges) {
          assert(g.nodes[a].adj.includes(b));
          assert.equal(K.block(g, b, a), 'valve');
        }
        assert(K.solve({ ...g, valves: [] }).best.length < s.best.length);
      }
      const board = Glass.make(g, reverse);
      for (let k = 1; k <= s.best.length; k++) {
        const drop = board.flow(s.best.slice(0, k), 1, 1);
        assert.equal(drop.cells.length, Glass.mass);
      }
    }
  }
  const p = await page();
  await p.tap('#select');
  await p.tap('[data-action="return"]');
  await p.locator('#game').focus();
  for (const key of ['Left', 'Left', 'Up', 'Right', 'Right', 'Up', 'Left', 'Left', 'Up'])
    await p.keyboard.press('Arrow' + key);
  await p.waitForSelector('dialog[open] [data-action="next"]');
  const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('boopland:liquid-kitty:1')));
  const saved = await save();
  assert.equal(saved.best[0], 0);
  assert.equal(saved.returnBest[0], 3);
  assert.equal(saved.returnRoutes[0], 'SRQLMNIHGB');
  await p.tap('[data-action="next"]');
  await p.reload();
  assert.equal((await save()).reverse, true);
  await p.tap('#select');
  await p.tap('[data-action="outward"]');
  assert.equal((await save()).reverse, false);
  assert.equal((await save()).returnBest[0], 3);
});
