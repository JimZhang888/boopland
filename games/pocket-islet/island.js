/* Axial coordinates. Each column records its buried layers, bottom first.
   The visible surface alone supplies edges. All scoring, including previews,
   is derived from that surface, so replacing an edge can cost points. */
const Islet = (() => {
  'use strict';
  const dirs = [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
  const types = ['home','water','wheat','mill','wood','bloom'];
  const recipes = [
    ['village',0,0,6], ['farm',2,3,8], ['falls',1,1,10],
    ['wheel',0,1,7], ['river',1,1,3], ['canal',1,2,4],
    ['forest',4,4,5], ['orchard',4,5,6], ['garden',0,5,5],
    ['trail',0,4,3], ['harvest',0,2,3], ['meadow',5,5,4]
  ];
  // [turn budget, score, links, radius, starter columns, guaranteed picks, missing cells]
  const levels = [
    [6,62, {village:2}, 2, [[0,0,'41'],[-1,1,'1'],[0,1,'0'],[-1,0,'44'],[1,-1,'3'],[1,0,'2']], '005041'],
    [7,66, {farm:3}, 2, [[0,0,'2'],[0,-1,'44'],[1,0,'0'],[-1,1,'5'],[-1,0,'2']], '3232043'],
    [8,74, {falls:3}, 2, [[0,0,'41'],[1,-1,'4'],[-1,0,'0'],[0,1,'2'],[1,0,'3']], '11012141'],
    [9,85, {wheel:4}, 2, [[-1,0,'1'],[0,0,'4'],[1,0,'1'],[0,-1,'5'],[1,-1,'45']], '010401501', [[0,2],[0,-2]]],
    [9,98, {orchard:4,forest:2}, 2, [[-1,0,'5'],[-1,1,'0'],[0,0,'4'],[1,-1,'1'],[1,0,'41']], '454541450', [[2,-2],[-2,2]]],
    [10,106, {canal:4,farm:4}, 2, [[-1,-1,'3'],[-1,0,'2'],[0,0,'1'],[1,0,'5'],[1,1,'0']], '2123312321', [[-2,2],[2,-2],[2,-1]]],
    [11,121, {garden:5,village:4}, 3, [[-1,0,'0'],[-1,1,'00'],[0,0,'45'],[1,-1,'4'],[1,0,'1'],[0,-1,'5']], '05005401505', [[-1,2],[0,1],[1,1]]],
    [12,144, {falls:6,river:3}, 2, [[0,-1,'441'],[0,0,'4'],[0,1,'1'],[-1,1,'0'],[1,-1,'3']], '111210141101', [[2,-1],[-2,1],[1,1],[-1,-1]]],
    [13,153, {wheel:5,farm:5}, 3, [[-1,0,'1'],[0,0,'41'],[1,0,'1'],[-1,1,'2'],[1,-1,'3'],[0,-1,'4']], '3021302120103', [[-1,-1],[1,1],[0,-2],[0,2]]],
    [14,157, {orchard:6,garden:6}, 3, [[-1,1,'5'],[1,-1,'45'],[0,0,'44'],[1,0,'0'],[-1,0,'1']], '54054045051405', [[0,1],[0,-1],[-2,2],[2,-2]]],
    [15,181, {falls:7,wheel:6}, 3, [[0,0,'441'],[-1,0,'41'],[0,1,'2'],[1,-1,'0'],[1,0,'4'],[-1,1,'3']], '101110110141010', [[2,0],[-2,0],[2,-2],[-2,2],[0,2],[0,-2]]],
    [16,198, {farm:6,village:5,falls:5}, 3, [[-1,0,'3'],[0,-1,'0'],[1,-1,'1'],[1,0,'2'],[0,1,'0'],[-1,1,'41']], '0312012310013120', [[0,0],[-2,1],[2,-1],[1,-2],[-1,2]]]
  ];
  const free = levels.length;
  const key = (q,r) => q+','+r;
  const around = ({q,r},d) => key(q+dirs[d][0],r+dirs[d][1]);
  const column = (q,r,stack) => ({q,r,stack,h:stack.length,t:+stack.slice(-1),id:key(q,r)});
  const seedOf = n => 1103 + n * 719;
  function random(seed) {
    let state = seed | 0;
    return () => {
      state = (Math.imul(state,1664525)+1013904223)>>>0;
      return state / 4294967296;
    };
  }
  function hand(n,turn,seed) {
    if (n === free) return [0,1,2,3,4,5];
    const rnd=random(seed*173 + turn*7517);
    const a=[+levels[n][5][turn]];
    while(a.length<3) {
      const t=Math.floor(rnd()*6);
      if(!a.includes(t)) a.push(t);
    }
    if (n===0 && !turn) return [0,4,5];
    // Keep the opening choice instructive. Shuffle later hands.
    if (turn) a.unshift(...a.splice(Math.floor(rnd()*3)));
    return a;
  }
  function init(n) {
    const [, , ,radius,layout,,holes=[]] = levels[n] || [0,0,{},4,[[0,0,'4']]];
    const space = new Map(), map=new Map();
    for(let q=-radius;q<=radius;q++) for(let r=-radius;r<=radius;r++) {
      if(Math.abs(q+r)>radius || holes.some(c=>c[0]===q&&c[1]===r)) continue;
      space.set(key(q,r),column(q,r,''));
    }
    for(const c of layout) map.set(key(c[0],c[1]),column(...c));
    return {n,space,map,limit:n===free?5:3};
  }
  function open(board,c) {
    const {space,map,limit}=board;
    if (!c || !space.has(c.id)) return false;
    if (map.has(c.id)) return map.get(c.id).h<limit;
    return dirs.some((_,d)=>map.has(around(c,d)));
  }
  function options(board) {
    return [...board.space.values()].filter(c=>open(board,c)).map(c=>board.map.get(c.id)||c);
  }
  // The free-build spade only lifts the exposed layer. A small flood fill
  // keeps a path between all remaining columns when removing the last layer.
  function lift(board,id){
    const c=board.map.get(id);
    if(board.n!==free||!c)return null;
    const map=new Map(board.map);
    if(c.h>1)map.set(id,column(c.q,c.r,c.stack.slice(0,-1)));
    else {
      if(map.size===1)return null;
      map.delete(id);
      const seen=new Set([map.keys().next().value]);
      for(const k of seen)for(let d=0;d<6;d++){
        const j=around(map.get(k),d);
        if(map.has(j))seen.add(j);
      }
      if(seen.size!==map.size)return null;
    }
    return {...board,map};
  }
  // Moving an exposed top sideways is only possible onto the next lower terrace.
  function slides(board,id) {
    const c=board.map.get(id);
    if(!c)return [];
    return dirs.map((_,d)=>around(c,d)).filter(k=>board.space.has(k)&&(board.map.get(k)?.h||0)===c.h-1);
  }
  function place(board,id,t,to=null) {
    if(t===-1)return to===null?lift(board,id):null;
    if(to!==null){
      if(!Number.isInteger(t)||!types[t]||!slides(board,id).includes(to))return null;
      const map=new Map(board.map),src=map.get(id),dest=map.get(to)||board.space.get(to);
      map.set(to,column(dest.q,dest.r,dest.stack+src.t));
      map.set(id,column(src.q,src.r,src.stack.slice(0,-1)+t));
      return {...board,map};
    }
    const c=board.map.get(id)||board.space.get(id);
    if(!open(board,c)||!Number.isInteger(t)||!types[t]) return null;
    const map=new Map(board.map);
    map.set(id,column(c.q,c.r,c.stack+t));
    return {...board,map};
  }
  function replay(n,moves,seed) {
    let board=init(n);
    for(let i=0;i<moves.length;i++) {
      const [id,t,to]=moves[i];
      if (n!==free && (i>=levels[n][0] || !hand(n,i,seed).includes(t))) return null;
      board=place(board,id,t,to);
      if(!board) return null;
    }
    return board;
  }
  function link(a,b) {
    if(a.h!==b.h) return a.t===1 && b.t===1 ? recipes[2] : null;
    const x=Math.min(a.t,b.t), y=Math.max(a.t,b.t);
    return recipes.find(([name,l,r])=>name!=='falls' && l===x && r===y);
  }
  function assess({map}) {
    let score=0;
    const counts={},edges=new Map();
    for (const c of map.values()) {
      score+=c.h;
      for(let d=0;d<3;d++) {
        const b=map.get(around(c,d));
        const found=b&&link(c,b);
        if(!found) continue;
        const [name,,,value]=found;
        score+=value;
        counts[name]=(counts[name]||0)+1;
        edges.set(c.id+'/'+b.id+'/'+name,{name,a:c.id,b:b.id,value});
      }
    }
    return {score,counts,edges};
  }
  function diff(old,now) {
    const added=[],lost=[];
    for(const [k,e] of now.edges) if(!old.edges.has(k)) added.push(e);
    for(const [k,e] of old.edges) if(!now.edges.has(k)) lost.push(e);
    return {added,lost,delta:now.score-old.score};
  }
  function ratings(n){
    const goal=levels[n][1];
    const high=[110,86,120,130,137,145,169,194,205,185,229,221][n];
    return [goal,Math.round((goal+high)/2),high];
  }
  function stars(n,{score,counts}) {
    if(n===free) return 0;
    const [turns,goal,wants]=levels[n];
    if(score<goal || Object.entries(wants).some(([k,v])=>!(counts[k]>=v))) return 0;
    return ratings(n).filter(x=>score>=x).length;
  }
  return {dirs,types,recipes,levels,free,key,around,seedOf,random,hand,init,open,options,slides,place,replay,link,assess,diff,stars,ratings};
})();
