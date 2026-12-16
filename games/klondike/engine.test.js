'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const id = (suit, rank) => suit * 13 + rank - 1;
const T = (index, at) => ({ zone: 'tableau', index, at });
const F = index => ({ zone: 'foundation', index });
const W = { zone: 'waste' };
const move = (from, to) => ({ type: 'move', from, to });
function fixture({ tableau = [], foundations = [[], [], [], []], waste = [], draw = 1 } = {}) {
  const state = E.create(123, draw);
  state.tableau = Array.from({ length: 7 }, (_, i) => Array.isArray(tableau[i]) ? { cards: tableau[i], faceUp: 0 } : tableau[i] || { cards: [], faceUp: 0 });
  state.foundations = foundations;
  state.waste = waste;
  const used = [...waste, ...foundations.flat(), ...state.tableau.flatMap(p => p.cards)];
  assert.equal(new Set(used).size, used.length, 'fixture has no duplicates');
  state.stock = Array.from({ length: 52 }, (_, c) => c).filter(c => !used.includes(c));
  assert.ok(E.validate(state), 'fixture is a complete legal position');
  return state;
}
function immutable(value) { Object.freeze(value); for (const v of Object.values(value)) if (v && typeof v === 'object') immutable(v); return value; }
function cards(state) { return [...state.stock, ...state.waste, ...state.foundations.flat(), ...state.tableau.flatMap(p => p.cards)].sort((a, b) => a - b); }

test('1,000 seeded shuffles preserve all 52 unique cards and reproduce a deal', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const state = E.create(seed, seed % 2 ? 3 : 1);
    assert.deepEqual(cards(state), Array.from({ length: 52 }, (_, i) => i));
    assert.equal(state.stock.length, 24);
    assert.deepEqual(state.tableau.map(p => p.cards.length), [1, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(state.tableau.map(p => p.faceUp), [0, 1, 2, 3, 4, 5, 6]);
    assert.ok(E.validate(state));
    assert.deepEqual(state, E.create(seed, state.draw));
  }
  assert.notDeepEqual(E.shuffle(0), E.shuffle(1));
  assert.throws(() => E.create(-1));
  assert.throws(() => E.create(1, 2));
});

test('tableau accepts only opposite colors exactly one rank below; only a king fills a gap', () => {
  const s = fixture({ tableau: [[id(0, 7)], [id(1, 6)], [id(2, 6)], [id(3, 5)], [id(0, 13)]] });
  assert.ok(E.canMove(s, T(1, 0), T(0)));
  assert.equal(E.canMove(s, T(2, 0), T(0)), false);
  assert.equal(E.canMove(s, T(3, 0), T(0)), false);
  assert.ok(E.canMove(s, T(4, 0), T(6)));
  assert.equal(E.canMove(s, T(1, 0), T(6)), false);
  assert.equal(E.canMove(s, T(0, 0), T(0)), false);
  assert.equal(E.canMove(s, T(0, 0), T(7)), false);
});

test('moves preserve a complete descending run and reveal exactly the next hidden card', () => {
  const s = fixture({ tableau: [{ cards: [id(0, 2), id(1, 6), id(2, 5)], faceUp: 1 }, [id(0, 7)]] });
  assert.equal(E.canMove(s, T(0, 0), T(1)), false);
  const snapshot = structuredClone(s);
  const n = E.apply(immutable(s), move(T(0, 1), T(1)));
  assert.deepEqual(n.tableau[1].cards, [id(0, 7), id(1, 6), id(2, 5)]);
  assert.deepEqual(n.tableau[0], { cards: [id(0, 2)], faceUp: 0 });
  assert.deepEqual(s, snapshot);
  assert.deepEqual(cards(n), cards(s));
  assert.equal(n.moves, 1);
});

test('foundations require same-suit A through K, single top cards, and allow taking a card back', () => {
  const s = fixture({ tableau: [[id(0, 1)], [id(1, 1)], [id(0, 2)], [id(1, 2), id(2, 1)]] });
  assert.ok(E.canMove(s, T(0, 0), F(0)));
  assert.equal(E.canMove(s, T(1, 0), F(0)), false);
  assert.equal(E.canMove(s, T(2, 0), F(0)), false);
  assert.equal(E.canMove(s, T(3, 0), F(1)), false);
  let n = E.apply(s, move(T(0, 0), F(0)));
  assert.deepEqual(n.tableau[0], { cards: [], faceUp: 0 });
  n = E.apply(n, move(T(2, 0), F(0)));
  assert.deepEqual(n.foundations[0], [id(0, 1), id(0, 2)]);
  const back = fixture({ foundations: [[id(0, 1)], [], [], []], tableau: [[id(1, 2)]] });
  assert.ok(E.canMove(back, F(0), T(0)));
  const b = E.apply(back, move(F(0), T(0)));
  assert.deepEqual(b.tableau[0].cards, [id(1, 2), id(0, 1)]);
  assert.equal(b.foundations[0].length, 0);
});

test('only the top waste card is playable and empty/hidden/malformed sources cannot move', () => {
  const s = fixture({ waste: [id(0, 1), id(1, 4)], tableau: [[id(2, 5)]] });
  assert.equal(E.canMove(s, W, F(0)), false);
  assert.ok(E.canMove(s, W, T(0)));
  const n = E.apply(s, move(W, T(0)));
  assert.deepEqual(n.waste, [id(0, 1)]);
  assert.ok(E.canMove(n, W, F(0)));
  for (const source of [null, {}, T(-1, 0), T(99, 0), T(0, 99), F(9)]) assert.equal(E.canMove(s, source, T(1)), false);
  assert.equal(E.apply(s, { type: 'nonsense' }), null);
});

for (const draw of [1, 3]) {
  test(`draw-${draw} preserves ordering across repeated stock cycles, with no hidden shuffle`, () => {
    let s = E.create(49, draw);
    const originalStock = [...s.stock];
    for (let cycle = 0; cycle < 4; cycle++) {
      while (s.stock.length) {
        const top = s.stock.slice(-draw).reverse();
        const n = E.apply(s, { type: 'draw' });
        assert.deepEqual(n.waste.slice(-top.length), top);
        s = n;
      }
      assert.deepEqual(s.waste, [...originalStock].reverse());
      s = E.apply(s, { type: 'draw' });
      assert.deepEqual(s.stock, originalStock);
      assert.equal(s.waste.length, 0);
      assert.equal(s.passes, cycle + 1);
    }
  });
}

test('draw-three uses the remaining one or two cards; recycling excludes cards already played', () => {
  for (const remaining of [1, 2]) {
    let s = E.create(10, 1);
    while (s.stock.length > remaining) s = E.apply(s, { type: 'draw' });
    s.draw = 3;
    const before = s.waste.length;
    s = E.apply(s, { type: 'draw' });
    assert.equal(s.stock.length, 0);
    assert.equal(s.waste.length, before + remaining);
  }
  let s = fixture({ waste: [id(0, 1)] });
  s = E.apply(s, move(W, F(0)));
  while (s.stock.length) s = E.apply(s, { type: 'draw' });
  s = E.apply(s, { type: 'draw' });
  assert.equal(s.stock.length, 51);
  assert.equal(s.stock.includes(id(0, 1)), false);
});

test('winning requires all four complete foundations; the final king ends play', () => {
  let s = fixture({ foundations: Array.from({ length: 4 }, (_, suit) => Array.from({ length: 12 }, (_, r) => id(suit, r + 1))),
    tableau: [0, 1, 2, 3].map(suit => [id(suit, 13)]) });
  for (let i = 0; i < 4; i++) {
    assert.equal(s.status, 'playing');
    s = E.apply(s, move(T(i, 0), F(i)));
  }
  assert.ok(E.isWon(s));
  assert.ok(E.validate(s));
  assert.equal(s.status, 'won');
  assert.equal(E.apply(s, { type: 'draw' }), null);
  assert.equal(E.apply(s, { type: 'giveup' }), null);
  assert.deepEqual(E.legalMoves(s), []);
});

test('automatic collection solves all exposed valid runs atomically and can be undone', () => {
  const tableau = Array.from({ length: 4 }, (_, c) => Array.from({ length: 13 }, (_, i) => id((c + i) % 4, 13 - i)));
  const s = fixture({ tableau });
  assert.ok(E.canCollect(s));
  const session = { version: 1, present: s, history: [] };
  const won = E.act(session, { type: 'collect' });
  assert.equal(won.present.status, 'won');
  assert.ok(E.validate(won.present));
  assert.deepEqual(E.undo(won), session);
  assert.equal(E.canCollect(E.create()), false);
  assert.equal(E.apply(E.create(), { type: 'collect' }), null);
});

test('undo restores stock, recycle order, exposure, counters, and win/loss status', () => {
  let session = E.createSession(99, 3);
  const original = structuredClone(session);
  for (let i = 0; i < 9; i++) session = E.act(session, { type: 'draw' });
  assert.equal(session.present.passes, 1);
  for (let i = 0; i < 9; i++) session = E.undo(session);
  assert.deepEqual(session, original);
  assert.equal(E.undo(session), null);
  session = E.act(session, { type: 'giveup' });
  assert.equal(session.present.status, 'lost');
  assert.equal(E.act(session, { type: 'draw' }), null);
  assert.deepEqual(E.undo(session), original);
  const s = fixture({ tableau: [{ cards: [id(1, 9), id(0, 1)], faceUp: 1 }] });
  const before = { version: 1, present: s, history: [] };
  assert.deepEqual(E.undo(E.act(before, move(T(0, 1), F(0)))), before);
});

test('restart replays the same seed and mode with empty history; a new seed changes the deal', () => {
  let session = E.createSession(90210, 3);
  session = E.act(session, { type: 'draw' });
  session = E.act(session, { type: 'giveup' });
  assert.deepEqual(E.restart(session), E.createSession(90210, 3));
  assert.notDeepEqual(E.restart(session).present.tableau, E.createSession(90211, 3).present.tableau);
});

test('serialization resumes the exact game and undo history without sharing mutable data', () => {
  let session = E.createSession(17, 3);
  for (let i = 0; i < 12; i++) session = E.act(session, E.hint(session.present) || { type: 'draw' });
  const restored = E.restore(E.serialize(session));
  assert.deepEqual(restored, session);
  assert.deepEqual(E.undo(restored), E.undo(session));
  assert.notEqual(restored.present.stock, session.present.stock);
  const action = E.hint(restored.present);
  assert.deepEqual(E.act(restored, action), E.act(session, action));
  const lost = E.act(session, { type: 'giveup' });
  assert.deepEqual(E.restore(E.serialize(lost)), lost);
});

test('corrupt, partial, duplicate, impossible and oversized saves are safely rejected', () => {
  for (const value of [null, '', '{', 'null', '{}', '[]', 'x'.repeat(2000001)]) assert.equal(E.restore(value), null);
  const base = E.createSession(4);
  const bad = change => { const s = structuredClone(base); change(s); assert.equal(E.restore(s), null); };
  bad(s => { s.present.stock[0] = s.present.stock[1]; });
  bad(s => { s.present.tableau[0].faceUp = 2; });
  bad(s => { s.present.status = 'won'; });
  bad(s => { s.present.draw = 7; });
  bad(s => { s.present.passes = -1; });
  bad(s => { s.present.stock.push(100); });
  bad(s => { s.history = [s.present]; });
  bad(s => { s.present.foundations[0] = [id(1, 1)]; });
  const malformed = fixture({ tableau: [[id(0, 7), id(1, 6)]] });
  malformed.tableau[0].cards.reverse();
  assert.equal(E.validate(malformed), false);
});

test('history remains bounded after long games while every retained undo remains valid', () => {
  let s = E.createSession(51, 1);
  for (let i = 0; i < 550; i++) s = E.act(s, { type: 'draw' });
  assert.equal(s.history.length, E.HISTORY_LIMIT);
  assert.ok(E.restore(E.serialize(s)));
  for (let i = 0; i < E.HISTORY_LIMIT; i++) s = E.undo(s);
  assert.equal(s.present.moves, 50);
  assert.equal(E.undo(s), null);
});

// Independent oracle: explicit ranks/colors and array operations, no engine move helpers.
function referenceLegal(state, from, to) {
  if (state.status !== 'playing' || from.zone === to.zone && from.index === to.index) return false;
  let pile;
  if (from.zone === 'waste') pile = state.waste.slice(-1);
  else if (from.zone === 'foundation') pile = state.foundations[from.index].slice(-1);
  else {
    const column = state.tableau[from.index];
    if (from.at < column.faceUp || from.at >= column.cards.length) return false;
    pile = column.cards.slice(from.at);
  }
  if (!pile.length) return false;
  const first = pile[0], value = first % 13 + 1, family = Math.floor(first / 13);
  if (to.zone === 'foundation') return pile.length === 1 && family === to.index && value === state.foundations[to.index].length + 1;
  const target = state.tableau[to.index].cards;
  if (!target.length) return value === 13;
  const top = target.at(-1);
  return top % 13 + 1 === value + 1 && Math.floor(top / 13) % 2 !== family % 2;
}
function referenceApply(s, action) {
  const n = structuredClone(s);
  if (action.type === 'draw') {
    if (n.stock.length) {
      const count = Math.min(n.draw, n.stock.length);
      n.waste.push(...n.stock.splice(n.stock.length - count).reverse());
    } else { n.stock = [...n.waste].reverse(); n.waste = []; n.passes++; }
  } else {
    const { from, to } = action;
    let moved;
    if (from.zone === 'tableau') {
      const p = n.tableau[from.index];
      moved = p.cards.slice(from.at);
      p.cards = p.cards.slice(0, from.at);
      if (!p.cards.length) p.faceUp = 0;
      else if (p.faceUp === p.cards.length) p.faceUp--;
    } else {
      const p = from.zone === 'waste' ? n.waste : n.foundations[from.index];
      moved = p.splice(p.length - 1, 1);
    }
    const target = to.zone === 'tableau' ? n.tableau[to.index].cards : n.foundations[to.index];
    target.push(...moved);
  }
  n.moves++;
  if (n.foundations.flat().length === 52) n.status = 'won';
  return n;
}

test('80 deterministic random walks × 140 turns agree with an independent rule oracle', () => {
  for (let seed = 1; seed <= 80; seed++) {
    let session = E.createSession(seed * 7919, seed % 2 ? 1 : 3);
    let rand = seed;
    const pick = count => { rand = (Math.imul(rand, 1664525) + 1013904223) >>> 0; return rand % count; };
    for (let step = 0; step < 140; step++) {
      const state = session.present;
      if (state.status === 'won') break;
      const sources = [W, ...[0, 1, 2, 3].map(F)];
      state.tableau.forEach((p, i) => p.cards.forEach((_, at) => sources.push(T(i, at))));
      const targets = [...[0, 1, 2, 3].map(F), ...[0, 1, 2, 3, 4, 5, 6].map(i => T(i))];
      const allowed = [];
      for (const from of sources) for (const to of targets) {
        const legal = referenceLegal(state, from, to);
        assert.equal(E.canMove(state, from, to), legal, `seed ${seed}, turn ${step}`);
        if (legal) allowed.push(move(from, to));
      }
      assert.equal(E.legalMoves(state).length, allowed.length);
      if (state.stock.length || state.waste.length) allowed.push({ type: 'draw' });
      if (!allowed.length) break;
      const action = allowed[pick(allowed.length)];
      const snapshot = structuredClone(state);
      const next = E.act(session, action);
      assert.deepEqual(next.present, referenceApply(state, action));
      assert.deepEqual(state, snapshot, 'transition must not mutate input');
      assert.ok(E.validate(next.present));
      assert.deepEqual(cards(next.present), Array.from({ length: 52 }, (_, i) => i));
      assert.deepEqual(E.undo(next), session);
      if (step % 23 === 0) assert.deepEqual(E.restore(E.serialize(next)), next);
      const hint = E.hint(next.present);
      if (hint) assert.ok(E.apply(next.present, hint), 'hint is executable');
      session = next;
    }
  }
});

const G = require('./strategy');
const library = require('./deals');
test('802 distinct seed certificates win via individual legal moves, including each daily slot', () => {
  const seeds = new Set();
  let plies = 0;
  for (const draw of [1,3]) {
    assert.equal(library[draw].length,401);
    const dates = new Set();
    for(let i=0;i<365;i++) {
      const day = new Date(Date.UTC(2026,11,16+i)).toISOString().slice(0,10);
      dates.add(G.dailyIndex(day,365));
    }
    assert.equal(dates.size,365);
    for (const [seed, proof] of library[draw]) {
      assert.ok(!seeds.has(seed));
      seeds.add(seed);
      const route=G.verify(seed,draw,proof);
      let s=E.create(seed,draw);
      for(const token of proof.match(/\.|[a-zA-Z][0-7]/g)) {
        const a=route.get(G.key(s));
        assert.ok(a);
        assert.equal(G.encode(s,a),token);
        if (a.type==='move') assert.ok(referenceLegal(s,a.from,a.to));
        else assert.ok(a.type==='draw' && s.stock.length+s.waste.length>0);
        const n=referenceApply(s,a);
        assert.deepEqual(E.apply(s,a),n);
        assert.deepEqual(cards(n),Array.from({length:52},(_,i)=>i));
        s=n;
        plies++;
      }
      assert.equal(s.status,'won');
      assert.deepEqual(s.foundations.map(p=>p.length),[13,13,13,13]);
    }
  }
  console.log('Proof plies checked:',plies);
  assert.throws(()=>G.verify(1217,1,library[1][0][1].slice(2)));
  assert.throws(()=>G.verify(1217,1,library[1][0][1]+'!'));
});
test('stock scans, off-path solutions, and safe sweeps respect draw-three and conserve all cards',()=>{
  const dead=E.create(286,3);
  assert.ok(G.inspect(dead).stuck);
  assert.ok(E.apply(dead,{type:'draw'}));
  const off=E.apply(E.create(1217),{type:'draw'});
  const route=G.solve(off,450,null,165,true);
  assert.ok(route);
  let n=off;
  for (const a of route.values()) n=E.apply(n,a);
  assert.ok(E.isWon(n));
  let finishes=0, partial=0;
  for(const draw of [1,3]) {
    for(const [seed,proof] of library[draw].slice(0,36)) {
      let s=E.create(seed,draw);
      for(const a of G.verify(seed,draw,proof).values()) {
        const plan=G.sweep(s);
        let next=s;
        for(const step of plan) {
          next=E.apply(next,step);
          assert.ok(next&&E.validate(next));
        }
        if(plan.length) {
          if(E.isWon(next)) finishes++;
          else {
            assert.deepEqual(next.stock,s.stock);
            assert.deepEqual(next.waste,s.waste);
            partial++;
          }
        }
        if(E.canCollect(s)) assert.ok(E.isWon(next));
        s=E.apply(s,a);
      }
    }
  }
  assert.ok(finishes>0&&partial>0);
  console.log({finishes,partial});
});
