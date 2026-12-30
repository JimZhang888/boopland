/* Blossom Flow: plain-script rules and an edge-constraint solver. */
(function(root){
  'use strict';
  const copy=p=>p.map(a=>a.slice());
  const near=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs((a/n|0)-(b/n|0))===1;
  function validate(level,paths){
    const {n,pairs,blocked=[]}=level, used=new Set(blocked);let filled=0,connected=0;
    if(!Array.isArray(paths)||paths.length!==pairs.length)return {valid:false,won:false};
    const ends=new Map(pairs.flatMap((p,c)=>p.map(v=>[v,c])));
    for(let c=0;c<paths.length;c++){
      const p=paths[c];if(!Array.isArray(p)||p.length>n*n)return {valid:false,won:false};
      if(p.length&&!pairs[c].includes(p[0]))return {valid:false,won:false};
      for(let i=0;i<p.length;i++){
        const v=p[i];if(!Number.isInteger(v)||v<0||v>=n*n||used.has(v)||(i&&!near(p[i-1],v,n))||(ends.has(v)&&ends.get(v)!==c)||(i>0&&pairs[c].includes(v)&&i!==p.length-1))return {valid:false,won:false};
        used.add(v);filled++;
      }
      if(p.length>1&&pairs[c].includes(p[p.length-1]))connected++;
    }
    // Undrawn flower cells are occupied too, but never count as connected.
    for(const v of ends.keys())if(!used.has(v)){used.add(v);filled++;}
    return {valid:true,filled,total:n*n-blocked.length,connected,won:connected===pairs.length&&filled===n*n-blocked.length};
  }
  function start(level,paths,cell){
    const c=level.pairs.findIndex(p=>p.includes(cell));
    if(c>=0){const next=copy(paths);next[c]=[cell];return {paths:next,color:c};}
    const k=paths.findIndex(p=>p.includes(cell));if(k<0)return null;
    const next=copy(paths);next[k]=next[k].slice(0,next[k].indexOf(cell)+1);return {paths:next,color:k};
  }
  function step(level,paths,color,cell){
    const p=paths[color];if(!p?.length||cell===p.at(-1))return {paths,changed:false};
    if(!near(p.at(-1),cell,level.n)||level.blocked.includes(cell))return {paths,changed:false,reason:'blocked'};
    const back=p.indexOf(cell);
    if(back>=0){const next=copy(paths);next[color]=p.slice(0,back+1);return {paths:next,changed:true};}
    if(level.pairs[color].includes(p.at(-1))&&p.length>1)return {paths,changed:false,reason:'connected'};
    if(level.pairs.some((a,c)=>c!==color&&a.includes(cell))||paths.some((a,c)=>c!==color&&a.includes(cell)))return {paths,changed:false,reason:'cross'};
    const next=copy(paths);next[color].push(cell);return {paths:next,changed:true};
  }
  // A user may redraw just one bend. Only splice into the downstream part
  // after leaving the old channel, keeping tap-to-trim and backtracking intact.
  function stitch(level,paths,color,old){
    const path=paths[color];
    if(!path||path.length<3||old.length<3||path[0]!==old[0])return null;
    const at=old.indexOf(path.at(-1));
    if(at<1||at===old.length-1||!path.some(v=>!old.includes(v)))return null;
    const next=copy(paths);
    next[color]=path.concat(old.slice(at+1));
    return validate(level,next).valid?next:null;
  }
  // Exact grid traversal of a straight pointer segment (including skipped cells).
  // A diagonal tie visits the horizontal cell then the vertical cell, consistently.
  function trace(x0,y0,x1,y1,n){
    const out=[];let x=Math.floor(x0),y=Math.floor(y0),ex=Math.floor(x1),ey=Math.floor(y1);
    const dx=x1-x0,dy=y1-y0,sx=Math.sign(dx),sy=Math.sign(dy);
    let tx=dx?(sx>0?x+1-x0:x0-x)/Math.abs(dx):Infinity,ty=dy?(sy>0?y+1-y0:y0-y)/Math.abs(dy):Infinity;
    for(let k=0;k<n*n*3&&(x!==ex||y!==ey);k++){
      if(tx<=ty){x+=sx;tx+=1/Math.abs(dx);}else{y+=sy;ty+=1/Math.abs(dy);}
      if(x<0||y<0||x>=n||y>=n)break;
      out.push(y*n+x);
    }
    return out;
  }
  function model(level){
    const N=level.n*level.n,edges=[],inc=Array.from({length:N},()=>[]),block=new Set(level.blocked),ends=new Int16Array(N).fill(-1),req=new Int8Array(N).fill(2);
    level.pairs.forEach((p,c)=>p.forEach(v=>{ends[v]=c;req[v]=1;}));block.forEach(v=>req[v]=0);
    for(let a=0;a<N;a++)if(!block.has(a))for(const b of [a%level.n<level.n-1?a+1:-1,a+level.n<N?a+level.n:-1])if(b>=0&&!block.has(b)){const id=edges.length;edges.push([a,b]);inc[a].push(id);inc[b].push(id);}
    return {N,edges,inc,block,ends,req};
  }
  function* search(level,paths=level.pairs.map(()=>[]),options={}){
    if(!validate(level,paths).valid)return {status:'invalid',nodes:0};
    const m=model(level),{N,edges,inc,block,ends,req}=m,initial=new Int8Array(edges.length).fill(-1),limit=options.limit??120000;
    for(const p of paths)for(let i=1;i<p.length;i++){const id=inc[p[i]].find(e=>edges[e].includes(p[i-1]));if(id===undefined)return {status:'invalid',nodes:0};initial[id]=1;}
    let nodes=0,answer=null,limited=false,solutions=0;
    function propagate(s){
      let changed=true,parent,labels;
      const set=(e,v)=>{if(s[e]!==-1)return s[e]===v;s[e]=v;changed=true;return true;};
      while(changed){
        changed=false;parent=Int16Array.from({length:N},(_,i)=>i);labels=new Int16Array(ends);const count=new Int8Array(N);
        const find=v=>{while(parent[v]!==v){parent[v]=parent[parent[v]];v=parent[v];}return v;};
        for(let e=0;e<edges.length;e++)if(s[e]===1){const [a,b]=edges[e],ra=find(a),rb=find(b);if(ra===rb)return null;if(labels[ra]>=0&&labels[rb]>=0&&labels[ra]!==labels[rb])return null;parent[rb]=ra;labels[ra]=Math.max(labels[ra],labels[rb]);count[a]++;count[b]++;}
        for(let v=0;v<N;v++)if(!block.has(v)){
          count[v]=inc[v].filter(e=>s[e]===1).length;
          const unknown=inc[v].filter(e=>s[e]===-1);if(count[v]>req[v]||count[v]+unknown.length<req[v])return null;
          if(count[v]===req[v])for(const e of unknown)set(e,0);
          else if(count[v]+unknown.length===req[v])for(const e of unknown)set(e,1);
        }
        for(let e=0;e<edges.length;e++)if(s[e]===-1){const [a,b]=edges[e],ra=find(a),rb=find(b);if(ra===rb||(labels[ra]>=0&&labels[rb]>=0&&labels[ra]!==labels[rb]))set(e,0);}
      }
      // Each pair must remain mutually reachable through the remaining graph.
      for(const [a,b] of level.pairs){const seen=new Uint8Array(N),queue=[a];seen[a]=1;for(let j=0;j<queue.length;j++)for(const e of inc[queue[j]])if(s[e]!==0){const [u,v]=edges[e],w=u===queue[j]?v:u;if(!seen[w]){seen[w]=1;queue.push(w);}}if(!seen[b])return null;}
      return s;
    }
    function* dfs(s){
      if(++nodes>limit){limited=true;return;}if((nodes&255)===0)yield {nodes};
      if(!propagate(s))return;
      let choice=-1,best=1e9;
      for(let v=0;v<N;v++){
        const unknown=inc[v].filter(e=>s[e]===-1);if(!unknown.length)continue;
        const on=inc[v].filter(e=>s[e]===1).length,score=unknown.length*10-(on?5:0)-(ends[v]>=0?3:0);
        if(score<best){best=score;choice=unknown[0];}
      }
      if(choice===-1){
        const result=level.pairs.map(([a,b])=>{const p=[a];let prev=-1,v=a;while(v!==b&&p.length<=N){const e=inc[v].find(e=>s[e]===1&&!edges[e].includes(prev));if(e===undefined)break;const w=edges[e][0]===v?edges[e][1]:edges[e][0];prev=v;v=w;p.push(v);}return p;});
        if(validate(level,result).won){solutions++;if(!answer)answer=result;}return;
      }
      for(const v of [1,0]){const next=s.slice();next[choice]=v;yield* dfs(next);if(limited||solutions>=(options.maxSolutions??1))return;}
    }
    yield* dfs(initial);
    return {status:answer?'solved':limited?'timeout':'unsat',paths:answer,nodes,solutions,exhausted:!limited&&solutions<(options.maxSolutions??1)};
  }
  function solve(level,paths,options){const task=search(level,paths,options);let r;do{r=task.next();}while(!r.done);return r.value;}
  const api={stitch,copy,near,validate,start,step,trace,search,solve};
  if(typeof module!=='undefined')module.exports=api;else root.BlossomEngine=api;
})(typeof window!=='undefined'?window:globalThis);
