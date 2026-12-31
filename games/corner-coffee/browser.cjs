'use strict';
// Run via node --test games/corner-coffee/browser.cjs with PLAYWRIGHT_CORE set.
const assert = require('node:assert/strict');
const { play } = require('../../tests/featured/visit.cjs');
const { patterns } = require('./latte.js');
const { RECIPES } = require('./engine.js');
play('corner-coffee', async ({p, width, loc, hit, key, hand, check, saved, reload}) => {
  const start = new Date('2026-12-31T00:00:00Z');
  const read = () => saved('boopland-corner-coffee-v1');
  const step = n => p.clock.runFor(n);
  await p.clock.install({time:start});
  await reload();
  await p.clock.pauseAt(new Date(+start+30000));
  const draw = async (i, split=false) => {
    const f = await hand(), path = patterns[i], rect = await loc('#surface').boundingBox();
    const xy = v => [rect.x+rect.width*v.x/320, rect.y+rect.height*v.y/320];
    await f.down(...xy(path[0]));
    for (let j=3; j<path.length; j+=3) {
      await f.move(...xy(path[j]));
      if (split && j===48) {
        await f.up(); await step(60);
        await check('half');
        await f.down(...xy(path[j]));
      }
    }
    await f.move(...xy(path.at(-1))); await f.up(); await step(100);
    assert.match(await loc('#pour-score').innerText(), /★★★\s+\d+%/);
  };
  await hit('#practice');
  await step(50);
  await draw(0, true);
  await hit('#pour-reset');
  await step(40);
  await hit('#studio-close');
  assert.equal((await read())?.profile?.totalServed || 0, 0);

  await hit('#start'); await step(70);
  await hit('.order:first-child');
  await hit('[data-empty]');
  assert.deepEqual((await read()).shift.cup.parts, ['cup']);
  await hit('#call-guest');
  await key('3'); await step(450);
  await hit('.order:nth-child(2)'); await key('1'); await key('2');
  await step(1750); await check('counter'); await key('3');
  await hit('[data-ticket="1"]');
  assert.equal((await read()).shift.selected, 1);
  await key('4'); await key('7');
  await hit('[data-ticket="2"]');
  await key('3'); await step(2200); await key('3'); await key('5');
  await check('milk');
  await hit('#pour'); await step(50);
  const i = width === 1280 ? 5 : 0;
  if (i) await hit('#designs button:nth-child(6)');
  await step(50);
  await key('7'); // no serving shortcuts under a modal
  await draw(i); await check('latte');
  await p.evaluate(() => window.dispatchEvent(new Event('blur')));
  await step(60);
  assert.equal(await loc('#studio').isVisible(),false);
  await hit('#start'); await step(60);
  assert.equal(await loc('#pour-done').isEnabled(),true);
  await hit('#pour-done'); await step(70);
  await check('stamped');
  assert.equal((await read()).shift.cup.foam.design, i);
  await key('7');
  await hit('#pause'); await step(50);
  await p.clock.resume(); await reload();
  assert.equal(await loc('.game-shell').getAttribute('data-screen'), 'paused');
  const savedCup = (await read()).shift.cup;
  await p.clock.pauseAt(new Date(+start+60000));
  await hit('#start'); await step(60);
  assert.deepEqual((await read()).shift.cup,savedCup);
  await hit('#serve'); await step(50);
  assert.equal((await read()).shift.selected, 1);
  await check('paired'); await hit('#serve');
  const after = await read();
  assert.equal(after.shift.progress,1);
  assert.equal(after.shift.artCups,1);
  assert.equal(after.shift.tips, 20+30+20+20+(i?60:30));
  assert.equal(after.profile.album[i], savedCup.foam.score);
  // Finish day one through the UI. No progress or ticket seeding.
  for (let n=3; n<=6; n++) {
    await step(1450);
    await key('q');
    const s = (await read()).shift;
    assert.equal(s.selected,n);
    for (const item of RECIPES[s.orders[0].recipe].parts) {
      await hit('#add-'+item);
      if (item === 'espresso') { await step(2200); await hit('#add-espresso'); }
    }
    await hit('#serve');
  }
  const closed = await read();
  assert.equal(closed.state, 'closed');
  assert.equal(closed.shift.served,6);
  assert.equal(closed.profile.cash,300+closed.shift.revenue+closed.shift.tips+80-closed.shift.cost);
  assert.equal(closed.profile.stamps[0],'flatWhite');
  await step(80); await check('closed');
  await loc('#upgrade-grinder').evaluate(b=>b.scrollIntoView({block:'center'}));
  await hit('#upgrade-grinder');
  await hit('#start'); await step(60);
  assert.equal((await read()).profile.day,2);
  assert.equal((await read()).profile.upgrades.grinder, true);
  await key('q'); await key('1'); await key('3'); await step(2200); await key('3'); await key('5');
  await key('f'); await step(80);
  assert.equal(await loc('#studio').isVisible(),true);
  // Let the actual order expire with the studio still open.
  await p.clock.fastForward(500);
  await step(73000);
  assert.equal(await loc('#studio').isVisible(),false);
  await key('p'); await step(50);
  assert.equal((await read()).shift.missed,1);
  assert.equal((await read()).shift.artCups,0);
  await p.clock.resume();
}, [[390,844],[320,568,'ru'],[568,320,'de'],[1280,720]]);
