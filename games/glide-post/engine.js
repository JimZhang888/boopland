(function (root) {
  'use strict';
  const DIRS = [[0,-1],[1,0],[0,1],[-1,0]];
  function prepare(level) {
    const n=level.n, base=n*n, walls=new Set(level.walls), rays=[];
    for(let p=0;p<base;p++) rays[p]=DIRS.map(([dx,dy])=>{
      const cells=[];let x=p%n+dx,y=Math.floor(p/n)+dy;
      while(x>=0&&y>=0&&x<n&&y<n&&!walls.has(y*n+x)){cells.push(y*n+x);x+=dx;y+=dy;}
      return cells;
    });
    return {n,base,walls,rays};
  }
  function slide(board,positions,who,dir) {
    let end=positions[who];
    for(const cell of board.rays[end][dir]){if(positions.includes(cell))break;end=cell;}
    return end;
  }
  // Only a full slide into another courier passes the satchel. Stopping
  // alongside a courier in a parallel lane does not trigger a hand-off.
  function recipient(board,positions,who,dir,end) {
    if(end===positions[who])return who;
    const next=board.rays[end][dir][0],partner=positions.indexOf(next);
    return partner<0?who:partner;
  }
  function move(level,positions,who,dir) {
    const p=positions.slice();p[who]=slide(prepare(level),p,who,dir);return p;
  }
  function valid(level,positions) {
    return Array.isArray(positions)&&positions.length===level.start.length&&new Set(positions).size===positions.length&&positions.every(p=>Number.isInteger(p)&&p>=0&&p<level.n*level.n&&!level.walls.includes(p));
  }
  const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  const solved=(level,positions)=>equal(level.goals,positions);
  function encode(p,base){let k=0,m=1;for(const v of p){k+=v*m;m*=base;}return k;}
  function decode(key,base,count){const p=[];for(let i=0;i<count;i++){p.push(key%base);key=Math.floor(key/base);}return p;}
  // The complete finite state space is bounded by 49^3. BFS gives an exact par,
  // and also finds a fresh shortest route from a player's current arrangement.
  function search(level,start=level.start,target=level.goals,stamped=false,carrier=0) {
    const b=prepare(level),count=start.length,plane=b.base**count;
    // The second copy of the board is reached only by stopping A on the postmark.
    const stamp=Number.isInteger(level.stamp)&&!stamped, size=plane*(level.relay?count:stamp?2:1);
    const parent=new Int32Array(size);parent.fill(-1);
    const action=new Uint8Array(size),depth=new Int16Array(size),queue=new Int32Array(size);
    const first=encode(start,b.base)+(level.relay?carrier*plane:0);
    let last=target?encode(target,b.base)+(stamp?plane:0):-1;
    let head=0,tail=1;queue[0]=first;parent[first]=first;
    while(head<tail){
      const key=queue[head++];
      if((level.relay?key%plane:key)===last){last=key;break;}
      const p=decode(key%plane,b.base,count);
      for(let who=0,m=1;who<count;who++,m*=b.base)for(let dir=0;dir<4;dir++){
        if(level.relay&&Math.floor(key/plane)!==who)continue;
        const end=slide(b,p,who,dir);if(end===p[who])continue;
        const collect=stamp&&key<plane&&who===0&&end===level.stamp;
        const next=key+(end-p[who])*m+(level.relay?(recipient(b,p,who,dir,end)-who)*plane:collect?plane:0);if(parent[next]!==-1)continue;
        parent[next]=key;action[next]=who*4+dir;depth[next]=depth[key]+1;queue[tail++]=next;
      }
    }
    function route(key){if(parent[key]===-1)return null;const out=[];while(key!==first){const a=action[key];out.push({who:Math.floor(a/4),dir:a%4});key=parent[key];}return out.reverse();}
    return {route:target?route(last):null,routeTo:route,queue:queue.subarray(0,tail),depth,visited:tail,base:b.base};
  }
  function rng(seed){let x=seed>>>0;return()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
  function generate(seed,n=6,count=2,min=9,max=13) {
    const rand=rng(seed);
    for(let attempt=0;attempt<80;attempt++){
      const cells=Array.from({length:n*n},(_,i)=>i);
      for(let i=cells.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
      const walls=cells.slice(0,Math.max(2,n-2)).sort((a,b)=>a-b),start=cells.slice(walls.length,walls.length+count);
      const level={n,walls,start,goals:[]},s=search(level,start,null),candidates=[];
      for(const key of s.queue){
        const d=s.depth[key];if(d<min||d>max)continue;
        const p=decode(key,n*n,count);if(p.some((v,i)=>v===start[i]))continue;
        // At least one inner destination calls for using another courier as a stop.
        if(count>1&&!p.some(v=>v%n>0&&v%n<n-1&&Math.floor(v/n)>0&&Math.floor(v/n)<n-1))continue;
        candidates.push(key);
      }
      if(!candidates.length)continue;
      const key=candidates[Math.floor(rand()*candidates.length)];level.goals=decode(key,n*n,count);level.par=s.depth[key];level.seed=seed;
      return level;
    }
    throw new Error('No puzzle found for seed '+seed);
  }
  function stars(moves,hints,par){return hints===0&&moves<=par?3:hints===0&&moves<=par+4?2:1;}
  function fresh(id,level){return {id,positions:level.start.slice(),selected:0,moves:0,hints:0,history:[]};}
  function validateState(state,level){
    if(!state||!valid(level,state.positions)||!Number.isInteger(state.selected)||state.selected<0||state.selected>=level.start.length||!Number.isInteger(state.moves)||state.moves<0||state.moves>100000||!Number.isInteger(state.hints)||state.hints<0||state.hints>100000||!Array.isArray(state.history)||state.history.length>400||state.history.length>state.moves)return false;
    if(state.stampBefore!==undefined && (typeof state.stampBefore!=='boolean' ||
      state.stampBefore && (!Number.isInteger(level.stamp)||state.moves<=state.history.length)))return false;
    if(!state.history.every(p=>valid(level,p)))return false;
    const trail=[...state.history,state.positions];
    const board=prepare(level);
    let carrier=0;
    if(level.relay&&state.moves>state.history.length){
      carrier=state.carrierBefore;
      if(!Number.isInteger(carrier)||carrier<0||carrier>=state.positions.length)return false;
    }
    for(let i=1;i<trail.length;i++){
      const a=trail[i-1],b=trail[i],changes=a.map((v,j)=>v===b[j]?-1:j).filter(j=>j!==-1);
      const who=changes[0];
      if(changes.length!==1||level.relay&&who!==carrier)return false;
      const dir=DIRS.findIndex((_,d)=>slide(board,a,who,d)===b[who]);
      if(dir<0)return false;
      if(level.relay)carrier=recipient(board,a,who,dir,b[who]);
    }
    if(level.relay&&state.selected!==carrier)return false;
    if(state.moves===0&&!equal(state.positions,level.start))return false;
    if(state.history.length===state.moves&&state.moves>0&&!equal(state.history[0],level.start))return false;
    return true;
  }
  function stamped(level,state) {
    return !Number.isInteger(level.stamp) || state.stampBefore === true ||
      state.positions[0]===level.stamp || state.history.some(p=>p[0]===level.stamp);
  }
  const api={recipient,stamped,DIRS,prepare,slide,move,valid,equal,solved,search,generate,stars,fresh,validateState,encode,decode};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.GlidePost=api;
})(typeof window==='object'?window:globalThis);
