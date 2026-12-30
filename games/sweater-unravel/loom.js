/* A course is read from its loose edge inwards. The move log is the only
   saved source of yarn, spools and stitches, including during animation. */
(function (root) {
  'use strict';
  const shapes = ['jumper', 'scarf', 'socks', 'mittens', 'bear'];
  const plans = [
    [[2,4,2],[3,6,3],[4,6,4],[4,8,4]],
    [[3,3,2],[4,4,2],[5,5,2],[6,6,2]],
    [[4,4],[5,5],[6,6],[7,7]],
    [[3,1,1,3],[4,1,1,4],[4,2,2,4],[5,2,2,5]],
    [[2,4,2,1,1],[2,6,2,1,1],[3,6,3,1,1],[3,6,3,2,2]]
  ];
  const palettes = [[0,1,2,3,4,5],[3,1,0,2,4,5],[2,0,1,4,5,3],[4,2,1,3,5,0],[5,1,3,0,2,4],[0,3,2,5,4,1]];
  function random(seed) {
    return () => {
      seed = Math.imul(seed,1664525) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    };
  }
  function puzzle(level) {
    const kind = level % 5, page = Math.floor(level / 5);
    const sizes = plans[kind][Math.min(3,page + (kind===4 && page===0 ? 1:0))];
    const count = sizes.reduce((a,b)=>a+b,0);
    const pieces = [], stacks = sizes.map((size,stack) => Array.from({length:size},(_,depth)=>{
      pieces.push({stack,depth,id:pieces.length});
      return pieces.length-1;
    }));
    const colors = palettes[(page + kind)%palettes.length];
    const rng = random(98177 + level * 5869);
    const total = count/2;
    let cache;
    function ends(mask) {
      const open = [];
      stacks.forEach((ids,s)=>{
        // The fold of the scarf and the bear's head lie under their neighbours.
        if (kind===1 && s===2 && stacks.slice(0,2).some(a=>a.some(id=>!(mask>>id&1)))) return;
        const left = ids.filter(id=>!(mask>>id&1));
        if (!left.length) return;
        if (kind===4 && s===1 && left.length<=2 && [0,2].some(n=>stacks[n].some(id=>!(mask>>id&1)))) return;
        open.push({id:left[0],top:false});
        if (kind===2 && left.length>1) open.push({id:left.at(-1),top:true});
      });
      return open;
    }
    function available(state) {
      return ends(state.mask).filter(e=>state.balls.length<2 || state.balls.includes(pieces[e.id].color));
    }
    function take(state,id) {
      if (Array.isArray(id)) {
        const [a,b]=id;
        return {mask:state.mask | (1<<a) | (1<<b), balls:state.balls.slice(), knit:state.knit+pieces[a].color};
      }
      const color = pieces[id].color, balls = state.balls.slice(), index = balls.indexOf(color);
      if (index<0) balls.push(color);
      else balls.splice(index,1);
      return {mask:state.mask | (1<<id), balls, knit:state.knit+(index<0?'':color)};
    }
    function pairs(state) {
      const linked=[], tips=ends(state.mask).map(e=>e.id);
      for (const a of tips) for (const b of tips) {
        if(a<b && pieces[a].color===pieces[b].color) linked.push([a,b]);
      }
      return linked;
    }
    function legal(state,id) {
      if (!Array.isArray(id)) return available(state).some(e=>e.id===id);
      return id.length===2 && pairs(state).some(([a,b])=>a===id[0] && b===id[1]);
    }
    function play(log) {
      let state = {mask:0,balls:[],knit:''};
      for (const id of log) {
        if (!legal(state,id)) break;
        state = take(state,id);
      }
      return state;
    }
    // Parity fixes the two held colors for a given mask. Memoization therefore
    // needs neither the pickup order nor the pattern already knitted.
    function solve(state) {
      if (cache.has(state.mask)) return cache.get(state.mask);
      const priority = id=>Number(state.balls.includes(pieces[id].color));
      const options = available(state).sort((a,b)=>priority(b.id)-priority(a.id));
      const safe = options.find(e=>solve(take(state,e.id))!==null);
      const move = safe ? safe.id : state.knit.length===total ? -1 : null;
      cache.set(state.mask,move);
      return move;
    }
    function assign(list) {
      pieces.forEach((p,i)=>p.color=list[i]);
      cache = new Map();
    }
    if (level===0) assign([1,0, 0,1,0,1, 1,0]);
    else if (level===1) assign([3,0,1, 3,1,0, 3,3]);
    else {
      const n = Math.min(6, 3 + Number(level>=4) + Number(level>=10) + Number(level>=17));
      const pool = Array.from({length:count},(_,i)=>colors[(i>>1)%n]);
      for (let attempt=0; ; ++attempt) {
        // A paired walk is a constructive fallback with no blocked state.
        if (attempt===120) {
          let mask=0;
          const guaranteed=[];
          for (let i=0;i<count;i++) {
            const id=ends(mask)[0].id;
            guaranteed[id]=colors[(i>>1)%n];
            mask |= 1<<id;
          }
          assign(guaranteed);
          break;
        }
        for (let i=count-1;i>0;i--) {
          const j=Math.floor(rng()*(i+1));
          [pool[i],pool[j]]=[pool[j],pool[i]];
        }
        if (attempt<45 && pieces.some(p=>p.depth && pool[p.id]===pool[p.id-1])) continue;
        assign(pool);
        const start=play([]);
        if (solve(start)===null) continue;
        if (level>=5 && attempt<75) {
          const first=ends(0).map(e=>take(start,e.id));
          if (first.every(a=>available(a).every(e=>solve(take(a,e.id))!==null))) continue;
        }
        break;
      }
    }
    // Keep the original generator and hint order. Explore direct stitches
    // only when the two spindles would otherwise strand this position.
    const routes=new Map();
    function plan(state) {
      const classic=solve(state);
      if(classic!==null)return classic;
      if(routes.has(state.mask))return routes.get(state.mask);
      const choices=[...pairs(state), ...available(state).map(e=>e.id)];
      const step=choices.find(id=>plan(take(state,id))!==null)??null;
      routes.set(state.mask,step);
      return step;
    }
    return {level,kind,shape:shapes[kind],stacks,pieces,total,ends,available,take,play,solve,pairs,legal,plan};
  }

  function restore(raw) {
    const validLevel = n=>Number.isInteger(n) && n>=0 && n<=999999;
    const data = raw && (raw.v===1 || raw.v===2) ? raw : {};
    const book = [];
    if (Array.isArray(data.book)) for (const [i,entry] of data.book.slice(0,30).entries()) {
      const yarn = typeof entry==='string' ? entry : entry?.yarn;
      const board=puzzle(i);
      if (typeof yarn!=='string'||yarn.length!==board.total ||
          [...yarn+yarn].sort().join('')!==board.pieces.map(p=>p.color).sort().join('')) continue;
      book[i]={yarn,gold:entry.gold===true};
    }
    const furthest = book.length===30 && validLevel(data.furthest) ? Math.max(30,data.furthest) : book.length;
    const level = validLevel(data.level) && data.level<=furthest ? data.level : furthest;
    const board=puzzle(level), log=[];
    let state=board.play([]);
    if (Array.isArray(data.log)) for (const id of data.log) {
      if (!board.legal(state,id)) break;
      log.push(id);
      state=board.take(state,id);
    }
    return {v:2,book,furthest,level,log,helped:Boolean(data.helped),sound:data.sound!==false};
  }
  function record(save,state,board) {
    if (state.knit.length!==board.total) return;
    const i=save.level;
    if (i<30) save.book[i]={yarn:state.knit,gold:!save.helped || !!save.book[i]?.gold};
    if (i===save.furthest) save.furthest=Math.min(999999,i+1);
  }
  const api={puzzle,restore,record,random};
  if (typeof module!=='undefined') module.exports=api;
  else root.SweaterLoom=api;
})(globalThis);
