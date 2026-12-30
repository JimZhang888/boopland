/* Strategy and replay. The decision boundary carries no opposing cards. */
(function(root) {
  'use strict';
  const E = typeof module === 'undefined' ? root.ClimbUp : require('./engine.js');
  const ids = move => move ? move.cards.map(c => c.id) : [];
  const points = [3,1,0];
  const levels = ['easy','normal','expert'];
  const lessons = [
    ['straight','34567','A','K2'],
    ['pairRun','445566','A','KK'],
    ['triplePair','44499','2','AA'],
    ['plane','777888','2','AA'],
    ['pair','337','A','K'],
    ['single','3A2','K','Q'],
    ['tripleSingle','3555A','K','QQ'],
    ['bomb','34444','2','AA'],
    ['rocket','5577xy','A2','3KK'],
    ['straight','3456672','JK','QQA'],
    ['pass','34567K','78A','35'],
    ['plane','33344455xy','A22','KKA']
  ];
  // Open-hand challenges. The two defenders share a goal until the first
  // finisher. Hidden-hand games never call the search below.
  const traps = [
    ["338KK","668","9A"],
    ["3352","66J","3T"],
    ["477A","9T2","3Q"],
    ["388K","6TJ","3T2"],
    ["36682","77","55K"],
    ["5666TQ","5Q","79K"],
    ["33JJQ","99A","7K"],
    ["335J","57A","9T"],
    ["69QQ","59A","9TJ"],
    ["5566KA","4JJ","6K"],
    ["33349T","57Q","59T"],
    ["4467Q2","57A","499"],
  ];
  const codes = '...3456789TJQKA2xy';
  const deck = E.deck();
  function seeded(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ seed >>> 15, seed | 1);
      x ^= x + Math.imul(x ^ x >>> 7, x | 61);
      return ((x ^ x >>> 14) >>> 0) / 4294967296;
    };
  }
  function initial({seed, lesson, seat = 0}) {
    const s = E.create(seeded(seed));
    if (lesson != null) {
      const pool = [...deck];
      const rows=lesson>=100?traps[lesson-100]:lessons[lesson].slice(1);
      s.hands = rows.map(row => Array.from(row, code => {
        const i = pool.findIndex(c => c.rank === codes.indexOf(code));
        if (i < 0) throw Error('Invalid lesson');
        return pool.splice(i,1)[0];
      }));
      s.played = pool;
      s.opening = false;
      s.turn = 0;
      if (lesson === 10) {
        s.turn = 2;
        E.act(s,[s.hands[2][0].id]);
      }
    }
    s.hands = s.hands.map((_, i, hands) => hands[(i+seat)%3]);
    s.turn = (s.turn + 3 - seat)%3;
    if (s.owner != null) {
      s.owner = (s.owner + 3 - seat)%3;
      s.lastAction.player = s.owner;
    }
    return s;
  }
  function replay(round, end = round.log.length) {
    const s = initial(round);
    for (let i=0; i<end; i++) {
      const action = round.log[i];
      if (!Array.isArray(action) || action.length > 18 || !E.act(s,action).ok) throw Error('Invalid action');
    }
    return s;
  }
  function view(s) {
    const {hands,turn,opening,target,played} = s;
    return {hand:hands[turn], counts:[1,2].map(i=>hands[(turn+i)%3].length), opening,target,played};
  }

  // Exact minimum leads ignoring replies. Encode each rank count as a base-5 digit.
  // Any partition has one combination covering the lowest remaining rank.
  function partition(hand) {
    const weight = r => 5**(r-3);
    const encode = cards => cards.reduce((n,c)=>n+weight(c.rank),0);
    const start = encode(hand), memo = new Map([[0,0]]);
    const groups = Array.from({length:15},()=>[]);
    for (const m of E.moves(hand)) {
      const code = encode(m.cards);
      const required = [...new Set(m.cards.map(c=>weight(c.rank)))].map(w=>[w,Math.floor(code/w)%5]);
      groups[m.cards[0].rank-3].push({code, required});
    }
    function solve(n) {
      if (memo.has(n)) return memo.get(n);
      let k = 0;
      while (Math.floor(n/5**k)%5 === 0) k++;
      let best = 19;
      for (const {code,required} of groups[k]) {
        if (required.every(([w,count])=>Math.floor(n/w)%5 >= count))
          best = Math.min(best,1+solve(n-code));
      }
      memo.set(n,best);
      return best;
    }
    return cards => solve(start - encode(cards));
  }
  function choices({hand, counts, opening, target, played}, level='expert') {
    if (level === 'normal') {
      // Keep the original strategy, with only lengths for the other seats.
      return E.suggestions({hands:[hand,...counts.map(length=>({length}))],turn:0,opening,target});
    }
    const options = E.moves(hand,target,opening);
    if (level === 'easy') return options.sort((a,b)=>a.rank-b.rank || b.size-a.size);
    if (!options.length) return [];
    const left = partition(hand), base = left([]);
    const active = counts.filter(Boolean);
    const danger = Math.min(...active) <= 2;
    const unknown = Array(18).fill(0);
    for (const c of deck) unknown[c.rank]++;
    for (const c of [...hand,...played]) unknown[c.rank]--;
    for (const m of options) {
      const power = ['bomb','rocket'].includes(m.type);
      const n = m.left = left(m.cards);
      const high = ['single','pair','triple'].includes(m.type) &&
        !unknown.slice(m.rank+1).some(v=>v>=m.size);
      const feeds = active.includes(m.size) && !power && !high;
      const split = m.cards.some(c => {
        const count = hand.filter(h=>h.rank===c.rank).length;
        return (count===4 && m.size && m.cards.filter(h=>h.rank===c.rank).length<4)
          || (c.rank>=16 && hand.filter(h=>h.rank>=16).length===2 && !power);
      });
      m.reason = !n ? 'out' : power ? 'power' : high ? 'high' : split ? 'split' :
        feeds ? 'risk' : n===1 ? 'one' : n>=base ? 'breaks' : target ? 'beat' : 'group';
      m.score = !n ? -10000 : n*13 - m.size*1.4 + m.rank*.6
        + (power ? (n===1 ? -17 : danger ? 1 : 16) : 0)
        + (split ? 17 : 0) + (feeds ? 15 - m.rank*.65 : 0)
        - (high && (n===1 || danger) ? 14 : 0)
        - (danger && target?.type==='single' ? m.rank*1.4 : 0);
      m.hold = !!(n && target && !danger && (n>base || split && n>=base || power && n>=3));
    }
    return options.sort((a,b)=>a.score-b.score);
  }
  function computer(s, level) {
    const m = choices(view(s),level)[0];
    return m?.hold ? [] : ids(m);
  }
  // Open-hand lessons only. Find a shortest winning line against the actual bots.
  function solveLesson(s, level='expert') {
    const cache = new Map();
    function search(s) {
      if (s.finished.length) return s.finished[0] === 0 ? [] : null;
      const key = s.hands.map(h=>h.map(c=>c.rank).join(',')).join('/') +
        '/' + [s.turn,s.owner,s.passed.length,s.target?.type,s.target?.rank,s.target?.size].join(',');
      if (cache.has(key)) return cache.get(key);
      let best = null;
      const candidates = s.turn ? [computer(s,level)] : E.moves(s.hands[0],s.target).map(ids);
      if (!s.turn && s.target) candidates.push([]);
      for (const action of candidates) {
        const next = {...s,hands:[...s.hands],played:[...s.played],finished:[...s.finished],passed:[...s.passed]};
        E.act(next,action);
        const path = search(next);
        if (path && (!best || path.length+1 < best.length)) best = [action,...path];
      }
      cache.set(key,best);
      return best;
    }
    return search(s);
  }
  function solveTrap(state) {
    const cache=new Map();
    function search(s) {
      if(s.finished.length)return {score:s.finished[0]===0?100:-100};
      const key=s.hands.map(h=>h.map(c=>c.rank).join(',')).join('/') +
        '/' + [s.turn,s.owner,s.passed.length,s.target?.type,s.target?.rank,s.target?.size].join(',');
      if(cache.has(key))return cache.get(key);
      const sign=s.turn===0?1:-1;
      const actions=E.moves(s.hands[s.turn],s.target).map(ids);
      if(s.target)actions.push([]);
      let best;
      for(const action of actions){
        const next={...s,hands:[...s.hands],played:[...s.played],finished:[],passed:[...s.passed]};
        E.act(next,action);
        const outcome=search(next).score;
        const score=outcome-Math.sign(outcome);
        const option={score,action};
        if(!best || sign*score>sign*best.score)best=option;
      }
      cache.set(key,best);
      return best;
    }
    return search(state);
  }
  function totals(rounds) {
    const scores = [0,0,0];
    for (const r of rounds) {
      const s = replay(r);
      if (s.over) s.finished.forEach((p,i)=>scores[p]+=points[i]);
    }
    return scores;
  }
  const api = {traps,solveTrap,initial, ids, replay, view, partition, choices, computer, solveLesson, lessons, levels, totals, points};
  if (typeof module === 'undefined') root.ClimbWorkshop = api;
  else module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
