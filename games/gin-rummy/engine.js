/* Gin Rummy, North American 25/25 scoring. No DOM or hidden-hand AI access. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GinRummy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const rank = c => c % 13 + 1;
  const suit = c => Math.floor(c / 13);
  const value = c => Math.min(rank(c), 10);
  const points = cards => cards.reduce((sum, c) => sum + value(c), 0);
  const bySuit = (a, b) => suit(a) - suit(b) || rank(a) - rank(b);
  const byRank = (a, b) => rank(a) - rank(b) || suit(a) - suit(b);
  const need = (condition, message) => { if (!condition) throw new Error(message); };

  function meldCandidates(hand) {
    const melds = [];
    const add = cards => melds.push({ cards, mask: cards.reduce((m, c) => m | (1 << hand.indexOf(c)), 0) });
    for (let r = 1; r <= 13; r++) {
      const group = hand.filter(c => rank(c) === r);
      if (group.length >= 3) {
        if (group.length === 4) for (let i = 0; i < 4; i++) add(group.filter((_, j) => j !== i));
        add(group);
      }
    }
    for (let s = 0; s < 4; s++) {
      const group = hand.filter(c => suit(c) === s).sort(byRank);
      for (let start = 0; start < group.length; start++) {
        for (let end = start + 1; end < group.length; end++) {
          if (rank(group[end]) !== rank(group[end - 1]) + 1) break;
          if (end - start >= 2) add(group.slice(start, end + 1));
        }
      }
    }
    return melds;
  }

  // Enumerate disjoint layouts; this also permits a defender to break a meld
  // when laying those cards off yields a better final deadwood count.
  function layouts(hand, visit) {
    const candidates = meldCandidates(hand);
    function search(start, mask, groups) {
      visit({ melds: groups, deadwood: hand.filter((_, i) => !(mask & (1 << i))) });
      for (let i = start; i < candidates.length; i++) {
        const candidate = candidates[i];
        if (!(mask & candidate.mask)) search(i + 1, mask | candidate.mask, [...groups, candidate.cards]);
      }
    }
    search(0, 0, []);
  }

  function analyze(hand) {
    let best;
    layouts(hand, layout => {
      const score = points(layout.deadwood);
      if (!best || score < best.points || (score === best.points && layout.melds.length < best.melds.length)) {
        best = { ...layout, points: score };
      }
    });
    return best;
  }

  function canLayoff(card, meld) {
    if (meld.every(c => rank(c) === rank(meld[0]))) return meld.length < 4 && rank(card) === rank(meld[0]);
    if (suit(card) !== suit(meld[0])) return false;
    const ranks = meld.map(rank);
    return rank(card) === Math.min(...ranks) - 1 || rank(card) === Math.max(...ranks) + 1;
  }

  function layoff(deadwood, melds) {
    let best = { deadwood, layoffs: [], points: points(deadwood) };
    const seen = new Set();
    function search(left, groups, placed) {
      const key = left.slice().sort((a, b) => a - b).join(',') + '|' + groups.map(g => g.slice().sort((a, b) => a - b).join(',')).join(';');
      if (seen.has(key)) return;
      seen.add(key);
      const score = points(left);
      if (score < best.points) best = { deadwood: left, layoffs: placed, points: score };
      left.forEach((c, i) => groups.forEach((group, target) => {
        if (canLayoff(c, group)) search(left.filter((_, j) => i !== j), groups.map((g, j) => j === target ? [...g, c] : g), [...placed, { card: c, target }]);
      }));
    }
    search(deadwood, melds, []);
    return best;
  }

  function defend(hand, melds, allowLayoff = true) {
    if (!allowLayoff) return { ...analyze(hand), layoffs: [] };
    let best;
    layouts(hand, layout => {
      const result = layoff(layout.deadwood, melds);
      if (!best || result.points < best.points || (result.points === best.points && result.layoffs.length < best.layoffs.length)) best = { melds: layout.melds, ...result };
    });
    return best;
  }


  // Stable ties keep the original v1 declarations when replaying a match.
  function declarations(hand) {
    const result = [];
    layouts(hand, layout => {
      const score = points(layout.deadwood);
      if (score <= 10) result.push({ ...layout, points: score });
    });
    return result.sort((a,b) => a.points - b.points || a.melds.length - b.melds.length);
  }

  function settle(knockerHand, defenderHand, layout = 0) {
    const knocker = declarations(knockerHand)[layout];
    need(Number.isInteger(layout) && knocker, 'Invalid knock layout');
    need(knocker.points <= 10, 'Too much deadwood to knock');
    const defender = defend(defenderHand, knocker.melds, knocker.points !== 0);
    const gin = knocker.points === 0;
    const undercut = !gin && defender.points <= knocker.points;
    return {
      kind: gin ? 'gin' : undercut ? 'undercut' : 'knock', knocker, defender,
      winner: undercut ? 1 : 0,
      bonus: gin || undercut ? 25 : 0,
      points: gin ? 25 + defender.points : undercut ? 25 + knocker.points - defender.points : defender.points - knocker.points
    };
  }

  function shuffle(rng) {
    const deck = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  function deal(state, rng = Math.random) {
    const deck = shuffle(rng);
    state.hands = [[], []];
    for (let i = 0; i < 20; i++) state.hands[i % 2].push(deck.pop());
    state.discards = [deck.pop()];
    state.stock = deck;
    state.current = 1 - state.dealer;
    state.phase = 'opening';
    state.passes = 0;
    state.forceStock = false;
    state.forbidden = null;
    state.drawn = null;
    state.turns = 0;
    state.result = null;
    state.known = [[], []];
    state.event = { type: 'deal' };
    return state;
  }

  function createGame(rng = Math.random, dealer = Math.floor(rng() * 2)) {
    return deal({ dealer, round: 1, scores: [0, 0], history: [], target: 100 }, rng);
  }

  function pass(state) {
    need(state.phase === 'opening', 'Only the opening card may be passed');
    state.event = { type: 'pass', player: state.current };
    state.current = 1 - state.current;
    state.passes++;
    if (state.passes === 2) { state.phase = 'draw'; state.forceStock = true; }
  }

  function draw(state, source) {
    need(source === 'stock' || source === 'discard', 'Unknown draw source');
    need(state.phase === 'draw' || state.phase === 'opening', 'Not the draw phase');
    need(state.phase !== 'opening' || source === 'discard', 'Offer the opening upcard first');
    need(!state.forceStock || source === 'stock', 'Both players passed: draw from stock');
    need(source !== 'stock' || state.stock.length > 2, 'Stock is exhausted');
    need(source !== 'discard' || state.discards.length > 0, 'No discard available');
    const card = (source === 'stock' ? state.stock : state.discards).pop();
    state.hands[state.current].push(card);
    if (source === 'discard') state.known[state.current].push(card);
    state.forbidden = source === 'discard' ? card : null;
    state.drawn = card;
    state.forceStock = false;
    state.phase = 'discard';
    state.event = { type: source === 'stock' ? 'stock' : 'pickup', player: state.current, card: source === 'discard' ? card : null };
    return card;
  }

  function endRound(state, result) {
    state.result = result;
    if (result.winner !== null) state.scores[result.winner] += result.points;
    state.history.push({ round: state.round, kind: result.kind, winner: result.winner, points: result.points, scores: [...state.scores] });
    const over = state.cup
      ? [0,1].some(i => state.history.filter(h => h.winner === i).length >= 2)
      : Math.max(...state.scores) >= state.target;
    state.phase = over ? 'matchOver' : 'roundOver';
    state.event = { type: 'end' };
  }

  function discard(state, card, knock = false, layout = 0) {
    need(state.phase === 'discard', 'Draw before discarding');
    need(card !== state.forbidden, 'Cannot immediately return a picked-up discard');
    const hand = state.hands[state.current];
    need(hand.includes(card), 'Card is not in hand');
    const remaining = hand.filter(c => c !== card);
    need(typeof knock === 'boolean' && Number.isInteger(layout) && (knock || layout === 0), 'Invalid declaration');
    const result = knock ? settle(remaining, state.hands[1 - state.current], layout) : null;
    const player = state.current;
    state.hands[player] = remaining;
    state.known[player] = state.known[player].filter(c => c !== card);
    state.discards.push(card);
    state.forbidden = null;
    state.drawn = null;
    state.turns++;
    state.event = { type: 'discard', player, card };
    if (knock) {
      result.winner = result.winner === 0 ? player : 1 - player;
      result.knockerIndex = player;
      endRound(state, result);
    } else if (state.stock.length <= 2) {
      endRound(state, { kind: 'draw', winner: null, points: 0, bonus: 0 });
    } else {
      state.current = 1 - player;
      state.phase = 'draw';
    }
  }

  function nextRound(state, rng = Math.random) {
    need(state.phase === 'roundOver', 'Round is not ready to advance');
    if (state.result.kind !== 'draw') state.dealer = 1 - state.dealer;
    state.round++;
    return deal(state, rng);
  }

  function potential(cards, unavailable) {
    let total = 0;
    for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
      const a = cards[i], b = cards[j];
      if (rank(a) === rank(b)) {
        const outs = [0, 1, 2, 3].map(s => s * 13 + rank(a) - 1).filter(c => c !== a && c !== b && !unavailable.includes(c));
        total += outs.length * 2;
      } else if (suit(a) === suit(b)) {
        const distance = Math.abs(rank(a) - rank(b));
        if (distance === 1) total += 3;
        if (distance === 2 && !unavailable.includes((a + b) / 2)) total += 1.5;
      }
    }
    return total;
  }

  // Only own cards and publicly seen cards are accepted by this strategy.
  function bestDiscard(hand, forbidden = null, publicInfo = {}) {
    const unavailable = publicInfo.discards || [];
    const opponentKnown = publicInfo.opponentKnown || [];
    let best;
    for (const card of hand) {
      if (card === forbidden) continue;
      const analysis = analyze(hand.filter(c => c !== card));
      const risk = opponentKnown.reduce((n, c) => n + (rank(c) === rank(card) || (suit(c) === suit(card) && Math.abs(rank(c) - rank(card)) <= 2) ? 3 : 0), 0);
      const cost = analysis.points * 5 - potential(analysis.deadwood, unavailable) + risk;
      if (!best || cost < best.cost || (cost === best.cost && value(card) > value(best.card))) best = { card, analysis, cost };
    }
    return best;
  }

  function wantsUpcard(hand, upcard, info = {}) {
    if (upcard === undefined) return false;
    const before = analyze(hand);
    const after = bestDiscard([...hand, upcard], upcard, info);
    return after.analysis.points < before.points || (after.analysis.points === before.points && potential(after.analysis.deadwood, info.discards || []) > potential(before.deadwood, info.discards || []));
  }

  const deck = Array.from({length:52}, (_, i) => i);
  const related = (a,b) => rank(a) === rank(b) || (suit(a) === suit(b) && Math.abs(a-b) <= 2);

  // Any card that lowers the raw deadwood before discarding must form
  // a meld with at least two existing cards. Filter pairs before optimizing.
  function waits(hand, unavailable = [], before = analyze(hand).points) {
    if (before === 0) return [];
    const excluded = new Set([...hand, ...unavailable]);
    const candidates = new Set();
    const add = c => { if (!excluded.has(c)) candidates.add(c); };
    for (const a of hand) for (const b of hand) {
      if (b <= a) continue;
      if (rank(a) === rank(b)) {
        for (let i = rank(a) - 1; i < 52; i += 13) add(i);
      } else if (suit(a) === suit(b)) {
        if (b-a === 2) add(a+1);
        if (b-a === 1) {
          if (rank(a)>1) add(a-1);
          if (rank(b)<13) add(b+1);
        }
      }
    }
    return [...candidates].filter(c => analyze([...hand,c]).points < before).sort(bySuit);
  }

  function exposed(analysis, hand, discards) {
    if (!analysis.points) return [];
    return deck.filter(c => !hand.includes(c) && !discards.includes(c) && analysis.melds.some(g => canLayoff(c,g)));
  }

  function options(hand, forbidden, discards, known) {
    const seen = [...hand,...discards,...known];
    return hand.filter(c => c !== forbidden).map(card => {
      const left = hand.filter(c => c !== card);
      const analysis = analyze(left);
      const risk = known.filter(c => related(c,card));
      return {card, analysis, risk, waits: waits(left,seen,analysis.points)};
    }).sort((a,b) => a.analysis.points - b.analysis.points || a.risk.length - b.risk.length || b.waits.length - a.waits.length);
  }

  // The strategy works on a copy projected to the acting seat. No RNG, seed,
  // opponent hand, private draw, future event or deck array enters this function.
  function policy({hand, discards, known, forbidden, phase, forced, remaining, level, turns}) {
    const up = discards.at(-1);
    const info = { discards, opponentKnown:known };
    if (phase === 'opening' || phase === 'draw') {
      let take = false;
      if (!forced && up !== undefined) {
        if (level === 1) take = wantsUpcard(hand, up, info);
        else {
          const base = analyze(hand);
          const after = analyze([...hand, up]);
          // A learner only notices a complete new meld. The expert also
          // considers pairs and gaps that are still live, avoiding late churn.
          take = after.points < base.points;
          if (level === 2 && !take && turns < 32) {
            const seen = [...discards,...known];
            const live = waits(hand,seen,base.points).length;
            take = options([...hand,up],up,discards,known).some(row =>
              row.analysis.points <= base.points + 1 && row.waits.length > live + 1);
          }
        }
      }
      if (!take && phase === 'opening') return {type:'pass'};
      return {type:'draw', source:take ? 'discard' : 'stock'};
    }
    if (phase !== 'discard') return null;
    if (level === 0) {
      const loose = analyze(hand).deadwood.filter(c => c !== forbidden);
      const card = (loose.length ? loose : hand.filter(c => c !== forbidden)).sort((a,b)=>value(b)-value(a))[0];
      const n = analyze(hand.filter(c => c !== card)).points;
      return {type:'discard',card,knock:n <= (remaining <= 5 ? 10 : 4)};
    }
    if (level === 1) {
      const choice = bestDiscard(hand,forbidden,info);
      return { type:'discard',card:choice.card,knock:choice.analysis.points <= 10 };
    }
    const choices = options(hand,forbidden,discards,known);
    const cost = row => {
      const n = row.analysis.points;
      if (n <= 10) return n - 30;
      return n + row.risk.length * 3.4 - row.waits.length * (remaining > 9 ? 1.65 : .65);
    };
    const pick = choices.sort((a,b) => cost(a)-cost(b))[0];
    const action = {type:'discard',card:pick.card,knock:false};
    if (pick.analysis.points > 10) return action;
    const left = hand.filter(c => c !== pick.card);
    const layouts = declarations(left).map((g,i) => {
      const holes = exposed(g,hand,discards);
      const danger = holes.filter(c => known.includes(c)).length;
      return {i, n:g.points, penalty:g.points + danger * 5 + holes.length * .4};
    }).sort((a,b) => a.penalty - b.penalty);
    const best = layouts[0];
    action.knock = remaining <= 3 || best.n <= 2 || best.penalty <= (turns < 11 ? 13 : 9);
    if (action.knock && best.i) action.layout = best.i;
    return action;
  }

  function chooseAction(state, level = 1) {
    const i = state.current;
    return policy({hand:[...state.hands[i]],discards:[...state.discards],known:[...state.known[1-i]],
      phase:state.phase,forced:state.forceStock,forbidden:state.forbidden,remaining:state.stock.length,
      turns:state.turns,level});
  }

  // Materialize only a completed round. Never return snapshots of a live hand.
  function review(record, round) {
    const copy = new Match(record.seed, record.cup);
    const frames = [];
    const s = copy.state;
    let start;
    for (const action of record.actions) {
      if (s.round === round && action.type !== 'nextRound') {
        if (!start) start = {hands:s.hands.map(h=>[...h]),up:s.discards.at(-1)};
        const player = s.current;
        const before = [...s.hands[player]];
        const forbidden = s.forbidden;
        const known = [...s.known[1-player]];
        const up = s.discards.at(-1);
        const out = [...s.discards];
        copy.play(action);
        frames.push({player,before,forbidden,up,known,out,action,drawn:s.drawn,hands:s.hands.map(h=>[...h])});
        if (s.result) return {start,frames,result:s.result};
      } else copy.play(action);
      if (s.round > round) break;
    }
    return null;
  }
  // Keep a replayable prefix only through the last completed hand. Do not
  // carry hidden draws, preferences or nested archives from the next hand.
  function archive(match) {
    if(!match?.state.history.length)return null;
    const {seed,cup,actions}=match.record;
    const end=match.state.result?actions.length:actions.findLastIndex(a=>a.type==='nextRound');
    if(end<=0)return null;
    const record={version:1,seed,actions:actions.slice(0,end).map(a=>({...a}))};
    if(cup)record.cup=true;
    return record;
  }
  function decisions(replay) {
    const list=[];
    for(const [i,f] of replay.frames.entries()){
      if(f.player!==0||f.action.type!=='discard')continue;
      const value=c=>analyze(f.before.filter(v=>v!==c)).points;
      const played=value(f.action.card);
      const best=Math.min(...f.before.filter(c=>c!==f.forbidden).map(value));
      list.push({i,gap:played-best});
    }
    return list.sort((a,b)=>b.gap-a.gap||b.i-a.i);
  }
  function act(state, action) {
    if (action.type === 'pass') pass(state);
    else if (action.type === 'draw') draw(state, action.source);
    else if (action.type === 'discard') discard(state, action.card, action.knock, action.layout);
    else throw new Error('Unknown action');
  }

  // One seed fixes the deals across the match. Replaying accepted actions also
  // reconstructs the opponent's public knowledge and the round-by-round scores.
  class Match {
    constructor(seed = Math.floor(Math.random() * 0x100000000), cup = false) {
      this.record = { version: 1, seed, actions: [] };
      let word = seed;
      this.random = () => {
        word = (Math.imul(word, 1664525) + 1013904223) >>> 0;
        return word / 0x100000000;
      };
      this.state = createGame(this.random);
      if (cup) this.record.cup = this.state.cup = true;
    }
    play(action) {
      if (action.type === 'nextRound') nextRound(this.state, this.random);
      else act(this.state, action);
      this.record.actions.push(action);
    }
    static restore(record) {
      if (record?.version !== 1 || !Number.isInteger(record.seed) || record.seed < 0 ||
          record.seed > 0xffffffff || !Array.isArray(record.actions)) return null;
      if (record.actions.length > 20000 || (record.cup !== undefined && record.cup !== true)) return null;
      const match = new Match(record.seed, record.cup);
      try {
        for (const action of record.actions) match.play(action);
      } catch { return null; }
      return match;
    }
  }
  // One-turn studies use exactly the same partition, lock and scoring rules.
  const parse = str => str.split(' ').map(code => 'cdhs'.indexOf(code[1]) * 13 + 'A23456789TJQK'.indexOf(code[0]));
  const lessons = [
    ['3h 4h 5h 7s 7c 7d 8d 9d Td 2s Kc'],
    ['Ac 2c 3c Qc Kc 4s 4d 4h 8h 9h Th','Kc'],
    ['4c 5c 6c 5d 5h 5s 9h Th Jh As 8s'],
    ['Ac 2c 3c 4c 5c 6c 7c 4d 4h 9s 8h'],
    ['3d 4d 5d 6d 7d 8d 6h 6c 6s 9d Ah','9d'],
    ['4c 5c 6c 7c 8c 4h 4s 8d 8s 2h Kd'],
    ['2c 3c 4c 7d 8d 9d Qc Qh Qs 5h', null, 'Td Jd Qd 6h 7h 8h 9s Ts Js Ks'],
    ['2c 3c 4c 7d 8d 9d Qc Qh Qs 5h', null, 'Td Jd Qd 6h 7h 8h 9s Ts Js 5s'],
    ['2c 3c 4c 7d 8d 9d Qc Qh Qs 5h', null, '7s 8s 9s Ah 2h 3h 5c 6c 6d 2s'],
    ['2c 3c 4c 5c 7d 8d 9d Qc Qh Qs', null, '7s 8s 9s Ah 2h 3h 6c 7c 6d 2s'],
    ['4c 5c 6c 4d 5d 6d 4h 5h 6h As', null, '9h Th Jh 8s 9s Ts Kc Kd Kh 4s']
  ].map(([cards,lock,other],i) => {
    const hand = parse(cards);
    if (!other) return {hand,forbidden:lock ? parse(lock)[0] : null};
    return {hand,other:parse(other),selectLayout:i === 10};
  });

  return Object.freeze({ lessons, rank, suit, value, points, bySuit, byRank, meldCandidates, analyze, canLayoff, layoff, defend, settle, declarations, options, waits, exposed, review, archive, decisions, createGame, pass, draw, discard, nextRound, bestDiscard, wantsUpcard, chooseAction, act, Match });
});
