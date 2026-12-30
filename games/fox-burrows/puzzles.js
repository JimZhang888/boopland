/* Positions use the same zero-based indices as the bit sets. Level notation is
   one-based: 123 is a trail, 34 in arrows means 3 -> 4, 142 is a gate cycle. */
(() => {
  'use strict';
  const bits = mask => {
    const out = [];
    for (let i = 0; mask; i++, mask >>>= 1) if (mask & 1) out.push(i);
    return out;
  };
  const index = c => Number(c) - 1;

  function graph(points, trails, arrows = '', gates = '') {
    const n = points.length, edges = [], exits = points.map(() => 0);
    for (const trail of trails.split(' ')) {
      for (let i = 1; i < trail.length; i++) {
        let a = index(trail[i - 1]), b = index(trail[i]);
        if (arrows.includes(trail[i] + trail[i - 1])) [a,b] = [b,a];
        const one = arrows.includes(String(a+1) + (b+1));
        exits[a] |= 1 << b;
        if (!one) exits[b] |= 1 << a;
        edges.push({a,b,one});
      }
    }
    const closed = gates ? Array.from(gates, index) : [-1];
    const moves = closed.map(k => exits.map(mask => k === -1 ? mask : mask & ~(1 << k)));
    if (moves.some(row => row.includes(0))) throw new Error('No legal exit');
    const full = (1 << n) - 1;
    const level = {points, edges, n, closed, moves, full, arrows, gates};
    level.cap = solve(level)?.length;
    return level;
  }

  // A scout blocks the den being searched for exactly this jump. If all
  // exits are sealed, the fox has to wait in the same den instead.
  function exitsFor(level, turn, check) {
    const row = level.moves[turn % level.moves.length];
    return level.seal ? row.map((exits,i) => (exits & ~(1 << check)) || (1 << i)) : row;
  }

  function step(level, mask, check, turn) {
    const move = exitsFor(level, turn, check);
    let rest = mask & ~(1 << check), next = 0;
    while (rest) {
      const bit = rest & -rest;
      next |= move[31 - Math.clz32(bit)];
      rest ^= bit;
    }
    return next;
  }

  // Search the product of belief sets and gate phases. Checking a known
  // empty den is allowed: waiting for a gate can be part of a strategy.
  function solve(level, start = level.full, turn = 0) {
    if (!start) return [];
    const period = level.moves.length;
    const queue = [{mask:start, route:[]}];
    const seen = new Set([start * period + turn % period]);
    for (let head = 0; head < queue.length; head++) {
      const {mask, route} = queue[head], t = turn + route.length;
      const options = [];
      for (let k = 0; k < level.n; k++) {
        const m = step(level, mask, k, t);
        if (!m) return route.concat(k);
        options.push({m,k,rank: bits(m).length + ((mask >> k & 1) ? 0 : level.n)});
      }
      options.sort((a,b) => a.rank - b.rank);
      for (const {m,k} of options) {
        const key = m * period + (t + 1) % period;
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push({mask:m, route:route.concat(k)});
      }
    }
    return null;
  }

  function history(level, checks) {
    const states = [level.full];
    checks.forEach((k,t) => states.push(step(level,states[t],k,t)));
    return states;
  }

  // Reconstruct a single consistent walk, including the jump after the last
  // miss. A predecessor must have survived the check AND lead to the child.
  function witness(level, checks) {
    const states = history(level, checks);
    if (!states[checks.length]) return null;
    const path = [];
    path[checks.length] = bits(states[checks.length])[0];
    for (let t = checks.length - 1; t >= 0; t--) {
      const row = exitsFor(level, t, checks[t]);
      const before = bits(states[t] & ~(1 << checks[t])).filter(k => row[k] & (1 << path[t+1]));
      path[t] = before.find(k => k !== path[t+2]) ?? before[0];
    }
    return path;
  }

  function hint(level, checks) {
    const states = history(level, checks);
    for (let t = checks.length; t >= 0; t--) {
      const plan = solve(level,states[t],t);
      if (plan && plan.length <= level.cap - t) {
        const next = plan[0];
        const remaining = plan.length ? bits(step(level,states[t],next,t)).length : 0;
        return {at:t, next, plan, remaining};
      }
    }
  }
  const ring = (n, offset = 0) => Array.from({length:n}, (_,i) => {
    const a = (i+offset)*Math.PI*2/n;
    return [Math.sin(a),-Math.cos(a)];
  });
  // Trails can bend to fit a small screen. Junctions and adjacency stay the same.
  const line3 = [[0,1],[1,0],[2,1]];
  const line4 = [[0,1],[1,0],[2,1],[3,0]];
  const line5 = [[0,1],[1,0],[2,1],[3,0],[4,1]];
  const bend5 = [[0,0],[1,0],[2,1],[1,2],[0,2]];
  const line6 = [[0,0],[1,0],[2,0],[2,1],[1,1],[0,1]];
  const twoSpurs = [[1,0],[2,0],[3,1],[2,2],[1,2],[0,1],[3.5,0],[-.5,2]];
  const spoke = n => [...ring(n), [0,0]];
  const levels = [
    graph(line3,'123'),
    graph(line4,'1234'),
    graph(line5,'12345'),
    graph(line6,'123456'),

    graph([[0,0],[1,1],[2,1],[3,0],[0,2]],'1234 25'),
    graph([[0,0],[1,1],[2,1],[3,1],[4,0],[1,2],[3,2]],'12345 26 47'),
    graph([[0,0],[1,1],[2,1],[3,1],[4,1],[5,2],[2,2],[4,0],[3,0]],'123456 37 58 49'),
    graph([[0,0],[1,0],[2,1],[3,0],[4,0],[2,2],[2,3]],'12345 367'),

    graph(line5,'12345','23'),
    graph(ring(6),'1234561','12 43'),
    graph([[0,0],[1,0],[2,1],[1.4,2],[0,1.6],[3,1]],'123451 36','12'),
    graph(twoSpurs,'1234561 27 58','21 56'),

    graph(ring(4),'12341','','13'),
    graph(ring(5),'123451','','12345'),
    graph([[0,1],[1,0],[2,1],[1,2],[0,0],[2,2]],'12341 25 46','','13'),
    graph(ring(6),'1234561','','1253'),

    graph(twoSpurs,'1234561 27 58','12 45','36'),
    graph(spoke(7),'12345671 48','12','126'),
    graph(ring(8),'123456781 26','26','123'),
    graph(spoke(8),'123456781 59','12','124')
  ];
  levels[1].compact = [[0,0],[1,0],[1,1],[0,1]];
  levels[2].compact = levels[8].compact = bend5;
  levels[5].compact = [[0,0],[0,1],[1,1],[2,1],[2,0],[0,2],[2,2]];
  levels[6].compact = [[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[3,0],[1,2],[3,1]];
  levels[7].compact = [[0,0],[0,1],[1,1],[2,1],[2,0],[1,2],[2,3]];

  // A challenge is a reproducible series of three fresh gate puzzles. Keep
  // the seed so that reloading cannot change the current board or its budget.
  function challenge(seed, round) {
    let state = seed + 11111 * round;
    const random = size => {
      state = (Math.imul(1664525,state) + 1013904223) >>> 0;
      return Math.floor(state / 4294967296 * size);
    };
    const low = 4 + 2 * round, high = low + 2;
    for (let attempt = 0; attempt < 48; attempt++) {
      const n = 5 + round + random(2);
      const variety = random(round + 2);
      const spur = variety === 1, chord = variety === 3;
      const direction = variety === 2 ? '12' : chord ? '25' : '';
      const trail = '12345678'.slice(0,n) + '1' +
        (spur ? ' 4'+(n+1) : chord ? ' 25' : '');
      const pool = Array.from('12345678'.slice(0,n)).filter(k =>
        !(spur && k === '4') && !(direction === '12' && k === '3'));
      let gates = '';
      const count = Math.min(pool.length,3 + random(2));
      while (gates.length < count) gates += pool.splice(random(pool.length),1)[0];
      const level = graph(spur ? spoke(n) : ring(n),trail,direction,gates);
      if (level.cap >= low && level.cap <= high) return level;
    }
    return levels[[13,16,18][round]];
  }
  // Keep the original indices and the seeded challenge independent.
  const patrol = [
    graph(ring(4),'12341'), levels[2], graph(ring(5),'123451'), levels[3],
    levels[7], levels[11], levels[15], levels[18]
  ].map(base => {
    const level = {...base, seal:true};
    level.cap = solve(level).length;
    return level;
  });

  globalThis.Burrows = {patrol,exitsFor,bits,graph,step,solve,history,witness,hint,levels,challenge};
})();
