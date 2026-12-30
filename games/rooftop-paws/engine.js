/* Squares are numbered from the top left, including missing tiles. */
const Roof = (() => {
  'use strict';
  const geometry = new Map();
  function grid(n) {
    if (!geometry.has(n)) {
      const rays = Array.from({ length: n*n }, (_, i) => {
        const x = i%n, y = Math.floor(i/n);
        return [[-n,y],[1,n-1-x],[n,n-1-y],[-1,x]].map(([d,k]) =>
          Array.from({length: Math.min(3,k)}, (_, j) => i + d*(j+1)));
      });
      const near = rays.map(row => row.filter(r => r.length).map(r => r[0]));
      geometry.set(n, {n, rays, near});
    }
    return geometry.get(n);
  }

  function make(n, a, b, holes = [], doubled = []) {
    const tiles = new Uint8Array(n*n).fill(1);
    for (const i of holes) tiles[i] = 0;
    for (const i of doubled) if (tiles[i]) tiles[i] = 2;
    return { ...grid(n), tiles, cats:[a,b], turn:0, count:n*n-holes.length };
  }

  function opening(n) {
    const a = n*(n-3)+1;
    const gaps = n === 7 ? [0,6,42,48] : n === 9 ? [12,68,16,64,28,52,32,48] : [];
    return make(n, a, n*n-1-a, gaps);
  }

  function moves(s, who = s.turn) {
    const result = [], other = s.cats[1-who];
    for (const ray of s.rays[s.cats[who]]) {
      for (const to of ray) {
        if (!s.tiles[to] || to === other) break;
        result.push(to);
      }
    }
    return result;
  }

  function path(s, to) {
    const from = s.cats[s.turn], delta = to-from;
    const d = Math.sign(delta)*(Math.abs(delta) >= s.n ? s.n : 1);
    const route = [];
    if (delta && d && Math.abs(delta/d) <= 3 && Number.isInteger(delta/d)) {
      for (let i = from; i !== to; i += d) route.push(i);
    }
    return route;
  }

  // Only called with a legal destination. Keep earlier boards immutable for replay.
  function play(s, to) {
    const next = {...s, turn:1-s.turn, tiles:s.tiles.slice(), cats:s.cats.slice()};
    for (const i of path(s,to)) if (--next.tiles[i] === 0) next.count--;
    next.cats[s.turn] = to;
    return next;
  }

  // A snapshot of both sets of legal destinations, before any reply.
  function forecast(s, to) {
    if (!moves(s).includes(to)) return null;
    const next=play(s,to);
    const sides=[0,1].map(k=>{
      const before=moves(s,k), after=moves(next,k);
      return {before,after,lost:before.filter(i=>!after.includes(i))};
    });
    return {next,sides,fallen:path(s,to).filter(i=>!next.tiles[i])};
  }

  // Review only. A large roof is called a mistake only for a provably avoidable
  // one-reply trap. Smaller positions are solved all the way to the end.
  function turningPoint(positions, history, player, puzzle) {
    const replyWins=q=>moves(q).some(i=>!moves(play(q,i)).length);
    for (let i=player;i<history.length;i+=2) {
      const s=positions[i], next=positions[i+1];
      if (puzzle || s.count<=13) {
        const values=solve(s), chosen=values.find(v=>v.to===history[i]);
        if (values[0].score>0 && chosen.score<0)
          return {index:i, replies:(100+chosen.score)/2};
      } else if (replyWins(next) && moves(s).some(to=>!replyWins(play(s,to)))) {
        return {index:i, replies:1};
      }
    }
    return null;
  }

  // Exact endgames. Choose the shortest forced win or hold out as long as possible.
  function solve(s) {
    const memo = new Map();
    function search(p) {
      let id = 0;
      // Only one-layer roofs have a binary representation.
      if (p.n <= 6 && !p.tiles.includes(2)) {
        for (const tile of p.tiles) id = id*2+tile;
        id = id*1296+p.cats[p.turn]*36+p.cats[1-p.turn];
      } else {
        id = p.tiles.join('') + '/' + p.cats[p.turn] + '/' + p.cats[1-p.turn];
      }
      if (memo.has(id)) return memo.get(id);
      let best = -100;
      for (const to of moves(p)) {
        const v = -search(play(p,to));
        best = Math.max(best, v-Math.sign(v));
        if (best === 99) break;
      }
      memo.set(id,best);
      return best;
    }
    return moves(s).map(to => {
      const v = -search(play(s,to));
      return {to, score:v-Math.sign(v)};
    }).sort((a,b) => b.score-a.score);
  }

  // Count cells each cat can reach first by walking one square at a time.
  // Single steps preserve more options, especially after the roof splits.
  function estimate(s) {
    const dist = [new Uint8Array(s.n*s.n),new Uint8Array(s.n*s.n)];
    const queue = new Uint8Array(s.n*s.n);
    for (let k=0;k<2;k++) {
      const a = s.cats[s.turn^k], b = s.cats[1-(s.turn^k)], d = dist[k];
      queue[0] = a; d[a] = 1;
      for (let i=0, end=1; i<end; i++) {
        const cell = queue[i];
        for (const j of s.near[cell]) {
          if (!d[j] && s.tiles[j] && j !== b) {
            d[j] = d[cell]+1;
            queue[end++] = j;
          }
        }
      }
    }
    let land = 0, shared = 0, even = 0;
    for (let i=0;i<s.tiles.length;i++) {
      const a = dist[0][i], b = dist[1][i];
      if (a && b) {
        shared++;
        if (b === a) even++;
        else land += Math.sign(b-a);
      } else if (a || b) land += a ? 1.4 : -1.4;
    }
    const mobility = moves(s).length - moves(s,1-s.turn).length;
    return (shared ? land + even*.32 : (land-.7)*3) + mobility*1.55;
  }

  function choose(s, level, random = Math.random) {
    const options = moves(s);
    if (options.length < 2) return options[0];
    if (level === 3 || (level === 2 && s.count <= 13)) return solve(s)[0].to;
    const children = options.map(to => {
      const pos = play(s,to);
      return {to,pos,free:moves(pos,s.turn).length,enemy:moves(pos).length};
    });
    const win = children.find(c => !c.enemy);
    if (win) return win.to;
    if (level === 0) {
      const safe = children.filter(c => c.free);
      let best = -Infinity, dest;
      for (const c of safe.length ? safe : children) {
        const score = random()*11 + Math.min(6,c.free) - path(s,c.to).length*1.95;
        if (score > best) { dest=c.to; best=score; }
      }
      return dest;
    }
    // Iterative deepening with a bounded search for large boards.
    const limit = level === 1 ? 450 : 14500;
    let nodes = 0, stop = false;
    const deadline = performance.now()+(level === 1 ? 30 : 105);
    function negamax(p, depth, lo, hi) {
      const choices = moves(p);
      if (!choices.length) return -10000-p.count;
      if (!depth) return estimate(p);
      let best = -Infinity;
      for (const dest of choices) {
        nodes++;
        if (nodes > limit || (!(nodes%128) && performance.now() > deadline)) {
          stop = true;
          return 0;
        }
        const v = -negamax(play(p,dest),depth-1,-hi,-lo);
        if (stop) return 0;
        if (v > best) best = v;
        if (best > lo) lo = best;
        if (lo >= hi) break;
      }
      return best;
    }
    let selected = options[0];
    for (let depth=1; depth <= (level===1 ? 2 : 8); depth++) {
      const scored = [];
      for (const c of children) {
        const value = -negamax(c.pos,depth-1,-Infinity,Infinity);
        if (stop) break;
        scored.push({ ...c, score:value+random()*(level === 1 ? 8 : .35) });
      }
      if (stop) break;
      scored.sort((a,b) => b.score-a.score);
      selected = scored[0].to;
      if (scored[0].score > 9000) break;
      children.splice(0,children.length,...scored);
    }
    return selected;
  }
  return {make,opening,moves,path,play,forecast,turningPoint,solve,choose};
})();
if (typeof module !== 'undefined') module.exports = Roof;
