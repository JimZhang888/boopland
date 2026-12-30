(function (root) {
  'use strict';
  const same = (a, b) => Boolean(a && b && a[0] === b[0] && a[1] === b[1]);
  const key = p => p.join(',');
  function expand(turns) {
    const path = [turns[0].slice()];
    for (const target of turns.slice(1)) {
      const p = path.at(-1).slice();
      if (p[0] !== target[0] && p[1] !== target[1]) throw Error('Diagonal route');
      while (!same(p, target)) {
        p[0] += Math.sign(target[0] - p[0]);
        p[1] += Math.sign(target[1] - p[1]);
        path.push(p.slice());
      }
    }
    return path;
  }
  // Each route is a shortest solution. House indices refer to its expanded path.
  const designs = [
    [5, [[0,4],[0,1],[2,1],[2,3],[4,3],[4,0]], [3,5,7,9], [[1,3],[2,0],[3,1]]],
    [5, [[0,0],[2,0],[2,2],[1,2],[1,4],[4,4],[4,1]], [2,4,8,11], [[1,1],[2,3],[0,3],[4,0]]],
    [5, [[0,4],[0,0],[4,0],[4,3],[2,3],[2,2],[3,2]], [14,3,7,11], [[1,3],[1,1],[2,1],[3,1]]],
    [6, [[0,5],[0,2],[1,2],[1,4],[4,4],[4,2],[3,2],[3,0],[4,0],[4,1],[5,1],[5,5]], [3,14,4,8,16], [[2,1],[2,3],[3,3],[3,5],[5,0]]],
    [6, [[0,0],[5,0],[5,3],[4,3],[4,2],[2,2],[2,5],[4,5],[4,4],[3,4]], [3,8,16,12,18], [[0,2],[1,2],[1,3],[3,1],[3,3],[1,5]]],
    [6, [[0,5],[0,0],[3,0],[3,2],[5,2],[5,5],[2,5],[2,4],[3,4]], [19,3,7,11,15], [[1,4],[1,1],[2,1],[4,1],[4,4],[5,0]]],
    [6, [[0,0],[2,0],[2,2],[0,2],[0,4],[1,4],[1,5],[5,5],[5,2],[4,2],[4,3],[3,3],[3,2]], [7,12,17,2,19], [[1,1],[1,3],[2,4],[3,4],[4,4]]],
    [6, [[0,2],[1,2],[1,4],[2,4],[2,5],[4,5],[4,3],[3,3],[3,1],[2,1],[2,0],[5,0],[5,4]], [14,19,11,1,6], [[0,4],[2,2],[2,3],[3,4],[4,2]]],
    [7, [[0,6],[0,5],[1,5],[1,4],[0,4],[0,2],[3,2],[3,1],[4,1],[4,3],[6,3],[6,5],[5,5],[5,6],[2,6]], [6,10,3,12,15,19], [[1,1],[2,1],[2,3],[3,3],[3,5],[5,2],[5,4],[1,6]]],
    [7, [[0,0],[4,0],[4,2],[0,2],[0,4],[2,4],[2,6],[6,6],[6,4],[3,4],[3,3],[2,3]], [4,22,17,11,6,25], [[1,1],[3,1],[5,1],[5,3],[5,5],[1,5],[3,5],[1,3]]],
    [7, [[0,6],[2,6],[2,4],[0,4],[0,0],[4,0],[4,2],[3,2],[3,3],[6,3],[6,6],[4,6],[4,5],[3,5]], [3,8,13,17,20,25], [[1,5],[1,1],[2,1],[3,1],[5,0],[5,2],[5,5],[3,6]]],
    [7, [[0,0],[6,0],[6,6],[0,6],[0,2],[2,2],[2,4],[4,4],[4,3],[3,3]], [21,15,9,3,25,29], [[1,3],[1,5],[3,5],[5,5],[5,3],[5,1],[3,1]]]
  ];
  const levels = designs.map(([size, turns, homes, obstacles], index) => {
    const solution = expand(turns);
    return {
      id: index + 1, size, solution, start: solution[0], finish: solution.at(-1),
      houses: homes.map(i => solution[i]), target: solution.length - 1,
      obstacles: obstacles.map((position, i) => ({ position, type: ['tree', 'rock', 'water'][(i + Math.floor(index / 4)) % 3] }))
    };
  });
  const create = level => ({ level, path: [level.start.slice()], won: false });
  const connected = state => state.level.houses.filter(h => state.path.some(p => same(h, p))).length;
  function undo(state) {
    if (state.path.length < 2) return false;
    state.path.pop(); state.won = false; return true;
  }
  function stars(state) {
    if (!state.won) return 0;
    const extra = state.path.length - 1 - state.level.target;
    return extra <= 0 ? 3 : extra <= 2 ? 2 : 1;
  }
  const winds = { '>':[1,0], '<':[-1,0], '^':[0,-1], v:[0,1] };
  function parse(map, id) {
    const rows = map.split('/');
    const l = { id, size:rows.length, houses:[], numbers:[], obstacles:[], special:[] };
    rows.forEach((row,y) => {
      if (row.length !== rows.length) throw Error('Bad row ' + id);
      [...row].forEach((c,x) => {
        const p = [x,y];
        if (c === 'S') l.start = p;
        if (c === 'F') l.finish = p;
        if (c === '#') l.obstacles.push({ position:p, type:['tree','water','rock'][(x+y*2+id+l.obstacles.length)%3] });
        if (/[H1-9]/.test(c)) l.houses.push(p);
        if (/[1-9]/.test(c)) l.numbers[Number(c)-1] = p;
        if ('GK-|<>^v'.includes(c)) l.special.push({ position:p, kind:c });
      });
    });
    return l;
  }

  // Board edges are directed. Move validation and search use the same edge rules.
  function edge(a,b,dx,dy) {
    if ((a === '-' || b === '-') && dy || (a === '|' || b === '|') && dx) return 'bridge';
    if (winds[a] && !same(winds[a],[dx,dy])) return 'wind';
    return '';
  }
  const isVisited = (s,p) => s.path.some(q => same(q,p));
  const kind = (l,p) => l.special?.find(o => same(o.position,p))?.kind;
  const collected = s => (s.level.special || []).filter(o => isVisited(s,o.position));
  function reason(s,p) {
    if (s.won) return 'done';
    const l=s.level, last=s.path.at(-1);
    if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isInteger) || p.some(v => v < 0 || v >= l.size)) return 'outside';
    if (same(last,p)) return 'same';
    const dx=p[0]-last[0], dy=p[1]-last[1];
    if (Math.abs(dx)+Math.abs(dy) !== 1) return 'adjacent';
    if (same(p,s.path.at(-2))) return 'undo';
    if (l.obstacles.some(o => same(o.position,p))) return 'obstacle';
    if (isVisited(s,p)) return 'crossing';
    const a=kind(l,last), b=kind(l,p);
    const block=edge(a,b,dx,dy);
    if (block) return block;
    if (b === 'G' && !collected(s).some(o=>o.kind==='K')) return 'locked';
    const n=l.numbers?.findIndex(q=>same(p,q));
    if (n>0 && !isVisited(s,l.numbers[n-1])) return 'order';
    if (l.schedule) {
      const beat=s.path.length;
      if (l.schedule.some(o => (o.step===beat)!==same(o.position,p) ||
        (same(p,l.finish)&&beat<o.step))) return 'offTime';
    }
    if (same(p,l.finish)) {
      if (connected(s)!==l.houses.length) return 'missing';
      if (l.special && collected(s).length!==l.special.length) return 'missMark';
    }
    return 'move';
  }
  function move(s,p) {
    const why=reason(s,p);
    if (why==='undo') { undo(s); return { changed:true, reason:why }; }
    if (why!=='move') return { changed:false, reason:why };
    s.path.push(p.slice());
    s.won=same(p,s.level.finish);
    return { changed:true, reason:s.won?'win':'move' };
  }
  function restore(l,path) {
    if (!Array.isArray(path) || !path.length || path.length>l.size*l.size || !Array.isArray(path[0]) ||
      path[0].length!==2 || !same(l.start,path[0])) return null;
    const s=create(l);
    for (const p of path.slice(1)) {
      if (reason(s,p)!=='move') return null;
      move(s,p);
    }
    return s;
  }
  // Enumerate simple paths on these small, bounded maps once. Retain all lengths
  // for prefix hints, not just ties at the global minimum.
  const cache = new WeakMap();
  function routes(l) {
    if (cache.has(l)) return cache.get(l);
    const n=l.size, ix=([x,y])=>y*n+x;
    const cells=Array.from({length:n*n},(_,i)=>[i%n,Math.floor(i/n)]);
    const used=new Uint8Array(cells.length), required=used.slice(), before=new Int16Array(cells.length).fill(-1);
    const types=[];
    for (const p of l.houses) required[ix(p)]=1;
    for (const o of l.obstacles) used[ix(o.position)]=1;
    for (const {position,kind} of l.special||[]) {
      types[ix(position)]=kind;
      required[ix(position)]=1;
    }
    if (types.includes('G')) before[types.indexOf('G')]=types.indexOf('K');
    l.numbers?.forEach((p,i)=>{ if(i) before[ix(p)]=ix(l.numbers[i-1]); });
    const adjacent=cells.map(([x,y],i)=>Object.values(winds).flatMap(([dx,dy])=>{
      const a=x+dx,b=y+dy,j=b*n+a;
      return a>=0 && b>=0 && a<n && b<n && !edge(types[i],types[j],dx,dy) ? [j] : [];
    }));
    const end=ix(l.finish), path=[], all=[];
    function walk(i,left) {
      if (i===end) {
        if (!left) all.push([...path,cells[i]]);
        return;
      }
      path.push(cells[i]); used[i]=1;
      for (const j of adjacent[i]) {
        if (!used[j] && (before[j]===-1 || used[before[j]])) walk(j,left-required[j]);
      }
      path.pop(); used[i]=0;
    }
    walk(ix(l.start),required.reduce((a,b)=>a+b,0));
    all.sort((a,b)=>a.length-b.length);
    cache.set(l,all);
    return all;
  }
  function solve(l) {
    const all=routes(l);
    l.solution=all[0];
    l.target=(l.solution?.length || 0)-1;
    return l;
  }
  function advice(s) {
    let paths=routes(s.level), i=1;
    for (; i<s.path.length; i++) {
      const rest=paths.filter(path=>same(path[i],s.path[i]));
      if (!rest.length) break;
      paths=rest;
    }
    return { back:s.path.length-i, route:paths[0], best:paths[0].length-1 };
  }
  const maps = [
    // Bell lane
    'S..2F/.#.#./1..../.#.../..H..',
    '..1..S/.##.../H...#./.#.2../...#../F.H.3.',
    'H...../.#.S#./.2...1/..F.../...#../..3.H.',
    '1.2.H../.#.#.#./.....#./.#.S.#./H..#..3/.#...#./..4...F',
    // Locksmith quarter
    'S..GF/.#.../...H./...#./K..H.',
    '.K...H/.##.#./H...#./..#..G/.#..../S...HF',
    '..H.../.#..#./.G#..K/F..#../....#./.H.S.H',
    'H.....K/.#...#./..H#.../.#.S.#./..#..H./.#..#../F.G...H',
    // Wind passes
    'S.>../...#./H...H/.#.#./.F...',
    '..H..F/.#..#./.v..../..#..H/.#..^./S..H..',
    'H..>../.#.#.H/..#.../S..v#./.#..../..H..F',
    '..H...F/...#.#./...<..H/.#..#../H..#.^./.#...#./S..>..H',
    // Mill bridges
    'S..H./...../..-../.#.../H...F',
    '..H..S/.#..#./|....H/..#.../.#..#./..H-.F',
    'H..#../....H./..-.|#/.#..../S..#../..H..F',
    'S..H..F/.....#./.|.#..|/..#.#../H..-..H/.#...#./..H....',
    // Ferry markets
    'S..#..K/.#..1#./..H#.../.#...#./...G..2/.#..#../H..3..F',
    'S..>.H./.#..#../.2...1./..F#.#./.#...<./...#.../.H..3..',
    '......H/K..#.#./..-..#./H.#.S../.#..#.G/..|.#../H....F.',
    'F..#..H/.#.-.#./..H...^/.#...#./....-../.#...#./H..<..S',
    // Summit loop
    'S..1..K/.#...#./..H#.../.#.G.#./..#..2./.#...#./.3.>.F.',
    '..H..1./.#..#../.2..-.#/..F#.../....#v./...-.../S...3.H',
    'H....K./.#..#../..-..#./.#.S..v/.G..#../.#.#..|/F..H..H',
    'S..1..K/....#../.|.#..2/..H.G#./.#..#../...#.v./3..-..F'
  ];
  maps.forEach((map,i)=>levels.push(solve(parse(map,i+13))));

  // An extra stop outside every shortest road creates a new, longer optimum.
  // Prefer stops that still leave room for all three star bands.
  function detours(l) {
    const lengths=new Map();
    for (const path of routes(l)) for (const p of path) {
      if (!lengths.has(p)) lengths.set(p,new Set());
      lengths.get(p).add(path.length-1);
    }
    return [...lengths].filter(([,s])=>!s.has(l.target)).map(([point,s])=>{
      const target=Math.min(...s);
      return { point, target, bands:s.has(target+2) && s.size>=3 };
    }).sort((a,b)=>Number(b.bands)-Number(a.bands) || b.target-a.target);
  }
  const extras=new WeakMap();
  function bonus(l) {
    if (!extras.has(l)) extras.set(l,solve({ ...l, bonus:true,
      special:[...l.special||[],{ kind:'P', position:detours(l)[0].point }] }));
    return extras.get(l);
  }
  // Local calendar day. Choose a proven detour and relocate an unnumbered
  // house onto it. The same witness guarantees that the new map is soluble.
  function daily(day) {
    let seed=Date.parse(day+'T00:00:00Z')/86400000;
    const round=Math.floor(seed/24);
    const pick=list=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return list[Math.floor(seed/4294967296*list.length)];
    };
    const base=levels[12+((seed%24)+24)%24];
    const stop=pick(detours(base)).point;
    const witness=pick(routes(base).filter(path=>path.includes(stop)));
    const free=witness.filter(p=>!same(p,stop) && !same(p,base.start) && !same(p,base.finish)
      && !kind(base,p) && !base.houses.some(h=>same(h,p)));
    const ordinary=base.houses.filter(h=>!base.numbers.some(q=>same(h,q)));
    const removed=pick(ordinary);
    const relocated=pick(free);
    const houses=[...base.houses.filter(h=>h!==removed),relocated];
    // After all eight orientations, add a second call along the same road
    // before repeating the orientation cycle.
    if(round&8) houses.push(pick(free.filter(p=>p!==relocated)));
    const turns=round&3, flip=!!(round&4);
    function transform([x,y]) {
      const end=base.size-1;
      if (flip) x=end-x;
      for(let i=0;i<turns;i++) [x,y]=[end-y,x];
      return [x,y];
    }
    function rotate(c) {
      if ('-|'.includes(c) && turns%2) return c==='-'?'|':'-';
      if (!winds[c]) return c;
      const cycle='>v<^';
      if (flip && winds[c][0]) c=c==='>'?'<':'>';
      return cycle[(cycle.indexOf(c)+turns)%4];
    }
    return solve({ id:base.id, date:day, size:base.size, start:transform(base.start), finish:transform(base.finish),
      houses:houses.map(transform), numbers:base.numbers.map(transform),
      obstacles:base.obstacles.map(o=>({type:o.type, position:transform(o.position)})),
      special:[...base.special,{kind:'P',position:stop}].map(o=>({kind:rotate(o.kind),position:transform(o.position)}))
    });
  }
  // Timetables are independent of the daily seed and parcel routes.
  // Each clock sits on an empty square, and each requires a longer road.
  const schedules=[
    [[1,1,6]],
    [[3,3,8]],
    [[0,0,8]],
    [[1,4,10]],
    [[5,4,11]],
    [[3,3,11]],
    [[1,4,11]],
    [[2,4,10]],
    [[2,2,20]],
    [[4,5,13]],
    [[6,3,15]],
    [[5,6,15]],
    [[2,3,9]],
    [[1,4,10]],
    [[3,3,12]],
    [[2,2,4]],
    [[1,4,7]],
    [[4,3,16]],
    [[3,0,11]],
    [[3,0,11]],
    [[4,4,8]],
    [[4,5,6]],
    [[4,1,12]],
    [[0,1,27]],
    [[1,0,3],[3,1,6]],
    [[2,2,11],[4,5,22]],
    [[3,2,11],[4,5,21]],
    [[0,3,11],[4,4,20]],
    [[3,1,14],[4,4,24]],
    [[0,2,14]],
    [[3,4,2],[5,4,28]],
    [[6,4,2],[2,3,15]],
    [[3,5,14],[4,6,28]],
    [[6,1,13],[2,4,36]],
    [[6,0,16],[0,5,31]],
    [[3,3,14],[5,6,35]]
  ];
  const errands=new WeakMap();
  function clockwork(l) {
    if(!errands.has(l)){
      const schedule=schedules[l.id-1].map(([x,y,step])=>({position:[x,y],step}));
      const timed={...l,schedule};
      cache.set(timed,routes(l).filter(path=>schedule.every(o=>same(path[o.step],o.position))));
      errands.set(l,solve(timed));
    }
    return errands.get(l);
  }
  const api = { clockwork, levels, create, move, undo, connected, stars, same, key, expand, routes, parse, advice, reason, kind, collected, restore, winds, isVisited, daily, bonus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OneRoad = api;
})(typeof window === 'undefined' ? globalThis : window);
