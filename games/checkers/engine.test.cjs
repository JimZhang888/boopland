'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const at = s => (8 - Number(s[1])) * 8 + s.charCodeAt(0) - 97;
const route = (...s) => s.map(at);
const paths = s => E.legalMoves(s).map(m => m.path.map(E.squareName).join('-')).sort();
function board(pieces, turn = 1, options) {
  const b = Array(64).fill(0);
  for (const [s, p] of Object.entries(pieces)) b[at(s)] = p;
  return E.position(b, turn, options);
}

// Independent, coordinate-based oracle. It recursively applies ONE jump at a
// time and only then filters complete turns; it does not call engine helpers.
function referenceMoves(state) {
  const cells = new Map();
  state.board.forEach((p, i) => { if (p) cells.set(`${i % 8},${Math.floor(i / 8)}`, p); });
  const all = [], steps = [];
  function explore(map, x, y, piece, path, victims) {
    let count = 0;
    const vectors = [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([, dy]) => Math.abs(piece) === 2 || dy === -Math.sign(piece));
    for (const [dx, dy] of vectors) {
      const mx = x + dx, my = y + dy, tx = x + 2 * dx, ty = y + 2 * dy;
      if (tx < 0 || tx > 7 || ty < 0 || ty > 7 || map.has(`${tx},${ty}`) || Math.sign(map.get(`${mx},${my}`) || 0) !== -Math.sign(piece)) continue;
      count++;
      const copy = new Map(map); copy.delete(`${x},${y}`); copy.delete(`${mx},${my}`); copy.set(`${tx},${ty}`, piece);
      const next = path.concat(ty * 8 + tx), taken = victims.concat(my * 8 + mx);
      if (Math.abs(piece) === 1 && ty === (piece > 0 ? 0 : 7)) all.push({ path: next, captures: taken, promotes: true });
      else explore(copy, tx, ty, piece, next, taken);
    }
    if (!count && victims.length) all.push({ path, captures: victims, promotes: false });
  }
  for (const [k, p] of cells) {
    if (Math.sign(p) !== state.turn) continue;
    const [x, y] = k.split(',').map(Number);
    explore(cells, x, y, p, [y * 8 + x], []);
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
      if (Math.abs(p) === 1 && dy !== -Math.sign(p)) continue;
      const tx = x + dx, ty = y + dy;
      if (tx >= 0 && tx < 8 && ty >= 0 && ty < 8 && !cells.has(`${tx},${ty}`)) steps.push({ path: [y * 8 + x, ty * 8 + tx], captures: [], promotes: Math.abs(p) === 1 && ty === (p > 0 ? 0 : 7) });
    }
  }
  return all.length ? all : steps;
}
const normalized = moves => moves.map(m => JSON.stringify(m)).sort();

test('initial board has twelve pieces per side, black first, seven opening moves', () => {
  const s = E.initial();
  assert.equal(s.turn, E.BLACK);
  assert.equal(s.board.filter(p => p === 1).length, 12);
  assert.equal(s.board.filter(p => p === -1).length, 12);
  assert.equal(E.legalMoves(s).length, 7);
  assert.equal(E.outcome(s), null);
});

test('men may move and capture forwards only, for both colors', () => {
  assert.deepEqual(paths(board({ c3: 1, b2: -1 })), ['c3-b4', 'c3-d4']);
  assert.deepEqual(paths(board({ f6: -1, g7: 1 }, -1)), ['f6-e5', 'f6-g5']);
  assert.deepEqual(paths(board({ c3: 1, d4: -1 })), ['c3-e5']);
  assert.deepEqual(paths(board({ f6: -1, e5: 1 }, -1)), ['f6-d4']);
});

test('capture anywhere forbids every quiet move and incomplete jump', () => {
  const s = board({ a3: 1, c3: 1, d4: -1, f6: -1 });
  assert.deepEqual(paths(s), ['c3-e5-g7']);
  assert.throws(() => E.applyMove(s, route('a3', 'b4')));
  assert.throws(() => E.applyMove(s, route('c3', 'e5')));
});

test('multi-jump branches remain choices; longest capture is not compulsory', () => {
  const s = board({ c3: 1, b4: -1, d4: -1, d6: -1, f6: -1 });
  assert.deepEqual(paths(s), ['c3-a5', 'c3-e5-c7', 'c3-e5-g7']);
  assert.equal(E.applyMove(s, route('c3', 'a5')).board[at('d4')], -1);
});

test('black and red stop on crowning even when a backward king jump exists', () => {
  for (const s of [board({ b6: 1, c7: -1, e7: -1 }), board({ g3: -1, f2: 1, d2: 1 }, -1)]) {
    const m = E.legalMoves(s)[0];
    assert.equal(m.path.length, 2);
    assert.equal(m.promotes, true);
    const next = E.applyMove(s, m);
    assert.equal(next.turn, -s.turn);
    assert.equal(next.board[m.path[1]], s.turn * 2);
    assert.equal(next.board.filter(p => Math.sign(p) === -s.turn).length, 1);
  }
});

test('quiet move crowns exactly at the far row', () => {
  const next = E.applyMove(board({ a7: 1, h6: -1 }), route('a7', 'b8'));
  assert.equal(next.board[at('b8')], 2);
  assert.equal(next.lastMove.promotes, true);
  assert.equal(next.quiet, 0);
});

test('kings step one square, jump both ways, never fly', () => {
  assert.deepEqual(paths(board({ c3: 2, h8: 0, g7: -1 })), ['c3-b2', 'c3-b4', 'c3-d2', 'c3-d4']);
  assert.deepEqual(paths(board({ e5: 2, d4: -1, b2: -1 })), ['e5-c3-a1']);
  assert.throws(() => E.applyMove(board({ c3: 2, g7: -1 }), route('c3', 'f6')));
});

test('a king can complete a capture circuit back to its vacated starting square', () => {
  const s = board({ c3: 2, d4: -1, f4: -1, f2: -1, d2: -1 });
  assert.deepEqual(paths(s), ['c3-e1-g3-e5-c3', 'c3-e5-g3-e1-c3']);
  const next = E.applyMove(s, route('c3', 'e5', 'g3', 'e1', 'c3'));
  assert.equal(next.board[at('c3')], 2);
  assert.equal(next.board.filter(Boolean).length, 1);
  assert.equal(E.outcome(next).winner, 1);
});

test('applying a move is immutable and removes exactly jumped enemies', () => {
  const s = board({ c3: 1, d4: -1, f6: -2, h6: -1 }), before = JSON.stringify(s);
  const next = E.applyMove(s, route('c3', 'e5', 'g7'));
  assert.equal(JSON.stringify(s), before);
  assert.equal(next.board[at('g7')], 1);
  assert.equal(next.board[at('h6')], -1);
  assert.equal(next.board.filter(Boolean).length, 2);
  assert.equal(next.ply, 1);
});

test('no legal moves is a loss even with pieces remaining; empty side also loses', () => {
  assert.deepEqual(E.outcome(board({ a7: 1, b8: -1 })), { winner: -1, reason: 'blocked' });
  assert.deepEqual(E.outcome(board({ c3: 1 }, -1)), { winner: 1, reason: 'captured' });
  assert.deepEqual(E.outcome(board({ f6: -1 })), { winner: -1, reason: 'captured' });
});

test('winning capture and losing reply are both terminal', () => {
  const win = E.applyMove(board({ c3: 1, d4: -1 }), route('c3', 'e5'));
  const loss = E.applyMove(board({ c3: 1, d4: -1 }, -1), route('d4', 'b2'));
  assert.equal(E.outcome(win).winner, 1);
  assert.equal(E.outcome(loss).winner, -1);
  assert.throws(() => E.applyMove(win, route('e5', 'f6')));
  assert.equal(E.chooseMove(loss), null);
});

test('no-progress draw at 80 plies; man moves and captures reset the clock', () => {
  const s = board({ a1: 2, h8: -2 }, 1, { quiet: 79, ply: 79 });
  const next = E.applyMove(s, route('a1', 'b2'));
  assert.deepEqual(E.outcome(next), { winner: 0, reason: 'quiet' });
  assert.equal(E.applyMove(board({ a1: 1, h8: -2 }, 1, { quiet: 79 }), route('a1', 'b2')).quiet, 0);
  assert.equal(E.applyMove(board({ c3: 2, d4: -1, h8: -2 }, 1, { quiet: 79 }), route('c3', 'e5')).quiet, 0);
});

test('third identical position with same side to move is a draw', () => {
  let s = board({ a1: 2, h8: -2 });
  for (let i = 0; i < 2; i++) for (const p of [route('a1', 'b2'), route('h8', 'g7'), route('b2', 'a1'), route('g7', 'h8')]) s = E.applyMove(s, p);
  assert.deepEqual(E.outcome(s), { winner: 0, reason: 'repetition' });
});

test('partial capture locks its piece, previews victims, and supports undo', () => {
  const base = { ...E.createSession(), game: board({ c3: 1, d4: -1, d6: -1, f6: -1 }) };
  const half = E.playPath(base, route('c3', 'e5'));
  assert.equal(half.game.turn, 1);
  assert.equal(half.game.board[at('d4')], -1);
  assert.equal(E.preview(half)[at('d4')], 0);
  assert.throws(() => E.playPath(half, route('c3', 'a5')));
  assert.equal(E.candidates(half).length, 2);
  const full = E.playPath(half, route('c3', 'e5', 'c7'));
  assert.equal(full.pending.length, 0);
  assert.equal(full.game.turn, -1);
  assert.deepEqual(E.undo(half).game, base.game);
});

test('undo rolls back one human decision before or after the AI response', () => {
  const start = E.createSession();
  const one = E.playPath(start, E.legalMoves(start.game)[0].path);
  assert.deepEqual(E.undo(one), start);
  const two = E.playPath(one, E.legalMoves(one.game)[0].path);
  assert.deepEqual(E.undo(two), start);
  assert.deepEqual(E.undo(start), start);
});

test('restart resets board, counters, result, selection; keeps series settings', () => {
  let s = E.createSession({ mode: 'series', difficulty: 'easy', seed: 867 });
  s = E.playPath(s, E.legalMoves(s.game)[0].path);
  s = { ...s, results: [1], pending: [] };
  const restarted = E.restartRound(s);
  assert.deepEqual(restarted.game, E.initial());
  assert.deepEqual(restarted.moves, []);
  assert.deepEqual(restarted.results, [1]);
  assert.equal(restarted.seed, 867);
  assert.equal(E.roundLevel(restarted), 'medium');
  assert.deepEqual(E.restore(E.serialize(restarted)), restarted);
});

test('next round requires completion, progresses AI and preserves scored pages', () => {
  let s = E.createSession({ difficulty: 'easy' });
  assert.throws(() => E.nextRound(s));
  s = { ...s, game: board({ c3: 1 }, -1) };
  const next = E.nextRound(s);
  assert.deepEqual(next.results, [1]);
  assert.deepEqual(next.game, E.initial());
  assert.equal(E.roundLevel(next), 'medium');
  assert.throws(() => E.nextRound({ ...s, mode: 'single' }));
  assert.throws(() => E.nextRound({ ...s, results: [1, 0] }));
});

test('corrupt, impossible, oversize and version-mismatched saves are rejected', () => {
  for (const raw of [null, '', '{', 'null', '{}', 'x'.repeat(300001)]) assert.equal(E.restore(raw), null);
  const d = JSON.parse(E.serialize(E.createSession()));
  for (const change of [{ version: 2 }, { difficulty: 'super' }, { mode: 'unknown' }, { seed: -1 },
    { results: [9] }, { moves: [[0, 12]] }, { moves: [[42, 33], [42, 33]] }, { pending: [42] }, { pending: [42, 33] }]) {
    assert.equal(E.restore(JSON.stringify({ ...d, ...change })), null, JSON.stringify(change));
  }
});

test('seeded games agree with independent oracle; AI is legal at all levels', () => {
  const random = E.rng(0xc0ffee);
  let checked = 0, checkedAI = 0;
  for (let game = 0; game < 20; game++) {
    let s = E.initial();
    for (let ply = 0; ply < 180 && !E.outcome(s); ply++) {
      const legal = E.legalMoves(s);
      assert.deepEqual(normalized(legal), normalized(referenceMoves(s)), `game ${game}, ply ${ply}`);
      if (ply % 19 === 0) for (const level of E.LEVELS) {
        const m = E.chooseMove(s, level, game * 1000 + ply);
        assert.ok(legal.some(x => JSON.stringify(x) === JSON.stringify(m)));
        checkedAI++;
      }
      const selected = legal[Math.floor(random() * legal.length)], before = s.board.filter(Boolean).length;
      s = E.applyMove(s, selected);
      assert.equal(s.board.filter(Boolean).length, before - selected.captures.length);
      checked++;
    }
  }
  assert.ok(checked > 1000);
  assert.ok(checkedAI > 150);
});

test('AI is reproducible, handles forced wins, and never mutates the position', () => {
  const s = board({ c3: 1, d4: -1 }), saved = JSON.stringify(s);
  for (const level of E.LEVELS) {
    const a = E.chooseMove(s, level, 77), b = E.chooseMove(s, level, 77);
    assert.deepEqual(a, b);
    assert.equal(E.outcome(E.applyMove(s, a)).winner, 1);
  }
  assert.equal(JSON.stringify(s), saved);
});

test('600 seeded sparse positions, including kings and forced branches, match the oracle', () => {
  const random = E.rng(20261201), squares = Array.from({ length: 64 }, (_, i) => i).filter(i => (Math.floor(i / 8) + i % 8) % 2);
  for (let n = 0; n < 600; n++) {
    const shuffled = squares.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const cells = Array(64).fill(0), count = 2 + Math.floor(random() * 15);
    for (let i = 0; i < count; i++) cells[shuffled[i]] = (i % 2 ? -1 : 1) * (random() < 0.6 ? 2 : 1);
    const s = E.position(cells, random() < 0.5 ? 1 : -1);
    assert.deepEqual(normalized(E.legalMoves(s)), normalized(referenceMoves(s)), `position ${n}`);
  }
});

test('replay restores pending capture and terminal games, undo reopens a result', () => {
  const random = E.rng(51222);
  let partials = 0, endings = 0;
  for (let game = 0; game < 12; game++) {
    let s = E.createSession({ seed: game });
    while (!E.outcome(s.game) && s.moves.length < 300) {
      const legal = E.legalMoves(s.game), m = legal[Math.floor(random() * legal.length)];
      if (m.path.length > 2) {
        const partial = E.playPath(s, m.path.slice(0, 2));
        assert.deepEqual(E.restore(E.serialize(partial)), partial);
        assert.deepEqual(E.undo(partial), s);
        partials++;
      }
      s = E.playPath(s, m.path);
    }
    assert.deepEqual(E.restore(E.serialize(s)), s);
    if (E.outcome(s.game)) {
      endings++;
      assert.equal(E.outcome(E.undo(s).game), null);
      assert.deepEqual(E.restartRound(s).game, E.initial());
    }
  }
  assert.ok(partials > 5);
  assert.ok(endings > 5);
});

test('exercise deck is distinct, legal, resumable and winnable against the defending solver', () => {
  const seen = new Set();
  for (let n = 0; n < E.lessonCount + E.deckSize; n++) {
    let s = E.createSession(n < E.lessonCount ? { mode: 'lesson', lesson: n } : { mode: 'daily', day: n - E.lessonCount });
    const key = s.game.board.join();
    assert(!seen.has(key)); seen.add(key);
    while (!E.resultOf(s)) {
      const pick = E.studyMove(s);
      assert(pick);
      assert(referenceMoves(s.game).some(m => m.path.join() === pick.path.join()));
      for (let length = 2; length <= pick.path.length; length++) {
        s = E.playPath(s, pick.path.slice(0, length));
        assert.deepEqual(E.restore(E.serialize(s)), s);
      }
    }
    assert.equal(E.resultOf(s).winner, 1);
    assert(s.game.ply <= E.limit(s) * 2 - 1);
    assert.deepEqual(E.restartRound(s).game, E.opening(s));
  }
  assert.equal(seen.size, 72);
});

test('lesson four: both jumps are legal, only one can finish in two black moves', () => {
  const s = E.createSession({ mode:'lesson', lesson:3 });
  assert.deepEqual(paths(s.game), ['e5-c7','e7-c5']);
  let wrong = E.playPath(s,route('e5','c7'));
  wrong = E.playPath(wrong,E.studyMove(wrong).path);
  assert.deepEqual(E.resultOf(wrong),{winner:-1,reason:'limit'});
  assert.throws(()=>E.playPath(wrong,E.legalMoves(wrong.game)[0].path));
  assert.deepEqual(E.undo(wrong),s);
  assert.deepEqual(E.studyMove(s).path,route('e7','c5'));
});

test('local games undo exactly one move, cup scores follow seats after color swaps', () => {
  const s = E.createSession({mode:'local'});
  const first = E.playPath(s,route('a3','b4'));
  assert.deepEqual(E.undo(E.playPath(first,route('b6','a5'))), first);
  const cup = E.createSession({mode:'cup'});
  const next = E.nextRound({...cup,game:board({c3:1},-1)});
  assert.deepEqual(next.results,[1]);
  assert.equal(E.seat(next,E.RED),1);
  const third = E.nextRound({...next,game:board({c3:-1},1)});
  assert.deepEqual(third.results,[1,1]); assert.equal(E.seat(third,E.BLACK),1);
  assert.deepEqual(E.restore(E.serialize(third)),third);
});
