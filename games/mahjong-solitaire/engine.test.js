'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');

function fixture(rows) {
  return { tiles: rows.map(([x, y, z, face = 'sun'], id) => ({ id, x, y, z, face, match: E.matchKey(face) })), removed: [], history: [], solution: [] };
}

// Independent cell-occupancy oracle: each tile fills four unit cells. It never
// calls the engine's availability, pair-finding, or overlap implementation.
function oracleFree(tiles, removed) {
  const occupied = new Map();
  let maxZ = 0;
  const active = tiles.filter(tile => !removed.has(tile.id));
  for (const tile of active) {
    maxZ = Math.max(maxZ, tile.z);
    for (let x = tile.x; x < tile.x + 2; x++) for (let y = tile.y; y < tile.y + 2; y++) {
      const key = `${tile.z}/${x}/${y}`;
      assert.ok(!occupied.has(key), `Overlapping tiles at ${key}`);
      occupied.set(key, tile.id);
    }
  }
  return active.filter(tile => {
    let above = false, left = false, right = false;
    for (let y = tile.y; y < tile.y + 2; y++) {
      left ||= occupied.has(`${tile.z}/${tile.x - 1}/${y}`);
      right ||= occupied.has(`${tile.z}/${tile.x + 2}/${y}`);
      for (let x = tile.x; x < tile.x + 2; x++) for (let z = tile.z + 1; z <= maxZ; z++) above ||= occupied.has(`${z}/${x}/${y}`);
    }
    return !above && (!left || !right);
  }).map(tile => tile.id);
}
const independentMatch = face => face.startsWith('flower-') ? 'flower' : face.startsWith('season-') ? 'season' : face;

test('An exposed row permits both endpoints but not its middle tile', () => {
  const state = fixture([[0, 0, 0], [2, 0, 0], [4, 0, 0]]);
  assert.deepEqual(E.freeTiles(state).map(tile => tile.id), [0, 2]);
  assert.equal(E.access(state, 1).reason, 'sides');
  assert.equal(E.access({ ...state, removed: [0] }, 1).free, true);
});
test('Any positive upper overlap blocks; edge contact alone does not', () => {
  const covered = fixture([[0, 0, 0], [1, 1, 3]]);
  assert.equal(E.access(covered, 0).reason, 'covered');
  assert.equal(E.access({ ...covered, removed: [1] }, 0).free, true);
  assert.equal(E.access(fixture([[0, 0, 0], [2, 0, 1]]), 0).free, true);
  assert.equal(E.access(fixture([[0, 0, 0], [0, 2, 1]]), 0).free, true);
});
test('Offset neighbors block sides only at the same level; vertical neighbors do not', () => {
  const state = fixture([[2, 2, 1], [0, 3, 1], [4, 1, 1], [2, 4, 1], [2, 0, 1]]);
  assert.equal(E.access(state, 0).free, false);
  assert.equal(E.access({ ...state, removed: [1] }, 0).free, true);
  assert.equal(E.access(fixture([[2, 2, 1], [0, 2, 0], [4, 2, 2]]), 0).free, true);
});
test('Removed, missing and invalid tile IDs cannot be selected', () => {
  const state = fixture([[0, 0, 0], [2, 0, 0]]);
  for (const id of [-1, 99, undefined, null]) assert.equal(E.access(state, id).free, false);
  assert.equal(E.access({ ...state, removed: [0] }, 0).free, false);
});
test('Pair removal is atomic, counts exactly two, and leaves the input unchanged', () => {
  const state = fixture([[0, 0, 0], [2, 0, 0]]);
  const before = JSON.stringify(state);
  const result = E.removePair(state, 0, 1);
  assert.equal(result.ok, true);
  assert.equal(E.remaining(result.state), 0);
  assert.equal(E.status(result.state), 'won');
  assert.deepEqual(result.state.history, [[0, 1]]);
  assert.equal(JSON.stringify(state), before);
  assert.equal(E.removePair(result.state, 0, 1).ok, false);
});
test('Self-pairs, different faces and blocked pairs are rejected without mutation', () => {
  const state = fixture([[0, 0, 0, 'sun'], [2, 0, 0, 'sun'], [4, 0, 0, 'moon']]);
  for (const pair of [[0, 0], [0, 2], [0, 1], [0, 6], ['0', 2]]) {
    const result = E.removePair(state, ...pair);
    assert.equal(result.ok, false);
    assert.equal(result.state, state);
    assert.equal(E.remaining(state), 3);
  }
});
test('Flowers match any flower and seasons any season, never each other', () => {
  const state = fixture([[0, 0, 0, 'flower-1'], [4, 0, 0, 'flower-4'], [8, 0, 0, 'season-2'], [12, 0, 0, 'season-3']]);
  assert.deepEqual(E.pairs(state), [[0, 1], [2, 3]]);
  assert.equal(E.removePair(state, 0, 2).ok, false);
});
test('No legal pair with tiles remaining is a loss; removing all tiles is a win', () => {
  const stuck = fixture([[0, 0, 0, 'sun'], [2, 0, 0, 'moon']]);
  assert.equal(E.status(stuck), 'stuck');
  assert.equal(E.hint(stuck), null);
  assert.equal(E.status({ ...stuck, removed: [0, 1] }), 'won');
});
test('Undo restores both tiles, selection eligibility, and the previous terminal state', () => {
  const state = fixture([[0, 0, 0, 'sun'], [2, 0, 0, 'sun'], [6, 0, 0, 'moon'], [10, 0, 0, 'cloud']]);
  const next = E.removePair(state, 0, 1).state;
  assert.equal(E.status(next), 'stuck');
  assert.deepEqual(E.undo(next), state);
  assert.equal(E.undo(state), state);
  const two = fixture([[0, 0, 0], [2, 0, 0]]);
  assert.equal(E.status(E.undo(E.removePair(two, 0, 1).state)), 'playing');
});

for (const layout of E.layoutIds) {
  test(`${layout}: 144 tiles have the classic 136 + 4 flowers + 4 seasons inventory`, () => {
    const state = E.createGame(layout, 0);
    const counts = new Map();
    state.tiles.forEach(tile => counts.set(tile.face, (counts.get(tile.face) || 0) + 1));
    assert.equal(state.tiles.length, 144);
    assert.equal(counts.size, 42);
    E.NORMAL_FACES.forEach(face => assert.equal(counts.get(face), 4));
    for (const suit of ['flower', 'season']) for (let i = 1; i <= 4; i++) assert.equal(counts.get(`${suit}-${i}`), 1);
    assert.equal(new Set(state.tiles.map(tile => `${tile.x},${tile.y},${tile.z}`)).size, 144);
    assert.equal(E.status(state), 'playing');
  });
  test(`${layout}: independent oracle verifies all 72 solution steps for 80 seeds`, () => {
    const seeded = E.random(`oracle:${layout}`);
    for (let n = 0; n < 80; n++) {
      const seed = n < 3 ? [0, 1, 0xFFFFFFFF][n] : Math.floor(seeded() * 0x100000000);
      let state = E.createGame(layout, seed);
      const removed = new Set();
      assert.equal(state.solution.length, 72);
      for (const pair of state.solution) {
        const free = new Set(oracleFree(state.tiles, removed));
        assert.ok(pair.every(id => free.has(id)), `Unplayable certificate: ${layout}/${seed}`);
        assert.equal(independentMatch(state.tiles[pair[0]].face), independentMatch(state.tiles[pair[1]].face));
        const next = E.removePair(state, ...pair);
        assert.equal(next.ok, true);
        state = next.state;
        pair.forEach(id => removed.add(id));
        assert.equal(E.remaining(state), 144 - removed.size);
      }
      assert.equal(removed.size, 144);
      assert.equal(E.status(state), 'won');
      assert.equal(E.remaining(E.undo(state)), 2);
      assert.equal(E.status(E.undo(state)), 'playing');
    }
  });
}
test('Seeded dealing is repeatable; restart restores the same board and empty history', () => {
  const first = E.createGame('bridge', 'paper-ink');
  assert.deepEqual(first, E.createGame('bridge', 'paper-ink'));
  assert.notDeepEqual(first.tiles, E.createGame('bridge', 'other-seed').tiles);
  const played = E.removePair(first, ...E.pairs(first)[0]).state;
  assert.deepEqual(E.restart(played), first);
  assert.throws(() => E.createGame('unknown'), RangeError);
});
test('Random player paths agree with the independent oracle and can be completely undone', () => {
  const rng = E.random(20261201);
  let losses = 0, wins = 0;
  for (let trial = 0; trial < 60; trial++) {
    const original = E.createGame(E.layoutIds[trial % 3], Math.floor(rng() * 0x100000000));
    let state = original;
    while (E.status(state) === 'playing') {
      const expected = oracleFree(state.tiles, new Set(state.removed)).sort((a, b) => a - b);
      assert.deepEqual(E.freeTiles(state).map(tile => tile.id).sort((a, b) => a - b), expected);
      const legal = E.pairs(state), pair = legal[Math.floor(rng() * legal.length)];
      assert.ok(pair.every(id => expected.includes(id)));
      state = E.removePair(state, ...pair).state;
    }
    if (E.status(state) === 'stuck') losses++; else wins++;
    assert.deepEqual(E.restore(E.snapshot(state)), state);
    while (state.history.length) state = E.undo(state);
    assert.deepEqual(state, original);
  }
  assert.ok(losses > 0, 'Random play must exercise real dead ends');
  assert.equal(losses + wins, 60);
});
test('Hints solve a fresh certified deal and never suggest a blocked or unequal pair after deviation', () => {
  let state = E.createGame('stairs', 45);
  while (E.remaining(state)) {
    const suggestion = E.hint(state);
    assert.equal(suggestion.certified, true);
    state = E.removePair(state, ...suggestion.pair).state;
  }
  assert.equal(E.hint(state), null);
  state = E.createGame('garden', 16);
  for (let n = 0; n < 30 && E.status(state) === 'playing'; n++) {
    state = E.removePair(state, ...E.pairs(state).at(-1)).state;
    const suggestion = E.hint(state);
    if (suggestion) assert.equal(E.removePair(state, ...suggestion.pair).ok, true);
  }
});
test('Snapshot replay preserves a partial deal, victory, undo and restart', () => {
  let state = E.createGame('garden', 987);
  for (const pair of state.solution) state = E.removePair(state, ...pair).state;
  const saved = JSON.parse(JSON.stringify(E.snapshot(state)));
  assert.deepEqual(E.restore(saved), state);
  assert.equal(E.status(E.restore(saved)), 'won');
  const oneBack = E.undo(E.restore(saved));
  assert.equal(E.status(oneBack), 'playing');
  assert.deepEqual(E.restore(E.snapshot(oneBack)), oneBack);
  assert.equal(E.remaining(E.restart(oneBack)), 144);
});
test('Corrupt, repeated, forged and oversized move histories are rejected', () => {
  const state = E.createGame('garden', 9), save = E.snapshot(state);
  for (const bad of [null, {}, [], { ...save, version: 2 }, { ...save, layout: 'fake' }, { ...save, seed: -1 }, { ...save, seed: 1.5 }, { ...save, moves: [[0]] }, { ...save, moves: [[0, 0]] }, { ...save, moves: [[999, 1]] }, { ...save, moves: Array(73).fill([0, 1]) }, { ...save, moves: [state.solution[0], state.solution[0]] }]) assert.equal(E.restore(bad), null);
});
test('A three-board journey advances only after wins and stops after its final board', () => {
  let session = E.createSession('journey', 3);
  assert.equal(E.advance(session), session);
  for (let round = 0; round < 3; round++) {
    assert.equal(session.round, round);
    assert.equal(session.game.layout, E.layoutIds[round]);
    for (const pair of session.game.solution) session = { ...session, game: E.removePair(session.game, ...pair).state };
    const next = E.advance(session);
    if (round < 2) assert.equal(E.remaining(next.game), 144);
    else assert.equal(next, session);
    session = next;
  }
  assert.equal(E.status(session.game), 'won');
  assert.deepEqual(E.restoreSession(E.sessionSnapshot(session)), session);
  assert.equal(E.advance(E.createSession('garden', 4)).round, 0);
});
test('Session validation rejects wrong round, layout, seed, counters and mode', () => {
  const session = E.createSession('journey', 123);
  const save = E.sessionSnapshot(session);
  assert.deepEqual(E.restoreSession(save), session);
  for (const bad of [null, {}, { ...save, round: -1 }, { ...save, round: 3 }, { ...save, round: 1 }, { ...save, mode: 'fake' }, { ...save, mode: 'stairs' }, { ...save, seeds: [1] }, { ...save, seconds: NaN }, { ...save, seconds: -1 }, { ...save, hints: -1 }, { ...save, hints: 0.2 }, { ...save, game: null }]) assert.equal(E.restoreSession(bad), null);
});
test('Unavailable storage and damaged JSON never stop new gameplay; valid saves continue', () => {
  const unavailable = { getItem() { throw new Error('Denied'); }, setItem() { throw new Error('Quota'); } };
  assert.equal(E.readSave(unavailable, 'save').reason, 'unavailable');
  const session = E.createSession('bridge', 1);
  assert.equal(E.writeSave(unavailable, 'save', session), false);
  assert.equal(E.status(session.game), 'playing');
  assert.equal(E.readSave({ getItem: () => '{broken' }, 'save').reason, 'invalid');
  assert.equal(E.readSave({ getItem: () => 'x'.repeat(20001) }, 'save').reason, 'invalid');
  const memory = { raw: null, getItem() { return this.raw; }, setItem(key, value) { this.raw = value; } };
  assert.equal(E.readSave(memory, 'save').reason, 'empty');
  session.game = E.removePair(session.game, ...E.pairs(session.game)[0]).state;
  assert.equal(E.writeSave(memory, 'save', session), true);
  assert.deepEqual(E.readSave(memory, 'save').session, session);
});

test('All shapes are distinct, every layer even and every tile supported', () => {
  const distinct = new Set();
  for (const layout of E.layoutIds) {
    const positions = E.positions(layout);
    const layers = new Map();
    for (const {x,y,z} of positions) {
      layers.set(z,(layers.get(z)||0)+1);
      if (z) assert.ok(positions.some(other => other.z === z-1 && Math.abs(other.x-x)<2 && Math.abs(other.y-y)<2));
    }
    assert.ok([...layers.values()].every(n=>n%2===0));
    distinct.add(positions.map(t=>[t.x,t.y,t.z].join('/')).sort().join(','));
  }
  assert.equal(distinct.size,24);
});

test('Extra levels use the whole deck and pass the cell oracle on every step', () => {
  for (const level of ['easy','expert']) for (const layout of E.layoutIds) for (let i=0;i<12;i++) {
    let state = E.createGame(layout, i, level);
    assert.equal(E.verify(state),true);
    assert.equal(E.verify(state,state.solution.slice(1)),false);
    assert.equal(E.verify(state,[state.solution[0],...state.solution.slice(0,71)]),false);
    assert.deepEqual(state.tiles.map(t=>t.face).sort(),E.createGame('garden',0).tiles.map(t=>t.face).sort());
    const gone = new Set();
    for (const pair of state.solution) {
      const free = oracleFree(state.tiles,gone);
      assert.deepEqual(E.freeTiles(state).map(t=>t.id),free);
      assert.ok(pair.every(id=>free.includes(id)));
      assert.equal(independentMatch(state.tiles[pair[0]].face),independentMatch(state.tiles[pair[1]].face));
      pair.forEach(id=>gone.add(id));
      state = E.removePair(state,...pair).state;
    }
    assert.equal(gone.size,144);
    assert.equal(E.status(state),'won');
    assert.deepEqual(E.restore(E.snapshot(state)),state);
  }
});

test('Daily deals rotate across all shapes, keep dates on restore and reject forged saves', () => {
  const seen = new Set();
  for (let i=0;i<366;i++) {
    const day = new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
    const session = E.daily(day);
    seen.add(session.mode);
    assert.ok(E.verify(session.game));
    assert.deepEqual(E.restoreSession(JSON.parse(JSON.stringify(E.sessionSnapshot(session)))),session);
    if (i===23) assert.equal(seen.size,24);
  }
  const daily = E.sessionSnapshot(E.daily('2026-12-16'));
  for(const day of ['2026-12-17','2026-02-29',null,'bad']) assert.equal(E.restoreSession({...daily,day}),null);
  assert.equal(E.restoreSession({...daily,undos:-1}),null);
  assert.equal(E.restoreSession({...daily,game:{...daily.game,level:'bogus'}}),null);
});

test('The folded corner marks a genuine vertical lock. Recovery finds a playable branch', () => {
  let s = E.createGame('garden',0,'expert');
  assert.ok(E.coversTwin(s, 59) || s.tiles.some(t=>E.coversTwin(s,t.id)));
  const rng = E.random(0);
  while(E.status(s)==='playing') {
    const pairs=E.pairs(s);
    s=E.removePair(s,...pairs[Math.floor(rng()*pairs.length)]).state;
  }
  assert.equal(E.status(s),'stuck');
  const r=E.recover(s);
  assert.ok(E.verify(r.game,r.path));
  assert.deepEqual(r.game.history,s.history.slice(0,-r.count));
  let branch=r.game;
  while(E.remaining(branch)) {
    const suggestion=E.hint(branch);
    assert.equal(suggestion.certified,true);
    branch=E.removePair(branch,...suggestion.pair).state;
  }
  const stack=fixture([[0,0,0],[0,0,1],[2,0,1],[4,0,1]]);
  assert.deepEqual(E.blockers(stack,0),[1]);
  assert.deepEqual(E.blockers(stack,2),[1,3]);
  assert.ok(E.coversTwin(stack,1));
  assert.deepEqual(E.released(stack,[1,3]),[0,2]);
});
