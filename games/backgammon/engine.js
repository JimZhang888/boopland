/* Paper Backgammon: deterministic, immutable rules. Browser + Node, no I/O. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Backgammon = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const clone = value => JSON.parse(JSON.stringify(value));
  const sign = player => player === 0 ? 1 : -1;
  const home = (index, player) => player === 0 ? index < 6 : index >= 18;
  const distance = (index, player) => player === 0 ? index + 1 : 24 - index;
  const sameMove = (a, b) => !!a && !!b && a.from === b.from && a.to === b.to && a.die === b.die;
  const samePosition = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const validDie = d => Number.isInteger(d) && d >= 1 && d <= 6;

  function initialPosition() {
    const points = Array(24).fill(0);
    points[23] = 2; points[12] = 5; points[7] = 3; points[5] = 5;
    points[0] = -2; points[11] = -5; points[16] = -3; points[18] = -5;
    return { points, bar: [0, 0], off: [0, 0] };
  }
  function validPosition(pos) {
    if (!pos || !Array.isArray(pos.points) || pos.points.length !== 24 ||
      !Array.isArray(pos.bar) || pos.bar.length !== 2 || !Array.isArray(pos.off) || pos.off.length !== 2) return false;
    if (!pos.points.every(n => Number.isInteger(n) && Math.abs(n) <= 15) ||
      ![...pos.bar, ...pos.off].every(n => Number.isInteger(n) && n >= 0 && n <= 15)) return false;
    return [0, 1].every(p => pos.points.reduce((sum, n) => sum + Math.max(0, n * sign(p)), 0) + pos.bar[p] + pos.off[p] === 15) && !(pos.off[0] === 15 && pos.off[1] === 15);
  }
  function allHome(pos, p) {
    return pos.bar[p] === 0 && pos.points.every((n, i) => n * sign(p) <= 0 || home(i, p));
  }
  function singleMoves(pos, p, die) {
    if ((p !== 0 && p !== 1) || !validDie(die) || pos.off[p] === 15) return [];
    const s = sign(p), moves = [];
    if (pos.bar[p] > 0) {
      const to = p === 0 ? 24 - die : die - 1;
      return pos.points[to] * s >= -1 ? [{ from: 'bar', to, die }] : [];
    }
    const canBear = allHome(pos, p);
    for (let from = 0; from < 24; from++) {
      if (pos.points[from] * s <= 0) continue;
      const to = from - s * die;
      if (to >= 0 && to < 24) {
        if (pos.points[to] * s >= -1) moves.push({ from, to, die });
      } else if (canBear) {
        const dist = distance(from, p);
        const farther = pos.points.some((n, i) => n * s > 0 && distance(i, p) > dist);
        if (die === dist || (die > dist && !farther)) moves.push({ from, to: 'off', die });
      }
    }
    return moves;
  }
  function applyUnchecked(pos, p, move) {
    const next = { points: pos.points.slice(), bar: pos.bar.slice(), off: pos.off.slice() }, s = sign(p);
    if (move.from === 'bar') next.bar[p]--; else next.points[move.from] -= s;
    if (move.to === 'off') next.off[p]++;
    else {
      if (next.points[move.to] === -s) { next.points[move.to] = 0; next.bar[1 - p]++; }
      next.points[move.to] += s;
    }
    return next;
  }
  function applyMove(pos, p, move) {
    if (!singleMoves(pos, p, move?.die).some(m => sameMove(m, move))) throw new Error('Illegal move');
    return applyUnchecked(pos, p, move);
  }
  function expandDice(a, b) {
    if (!validDie(a) || !validDie(b)) throw new Error('Invalid dice');
    return a === b ? [a, a, a, a] : [a, b];
  }
  /* Search both die orders BEFORE exposing a move. A locally legal move can
     prevent using the second die and is then not a legal start to this turn. */
  function legalTurns(pos, p, dice) {
    if (!Array.isArray(dice) || dice.length > 4 || !dice.every(validDie)) throw new Error('Invalid dice');
    const memo = new Map();
    function visit(board, left) {
      if (!left.length || board.off[p] === 15) return [[]];
      const key = board.points.join(',') + '/' + board.bar + '/' + board.off + '/' + left.slice().sort();
      if (memo.has(key)) return memo.get(key);
      let best = 0, paths = [];
      for (const die of new Set(left)) {
        const rest = left.slice(); rest.splice(rest.indexOf(die), 1);
        for (const move of singleMoves(board, p, die)) {
          for (const tail of visit(applyUnchecked(board, p, move), rest)) {
            const length = 1 + tail.length;
            if (length > best) { best = length; paths = []; }
            if (length === best) paths.push([move, ...tail]);
          }
        }
      }
      if (!paths.length) paths = [[]];
      memo.set(key, paths);
      return paths;
    }
    let paths = visit(pos, dice);
    if (paths[0].length === 1 && new Set(dice).size > 1) {
      const high = Math.max(...paths.map(path => path[0].die));
      paths = paths.filter(path => path[0].die === high);
    }
    return paths;
  }
  function prefixPaths(match) {
    if (match.phase !== 'moving') return [];
    const { start, dice, moves } = match.turn;
    return legalTurns(start, match.player, dice).filter(path => moves.every((m, i) => sameMove(m, path[i])));
  }
  function availableMoves(match) {
    const found = new Map(), index = match.turn?.moves.length || 0;
    for (const path of prefixPaths(match)) if (path[index]) found.set(JSON.stringify(path[index]), path[index]);
    return [...found.values()];
  }
  function canConfirm(match) { return match.phase === 'moving' && availableMoves(match).length === 0; }
  function resultFor(pos, winner) {
    if (pos.off[winner] !== 15) return null;
    const loser = 1 - winner;
    const trapped = pos.bar[loser] > 0 || pos.points.some((n, i) => n * sign(loser) > 0 && home(i, winner));
    const points = pos.off[loser] > 0 ? 1 : trapped ? 3 : 2;
    return { winner, points, kind: points === 1 ? 'single' : points === 2 ? 'gammon' : 'backgammon' };
  }
  function createMatch() {
    return { version: 1, target: 5, score: [0, 0], round: 1, position: initialPosition(), player: null, phase: 'opening', turn: null, result: null, lastRoll: null };
  }
  function startTurn(match, a, b, opening) {
    const next = clone(match);
    const dice = expandDice(a, b);
    next.lastRoll = { dice: [a, b], opening };
    if (opening && a === b) return next;
    if (opening) next.player = a > b ? 0 : 1;
    next.phase = 'moving';
    next.turn = { start: clone(next.position), dice, moves: [] };
    return next;
  }
  function roll(match, a, b) {
    if (!['opening', 'roll'].includes(match.phase)) throw new Error('Cannot roll now');
    return startTurn(match, a, b, match.phase === 'opening');
  }
  function play(match, move) {
    if (!availableMoves(match).some(m => sameMove(m, move))) throw new Error('Not a legal turn continuation');
    const next = clone(match);
    const clean = { from: move.from, to: move.to, die: move.die };
    next.position = applyUnchecked(match.position, match.player, clean);
    next.turn.moves.push(clean);
    return next;
  }
  function undo(match) {
    if (match.phase !== 'moving' || !match.turn.moves.length) throw new Error('Nothing to undo');
    const next = clone(match);
    next.turn.moves.pop();
    next.position = next.turn.moves.reduce((p, move) => applyUnchecked(p, next.player, move), clone(next.turn.start));
    return next;
  }
  function confirm(match) {
    if (!canConfirm(match)) throw new Error('Use the legal dice first');
    const next = clone(match);
    next.result = resultFor(next.position, next.player);
    next.turn = null;
    if (next.result) {
      next.score[next.player] += next.result.points;
      next.phase = next.score[next.player] >= next.target ? 'matchOver' : 'roundOver';
    } else { next.player = 1 - next.player; next.phase = 'roll'; }
    return next;
  }
  function nextRound(match) {
    if (match.phase !== 'roundOver') throw new Error('Round not finished');
    return { ...createMatch(), score: match.score.slice(), round: match.round + 1 };
  }
  function pipCount(pos, p) {
    return pos.bar[p] * 25 + pos.points.reduce((n, count, i) => n + Math.max(0, count * sign(p)) * distance(i, p), 0);
  }
  /* Transparent positional AI: race, hits, exposed blots, anchors and primes.
     No hidden dice, future rolls, or asymmetric rule exceptions. */
  function evaluate(pos, p) {
    if (pos.off[p] === 15) return 100000 + resultFor(pos, p).points * 1000;
    const s = sign(p), foe = 1 - p;
    let value = (pipCount(pos, foe) - pipCount(pos, p)) * 0.18 + (pos.off[p] - pos.off[foe]) * 8 + (pos.bar[foe] - pos.bar[p]) * 7;
    let run = 0;
    for (let i = 0; i < 24; i++) {
      const count = pos.points[i] * s;
      if (count >= 2) {
        run++; value += (home(i, p) ? 2.4 : 0.9) + Math.min(run, 6) * 0.6;
        if (count > 4) value -= (count - 4) * 0.5;
      } else run = 0;
      if (count === 1) {
        let risk = 0;
        for (let j = 0; j < 24; j++) if (pos.points[j] * s < 0) {
          const d = (i - j) * s;
          if (d >= 1 && d <= 6) risk += (7 - d) / 9;
          else if (d > 6 && d <= 12) risk += (13 - d) / 50;
        }
        if (pos.bar[foe] && home(i, foe)) risk += 0.9;
        value -= Math.min(2.2, risk) * (2 + distance(i, p) * 0.15);
      }
    }
    return value;
  }
  function chooseTurn(pos, p, dice) {
    const seen = new Set(); let best = null, bestScore = -Infinity;
    for (const path of legalTurns(pos, p, dice)) {
      const final = path.reduce((b, m) => applyUnchecked(b, p, m), pos);
      const key = JSON.stringify(final);
      if (seen.has(key)) continue;
      seen.add(key);
      const score = evaluate(final, p);
      if (score > bestScore) { bestScore = score; best = path; }
    }
    return best || [];
  }
  function validateMatch(m) {
    if (!m || m.version !== 1 || m.target !== 5 || !validPosition(m.position) ||
      !Number.isInteger(m.round) || m.round < 1 || m.round > 9 ||
      !Array.isArray(m.score) || m.score.length !== 2 || !m.score.every(n => Number.isInteger(n) && n >= 0 && n <= 7) ||
      !['opening', 'roll', 'moving', 'roundOver', 'matchOver'].includes(m.phase)) return false;
    const over = ['roundOver', 'matchOver'].includes(m.phase);
    if (!over && (Math.max(...m.score) >= 5 || m.result !== null)) return false;
    if (m.phase !== 'moving' && m.turn !== null) return false;
    if (m.lastRoll !== null && (!m.lastRoll || !Array.isArray(m.lastRoll.dice) || m.lastRoll.dice.length !== 2 || !m.lastRoll.dice.every(validDie) || typeof m.lastRoll.opening !== 'boolean')) return false;
    // A ninth game can only start at 4–4. Otherwise a corrupt save
    // could start a tenth game that the restore path cannot accept.
    if (!over && m.round - 1 > m.score[0] + m.score[1]) return false;
    if (m.phase === 'opening') return m.player === null && samePosition(m.position, initialPosition()) && (m.lastRoll === null || (m.lastRoll.opening && m.lastRoll.dice[0] === m.lastRoll.dice[1]));
    if (m.player !== 0 && m.player !== 1) return false;
    if (over) {
      const r = resultFor(m.position, m.player);
      return !!r && m.round-1 <= m.score[0]+m.score[1]-r.points && JSON.stringify(r) === JSON.stringify(m.result) && m.score[m.player] >= r.points && m.score[1 - m.player] < 5 && ((m.phase === 'matchOver') === (m.score[m.player] >= 5));
    }
    if (m.phase === 'roll') return m.position.off.every(n => n < 15);
    const t = m.turn;
    if (!t || !validPosition(t.start) || t.start.off.some(n => n === 15) || !m.lastRoll || !Array.isArray(t.dice) ||
      JSON.stringify(t.dice) !== JSON.stringify(expandDice(...m.lastRoll.dice)) ||
      (m.lastRoll.opening && (m.lastRoll.dice[0] === m.lastRoll.dice[1] || !samePosition(t.start, initialPosition()) || m.player !== (m.lastRoll.dice[0] > m.lastRoll.dice[1] ? 0 : 1))) ||
      !Array.isArray(t.moves) || t.moves.length > 4) return false;
    const paths = prefixPaths(m);
    if (!paths.length) return false;
    const replay = t.moves.reduce((b, move) => applyUnchecked(b, m.player, move), t.start);
    return samePosition(replay, m.position);
  }
  function restore(text) {
    try {
      if (typeof text !== 'string' || text.length > 25000) return null;
      const m = JSON.parse(text);
      return validateMatch(m) ? clone(m) : null;
    } catch { return null; }
  }
  return Object.freeze({ initialPosition, validPosition, allHome, singleMoves, applyMove, applyKnownMove:applyUnchecked, expandDice, legalTurns,
    createMatch, roll, play, undo, confirm, nextRound, availableMoves, canConfirm, resultFor, pipCount,
    evaluate, chooseTurn, validateMatch, restore, sameMove });
});
