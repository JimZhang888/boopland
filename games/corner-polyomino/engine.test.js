'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine');
const S = require('./session');

// This oracle scans every square on the board. It does not use engine anchors,
// move validation, transforms, or move generation.
function independentlyLegal(state, move, player) {
  const shape = E.BY_ID[move.piece]?.variants[move.orientation];
  if (state.status === 'over' || !shape || state.used[player].includes(move.piece)) return false;
  const occupied = new Set();
  for (const [a, b] of shape) {
    const x = a + move.x, y = b + move.y;
    if (x < 0 || y < 0 || x > 13 || y > 13 || state.board[y * 14 + x] !== -1) return false;
    occupied.add(y * 14 + x);
  }
  const existing = [];
  for (let i = 0; i < 196; i++) if (state.board[i] === player) existing.push([i % 14, Math.floor(i / 14)]);
  if (!existing.length) return occupied.has(player === 0 ? 60 : 135);
  let corner = false;
  for (const [a, b] of shape) for (const [x, y] of existing) {
    const dx = Math.abs(a + move.x - x), dy = Math.abs(b + move.y - y);
    if (dx + dy === 1) return false;
    if (dx === 1 && dy === 1) corner = true;
  }
  return corner;
}
const moveKey = m => `${m.piece}/${m.orientation}/${m.x}/${m.y}`;
function bruteMoves(state, player) {
  const result = [];
  for (const p of E.PIECES) if (!state.used[player].includes(p.id)) {
    for (let o = 0; o < p.variants.length; o++) for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
      const move = { piece: p.id, orientation: o, x, y };
      if (independentlyLegal(state, move, player)) result.push(moveKey(move));
    }
  }
  return result.sort();
}
function oracleCanonical(cells) {
  const signatures = [];
  for (const swap of [false, true]) for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const coords = cells.map(([x, y]) => swap ? [y * sx, x * sy] : [x * sx, y * sy]);
    const minX = Math.min(...coords.map(c => c[0])), minY = Math.min(...coords.map(c => c[1]));
    signatures.push(coords.map(([x, y]) => `${x - minX}:${y - minY}`).sort().join('|'));
  }
  return signatures.sort()[0];
}
function growFreePolyominoes() {
  let generation = [[[0, 0]]]; const all = [];
  for (let n = 1; n <= 5; n++) {
    all.push(...generation);
    const next = new Map();
    for (const cells of generation) for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const added = [x + dx, y + dy];
      if (cells.some(c => c[0] === added[0] && c[1] === added[1])) continue;
      const shape = [...cells, added]; next.set(oracleCanonical(shape), shape);
    }
    generation = [...next.values()];
  }
  return all;
}
function randomGame(seed, first = 0) {
  let game = E.newGame({ first }); const random = E.rng(seed);
  while (game.status === 'playing') {
    const choices = E.legalMoves(game), move = choices[Math.floor(random() * choices.length)];
    assert.ok(move, 'a settled playing position has a move');
    assert.ok(independentlyLegal(game, move, game.turn));
    game = E.applyMove(game, move);
    assert.ok(game.history.length <= 42);
  }
  return game;
}
const initialMoves = [
  { player: 0, piece: 'I1', orientation: 0, x: 4, y: 4 },
  { player: 1, piece: 'I1', orientation: 0, x: 9, y: 9 }
];
const opening = () => E.replay(initialMoves);
const monomino = (x, y) => ({ piece: 'I1', orientation: 0, x, y });

test('all free polyominoes of orders 1–5 appear exactly once (independent growth enumeration)', () => {
  const expected = growFreePolyominoes().map(oracleCanonical).sort();
  const actual = E.PIECES.map(p => oracleCanonical(p.variants[0])).sort();
  assert.equal(expected.length, 21); assert.deepEqual(actual, expected);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => E.PIECES.filter(p => p.size === n).length), [1, 1, 2, 5, 12]);
  assert.equal(E.TOTAL, 89);
});
test('rotations and reflections are distinct, connected, normalized and complete', () => {
  const counts = [1, 2, 2, 4, 2, 1, 4, 8, 4, 8, 2, 8, 8, 8, 4, 4, 4, 4, 1, 8, 4];
  E.PIECES.forEach((p, i) => {
    assert.equal(p.variants.length, counts[i]);
    assert.equal(new Set(p.variants.map(E.shapeKey)).size, counts[i]);
    for (const shape of p.variants) {
      assert.equal(shape.length, p.size); assert.equal(new Set(shape.map(String)).size, p.size);
      assert.equal(Math.min(...shape.map(c => c[0])), 0); assert.equal(Math.min(...shape.map(c => c[1])), 0);
      assert.equal(oracleCanonical(shape), oracleCanonical(p.variants[0]));
      const reached = new Set([String(shape[0])]);
      for (let n = 0; n < 5; n++) for (const c of shape) if (shape.some(d => reached.has(String(d)) && Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) === 1)) reached.add(String(c));
      assert.equal(reached.size, p.size);
      for (const changed of [E.transform(shape, 1), E.transform(shape, 0, true)]) assert.ok(p.variants.some(v => E.shapeKey(v) === E.shapeKey(changed)));
      assert.equal(E.shapeKey(E.transform(shape, 4)), E.shapeKey(shape));
      assert.equal(E.shapeKey(E.transform(E.transform(shape, 0, true), 0, true)), E.shapeKey(shape));
    }
  });
});
test('first piece must cover its own start for either first player', () => {
  assert.equal(E.validateMove(E.newGame(), monomino(0, 0)).reason, 'start');
  assert.equal(E.validateMove(E.newGame(), monomino(9, 9)).reason, 'start');
  assert.equal(E.validateMove(E.newGame(), monomino(4, 4)).ok, true);
  assert.equal(E.validateMove(E.newGame({ first: 1 }), monomino(9, 9)).ok, true);
  assert.equal(E.validateMove(E.newGame({ first: 1 }), monomino(4, 4)).ok, false);
});
test('diagonal own contact is legal; edge contact and isolated pieces are illegal', () => {
  const state = opening();
  assert.equal(E.validateMove(state, { piece: 'I2', orientation: 0, x: 5, y: 5 }).ok, true);
  assert.equal(E.validateMove(state, { piece: 'I2', orientation: 0, x: 5, y: 4 }).reason, 'edge');
  assert.equal(E.validateMove(state, { piece: 'I2', orientation: 0, x: 0, y: 0 }).reason, 'corner');
  // This L has both a diagonal and an edge; a corner must never override the edge prohibition.
  assert.equal(E.validateMove(state, { piece: 'V3', orientation: 0, x: 5, y: 4 }).reason, 'edge');
});
test('opponent edges and corners are allowed but cannot substitute for an own corner', () => {
  const state = opening();
  state.board[5 * 14 + 7] = 1;
  assert.equal(E.validateMove(state, { piece: 'I2', orientation: 0, x: 5, y: 5 }).ok, true);
  assert.equal(E.validateMove(state, { piece: 'I2', orientation: 0, x: 10, y: 10 }).reason, 'corner');
});
test('overlap, all four boundaries, reused pieces and invalid transforms are rejected', () => {
  const state = opening();
  assert.equal(E.validateMove(state, { piece: 'I2', orientation: 0, x: 4, y: 4 }).reason, 'overlap');
  for (const [x, y, o] of [[-1, 4, 0], [13, 5, 0], [4, -1, 1], [4, 13, 1]]) assert.equal(E.validateMove(state, { piece: 'I2', orientation: o, x, y }).reason, 'bounds');
  assert.equal(E.validateMove(state, monomino(5, 5)).reason, 'used');
  for (const move of [{ piece: '__proto__', orientation: 0, x: 4, y: 4 }, { piece: 'I2', orientation: 99, x: 5, y: 5 }, { piece: 'I2', orientation: 0, x: 5.5, y: 5 }, null]) {
    assert.equal(E.validateMove(state, move).ok, false);
  }
});
test('applying a move is immutable, tracks its player, and refuses illegal turns', () => {
  const game = E.newGame(), before = JSON.stringify(game);
  const next = E.applyMove(game, monomino(4, 4));
  assert.equal(JSON.stringify(game), before); assert.equal(next.turn, 1);
  assert.deepEqual(next.history[0], initialMoves[0]);
  assert.throws(() => E.applyMove(game, initialMoves[1]), /turn/);
  assert.throws(() => E.applyMove(game, monomino(0, 0)), /start/);
});
test('move generator matches an exhaustive independent scan for both opening players', () => {
  for (const game of [E.newGame(), opening()]) for (const player of [0, 1]) {
    const actual = E.legalMoves(game, player).map(moveKey);
    assert.equal(new Set(actual).size, actual.length);
    assert.deepEqual(actual.sort(), bruteMoves(game, player));
  }
});
test('move generator matches exhaustive scans of seeded midgame and crowded positions', () => {
  for (const seed of [11, 2026, 731]) {
    const full = randomGame(seed);
    for (const length of [8, Math.max(10, full.history.length - 3)]) {
      const game = E.replay(full.history.slice(0, length));
      for (const p of [0, 1]) assert.deepEqual(E.legalMoves(game, p).map(moveKey).sort(), bruteMoves(game, p));
    }
  }
});
for (const difficulty of ['easy', 'normal', 'hard']) {
  test(`${difficulty} AI completes seeded games with only independently legal moves`, () => {
    for (const seed of [19, 2026, 65535]) {
      let game = E.newGame({ first: seed % 2 }); const random = E.rng(seed);
      while (game.status === 'playing') {
        const before = JSON.stringify(game), move = E.chooseMove(game, difficulty, random);
        assert.ok(move); assert.ok(independentlyLegal(game, move, game.turn));
        assert.equal(JSON.stringify(game), before); game = E.applyMove(game, move);
      }
      assert.equal(E.chooseMove(game, difficulty, random), null);
      assert.equal(bruteMoves({ ...game, status: 'playing' }, 0).length, 0);
      assert.equal(bruteMoves({ ...game, status: 'playing' }, 1).length, 0);
    }
  });
}
test('a blocked player is skipped and the other player can continue', () => {
  let found = false;
  for (let seed = 1; seed <= 12 && !found; seed++) {
    const complete = randomGame(seed);
    for (let n = 1; n < complete.history.length; n++) {
      const game = E.replay(complete.history.slice(0, n));
      if (game.status === 'playing' && game.skipped.length) {
        assert.equal(bruteMoves(game, game.skipped[0]).length, 0);
        assert.ok(bruteMoves(game, game.turn).length); assert.equal(game.passes, 1);
        assert.notEqual(game.turn, game.skipped[0]); found = true; break;
      }
    }
  }
  assert.ok(found, 'seed corpus must exercise a nonterminal automatic pass');
});
test('two consecutive blocked turns finish the game and terminal moves are rejected', () => {
  const game = randomGame(2026);
  assert.equal(game.status, 'over'); assert.equal(game.passes, 2);
  assert.equal(new Set(game.skipped).size, 2);
  assert.throws(() => E.applyMove(game, monomino(0, 0)), /over/);
});
test('remaining-square scoring counts area, not piece count, including zero and ties', () => {
  const game = E.newGame();
  game.used = [['I5'], ['I1', 'I2']];
  assert.deepEqual(E.score(game), { remaining: [84, 86], placed: [5, 3], winner: 0 });
  game.used = [['I1'], ['I5']]; assert.equal(E.score(game).winner, 1);
  game.used = [['I5'], ['L5']]; assert.equal(E.score(game).winner, null);
  game.used = [E.PIECES.map(p => p.id), []]; assert.deepEqual(E.score(game).remaining, [0, 89]);
});
test('24 reproducible random games conserve squares and produce wins and losses', () => {
  const outcomes = new Set();
  for (let seed = 1; seed <= 24; seed++) {
    const game = randomGame(seed), score = E.score(game);
    outcomes.add(score.winner);
    for (const p of [0, 1]) {
      assert.equal(game.board.filter(n => n === p).length + score.remaining[p], 89);
      assert.equal(new Set(game.used[p]).size, game.used[p].length);
    }
    assert.deepEqual(E.replay(game.history), game);
  }
  assert.ok(outcomes.has(0)); assert.ok(outcomes.has(1));
  assert.deepEqual(randomGame(22), randomGame(22));
});
test('undo removes the human turn and AI reply and restores the identical position', () => {
  let session = S.create({ seed: 99 }); const initial = S.serialize(session);
  session = S.play(session, initialMoves[0]); session = S.play(session, S.chooseAI(session));
  assert.equal(session.game.history.length, 2);
  assert.equal(S.serialize(S.undo(session)), initial);
  assert.equal(S.undo(S.create()).game.history.length, 0);
});
test('undo during the AI turn cancels the pending human move without inventing a reply', () => {
  let session = S.play(S.create(), initialMoves[0]);
  assert.equal(session.game.turn, 1); session = S.undo(session);
  assert.equal(session.game.turn, 0); assert.equal(session.game.history.length, 0);
});
test('finished rounds can be undone and restarted sessions are clean', () => {
  let session = S.create({ seed: 15 }); const random = E.rng(15);
  while (session.game.status !== 'over') {
    const list = E.legalMoves(session.game); session = S.play(session, list[Math.floor(random() * list.length)]);
  }
  const undone = S.undo(session);
  assert.equal(undone.game.status, 'playing'); assert.equal(undone.game.turn, 0);
  assert.ok(undone.game.history.length < session.game.history.length);
  const fresh = S.create({ difficulty: 'hard', rounds: 1, seed: 1 });
  assert.equal(fresh.game.history.length, 0); assert.equal(fresh.finished.length, 0); assert.equal(fresh.undo.length, 0);
  assert.equal(fresh.game.board.filter(n => n !== -1).length, 0);
});
test('three-round progression alternates the starter and terminates at round three', () => {
  let session = S.create({ seed: 3, rounds: 3 });
  assert.throws(() => S.nextRound(session), /round/);
  for (let round = 0; round < 3; round++) {
    assert.equal(session.game.first, round % 2);
    session = { ...session, game: randomGame(100 + round, round % 2), undo: [] };
    assert.equal(S.complete(session), round === 2);
    assert.deepEqual(S.restore(S.serialize(session)), session);
    if (round < 2) { session = S.nextRound(session); assert.deepEqual(session.undo, []); }
  }
  assert.throws(() => S.nextRound(session), /round/);
  assert.equal(S.standings(session).points.reduce((a, b) => a + b), 3);
});
test('series scoring handles wins, losses, draws and the total-area tie breaker', () => {
  const result = (a, b) => ({ ...E.newGame(), status: 'over', used: [a, b] });
  const tied = result(['I1'], ['I1']), win = result(['I5'], ['I1']), loss = result(['I1'], ['I3']);
  let session = { ...S.create(), finished: [win, loss], game: tied };
  assert.deepEqual(S.standings(session).points, [1.5, 1.5]);
  assert.equal(S.standings(session).winner, 0);
  session = { ...session, finished: [loss, loss] }; assert.equal(S.standings(session).winner, 1);
  session = { ...session, finished: [tied, tied] }; assert.equal(S.standings(session).winner, null);
});
test('save round-trips before/after AI, midgame, terminal and after undo', () => {
  let session = S.create({ difficulty: 'hard', seed: 12 });
  for (let i = 0; i < 10; i++) {
    const move = session.game.turn === 1 ? S.chooseAI(session) : E.chooseMove(session.game, 'normal', E.rng(i));
    session = S.play(session, move);
    assert.deepEqual(S.restore(S.serialize(session)), session);
  }
  assert.deepEqual(S.restore(S.serialize(S.undo(session))), S.undo(session));
  const resumed = S.restore(S.serialize(session));
  assert.deepEqual(S.chooseAI(resumed), S.chooseAI(session));
});
test('corrupt, oversized, forged and future-version saves fail safely', () => {
  for (const value of [null, '', '{', 'null', '[]', 'x'.repeat(100001), '{"version":8}']) assert.equal(S.restore(value), null);
  const valid = JSON.parse(S.serialize(S.play(S.create(), initialMoves[0])));
  const cases = [
    { version: 2 }, { seed: -1 }, { rounds: 2 }, { difficulty: 'unknown' }, { undo: [0, 0] },
    { undo: [1] }, { undo: [-1] }, { moves: [{ ...initialMoves[0], x: 0 }] },
    { moves: [{ ...initialMoves[0], player: 1 }] }, { finished: [[]] },
    { moves: [initialMoves[0], initialMoves[0]] }, { moves: Array(43).fill(initialMoves[0]) }
  ];
  for (const change of cases) assert.equal(S.restore(JSON.stringify({ ...valid, ...change })), null, JSON.stringify(change));
});
test('fourteen dictionaries have every key, every placeholder and every static UI binding', () => {
  const messages = require('./translations');
  assert.deepEqual(Object.keys(messages).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const base = messages.en, names = Object.keys(base).sort(), placeholders = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [language, dict] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(dict).sort(), names, language);
    for (const key of names) { assert.equal(typeof dict[key], 'string'); assert.ok(dict[key].trim()); assert.deepEqual(placeholders(dict[key]), placeholders(base[key]), `${language}.${key}`); }
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const match of html.matchAll(/data-i18n(?:-label)?="corner\.([^"]+)"/g)) assert.ok(names.includes(match[1]), match[1]);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/g) || []).length, 1);
  assert.match(html, /src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/);
});

const L = require('./lessons');
test('classic v1 migration, malformed maps, non-string pieces and lesson data',()=>{
  const old = JSON.parse(S.serialize(S.play(S.create(),initialMoves[0])));
  delete old.map;
  assert.equal(S.restore(JSON.stringify(old)).game.map,0);
  for(const map of [null,{},-1,4,'2']) assert.equal(S.restore(JSON.stringify({...old,map})),null);
  for(const piece of [['I1'],{},null]) assert.equal(E.validateMove(E.newGame(),{...initialMoves[0],piece}).ok,false);
  const bad=L.empty();bad.best[0]=initialMoves;bad.lines[0]=[initialMoves[1]];bad.current=12;
  for(const text of ['{}','bad','a'.repeat(100000),JSON.stringify(bad)]) assert.deepEqual(L.restore(text),L.empty());
});

test('map symmetry, independent legality, space union, pass, replay and undo on 4 boards × 3 levels × 2 starters',()=>{
  const results=[];
  for(let map=0;map<4;map++) for(const level of ['easy','normal','hard']) for(let first=0;first<=1;first++){
    const random=E.rng(193+first);let game=E.newGame({map,first});
    assert.deepEqual(game.board,game.board.slice().reverse());
    assert.equal(game.board.filter(v=>v===-2).length,[0,12,20,24][map]);
    while(game.status!=='over'){
      if([0,10,18].includes(game.history.length)){
        for(const p of [0,1]){
          const oracle=bruteMoves(game,p), stats=E.space(game,p);
          assert.deepEqual(stats.list.map(moveKey).sort(),oracle);
          const cells=new Set();
          for(const key of oracle){
            const [id,o,x,y]=key.split('/');
            for(const [a,b] of E.BY_ID[id].variants[o]) cells.add((b+Number(y))*14+a+Number(x));
          }
          assert.deepEqual(stats.cells,cells);
          assert.ok(stats.corners.every(([x,y])=>cells.has(y*14+x)));
        }
      }
      const m=E.chooseMove(game,level,random);
      assert.ok(independentlyLegal(game,m,game.turn));
      if(game.used[game.turn].length) assert.ok(E.contacts(game,m,game.turn).links.length);
      game=E.applyMove(game,m);
      for(const p of game.skipped) assert.equal(bruteMoves({...game,status:'playing'},p).length,0);
    }
    assert.equal(game.passes,2);
    assert.deepEqual(E.replay(game.history,{map,first}),game);
    if(!first){
      let session=S.create({map});
      for(const m of game.history) session=S.play(session,m);
      assert.deepEqual(S.restore(S.serialize(session)),session);
      assert.equal(S.nextRound(session).game.map,map);
      assert.equal(S.undo(session).game.map,map);
    }
    results.push([map,level,first,game.history.length,...E.score(game).remaining]);
  }
  console.log(JSON.stringify({results}));
});

test('all lesson goals equal the maximum area in a separate full-board recursive search',()=>{
  const book=L.empty(), report=[];
  for(const [i,lesson] of L.lessons.entries()){
    const initial=L.start(i), {game}=initial;
    assert.equal(game.turn,0);
    assert.equal(bruteMoves(game,1).length,0);
    // Placing more green can only remove squares from blue.
    let nodes=0;
    function best(g){
      nodes++;
      let max=0;
      for(const key of bruteMoves(g,0)){
        const [id,o,x,y]=key.split('/'), board=g.board.slice();
        for(const [a,b] of E.BY_ID[id].variants[o]) board[(b+Number(y))*14+a+Number(x)]=0;
        max=Math.max(max,E.BY_ID[id].size+best({board,status:'playing',used:[[...g.used[0],id],g.used[1]]}));
      }
      return max;
    }
    assert.equal(best(game),lesson.target);
    assert.equal(E.solve(game,1),null);
    let s=initial;
    while(s.game.status!=='over'){
      const move=E.solve(s.game).line[0];
      assert.ok(independentlyLegal(s.game,move,0));
      const next=S.play(s,move);
      assert.deepEqual(S.undo(next),s);
      s=next;
    }
    assert.equal(L.gain(i,s.game),lesson.target);
    book.best[i]=book.lines[i]=L.progress(i,s.game);
    report.push({n:i+1,goal:lesson.target,nodes,solution:book.best[i].map(moveKey)});
  }
  assert.deepEqual(L.restore(JSON.stringify(book)),book);
  console.log(JSON.stringify({report}));
});
