'use strict';
const assert = require('node:assert/strict');
const E = require('./engine.js'), maps = require('./levels.js');
const { solve } = require('./engine.test.cjs');
const { sleep } = require('./qa-cdp.cjs');

module.exports = async function checkStudio({ c, save, choose, url, result, shot }) {
  const names = { U:'Up', D:'Down', L:'Left', R:'Right' };
  async function play(route) {
    for (const d of route) await c.key('Arrow'+names[d],'Arrow'+names[d]);
  }
  await c.size(390,844);
  for (const [dir, prefix] of Object.entries({R:'', L:'URRD', U:'DR', D:'UR'})) {
    await choose(0); await play(prefix); await sleep(260);
    await play(dir);
    const pose = await c.val(() => {
      const cat = document.querySelector('#board .cat');
      const facing = cat.dataset.facing;
      const part = cat.querySelector('.k-'+(['left','right'].includes(facing)?'side':facing));
      const arm = part.querySelector('.k-reach').getBoundingClientRect();
      const body = part.querySelector('.k-head').getBoundingClientRect();
      const anim = part.getAnimations({subtree:true}).map(a=>a.animationName);
      return { facing, stride:anim.includes('stride'), pushing:cat.classList.contains('pushing'),
        contact:arm.width>0 && arm.top <= body.bottom+body.height/3 && arm.bottom >= body.top };
    });
    assert.deepEqual(pose,{facing:names[dir].toLowerCase(),stride:true,pushing:true,contact:true});
  }
  result.checks.push('Four directional pushes with articulated stride, attached paws and correct orientation');
  await choose(2); await shot('tunnel');
  await choose(5);
  const level = E.parse(maps[5].rows), route = solve(maps[5].rows).route, sim = E.create(level);
  let prefix = '';
  for(const d of route){
    prefix+=d;
    if(E.move(sim,names[d].toLowerCase()).teleported)break;
  }
  await play(prefix); await sleep(400);
  const cargo = () => c.val('[...document.querySelectorAll("#board .on-fish")].map(c=>+c.dataset.cell)');
  assert.deepEqual(await cargo(),sim.boxes.filter(b=>level.portals.has(b)));
  assert.equal((await cargo()).length,1);
  await shot('transfer');
  const first = await save();
  await c.nav(url+'?lang=zh-CN');
  assert.deepEqual(await save(),first);
  await c.click('#undo'); assert.deepEqual(await cargo(),[]);
  await play(prefix.at(-1));
  await c.click('#review');
  await c.val(n=>{
    const input = document.querySelector('.scrub');
    input.value=n;
    input.dispatchEvent(new Event('input'));
  },prefix.length);
  assert.equal(await c.val("document.querySelectorAll('.review-board .on-fish').length"),1);
  await c.click('[data-action=branch]');
  assert.equal((await save()).replay,prefix);
  await c.click('#levels'); await c.click('[data-action=classic]'); await c.click('[data-level="2"]');
  await play('L');
  const classic = await save();
  assert.equal(classic.classic,true);
  // Simulate an old installation partway through a room whose layout changed.
  await c.val(s=>{delete s.classic; localStorage.setItem('boopland-cat-sokoban-v1',JSON.stringify(s));},classic);
  await c.nav(url+'?lang=zh-CN');
  assert.equal(await c.val('document.querySelector("#moves").textContent'),'1');
  await play('LU');
  assert.equal((await save()).classic,true);
  await c.click('#levels'); await c.click('[data-action=studio]'); await c.click('[data-level="2"]');
  assert.equal((await save()).classic,false);
  assert.equal((await save()).records['studio-3'].bestPushes,5);
  assert.equal((await save()).replay,'');
  await play('U');
  const normal=await save();
  await c.nav(url+'?lang=zh-CN&random=1'); await play('UD');
  await c.nav(url+'?lang=zh-CN&random=1');
  await c.nav(url+'?lang=zh-CN');
  assert.deepEqual(await save(),normal);
  result.checks.push('Fish mat landing, undo, reload, replay branch, original layout migration and isolated random play');
};
