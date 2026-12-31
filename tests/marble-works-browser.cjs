'use strict';
// Use Chrome and PLAYWRIGHT_CORE as in tests/featured/README.md.
const assert = require('node:assert/strict');
const { play } = require('./featured/visit.cjs');

play('marble-works', async ({go, reload, loc, key, tap, hit, saved, check, lang}) => {
  const read = name => saved('boopland:marble-works:1:' + name);
  const level = async n => {
    await tap('#levels');
    await tap('.grid button[aria-label^="' + n + ' ·"]');
  };
  const beat = async n => assert.equal(await loc('#scrub').inputValue(), String(n));
  const offset = d => tap('#offsets button:nth-child(' + (d + 1) + ')');
  const wait = id => loc(id).waitFor({timeout: 12000});

  // Turn the centre bridge from below without moving the camera.
  await level(21);
  await tap('#trace');
  await tap('#run');
  await wait('#inspect');
  if (lang === 'zh-CN') assert.match(await loc('#info').innerText(), /立交桥/);
  await tap('#run');
  await tap('#low');
  await check('underpass');
  await hit('#board');
  assert.equal((await read('board21')).a[12].d, 0);
  await tap('#compare');
  await beat(2);
  await tap('#high');
  assert.equal(await loc('#low').getAttribute('aria-pressed'), 'false');
  await check('deck');
  await tap('#high');
  await tap('#run');
  await tap('#speed');
  await wait('#edit');
  assert.equal((await read('record20')).points, 100);

  // Assemble the last level via the tray and board, without seeding progress.
  await level(40);
  await tap('#view');
  const socket = async i => {
    const {width, height} = await loc('#board').boundingBox();
    const step = Math.min((width - 6) / 7.43, (height - 6) / 5.8);
    await hit('#board', .5 + (i % 7 - 3) * step / width, .5 + (Math.floor(i / 7) - 2) * step / height);
  };
  for (const [i, kind, direction] of [
    [9, 'Y', 0], [10, 'J', 0], [12, 'B', 0], [13, 'L', 1], [27, 'L', 2],
    [26, 'Y', 0], [16, 'L', 3], [19, 'L', 1], [33, 'L', 2],
  ]) {
    await tap('[data-k="' + kind + '"]');
    await socket(i);
    for (let r = 0; r < 3 && (await read('board40')).a[i]?.d !== direction; r++) await socket(i);
    const part = (await read('board40')).a[i];
    assert.equal(part?.k, kind, 'socket ' + i);
    assert.equal(part.d, direction);
  }
  const draft = await read('board40');
  await tap('#compare');
  await offset(4);
  await beat(7);
  await check('aligned');
  await tap('#low');
  await socket(9);
  await beat(5);
  await tap('#high');
  await socket(9);
  await beat(2);
  await tap('#high');
  await tap('#backBeat');
  await beat(1);
  await loc('#scrub').focus();
  await key('ArrowRight');
  await beat(2);
  await hit('#scrub', .75, .5);
  await beat(10);
  await offset(1);
  await beat(5);
  await check('closed');
  await tap('#cancelBench');
  assert.deepEqual(await read('board40'), draft);
  assert.equal(await read('record39'), null);
  await tap('#run');
  await tap('#speed');
  await wait('#inspect');
  await tap('#inspect');
  await beat(7);
  await offset(4);
  await tap('#run');
  await tap('#pause');
  await tap('#nextBeat');
  await check('paused');
  await tap('#pause');
  await wait('#edit');
  await check('completed');
  assert.equal((await read('record39')).points, 100);
  await tap('#edit');
  await tap('#undo');
  assert.deepEqual(await read('board40'), draft);
  await tap('#redo');
  await reload();
  assert.equal((await read('board40')).delay, 4);
  assert.equal(await loc('#clock span').innerText(), '+4 / 5');
  await go('&random=1');
  await tap('#reset');
  await reload();
  await go();
  assert.deepEqual(await read('board40'), {...draft, delay: 4});
  assert.equal(await read('last'), 40);
  assert.equal((await read('record39')).points, 100);
}, [[568,320], [320,568,'de'], [390,844,'ru'], [1280,720]]);
