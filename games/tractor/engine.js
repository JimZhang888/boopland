(function (root) {
  'use strict';
  const SUITS = ['s', 'h', 'c', 'd'];
  const face = c => c.s + c.r;
  const points = cards => cards.reduce((n, c) => n + (c.r === 5 ? 5 : c.r === 10 || c.r === 13 ? 10 : 0), 0);
  function deck() {
    const cards = [];
    for (let copy = 0; copy < 2; copy++) {
      for (const s of SUITS) for (let r = 2; r <= 14; r++) cards.push({ id: `${copy}-${s}-${r}`, s, r });
      for (const r of [15, 16]) cards.push({ id: `${copy}-j-${r}`, s: 'j', r });
    }
    return cards;
  }
  function seeded(seed) {
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const suit = (c, ctx) => c.s === 'j' || c.r === ctx.level || c.s === ctx.trump ? 't' : c.s;
  function rank(c, ctx) {
    if (c.s === 'j') return c.r === 16 ? 16 : 15;
    if (c.r === ctx.level) return ctx.trump && c.s === ctx.trump ? 14 : 13;
    return c.r - 2 - (c.r > ctx.level ? 1 : 0);
  }
  function sort(cards, ctx) {
    return [...cards].sort((a, b) => ['t', ...SUITS].indexOf(suit(a, ctx)) - ['t', ...SUITS].indexOf(suit(b, ctx)) || rank(b, ctx) - rank(a, ctx) || SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || a.id.localeCompare(b.id));
  }
  function pairs(cards, ctx) {
    const map = new Map();
    cards.forEach(c => { if (!map.has(face(c))) map.set(face(c), []); map.get(face(c)).push(c); });
    return [...map.values()].filter(g => g.length === 2).sort((a, b) => rank(a[0], ctx) - rank(b[0], ctx));
  }
  // Effective ranks skip the level card. Equal off-suit level pairs never connect.
  function connected(a, b, ctx) {
    const ra = rank(a, ctx), rb = rank(b, ctx);
    // Ordinary trump A -> off-suit level; in no-trump the level -> small joker.
    return rb === ra + 1 || (suit(a, ctx) === 't' && ra === 11 && rb === 13) || (!ctx.trump && ra === 13 && rb === 15);
  }
  function pattern(cards, ctx) {
    if (!cards.length || cards.some(c => suit(c, ctx) !== suit(cards[0], ctx))) return null;
    if (cards.length === 1) return { type: 'single', n: 1, suit: suit(cards[0], ctx), high: rank(cards[0], ctx) };
    const ps = pairs(cards, ctx);
    if (ps.length * 2 !== cards.length) return null;
    if (ps.length > 1 && !ps.slice(1).every((g, i) => connected(ps[i][0], g[0], ctx))) return null;
    return { type: ps.length === 1 ? 'pair' : 'tractor', n: cards.length, suit: suit(cards[0], ctx), high: rank(ps.at(-1)[0], ctx) };
  }
  const compare = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
  function profile(groups, ctx) {
    const remaining = [...groups], lengths = [];
    while (remaining.length) {
      let best = [];
      for (let start = 0; start < remaining.length; start++) {
        const run = [start];
        for (let i = start + 1; i < remaining.length; i++) if (connected(remaining[run.at(-1)][0], remaining[i][0], ctx)) run.push(i);
        if (run.length > best.length) best = run;
      }
      lengths.push(best.length);
      best.reverse().forEach(i => remaining.splice(i, 1));
    }
    return lengths.sort((a, b) => b - a);
  }
  function combinations(items, n) {
    const result = [];
    function visit(start, selected) {
      if (selected.length === n) { result.push(selected); return; }
      for (let i = start; i <= items.length - (n - selected.length); i++) visit(i + 1, [...selected, items[i]]);
    }
    visit(0, []); return result;
  }
  // A throw is split deterministically: longest runs first, then pairs and singles.
  function components(cards, ctx) {
    const left = cards.slice(), groups = [];
    while (left.length) {
      const choices = leadOptions(left, ctx);
      const group = choices.sort((a,b) => b.length - a.length || rank(b.at(-1),ctx) - rank(a.at(-1),ctx))[0];
      groups.push(group);
      for (const c of group) left.splice(left.indexOf(c), 1);
    }
    return groups;
  }
  function shape(cards, ctx) {
    const plain = pattern(cards, ctx);
    if (plain) return plain;
    if (!cards.length || cards.some(c => suit(c, ctx) !== suit(cards[0], ctx))) return null;
    const parts = components(cards, ctx);
    return { type:'throw', n:cards.length, suit:suit(cards[0],ctx), high:pattern(parts[0],ctx).high, sizes:parts.map(g=>g.length) };
  }
  // Only the referee tests for a higher matching component. Neither the challenger
  // nor the beating cards are revealed to the decision functions.
  function adjudicate(state, player, cards) {
    const lead = shape(cards, state);
    if (lead?.type !== 'throw') return cards;
    const challenges = state.hands.flatMap((hand,i) => i === player ? [] :
      leadOptions(hand.filter(c => suit(c,state) === lead.suit), state).map(g=>pattern(g,state)));
    return components(cards,state).reverse().find(g => challenges.some(p =>
      p.n === g.length && p.high > pattern(g,state).high)) || cards;
  }
  // To cut a throw, cover every group. A longer run can be split. Compare
  // the highest card of the largest group among all valid partitions.
  function cover(cards, sizes, ctx) {
    if (sizes[0] === 1) return Math.max(...cards.map(c=>rank(c,ctx)));
    const options = leadOptions(cards,ctx).filter(g => g.length === sizes[0])
      .sort((a,b)=>rank(b.at(-1),ctx)-rank(a.at(-1),ctx));
    for (const group of options) {
      if (sizes.length === 1 || cover(cards.filter(c=>!group.includes(c)),sizes.slice(1),ctx) !== null)
        return pattern(group,ctx).high;
    }
    return null;
  }
  // Thrown singles impose no pair requirement. For each led run allocate
  // the best available runs in order, allowing a long run to be split.
  function obligation(set, ctx, sizes) {
    const runs = profile(set,ctx);
    if (!sizes) return runs;
    const result = [];
    for (const size of sizes) {
      if (size === 1) break;
      let need = size / 2;
      while (need && runs.length) {
        const exact = runs.indexOf(need);
        const index = exact < 0 ? 0 : exact;
        const used = Math.min(need,runs[index]);
        need -= used; result.push(used);
        runs[index] -= used;
        if (!runs[index]) runs.splice(index,1);
        runs.sort((a,b)=>b-a);
      }
    }
    return result;
  }
  function bestPairSets(cards, n, ctx, sizes) {
    const ps = pairs(cards, ctx), count = Math.min(sizes ? sizes.reduce((sum,k)=>sum+Math.floor(k/2),0) : Math.floor(n/2), ps.length);
    let best = [], result = [];
    for (const set of combinations(ps, count)) {
      const p = obligation(set, ctx, sizes), cmp = compare(p, best);
      if (cmp > 0) { best = p; result = [set]; } else if (cmp === 0) result.push(set);
    }
    return { profile: best, sets: result };
  }
  // Each alternative is a mandatory core plus any fillers from the pool.
  // Used by the referee, touch selection and computer players alike.
  function follows(hand, lead, ctx) {
    const lp = shape(lead,ctx), same = hand.filter(c=>suit(c,ctx)===lp.suit);
    if (same.length <= lead.length) return {lp, same, pool:hand, cores:[same], profile:[]};
    const {sets,profile} = bestPairSets(same,lead.length,ctx,lp.sizes);
    return {lp, same, pool:same, cores:sets.map(set=>set.flat()), profile};
  }
  function fits(rule, cards) {
    const ids = new Set(cards.map(c=>c.id));
    return cards.every(c=>rule.pool.some(h=>h.id===c.id)) && rule.cores.some(core=>
      cards.length + core.filter(c=>!ids.has(c.id)).length <= rule.lp.n);
  }
  function validate(hand, cards, lead, ctx) {
    if (!cards.length) return 'selectCards';
    if (new Set(cards.map(c => c.id)).size !== cards.length || cards.some(c => !hand.some(h => h.id === c.id && face(h) === face(c)))) return 'invalidCards';
    if (!lead?.length) return shape(cards, ctx) ? null : 'leadShape';
    if (cards.length !== lead.length) return 'followCount';
    const rule = follows(hand,lead,ctx);
    if (cards.filter(c=>suit(c,ctx)===rule.lp.suit).length !== Math.min(lead.length, rule.same.length)) return 'followSuit';
    return fits(rule,cards) ? null : 'followShape';
  }
  function winner(trick, ctx) {
    const lead = shape(trick[0].cards, ctx);
    let best = 0, bestP = lead;
    for (let i = 1; i < trick.length; i++) {
      const cards = trick[i].cards;
      let p = pattern(cards,ctx);
      if (lead.type === 'throw') {
        if (lead.suit === 't' || cards.some(c=>suit(c,ctx)!=='t')) continue;
        const high = cover(cards,lead.sizes,ctx);
        if (high === null) continue;
        p = {type:'throw',n:cards.length,suit:'t',high};
      }
      if (!p || p.n !== lead.n || p.type !== lead.type || (p.suit !== lead.suit && p.suit !== 't')) continue;
      if ((p.suit === 't' && bestP.suit !== 't') || (p.suit === bestP.suit && p.high > bestP.high)) { best = i; bestP = p; }
    }
    return trick[best].player;
  }
  function create(seed = Math.floor(Math.random() * 4294967296)) {
    return deal({ version: 1, seed, round: 0, dealer: 0, levels: [2, 2], champion: null });
  }
  function deal(previous) {
    if (previous.round && previous.phase !== 'result') throw new Error('Round is still active');
    if (previous.champion !== null) throw new Error('Match is complete');
    const state = { version: 1, seed: (previous.seed + 1) >>> 0, round: previous.round + 1, dealer: previous.dealer, levels: [...previous.levels], champion: null };
    state.level = state.levels[state.dealer % 2];
    const cards = deck(), random = seeded(state.seed);
    for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    Object.assign(state, { hands: [[], [], [], []], bottom: cards.slice(100), captured: [], trick: [], lastTrick: null, trickNumber: 0, score: 0, trump: null, bid: null, passes: 0, phase: 'bid', turn: state.dealer, result: null, auction: [], revealed: null, history: [], league: previous.league || [], plan: previous.plan || 'steady', quick: !!previous.quick });
    cards.slice(0, 100).forEach((c, i) => state.hands[i % 4].push(c));
    return state;
  }
  function knownVoids(state) {
    const voids = [[],[],[],[]];
    for (const {plays} of state.history || []) {
      const led = suit(plays[0].cards[0],state);
      for (const p of plays) if (p.cards.some(c=>suit(c,state)!==led) && !voids[p.player].includes(led)) voids[p.player].push(led);
    }
    return voids;
  }
  function view(state, player) {
    return { player, hand: state.hands[player].map(c => ({ ...c })), counts: state.hands.map(h => h.length), phase: state.phase, turn: state.turn, dealer: state.dealer, trump: state.trump, level: state.level, bid: state.bid ? { ...state.bid } : null, trick: structuredClone(state.trick), seen: state.captured.map(c => ({ ...c })), score: state.score, voids: knownVoids(state), plan: player % 2 ? 'steady' : state.plan || 'steady' };
  }
  function bids(v) {
    const result = [], current = v.bid?.strength || 0;
    for (const s of SUITS) {
      const n = v.hand.filter(c => c.s === s && c.r === v.level).length;
      for (const strength of [1, 2]) if (n >= strength && strength > current && (!v.bid || v.bid.player !== v.player || v.bid.suit === s)) result.push({ suit: s, strength });
    }
    for (const r of [15, 16]) if (v.hand.filter(c => c.r === r).length === 2 && r - 12 > current && v.bid?.player !== v.player) result.push({ suit: null, strength: r - 12 });
    return result;
  }
  function bid(state, player, choice) {
    if (state.phase !== 'bid' || state.turn !== player) return 'notTurn';
    if (choice && !bids(view(state, player)).some(b => b.suit === choice.suit && b.strength === choice.strength)) return 'invalidBid';
    state.auction.push({ player, ...(choice || { pass: true }) });
    if (choice) { state.bid = { ...choice, player }; state.passes = 0; }
    else state.passes++;
    if (state.passes >= (state.bid ? 3 : 4)) {
      if (state.round === 1 && state.bid) state.dealer = state.bid.player;
      if (state.bid) state.trump = state.bid.suit;
      else { state.revealed = state.bottom.find(c => c.s !== 'j'); state.trump = state.revealed.s; }
      state.hands[state.dealer].push(...state.bottom); state.bottom = [];
      state.phase = 'bury'; state.turn = state.dealer;
    } else state.turn = (player + 1) % 4;
    return null;
  }
  function bury(state, player, ids) {
    if (state.phase !== 'bury' || player !== state.dealer) return 'notTurn';
    if (ids.length !== 8 || new Set(ids).size !== 8 || ids.some(id => !state.hands[player].some(c => c.id === id))) return 'buryEight';
    state.bottom = state.hands[player].filter(c => ids.includes(c.id));
    state.hands[player] = state.hands[player].filter(c => !ids.includes(c.id));
    state.phase = 'play'; return null;
  }
  function play(state, player, ids) {
    if (state.phase !== 'play' || state.turn !== player) return 'notTurn';
    const hand = state.hands[player], cards = ids.map(id => hand.find(c => c.id === id));
    if (cards.some(c => !c)) return 'invalidCards';
    const error = validate(hand, cards, state.trick[0]?.cards, state);
    if (error) return error;
    const played = state.trick.length ? cards : adjudicate(state,player,cards);
    state.hands[player] = hand.filter(c => !played.includes(c));
    state.trick.push({ player, cards:played, ...(played === cards ? {} : { reduced:cards.length }) });
    state.turn = (player + 1) % 4;
    if (state.trick.length === 4) { state.phase = 'collect'; state.turn = winner(state.trick, state); }
    return null;
  }
  function outcome(score, dealer, levels) {
    const held = score < 80, team = held ? dealer % 2 : 1 - dealer % 2;
    const gain = held ? (score === 0 ? 3 : score < 40 ? 2 : 1) : Math.floor((score - 80) / 40);
    const nextLevels = [...levels]; nextLevels[team] = Math.min(15, nextLevels[team] + gain);
    return { held, team, gain, levels: nextLevels, dealer: (dealer + (held ? 2 : 1)) % 4, champion: nextLevels[team] > 14 ? team : null };
  }
  function collect(state) {
    if (state.phase !== 'collect') return 'notTurn';
    const cards = state.trick.flatMap(p => p.cards), won = winner(state.trick, state), value = points(cards);
    if (won % 2 !== state.dealer % 2) state.score += value;
    state.lastTrick = { plays: state.trick, winner: won, points: value };
    (state.history ||= []).push({...state.lastTrick, score:state.score, number:state.trickNumber + 1});
    state.captured.push(...cards); state.trick = []; state.trickNumber++; state.turn = won;
    if (state.hands[0].length) { state.phase = 'play'; return null; }
    const winCards = state.lastTrick.plays.find(p => p.player === won).cards;
    const largest = Math.max(...(shape(state.lastTrick.plays[0].cards,state).sizes || [winCards.length]));
    const bottomMultiplier = won % 2 !== state.dealer % 2 ? (largest === 1 ? 2 : 2 ** (largest / 2 + 1)) : 0;
    const bonus = points(state.bottom) * bottomMultiplier, base = state.score;
    state.score += bonus;
    const next = outcome(state.score, state.dealer, state.levels);
    state.result = { beforeLevels: [...state.levels], base, bonus, bottomMultiplier, bottomPoints: points(state.bottom), score: state.score, previousDealer: state.dealer, ...next };
    (state.league ||= []).push({ round:state.round, level:state.level, trump:state.trump, dealer:state.dealer, score:state.score,
      team:next.team, gain:next.gain, levels:next.levels, plan:state.plan || 'steady',
      support:state.history.reduce((sum,tr)=>sum+(tr.winner===0||tr.winner===2 ? points(tr.plays.find(p=>p.player===(tr.winner+2)%4)?.cards || []) : 0),0) });
    state.levels = next.levels; state.dealer = next.dealer; state.champion = next.champion; state.phase = 'result';
    return null;
  }
  function lowCost(c, v) { return rank(c, v) + points([c]) * 1.8 + (suit(c, v) === 't' ? 35 : 0); }
  function aiBury(v) {
    const ps = new Set(pairs(v.hand, v).flat().map(c => c.id));
    const counts = Object.fromEntries(SUITS.map(s => [s, v.hand.filter(c => suit(c, v) === s).length]));
    return [...v.hand].sort((a, b) => (lowCost(a, v) + (ps.has(a.id) ? 18 : 0) + (counts[suit(a, v)] || 0)) - (lowCost(b, v) + (ps.has(b.id) ? 18 : 0) + (counts[suit(b, v)] || 0))).slice(0, 8).map(c => c.id);
  }
  function leadOptions(cards, ctx) {
    const options = cards.map(c => [c]);
    for (const s of ['t', ...SUITS]) {
      const ps = pairs(cards.filter(c => suit(c, ctx) === s), ctx); options.push(...ps);
      const walk = (run, start) => {
        if (run.length >= 2) options.push(run.flat());
        for (let i = start; i < ps.length; i++) if (!run.length || connected(run.at(-1)[0], ps[i][0], ctx)) walk([...run, ps[i]], i + 1);
      };
      walk([], 0);
    }
    return options;
  }
  function bidStats(v, b) {
    const ctx = {level:v.level, trump:b.suit}, trumps = v.hand.filter(c=>suit(c,ctx)==='t');
    const pairsHeld = pairs(trumps,ctx).length;
    return { n:trumps.length, pairs:pairsHeld, value:trumps.length + pairsHeld*2 + b.strength + (b.suit ? 0 : 3) };
  }
  function aiBid(v) {
    if (v.bid && v.bid.player % 2 === v.player % 2) return null;
    const best = bids(v).sort((a,b)=>bidStats(v,b).value-bidStats(v,a).value)[0];
    if (!best || (best.strength===1 && bidStats(v,best).n < 6)) return null;
    return best;
  }
  function followOptions(v) {
    const lead = v.trick[0].cards, rule = follows(v.hand,lead,v), options = [];
    const pairIds = new Set(pairs(v.hand,v).flat().map(c=>c.id));
    const cost = c=>lowCost(c,v)+(pairIds.has(c.id)?20:0);
    const fill = (fixed,pool) => {
      const n = lead.length - fixed.length;
      if (!n) { options.push(fixed); return; }
      const remaining = pool.filter(c=>!fixed.includes(c));
      if (remaining.length < n) return;
      if (n===1) { for (const c of remaining) options.push([...fixed,c]); return; }
      for (const value of [cost, c=>cost(c)-points([c])*7, c=>-rank(c,v)])
        options.push([...fixed,...remaining.sort((a,b)=>value(a)-value(b)).slice(0,n)]);
    };
    for (const core of rule.cores) fill(core,rule.pool);
    if (!rule.same.length && rule.lp.suit!=='t') {
      const trumps = v.hand.filter(c=>suit(c,v)==='t');
      if (rule.lp.type==='throw') {
        for (const set of bestPairSets(trumps,lead.length,v,rule.lp.sizes).sets) fill(set.flat(),trumps);
      } else options.push(...leadOptions(trumps,v).filter(g=>g.length===lead.length));
    }
    const used = new Set();
    return options.filter(g=>{
      const key = g.map(c=>c.id).sort().join();
      if (used.has(key)) return false;
      used.add(key); return true;
    });
  }
  function rankedPlays(v) {
    const follow = v.trick.length>0;
    const options = follow ? followOptions(v) : leadOptions(v.hand,v);
    const current = follow ? winner(v.trick,v) : null, mate = (v.player+2)%4;
    const table = v.trick.flatMap(p=>p.cards), pot = points(table);
    const known = new Set([...v.hand,...v.seen,...table].map(c=>c.id));
    const unknown = deck().filter(c=>!known.has(c.id));
    const pairIds = new Set(pairs(v.hand,v).flat().map(c=>c.id));
    const unseenHigher = (card) => unknown.some(c=>suit(c,v)===suit(card,v)&&rank(c,v)>rank(card,v));
    const cutRisk = s => s!=='t' && [1,3].some(i=>v.voids?.[(v.player+i)%4].includes(s));
    const end = v.hand.length<=5;
    const pressure = v.plan==='draw', conserve = v.plan==='reserve';
    if (!follow) {
      // Certifiably high cards only. Never probe a hidden hand via the referee.
      for (const s of ['t',...SUITS]) {
        const sure = v.hand.filter(c=>suit(c,v)===s&&!unseenHigher(c));
        if (sure.length>1 && shape(sure,v).type==='throw' && !cutRisk(s)) options.push(sure);
      }
    }
    const scored = options.map(cards=>{
      const n = cards.length, p = shape(cards,v), value = points(cards);
      const splits = cards.filter(c=>pairIds.has(c.id)&&!cards.some(d=>c!==d&&face(c)===face(d))).length;
      const strength = cards.reduce((sum,c)=>sum+rank(c,v),0);
      const trump = p?.suit==='t';
      const cost = strength * .85 + splits*13 + cards.filter(c=>suit(c,v)==='t').length*(conserve?24:14);
      let score, reason;
      if (!follow) {
        const risk = cutRisk(p.suit);
        const feed = v.voids?.[mate].includes(p.suit) && !v.voids[mate].includes('t') && !risk && !trump;
        const sure = !cards.some(unseenHigher) && !risk;
        const draw = pressure && trump && !end;
        const reserve = (conserve||end) && trump && n<v.hand.length;
        score = n*17 + p.high*2 + (sure?14:0) - splits*12 - (risk?22:0)
          - (sure||feed ? 0 : value*(p.high<10?2:1)) + (feed?20:0)
          + (draw?32:trump?-12:0) - (reserve?28:0) + (n===v.hand.length?75:0);
        reason = draw?'draw':feed?'returnSuit':sure?'highLead':p.type;
      } else {
        const wins = winner([...v.trick,{player:v.player,cards}],v)===v.player;
        const last = v.trick.length===3, final = n===v.hand.length;
        const winning = v.trick.find(g=>g.player===current).cards;
        const safe = last || (winning.every(c=>!unseenHigher(c)) && !cutRisk(suit(winning[0],v)));
        if (current===mate) {
          const protect = !safe && pot>=10 && wins && cards.every(c=>!unseenHigher(c));
          score = (safe?5:1.1)*value - cost*.68 - (wins?26:0) + (protect?65:0);
          reason = wins?'take':value?'feed':'yield';
        } else {
          const target = v.score<80 && v.score+pot+value>=80;
          score = (wins ? (final?180:27)+pot*4+value*2+(target?36:0)+(last?8:0) : -value*4)
            - cost - (end&&!final&&trump&&!pot?23:0);
          reason = wins?'take':'save';
        }
      }
      return {ids:cards.map(c=>c.id),score,reason};
    });
    return scored.sort((a,b)=>b.score-a.score);
  }
  function aiPlay(v) {
    return rankedPlays(v)[0].ids;
  }
  function validSave(s) {
    try {
      if (s.version !== 1 || !['bid', 'bury', 'play', 'collect', 'result'].includes(s.phase) || !Number.isInteger(s.round) || s.round < 1 || !Number.isInteger(s.seed)) return false;
      if (s.hands.length !== 4 || s.levels.length !== 2 || s.levels.some(n => !Number.isInteger(n) || n < 2 || n > 15) || ![0, 1, 2, 3].includes(s.turn) || ![0, 1, 2, 3].includes(s.dealer) || !Number.isInteger(s.level) || s.level < 2 || s.level > 14 || ![null, ...SUITS].includes(s.trump)) return false;
      const all = [...s.hands.flat(), ...s.bottom, ...s.captured, ...s.trick.flatMap(p => p.cards)], expected = new Map(deck().map(c => [c.id, face(c)]));
      if (all.length !== 108 || new Set(all.map(c => c.id)).size !== 108 || all.some(c => expected.get(c.id) !== face(c))) return false;
      if (s.phase === 'bid' && (s.bottom.length !== 8 || s.hands.some(h => h.length !== 25))) return false;
      if (s.phase === 'bury' && (s.bottom.length || s.hands.some((h, i) => h.length !== (i === s.dealer ? 33 : 25)))) return false;
      if (['play', 'collect', 'result'].includes(s.phase) && s.bottom.length !== 8) return false;
      if (s.phase === 'collect' && s.trick.length !== 4) return false;
      if (s.phase === 'result' && (!s.result || s.hands.some(h => h.length))) return false;
      return Number.isFinite(s.score) && s.score >= 0;
    } catch { return false; }
  }
  // v1 stored captured cards in play order. Their owners after the original
  // deal and bury delimit tricks unambiguously, even for a long tractor.
  // Rebuild through the same referee instead of trusting derived save fields.
  function restore(raw) {
    if (!validSave(raw)) return null;
    try {
      const finished = raw.phase==='result', levels = raw.levels.slice();
      const dealer = finished ? raw.result.previousDealer : raw.dealer;
      if (finished && raw.champion!==null) {
        // At A+ the stored level is capped. Recover a compatible pre-round level.
        levels[raw.result.team] = raw.result.held ? raw.level : raw.result.beforeLevels?.[raw.result.team] ?? Math.max(2,15-raw.result.gain);
      } else if (finished) levels[raw.result.team] -= raw.result.gain;
      if (levels.some(n=>!Number.isInteger(n)||n<2||n>14) || ![0,1,2,3].includes(dealer)) return null;
      const s = deal({seed:raw.seed-1,round:raw.round-1,phase:'result',champion:null,
        levels,dealer:raw.round===1?0:dealer});
      const plans = ['steady','draw','reserve'];
      if (plans.includes(raw.plan)) s.plan = raw.plan;
      s.quick = raw.quick===true;
      if (Array.isArray(raw.league)) {
        for (const l of raw.league) {
          if (!Number.isSafeInteger(l.round)||l.round<1||l.round>=s.round||
              l.round <= (s.league.at(-1)?.round||0)||!plans.includes(l.plan)||
              ![null,...SUITS].includes(l.trump)||![0,1,2,3].includes(l.dealer)||
              ![0,1].includes(l.team)||![l.level,l.gain,l.score,l.support].every(Number.isSafeInteger)||
              l.level<2||l.level>14||l.score<0||l.support<0||!Array.isArray(l.levels)||
              l.levels.length!==2||!l.levels.every(n=>Number.isInteger(n)&&n>=2&&n<=14)) continue;
          s.league.push(l);
        }
      }
      for (const b of raw.auction) if (bid(s,b.player,b.pass?null:{suit:b.suit,strength:b.strength})) return null;
      if (s.phase==='bury' && raw.phase!=='bury' && bury(s,s.dealer,raw.bottom.map(c=>c.id))) return null;
      const owner = new Map(s.hands.flatMap((hand,i)=>hand.map(c=>[c.id,i])));
      let at = 0;
      while (at < raw.captured.length) {
        const ids = [];
        while ((!s.trick.length || ids.length<s.trick[0].cards.length) && at+ids.length<raw.captured.length && owner.get(raw.captured[at+ids.length].id)===s.turn)
          ids.push(raw.captured[at+ids.length].id);
        if (!ids.length || play(s,s.turn,ids) || s.trick.at(-1).cards.length!==ids.length) return null;
        at += ids.length;
        if (s.phase==='collect' && collect(s)) return null;
      }
      if (s.trick.length) return null;
      for (const p of raw.trick) if (play(s,p.player,p.cards.map(c=>c.id))) return null;
      for (const key of ['level','phase','dealer','trump','turn','score','trickNumber','passes','champion'])
        if (s[key]!==raw[key]) return null;
      if (s.levels.join()!==raw.levels.join() || JSON.stringify(s.bid)!==JSON.stringify(raw.bid)) return null;
      const ids = a=>a.map(c=>c.id).sort().join();
      if (ids(s.bottom)!==ids(raw.bottom) || s.hands.some((h,i)=>ids(h)!==ids(raw.hands[i]))) return null;
      if (finished && ['base','bonus','bottomMultiplier','bottomPoints','team','gain','held'].some(k=>s.result[k]!==raw.result[k])) return null;
      // A failed throw is commentary on an otherwise normal lead.
      for (const [i,row] of [...s.history,{plays:s.trick}].entries()) {
        const n = (i===s.history.length?raw.trick:raw.history?.[i]?.plays)?.[0]?.reduced;
        if (row.plays.length && Number.isInteger(n) && n>row.plays[0].cards.length && n<=25) row.plays[0].reduced=n;
      }
      return s;
    } catch { return null; }
  }
  // Analysis is available after settlement only, when every played card is public.
  function branch(s, index) {
    if (s.phase!=='result'||!s.history[index]) return null;
    const copy = structuredClone(s), turns = copy.history.splice(index);
    copy.hands = [0,1,2,3].map(player=>turns.flatMap(t=>t.plays.find(p=>p.player===player).cards));
    copy.captured = copy.history.flatMap(t=>t.plays.flatMap(p=>p.cards));
    copy.levels = copy.result.beforeLevels?.slice() || [copy.level,copy.level];
    copy.dealer = copy.result.previousDealer;
    copy.lastTrick = copy.history.at(-1) || null;
    copy.score = copy.lastTrick?.score || 0;
    copy.turn = turns[0].plays[0].player;
    copy.trickNumber = index;
    copy.result = copy.champion = null;
    copy.phase = 'play'; copy.league = [];
    // Keep the actual public lead and replies up to the player's decision.
    for (const p of turns[0].plays) {
      if (p.player===0) break;
      if (play(copy,p.player,p.cards.map(c=>c.id))) return null;
    }
    return copy;
  }
  const api = { restore, branch, SUITS, face, points, deck, seeded, suit, rank, sort, pairs, pattern, validate, winner, create, deal, view, bids, bid, bury, play, collect, outcome, aiBury, aiBid, aiPlay, validSave, shape, follows, fits, components, leadOptions, bidStats, rankedPlays, knownVoids };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Tractor = Object.freeze(api);
})(typeof window === 'undefined' ? globalThis : window);
