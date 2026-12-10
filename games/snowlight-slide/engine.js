(function(root){
  'use strict';
  const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
  function prepare(l){
    const size=l.n*l.n,walls=new Set(l.walls),snow=new Set(l.snow),ports=l.portals||[],seedAt=new Map(l.seeds.map((p,i)=>[p,1<<i]));
    const rays=Array.from({length:size},(_,origin)=>DIRS.map(([dx,dy])=>{
      let p=origin,mask=0;const path=[],seen=new Set([p]);
      for(let guard=0;guard<=size*2;guard++){
        const x=p%l.n+dx,y=Math.floor(p/l.n)+dy,q=y*l.n+x;
        if(x<0||y<0||x>=l.n||y>=l.n||walls.has(q))return {p,mask,path,loop:false};
        p=q;path.push({p,jump:false});mask|=seedAt.get(p)||0;
        if(p===l.home||snow.has(p))return {p,mask,path,loop:false};
        const pi=ports.indexOf(p);
        if(pi>=0){p=ports[1-pi];path.push({p,jump:true});mask|=seedAt.get(p)||0;}
        if(seen.has(p))return {p:origin,mask:0,path:[],loop:true};
        seen.add(p);
      }
      return {p:origin,mask:0,path:[],loop:true};
    }));
    return {level:l,size,rays,full:(1<<l.seeds.length)-1};
  }
  function slide(b,s,d){
    const r=b.rays[s.p]?.[d];
    if(!r||r.loop||(!r.path.length))return {p:s.p,mask:s.mask,path:[],loop:!!r?.loop,changed:false};
    const mask=s.mask|r.mask;
    return {p:r.p,mask,path:r.path,loop:false,changed:r.p!==s.p||mask!==s.mask};
  }
  const won=(b,s)=>s.p===b.level.home&&s.mask===b.full;
  function search(b,start={p:b.level.home,mask:0},limit=200000){
    const size=b.size*(b.full+1),parent=new Int32Array(size).fill(-1),action=new Uint8Array(size),queue=new Int32Array(size);
    const first=start.mask*b.size+start.p;parent[first]=first;queue[0]=first;
    let head=0,tail=1,last=-1;
    while(head<tail){
      if(head>=limit)return {status:'timeout',route:null,visited:head};
      const k=queue[head++],s={p:k%b.size,mask:Math.floor(k/b.size)};
      if(won(b,s)){last=k;break;}
      for(let d=0;d<4;d++){
        const t=slide(b,s,d);if(!t.changed)continue;
        const next=t.mask*b.size+t.p;if(parent[next]>=0)continue;
        parent[next]=k;action[next]=d;queue[tail++]=next;
      }
    }
    if(last<0)return {status:'unsolvable',route:null,visited:head};
    const route=[];while(last!==first){route.push(action[last]);last=parent[last];}
    return {status:'solved',route:route.reverse(),visited:head};
  }
  function replay(b,actions){
    if(!Array.isArray(actions)||actions.length>4000)return null;
    let s={p:b.level.home,mask:0};const history=[];
    for(const d of actions){if(!Number.isInteger(d)||d<0||d>3||won(b,s))return null;const t=slide(b,s,d);if(!t.changed)return null;history.push(s);s={p:t.p,mask:t.mask};}
    return {s,history};
  }
  const stars=(moves,hints,par)=>hints?1:moves===par?3:moves<=par+Math.max(3,Math.ceil(par*.25))?2:1;
  function rng(seed){let x=seed>>>0;return()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
  const api={DIRS,prepare,slide,won,search,replay,stars,rng};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.Snowlight=api;
})(typeof window==='object'?window:globalThis);
