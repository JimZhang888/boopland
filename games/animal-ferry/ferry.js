// A seat index runs from 0 (far left) to 8 (near right). Y points up.
(() => {
  'use strict';
  const weights = { d:1, r:2, f:3, b:4, e:5, c:2, p:4, g:1, x:3 };
  const seats = Array.from({length:9}, (_,i) => i);
  const X = i => i % 3 - 1, Z = i => Math.floor(i / 3) - 1;
  const mass = ids => [...ids].reduce((n,id) => n + weights[id], 0);
  const corners = [0,2,6,8];

  // Manifest: initial seats, then [getting off, new at this pier, shifts,
  // level freeboard when loaded, peak wave impulse x,z]. First pier is free.
  const manifests = [
    ['..be.....', ['ebr','r',0,4]],
    ['.b.d...r.', ['bdrf','f',0,3]],
    ['e..c..f..', ['ecfbg','bg',0,3]],
    ['e....b...', ['b','r',0,3], ['er','',1,3]],
    ['.p.d....f', ['d','c',0,3], ['pfc','',1,2]],
    ['b..f..r..', ['b','g',0,3], ['frge','e',1,3]],
    ['.e.....d.', ['d','bp',0,3], ['b','',1,3], ['ep','',1,2]],
    ['..x.b..r.', ['brf','f',0,2]],
    ['.x...d..p', ['p','c',0,3], ['dce','e',1,2]],
    ['x...g...x', ['f','ef',0,3], ['eg','',1,2]],
    ['...c.b...', ['cbr','r',0,2,3,0]],
    ['..r.e..d.', ['d','f',0,3,0,-3], ['ref','',1,2,-2,0]],
    ['..x.f..b.', ['b','cg',0,3,2,1], ['fcge','e',1,2,-2,1]],
    ['..c..r.e.', ['c','p',0,2,0,2], ['p','',1,2,-3,0], ['erd','d',1,2,1,-2]],
    ['x....b.d.', ['d','rf',0,2,-1,-2], ['f','g',1,3,2,0], ['brge','e',1,2,0,3]],
    ['..p..c..b', ['b','er',0,3,2,2], ['p','',1,2,-1,2], ['cer','',1,2,0,-2]],
    ['..x...x.e', ['e','fgc',0,2,0,2], ['g','p',1,2,-1,-1], ['fcp','',1,2,3,0]],
    ['...x..r.d', ['r','fp',0,2,3,0], ['p','e',1,2,1,-2], ['d','',1,3,-2,0], ['fe','',1,3,0,2]],
    ['e..g.x..c', ['c','bf',0,2,-2,0], ['g','',1,2,0,3], ['b','p',1,2,1,2], ['efp','',1,2,0,-2]],
    ['.x..r..d.', ['d','ebf',0,2,2,-2], ['e','',1,2,-2,1], ['r','pg',1,2,0,-3], ['b','',1,2,2,0], ['fpg','',1,2,-1,2]]
  ];
  const routes = manifests.map(([start,...list]) => {
    let ids = start.replace(/[.x]/g,'');
    const cargo = start.replace(/[^x]/g,'');
    const legs = list.map(([off,on,limit,free,wx=0,wz=0], i) => {
      const old = i ? ids : '';
      ids += on;
      const leg = {ids, on, off, old, limit, free, wx, wz, total:mass(ids+cargo)};
      ids = [...ids].filter(a => !off.includes(a)).join('');
      return leg;
    });
    return {start, legs};
  });

  function begin(route) { return {board:route.start, step:0, used:0, record:[]}; }
  function legOf(route, state) { return route.legs[state.step]; }
  function waiting(leg, board) { return [...leg.ids].filter(a => !board.includes(a)); }
  function balance(leg, board) {
    let x = leg.wx, z = leg.wz, load = 0;
    for (let i=0; i<9; i++) {
      const w = weights[board[i]] || 0;
      load += w; x += X(i)*w; z += Z(i)*w;
    }
    const base = leg.free + Math.floor((leg.total-load)/4);
    const heights = corners.map(i => base - X(i)*x - Z(i)*z);
    return {x,z,load,base,heights,min:Math.min(...heights)};
  }
  const swap = (board,id,i) => {
    const a = [...board], j = board.indexOf(id);
    if (j >= 0) a[j] = a[i];
    a[i] = id;
    return a.join('');
  };
  function move(route, state, id, i) {
    const leg = legOf(route,state);
    if (!leg || !id || id.length!==1 || !leg.ids.includes(id) || !seats.includes(i)) return null;
    const {board, used} = state, other = board[i];
    if (other === 'x' || id === other || (!board.includes(id) && other !== '.')) return null;
    const cost = +(leg.old.includes(id) || leg.old.includes(other));
    if (cost && used >= leg.limit) return null;
    return {...state, board:swap(board,id,i), used:used+cost};
  }
  function sail(route, state) {
    const leg = legOf(route,state);
    if (!leg || waiting(leg,state.board).length) return null;
    const {min} = balance(leg,state.board);
    if (min<0) return null;
    const board = [...state.board].map(a => leg.off.includes(a) ? '.' : a).join('');
    return {step:state.step+1, used:0, board, record:[...state.record,min]};
  }
  function play(route,state,op) {
    if (op === '>') return sail(route,state);
    if (typeof op==='string' && op.length===2) return move(route,state,op[0],+op[1]);
    return null;
  }

  // A handwritten itinerary reuses the normal move and sailing rules.
  // It never spends moves on the real boat until a stop is accepted.
  function rehearse(route,state,ops) {
    if (!Array.isArray(ops) || ops.length>300) return null;
    const states=[state];
    for(const op of ops){
      const next=play(route,states.at(-1),op);
      if(!next || next.step>=route.legs.length)return null;
      states.push(next);
    }
    return states;
  }
  // Search permutations of newcomers after each possible transfer of old riders.
  // Remove incoming riders first: they can move freely among the other seats.
  // Cache failed sub-voyages so a dead end is never offered as a hint.
  function solve(route,start,goal=0) {
    const seen = new Set();
    function visit(s) {
      const l = legOf(route,s);
      if (!l) return [];
      const key = s.step + s.board + s.used;
      if (seen.has(key)) return null;
      seen.add(key);
      const free = [...l.ids].filter(a => !l.old.includes(a)).sort((a,b) => weights[b]-weights[a]);
      const candidates = [];
      const clear = [...s.board].map(a => free.includes(a) ? '.' : a).join('');
      function arrange(base,b,idx) {
        if (idx < free.length) {
          for (const i of seats) if (b[i]==='.') arrange(base,swap(b,free[idx],i),idx+1);
          return;
        }
        const {min} = balance(l,b);
        if (min < goal) return;
        let cost = 0;
        for (const i of seats) if (b[i]!=='.' && b[i]!==s.board[i]) cost++;
        candidates.push({b,min,base,cost});
      }
      arrange('',clear,0);
      if (s.step && s.used<l.limit) {
        for (const id of l.old) for (const i of seats) {
          if (clear[i]==='x'||(clear[i]!=='.' && clear[i]<=id)) continue;
          arrange(id+i, swap(clear,id,i),0);
        }
      }
      candidates.sort((a,b) => a.cost-b.cost || b.min-a.min);
      for (const {b,base} of candidates) {
        const next = sail(route,{...s,board:b});
        const tail = visit(next);
        if (!tail) continue;
        const path = base ? [base] : [];
        let now = base ? play(route,s,base) : s;
        // Move seated animals first. A waiting animal must land on a vacancy.
        for (const a of [...free].sort((a,b) => +s.board.includes(b)-s.board.includes(a))) {
          const dst = b.indexOf(a);
          if (now.board[dst]!==a) {
            path.push(a+dst);
            now = move(route,now,a,dst);
          }
        }
        return path.concat('>',tail);
      }
      return null;
    }
    return visit(start);
  }
  const api = { weights, seats, X, Z, corners, routes, begin, legOf, waiting, balance, move, sail, play, rehearse, solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.Ferry = api;
})();
