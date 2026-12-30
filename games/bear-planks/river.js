/* Coordinates run from 0..34, row-major. Row 0 is the far bank. */
const River = (() => {
  'use strict';
  const x = n => n % 5, y = n => Math.floor(n / 5);
  const length = (a,b) => Math.abs(x(a)-x(b)) + Math.abs(y(a)-y(b));
  const pair = (a,b) => Math.min(a,b)*36 + Math.max(a,b);
  const touches = (e,p) => e.a === p || e.b === p;
  const other = (e,p) => e.a + e.b - p;

  // A detour always takes at least one more plank placement than its
  // original crossing. Each triple is [story index, honey post, minimum lays].
  const trails=[
    [4,6,3],[5,24,3],[3,18,4],[19,7,9],
    [32,12,5],[36,21,6],[38,15,8],[43,25,10],
    [46,21,3],[47,12,4],[51,27,7],[58,23,5],
    [62,15,4],[65,20,5],[66,7,6],[71,16,9],
    [75,14,4],[80,26,9],[90,21,4],[96,27,16]
  ];
  function trail(levels,index) {
    const [source,honey,par]=trails[index];
    return {...levels[source],honey,par};
  }
  function build(level) {
    const {posts, planks, float, pivot, weak} = level;
    const all = [], edges = {}, near = {};
    for (const a of posts) {
      near[a] = [];
      for (const b of posts) {
        if (b<=a || (x(a)!==x(b) && y(a)!==y(b))) continue;
        const d = x(a)===x(b) ? 5 : 1;
        const interior = [];
        for (let p=a+d;p<b;p+=d) interior.push(p);
        if (interior.some(p=>posts.includes(p))) continue;
        const id = pair(a,b);
        const e = {id,a,b,len:length(a,b),interior,block:[]};
        edges[id]=e;
        all.push(e);
      }
    }
    for (const e of all) {
      near[e.a].push(e);
      near[e.b].push(e);
      e.block = all.filter(f=>e===f || e.interior.some(p=>f.interior.includes(p))).map(f=>f.id);
    }
    const turns = pivot && [pair(pivot[0],pivot[1]),pair(pivot[0],pivot[2])];
    return {level,all,edges,near,turns,float,pivot,weak:weak && pair(...weak),
      start:posts.find(n=>n>=30),goal:posts.find(n=>n<5),
      initial:{p:posts.find(n=>n>=30), wood:planks.map(e=>pair(...e)).sort((a,b)=>a-b), hand:0, raft:0, side:0, broken:false}};
  }

  function occupied(b,s) {
    const list=s.wood.slice();
    if (b.weak && !s.broken) list.push(b.weak);
    if (b.turns) list.push(b.turns[s.side]);
    return list;
  }

  function actions(b,s) {
    if (s.p===b.goal) return [];
    const out=[], used=occupied(b,s), p=s.p;
    const add=(kind,to,patch)=>{
      const state={...s,...patch};
      if (b.level.honey!==undefined) {
        if (state.p===b.goal&&!s.honey) return;
        if (state.p===b.level.honey) state.honey=true;
      }
      out.push({kind,to,state});
    };
    const ghost=b.float?.[1-s.raft];
    for (const e of b.near[p]) {
      const to=other(e,p);
      if(to===ghost) continue;
      if (used.includes(e.id)) {
        if (e.id===b.weak && !s.broken) add('break',to,{p:to,broken:true});
        else add('walk',to,{p:to});
        if (!s.hand && s.wood.includes(e.id)) add('take',to,{hand:e.len,wood:s.wood.filter(id=>id!==e.id)});
      } else if (s.hand===e.len && !b.turns?.includes(e.id) && !used.some(id=>e.block.includes(id))) {
        add('lay',to,{hand:0,wood:[...s.wood,e.id].sort((a,b)=>a-b)});
      }
    }
    if (b.float && p===b.float[s.raft] && !used.some(id=>touches(b.edges[id],p))) {
      add('float',ghost,{p:ghost,raft:1-s.raft});
    }
    if (b.pivot && p===b.pivot[0]) {
      const e=b.edges[b.turns[1-s.side]];
      if (!used.some(id=>e.block.includes(id))) add('turn',other(e,p),{side:1-s.side});
    }
    return out;
  }
  const key = s => (s.honey?'h':'')+[s.p,s.hand,s.raft,s.side,+s.broken,...s.wood].join('.');
  const id = a => a.kind+a.to;

  // Dijkstra ordered by (placements, taps). Positive tap cost prevents cyclic hints.
  function solve(b,start=b.initial,limit=60000) {
    const ahead = (a,b) => a.cost<b.cost || a.cost===b.cost && a.steps<b.steps;
    const heap=[], best=new Map();
    function push(state,cost,steps,prev,move) {
      const k=key(state), item={k,cost,steps,state,prev,move};
      if (best.has(k) && !ahead(item,best.get(k))) return;
      best.set(k,item);
      let i=heap.length;
      while (i && ahead(item,heap[(i-1)>>1])) {
        heap[i]=heap[(i-1)>>1];
        i=(i-1)>>1;
      }
      heap[i]=item;
    }
    function pop() {
      const first=heap[0], last=heap.pop();
      if (heap.length) {
        let i=0;
        while (2*i+1 < heap.length) {
          let c=2*i+1;
          if (c+1<heap.length && ahead(heap[c+1],heap[c])) c++;
          if (!ahead(heap[c],last)) break;
          heap[i]=heap[c];
          i=c;
        }
        heap[i]=last;
      }
      return first;
    }
    push(start,0,0,null,null);
    while (heap.length) {
      let node=pop();
      if (node!==best.get(node.k)) continue;
      if (node.state.p===b.goal) {
        const path=[], cost=node.cost;
        while (node.prev) {
          path.push(node.move);
          node=node.prev;
        }
        return {cost,path:path.reverse(),visited:best.size};
      }
      if (best.size>limit) return {limit:true};
      for (const a of actions(b,node.state)) push(a.state,node.cost+(a.kind==='lay'),node.steps+1,node,a);
    }
    return null;
  }
  return {trails,trail,x,y,length,pair,touches,other,build,occupied,actions,key,id,solve};
})();
if (typeof module!=='undefined') module.exports=River;


