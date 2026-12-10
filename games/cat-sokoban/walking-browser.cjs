'use strict';
const assert = require('node:assert/strict');
const { sleep } = require('./qa-cdp.cjs');
const E = require('./engine.js'), maps = require('./levels.js');

module.exports = async function checkWalking({ c, save, choose, url, result }) {
  async function tile(x, y, touch = false) {
    const p = await c.val((x, y) => {
      const p = new DOMPoint(x * 64 + 32, y * 64 + 32).matrixTransform(document.querySelector('#board').getScreenCTM());
      return { x: p.x, y: p.y };
    }, x, y);
    if (touch) {
      await c.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
      await c.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await c.call('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 });
      await c.call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 });
    }
  }
  async function stillStopped(label) {
    const replay = (await save()).replay;
    await sleep(650);
    assert.equal((await save()).replay, replay, label);
    return replay;
  }
  async function arrived(x, y, moves, pushes = 0) {
    await sleep(800);
    const saved = await save(), state = E.replay(E.parse(maps[saved.level].rows), saved.replay);
    assert.equal(state.player, y * state.level.width + x);
    assert.equal(state.moves, moves); assert.equal(state.pushes, pushes);
  }

  await c.size(1280, 800); await choose(0); await tile(4, 3);
  assert.equal((await save()).replay.length, 1, 'Walking starts immediately and proceeds over time');
  await arrived(4, 3, 4);
  assert.equal((await save()).replay, 'URRD', 'Shortest route goes around the crate');
  const completed = await save(); await c.nav(url + '?lang=zh-CN'); assert.deepEqual(await save(), completed);
  await c.click('#undo'); assert.equal((await stillStopped('Undo stays stopped')).length, 3);
  for (let i = 0; i < 3; i++) await c.click('#undo');
  assert.equal((await save()).replay, '');
  await tile(0, 0); await stillStopped('Walls do not move the cat'); assert.equal((await save()).replay, '');

  await tile(4, 3); await tile(2, 4); await arrived(2, 4, 3);
  assert.equal((await save()).replay, 'UDD', 'A new destination replaces the pending route');
  await c.click('#restart'); await tile(4, 3); await c.key('ArrowLeft', 'ArrowLeft');
  assert.equal(await stillStopped('Keyboard takes over'), 'UL');
  await c.click('#restart'); await tile(4, 3); await c.tap('[data-direction="down"]');
  assert.equal(await stillStopped('Direction button takes over'), 'UD');
  await c.click('#restart'); await tile(4, 3); await c.key('Escape', 'Escape');
  assert.equal(await stillStopped('Escape cancels walking'), 'U');
  await c.click('#restart'); await tile(4, 3); await c.click('#undo');
  assert.equal(await stillStopped('Undo cancels pending steps'), '');
  await tile(4, 3); await c.click('#restart');
  assert.equal(await stillStopped('Restart cancels pending steps'), '');
  await tile(4, 3); await c.click('#hint');
  const paused = await stillStopped('Hint stops walking');
  await c.click('#close-dialog'); assert.equal(await stillStopped('Closing hint does not resume old route'), paused);
  await c.click('#restart'); await tile(4, 3); await choose(1);
  assert.equal(await stillStopped('Changing room cancels walking'), '');
  await choose(0); await tile(4, 3); await c.val('window.dispatchEvent(new Event("blur"))');
  assert.equal(await stillStopped('Losing focus cancels walking'), 'U');
  await c.click('#restart'); await tile(4, 3); await c.nav(url + '?lang=zh-CN');
  const reloaded = await stillStopped('Reload restores only completed steps');
  assert.ok(reloaded.length > 0 && reloaded.length < 4);
  result.checks.push('Click walking: shortest detour, per-step animation/save/undo, retargeting, keyboard/dpad/Esc takeover, restart, dialogs, level changes, blur and mid-route reload');

  await c.size(390, 844); await choose(0); await tile(4, 3, true); await arrived(4, 3, 4);
  await c.click('#restart'); await tile(3, 3, true); assert.equal((await save()).replay, 'R');
  await tile(4, 3, true); await sleep(600);
  assert.equal(await c.val('document.querySelector("#board").dataset.won'), 'true');
  assert.equal(await c.val('document.querySelector("#dialog").open'), true);
  await c.click('#close-dialog'); await c.click('#undo'); assert.equal((await save()).replay, 'R');
  await c.click('#restart');
  await c.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await tile(4, 3, true); await arrived(4, 3, 4);
  await c.call('Emulation.setEmulatedMedia', { features: [] });
  result.checks.push('Native touch destination walking, adjacent crate pushes and completion/undo, reduced-motion preference');

  await choose(12); await tile(6, 2, true); await arrived(6, 2, 4);
  await choose(18); await tile(6, 2, true);
  assert.equal(await stillStopped('Closed gates block auto-walking'), '');
  await c.key('ArrowLeft', 'ArrowLeft'); await c.key('ArrowDown', 'ArrowDown'); await c.key('ArrowRight', 'ArrowRight');
  await tile(6, 2, true);
  assert.equal(await stillStopped('A crate still blocks the open gate'), 'LDR');
  for (let i = 0; i < 3; i++) await c.key('ArrowRight', 'ArrowRight');
  await tile(6, 2, true); await arrived(6, 2, 8, 4);
  result.checks.push('Destination walking through cat tunnels and open gates, with closed gates and crates treated as obstacles');
};
