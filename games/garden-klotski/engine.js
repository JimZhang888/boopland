/* Garden Klotski. One unobstructed straight slide = one move; exit = one move. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.GardenEngine=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  function valid(l,s){
    if(!Array.isArray(s)||s.length!==l.pieces.length)return false;
    const grid=new Uint8Array(l.w*l.h);
    for(let i=0;i<s.length;i++){
      if(!Number.isInteger(s[i])||s[i]<0)return false;
      const x=s[i]%l.w,y=Math.floor(s[i]/l.w),p=l.pieces[i];
      if(x+p[0]>l.w||y+p[1]>l.h)return false;
      for(let yy=y;yy<y+p[1];yy++)for(let xx=x;xx<x+p[0];xx++){const k=yy*l.w+xx;if(grid[k])return false;grid[k]=1;}
    }return true;
  }
  function occupancy(l,s){const a=new Int16Array(l.w*l.h).fill(-1);s.forEach((v,i)=>{const p=l.pieces[i];for(let y=0;y<p[1];y++)for(let x=0;x<p[0];x++)a[v+y*l.w+x]=i;});return a;}
  function moves(l,s,only){
    const grid=occupancy(l,s),out=[];
    for(let i=0;i<s.length;i++){
      if(only!==undefined&&i!==only)continue;
      const p=l.pieces[i],x=s[i]%l.w,y=Math.floor(s[i]/l.w);
      for(let d=0;d<4;d++)for(let n=1;n<=Math.max(l.w,l.h);n++){
        const xx=x+dirs[d][0]*n,yy=y+dirs[d][1]*n;
        if(xx<0||yy<0||xx+p[0]>l.w||yy+p[1]>l.h)break;
        let ok=true;
        for(let b=0;b<p[1]&&ok;b++)for(let a=0;a<p[0];a++){const v=grid[(yy+b)*l.w+xx+a];if(v!==-1&&v!==i){ok=false;break;}}
        if(!ok)break;out.push({i,to:yy*l.w+xx,d,n});
      }
    }return out;
  }
  // Resolve blockers from the front of the row. A wide tile can press
  // two columns at once. If either is jammed the whole shove is cancelled.
  function pushLine(l,s,index,d) {
    if(!dirs[d]||!l.pieces[index])return [];
    const [dx,dy]=dirs[d], grid=occupancy(l,s), queue=[], seen=new Set();
    function visit(i) {
      if(seen.has(i))return true;
      seen.add(i);
      const [w,h]=l.pieces[i], x=s[i]%l.w+dx, y=Math.floor(s[i]/l.w)+dy;
      if(x<0||y<0||x+w>l.w||y+h>l.h)return false;
      for(let b=0;b<h;b++)for(let a=0;a<w;a++){
        const front=grid[(y+b)*l.w+x+a];
        if(front>=0&&!visit(front))return false;
      }
      queue.push({i,d,n:1,to:y*l.w+x});
      return true;
    }
    return visit(index)&&queue.length>1?queue:[];
  }
  const atGate=(l,s)=>s[0]===(l.h-2)*l.w+l.exit;
  function apply(l,s,m){if(!m||!Number.isInteger(m.i)||!Number.isInteger(m.to))return null;const found=moves(l,s,m.i).find(a=>a.to===m.to);if(!found)return null;const next=s.slice();next[m.i]=m.to;return next;}
  function groups(l){const g=[];l.pieces.forEach((p,i)=>{if(i===0){g.push([0]);return;}let n=g.find(a=>a[0]!==0&&l.pieces[a[0]][0]===p[0]&&l.pieces[a[0]][1]===p[1]);if(n)n.push(i);else g.push([i]);});return g;}
  function key(l,s,g=groups(l)){return g.map(a=>a.map(i=>s[i]).sort((a,b)=>a-b).map(n=>String.fromCharCode(n+35)).join('')).join('|');}
  function search(l,start,options={}){
    const g=groups(l),states=[start.slice()],parents=[-1],steps=[null],seen=new Set([key(l,start,g)]);let head=0,done=null;
    const max=options.maxStates??350000;
    function tick(count=1000){
      if(done)return done;
      while(head<states.length&&count-->0){
        const s=states[head];
        if(atGate(l,s)){let route=[{i:0,to:-1,exit:true}];for(let v=head;parents[v]>=0;v=parents[v])route.push(steps[v]);route.reverse();done={status:'solved',path:route,visited:seen.size};return done;}
        for(const m of moves(l,s)){const n=s.slice();n[m.i]=m.to;const k=key(l,n,g);if(seen.has(k))continue;seen.add(k);states.push(n);parents.push(head);steps.push(m);if(states.length>=max){done={status:'limit',visited:seen.size};return done;}}
        head++;
      }
      if(head===states.length)done={status:'unsolvable',visited:seen.size};
      return done||{status:'searching',visited:seen.size};
    }return {tick};
  }
  function solve(l,s,o){const job=search(l,s,o);let r;do{r=job.tick(5000);}while(r.status==='searching');return r;}
  async function solveAsync(l,s,options={}){const job=search(l,s,options),start=Date.now();let r;do{if(options.cancel?.())return {status:'cancelled'};r=job.tick(350);if(r.status!=='searching')return r;if(Date.now()-start>(options.ms??8000))return {status:'timeout',visited:r.visited};await new Promise(resolve=>setTimeout(resolve,0));}while(true);}
  function replay(l,history){let s=l.start.slice(),won=false;if(!Array.isArray(history))return null;for(const m of history){if(won)return null;if(m?.exit){if(m.i!==0||!atGate(l,s))return null;won=true;}else {s=apply(l,s,m);if(!s)return null;}}return {state:s,won};}
  const stars=(l,n)=>n<=l.optimal?3:n<=l.optimal+Math.max(3,Math.ceil(l.optimal*.18))?2:1;
  return {pushLine,dirs,valid,occupancy,moves,apply,atGate,groups,key,search,solve,solveAsync,replay,stars};
});
