/* Shared deterministic rules for the board, editor, generator and shortest-path hints. */
(function(root) {
  'use strict';
  const width=6, height=4, n=width*height;
  const dx=[0,1,0,-1], dy=[-1,0,1,0];
  function start(level) {return {a:level.start[0],b:level.start[1],open:false,flip:false}}
  const won=(level,s)=>s.a===level.home[0] && s.b===level.home[1] && (!level.flowers || s.picked===3);
  function reflect(d,flip) {return (d%2===+flip) ? d^2 : d}
  function hop(ground,from,d,open) {
    let p=from, events=0;
    const route=[];
    for(;;) {
      const x=p%width+dx[d], y=Math.floor(p/width)+dy[d];
      if(x<0 || x>=width || y<0 || y>=height) break;
      const next=y*width+x, t=ground[next];
      if(t==='#' || (t==='G' && !open)) break;
      p=next;
      route.push(p);
      if (t==='I') {events|=1;continue}
      if (t==='P') {
        events|=2;
        p=ground.indexOf('P')===p ? ground.lastIndexOf('P') : ground.indexOf('P');
        route.push(p);
      }
      if (t==='S') events|=4;
      if (t==='M') events|=8;
      if (t==='G') events|=16;
      break;
    }
    return {p,events,route}
  }
  function step(level,s,d) {
    // Both take the same snapshot of gates and mirror, then plates resolve together.
    const a=hop(level.tiles[0],s.a,d,s.open);
    const b=hop(level.tiles[1],s.b,reflect(d,s.flip),s.open);
    const events=a.events|b.events;
    if(a.p===s.a && b.p===s.b && !events) return null;
    const picked=(s.picked||0)|(level.flowers?.[0]===a.p?1:0)|(level.flowers?.[1]===b.p?2:0);
    return {a:a.p,b:b.p,...(level.flowers?{picked}:{}),open:s.open||!!(events&4),flip:s.flip!==!!(events&8),events,paths:[a.route,b.route]}
  }
  function search(level,s=start(level),targets=false,forbidden=0) {
    const seen=new Uint8Array(n*n*(level.flowers?16:4)), queue=[], solutions=[];
    function add(p,path,events) {
      const id=((p.a*n+p.b)*2+(+p.open))*2+(+p.flip)+(p.picked||0)*n*n*4;
      if(!seen[id]) {seen[id]=1;queue.push({s:p,path,events})}
    }
    add(s,'',0);
    for(let i=0;i<queue.length;i++) {
      const node=queue[i];
      if(!targets && won(level,node.s)) return node.path;
      if(targets && node.path.length && node.s.a!==s.a && node.s.b!==s.b &&
          level.tiles[0][node.s.a]==='.' && level.tiles[1][node.s.b]==='.') solutions.push(node);
      for(let d=0;d<4;d++) {
        const next=step(level,node.s,d);
        if(next && !(next.events&forbidden)) add(next,node.path+d,node.events|next.events);
      }
    }
    return targets ? solutions : null
  }
  const blank=()=>({start:[13,7],home:[16,10],tiles:['.'.repeat(n),'.'.repeat(n)]});
  function valid(l) {
    if(!l || ![l.start,l.home,l.tiles].every(a=>Array.isArray(a)&&a.length===2))return false;
    return l.tiles.every((g,i)=>typeof g==='string' && g.length===n && !/[^.#IPGSM]/.test(g) &&
      [0,2].includes(g.split('P').length-1) && [l.start[i],l.home[i]].every(p=>Number.isInteger(p)&&g[p]==='.') && l.start[i]!==l.home[i])
  }
  function generate(seed,chapter,rank) {
    const rand=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*m)};
    const target=[4,6,8,10,12][chapter]+Math.floor(rank*.49);
    const need=[0,1,2,20,8][chapter] | (chapter===4 && rank>=10 ? 2:0);
    let best,score=-Infinity;
    for(let attempt=0;attempt<50;attempt++){
      const l=blank();
      for(let i=0;i<2;i++) {
        const pool=Array.from({length:n},(_,i)=>i),pick=()=>pool.splice(rand(pool.length),1)[0];
        const t=[...l.tiles[i]];
        l.start[i]=pick();
        function put(s,count){for(let k=0;k<count;k++)t[pick()]=s}
        put('#',2+rand(3)+(rank>8?1:0));
        if(chapter===1 || (chapter>1 && rank%3!==0)) put('I',2+rand(2));
        if(chapter===2 || (chapter===4 && rank>=10) || (chapter===3 && rank>12)) {
          if(i===rank%2 || rank>7) put('P',2);
        }
        if(chapter===3 || (chapter===4 && rank%2)) {
          if(i===rank%2)put('S',1);
          else put('G',2);
        }
        if(chapter===4 && (i===1-rank%2 || rank>=15))put('M',1);
        l.tiles[i]=t.join('');
      }
      for(const node of search(l,start(l),true)) {
        if((node.events&need)!==need || node.path.length<3)continue;
        l.home=[node.s.a,node.s.b];
        const value= -Math.abs(node.path.length-target)+rand(100)*.0001;
        if(value<=score)continue;
        const actual=search(l);
        if(actual.length!==node.path.length) continue;
        score=value; best={...l};
      }
      if(score>=0)break;
    }
    return best || blank()
  }
  function campaign(k) {
    if(k===1) return {...blank(),start:[13,7],home:[10,16]};
    if(k===2) return {...blank(),start:[12,6],home:[14,10],tiles:['...............#........','.............##.........']};
    if(k===3) return {...blank(),start:[19,1],home:[16,16],tiles:['........#.....#.........','..........#.........#...']};
    // Alternate seeds reject a shortcut around a chapter's new tile.
    const curated={24:2751506,30:3077732,48:4056410,60:4708862,63:7922331,83:5959395,84:6013766,85:6068137,86:6122508,95:9662203,96:9716574,97:8245767,98:7537549,99:16742988};
    return generate(curated[k]||684013+k*54371, Math.floor((k-1)/20),(k-1)%20)
  }
  // One flower on each bank. Fixed positions keep old paths reproducible.
  // Each pair forces a detour beyond the ordinary shortest path.
  const gardens=[
    [16,2], [19,9], [17,9], [3,11], [15,11], [12,9], [6,5], [7,19], [17,10], [21,21],
    [14,21], [1,21], [4,11], [11,2], [16,21], [6,16], [11,23], [19,1], [13,3], [20,16],
    [8,5], [6,0], [15,4], [4,17], [17,9], [17,18], [17,8], [9,19], [19,23], [18,4],
    [4,9], [7,6], [11,17], [22,17], [13,11], [17,7], [5,23], [6,22], [6,21], [5,9],
    [13,20], [20,21], [7,17], [7,22], [20,10], [5,8], [6,23], [0,14], [5,16], [2,9],
    [4,1], [19,23], [18,11], [6,14], [3,20], [23,20], [19,14], [0,16], [18,21], [2,20],
    [21,23], [8,3], [22,20], [4,9], [18,23], [3,23], [20,0], [17,1], [5,11], [9,3],
    [11,1], [23,15], [22,21], [18,17], [21,12], [8,17], [17,11], [23,4], [21,18], [21,5],
    [21,18], [12,4], [3,11], [6,9], [15,0], [7,20], [11,5], [23,23], [0,17], [7,2],
    [0,11], [19,23], [3,11], [2,5], [11,11], [3,6], [22,6], [5,20], [12,8], [1,19]
  ];
  function garden(k, level=campaign(k)) {
    return {...level,flowers:gardens[k-1].slice()};
  }
  function daily(day) {return generate(day*5701,1+day%4,8+(day%12))}
  const api={width,height,n,reflect,start,step,won,search,valid,blank,campaign,garden,daily,generate};
  if(typeof module!=='undefined') module.exports=api;
  else root.MirrorLake=api;
})(globalThis);
