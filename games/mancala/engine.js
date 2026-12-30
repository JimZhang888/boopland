/* Kalah rules and match state. No DOM, clock, storage or network dependencies. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Mancala = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TOTAL = 48;
  const LEVELS = Object.freeze(['easy', 'normal', 'hard', 'master']);
  const own = (pit, player) => Number.isInteger(pit) && (player === 0 ? pit >= 0 && pit <= 5 : pit >= 7 && pit <= 12);
  const store = player => player === 0 ? 6 : 13;
  const side = (board, player) => board.slice(player === 0 ? 0 : 7, player === 0 ? 6 : 13).reduce((a, b) => a + b, 0);
  const winner = board => board[6] === board[13] ? 2 : board[6] > board[13] ? 0 : 1;
  const copy = state => ({ board: state.board.slice(), turn: state.turn, over: state.over, winner: state.winner, moves: state.moves });

  function createGame(first = 0) {
    if (first !== 0 && first !== 1) throw new RangeError('Invalid first player');
    return { board: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn: first, over: false, winner: null, moves: 0 };
  }

  function validGame(state) {
    if (!state || !Array.isArray(state.board) || state.board.length !== 14 ||
      !state.board.every(n => Number.isInteger(n) && n >= 0 && n <= TOTAL) ||
      state.board.reduce((a, b) => a + b, 0) !== TOTAL ||
      ![0, 1].includes(state.turn) || typeof state.over !== 'boolean' ||
      !Number.isSafeInteger(state.moves) || state.moves < 0 || state.moves > 10000) return false;
    if (state.over) return side(state.board, 0) === 0 && side(state.board, 1) === 0 && state.winner === winner(state.board);
    return state.winner === null && side(state.board, 0) > 0 && side(state.board, 1) > 0;
  }

  function legalMoves(state) {
    if (state.over) return [];
    const start = state.turn === 0 ? 0 : 7;
    return Array.from({ length: 6 }, (_, i) => start + i).filter(i => state.board[i] > 0);
  }

  function sow(state, pit) {
    if (!validGame(state)) throw new TypeError('Invalid game');
    if (state.over || !own(pit, state.turn) || state.board[pit] === 0) throw new RangeError('Illegal move');
    const next = copy(state);
    const player = state.turn;
    const home = store(player), skip = store(1 - player);
    let seeds = next.board[pit], cursor = pit;
    next.board[pit] = 0;
    const path = [];
    while (seeds > 0) {
      cursor = (cursor + 1) % 14;
      if (cursor === skip) continue;
      next.board[cursor]++;
      path.push(cursor);
      seeds--;
    }
    let captured = 0, opposite = null;
    if (own(cursor, player) && next.board[cursor] === 1 && next.board[12 - cursor] > 0) {
      opposite = 12 - cursor;
      captured = next.board[opposite] + 1;
      next.board[home] += captured;
      next.board[cursor] = 0;
      next.board[opposite] = 0;
    }
    const extra = cursor === home;
    const sweep = [0, 0];
    if (side(next.board, 0) === 0 || side(next.board, 1) === 0) {
      for (let p = 0; p < 2; p++) {
        sweep[p] = side(next.board, p);
        next.board[store(p)] += sweep[p];
        for (let i = 0; i < 14; i++) if (own(i, p)) next.board[i] = 0;
      }
      next.over = true;
      next.winner = winner(next.board);
    }
    next.turn = extra ? player : 1 - player;
    next.moves++;
    return { state: next, event: { player, pit, path, lastPit: cursor, captured, opposite, extra: extra && !next.over, sweep } };
  }

  function evaluate(state, player) {
    const difference = state.board[store(player)] - state.board[store(1 - player)];
    if (state.over) return difference === 0 ? 0 : Math.sign(difference) * 10000 + difference * 100;
    // Deposited seeds are safe; seeds in pits and immediate repeat turns matter less.
    let value = difference * 18 + (side(state.board, player) - side(state.board, 1 - player));
    for (let i = 0; i < 14; i++) {
      if (i === 6 || i === 13 || state.board[i] === 0) continue;
      const owner = i < 6 ? 0 : 1;
      if (state.board[i] % 13 === store(owner) - i) value += owner === player ? 5 : -5;
    }
    return value;
  }

  function seededRandom(seed) {
    let value = seed >>> 0;
    return function () {
      value += 0x6D2B79F5;
      let n = Math.imul(value ^ value >>> 15, 1 | value);
      n ^= n + Math.imul(n ^ n >>> 7, 61 | n);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }

  // For a fixed pit distribution only the future yield matters. A move either
  // banks a seed or reduces the total distance to a store, so this DAG is finite.
  const table = new Map();
  const remaining = state => TOTAL - state.board[6] - state.board[13];
  function solve(state) {
    if (state.over) return state.board[6];
    const key = state.turn + ':' + state.board.slice(0,6).join(',') + ':' + state.board.slice(7,13).join(',');
    if (table.has(key)) return state.board[6] + table.get(key);
    let best = state.turn ? TOTAL : 0;
    for (const pit of legalMoves(state)) {
      const score = solve(sow(state, pit).state);
      best = state.turn ? Math.min(best, score) : Math.max(best, score);
    }
    if (table.size >= 75000) table.clear();
    table.set(key, best - state.board[6]);
    return best;
  }
  function endgame(state) {
    if (!validGame(state) || state.over || remaining(state) > 8) return null;
    const options = legalMoves(state).map(pit => {
      const score = solve(sow(state, pit).state);
      return {pit, score: state.turn ? TOTAL - score : score};
    });
    return options.sort((a,b) => b.score - a.score);
  }

  function chooseMove(state, level = 'normal', random = Math.random) {
    if (!validGame(state)) throw new TypeError('Invalid game');
    if (!LEVELS.includes(level)) throw new RangeError('Invalid difficulty');
    const moves = legalMoves(state);
    if (!moves.length) return null;
    if (level === 'easy') {
      const roll = Number(random());
      return moves[Math.min(moves.length - 1, Math.max(0, Math.floor((Number.isFinite(roll) ? roll : 0) * moves.length)))];
    }
    const player = state.turn;
    if (level === 'master' && remaining(state) <= 8) return endgame(state)[0].pit;
    const depth = level === 'master' ? 10 : level === 'hard' ? 7 : 3;
    const budget = level === 'master' ? 22000 : level === 'hard' ? 18000 : 1600;
    let nodes = 0;
    function search(position, remaining, alpha, beta) {
      if (position.over || remaining === 0 || nodes >= budget) return evaluate(position, player);
      nodes++;
      const maximizing = position.turn === player;
      const candidates = legalMoves(position).map(pit => sow(position, pit).state)
        .sort((a, b) => maximizing ? evaluate(b, player) - evaluate(a, player) : evaluate(a, player) - evaluate(b, player));
      let best = maximizing ? -Infinity : Infinity;
      for (const next of candidates) {
        // Turn comes from the rule engine, so a repeat turn keeps the same side.
        const score = search(next, remaining - 1, alpha, beta);
        best = maximizing ? Math.max(best, score) : Math.min(best, score);
        if (maximizing) alpha = Math.max(alpha, best); else beta = Math.min(beta, best);
        if (alpha >= beta) break;
      }
      return best;
    }
    let selected = moves[0], best = -Infinity;
    // Stable move order and node budget make stronger levels reproducible.
    // Retain the last fully searched iteration, never compare incomplete branches.
    for (let d = Math.min(depth,5); d <= depth; d++) {
      best = -Infinity;
      let pick = selected;
      for (const pit of moves) {
        const score = search(sow(state, pit).state, d - 1, best, Infinity);
        if (score > best) { best = score; pick = pit; }
        if (nodes >= budget) return selected;
      }
      selected = pick;
      moves.sort((a,b) => Number(b === pick) - Number(a === pick));
    }
    return selected;
  }

  // Base-36 cell counts in board order. First 16 are lessons, then 365
  // distinct daily positions sampled from complete games (see UPGRADE.md).
  const deck = `
    000021m100000m 000301l000100m 000311k000102k 000221l002100j 010100m000200m 200110j000400l 021010i011002m
    111100k110101k 000011l200000n 320011i100000m 010301k200000l 101022k101000k 000312k000011k 211010k000110l
    100202n100000j 111000m030000k 002022k001001k 100103l000100l 100013l000010l 000303k000001l 000014l000001l
    102000j000022m 100005h000020n 012040i001000m 100100m100001m 010100m010001m 101000m020020k 100100m001120k
    005001l010001j 101100j000022m 000013n020110h 000023m001100j 010103l210000j 000013m000001l 151000k000100k
    010202l010020j 010010m021000l 000210l000012l 100010n000011l 200100l000201l 000011n011001k 000103n000020j
    121100k020000l 100200k110000n 100010m001000n 001030l000020l 000111j100130l 300002l010010k 011100m020001k
    010200m001101k 100200m002010k 100010l000030m 001040j001002l 000011n301100i 300002m110010i 003010m011000k
    000102n010100k 110103l010001j 400110k010100k 100110l101002k 110012l001000l 020012l000100l 320010j100000m
    400110j000011l 131100j001001l 203100k010000l 000032n000003h 004020k000011k 111010j020001m 110110j001101m
    301000m111010i 110010l500000j 201010m021000j 010010m020000m 000121m001011j 100001k100005k 000011n000100m
    200002m004000i 011000n010021j 000402l000101j 000011n110011j 001100m001103j 010100j000213l 110100m000010m
    020031k020000k 010400k110001k 010011l201000l 010200l010001m 011003l000102j 002003l000012j 100113l000010k
    112000j020002l 122000j020000m 010030k000120l 310010k000100m 002210j110000m 002020l001000m 000011m100001m
    120100n002000j 100010n000100m 000102m010011k 020010n002000k 002200j210000m 004002j000100m 000113k000100m
    000104k000010m 000102k130000l 000011m120210i 010131k011000k 030011i200000n 010410j020000l 000011n100010l
    111103h010000n 002010m110110j 001002k004000l 020020m100011j 100030m001000l 000011n000010m 020040j000002l
    011000m010030k 010002n000100l 200003n021000h 102020m020000j 020400j010000m 020011k101000m 020010l101000m
    100010m020020k 001200l110001l 200102i001100n 010102k000100n 002102k003000k 002012k000111k 000012n110300h
    100112m000201i 120000k102000m 500200m000010i 110000n000011l 020004n002000h 101002j011000n 100002l001000n
    001300j010002m 000022n000001k 001010m013011i 000012n010010k 120100m110000k 010012l200000l 010010m011100l
    010110l000200m 000110m301001j 100013k000100m 102010l100001l 000011n000011l 000023m000010k 111002l000101k
    102000m001110k 100110m001020k 200010n002011i 100020m100000m 101000n001000m 003002l000300j 110300j200100l
    010600l000010j 010011m110110j 120100k010000n 000011n000123h 010120k003000l 010100m003000l 110201j021000l
    100012l001000m 100014m110000i 010014m101000i 010005m100100i 100010m010202j 110010m010200k 002200i010003m
    100002n040000i 013000m001000l 012010k001012k 010010m000103k 300120k101000k 011200k001000n 010110k000300m
    010022k020000l 020003k000101l 020300k030000k 000021m001011k 111200k010000m 112000j310000l 000202m013000i
    101212j010000l 010100m010002l 300010j010003l 010222k100000k 020100m020001k 211100k120000k 102100k000211k
    210012k000010l 100060k000001k 010004l000101k 001042j000010l 120000l400001j 010102k020020k 110000m000102l
    000011n001104h 000024m000011i 100211k102000k 000221k001001l 300010k011000m 011010m001000m 201000k020000n
    200100k001100n 011100m400001i 131010i100000n 200002j100102l 010002l010002l 101002l010000m 011002l001000m
    003112h100000n 020030j002010l 102000m110111i 010202k000300k 000112n100010j 100110j300020l 001300l010000m
    001002m001000m 001200m013010i 101100l021100k 011100l020200k 000011m101001l 000111l111020j 100113l011000j
    010113l002000j 010110m022000j 000111n220100h 000012n012200h 121100l300000j 011010l001030k 000202l000001m
    100100m120003i 101030k000100m 000011n111020i 102000k012000m 100100m000110m 110200k200000m 610000m000010i
    102010j000220l 021100m000120j 000102l000302j 011004m001000j 011000n022000j 110014k000100k 200004j000011l
    000011n000101l 100010n002103h 001003k002000m 010003n001200i 001300n010012h 002020m000200k 000111n100100k
    000201n002010j 240000k000010l 111000m102002i 100200l000010n 100002n020003h 000013n021001h 002011m110020i
    001004m000001k 000013n000100k 210100l121000j 000011l400001k 011014i100000m 001010m002000m 001004m010000k
    020400n010001h 100003l100000m 101002k000012l 001003m000010l 000103m000001l 000303l001010j 022000k010030k
    000112j000013l 110103j000010m 112210k001000k 010022k200000l 000501l000110j 000011n110020j 000011n001000m
    020010j101003l 111010l100000m 111020k100100l 003200m010001j 003011m001001j 000122m000101j 000120n100011j
    000102n010010k 000032n000001j 000120m001100l 000011n000200l 020002k002000m 120000m002001k 102000m001210j
    110110l002020j 101110l000110l 011000j001005l 100120l210001j 020040m000101i 300200k200100k 300010n000010k
    000111n101110i 111000m001310i 011010m040100i 200013j010010l 101000m200011k 210000m000111k 000111l100010m
    000110l001040k 000201m100301i 010102m020001j 131100j100010l 102200j000010n 120200m020100i 101103k200000k
    023010k011000k 004010m001000k 000021m001400i 011002l002010k 002002l000120k 004010j100100m 111110i300000m
    000240l002000j 000201m103000j 102000i040000n 202100k000110l 001010l201110k 201010m000010l 202210j001000l
    010001k010003m 200003n000002i 122020k100000k 300012l000010k 010100j040001m 030003k100100k 110100l011020k
    001200l010010m 001010m010001m 100102l000201k 100012l000012k 000033m000100j 110110i001102m 111000n001001k
    000104k000011l 200202h020000n 111110l010001k 410000m000010k 100100n001100l 100010n000200l 002210k001020k
    020110l002101j 000021m000121j 101110l210001j 001102l001101k 001010m100011l 000110m100002l 000430k001000k
    200002n040000h 020005h001000n 110010j000113l 110102k010000m 100001l000014k 000022n000012i 012002k010000m
    001002n102010i 030002l020001j 000231k000010l 210000m202010i 220010k011100k 021002m002100i 001201l300010j
    001012l300001j 001010m011110k 010032k200000k
  `.trim().split(/\s+/);
  const lessonCount = 16;
  const study = m => m.mode === 'study' || m.mode === 'daily';
  const seasonLayouts = [[4,4,4,4,4,4], [2,6,3,5,6,2], [8,1,5,2,7,1]];
  function opening(m) {
    const game = createGame((m.round - 1) % 2);
    if (study(m)) {
      const id = m.mode === 'daily' ? lessonCount + m.index % 365 : m.index;
      game.board = Array.from(deck[id], c => parseInt(c, 36));
    } else if (m.mode === 'season') {
      const row = seasonLayouts[Math.floor((m.round - 1) / 2)];
      game.board = [...row,0,...row,0];
    }
    return game;
  }
  function challenge(mode, index) {
    if (!study({mode}) || !Number.isInteger(index) || index < 0 || index >= (mode === 'daily' ? 1000000 : lessonCount)) throw new RangeError('Invalid study');
    const m = { ...createMatch('single', 'master'), mode, index };
    m.game = opening(m);
    m.target = endgame(m.game)[0].score;
    return m;
  }
  function replay(match) {
    if (!match.record) return [{state: match.game}];
    const frames = [{state: match.record.start}];
    for (const pit of match.record.pits) frames.push(sow(frames.at(-1).state, pit));
    return frames;
  }

  // Private variation timeline. Scrubbing and replacing a continuation never
  // changes the original match, its move history or the tournament score.
  function variation(origin) {
    const frames = [{ state: copy(origin) }];
    let index = 0;
    return {
      frames,
      get index() { return index; },
      at() { return frames[index]; },
      seek(i) { if(Number.isInteger(i)) index = Math.max(0, Math.min(i, frames.length - 1)); },
      play(pit) {
        const g = frames[index].state;
        if (!legalMoves(g).includes(pit)) return false;
        frames.splice(++index, frames.length, sow(g, pit));
        return true;
      }
    };
  }
  function createMatch(mode = 'series', level = 'normal') {
    if (!['single', 'series', 'season'].includes(mode) || !LEVELS.includes(level)) throw new RangeError('Invalid match options');
    return { version: 1, mode, level, round: 1, results: [], game: createGame(), history: [] };
  }
  function roundResult(game) { return { winner: game.winner, stores: [game.board[6], game.board[13]], moves: game.moves }; }
  function play(match, pit) {
    const result = sow(match.game, pit);
    const previous = match.record || { start: copy(match.game), pits: [] };
    const record = {start: previous.start, pits: [...previous.pits, pit]};
    const history = match.game.turn === 0 || match.mode === 'season' ? [...match.history, copy(match.game)].slice(-120) : match.history.slice();
    return { match: { ...match, game: result.state, history, record }, event: result.event };
  }
  function undo(match) {
    if (!match.history.length) return null;
    const game = copy(match.history.at(-1)), prior = { ...match, game, history: match.history.slice(0, -1) };
    if (match.record && match.record.start.moves < game.moves)
      prior.record = {start:match.record.start, pits:match.record.pits.slice(0,game.moves-match.record.start.moves)};
    else delete prior.record;
    return prior;
  }
  const totalRounds = match => match.mode === 'series' ? 3 : match.mode === 'season' ? 6 : 1;
  const complete = match => match.game.over && match.round === totalRounds(match);
  function nextRound(match) {
    if (!match.game.over || complete(match)) throw new RangeError('Next round unavailable');
    return { ...match, round: match.round + 1, results: [...match.results, roundResult(match.game)],
      game: opening({...match,round:match.round+1}), record: undefined, history: [] };
  }
  function restartRound(match) {
    const fresh = { ...match, game: opening(match), history: [] };
    delete fresh.record;
    delete fresh.assisted;
    return fresh;
  }
  function standings(match) {
    const results = match.results.concat(match.game.over ? [roundResult(match.game)] : []);
    const points = [0, 0], seeds = [0, 0];
    for (const result of results) {
      if (result.winner === 2) { points[0]++; points[1]++; } else points[result.winner] += 2;
      seeds[0] += result.stores[0]; seeds[1] += result.stores[1];
    }
    const champion = points[0] === points[1] ? 2 : points[0] > points[1] ? 0 : 1;
    return { points, seeds, champion, results };
  }

  function restore(serialized) {
    try {
      if (typeof serialized !== 'string' || serialized.length > 120000) return null;
      const m = JSON.parse(serialized);
      if (!m || m.version !== 1 || !['single', 'series', 'season', 'study', 'daily'].includes(m.mode) || !LEVELS.includes(m.level) ||
        !Number.isInteger(m.round) || m.round < 1 || m.round > totalRounds(m) ||
        !validGame(m.game) || !Array.isArray(m.results) || m.results.length !== m.round - 1 ||
        !Array.isArray(m.history) || m.history.length > 120) return null;
      for (const r of m.results) {
        if (!r || !Array.isArray(r.stores) || r.stores.length !== 2 ||
          !r.stores.every(n => Number.isInteger(n) && n >= 0 && n <= TOTAL) || r.stores[0] + r.stores[1] !== TOTAL ||
          r.winner !== (r.stores[0] === r.stores[1] ? 2 : r.stores[0] > r.stores[1] ? 0 : 1) ||
          !Number.isSafeInteger(r.moves) || r.moves < 1 || r.moves > 10000) return null;
      }
      let previous = -1;
      for (const state of m.history) {
        if (!validGame(state) || state.over || (state.turn !== 0 && m.mode !== 'season') || state.moves <= previous || state.moves >= m.game.moves) return null;
        previous = state.moves;
      }
      const restored = { version: 1, mode: m.mode, level: m.level, round: m.round,
        results: m.results.map(r => ({ winner: r.winner, stores: r.stores.slice(), moves: r.moves })),
        game: copy(m.game), history: m.history.map(copy) };
      const same = (a,b) => JSON.stringify(copy(a)) === JSON.stringify(copy(b));
      if (study(m)) {
        const fresh = challenge(m.mode, m.index);
        if (m.target !== fresh.target || m.level !== 'master' || !same(fresh.game, m.record?.start || m.game)) return null;
        restored.target = m.target;
        restored.index = m.index;
        if (m.assisted === true) restored.assisted = true;
      }
      if (m.record !== undefined) {
        if (!validGame(m.record.start) || !Array.isArray(m.record.pits) || !m.record.pits.length || m.record.pits.length > 1000) return null;
        const frames = replay(m);
        if (!same(frames.at(-1).state, m.game)) return null;
        for (const s of m.history) {
          if (s.moves >= m.record.start.moves && !same(frames[s.moves-m.record.start.moves].state,s)) return null;
        }
        restored.record = { start: copy(m.record.start), pits: m.record.pits.slice() };
      }
      if (study(m) || m.mode === 'season') {
        if (!same(opening(restored), restored.record?.start || restored.game)) return null;
        const expected = replay(restored).slice(0,-1).filter(f => m.mode === 'season' || f.state.turn === 0).slice(-120);
        if (expected.length !== m.history.length || expected.some((f,i) => !same(f.state,m.history[i]))) return null;
      }
      return restored;
    } catch { return null; }
  }
  return Object.freeze({ TOTAL, LEVELS, own, store, side, createGame, validGame, legalMoves, sow, seededRandom,
    challenge, study, lessonCount, replay, variation, endgame, chooseMove, createMatch, play, undo, nextRound, restartRound, totalRounds, complete, standings, restore });
});
