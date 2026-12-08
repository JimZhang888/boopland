/* Independent, deterministic puzzle rules. No DOM, network or build step. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MoonPalace=api;})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const TYPES=['lights','runes','water','order','path','balance'];
  const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const rotate=m=>((m<<1)&15)|(m>>3);
  function actions(p,s){
    if(p.type==='water')return s.flatMap((v,i)=>s.flatMap((_,j)=>i!==j&&v>0&&s[j]<p.caps[j]?[[i,j]]:[]));
    if(p.type==='balance')return s.flatMap((_,i)=>s.flatMap((__,j)=>i<j?[[i,j]]:[]));
    return Array.from({length:p.type==='order'?s.length-1:s.length},(_,i)=>i).filter(i=>!p.fixed?.includes(i));
  }
  function move(p,s,a){
    const out=s.slice();
    if(!actions(p,s).some(v=>JSON.stringify(v)===JSON.stringify(a)))return null;
    if(p.type==='lights'){
      const x=a%3,y=Math.floor(a/3);
      for(let i=0;i<9;i++)if(Math.abs(i%3-x)+Math.abs(Math.floor(i/3)-y)<=1)out[i]^=1;
    }else if(p.type==='runes'){out[a]=(out[a]+1)%4;out[(a+1)%s.length]=(out[(a+1)%s.length]+1)%4;}
    else if(p.type==='water'){const [i,j]=a,n=Math.min(out[i],p.caps[j]-out[j]);out[i]-=n;out[j]+=n;}
    else if(p.type==='order'){[out[a],out[a+1]]=[out[a+1],out[a]];}
    else if(p.type==='path')out[a]=rotate(out[a]);
    else if(p.type==='balance'){[out[a[0]],out[a[1]]]=[out[a[1]],out[a[0]]];}
    return out;
  }
  function litPath(s){
    const lit=new Set();if(!(s[0]&8))return [];
    const queue=[0];lit.add(0);
    for(let k=0;k<queue.length;k++){
      const i=queue[k],x=i%3,y=Math.floor(i/3);
      for(const [dx,dy,b,opp]of [[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]]){
        const nx=x+dx,ny=y+dy,j=ny*3+nx;
        if(nx<0||nx>2||ny<0||ny>1||!(s[i]&b)||!(s[j]&opp)||lit.has(j))continue;
        lit.add(j);queue.push(j);
      }
    }
    return [...lit];
  }
  function torque(p,s){return [s.slice(0,3).reduce((n,v,i)=>n+v*p.arms[i],0),s.slice(3).reduce((n,v,i)=>n+v*p.arms[i+3],0)];}
  function solved(p,s){if(p.type==='path')return litPath(s).includes(5)&&!!(s[5]&2);if(p.type==='balance'){const [a,b]=torque(p,s);return a===b;}return equal(s,p.target);}
  const cache=new Map();
  function solve(p,start=p.initial){
    const ck=JSON.stringify([p,start]);if(cache.has(ck))return cache.get(ck).map(a=>Array.isArray(a)?a.slice():a);
    const queue=[start],keys=new Map([[start.join(','),0]]),parents=[-1],steps=[null];let found=-1;
    for(let at=0;at<queue.length;at++){
      const s=queue[at];if(solved(p,s)){found=at;break;}
      for(const a of actions(p,s)){const t=move(p,s,a),key=t.join(',');if(keys.has(key))continue;keys.set(key,queue.length);queue.push(t);parents.push(at);steps.push(a);}
    }
    if(found<0)return null;
    const path=[];while(parents[found]>=0){path.push(steps[found]);found=parents[found];}path.reverse();cache.set(ck,path);return path.map(a=>Array.isArray(a)?a.slice():a);
  }
  function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function scramble(p,count,seed){let s=p.initial.slice(),last=-1;const rand=rng(seed);for(let k=0;k<count;k++){let aa=actions(p,s);if(aa.length>1)aa=aa.filter(a=>JSON.stringify(a)!==last);const a=aa[Math.floor(rand()*aa.length)];s=move(p,s,a);last=JSON.stringify(a);}return s;}
  const generated=new Set();
  function make(type,seed,hard){
    let p={type,initial:[],target:[]};
    if(type==='lights'){p.target=Array(9).fill(1);p.initial=p.target.slice();p.initial=scramble(p,3+hard*2,seed);}
    if(type==='runes'){p.target=Array.from({length:4},(_,i)=>(seed+i*2)%4);p.initial=p.target.slice();p.initial=scramble(p,5+hard*3,seed);}
    if(type==='order'){p.target=Array.from({length:hard>1?6:5},(_,i)=>i);p.initial=p.target.slice();p.initial=scramble(p,5+hard*3,seed);}
    if(type==='path'){
      p.initial=seed%2?[12,6,12,3,9,3]:[10,12,6,3,3,10];
      // Both base routes connect the west inlet to the east outlet.
      if(seed%2)p.initial=[12,6,12,3,9,3];
      p.fixed=hard===0?[2]:[];p.initial=scramble(p,5+hard*3,seed);
    }
    if(type==='balance'){
      p.arms=seed%2?[3,1,2,2,3,1]:[3,2,1,1,2,3];p.initial=[1,2,3,4,5,6];
      // Find a balanced permutation independently of the initial arrangement.
      const route=solve(p,p.initial);if(route)for(const a of route)p.initial=move(p,p.initial,a);
      p.initial=scramble(p,3+hard,seed);
    }
    if(type==='water'){
      p.caps=[[8,5,3],[7,4,3],[10,7,3],[9,5,4]][seed%4];p.initial=[p.caps[0],0,0];
      const queue=[p.initial],seen=new Set([p.initial.join(',')]),dist=[0];
      for(let k=0;k<queue.length;k++)for(const a of actions(p,queue[k])){const s=move(p,queue[k],a),key=s.join(',');if(!seen.has(key)){seen.add(key);queue.push(s);dist.push(dist[k]+1);}}
      if(hard>0)p.initial=queue[seed%queue.length].slice();
      const q2=[p.initial],seen2=new Set([p.initial.join(',')]),d2=[0];
      for(let k=0;k<q2.length;k++)for(const a of actions(p,q2[k])){const s=move(p,q2[k],a),key=s.join(',');if(!seen2.has(key)){seen2.add(key);q2.push(s);d2.push(d2[k]+1);}}
      const desired=Math.min(4+hard*2,Math.max(...d2));let choices=q2.filter((s,i)=>d2[i]>=desired);
      p.target=choices[seed%choices.length].slice();
    }
    if(solved(p,p.initial))p.initial=move(p,p.initial,actions(p,p.initial)[0]);
    const minimum=type==='balance'?2:type==='path'?4+hard:type==='order'?3+hard*2:3+hard;
    if(type!=='water'){
      const base=p.initial.slice();let best=base,bestLength=solve(p,base)?.length||0;
      for(let k=0;k<80&&bestLength<minimum;k++){
        p.initial=base.slice();const candidate=scramble(p,8+hard*3+k%9,seed+k*997),length=solve(p,candidate)?.length||0;
        if(length>bestLength){best=candidate;bestLength=length;}
      }
      p.initial=best;
    }
    if(!solve(p,p.initial))throw new Error('Unsolvable puzzle '+type+' '+seed);
    const identity=JSON.stringify(p);if(generated.has(identity))return make(type,seed+1,hard);generated.add(identity);
    return p;
  }
  const order=[0,1,2,3,4,5,2,4,0,5,3,1,3,2,4,1,5,0,4,0,5,2,1,3];
  const levels=order.map((t,i)=>({id:i,act:Math.floor(i/6),pieces:i%3===1?2:1,puzzles:[make(TYPES[t],41+i*17,Math.floor(i/6))]}));
  for(const i of [5,11,17,23])levels[i].puzzles.push(make(TYPES[(order[i]+2)%6],101+i*31,Math.floor(i/6)));
  levels[23].puzzles.push(make('lights',987,3));
  const trials=Array.from({length:18},(_,i)=>({id:i,type:TYPES[i%6],puzzle:make(TYPES[i%6],503+i*23,1+Math.floor(i/6))}));
  function freshPuzzle(){return {history:[],hinted:false};}
  function current(p,attempt){let s=p.initial.slice();for(const a of attempt.history){const n=move(p,s,a);if(!n||solved(p,s))break;s=n;}return s;}
  function sanitizeAttempt(p,raw){const out=freshPuzzle();out.hinted=raw?.hinted===true;let s=p.initial.slice();for(const a of (Array.isArray(raw?.history)?raw.history:[]).slice(0,2000)){if(solved(p,s))break;const n=move(p,s,a);if(!n)break;out.history.push(a);s=n;}return out;}
  function fresh(){return {version:1,room:0,started:false,rooms:levels.map(()=>({pieces:0,combined:false,installed:false,clue:false,phases:[]})),trials:trials.map(()=>({attempt:freshPuzzle(),best:0})),ending:null};}
  function phase(l,r){for(let i=0;i<l.puzzles.length;i++)if(!solved(l.puzzles[i],current(l.puzzles[i],r.phases[i]||freshPuzzle())))return i;return l.puzzles.length;}
  function complete(l,r){return r.installed&&phase(l,r)===l.puzzles.length;}
  function unlocked(book){let n=0;while(n<levels.length-1&&complete(levels[n],book.rooms[n]))n++;return n;}
  function restore(text){
    const out=fresh();try{const raw=typeof text==='string'?JSON.parse(text):text;if(!raw||raw.version!==1)return out;out.started=raw.started===true;
      for(let i=0;i<24;i++){if(i>0&&!complete(levels[i-1],out.rooms[i-1]))break;const r=raw.rooms?.[i]||{},l=levels[i],n=out.rooms[i];n.pieces=Number.isInteger(r.pieces)?Math.max(0,Math.min((1<<l.pieces)-1,r.pieces)):0;n.combined=l.pieces===1?!!n.pieces:r.combined===true&&n.pieces===3;n.installed=r.installed===true&&n.combined;n.clue=r.clue===true;if(n.installed)for(let j=0;j<l.puzzles.length;j++){if(j>0&&!solved(l.puzzles[j-1],current(l.puzzles[j-1],n.phases[j-1])))break;n.phases[j]=sanitizeAttempt(l.puzzles[j],r.phases?.[j]);}}
      out.room=Number.isInteger(raw.room)?Math.max(0,Math.min(unlocked(out),raw.room)):0;
      out.trials=trials.map((l,i)=>{const r=raw.trials?.[i];return {attempt:sanitizeAttempt(l.puzzle,r?.attempt),best:[0,1,2,3].includes(r?.best)?r.best:0};});
      if(complete(levels[23],out.rooms[23])&&['home','garden'].includes(raw.ending))out.ending=raw.ending;
    }catch{}return out;
  }
  function stars(p,a){if(!solved(p,current(p,a)))return 0;const min=solve(p).length;return !a.hinted&&a.history.length===min?3:a.history.length<=min+3?2:1;}
  return {TYPES,levels,trials,move,actions,solved,solve,current,freshPuzzle,fresh,restore,phase,complete,unlocked,stars,litPath,torque};
});
