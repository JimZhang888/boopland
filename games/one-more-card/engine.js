(() => {
  'use strict';

  const cards = Object.freeze({
    coin: { copies: 4, points: 2 },
    vase: { copies: 3, points: 4 },
    gem: { copies: 2, points: 7 },
    snake: { copies: 2, points: 0, trap: true },
    rock: { copies: 2, points: 0, trap: true },
    sand: { copies: 2, points: 0, trap: true }
  });
  const catalogue = { ...cards, lamp: { copies: 1, points: 0 }, feather: { copies: 1, points: 0 } };
  const trails = [
    { id: 'clear', seed: 141, count: 2, score: 60 },
    { id: 'trio', seed: 580, count: 3, score: 90 },
    { id: 'steady', seed: 874, count: 5, score: 105 },
    { id: 'flare', seed: 337, count: 2, score: 115 },
    { id: 'rescue', seed: 613, count: 3, score: 120 },
    { id: 'crown', seed: 953, count: 3, score: 140 }
  ];
  const modes = ['duel', 'classic', ...trails.map(x => x.id)];
  const personas = ['careful', 'hunter', 'daring', 'reader', 'final'];
  const legalSeed = n => Number.isInteger(n) && n >= 1 && n <= 99999999;
  const sum = rows => rows.reduce((s, r) => s + r.earned, 0);
  const number = (deck, k) => deck.reduce((n, x) => n + (x === k), 0);

  function generator(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let z = Math.imul(seed ^ seed >>> 15, 1 | seed);
      z = (z + Math.imul(z ^ z >>> 7, 61 | z)) ^ z;
      return ((z ^ z >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(pile, random) {
    for (let end = pile.length - 1; end > 0; end--) {
      const pick = Math.floor(random() * (end + 1));
      [pile[end], pile[pick]] = [pile[pick], pile[end]];
    }
    return pile;
  }
  function deal(random, special) {
    const stock = Object.keys(cards).flatMap(k => Array(cards[k].copies).fill(k));
    const ten = shuffle(stock, random).slice(0, 10);
    return special ? shuffle([...ten, 'lamp', 'feather'], random) : ten;
  }

  // A bottom card stays in the visible inventory but outside the unknown sample.
  function busts(s, k) {
    return !!catalogue[k].trap && s.drawn.includes(k) && !s.guard;
  }
  function chances(s) {
    if (s.outcome) return [];
    if (s.top.length) return [s.top[0]];
    const list = Object.keys(s.remaining).flatMap(k =>
      Array(s.remaining[k] - (s.bottom === k ? 1 : 0)).fill(k));
    return list.length ? list : [s.bottom];
  }
  function metrics(s) {
    const options = chances(s);
    const danger = options.filter(k => busts(s, k)).length;
    const reward = options.reduce((v, k) => v + catalogue[k].points * s.mult, 0);
    const pool = options.length;
    return { danger, pool, risk: pool ? danger / pool : 0,
      delta: pool ? (reward - danger * (s.pot - s.floor)) / pool : 0 };
  }

  function table(special, energy = 3) {
    let s, pile;
    const rows = [];
    function start(deck) {
      pile = deck.slice();
      s = { drawn: [], pot: 0, left: pile.length, energy: special ? energy : 0,
        remaining: Object.fromEntries(Object.keys(special ? catalogue : cards).map(k => [k, number(pile,k)])),
        outcome: null, guard: false, savedByFeather: false, mult: 1, high: 1, gain: 0,
        floor: 0, top: [], bottom: null, scouted: false, moves: [] };
    }
    function finish(reason, previous) {
      const earned = reason === 'bust' ? s.floor : s.pot;
      s.outcome = { reason, earned, lost: s.pot - earned };
      // Hindsight belongs to the closed round only. Never expose it in live odds.
      const extra = reason === 'bank' ? {
        card: pile[0],
        delta: busts(s, pile[0]) ? s.floor - s.pot : catalogue[pile[0]].points * s.mult
      } : null;
      rows.push({ ...s.outcome, ...previous, drawn: s.drawn.slice(), floor: s.floor,
        extra,
        savedByFeather: s.savedByFeather, high: s.high, moves: s.moves.slice(),
        trio: ['coin','vase','gem'].every(k => s.drawn.includes(k)) });
      s.pot = 0;
    }
    function play(move) {
      if (s.outcome) return false;
      if (move === 'scout' && s.energy && !s.scouted && s.left >= 2) {
        s.energy = --energy;
        s.top = pile.slice(0, 2);
        s.scouted = true;
      } else if (move === 'bury' && s.top.length === 2) {
        s.bottom = pile.shift();
        pile.push(s.bottom);
        s.top.shift();
      } else if (move === 'seal' && s.energy && !s.floor && s.pot > 2 && s.left) {
        s.energy = --energy;
        s.floor = s.pot -= 2;
      } else if (move === 'bank') {
        finish('bank', metrics(s));
      } else if (move === 'flip' || (move === 'dig' && s.bottom)) {
        // A scouted card can be taken directly from the reserve. This draw
        // is certain, and consumes neither the known top nor another tool.
        const reserve = move === 'dig';
        const before = reserve ? metrics({ ...s, top:[s.bottom] }) : metrics(s);
        const k = reserve ? pile.pop() : pile.shift();
        if (reserve) s.bottom = null;
        else s.top.shift();
        if (!pile.length) s.bottom = null;
        const fatal = busts(s, k);
        const trap = catalogue[k].trap;
        s.gain = catalogue[k].points * s.mult;
        s.pot += s.gain;
        if (s.gain) {
          s.high = Math.max(s.high, s.mult);
          s.mult = 1;
        } else if (k === 'feather') {
          s.guard = true;
        } else if (k === 'lamp') {
          s.mult = 2;
        } else if (trap && !fatal) {
          if (s.drawn.includes(k)) {
            s.guard = false;
            s.savedByFeather = true;
          }
          if (s.mult > 1) s.mult = Math.min(4, s.mult + 1);
        }
        s.drawn.push(k);
        s.remaining[k]--;
        s.left--;
        if (fatal || !s.left) finish(fatal ? 'bust' : 'empty', before);
      } else return false;
      if (move !== 'bank') s.moves.push(move);
      // Include the final flip in the audit trail.
      if (s.outcome) rows.at(-1).moves = s.moves.slice();
      return true;
    }
    function view() {
      return { ...s, ...metrics(s), remaining: { ...s.remaining }, drawn: s.drawn.slice(),
        moves: s.moves.slice(), top: s.top.slice(), outcome: s.outcome && { ...s.outcome } };
    }
    return { start, play, rows, view };
  }

  // The fox only sees the same public counts and skill reveals as the player.
  function strategy(s, round, gap) {
    const [care, target] = [[1.55,12], [1.1,18], [.65,25], [1,15],
      gap > 0 ? [.65, Math.max(14, gap + 1)] : [1.45,12]][round - 1];
    const [a, b] = s.top;
    if (b && !busts(s,b) && (busts(s,a) || (s.mult > 1 && catalogue[a].points &&
      (catalogue[b].points > catalogue[a].points || catalogue[b].trap)))) return 'bury';
    if (a) return busts(s,a) && s.pot ? 'bank' : 'flip';
    if (!s.risk || !s.pot) return 'flip';
    const exposure = s.pot - s.floor;
    const value = s.delta + (1 - care) * s.risk * exposure;
    const chase = round === 5 && s.pot <= gap;
    const near = s.pot >= target;
    if (s.energy && !s.scouted && s.left > 1 && exposure >= 7 &&
        (s.mult > 1 || (value < 1.25 && !near) || chase)) return 'scout';
    if (s.energy && !s.floor && exposure >= 10 && (s.mult > 1 || chase || !near && value < 0)
        && s.risk < 1) return 'seal';
    return value >= 0 || chase && s.risk < 1 || s.mult > 1 && !near && s.risk < .3 ? 'flip' : 'bank';
  }

  function qualifies(mode, row, rival) {
    if (!row || row.reason === 'bust') return false;
    switch (mode) {
      case 'clear': return row.reason === 'empty';
      case 'trio': return row.trio;
      case 'steady': return row.earned >= 10;
      case 'flare': return row.high >= 3;
      case 'rescue': return row.savedByFeather;
      case 'crown': return row.earned > rival.earned;
      default: return false;
    }
  }
  function createRun(seed, mode = 'duel', legacyRandom) {
    const trail = trails.find(x => x.id === mode);
    if (!modes.includes(mode) || !legalSeed(seed) || trail && trail.seed !== seed) throw RangeError('seed/mode');
    const random = legacyRandom || generator(seed);
    const special = mode !== 'classic';
    const user = table(special), rival = table(special), history = [];
    function begin() {
      const deck = deal(random, special);
      user.start(deck);
      if (special) rival.start(deck);
    }
    function play(move) {
      const n = user.rows.length;
      if (move === 'next') {
        if (!user.view().outcome || n >= 5) return false;
        begin();
      } else {
        if (!user.play(move)) return false;
        if (special && user.rows.length > n) {
          // This round's result stays hidden from the opponent until both finish.
          const gap = sum(user.rows.slice(0,n)) - sum(rival.rows);
          while (rival.rows.length === n) {
            if (!rival.play(strategy(rival.view(), n + 1, gap))) throw Error('illegal move');
          }
        }
      }
      history.push(move);
      return true;
    }
    const copy = r => ({ ...r, extra: r.extra && { ...r.extra }, drawn: r.drawn.slice(), moves: r.moves.slice() });
    function view() {
      const s = user.view(), total = sum(user.rows), opponent = sum(rival.rows);
      const rounds = user.rows.map((r,i) => ({ ...copy(r), rival: special ? copy(rival.rows[i]) : null,
        mark: qualifies(mode,r,rival.rows[i]) }));
      const marks = rounds.filter(r => r.mark).length;
      // Only goals already met by banking now can be previewed. Fox's hand is private.
      const ready = !s.outcome && mode !== 'crown' && qualifies(mode, {
        reason: 'bank', earned: s.pot, savedByFeather: s.savedByFeather, high: s.high,
        trio: ['coin','vase','gem'].every(k => s.drawn.includes(k))
      });
      const complete = rounds.length === 5;
      const goal = trail ? total >= trail.score && marks >= trail.count : total > opponent;
      const result = !complete || !special ? null : goal ? 'win' : !trail && total === opponent ? 'tie' : 'lose';
      return { ...s, seed, mode, special, round: rounds.length + (s.outcome ? 0 : 1),
        total, opponent, rounds, complete, marks, result, trail, ready };
    }
    begin();
    return { view, play, save: () => ({ version: 1, seed, mode, history: history.slice() }) };
  }
  function restore(data) {
    if (!modes.includes(data?.mode) || data?.version !== 1 || !Array.isArray(data.history) || data.history.length > 80) throw Error('save');
    const game = createRun(data.seed, data.mode);
    for (const move of data.history) if (!game.play(move)) throw Error('history');
    return game;
  }
  // Original ten-card API and outcome shape for classic games.
  function createGame(random = Math.random) {
    const game = createRun(1, 'classic', random);
    return { flip: () => game.play('flip'), bank: () => game.play('bank'), next: () => game.play('next'),
      view() {
        const s = game.view();
        s.rounds = s.rounds.map(({ reason, earned, lost }) => ({ reason, earned, lost }));
        return s;
      } };
  }
  const api = { cards, catalogue, modes, personas, trails, createGame, createRun, restore,
    legalSeed, metrics, busts, strategy, deal, generator, table, qualifies };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.OneMoreCard = api;
})();
