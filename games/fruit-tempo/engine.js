/* A table is encoded as fruit / points / beats, one triple per plate.
   Initial pockets contain unpaired fruit only. A set bit is one half-pair. */
(() => {
  'use strict';
  function table([row, pair = 0, pockets = [0,0], times = [0,0], points = [0,0]]) {
    const cards = row.split(' ').map(s => ({fruit:+s[0], points:+s[1], cost:+s[2]}));
    return {cards, pair, pockets, times, points};
  }

  function start(b, turn = 0) {
    return {left:(1 << b.cards.length) - 1, turn, stock:b.pockets, time:b.times, score:b.points};
  }

  const columns=n=>n===8?4:n===4?2:3;
  function mirror(slots,axis){
    const w=columns(slots.length),rows=slots.length/w;
    return [...slots].map((_,i)=>{
      const x=i%w,y=Math.floor(i/w);
      return slots[(axis&1?w-1-x:x)+w*(axis&2?rows-1-y:y)];
    }).join('');
  }
  // Relay tables require a shared edge with the last plate. If that plate
  // is isolated the next player is free to start a new path anywhere.
  function available(b,s){
    if(!b.relay||!Number.isInteger(s.last))return s.left;
    const width=columns(b.cards.length);
    const i=s.last,col=i%width;
    let mask=(1<<(i+width))|(i>=width?1<<(i-width):0);
    if(col>0)mask|=1<<(i-1);
    if(col<width-1)mask|=1<<(i+1);
    return (s.left&mask)||s.left;
  }

  function take(b, s, i) {
    if (!Number.isInteger(i) || i < 0 || i >= b.cards.length || !(available(b,s) & (1 << i))) {
      throw new Error('Unavailable plate');
    }
    const {fruit, points, cost} = b.cards[i];
    const p = s.turn, other = 1-p;
    const stock = s.stock.slice(), time = s.time.slice(), score = s.score.slice();
    const bonus = (stock[p] & (1 << fruit)) ? b.pair : 0;
    if (b.pair) stock[p] ^= 1 << fruit;
    score[p] += points + bonus;
    time[p] += cost;
    const left = s.left ^ (1 << i);
    const turn = time[p] < time[other] ? p : other;
    return {left, turn, stock, time, score, gain:points+bonus, bonus,...(b.relay?{last:i}:{})};
  }

  // Exact additional margin for the rabbit. Remaining plates determine total
  // time spent and the XOR of both pockets, so equal states share one search.
  function solver(b) {
    const cache = new Map();
    function margin(s) {
      if (!s.left) return 0;
      const key = (((s.left * 2 + s.turn) * 64 + s.stock[0]) * 128 + s.time[0] - s.time[1])*16 + (s.last??15);
      if (cache.has(key)) return cache.get(key);
      let best = s.turn ? Infinity : -Infinity;
      for (let bits=available(b,s); bits; bits &= bits - 1) {
        const next = take(b, s, 31-Math.clz32(bits & -bits));
        const value = margin(next) + (s.turn ? -next.gain : next.gain);
        best = s.turn ? Math.min(best,value) : Math.max(best,value);
      }
      cache.set(key,best);
      return best;
    }

    function choices(s) {
      const result = [];
      b.cards.forEach((card,i) => {
        if (!(available(b,s) & (1 << i))) return;
        const next = take(b,s,i);
        const lead = next.score[0] - next.score[1] + margin(next);
        result.push({i, next, lead, again:!!next.left && next.turn === s.turn, card});
      });
      // Equal margins: keep the turn, then take more points for less time.
      return result.sort((a,b) => (s.turn ? a.lead-b.lead : b.lead-a.lead) ||
        b.again-a.again || b.next.gain-a.next.gain || a.card.cost-b.card.cost || a.i-b.i);
    }
    return {choices};
  }
  globalThis.FruitTempo = Object.freeze({table,start,available,take,solver,mirror,columns});
})();
