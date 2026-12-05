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
  const torque=(l,b)=>({left:b.reduce((sum,v,i)=>sum+v*Math.max(0,-l.arms[i]),0),right:b.reduce((sum,v,i)=>sum+v*Math.max(0,l.arms[i]),0)});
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
  const pars=new Map();
  function par(l){if(!pars.has(l.id))pars.set(l.id,route(l,l.start)?.length??null);return pars.get(l.id);}
  function fresh(id=0){const l=levels[id];return l?{id,board:l.start.slice(),actions:[],assisted:false,choice:null}:null;}
  function apply(s,move) {
    const l=levels[s.id];
    if(solved(l,s.board)||!Array.isArray(move)||!moves(l,s.board).some(m=>m.length===move.length&&m.every((v,i)=>v===move[i])))return false;
    s.board=step(l,s.board,move);s.actions.push(move.slice());s.choice=null;return true;
  }
  function undo(s){if(!s.actions.length)return false;const actions=s.actions.slice(0,-1),old=fresh(s.id);for(const m of actions)apply(old,m);Object.assign(s,old,{assisted:s.assisted});return true;}
  function stars(s){const l=levels[s.id];if(!solved(l,s.board))return 0;return s.actions.length<=par(l)&&!s.assisted?3:s.actions.length<=par(l)+2?2:1;}
  function snapshot(s){return {id:s.id,actions:s.actions,assisted:s.assisted};}
  function restoreRun(raw) {
    if(!raw||!Number.isInteger(raw.id)||!levels[raw.id]||!Array.isArray(raw.actions)||raw.actions.length>4096)return null;
    const s=fresh(raw.id);s.assisted=raw.assisted===true;
    for(const m of raw.actions)if(!apply(s,m))return null;
    return s;
  }
  function restore(text) {
    const book={current:null,runs:{},records:{}};
    try {
      const raw=JSON.parse(text);if(raw?.version!==1)return book;
      book.current=restoreRun(raw.current);
      for(const l of levels){const s=restoreRun(raw.records?.[l.id]);if(s?.id===l.id&&stars(s))book.records[l.id]=snapshot(s);const run=restoreRun(raw.runs?.[l.id]);if(run?.id===l.id)book.runs[l.id]=run;}
      if(book.current)book.runs[book.current.id]=book.current;
    }catch{/* An invalid commission never damages the adventure save. */}
    return book;
  }
  function record(book,s) {
    const old=restoreRun(book.records[s.id]);
    if(stars(s)&&(!old||stars(s)>stars(old)||stars(s)===stars(old)&&s.actions.length<old.actions.length))book.records[s.id]=snapshot(s);
  }
  function serialize(book){return JSON.stringify({version:1,current:book.current?snapshot(book.current):null,runs:Object.fromEntries(Object.entries(book.runs||{}).map(([id,s])=>[id,snapshot(s)])),records:book.records});}
  const api={levels,torque,solved,moves,step,route,par,fresh,apply,undo,stars,snapshot,restoreRun,restore,record,serialize};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkRepairs=api;
})(typeof window!=='undefined'?window:globalThis);
