'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const locales = require('./locales.js');
const fs = require('node:fs');
const path = require('node:path');

function position(board, turn = 0) { return { board, turn, over: false, winner: null, moves: 20 }; }
function withStores(pits0, pits1, store0 = 0, turn = 0) {
  const n = [...pits0, ...pits1].reduce((a, b) => a + b, 0);
  return position([...pits0, store0, ...pits1, 48 - n - store0], turn);
}
function terminal(human, computer, moves = 40) {
  return { board: [0, 0, 0, 0, 0, 0, human, 0, 0, 0, 0, 0, 0, computer], turn: 0, over: true,
    winner: human === computer ? 2 : human > computer ? 0 : 1, moves };
}
function finishRandom(match, seed) {
  const random = E.seededRandom(seed);
  for (let i = 0; i < 600 && !match.game.over; i++) {
    const moves = E.legalMoves(match.game);
    match = E.play(match, moves[Math.floor(random() * moves.length)]).match;
  }
  assert.ok(match.game.over, 'seeded game must finish');
  return match;
}

// Independent oracle: two six-cell rows and a 13-cell ring relative to the mover.
// Distribute full laps in bulk using division, rather than walking and skipping.
function oracle(state, pit) {
  const p = state.turn, q = 1 - p;
  const rows = [state.board.slice(0, 6), state.board.slice(7, 13)];
  const banks = [state.board[6], state.board[13]];
  const local = pit - (p === 0 ? 0 : 7), amount = rows[p][local];
  rows[p][local] = 0;
  const ring = [...rows[p], banks[p], ...rows[q]];
  for (let offset = 1; offset <= 13; offset++) {
    ring[(local + offset) % 13] += Math.floor((amount + 13 - offset) / 13);
  }
  rows[p] = ring.slice(0, 6); banks[p] = ring[6]; rows[q] = ring.slice(7);
  const last = (local + amount) % 13;
  if (last < 6 && rows[p][last] === 1 && rows[q][5 - last] !== 0) {
    banks[p] += rows[p][last] + rows[q][5 - last];
    rows[p][last] = 0; rows[q][5 - last] = 0;
  }
  const over = rows.some(row => row.every(n => n === 0));
  if (over) for (let r = 0; r < 2; r++) { banks[r] += rows[r].reduce((a, b) => a + b); rows[r].fill(0); }
  return { board: [...rows[0], banks[0], ...rows[1], banks[1]], turn: last === 6 ? p : q, over,
    winner: over ? (banks[0] === banks[1] ? 2 : banks[0] > banks[1] ? 0 : 1) : null, moves: state.moves + 1 };
}

test('48 seeds, six playable pits, either first player, independent new games', () => {
  const a = E.createGame(), b = E.createGame(1);
  assert.deepEqual(E.legalMoves(a), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(E.legalMoves(b), [7, 8, 9, 10, 11, 12]);
  assert.equal(a.board.reduce((x, y) => x + y), 48);
  a.board[0] = 0; assert.equal(b.board[0], 4);
  assert.throws(() => E.createGame(2), RangeError);
});

test('opening move has known distribution and does not mutate the input', () => {
  const a = E.createGame(); Object.freeze(a.board); Object.freeze(a);
  const out = E.sow(a, 0);
  assert.deepEqual(out.state.board, [0, 5, 5, 5, 5, 4, 0, 4, 4, 4, 4, 4, 4, 0]);
  assert.deepEqual(out.event.path, [1, 2, 3, 4]);
  assert.equal(out.state.turn, 1);
  assert.equal(a.board[0], 4);
});

test('multiple laps skip opponent store for both players', () => {
  for (const p of [0, 1]) {
    const rows = [[1, 1, 1, 1, 1, 27], [1, 1, 1, 1, 1, 1]];
    const s = p === 0 ? withStores(rows[0], rows[1], 3) : withStores(rows[1], rows[0], 3, 1);
    const out = E.sow(s, p === 0 ? 5 : 12);
    assert.equal(out.event.path.length, 27);
    assert.ok(!out.event.path.includes(p === 0 ? 13 : 6));
    assert.equal(out.event.path.filter(i => i === (p === 0 ? 6 : 13)).length, 3);
    assert.equal(out.state.board[p === 0 ? 13 : 6], s.board[p === 0 ? 13 : 6]);
    assert.deepEqual(out.state, oracle(s, p === 0 ? 5 : 12));
  }
});

test('last seed in own store keeps the turn for each player', () => {
  for (const p of [0, 1]) {
    const out = E.sow(E.createGame(p), p === 0 ? 2 : 9);
    assert.equal(out.state.turn, p); assert.equal(out.event.extra, true);
    assert.equal(out.state.board[p === 0 ? 6 : 13], 1);
  }
});

test('capture takes the last seed and the physically opposite pit for both sides', () => {
  for (const p of [0, 1]) {
    const own = [2, 1, 0, 2, 0, 0], other = [0, 1, 0, 5, 1, 0];
    const s = p === 0 ? withStores(own, other, 10) : withStores(other, own, 10, 1);
    const home = p === 0 ? 6 : 13, last = p === 0 ? 2 : 9;
    const out = E.sow(s, p === 0 ? 1 : 8);
    assert.equal(out.event.captured, 6);
    assert.equal(out.event.opposite, 12 - last);
    assert.equal(out.state.board[home], s.board[home] + 6);
    assert.equal(out.state.board[last], 0); assert.equal(out.state.board[12 - last], 0);
    assert.equal(out.state.over, false);
  }
});

test('empty opposite pit and occupied landing pit do not capture', () => {
  for (const s of [withStores([2, 1, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], 10),
    withStores([2, 1, 1, 0, 0, 0], [1, 0, 0, 4, 0, 0], 10)]) {
    const out = E.sow(s, 1);
    assert.equal(out.event.captured, 0);
    assert.equal(out.state.board[6], s.board[6]);
    assert.equal(out.state.board[2], s.board[2] + 1);
  }
});

test('a formerly emptied source can capture after a complete lap', () => {
  const s = withStores([13, 1, 0, 0, 0, 0], [1, 0, 0, 0, 0, 4], 10);
  const out = E.sow(s, 0);
  assert.equal(out.event.lastPit, 0); assert.equal(out.event.captured, 6);
  assert.equal(out.state.board[12], 0);
  assert.deepEqual(out.state, oracle(s, 0));
});

test('ending on own store sweeps remaining seeds instead of granting an extra move', () => {
  const out = E.sow(withStores([0, 0, 0, 0, 0, 1], [2, 3, 0, 0, 0, 0], 20), 5);
  assert.equal(out.state.over, true); assert.equal(out.event.extra, false);
  assert.deepEqual(out.event.sweep, [0, 5]);
  assert.equal(out.state.board[6], 21); assert.equal(out.state.board[13], 27);
  assert.equal(out.state.winner, 1); assert.deepEqual(E.legalMoves(out.state), []);
});

test('capture can empty the opponent side and sweep the mover side', () => {
  const s = withStores([0, 1, 0, 2, 0, 0], [0, 0, 0, 5, 0, 0], 15);
  const out = E.sow(s, 1);
  assert.deepEqual(out.event.sweep, [2, 0]);
  assert.equal(out.state.board[6], 23); assert.equal(out.state.board[13], 25);
  assert.equal(out.state.over, true);
});

test('victory, loss and exact draw depend on final stores', () => {
  for (const [home, result] of [[24, 0], [20, 1], [23, 2]]) {
    const out = E.sow(withStores([0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0], home), 5);
    assert.equal(out.state.winner, result);
    assert.equal(out.state.board[6] + out.state.board[13], 48);
  }
});

test('illegal moves, terminal moves and malformed game state are rejected', () => {
  const s = E.createGame();
  for (const pit of [-1, 6, 7, 13, 14, 0.5, '0', null]) assert.throws(() => E.sow(s, pit), RangeError);
  assert.throws(() => E.sow(E.sow(s, 0).state, 0), RangeError);
  assert.throws(() => E.sow(terminal(30, 18), 0), RangeError);
  assert.throws(() => E.sow({ ...s, board: Array(14).fill(4) }, 0), TypeError);
});

test('160 reproducible full games agree with independent bulk-distribution oracle', () => {
  let checked = 0;
  for (let seed = 1; seed <= 160; seed++) {
    const random = E.seededRandom(seed * 1907);
    let s = E.createGame(seed % 2);
    for (let move = 0; move < 600 && !s.over; move++) {
      const legal = E.legalMoves(s), pit = legal[Math.floor(random() * legal.length)];
      const before = s.board.slice(), result = E.sow(s, pit);
      assert.deepEqual(result.state, oracle(s, pit), `seed ${seed}, move ${move}`);
      assert.deepEqual(s.board, before); s = result.state;
      assert.equal(s.board.reduce((a, b) => a + b), 48);
      assert.ok(E.validGame(s)); checked++;
    }
    assert.ok(s.over, `seed ${seed} terminates`);
  }
  assert.ok(checked > 6000);
});

test('1000 independently constructed positions also match the oracle', () => {
  const random = E.seededRandom(481326);
  for (let n = 0; n < 1000; n++) {
    const board = Array(14).fill(0);
    board[0] = 1; board[7] = 1;
    for (let seed = 0; seed < 46; seed++) board[Math.floor(random() * 14)]++;
    const state = position(board, n % 2);
    for (const pit of E.legalMoves(state)) assert.deepEqual(E.sow(state, pit).state, oracle(state, pit));
  }
});

test('all AI levels select legal moves without mutation, including late positions', () => {
  const random = E.seededRandom(90210);
  let s = E.createGame();
  for (let i = 0; i < 65; i++) {
    if (s.over) s = E.createGame(i % 2);
    const before = JSON.stringify(s), moves = E.legalMoves(s);
    for (const level of E.LEVELS) assert.ok(moves.includes(E.chooseMove(s, level, random)));
    assert.equal(JSON.stringify(s), before);
    s = E.sow(s, moves[Math.floor(random() * moves.length)]).state;
  }
  for (const level of E.LEVELS) assert.equal(E.chooseMove(terminal(30, 18), level), null);
});

test('strong AI takes a forced winning capture and is deterministic', () => {
  const s = withStores([1, 0, 0, 0, 1, 0], [10, 1, 0, 0, 0, 0], 15);
  for (const level of ['normal', 'hard']) {
    assert.equal(E.chooseMove(s, level), 4);
    assert.equal(E.chooseMove(s, level), E.chooseMove(s, level));
  }
  assert.throws(() => E.chooseMove(s, 'unknown'), RangeError);
});

test('undo removes all following computer turns and preserves earlier human choice', () => {
  let m = E.createMatch();
  const initial = JSON.stringify(m.game);
  assert.equal(E.undo(m), null);
  m = E.play(m, 0).match;
  while (m.game.turn === 1 && !m.game.over) m = E.play(m, E.chooseMove(m.game, 'normal')).match;
  assert.equal(m.history.length, 1);
  assert.equal(JSON.stringify(E.undo(m).game), initial);
  let repeat = E.play(E.createMatch(), 2).match;
  const repeatState = JSON.stringify(repeat.game);
  repeat = E.play(repeat, 5).match;
  assert.equal(JSON.stringify(E.undo(repeat).game), repeatState);
});

test('three rounds always play, alternate first player, and score win/loss/draw', () => {
  let m = E.createMatch();
  assert.throws(() => E.nextRound(m), RangeError);
  m = { ...m, game: terminal(30, 18) };
  assert.deepEqual(E.standings(m).points, [2, 0]); assert.equal(E.complete(m), false);
  m = E.nextRound(m); assert.equal(m.game.turn, 1); assert.equal(m.round, 2);
  m = { ...m, game: terminal(10, 38) }; m = E.nextRound(m);
  assert.equal(m.game.turn, 0); assert.equal(m.round, 3);
  m = { ...m, game: terminal(24, 24) };
  assert.deepEqual(E.standings(m).points, [3, 3]); assert.equal(E.standings(m).champion, 2);
  assert.equal(E.complete(m), true); assert.throws(() => E.nextRound(m), RangeError);
  assert.equal(E.complete({ ...E.createMatch('single'), game: terminal(30, 18) }), true);
  assert.equal(E.standings({ ...E.createMatch('single'), game: terminal(30, 18) }).champion, 0);
  assert.equal(E.standings({ ...E.createMatch('single'), game: terminal(18, 30) }).champion, 1);
});

test('restart preserves earlier points, clears undo; next round cannot undo backwards', () => {
  let m = E.nextRound(finishRandom(E.createMatch(), 818));
  m = E.play(m, 7).match;
  const restarted = E.restartRound(m);
  assert.deepEqual(restarted.results, m.results); assert.equal(restarted.game.turn, 1);
  assert.deepEqual(restarted.game.board, E.createGame().board);
  assert.equal(E.undo(restarted), null);
  const next = E.nextRound(finishRandom(restarted, 55));
  assert.equal(E.undo(next), null);
});

test('save/restore preserves pending AI, human repeat turn, undo, results and rematch', () => {
  for (const pit of [0, 2]) {
    const m = E.play(E.createMatch('series', 'hard'), pit).match;
    assert.deepEqual(E.restore(JSON.stringify(m)), m);
  }
  let m = finishRandom(E.createMatch(), 774);
  assert.deepEqual(E.restore(JSON.stringify(m)), m);
  const previous = E.undo(m); assert.ok(previous && !previous.game.over);
  m = E.nextRound(m); m = finishRandom(m, 775); m = E.nextRound(m); m = finishRandom(m, 776);
  assert.ok(E.complete(m)); assert.deepEqual(E.restore(JSON.stringify(m)), m);
  const rematch = E.createMatch(m.mode, m.level);
  assert.equal(rematch.round, 1); assert.deepEqual(rematch.results, []); assert.deepEqual(rematch.history, []);
});

test('invalid JSON, damaged saves, impossible results, and corrupt undo are rejected', () => {
  for (const raw of [null, '', '{broken', 'null', '{}', '[]', 'x'.repeat(120001)]) assert.equal(E.restore(raw), null);
  const mutations = [m => m.version = 2, m => m.round = 4, m => m.level = 'cheat', m => m.game.board[0] = -4,
    m => m.game.board[0] = 5, m => m.game.turn = 2, m => m.game.winner = 0, m => m.game.moves = -1,
    m => m.history.push(E.createGame(1)), m => m.history.push(E.createGame()), m => m.results.push({winner:0,stores:[30,18],moves:20})];
  for (const mutate of mutations) { const m = E.createMatch(); mutate(m); assert.equal(E.restore(JSON.stringify(m)), null); }
  const m = E.nextRound(finishRandom(E.createMatch(), 444));
  m.results[0].winner = 7; assert.equal(E.restore(JSON.stringify(m)), null);
});

test('all fourteen locales have complete keys, matching variables and no empty strings', () => {
  assert.deepEqual(Object.keys(locales).sort(), ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  const keys = Object.keys(locales.en).sort();
  const variables = text => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [language, dictionary] of Object.entries(locales)) {
    assert.deepEqual(Object.keys(dictionary).sort(), keys, language);
    for (const key of keys) {
      assert.equal(typeof dictionary[key], 'string'); assert.ok(dictionary[key].trim(), language + ' ' + key);
      assert.deepEqual(variables(dictionary[key]), variables(locales.en[key]), language + ' ' + key);
    }
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const binding of html.matchAll(/data-i18n(?:-label)?="mancala\.([^"]+)"/g)) assert.ok(keys.includes(binding[1]), binding[1]);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/g) || []).length, 1);
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/g) || []).length, 1);
});

test('all 16 studies and all 365 daily puzzles have a unique best opening and exact attainable goal', () => {
  const seen = new Set(), cache = new Map();
  function minimax(state) {
    if (state.over) return state.board[6];
    const key = state.turn+':'+state.board.join(',');
    if (cache.has(key)) return cache.get(key);
    const children = [];
    for (let n=0;n<6;n++) {
      const pit = n+state.turn*7;
      if (state.board[pit]) children.push(minimax(oracle(state,pit)));
    }
    const score = state.turn ? Math.min(...children) : Math.max(...children);
    cache.set(key,score);
    return score;
  }
  for (const [mode,count] of [['study',16],['daily',365]]) {
    for (let i=0;i<count;i++) {
      let m = E.challenge(mode,i);
      const layout = m.game.board.filter((_,j)=>j%7!==6).join(',');
      assert.ok(!seen.has(layout)); seen.add(layout);
      assert.equal(m.target,minimax(m.game)); assert.ok(m.target>=25);
      const best = E.endgame(m.game);
      assert.ok(best[0].score>best[1].score && best.at(-1).score<=24);
      while (!m.game.over) {
        const s = m.game;
        const moves = E.endgame(s);
        for (const {pit,score} of moves) {
          const n = minimax(oracle(s,pit));
          assert.equal(score,s.turn?48-n:n);
        }
        const pit = E.chooseMove(s,'master');
        assert.equal(pit,moves[0].pit);
        m = E.play(m,pit).match;
        assert.deepEqual(m.game,oracle(s,pit));
        assert.deepEqual(E.restore(JSON.stringify(m)),m);
      }
      assert.equal(m.game.board[6],m.target);
      assert.equal(m.game.board[6]+m.game.board[13],48);
      assert.deepEqual(E.replay(m).at(-1).state,m.game);
      assert.deepEqual(E.restartRound(m),E.challenge(mode,i));
    }
  }
  assert.equal(seen.size,381);
  assert.deepEqual(E.challenge('daily',365).game,E.challenge('daily',0).game);
  assert.equal(E.endgame(E.createGame()),null);
});
test('paired openings and human undo on both sides of six-round local season',()=>{
  let m = E.createMatch('season'), first;
  for (let i=0;i<6;i++) {
    assert.equal(m.game.turn,i%2);
    if (i%2===0) first=m.game.board; else assert.deepEqual(first,m.game.board);
    assert.equal(E.side(m.game.board,0),24);
    assert.equal(E.side(m.game.board,1),24);
    assert.deepEqual(E.undo(E.play(m,E.legalMoves(m.game)[0]).match).game,m.game);
    m=finishRandom(m,171+i);
    assert.deepEqual(E.restore(JSON.stringify(m)),m);
    assert.equal(E.standings(m).points.reduce((a,b)=>a+b),2*(i+1));
    assert.equal(E.complete(m),i===5);
    if(i<5) m=E.nextRound(m);
  }
});
test('original v1 saves with pending AI migrate with replay from first available move',()=>{
  let m=E.play(E.createMatch(),0).match;
  delete m.record;
  const restored=E.restore(JSON.stringify(m));
  assert.deepEqual(restored,m);
  const n=E.play(restored,7).match;
  assert.deepEqual(E.replay(n)[0].state,m.game);
  assert.deepEqual(E.undo(n).game,E.createGame());
  assert.deepEqual(E.restore(JSON.stringify(n)),n);
  for(const corrupt of [a=>a.record.pits.push(99),a=>a.target=0,a=>a.game.turn=1,a=>a.index=-1,a=>a.history=[]]) {
    const a=E.play(E.challenge('study',0),5).match;
    corrupt(a); assert.equal(E.restore(JSON.stringify(a)),null);
  }
});


test('reject empty or inconsistent replay metadata, including new mode tampering',()=>{
  const m=E.createMatch();
  m.record={start:E.createGame(),pits:[]};
  assert.equal(E.restore(JSON.stringify(m)),null);
  const season=E.createMatch('season');
  season.game.board[0]--;season.game.board[1]++;
  assert.equal(E.restore(JSON.stringify(season)),null);
  const puzzle=E.challenge('study',4);
  puzzle.history=[puzzle.game];puzzle.game=E.sow(puzzle.game,1).state;
  assert.equal(E.restore(JSON.stringify(puzzle)),null);
});
