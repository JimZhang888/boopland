// A turn is a square index, or SWAP. All snapshots are immutable by convention.
const Blades = (() => {
  'use strict';
  const SWAP = -1;
  function board([rows, blades, exchange, links = [], seals = []]) {
    const w = rows[0].length, h = rows.length, cells = rows.join('').split('');
    const cost = cells.map(x => Number(x) || 0);
    const adjacent = cells.map((_, i) => [i-w, i+1, i+w, i-1]
      .filter(j => cells[j] && cells[j] !== '.' &&
        Math.abs(i%w-j%w) + Math.abs(Math.floor(i/w)-Math.floor(j/w)) === 1));
    const mate = {};
    for (const [a, b] of links) { mate[a] = b; mate[b] = a; }
    const start = cells.indexOf('s'), chest = cells.indexOf('t');
    const count = cost.filter(Boolean).length;
    return {w, h, cells, start, cost, adjacent, blades, exchange, links, mate, chest, count, seals};
  }
  function initial(b) {
    return {pos:b.start, used:1<<b.start, left:b.count, power:b.blades[0], capacity:b.blades[0],
      queue:b.blades.slice(1), swapped:false, must:null};
  }
  function reason(b, s, i) {
    if (i === SWAP) {
      if (!b.exchange || s.swapped || s.queue.length < 2) return 'noSwap';
      return s.queue[0] === s.queue[1] ? 'equal' : '';
    }
    if (!Number.isInteger(i) || !b.cells[i] || b.cells[i] === '.') return 'near';
    if (s.used & (1<<i)) return 'used';
    if (s.must != null && i !== s.must) return 'pair';
    if (!b.adjacent[s.pos].includes(i)) return 'near';
    if (b.seals.includes(i)&&b.cost[i]!==s.power)return 'sealRule';
    if (b.cost[i] > s.power) return 'weak';
    return '';
  }
  const moves = (b,s) => b.adjacent[s.pos].filter(i => !reason(b,s,i));
  function step(b, s, i) {
    if (!s.left || reason(b,s,i)) return null;
    if (i === SWAP) {
      const [a,c,...others] = s.queue;
      return {...s, queue:[c,a,...others], swapped:true};
    }
    let power = s.power - b.cost[i], queue = s.queue;
    if (!power && queue.length) [power,...queue] = queue;
    const mate = b.mate[i];
    return {pos:i, used:s.used | (1<<i), left:s.left - Number(b.cost[i] > 0),
      power, queue, capacity:queue===s.queue?s.capacity:power, swapped:s.swapped, must:mate != null && !(s.used & (1<<mate)) ? mate : null};
  }
  const won = s => !s.left && !s.power && !s.queue.length;
  const treasure = (b,s) => b.chest >= 0 && !!(s.used & (1<<b.chest));
  // A visited tile blocks all future paths, including the square we just left.
  function divided(b,s) {
    let seen=s.used, reached=0;
    const stack=[s.pos];
    while(stack.length) {
      for(const i of b.adjacent[stack.pop()]) if (!(seen & (1<<i))) {
        seen |= 1<<i;
        if (b.cost[i]) reached++;
        stack.push(i);
      }
    }
    return reached < s.left;
  }
  // Search only at the last possible instant for an exchange. It commutes
  // with all strokes before the one that exhausts the current blade.
  function solve(b, state, withChest=false) {
    const failures = new Set();
    function visit(s) {
      if (!s.left) return won(s) && (!withChest || treasure(b,s)) ? [] : null;
      const key=[s.used,s.pos,s.power,+s.swapped,...s.queue].join('/');
      if (failures.has(key) || divided(b,s)) return null;
      const options=moves(b,s);
      for(const i of options) {
        const rest=visit(step(b,s,i));
        if(rest) return [i,...rest];
      }
      if (!reason(b,s,SWAP) && options.some(i=>b.cost[i] === s.power)) {
        const rest=visit(step(b,s,SWAP));
        if(rest) return [SWAP,...rest];
      }
      failures.add(key);
      return null;
    }
    return visit(state);
  }
  function replay(b, actions) {
    const states=[initial(b)];
    for(const a of actions) {
      const next=step(b,states[states.length-1],a);
      if (!next) break;
      states.push(next);
    }
    return states;
  }
  return {board,initial,step,moves,reason,won,treasure,solve,replay,divided,SWAP};
})();
if (typeof module !== 'undefined') module.exports = Blades;