'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const P = vm.runInNewContext([source('art.js'),source('press.js'),'Press'].join('\n'));
const load = saved => P.read({getItem:key=>key===P.keys.save?JSON.stringify(saved):null});
function done(index) {
  const book=P.fresh(index);
  while(!book.done) assert(P.stamp(book));
  return book;
}

test('restoring access preserves the current layers, old album and clean scores', () => {
  const live=load(null), active=live.books['copy-0'];
  P.stamp(active);
  live.best[0]=77;
  live.records[1]=93;
  live.album.push(done(3));
  const prior=load({active:'copy-1',books:{'copy-0':done(0),'copy-1':done(1)},
    album:[done(1),done(3)],best:[98,61],records:[87,82]});
  P.recover(live,prior);
  P.recover(live,prior);
  assert.equal(live.active,'copy-0');
  assert.equal(live.books[live.active],active);
  assert.equal(active.layers.length,1);
  assert.equal(live.books['copy-1'].done,true);
  assert.deepEqual(Array.from(live.album,b=>b.index),[3,1]);
  assert.deepEqual(Array.from(live.best.slice(0,2)),[98,61]);
  assert.deepEqual(Array.from(live.records.slice(0,2)),[87,93]);
  const reopened=load(live);
  assert.equal(reopened.books['copy-0'].layers.length,1);
  assert.equal(reopened.books['copy-1'].done,true);
  assert.equal(reopened.album.length,2);
});

test('unseen layers, unarchived prints and even a moved plate prevent blind replacement', () => {
  const partial=P.fresh(0);
  P.stamp(partial);
  for (const original of [done(0),partial]) {
    const prior=load({books:{'copy-0':original}});
    const live=load(null);
    assert.equal(P.recover(live,prior),false);
    assert.equal(live.books['copy-0'].layers.length,0);
  }
  const moved=P.fresh(0);
  moved.drafts[0].x+=2;
  assert.equal(P.recover(load(null),load({books:{'copy-0':moved}})),false);
});

test('a print already in the album can be edited without losing the archived copy', () => {
  const live=load(null), saved=done(0);
  P.stamp(live.books['copy-0']);
  assert.equal(P.recover(live,load({books:{'copy-0':saved},album:[saved]})),true);
  assert.equal(live.album[0].layers.length,3);
  assert.equal(live.books['copy-0'].layers.length,1);
  assert.equal(P.recover(live,load(null)),true);
});

test('storage recovery keeps the existing album size limit and rejects broken plates', () => {
  const live=load(null);
  for(let x=0;x<48;x++){
    const b=done(1);
    b.layers[0].x=x;
    live.album.push(b);
  }
  const prior=load({album:[done(0)],books:{'copy-2':{index:2,mode:'copy',layers:null}}});
  assert.equal(P.recover(live,prior),false);
  assert.equal(live.album.length,48);
  assert(live.album.every(b=>b.index===1));
  assert.equal(live.books['copy-2'],undefined);
});
