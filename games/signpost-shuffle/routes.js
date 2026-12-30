/* Positions are row-major. Directions 1..4 = east, south, west, north.
   Signs 5..8 have two faces. Their initial direction is type - 4. */
(function (root) {
  'use strict';
  const dx = [0,1,0,-1,0], dy = [0,0,1,0,-1];
  const face = (type, reverse) => type <= 4 ? type : (type - 5 + (reverse ? 2 : 0)) % 4 + 1;
  function adjacent(l, p, d) {
    const x = p % l.w + dx[d], y = Math.floor(p / l.w) + dy[d];
    return x < 0 || x >= l.w || y < 0 || y >= l.h ? -1 : y * l.w + x;
  }
  function setup(l) {
    const board = Array(l.w * l.h).fill(0);
    for (const cell of l.stones) board[cell] = -1;
    for (const [cell] of l.starts) board[cell] = -2;
    for (const cell of l.goals) board[cell] = -3;
    if (l.gate) board[l.gate[0]] = -4;
    for (const [cell, sign] of l.signs) board[cell] = sign;
    return board;
  }
  function moved(board, from, to) {
    if (!(board[from] > 0 && board[to] === 0)) return null;
    const b = board.slice();
    b[to] = b[from];
    b[from] = 0;
    return b;
  }
  // Each frame is one simultaneous step. Crossing paths are legal. Two visitors
  // reading one flip sign on the same beat take turns in portrait order.
  function trace(l, board, stamp=null) {
    const paths = l.starts.map(([pos, dir]) => ({
      cells: [pos], dirs: [dir], steps: 0, result: '', end: pos
    }));
    const flips = [], states = new Set();
    const straight = paths.map(() => new Set());
    let reversed = false, tick = 0;
    const gateDelay = l.gate?.[1] || 0;
    while (paths.some(p => !p.result)) {
      // A repeated cell alone may be a crossing or a return after a flip.
      const state = [Math.max(0, gateDelay - tick), +reversed];
      paths.forEach((p,i) => {
        if (p.result) { state.push(p.result); return; }
        const key = p.end * 4 + p.dirs[tick];
        if (straight[i].has(key)) p.result = 'loop';
        straight[i].add(key);
        state.push(key);
      });
      const hash = state.join('/');
      if (states.has(hash)) {
        for (const p of paths) if (!p.result) p.result = 'loop';
        break;
      }
      if (paths.every(p => p.result)) break;
      states.add(hash);
      ++tick;
      paths.forEach((p, i) => {
        if (p.result) return;
        let d = p.dirs[tick - 1];
        const q = adjacent(l, p.end, d);
        const tile = board[q];
        p.steps = tick;
        if (q < 0) p.result = 'edge';
        else if (tile === -1) p.result = 'rock';
        else if (tile === -4 && tick <= gateDelay) p.result = 'closed';
        else if (tile === -3) {
          if (q !== l.goals[i]) p.result = 'wrong';
          else if (l.order && i && !(paths[i-1].result === 'home' && paths[i-1].steps < tick)) p.result = 'early';
          else p.result = 'home';
        } else if (tile > 0) {
          d = face(tile, reversed);
          if (tile > 4) {
            reversed = !reversed;
            flips.push({tick, i, cell:q, d});
            straight[i].clear();
          }
        }
        p.cells.push(q);
        p.dirs.push(d);
        p.end = q;
      });
    }
    const home=paths.every(p=>p.result==='home');
    if(!stamp)return {paths,flips,tick,won:home};
    const hit=paths[stamp.who].cells[stamp.tick]===stamp.cell;
    return {paths,flips,tick,stamp,hit,won:home&&hit};
  }

  // Derive a timed checkpoint from each distinct solution, preferring cells
  // that force a real detour. Equivalent sets of valid routes share a ticket.
  function stamps(l,groups) {
    if(groups.length<2)return [];
    const routes=groups.map(([b])=>trace(l,b).paths);
    const reserved=setup(l),issued=new Set(),list=[];
    routes.forEach(paths=>{
      let best;
      paths.forEach((path,who)=>path.cells.forEach((cell,tick)=>{
        if(reserved[cell]<0)return;
        const allowed=[];
        routes.forEach((r,i)=>{if(r[who].cells[tick]===cell)allowed.push(i)});
        if(allowed.length===routes.length||issued.has(allowed.join()))return;
        if(!best||allowed.length<best.allowed.length||
          (allowed.length===best.allowed.length&&tick>best.tick))best={cell,tick,who,allowed};
      }));
      if(best){issued.add(best.allowed.join());list.push(best)}
    });
    return list;
  }
  function signature(run) {
    return run.paths.map(p => p.cells.map(cell => cell.toString(36)).join('')).join('.');
  }
  function layouts(l) {
    const start=setup(l), cleared=start.map(v=>Math.min(v,0));
    return l.routes.map((seq,i)=>{
      const first=seq.reduce((b,[p,q])=>moved(b,p,q),start);
      const group=[first];
      if(l.parking?.[i])for(const code of l.parking[i].split(' ')){
        const board=cleared.slice();
        l.signs.forEach(([,type],j)=>board[parseInt(code[j],36)]=type);
        group.push(board);
      }
      return group;
    });
  }
  // Each misplaced sign must move once. A closed exchange of sign types
  // needs one extra move to free a cell. Equal signs share a component.
  function distance(board,goal) {
    const group=[0,1,2,3,4,5,6,7,8];
    let count=0, used=0;
    for(let i=0;i<board.length;i++){
      const a=board[i],b=goal[i];
      if(a===b)continue;
      if(a>0)count++;
      used|=1<<a;
      const x=group[a],y=group[b];
      if(x!==y)for(let k=0;k<group.length;k++)if(group[k]===x)group[k]=y;
    }
    let seen=1<<group[0];
    for(let v=1;v<group.length;v++){
      const mask=1<<group[v];
      if((used&(1<<v))&&!(seen&mask)){count++;seen|=mask}
    }
    return count;
  }
  function suggest(groups,board,history,limit,found=[],unseenOnly=false) {
    const order=groups.map((_,i)=>i).filter(i=>!unseenOnly||!found.includes(i))
      .sort((a,b)=>Number(found.includes(a))-Number(found.includes(b)));
    for(let back=0;back<=history.length;back++){
      let best=limit-history.length+back+1, goal, novel=false;
      for(const i of order){
        if(novel&&found.includes(i))break;
        for(const target of groups[i]){
          const n=distance(board,target);
          if(n<best){best=n;goal=target;novel=!found.includes(i)}
        }
      }
      if(goal){
        if(back||!best)return {back};
        // Prefer placing a sign directly. Only use a temporary tile when
        // the remaining changes form a closed exchange.
        for(const direct of [true,false]){
          for(let p=0;p<board.length;p++)if(board[p]>0&&board[p]!==goal[p]){
            for(let q=0;q<board.length;q++)if(!board[q]&&(goal[q]===board[p])===direct){
              if(distance(moved(board,p,q),goal)===best-1)return {back:0,move:[p,q]};
            }
          }
        }
      }
      if(back===history.length)break;
      const [from,to]=history[history.length-back-1];
      board=moved(board,to,from);
    }
    return null;
  }
  root.SignRoutes = {dx, dy, face, adjacent, setup, moved, trace, signature, layouts, stamps, distance, suggest};
})(typeof window === 'undefined' ? globalThis : window);
