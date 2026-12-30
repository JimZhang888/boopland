/* A room is a row-major map. Digits mark the snake from red to blue.
   # is a rock, - is outside, a/b are the two fruits. A star (x) swaps all remaining fruits. */
const TwinPuzzle = (() => {
  'use strict';
  const code = String.fromCharCode;
  function room(map) {
    const rows = map.split('/'), w = rows[0].length, h = rows.length;
    const grid = rows.join(''), snake = [], fruits = [], bits = [];
    const near = Array.from(grid, (c, i) => {
      if (/\d/.test(c)) snake[+c] = code(i);
      if (c === 'a' || c === 'b' || c === 'x') {
        bits[i] = 1 << fruits.length;
        fruits.push(i);
      }
      return [i - w, i % w ? i - 1 : -1, i + w, i % w === w - 1 ? -1 : i + 1];
    });
    const start = code((1 << fruits.length) - 1) + snake.join('');
    const stars = fruits.filter(i=>grid[i]==='x');
    return { w,h,grid,near,fruits,bits,start,stars };
  }
  function fruit(r,s,i) {
    // The fruit mask already tells us how many stars were eaten.
    const original=r.grid[i];
    if(original==='x'||!r.stars.length)return original;
    let flipped=false;
    for(const j of r.stars)if(!(s.charCodeAt(0)&r.bits[j]))flipped=!flipped;
    return flipped ? (original==='a'?'b':'a') : original;
  }

  // First character = remaining fruit mask, followed by ordered occupied cells.
  // Moves 0..3 are red up/left/down/right, 4..7 are blue in the same order.
  const head = (s, side) => s.charCodeAt(side ? s.length-1 : 1);
  function step(r, s, move) {
    const side = move >> 2, i = r.near[head(s,side)][move & 3];
    if (i < 0 || i >= r.grid.length || r.grid[i] === '#' || r.grid[i] === '-') return 0;
    const cell = code(i);
    if (s.includes(cell,1)) return 1;
    const mask = s.charCodeAt(0), bite = mask & r.bits[i];
    if (bite && r.grid[i] !== 'x' && fruit(r,s,i) !== (side ? 'b' : 'a')) return side ? 3 : 2;
    const body = side ? s.slice(bite ? 1 : 2) + cell : cell + s.slice(1,bite ? undefined : -1);
    return code(mask ^ bite) + body;
  }
  const legal = s => typeof s === 'string';
  // Explore all reachable configurations, including bad bites. Reverse BFS
  // assigns the true distance from every solvable position in one pass.
  function solve(r, cap = Infinity) {
    const states = [r.start], ids = new Map([[r.start,0]]);
    const parents = [[]], edges = [], q = [], dist = [], flips = [], best = [];
    for (let i=0; i<states.length; i++) {
      if (states.length > cap) return null;
      const s = states[i], links = edges[i] = [];
      if (!s.charCodeAt(0)) { q.push(i); dist[i] = 0; flips[i] = [0,0]; continue; }
      for (let m=0; m<8; m++) {
        const n = step(r,s,m);
        if (!legal(n)) continue;
        let j = ids.get(n);
        if (j === undefined) {
          j = states.length;
          states.push(n); parents.push([]); ids.set(n,j);
        }
        parents[j].push(i);
        links.push([m,j]);
      }
    }
    for (let k=0; k<q.length; k++) {
      const j=q[k];
      for (const i of parents[j]) {
        if (dist[i] !== undefined) continue;
        dist[i] = dist[j]+1;
        q.push(i);
      }
      if (!dist[j]) continue;
      // Among shortest paths, prefer fewer handovers between moving ends.
      best[j] = [];
      flips[j] = [Infinity,Infinity];
      for (const [m,to] of edges[j]) {
        if (dist[to] !== dist[j]-1) continue;
        const end=m>>2;
        for (let side=0; side<2; side++) {
          const f = flips[to][end] + (end === side ? 0 : 1);
          if (f < flips[j][side] || (f === flips[j][side] && side === end)) {
            flips[j][side] = f; best[j][side] = m;
          }
        }
      }
    }
    return {
      count:states.length, distance:s=>dist[ids.get(s)] ?? Infinity,
      hint:(s,side)=>best[ids.get(s)]?.[side],
      switches:(s,side)=>flips[ids.get(s)]?.[side] ?? Infinity
    };
  }
  return {room,fruit,head,step,legal,solve};
})();
if (typeof module !== 'undefined') module.exports = TwinPuzzle;
