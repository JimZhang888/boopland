// A case is reconstructed from the tracks themselves. Slot 0 leaves at minute 0.
(function(root,build) {
  const api=build();
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.SnowTracks=api;
})(globalThis,function(){
  'use strict';
  const N=7, total=72, cached=new Map();
  function random(seed) {
    let state=(seed^0x51a3fda1)>>>0;
    return bound=>{
      state=(state+0x6D2B79F5)>>>0;
      let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
      return Math.floor(((t^t>>>14)>>>0)/4294967296*bound);
    };
  }
  function shuffle(input,r){
    const a=input.slice();
    for(let n=a.length-1;n>0;n--){const j=r(n+1);[a[n],a[j]]=[a[j],a[n]]}
    return a;
  }
  function perm(n){
    if(!cached.has(n)){
      const rows=[];
      function gen(a,used){
        if(a.length===n){rows.push(a);return}
        for(let i=0;i<n;i++)if(!(used>>i&1))gen([...a,i],used|1<<i);
      }
      gen([],0);cached.set(n,rows);
    }
    return cached.get(n);
  }
  // Tracks are arrays of cell numbers, with an arrow pointing away from index 0.
  // The first chapter has non-overlapping trips. Timed stages cross one cell per minute.
  function pass(clue,order){
    const {a,b,kind,value=0,da=0,db=0}=clue;
    const x=order.indexOf(a),y=order.indexOf(b);
    if(x<0 || (b!=null&&y<0))return true;
    if(kind==='print')return x+da<y+db;
    if(kind==='gap')return Math.abs(x-y)===value;
    if(kind==='earlier')return x<y;
    if(kind==='clock')return x+da===value;
    if(kind==='after')return y===x+1;
    return false;
  }
  function solve(m,order=[]){
    return perm(m.paths.length).filter(p=>order.every((v,i)=>v<0||v==null||p[i]===v)&&m.clues.every(c=>pass(c,p))).map(p=>p.slice());
  }
  function check(m,order){
    const size=m.paths.length;
    const full=order.length===size&&new Set(order).size===size&&order.every(i=>Number.isInteger(i)&&i>=0&&i<size);
    const conflicts=m.clues.flatMap((clue,i)=>pass(clue,order)?[]:[i]);
    return {full,ok:full&&!conflicts.length,conflicts};
  }
  function make(index,daily=0){
    if(!Number.isInteger(index)||index<0||index>=total)throw RangeError('track index');
    const r=random((index+1)*67327+Math.imul(daily,34949));
    const timed=index>=18;
    const n=index<5?3:index<12?4:index<18?5:index<26?3:index<38?4:index<56?5:6;
    const range=[1,2,3,4,5], across=Math.ceil(n/2);
    for(let trial=0;trial<180;trial++){
      let paths=[];
      for(const vertical of [false,true]){
        const count=vertical?n-across:across;
        const lanes=shuffle(range,r).slice(0,count);
        if(index===0)lanes.splice(0,count,...(vertical?[3]:[2,4]));
        for(const lane of lanes){
          const route=Array.from({length:N},(_,k)=>vertical?k*N+lane:lane*N+k);
          if(index&&r(2))route.reverse();
          paths.push(route);
        }
      }
      paths=shuffle(paths,r);
      const pairs=[];
      paths.forEach((route,a)=>route.forEach((cell,i)=>{
        for(let b=a+1;b<n;b++){
          const j=paths[b].indexOf(cell);
          if(j>=0)pairs.push({a,b,cell,da:timed?i:0,db:timed?j:0});
        }
      }));
      const all=perm(n);
      const candidates=all.filter(o=>pairs.every(c=>o.indexOf(c.a)+c.da!==o.indexOf(c.b)+c.db));
      if(!candidates.length)continue;
      const order=candidates[r(candidates.length)];
      if(order.every((v,i)=>v===i))continue;
      const at=v=>order.indexOf(v);
      const clues=pairs.map(c=>at(c.a)+c.da<at(c.b)+c.db?{kind:'print',...c}:
        {kind:'print',cell:c.cell,a:c.b,b:c.a,da:c.db,db:c.da});
      let left=all.filter(o=>clues.every(c=>pass(c,o)));
      if((index<4&&left.length!==1)||left.length>=all.length*.51)continue;
      const trackCandidates=left.length;
      const extra=[];
      for(let a=0;a<n;a++){
        const da=timed?1+r(N-2):0;
        extra.push({kind:'clock',a,da,cell:paths[a][da],value:at(a)+da});
        for(let b=0;b<n;b++)if(b!==a){
          if(at(a)<at(b))extra.push({kind:'earlier',a,b});
          if(at(b)===at(a)+1)extra.push({kind:'after',a,b});
          if(a<b&&index>=8)extra.push({kind:'gap',a,b,value:Math.abs(at(a)-at(b))});
        }
      }
      while(left.length>1){
        let best=null,score=Infinity;
        for(const c of shuffle(extra,r)){
          const rest=left.filter(o=>pass(c,o));
          if(rest.length===left.length)continue;
          const cost=rest.length+(c.kind==='clock'&&index>5&&index%4?left.length*.45:0);
          if(cost<score){best={c,rest};score=cost}
        }
        if(!best)break;
        clues.push(best.c);left=best.rest;
      }
      if(left.length!==1||clues.length>pairs.length+4)continue;
      // Remove redundant witness statements, keeping every visible crossing.
      for(let i=clues.length-1;i>=pairs.length;i--){
        if(all.filter(o=>clues.every((c,j)=>i===j||pass(c,o))).length===1)clues.splice(i,1);
      }
      const essential=clues.slice(0,pairs.length).filter(c=>all.some(o=>o!==order&&clues.every(k=>k===c||pass(k,o))));
      if(!essential.length)continue;
      const species=shuffle([0,1,2,3,4,5],r).slice(0,n);
      return {index,daily,timed,paths,species,clues,trackCandidates};
    }
    throw new Error('Failed to generate compatible tracks '+index);
  }
  // Partial legal orders can still lead to dead ends. Explain the earliest discrepant slot.
  function hint(m,order){
    const answer=solve(m)[0];
    const index=answer.findIndex((v,i)=>order[i]!==v);
    if(index<0)return null;
    const candidates=perm(m.paths.length).filter(o=>o.slice(0,index).every((v,i)=>v===answer[i])&&o[index]!==answer[index]);
    const ids=m.clues.map((_,i)=>i);
    for(let k=ids.length-1;k>=0;k--){
      if(!candidates.some(o=>ids.every(i=>i===ids[k]||pass(m.clues[i],o))))ids.splice(k,1);
    }
    return {index,animal:answer[index],clues:ids};
  }
  // A -1 gap means an earlier departure is still undecided. Keep compact old saves.
  function schedule(order,n,i,slot=-1){
    if(!Number.isInteger(i)||i<0||i>=n||!Number.isInteger(slot)||slot>=n||slot< -1)return;
    const a=Array.from({length:n},(_,j)=>order[j]??-1),old=a.indexOf(i);
    if(slot>=0){
      if(old>=0)a[old]=a[slot];
      a[slot]=i;
    }else if(old>=0){
      if(order.includes(-1))a[old]=-1;
      else a.splice(old,1)
    }else{
      const j=a.indexOf(-1);
      if(j<0)return;
      a[j]=i;
    }
    while(a.at(-1)===-1)a.pop();
    return a;
  }
  return {N,total,make,check,pass,solve,hint,schedule};
});
