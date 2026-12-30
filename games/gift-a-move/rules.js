/* Each bit represents a single, public card. Passing toggles its owner.
   The map and the complete deck are fixed for the lifetime of a board. */
(function (host) {
  'use strict';
  const cards = [
    [[0,1]], [[-1,1],[1,1]], [[0,2]], [[-1,0],[1,0]],
    [[-1,2],[1,2]], [[-2,1],[2,1]]
  ];
  const LIMIT = 24;
  function board([n, rabbit, fox, hand, other, holes=[], bridges=[]], sealed=false) {
    const deck = hand | other;
    const water = new Set(holes);
    const plank = Array(n*n).fill(0);
    bridges.forEach((cell,i)=>{ plank[cell] = 1 << i; });
    const targets = [1,-1].map(dir=>Array.from({length:n*n}, (_,from)=>
      cards.flatMap((steps,c) => {
        if (!(deck & (1<<c))) return [];
        return steps.flatMap(([dx,dy])=>{
          const x=from%n+dx, y=Math.floor(from/n)-dir*dy, to=x+y*n;
          if (x<0 || x>=n || y<0 || y>=n || water.has(to)) return [];
          return [{from,to,c}];
        });
      })
    ));
    function state(a,b,h,t,w,received=-1) {
      const key=(((w*64+h)*2+t)*36+b)*36+a;
      return {pos:[a,b],h,t,w,received,key:sealed?key*7+received+1:key};
    }
    const start=state(rabbit,fox,hand,0,0);
    const owns=(s,side)=>side ? deck^s.h : s.h;
    const available=s=>targets[s.t][s.pos[s.t]].filter(m=>
      (owns(s,s.t)&(1<<m.c)) && !(plank[m.to]&s.w));
    // A sealed gift opens on the following turn, or immediately if forced.
    // The recipient is encoded in the hand, even when inspecting the rival.
    function sleeping(s) {
      if(!sealed||s.received<0||!(owns(s,s.t)&(1<<s.received)))return -1;
      return available(s).some(m=>m.c!==s.received)?s.received:-1;
    }
    function legal(s) {
      const rest=sleeping(s);
      return available(s).filter(m=>m.c!==rest);
    }
    function step(s,m) {
      const {t,pos}=s, w=s.w | plank[m.from];
      const next=state(t?pos[0]:m.to,t?m.to:pos[1],s.h^(1<<m.c),1-t,w,sealed?m.c:-1);
      const why=m.to===pos[1-t] ? 'catch'
        : (t ? m.to>=n*(n-1) : m.to<n) ? 'shore'
        : legal(next).length===0 ? 'lock' : '';
      return {next,why};
    }
    function apply(states,m) {
      const last=states.at(-1);
      const {next,why}=step(last,m);
      let end=null;
      if (why) end={win:last.t,why};
      else if (states.filter(s=>s.key===next.key).length>=2) end={win:-1,why:'repeat'};
      else if (states.length>=LIMIT) end={win:-1,why:'limit'};
      return {next,end};
    }

    /* Retrograde minimax over the reachable graph. A winning node needs one
       losing child. A losing node needs all children to win. The FIFO queue
       visits distances in order, so wins are fastest and losses slowest.
       Cycles with no forced exit stay drawn. Already twice-seen positions
       are draw sinks. Forced lines strictly decrease in distance, so further
       repetition along such a line cannot change its value. */
    function rank(states) {
      const visits=new Map();
      for (const s of states) visits.set(s.key,(visits.get(s.key)||0)+1);
      const map=new Map(), nodes=[], queue=[];
      function node(s) {
        if (!map.has(s.key)) {
          const o={s,parents:[],value:0,d:0};
          nodes.push(o);
          map.set(s.key,o);
        }
        return map.get(s.key);
      }
      const root=node(states.at(-1));
      for (const v of nodes) {
        const moves=legal(v.s);
        v.left=moves.length;
        const edges=moves.map(m=>({m,...step(v.s,m)}));
        if (v===root) v.edges=edges;
        if (edges.some(e=>e.why)) {
          v.value=1; v.d=1;
          queue.push(v);
          if (v!==root) continue;
        }
        for (const e of edges) {
          if (e.why || visits.get(e.next.key)===2) continue;
          e.child=node(e.next);
          e.child.parents.push(v);
        }
      }
      for (const v of queue) {
        for (const p of v.parents) {
          if (p.value) continue;
          if (v.value===-1 || --p.left===0) {
            p.value=-v.value;
            p.d=v.d+1;
            queue.push(p);
          }
        }
      }
      const left=LIMIT+1-states.length;
      return root.edges.map(({m,next,why,child})=>{
        const d=1+(child?.d||0);
        const value=why ? 1 : d>left ? 0 : (-child?.value || 0);
        return {m,next,why,value,d:value?d:0,score:value*(100-d)};
      }).sort((a,b)=>b.score-a.score);
    }

    // Gentle sees immediate wins. Club also checks the opponent's first reply.
    function choose(states,level=2,random=Math.random) {
      const list=rank(states);
      let pool=list.filter(e=>e.why);
      if (!pool.length) {
        if (level===2) pool=list.filter(e=>e.score===list[0].score);
        else if (level===1) pool=list.filter(e=>e.score!==-98);
      }
      if (!pool.length) pool=list;
      return pool[Math.floor(random()*pool.length)].m;
    }
    return {n,start,deck,owns,plank,water,sealed,sleeping,legal,step,apply,rank,choose};
  }
  host.GiftRules={board,cards,LIMIT};
})(globalThis);
