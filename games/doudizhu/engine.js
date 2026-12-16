(function (root) {
  'use strict';
  const rank = id => id < 52 ? Math.floor(id / 4) + 3 : id - 36;
  const sort = cards => cards.slice().sort((a, b) => rank(b) - rank(a) || a - b);
  const validCards = cards => Array.isArray(cards) && cards.length > 0 && cards.length <= 20 && new Set(cards).size === cards.length && cards.every(id => Number.isInteger(id) && id >= 0 && id < 54);
  function groups(cards) {
    const map = new Map();
    for (const id of cards) { const r = rank(id); if (!map.has(r)) map.set(r, []); map.get(r).push(id); }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }
  const consecutive = ranks => ranks.at(-1) < 15 && ranks.every((r, i) => !i || r === ranks[i - 1] + 1);
  function classify(cards) {
    if (!validCards(cards)) return null;
    const g = groups(cards), n = cards.length, ranks = g.map(([r]) => r);
    const make = (type, main, chain = 1) => ({ type, main, chain, size: n });
    if (n === 1) return make('single', ranks[0]);
    if (n === 2 && ranks[0] === 16 && ranks[1] === 17) return make('rocket', 17);
    if (g.length === 1) return make(n === 2 ? 'pair' : n === 3 ? 'triple' : 'bomb', ranks[0]);
    const triple = g.find(([, ids]) => ids.length === 3);
    if (n === 4 && triple) return make('tripleSingle', triple[0]);
    if (n === 5 && triple && g.length === 2) return make('triplePair', triple[0]);
    if (n >= 5 && g.every(([, ids]) => ids.length === 1) && consecutive(ranks)) return make('straight', ranks.at(-1), n);
    if (n >= 6 && n % 2 === 0 && g.every(([, ids]) => ids.length === 2) && consecutive(ranks)) return make('pairRun', ranks.at(-1), n / 2);
    if (n >= 6 && n % 3 === 0 && g.every(([, ids]) => ids.length === 3) && consecutive(ranks)) return make('airplane', ranks.at(-1), n / 3);
    const four = g.find(([, ids]) => ids.length === 4);
    if (n === 6 && four) return make('fourSingle', four[0]);
    if (n === 8 && four && g.length === 3 && g.filter(([r]) => r !== four[0]).every(([, ids]) => ids.length === 2)) return make('fourPair', four[0]);
    // Wings cannot reuse a body rank; single wings may form pairs, but not triples.
    for (const [unit, type] of [[4, 'airplaneSingle'], [5, 'airplanePair']]) {
      const length = n / unit;
      if (!Number.isInteger(length) || length < 2) continue;
      for (let high = 14; high >= length + 2; high--) {
        const core = g.filter(([r, ids]) => r > high - length && r <= high && ids.length === 3);
        if (core.length !== length) continue;
        const wings = g.filter(([r]) => r <= high - length || r > high);
        if (unit === 4 && wings.every(([, ids]) => ids.length <= 2)) return make(type, high, length);
        if (unit === 5 && wings.length === length && wings.every(([, ids]) => ids.length === 2)) return make(type, high, length);
      }
    }
    return null;
  }
  function beats(play, previous) {
    if (!play) return false;
    if (!previous) return true;
    if (previous.type === 'rocket') return false;
    if (play.type === 'rocket') return true;
    if (play.type === 'bomb' && previous.type !== 'bomb') return true;
    return play.type === previous.type && play.size === previous.size && play.chain === previous.chain && play.main > previous.main;
  }
  function combinations(items, amount, visit, start = 0, chosen = []) {
    if (!amount) { visit(chosen); return; }
    for (let i = start; i <= items.length - amount; i++) combinations(items, amount - 1, visit, i + 1, [...chosen, items[i]]);
  }
  function moves(hand, previous = null) {
    const g = groups(hand), map = new Map(g), result = [], seen = new Set();
    const add = cards => {
      const shape = classify(cards);
      if (!beats(shape, previous)) return;
      const key = groups(cards).map(([r, ids]) => `${r}:${ids.length}`).join(',');
      if (seen.has(key)) return;
      seen.add(key); result.push({ cards: sort(cards), ...shape });
    };
    const wings = (core, count, paired) => {
      const excluded = new Set(core.map(rank));
      const rest = g.filter(([r]) => !excluded.has(r));
      if (paired) combinations(rest.filter(([, ids]) => ids.length >= 2), count, choice => add([...core, ...choice.flatMap(([, ids]) => ids.slice(0, 2))]));
      else {
        const choose = (index, left, picked) => {
          if (!left) { add([...core, ...picked]); return; }
          if (index === rest.length) return;
          const ids = rest[index][1];
          for (let take = 0; take <= Math.min(2, ids.length, left); take++) choose(index + 1, left - take, [...picked, ...ids.slice(0, take)]);
        };
        choose(0, count, []);
      }
    };
    for (const [r, ids] of g) {
      for (let amount = 1; amount <= ids.length; amount++) add(ids.slice(0, amount));
      if (ids.length >= 3) {
        for (const [other, more] of g) if (r !== other) {
          add([...ids.slice(0, 3), more[0]]);
          if (more.length >= 2) add([...ids.slice(0, 3), ...more.slice(0, 2)]);
        }
      }
      if (ids.length === 4) { wings(ids, 2, false); wings(ids, 2, true); }
    }
    if (map.has(16) && map.has(17)) add([52, 53]);
    for (const [copies, min] of [[1, 5], [2, 3], [3, 2]]) {
      for (let low = 3; low <= 14; low++) {
        const core = [];
        for (let high = low; high <= 14 && (map.get(high)?.length || 0) >= copies; high++) {
          core.push(...map.get(high).slice(0, copies));
          const length = high - low + 1;
          if (length < min) continue;
          add(core);
          if (copies === 3) { wings(core, length, false); wings(core, length, true); }
        }
      }
    }
    return result;
  }
  function newGame(seed = Date.now() >>> 0, first = seed % 3) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff || !Number.isInteger(first) || first < 0 || first > 2) throw new TypeError('Invalid deal');
    let random = seed || 0x6d2b79f5;
    const deck = Array.from({ length: 54 }, (_, id) => id);
    for (let i = 53; i > 0; i--) {
      random ^= random << 13; random ^= random >>> 17; random ^= random << 5;
      const j = Math.floor((random >>> 0) / 4294967296 * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return { seed, first, phase: 'bidding', hands: [sort(deck.slice(0, 17)), sort(deck.slice(17, 34)), sort(deck.slice(34, 51))], bottom: deck.slice(51), played: [], turn: first, landlord: null, highBid: 0, bidder: null, bids: [null, null, null], bidCount: 0, trick: null, passes: 0, bombs: 0, playCounts: [0, 0, 0], last: [null, null, null], winner: null, spring: false, scores: null, history: [] };
  }
  function bid(state, player, value) {
    if (state.phase !== 'bidding' || player !== state.turn || !Number.isInteger(value) || value < 0 || value > 3 || (value && value <= state.highBid)) return false;
    state.bids[player] = value; state.bidCount++; state.last[player] = { bid: value };
    state.history.push({ kind: 'bid', player, value });
    if (value) { state.highBid = value; state.bidder = player; }
    if (value === 3 || state.bidCount === 3) {
      if (!state.highBid) { state.phase = 'redeal'; return true; }
      state.landlord = state.bidder;
      state.hands[state.landlord] = sort([...state.hands[state.landlord], ...state.bottom]);
      state.turn = state.landlord; state.phase = 'playing'; state.last = [null, null, null];
    } else state.turn = (player + 1) % 3;
    return true;
  }
  function play(state, player, cards) {
    if (state.phase !== 'playing' || player !== state.turn || !Array.isArray(cards)) return false;
    if (!cards.length) {
      if (!state.trick || state.trick.player === player) return false;
      state.last[player] = { pass: true }; state.passes++;
      state.history.push({ kind: 'play', player, cards: [] });
      state.turn = (player + 1) % 3;
      if (state.passes === 2) { state.turn = state.trick.player; state.trick = null; state.passes = 0; state.last = [null, null, null]; }
      return true;
    }
    const shape = classify(cards);
    if (!beats(shape, state.trick) || !cards.every(id => state.hands[player].includes(id))) return false;
    state.hands[player] = state.hands[player].filter(id => !cards.includes(id));
    state.played.push(...cards); state.playCounts[player]++;
    state.trick = { ...shape, cards: sort(cards), player }; state.last[player] = state.trick;
    state.passes = 0;
    if (shape.type === 'bomb' || shape.type === 'rocket') state.bombs++;
    state.history.push({ kind: 'play', player, cards: cards.slice() });
    if (!state.hands[player].length) {
      state.phase = 'finished'; state.winner = player;
      const landlordWon = player === state.landlord;
      state.spring = landlordWon ? state.playCounts.every((count, i) => i === state.landlord || count === 0) : state.playCounts[state.landlord] === 1;
      const unit = state.highBid * 2 ** (state.bombs + Number(state.spring));
      state.scores = state.hands.map((_, i) => (i === state.landlord ? 2 : -1) * (landlordWon ? 1 : -1) * unit);
    } else state.turn = (player + 1) % 3;
    return true;
  }
  function orderedMoves(hand, previous = null, urgent = false) {
    const original = new Map(groups(hand));
    const weight = move => {
      if (move.cards.length === hand.length) return -10000;
      let cost = -move.cards.length * 7 + move.main * .45;
      if (move.type === 'bomb' || move.type === 'rocket') cost += previous ? 45 : 65;
      for (const [r, ids] of groups(move.cards)) {
        const count = original.get(r).length;
        if (count === 4 && ids.length < 4) cost += 24;
        else if (count > ids.length) cost += (count - ids.length) * 3;
        if (r >= 15) cost += ids.length * 4;
      }
      if (urgent && move.type === 'single') cost -= move.main * 3;
      return cost;
    };
    return moves(hand, previous).sort((a, b) => weight(a) - weight(b) || a.main - b.main);
  }
  function restore(saved) {
    if (!saved || saved.version !== 1 || !Number.isInteger(saved.seed) || !Number.isInteger(saved.first) || !Array.isArray(saved.history) || saved.history.length > 500) return null;
    try {
      const state = newGame(saved.seed, saved.first);
      for (const step of saved.history) {
        if (!step || !(step.kind === 'bid' ? bid(state, step.player, step.value) : step.kind === 'play' && play(state, step.player, step.cards))) return null;
      }
      return state;
    } catch { return null; }
  }
  // This is the only boundary between a closed table and a playing policy.
  function view(state, player = state.turn) {
    return {
      player, landlord: state.landlord, hand: state.hands[player].slice(),
      counts: state.hands.map(h => h.length), played: state.played.slice(),
      trick: state.trick && { ...state.trick, cards: state.trick.cards.slice() }
    };
  }

  // A suit-independent exact cover. Pin one remaining rank in each subproblem.
  // Taking a card can never introduce a rank pattern absent from the full hand.
  const code = cards => cards.reduce((sum, id) => sum + 5 ** (rank(id) - 3), 0);
  function partition(hand, options) {
    const counts = Array(18).fill(0), lists = counts.map(() => []);
    hand.forEach(id => counts[rank(id)]++);
    const patterns = options.map(m => ({
      value:code(m.cards), needs:groups(m.cards).map(([r, ids]) => [r, ids.length]), size:m.size
    })).sort((a,b) => b.size - a.size);
    for (const p of patterns) for (const [r] of p.needs) lists[r].push(p);
    const order = groups(hand).map(([r]) => r).sort((a,b) => lists[a].length - lists[b].length);
    const memo = new Map([[0, 0]]);
    function search(key) {
      if (memo.has(key)) return memo.get(key);
      const pivot = order.find(r => counts[r]);
      let best = 21;
      outer: for (const p of lists[pivot]) {
        for (const [r,n] of p.needs) if (counts[r] < n) continue outer;
        for (const [r,n] of p.needs) counts[r] -= n;
        best = Math.min(best, 1 + search(key - p.value));
        for (const [r,n] of p.needs) counts[r] += n;
        if (best === 1) break;
      }
      memo.set(key, best);
      return best;
    }
    const key = code(hand);
    return (removed = []) => {
      for (const id of removed) counts[rank(id)]--;
      const n = search(key - code(removed));
      for (const id of removed) counts[rank(id)]++;
      return n;
    };
  }

  function bidReport(hand, highBid, level = 1) {
    const turns = partition(hand, moves(hand))();
    let power = 0, high = 0, bombs = 0;
    for (const [r, ids] of groups(hand)) {
      if (ids.length === 4) bombs++;
      if (r >= 15) high += ids.length;
      power += (r === 17 ? 3.2 : r === 16 ? 2 : r === 15 ? 1.35 : r === 14 ? .45 : 0) * ids.length;
    }
    if (hand.includes(52) && hand.includes(53)) bombs++;
    power += bombs * 3 + (7 - turns) * (level === 0 ? .25 : .8);
    const target = power >= 8.5 ? 3 : power >= 6 ? 2 : power >= 4 ? 1 : 0;
    return { high, bombs, turns, value: target > highBid ? target : 0 };
  }
  const suggestBid = (hand, highBid, level) => bidReport(hand, highBid, level).value;

  // Returns all legal rank choices and a recommended action (including pass).
  function plan({ player, landlord, hand, counts, played, trick }, level = 1) {
    const mate = player === landlord ? -1 : 3 - player - landlord;
    const next = (player + 1) % 3;
    const threats = counts.filter((_, i) => i !== player && i !== mate);
    const danger = Math.min(...threats);
    const cover = trick?.player === mate;
    const all = moves(hand);
    const legal = all.filter(m => beats(m, trick));
    const result = (move, reason) => ({ move:move?.cards || [], reason, legal });
    if (!legal.length) return result(null, 'noResponse');
    const win = legal.find(m => m.size === hand.length);
    if (win) { legal.splice(legal.indexOf(win),1); legal.unshift(win); return result(win,'finish'); }
    const own = new Map(groups(hand));
    const left = level === 2 ? partition(hand, all) : null;
    const unseen = Array.from({ length:18 }, (_,r) => r >= 16 ? 1 : 4);
    for (const id of [...hand, ...played]) unseen[rank(id)]--;
    const canStop = cover && next === landlord && danger === trick.size && danger <= 2 && trick.main < (counts[mate] === 1 ? 13 : 14);
    // Sitting immediately before the landlord, deny cheap singles. The other
    // farmer can run low cards through a partner or save a costly overtake.
    const guard = mate >= 0 && next === landlord;
    const support = mate >= 0 && counts[mate] < hand.length;
    const feed = mate === next && counts[mate] <= 2 && !trick;
    const strong = m => m.type === 'bomb' || m.type === 'rocket';
    function weight(m) {
      let cost = -m.size * 3 + m.main;
      if (level === 0) return cost + (strong(m) ? 34 : 0);
      if (left) cost += 19 * left(m.cards);
      if (strong(m)) cost += danger > 2 ? 42 : 9;
      for (const [r, ids] of groups(m.cards)) {
        const n = own.get(r).length;
        if (n === 4 && ids.length < 4) cost += 44;
        else if (n > ids.length) cost += 5 * (n - ids.length);
        if (r >= 15) cost += ids.length * 4;
        if (r >= 16 && own.has(16) && own.has(17) && m.type !== 'rocket') cost += 23;
        if (r < m.main - m.chain + 1 || r > m.main) cost += r * .7;
      }
      if (guard && trick && m.size <= 2 && m.type !== 'rocket') {
        // A high stop is worth more when the other farmer is closer to going out.
        cost -= Math.min(m.main, 14) * 4;
        if (m.main >= 13) cost -= 12;
      }
      if (guard && !trick && m.size <= 2 && m.main < 11 && (danger <= 5 || support)) cost += 16;
      if (mate >= 0 && !guard && !trick && !strong(m) && m.size <= 2 && m.main <= 9 && counts[mate] <= 5) cost -= 22;
      if (feed && m.size === counts[mate] && !strong(m) && m.main <= 11) cost -= 120;
      else if (danger <= 2 && m.size <= 2 && threats.includes(m.size) && !strong(m)) {
        cost += (!trick ? 60 : 0) - m.main * 5;
        if (trick && m.main >= 14) cost -= 36;
      }
      // High level cashes a publicly unbeatable control if the rest goes out in one.
      if (left && left(m.cards) === 1 && (m.type === 'rocket' ||
          (m.size <= 3 && !unseen.slice(m.main+1).some(n => n >= m.size) &&
           !unseen.includes(4,3) && !(unseen[16] && unseen[17])))) cost -= 160;
      return cost;
    }
    const costs = new Map(legal.map(m => [m, weight(m)]));
    legal.sort((a,b) => costs.get(a) - costs.get(b) || a.main - b.main);
    const best = legal[0];
    if (cover) {
      const stop = canStop && best.main >= 13 && !strong(best);
      const take = guard && trick.main <= 10 && best.main >= 12 && !strong(best)
        && counts[mate] > 2 && (hand.length <= counts[mate] || danger <= 5);
      if (!level || !(stop || take)) return result(null,'yield');
    }
    if (level && trick && support && !guard && danger > 4 && counts[mate] <= 6 &&
        (best.main >= 15 || strong(best))) return result(null,'yield');
    if (trick && level && danger > (mate >= 0 ? 5 : 2) && strong(best) && (left ? left(best.cards) > 1 : hand.length > 6)) return result(null,'reserve');
    if (feed && level && best.size === counts[mate] && !strong(best) && best.main <= 11) return result(best,'feed');
    if (level && danger <= 2) return result(best,'block');
    return result(best, best.size >= 5 ? 'combine' : 'saveHigh');
  }
  function chooseMove(state, player = state.turn, level = 1) {
    if (state.phase !== 'playing' || player !== state.turn) return null;
    return plan(view(state, player),level).move;
  }

  const api = Object.freeze({ rank, sort, groups, classify, beats, moves, newGame, bid, play, suggestBid, bidReport, orderedMoves, view, plan, chooseMove, restore });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Doudizhu = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
