'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const messages = require('./translations.js');
const flat = (...rows) => rows.flat();
const boardWith = row => row.concat(Array(12).fill(0));
const fixture = (board, extra = {}) => ({ board, score: 0, moves: 0, seed: 12345, stage: 0, undo: null, ...extra });
const sum = board => board.reduce((a, b) => a + b, 0);
const freeze = value => { if (value && typeof value === 'object') { Object.freeze(value); Object.values(value).forEach(freeze); } return value; };

// Independent oracle: move individual cells one square at a time. It does not
// compact rows or pair a filtered list as the production engine does.
function referenceSlide(input, direction) {
  const board = input.slice();
  const merged = new Set();
  const [dr, dc] = { left: [0,-1], right: [0,1], up: [-1,0], down: [1,0] }[direction];
  const rows = [0,1,2,3], cols = [0,1,2,3];
  if (direction === 'down') rows.reverse();
  if (direction === 'right') cols.reverse();
  let gained = 0;
  for (const row of rows) for (const col of cols) {
    let r = row, c = col;
    if (!board[r * 4 + c]) continue;
    while (r + dr >= 0 && r + dr < 4 && c + dc >= 0 && c + dc < 4) {
      const here = r * 4 + c, next = (r + dr) * 4 + c + dc;
      if (!board[next]) { board[next] = board[here]; board[here] = 0; r += dr; c += dc; }
      else if (board[next] === board[here] && !merged.has(next)) {
        board[next] *= 2; board[here] = 0; gained += board[next]; merged.add(next); break;
      } else break;
    }
  }
  return { board, gained, moved: board.some((n,i) => n !== input[i]) };
}
function rng(seed) { let s = seed >>> 0; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }

test('four equal tiles merge into two pairs, not one chained tile', () => {
  const result = E.slide(boardWith([2,2,2,2]), 'left');
  assert.deepEqual(result.board.slice(0,4), [4,4,0,0]);
  assert.equal(result.gained, 8);
  assert.deepEqual(result.merged, [0,1]);
});
test('merge order follows the chosen edge for three equal tiles', () => {
  assert.deepEqual(E.slide(boardWith([2,2,2,0]), 'left').board.slice(0,4), [4,2,0,0]);
  assert.deepEqual(E.slide(boardWith([2,2,2,0]), 'right').board.slice(0,4), [0,0,2,4]);
});
test('newly created tiles cannot merge again in the same turn', () => {
  assert.deepEqual(E.slide(boardWith([2,2,4,0]), 'left').board.slice(0,4), [4,4,0,0]);
  assert.deepEqual(E.slide(boardWith([4,2,2,4]), 'right').board.slice(0,4), [0,4,4,4]);
});
test('gaps close before merging and independent pairs award their values', () => {
  const result = E.slide(boardWith([2,0,2,4]), 'left');
  assert.deepEqual(result.board.slice(0,4), [4,4,0,0]);
  assert.equal(result.gained, 4);
  assert.equal(E.slide(boardWith([4,4,8,8]), 'left').gained, 24);
});
test('vertical movement uses columns and the correct edge', () => {
  const board = flat([2,4,0,0],[2,0,0,0],[2,4,0,0],[2,4,0,0]);
  assert.deepEqual(E.slide(board,'up').board, flat([4,8,0,0],[4,4,0,0],[0,0,0,0],[0,0,0,0]));
  assert.deepEqual(E.slide(board,'down').board, flat([0,0,0,0],[0,0,0,0],[4,4,0,0],[4,8,0,0]));
});
test('all 256 small rows agree with an independent cell-motion model', () => {
  for (let n = 0; n < 256; n++) {
    const row = Array.from({length:4}, (_,i) => [0,2,4,8][(n >> (i*2)) & 3]);
    for (const direction of ['left','right']) {
      const actual = E.slide(boardWith(row),direction), expected = referenceSlide(boardWith(row),direction);
      assert.deepEqual(actual.board,expected.board); assert.equal(actual.gained,expected.gained);
    }
  }
});
test('20,000 seeded directional boards agree with the independent model', () => {
  const random = rng(0x20481234);
  for (let n = 0; n < 5000; n++) {
    const board = Array.from({length:16}, () => { const p = Math.floor(random()*8); return p < 2 ? 0 : 2**(p-1); });
    for (const direction of E.DIRECTIONS) {
      const actual = E.slide(board,direction), expected = referenceSlide(board,direction);
      assert.deepEqual(actual.board,expected.board); assert.equal(actual.gained,expected.gained); assert.equal(actual.moved,expected.moved);
      assert.equal(sum(actual.board),sum(board));
    }
  }
});
test('new games contain two tiles and are reproducible for a seed', () => {
  const game = E.create(42);
  assert.deepEqual(game,E.create(42));
  assert.equal(game.board.filter(Boolean).length,2);
  assert(game.board.every(n => n === 0 || n === 2 || n === 4));
  assert.equal(game.score,0); assert.equal(game.moves,0); assert.equal(game.undo,null);
  assert.notDeepEqual(E.create(43),game);
});
test('invalid moves neither spawn nor advance RNG, score, count or history', () => {
  const game = fixture(boardWith([2,4,8,16]));
  const result = E.move(game,'left');
  assert.equal(result.game,game); assert.equal(result.changed,false); assert.equal(result.spawned,-1);
  assert.equal(E.move(game,'diagonal').game,game);
  assert.throws(() => E.slide(game.board,'diagonal'),RangeError);
});
test('a valid move adds exactly one 2 or 4 to the shifted board', () => {
  const game = fixture(boardWith([0,2,2,0]));
  const expected = E.slide(game.board,'left');
  const result = E.move(game,'left');
  const differences = result.game.board.map((v,i) => v !== expected.board[i] ? i : -1).filter(i => i>=0);
  assert.deepEqual(differences,[result.spawned]);
  assert.equal(expected.board[result.spawned],0);
  assert([2,4].includes(result.game.board[result.spawned]));
  assert.equal(result.game.score,4); assert.equal(result.game.moves,1);
});
test('10,000 seeds spawn only into empty cells, visit all holes and approximate 90/10', () => {
  const board = [2,0,4,8,16,32,0,64,128,256,512,1024,2,4,0,8];
  const seen = new Set(); let fours = 0;
  for (let seed=0; seed<10000; seed++) {
    const result = E.spawn(board,seed);
    assert.equal(board[result.index],0); seen.add(result.index);
    result.board.forEach((v,i) => { if (i!==result.index) assert.equal(v,board[i]); });
    assert([2,4].includes(result.value)); if (result.value===4) fours++;
  }
  assert.deepEqual([...seen].sort((a,b)=>a-b),[1,6,14]);
  assert(fours>850 && fours<1150,`four count ${fours}`);
});
test('full-board spawning is a no-op, including RNG', () => {
  const board = Array(16).fill(2), result = E.spawn(board,99);
  assert.deepEqual(result.board,board); assert.equal(result.seed,99); assert.equal(result.index,-1);
});
test('public transitions do not mutate even deeply frozen input', () => {
  const game = freeze(E.create(51));
  for (const d of E.DIRECTIONS) { E.slide(game.board,d); const next=E.move(game,d); E.undo(freeze(next.game)); }
  E.spawn(game.board,2); E.serialize(game,0); E.continueGame(game);
});
test('loss detection checks both axes without wrapping row edges', () => {
  const lost = flat([2,4,2,4],[4,2,4,2],[2,4,2,4],[4,2,4,2]);
  assert.equal(E.canMove(lost),false); assert.equal(E.status(fixture(lost)),'over');
  const hole=lost.slice(); hole[0]=0; assert.equal(E.canMove(hole),true);
  const horizontal=lost.slice(); horizontal[1]=2; assert.equal(E.canMove(horizontal),true);
  const vertical=lost.slice(); vertical[4]=2; assert.equal(E.canMove(vertical),true);
  assert.equal(E.move(fixture(lost),'up').changed,false);
});
test('a 2048 win pauses moves and continuing retains score, board and history', () => {
  const before=fixture(boardWith([1024,1024,2,4]));
  const win=E.move(before,'left').game;
  assert.equal(E.status(win),'won'); assert.equal(win.score,2048);
  assert.equal(E.move(win,'right').game,win);
  const continued=E.continueGame(win);
  assert.equal(continued.stage,1); assert.equal(E.status(continued),'playing');
  assert.deepEqual(continued.board,win.board); assert.deepEqual(continued.undo,win.undo); assert.equal(continued.score,win.score);
});
test('4096 and 8192 each win, then free play remains available', () => {
  for (const [stage,value] of [[1,2048],[2,4096]]) {
    const win=E.move(fixture(boardWith([value,value,2,4]),{stage}),'left').game;
    assert.equal(E.status(win),'won');
    const continued=E.continueGame(win); assert.equal(continued.stage,stage+1); assert.equal(E.status(continued),'playing');
  }
  const free=fixture(boardWith([8192,8192,2,4]),{stage:3});
  const next=E.move(free,'left').game; assert(next.board.includes(16384)); assert.equal(E.status(next),'playing');
  assert.equal(E.continueGame(next),next);
});
test('a victory on a blocked board is shown before the final loss', () => {
  const game=fixture(flat([2048,4,2,4],[4,2,4,2],[2,4,2,4],[4,2,4,2]));
  assert.equal(E.status(game),'won'); assert.equal(E.status(E.continueGame(game)),'over');
});
test('undo restores the previous board, score, move count and RNG exactly once', () => {
  const game=E.create(241);
  const direction=E.DIRECTIONS.find(d=>E.slide(game.board,d).moved);
  const next=E.move(game,direction).game, previous=E.undo(next);
  assert.deepEqual(previous,game); assert.equal(E.undo(previous),previous);
  assert.deepEqual(E.move(previous,direction).game,next);
});
test('invalid moves preserve available undo and a new valid move unlocks it', () => {
  let game=E.move(fixture(boardWith([2,2,2,2])),'left').game;
  const direction=E.DIRECTIONS.find(d=>!E.slide(game.board,d).moved);
  assert(direction,'fixture must have an invalid direction');
  assert.deepEqual(E.move(game,direction).game.undo,game.undo);
  game=E.undo(game); assert.equal(game.undo,null);
  game=E.move(game,'left').game; assert(game.undo);
});
test('undo can leave a victory, including after continuing it', () => {
  const start=fixture(boardWith([1024,1024,2,4]));
  const win=E.move(start,'left').game;
  assert.deepEqual(E.undo(win),start);
  assert.deepEqual(E.undo(E.continueGame(win)),start);
});
test('restart resets score, milestones and undo; persisted best survives', () => {
  const fresh=E.create(2026), saved=E.deserialize(E.serialize(fresh,8192));
  assert.equal(saved.best,8192); assert.equal(saved.game.score,0); assert.equal(saved.game.moves,0); assert.equal(saved.game.stage,0); assert.equal(saved.game.undo,null);
});
test('save round trips preserve playable state and authentic one-level history', () => {
  let game=E.create(64); game=E.move(game,'left').game;
  assert.deepEqual(E.deserialize(E.serialize(game,1236)),{game,best:1236});
  const continued=E.continueGame(E.move(fixture(boardWith([1024,1024,2,4])),'left').game);
  assert.deepEqual(E.deserialize(E.serialize(continued,4096)).game,continued);
});
test('corrupted JSON, versions, board values and counters cannot create broken games', () => {
  for (const raw of [null,undefined,'','{','null','[]','{}','x'.repeat(32769),'{"version":2}']) assert.equal(E.deserialize(raw),null);
  const original=JSON.parse(E.serialize(E.create(8),0));
  const edits=[d=>d.game=null,d=>d.game.board=[],d=>d.game.board=Array(16).fill(0),d=>d.game.board[0]=-2,d=>d.game.board[0]=3,d=>d.game.board[0]='2',d=>d.game.board[0]=2**32,d=>d.game.score=-4,d=>d.game.score=5,d=>d.game.score=1e15,d=>d.game.moves=.5,d=>d.game.seed=-1,d=>d.game.seed=2**32,d=>d.game.stage=4,d=>d.game.stage=1];
  for (const edit of edits) { const data=structuredClone(original); edit(data); assert.equal(E.deserialize(JSON.stringify(data)),null); }
});
test('bad best scores are repaired and corrupt undo is discarded independently', () => {
  const game=E.move(fixture(boardWith([2,2,4,4])),'left').game;
  const data=JSON.parse(E.serialize(game,0)); data.best='broken'; data.game.undo.score=999;
  const saved=E.deserialize(JSON.stringify(data)); assert.equal(saved.best,game.score); assert.equal(saved.game.undo,null); assert.deepEqual(saved.game.board,game.board);
  const impossible=JSON.parse(E.serialize(game,0)); impossible.game.undo.seed++;
  assert.equal(E.deserialize(JSON.stringify(impossible)).game.undo,null);
});
test('64 deterministic full games verify transitions, reloads, undo and terminal states', () => {
  let transitions=0, losses=0;
  for (let seed=1;seed<=64;seed++) {
    let game=E.create(seed), best=0;
    const choose=rng(seed*1021);
    for (let turn=0;turn<3000;turn++) {
      if (E.status(game)==='won') game=E.continueGame(game);
      if (E.status(game)==='over') { losses++; break; }
      const choices=E.DIRECTIONS.filter(d=>referenceSlide(game.board,d).moved);
      assert(choices.length);
      const d=choices[Math.floor(choose()*choices.length)], expected=referenceSlide(game.board,d), before=game;
      const outcome=E.move(game,d); game=outcome.game; best=Math.max(best,game.score); transitions++;
      assert.equal(outcome.changed,true); assert.equal(game.score,before.score+expected.gained);
      assert([2,4].includes(sum(game.board)-sum(before.board)));
      assert.deepEqual(E.undo(game),{...before,undo:null});
      assert.deepEqual(E.move(E.undo(game),d).game,game);
      assert.deepEqual(E.deserialize(E.serialize(game,best)),{game,best});
    }
    assert.equal(E.status(game),'over'); assert.equal(E.canMove(game.board),false);
    assert.equal(E.status(E.undo(game)),'playing');
  }
  assert.equal(losses,64); assert(transitions>3000);
});
test('all eight languages have complete matching keys and placeholders', () => {
  assert.deepEqual(Object.keys(messages).sort(),['zh-CN','en','ja','ko','fr','de','es','pt-BR'].sort());
  const keys=Object.keys(messages.en).sort();
  for (const [language,catalogue] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(catalogue).sort(),keys,language);
    for (const key of keys) {
      assert.equal(typeof catalogue[key],'string'); assert(catalogue[key].length>0);
      assert.deepEqual((catalogue[key].match(/\{\w+\}/g)||[]).sort(),(messages.en[key].match(/\{\w+\}/g)||[]).sort(),`${language}.${key}`);
    }
  }
});
test('HTML bindings and local assets resolve, with the shared scripts exactly once', () => {
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for (const match of html.matchAll(/data-i18n(?:-label|-title)?="paper2048\.([^"]+)"/g)) assert(match[1] in messages.en,match[1]);
  for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) assert(fs.existsSync(path.resolve(__dirname,match[1])),match[1]);
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n.js"/g)||[]).length,1);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics.js"/g)||[]).length,1);
});
