/* Repeatable town commissions. Pure rules, exact shortest routes and replay saves. */
(function(root) {
  'use strict';
  const E = typeof module === 'object' && module.exports ? require('./engine.js') : root.ClockworkTown;
  const levels = [];
  const pipeRoutes = [
    [10,12,6,6,9,5,3,10,10], [12,6,12,5,5,5,3,9,3],
    [10,10,12,6,10,9,3,10,10], [12,6,12,3,9,5,6,10,3],
    [12,6,12,5,3,9,3,10,10], [10,12,12,6,9,5,3,10,10]
  ];
  for(let n=0;n<6;n++) {
    const locked=n<2?[]:n<4?[4]:[2,5];
    const start=pipeRoutes[n].map((mask,i)=>{for(let k=0;k<(locked.includes(i)?0:1+(i+n)%3);k++)mask=E.rotate(mask);return mask;});
    levels.push({id:levels.length,type:'pipe',tier:n+1,unlock:'power',start,locked});
  }
  [
    {start:[0,3,6],target:[2,4,3],caps:[6,6,6],edges:[[0,1],[1,2],[2,0]]},
    {start:[5,0,4],target:[2,5,2],caps:[5,5,5],edges:[[0,1],[1,2],[2,0]]},
    {start:[0,2,4,3],target:[3,3,1,2],caps:[4,4,4,4],edges:[[0,1],[1,2],[2,3],[3,0]]},
    {start:[4,0,0,4],target:[1,2,3,2],caps:[4,3,4,4],edges:[[0,1],[1,2],[2,0],[2,3],[3,1]]},
    {start:[0,4,0,6],target:[3,1,4,2],caps:[3,4,5,6],edges:[[0,1],[1,2],[2,3],[3,0],[2,0]]},
    {start:[5,0,4,1],target:[1,3,2,4],caps:[5,3,4,5],edges:[[0,1],[1,3],[3,2],[2,0],[1,2]]}
  ].forEach((level,n)=>levels.push({...level,id:levels.length,type:'water',tier:n+1,unlock:'watered'}));
  [
    {start:[4,3,2,1],arms:[-3,-1,1,2]},
    {start:[1,2,3,4],arms:[-2,-1,1,3]},
    {start:[2,1,3,4],arms:[-4,-1,1,2]},
    {start:[6,5,4,3,2,1],arms:[-3,-2,-1,1,2,3]},
    {start:[1,3,2,5,4,6],arms:[-4,-2,-1,1,2,4]},
    {start:[1,2,3,4,5,6],arms:[-3,-2,-1,1,3,4]}
  ].forEach((level,n)=>levels.push({...level,id:levels.length,type:'balance',tier:n+1,unlock:'bridgeOpen'}));
  const torque=(l,b)=>({left:(l.waterLeft||0)+b.reduce((sum,v,i)=>sum+v*Math.max(0,-l.arms[i]),0),right:(l.waterRight||0)+b.reduce((sum,v,i)=>sum+v*Math.max(0,l.arms[i]),0)});
  function solved(l,b) {
    if(l.type==='pipe')return E.connected(b);
    if(l.type==='water')return b.every((v,i)=>v===l.target[i]);
    const t=torque(l,b);return t.left===t.right;
  }
  function moves(l,b) {
    if(l.type==='pipe')return b.flatMap((_,i)=>l.locked.includes(i)?[]:[[i]]);
    if(l.type==='water')return l.edges.flatMap(([a,z],i)=>b[a]>0&&b[z]<l.caps[z]?[[i]]:[]);
    return b.flatMap((_,i)=>b.slice(i+1).map((__,j)=>[i,i+j+1]));
  }
  function step(l,b,move) {
    const next=b.slice();
    if(l.type==='pipe')next[move[0]]=E.rotate(next[move[0]]);
    else if(l.type==='water'){const [a,z]=l.edges[move[0]];next[a]--;next[z]++;}
    else [next[move[0]],next[move[1]]]=[next[move[1]],next[move[0]]];
    return next;
  }
  // Pipe orientations have independent clockwise costs; enumerate final boards.
  // Water and balance graphs are small enough for breadth-first shortest paths.
  function route(l,b) {
    if(solved(l,b))return [];
    if(l.type==='pipe') {
      let best=null;const board=b.slice(),path=[];
      function search(i) {
        if(best&&path.length>=best.length)return;
        if(i===9){if(E.connected(board))best=path.slice();return;}
        const original=board[i];let value=original,count=0;
        do {
          board[i]=value;search(i+1);
          if(l.locked.includes(i))break;
          path.push([i]);count++;value=E.rotate(value);
        }while(value!==original);
        path.length-=l.locked.includes(i)?0:count;board[i]=original;
      }
      search(0);return best;
    }
    const queue=[{board:b,path:[]}],seen=new Set([b.join(',')]);
    for(let q=0;q<queue.length;q++)for(const move of moves(l,queue[q].board)) {
      const next=step(l,queue[q].board,move),key=next.join(',');if(seen.has(key))continue;
      const path=[...queue[q].path,move];if(solved(l,next))return path;
      seen.add(key);queue.push({board:next,path});
    }
    return null;
  }
  // Stable ticket IDs regenerate the same puzzle offline and after a reload.
  // Generation starts with a solvable board; an exact route sets the par.
  const mixed=new Map(),types=['pipe','water','balance'];
  function get(id) {
    if(Number.isInteger(id))return levels[id];
    const match=typeof id==='string'&&/^mix-(pipe|water|balance)-([1-9]\d{0,5})$/.exec(id);
    if(!match)return null;
    if(mixed.has(id))return mixed.get(id);
    const type=match[1],ticket=Number(match[2]);
    let seed=(Math.imul(ticket,2654435761)^Math.imul(types.indexOf(type)+1,2246822519))>>>0;
    const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
    const shuffle=values=>{const a=values.slice();for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
    let l;
    for(let attempt=0;attempt<32;attempt++){
      if(type==='pipe'){
        // Random self-avoiding routes, including detours, rather than one memorized path.
        const walk=(cell,path)=>{if(cell===8)return path;for(const next of shuffle([cell-3,cell+3,...(cell%3<2?[cell+1]:[]),...(cell%3>0?[cell-1]:[])]).filter(n=>n>=0&&n<9&&!path.includes(n))){const found=walk(next,[...path,next]);if(found)return found;}return null;};
        const path=walk(0,[0]),board=Array.from({length:9},()=>[3,6,9,12,5,10][random(6)]);
        const port=(a,b)=>b-a===1?2:b-a===-1?8:b>a?4:1;
        path.forEach((cell,i)=>board[cell]=(i?port(cell,path[i-1]):8)|(i<path.length-1?port(cell,path[i+1]):2));
        const locked=shuffle(path.slice(1,-1)).slice(0,random(3));
        const start=board.map((v,i)=>{for(let n=locked.includes(i)?0:random(4);n>0;n--)v=E.rotate(v);return v;});
        l={type,start,locked,unlock:'power'};
      }else if(type==='water'){
        const size=ticket%3===1?3:4,caps=Array.from({length:size},()=>3+random(4));
        const target=caps.map(cap=>1+random(cap-1)),edges=caps.map((_,i)=>[i,(i+1)%size]);
        if(size===4)edges.push([random(2),2+random(2)]);
        const start=target.slice();
        // Walk backwards through directed transfers, preserving a legal route home.
        for(let n=0;n<18;n++){const legal=edges.filter(([a,z])=>start[z]>0&&start[a]<caps[a]);const [a,z]=legal[random(legal.length)];start[z]--;start[a]++;}
        l={type,start,target,caps,edges,unlock:'watered'};
      }else{
        const base=levels[12+random(6)];l={type,start:shuffle(base.start),arms:base.arms.slice(),unlock:'bridgeOpen'};
      }
      const path=route(l,l.start),minimum=type==='balance'?2:4;
      if(path&&path.length>=minimum){l={...l,id,tier:ticket,mixed:true,minimum:path.length};break;}
      l=null;
    }
    if(!l){const base=levels[types.indexOf(type)*6+(ticket%6)];l={...base,id,tier:ticket,mixed:true,minimum:route(base,base.start).length};}
    if(mixed.size>=24)mixed.delete(mixed.keys().next().value);
    mixed.set(id,l);return l;
  }
  function mixedId(type,ticket=1){return types.includes(type)&&Number.isInteger(ticket)&&ticket>0&&ticket<=999999?`mix-${type}-${ticket}`:null;}
  const pars=new Map();
  function par(l){if(l.mixed)return l.minimum;if(!pars.has(l.id))pars.set(l.id,route(l,l.start)?.length??null);return pars.get(l.id);}
  function fresh(id=0){const l=get(id);return l?{id,board:l.start.slice(),actions:[],assisted:false,choice:null}:null;}
  function apply(s,move) {
    const l=get(s.id);
    if(solved(l,s.board)||!Array.isArray(move)||!moves(l,s.board).some(m=>m.length===move.length&&m.every((v,i)=>v===move[i])))return false;
    s.board=step(l,s.board,move);s.actions.push(move.slice());s.choice=null;return true;
  }
  function undo(s){if(!s.actions.length)return false;const actions=s.actions.slice(0,-1),old=fresh(s.id);for(const m of actions)apply(old,m);Object.assign(s,old,{assisted:s.assisted});return true;}
  function stars(s){const l=get(s.id);if(!solved(l,s.board))return 0;return s.actions.length<=par(l)&&!s.assisted?3:s.actions.length<=par(l)+2?2:1;}
  function snapshot(s){return {id:s.id,actions:s.actions,assisted:s.assisted};}
  function restoreRun(raw) {
    if(!raw||!get(raw.id)||!Array.isArray(raw.actions)||raw.actions.length>4096)return null;
    const s=fresh(raw.id);s.assisted=raw.assisted===true;
    for(const m of raw.actions)if(!apply(s,m))return null;
    return s;
  }
  function restore(text) {
    const book={current:null,runs:{},records:{},mixes:{}};
    try {
      const raw=JSON.parse(text);if(raw?.version!==1)return book;
      book.current=restoreRun(raw.current);
      for(const type of types){const l=get(raw.mixes?.[type]);if(l?.mixed&&l.type===type)book.mixes[type]=l.id;}
      if(book.current&&get(book.current.id).mixed)book.mixes[get(book.current.id).type]=book.current.id;
      for(const l of [...levels,...Object.values(book.mixes).map(get)]){const s=restoreRun(raw.records?.[l.id]);if(s?.id===l.id&&stars(s))book.records[l.id]=snapshot(s);const run=restoreRun(raw.runs?.[l.id]);if(run?.id===l.id)book.runs[l.id]=run;}
      if(book.current)book.runs[book.current.id]=book.current;
    }catch{/* An invalid commission never damages the adventure save. */}
    return book;
  }
  function record(book,s) {
    const old=restoreRun(book.records[s.id]);
    if(stars(s)&&(!old||stars(s)>stars(old)||stars(s)===stars(old)&&s.actions.length<old.actions.length))book.records[s.id]=snapshot(s);
  }
  function nextMixed(book,type){
    if(!types.includes(type))return null;
    const previous=book.mixes[type],old=previous&&book.runs[previous];
    if(old&&!solved(get(previous),old.board))return previous;
    const id=mixedId(type,previous?get(previous).tier+1:1);if(!id)return previous;
    if(previous){delete book.runs[previous];delete book.records[previous];}
    book.mixes[type]=id;book.current=fresh(id);book.runs[id]=book.current;return id;
  }
  function serialize(book){return JSON.stringify({version:1,current:book.current?snapshot(book.current):null,runs:Object.fromEntries(Object.entries(book.runs||{}).map(([id,s])=>[id,snapshot(s)])),records:book.records,mixes:book.mixes});}
  // A water clock is one reversible trail. The inlet fixes the pipe and
  // tank layout. The chosen outlet hangs the final tank on the scale.
  function cascade(path,trail=[]){
    if(![0,1].includes(path)||!Array.isArray(trail)||trail.length>1024)return null;
    const pipe=levels[4+path], source=levels[6+path];
    // Rotate the second loop so tank A sends five units instead of two.
    const rotateTank=values=>[values[1],values[2],values[0]];
    const water=path?{...source,start:rotateTank(source.start),target:rotateTank(source.target)}:source;
    let l=pipe,board=l.start.slice(),stage=0,par=0,side=null;
    for(const action of trail){
      if(stage===2){
        if(![0,1].includes(action))return null;
        side=action;
        const fill=board[0];
        l={...levels[12],waterLeft:side?0:fill,waterRight:side?fill:0};
        board=l.start.slice();stage++;continue;
      }
      if(stage===4||!Array.isArray(action)||!moves(l,board).some(m=>m.length===action.length&&m.every((v,i)=>v===action[i])))return null;
      board=step(l,board,action);
      if(!solved(l,board))continue;
      par+=route(l,l.start).length;
      if(stage===0){l=water;board=l.start.slice();}
      stage++;
    }
    return {path,trail,l,board,stage,par,side,steps:trail.length-(side===null?0:1)};
  }
  // Moving a dry weight reverses the associated valves. The water stays
  // inside its tank and contributes to torque but never to valve direction.
  const scales=[
    {arms:[-5,-1,1,3],weights:[1,2,3,4],water:[3,4,3,0]},
    {arms:[-2,-1,1,2],weights:[4,1,2,3],water:[4,4,0,0]},
    {arms:[-5,-1,1,4],weights:[3,2,1,4],water:[0,3,3,0]},
    {arms:[-4,-1,1,4],weights:[3,2,4,1],water:[2,0,0,3]},
    {arms:[-2,-1,1,5],weights:[4,2,1,3],water:[0,0,3,4]}
  ];
  function measure(arms, weights, water) {
    const load=torque({arms}, weights.map((v,i)=>v+water[i]));
    const valves=weights.map((v,i)=>{
      const j=(i+1)%4;
      const [a,b]=v>weights[j]?[i,j]:[j,i];
      return {a,b,open:water[a]>0&&water[b]<4};
    });
    return {arms, weights, water, load, valves, done:load.left===load.right&&water.every(Boolean)};
  }
  function adjust(s,m) {
    if(s.done)return null;
    const {arms,weights,water,valves}=s;
    if(Array.isArray(m)){
      const [a,b]=m;
      if(m.length!==2||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=4||a>=b)return null;
      const copy=weights.slice();
      [copy[a],copy[b]]=[copy[b],copy[a]];
      return measure(arms,copy,water);
    }
    if(!Number.isInteger(m)||!valves[m]?.open)return null;
    const next=water.slice(),{a,b}=valves[m];
    next[a]--;next[b]++;
    return measure(arms,weights,next);
  }
  function pressure(index,trail=[]) {
    if(!Number.isInteger(index)||!scales[index]||!Array.isArray(trail)||trail.length>1024)return null;
    const {arms,weights,water}=scales[index];
    let s=measure(arms.slice(),weights.slice(),water.slice());
    for(const m of trail){s=adjust(s,m);if(!s)return null;}
    return s;
  }
  function pressureHint(s) {
    const queue=[{s,first:null}],seen=new Set();
    for(const node of queue) {
      if(node.s.done)return node.first;
      const id=node.s.weights.join('')+node.s.water.join('');
      if(seen.has(id))continue;
      seen.add(id);
      for(const move of [0,1,2,3,...moves({type:'balance'},node.s.weights)]){
        const next=adjust(node.s,move);
        if(next)queue.push({s:next,first:node.first??move});
      }
    }
    return null;
  }
  const api={pressure,pressureHint,adjust,scaleCount:scales.length,cascade,levels,get,mixedId,nextMixed,torque,solved,moves,step,route,par,fresh,apply,undo,stars,snapshot,restoreRun,restore,record,serialize};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkRepairs=api;
})(typeof window!=='undefined'?window:globalThis);
