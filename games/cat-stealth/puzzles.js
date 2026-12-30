// Each row is one room. Patrols are closed paths through orthogonal waypoints (column,row).
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PawRooms = api;
})(globalThis, () => {
  'use strict';
  const W = 8, H = 6, maxSteps = 4096;
  const delta = { U:-8, R:1, D:8, L:-1, '.':0 };
  const slides = { '>':'R', '<':'L', '^':'U', v:'D' };
  const steps = Object.keys(delta);
  function adjacent(a,b) {
    return b>=0 && b<48 && Math.abs(a%W-b%W)+Math.abs((a>>3)-(b>>3))===1;
  }
  function patrol(word) {
    if (word[2]===':') {
      const fixed=[+word[0]+8*word[1]];
      fixed.facing=delta[word[3]];
      return fixed;
    }
    const points = word.split(' ').map(p=>+p[0]+8*p[1]);
    const path = [];
    points.forEach((a,i)=>{
      const b = points[(i+1)%points.length];
      if (a===b || (a%8!==b%8 && (a>>3)!==(b>>3))) throw Error(word);
      const step = Math.sign(b-a)*(a%8===b%8 ? 8 : 1);
      for (let n=a; n!==b; n+=step) path.push(n);
    });
    return path;
  }
  // Home, fish, yarn, box, key, gate, tunnels, one-way springboards.
  function room(par, paper, rows, ...dogs) {
    const tiles = rows.join('');
    const find = c => [...tiles].flatMap((v,i)=>v===c?[i]:[]);
    const routes = dogs.map(patrol);
    const cycle = routes.reduce((a,p)=>{let n=a;while(n%p.length)n+=a;return n},1);
    return {par,paper,rows,tiles,routes,cycle,home:tiles.indexOf('H'),fish:find('F'),yarn:tiles.indexOf('Y'),tunnels:find('O'),cache:new Map()};
  }
  const rooms = [
    // 1 · Watching the next step
    room(18,1,[
      '...#....',
      '...#.Y..',
      '..FB.F..',
      '.#.....#',
      '..H..#..',
      '........'], '70 72 42 40'),
    room(28,1,[
      '...Y....',
      '.##..#F.',
      'F..B.#..',
      '...#....',
      '.#...B#.',
      '...H....'], '22 42 40 30 32'),
    room(30,1,[
      '...F.#.Y',
      '.#.#.B..',
      '...#.#..',
      'H.B..#.F',
      '.#.#....',
      '..F..#..'], '20 25'),
    room(36,1,[
      'F...#..F',
      '##.B..#.',
      '....#...',
      '.##.#.#.',
      'Y..B..F.',
      '....H...'], '21 51 54 34 31'),
    // 2 · Two sets of paws
    room(33,1,[
      '..F...Y.',
      '.#.##.#.',
      '...B...F',
      '.##..##.',
      '.F..B...',
      '...H....'], '02 72','70:L'),
    room(34,1,[
      'Y.#...F.',
      '..#.#.#.',
      'B...#B..',
      '.##.#.#.',
      'F...#..F',
      '..#..H..'], '00 04 34 32 02','50 70 74 54'),
    room(34,1,[
      'H..#..F.',
      '.#....#.',
      '..B##...',
      'F...B.#Y',
      '##.#....',
      '..F..##.'], '31 51 54 44 43 23 21','25 20'),
    room(36,1,[
      '...F....',
      'F#.#.##Y',
      '..B..B..',
      '.#.#..#.',
      '.F...#F.',
      '...H....'], '00 70 72 02','74:L'),
    // 3 · Brass keys
    room(36,1,[
      '...#..F.',
      '.K.#.#..',
      '...G.B..',
      '.#.#.#.Y',
      '.H.#....',
      '...#..F.'], '20 25','60 65'),
    room(38,1,[
      '..Y..#F.',
      '.###.#..',
      'F.B..G..',
      '..#..#..',
      '#.#B.#..',
      'H..K.G..'], '02 42 45 35 32','60 65'),
    room(42,1,[
      'K...#..F',
      '.##.G.B.',
      '..B.#.#.',
      'F.#.#.#Y',
      '....G...',
      '..#H#F..'], '00 30 34 04','71:U'),
    room(39,2,[
      'F..G..Y.',
      '.#.#.##.',
      '...#B..F',
      '##G##.#.',
      '.B...K..',
      'F..#..H.'], '00 20 22 02','72 42 40 70','64 24'),
    // 4 · Paired tunnels
    room(32,1,[
      'F..#..Y.',
      '..O#.##.',
      '.#.#..O.',
      '..B#.#..',
      '.#.#.B.F',
      'H..#....'], '20 25','40 45 75 70'),
    room(29,1,[
      '...Y..F.',
      'O##.##..',
      '..B...#.',
      '.#.#.B..',
      'F#...##O',
      '...H....'], '00 70 73 43 42 02','22 25 45 42'),
    room(42,1,[
      'Y..#..K.',
      '##G#.#..',
      '...#B#F.',
      '.B.O.#..',
      '.#.#.##.',
      'F..#H..O'], '02 22 25 05','40 70 75 45'),
    room(34,2,[
      '..F.#..Y',
      '.##.#O#.',
      '..B...G.',
      '.#.#.##F',
      'K..#B...',
      'O#..H.#.'], '00 30 32 02','74:U'),
    // 5 · Springboards
    room(35,1,[
      'Y..#...F',
      '.#.B.#..',
      '..>..#..',
      '.#.#.<..',
      '.F.#.B#.',
      'H..#....'], '20 25','40 45'),
    room(31,1,[
      'F..v..Y.',
      '.#...##.',
      '.B.#..>F',
      '##.B.#..',
      '.F...#..',
      '..^..H..'], '00 40 44 24 22 02','70 75'),
    room(33,1,[
      '....#.Y.',
      '.##.G.#.',
      '..K.#.B.',
      '.#>.#.#F',
      'F#..G...',
      'H..^#F..'], '00 30 32 02','50 70 74 54'),
    room(36,2,[
      'F..#K.O.',
      '.#v#.#.F',
      '..B..#..',
      '#.#G##.#',
      'Y.<..B..',
      'O#..H.#F'], '00 20 22 02','70:D','34 64'),
    // 6 · Night shift
    room(30,2,[
      'O..F#..Y',
      '.##.G.#.',
      '...B#.F.',
      '.#v.#.#.',
      'F#..G.B.',
      '..K.#H.O'], '00 30 32 02','23 25','50 70 74 54'),
    room(38,2,[
      'F..#Y..F',
      '.#B#.#..',
      '...G..O.',
      '##.##.#.',
      'K..>..BF',
      'O#..H#..'], '00 20 22 02','60:R','24 74'),
    room(28,2,[
      '...K..#O',
      'F##.#B#.',
      '...B#..F',
      '.#.#G#.#',
      'O#..>..Y',
      '.F..H#..'], '00 30 32 02','23 25','50 52 62 64 54 64 62 52'),
    room(30,2,[
      'Y..#F..O',
      '.#B#.#..',
      'F..G..#K',
      '.#^#B.#.',
      '...#..>F',
      'O#.H.#..'], '00 20 24 04','50:L','75:U')
  ];
  function initial(level) {
    return {at:level.home,turn:0,mask:0,key:false,yarn:false,left:level.paper,focus:-1,timer:0,status:'playing'};
  }
  // The striped squares always show the result of the upcoming beat, including a dog's landing tile.
  function danger(level,s) {
    const id = ((s.turn%level.cycle)*4+s.focus+1)*2+Number(s.key);
    if (level.cache.has(id)) return level.cache.get(id);
    const squares = new Set();
    level.routes.forEach((route,i)=>{
      const n = (s.turn+1)%route.length, at = route[n], step = route.facing || route[(n+1)%route.length]-at;
      squares.add(at);
      if (i===s.focus) return;
      let a=at;
      for(let j=0;j<2;j++){
        const b=a+step;
        if(!adjacent(a,b)||level.tiles[b]==='#'||(level.tiles[b]==='G'&&!s.key))break;
        squares.add(b); a=b;
      }
    });
    for(const n of squares) if(level.tiles[n]==='B')squares.delete(n);
    level.cache.set(id,squares);
    return squares;
  }
  function move(level,s,action) {
    if(s.status!=='playing')return null;
    const toss = ['0','1','2'].includes(action);
    let at=s.at;
    if(toss) {
      if(!s.left || !level.routes[+action] || +action===s.focus)return null;
    } else if(action!=='.') {
      if(!Object.hasOwn(delta,action))return null;
      at+=delta[action];
      if(!adjacent(s.at,at)||level.tiles[at]==='#'||(level.tiles[at]==='G'&&!s.key))return null;
      if(level.tiles[at]==='O')at=level.tunnels.find(p=>p!==at);
      else if(slides[level.tiles[at]])at+=delta[slides[level.tiles[at]]];
    }
    const before = toss ? {...s,focus:+action} : s;
    const timer = toss ? 3 : Math.max(0,s.timer-1);
    const fish=level.fish.indexOf(at);
    const mask=fish<0?s.mask:s.mask|(1<<fish);
    const caught=danger(level,before).has(at);
    const won=at===level.home && mask===(1<<level.fish.length)-1;
    return {at,turn:s.turn+1,mask,key:s.key||level.tiles[at]==='K',yarn:s.yarn||at===level.yarn,
      left:s.left-Number(toss),timer,focus:timer?before.focus:-1,status:caught?'caught':won?'won':'playing'};
  }
  // Only the requested step is considered. Waiting in a swept square is fatal,
  // and doors, distractions and tunnel exits use the ordinary turn rules.
  function opening(level,s,a) {
    if(!Object.hasOwn(delta,a)||a==='.')return null;
    for(let n=0;n<=12 && s?.status==='playing' && s.turn<maxSteps;n++){
      const next=move(level,s,a);
      if(!next)return null;
      if(next.status!=='caught')return {wait:n,before:s,after:next};
      s=move(level,s,'.');
    }
    return null;
  }
  function replay(level,path) {
    if(typeof path!=='string'||path.length>maxSteps)return null;
    const frames=[initial(level)];
    for(const a of path){
      const next=move(level,frames.at(-1),a);
      if(!next)return null;
      frames.push(next);
    }
    return frames;
  }
  function stars(level,s){return s.status==='won'?1+Number(s.turn<=level.par)+Number(s.yarn):0}
  // Reverse distances in a room without moving dogs are a consistent lower bound.
  // Include gates, collected fish, yarn, springs and both tunnel directions.
  const label = s => ((s.mask*2+Number(s.key))*2+Number(s.yarn))*48+s.at;
  function bounds(l,wantYarn) {
    const edges=[], dist=[], queue=[];
    const full=(1<<l.fish.length)-1;
    for(let mask=0;mask<=full;mask++) for(const key of [false,true]) for(const yarn of [false,true]){
      for(let at=0;at<48;at++){
        if(l.tiles[at]==='#')continue;
        const s={...initial(l),mask,key,yarn,at}, id=label(s);
        if(at===l.home && mask===full){
          if(!wantYarn||yarn){queue.push(id);dist[id]=0}
          continue;
        }
        for(const a of steps.slice(0,4)){
          const n=move(l,s,a);
          if(n)(edges[label(n)]??=[]).push(id);
        }
      }
    }
    for(let j=0;j<queue.length;j++){
      const k=queue[j];
      for(const prev of edges[k]||[])if(dist[prev]===undefined){
        dist[prev]=1+dist[k]; queue.push(prev);
      }
    }
    return dist;
  }
  function solve(level,start=initial(level),wantYarn=true,noPaper=false,actions=steps) {
    const dist=level['bound'+wantYarn]??=bounds(level,wantYarn);
    const buckets=[], seen=new Map();
    const possible=noPaper?actions:actions.concat(level.routes.map((_,i)=>String(i)));
    function enqueue(s,path) {
      const id=label(s);
      if(dist[id]===undefined||s.status==='caught')return;
      const key=((((s.turn%level.cycle*3072+id)*3+s.left)*4+s.focus+1)*4+s.timer);
      if(seen.get(key)<=s.turn)return;
      seen.set(key,s.turn);
      (buckets[path.length+dist[id]]??=[]).push({s,path,key});
    }
    enqueue(start,'');
    for(let j=0;j<buckets.length;j++){
      const q=buckets[j];
      while(q?.length) {
        const {s,path,key}=q.pop();
        if(s.status==='won')return path;
        if(seen.get(key)<s.turn)continue;
        for(const a of possible) {
          const n=move(level,s,a);
          if(n)enqueue(n,path+a);
        }
      }
    }
    return null;
  }
  function clean(raw) {
    let previous=true;
    const best=rooms.map((l,i)=>{
      const path=raw?.best?.[i];
      previous=previous&&replay(l,path)?.at(-1).status==='won';
      return previous?path:'';
    });
    let unlocked=best.findIndex(x=>!x);
    if(unlocked<0)unlocked=rooms.length-1;
    const index=Number.isInteger(raw?.index)&&raw.index>=0&&raw.index<=unlocked?raw.index:unlocked;
    const path=index===raw?.index&&replay(rooms[index],raw?.path)?.at(-1).status==='playing'?raw.path:'';
    return {best,unlocked,index,path,classic:raw?.classic===true};
  }
  // Keep independently replayable wins behind a gap out of both the star
  // total and room picker until every preceding route has been won.
  function notebook(raw) {
    const save=clean(raw);
    const pending=rooms.map((room,i)=>{
      const route=raw?.best?.[i];
      return i>save.unlocked && replay(room,route)?.at(-1).status==='won' ? route : '';
    });
    function pack() {
      const best=save.best.map((route,i)=>route||pending[i]);
      if(pending[save.unlocked]) {
        const repaired=clean({best});
        save.best=repaired.best;
        save.unlocked=repaired.unlocked;
      }
      return {...save,best};
    }
    return {save,pack};
  }
  return {clean,notebook,W,H,maxSteps,adjacent,rooms,move,opening,danger,initial,replay,solve,stars,delta,slides};
});
