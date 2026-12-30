/* Cells are bits 0..29. The live mask always includes both occupied biscuits. */
(function(root) {
  'use strict';
  function board(layout,leap=false) {
    const rows = layout.split('/'), w = rows[0].length, h = rows.length;
    const links = [], pos = [];
    let live = 0, chocolate = 0;
    if (w*h > 30 || rows.some(r => r.length !== w)) throw Error('Bad size');
    [...rows.join('')].forEach((c, i) => {
      const b = 1 << i;
      if (c !== '.') live |= b;
      if ('3ab'.includes(c)) chocolate |= b;
      if ('Aa'.includes(c)) pos[0] = i;
      if ('Bb'.includes(c)) pos[1] = i;
      links.push((i >= w ? b >>> w : 0) | (i % w ? b >>> 1 : 0) |
        (i % w < w - 1 ? b << 1 : 0) | (i < w*(h-1) ? b << w : 0));
    });
    return {layout,w,h,links,live,chocolate,pos,leap};
  }
  const first = m => 31 - Math.clz32(m & -m);
  function size(m) {
    m -= (m >>> 1) & 0x55555555;
    m = (m & 0x33333333) + ((m >>> 2) & 0x33333333);
    return (((m + (m >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
  }
  const score = (b,m) => size(m) + 2*size(m & b.chocolate);
  function area(b,m,i) {
    let seen = 0, queue = 1 << i;
    while (queue) {
      const u = first(queue);
      seen |= 1 << u;
      queue = (queue | (b.links[u] & m)) & ~seen;
    }
    return seen;
  }
  // A split is immediate, even if one island is a single square. Only an
  // unsplit position can end by the player on turn being unable to move.
  function options(b,m,x,y) {
    let mask=b.links[x]&m&~(1<<y);
    if(b.leap&&(b.links[x]&(1<<y))){
      const landing=2*y-x;
      // Check both edges to exclude horizontal wrap and invalid bit shifts.
      if(landing>=0&&landing<b.links.length&&(b.links[y]&(1<<landing)))mask|=m&(1<<landing);
    }
    return mask;
  }
  function inspect(b,m,pos,turn) {
    const a = area(b,m,pos[0]), split = !(a & (1<<pos[1]));
    const c = split ? area(b,m,pos[1]) : 0;
    const moves = split ? 0 : options(b,m,pos[turn],pos[1-turn]);
    const points = split ? [score(b,a),score(b,c)] : [0,0];
    const reason = split ? 'split' : moves ? '' : 'blocked';
    const winner = split ? (points[0]===points[1] ? -1 : +(points[0]<points[1])) : moves ? -1 : 1-turn;
    return {moves,reason,winner,points,islands:[a,c],stray:m & ~(a|c)};
  }
  function start(b,flip=0) {
    const pos = flip ? b.pos.slice().reverse() : b.pos.slice();
    return {m:b.live,pos,turn:flip,...inspect(b,b.live,pos,flip)};
  }
  function step(b,s,to) {
    if (!Number.isInteger(to) || to<0 || to>=b.links.length || !(s.moves & (1<<to))) return null;
    const pos = s.pos.slice(), m = s.m ^ (1<<pos[s.turn]), turn = 1-s.turn;
    pos[s.turn] = to;
    return {m,pos,turn,...inspect(b,m,pos,turn)};
  }
  function cells(m) {
    const list = [];
    while(m) {list.push(first(m));m &= m-1;}
    return list;
  }
  // Simultaneous breadth-first waves estimate territory only at a depth limit.
  // Full search (the default) never uses the estimate. Each ply removes a bit.
  function estimate(b,m,x,y) {
    let left = m ^ ((1<<x)|(1<<y)), a = 1<<x, c = 1<<y;
    let diff = score(b,a)-score(b,c);
    const grow = bits => {
      let mask = 0;
      while(bits) {mask |= b.links[first(bits)];bits &= bits-1;}
      return mask & left;
    };
    while(left && (a|c)) {
      a = grow(a); c = grow(c);
      left &= ~(a|c);
      diff += score(b,a) - score(b,c);
    }
    return diff;
  }
  function rank(b,s,depth=32,stats) {
    let nodes=0;
    function search(m,x,y,d,alpha,beta) {
      nodes++;
      const a = area(b,m,x);
      if (!(a & (1<<y))) return score(b,a)-score(b,area(b,m,y));
      let mask = options(b,m,x,y);
      if (!mask) return -100;
      if (!d) return estimate(b,m,x,y);
      let best = -101;
      while(mask) {
        const v = -search(m ^ (1<<x),y,first(mask),d-1,-beta,-alpha);
        if (v > best) best = v;
        if (best >= beta) break;
        if (best > alpha) alpha = best;
        mask &= mask-1;
      }
      return best;
    }
    const ranked = cells(s.moves).map(to => ({
      to, v:-search(s.m ^ (1<<s.pos[s.turn]),s.pos[1-s.turn],to,depth-1,-101,101)
    })).sort((a,c)=>c.v-a.v);
    if (stats) stats.nodes=nodes;
    return ranked;
  }
  root.Biscuit = {board,area,score,size,cells,start,step,rank};
})(globalThis);