/* A turn is atomic. Only a successful move or an explicit wait burns a fuse. */
(function (root) {
  'use strict';
  const dirs = 'URDL.', belts = '^>v<';
  function read(board) {
    const rows = board.split('/');
    const w = rows[0].length, h = rows.length;
    const floor = [...rows.join('')], bombs = [], mobs = [], walls = [];
    const adj = floor.map((_, i) => [
      i >= w ? i - w : -1, i % w < w - 1 ? i + 1 : -1,
      i < w*(h-1) ? i + w : -1, i % w ? i - 1 : -1
    ]);
    let hero;
    floor.forEach((c, i) => {
      if (c === 'P') hero = i;
      else if (c === 'M') mobs.push(i);
      else if (c === 'W') walls.push(i);
      else if (/[1-9A-F]/.test(c)) bombs.push({at:i, fuse:parseInt(c,16), id:bombs.length});
      else return;
      floor[i] = '.';
    });
    return {g:{w,h,floor,adj}, hero, bombs, mobs, walls, status:'play'};
  }
  function solid(s,i) {
    return i < 0 || s.g.floor[i] === '#' || s.walls.includes(i) || s.mobs.includes(i);
  }
  // Arrows steer a rolling bomb only. Its starting square belongs to the kicker.
  function plan(s,d) {
    if(s.status !== 'play' || !Number.isInteger(d) || d < 0 || d > 4) return null;
    if(d===4) return {to:s.hero,steps:[],roll:[]};
    const {adj,floor} = s.g;
    let to = adj[s.hero][d];
    if(solid(s,to)) return null;
    const ball = s.bombs.find(b=>b.at===to);
    const steps = [to], roll = [];
    if (ball) {
      let i = to;
      for (;;) {
        const next = adj[i][d];
        if(solid(s,next) || roll.includes(next) || s.bombs.some(b=>b.at===next)) break;
        roll.push(next);
        i = next;
        const bend = belts.indexOf(floor[i]);
        if (bend >= 0) d = bend;
      }
      if(!roll.length) return null;
    } else {
      while(floor[to]==='~') {
        const next = adj[to][d];
        if(solid(s,next) || s.bombs.some(b=>b.at===next)) break;
        to=next;
        steps.push(to);
      }
    }
    return {steps,to,roll,ball};
  }
  // Resolve one wave against the SAME wall layout, even for chained blasts.
  function blast(s, ticks) {
    const queue = s.bombs.filter(b=>b.fuse <= ticks);
    if(!queue.length) return null;
    const hit = new Set(), crack = new Set(), chain = new Set();
    for(const b of queue) {
      hit.add(b.at);
      for(let d=0; d<4; d++) {
        let i=b.at;
        while((i=s.g.adj[i][d]) >= 0 && s.g.floor[i] !== '#') {
          if(s.walls.includes(i)) { crack.add(i); break; }
          hit.add(i);
          const other = s.bombs.find(o=>o.at===i);
          if(other && !queue.includes(other)) {
            queue.push(other);
            chain.add(other.id);
          }
        }
      }
    }
    const after = {
      ...s, bombs:s.bombs.filter(b=>!queue.includes(b)).map(b=>({...b,fuse:b.fuse-ticks})),
      walls:s.walls.filter(i=>!crack.has(i)), mobs:s.mobs.filter(i=>!hit.has(i))
    };
    return {hit, crack, chain, queue, after};
  }
  // The forecast uses exactly the resolver used by play. It assumes no further kicks.
  function forecast(s) {
    let time=0;
    const waves=[];
    while(s.bombs.length) {
      const delta=Math.min(...s.bombs.map(b=>b.fuse));
      const wave=blast(s,delta);
      time+=delta;
      waves.push({...wave,time});
      s=wave.after;
    }
    return waves;
  }
  function step(s,d) {
    const move=plan(s,d);
    if(!move) return null;
    let bombs=s.bombs;
    if(move.ball) {
      bombs=bombs.map(b=>b===move.ball ? {...b,at:move.roll[move.roll.length-1]} : b);
    }
    const landed={...s,hero:move.to,bombs};
    const wave=blast(landed,1);
    const next=wave ? wave.after : {...landed,bombs:bombs.map(b=>({...b,fuse:b.fuse-1}))};
    if(wave?.hit.has(move.to)) next.status='caught';
    else if(!next.bombs.length) next.status=next.mobs.length?'miss':'win';
    return {move, landed, wave, next};
  }
  // A dodge is a separate turn. Check the landing cell after ice, walls and chains.
  function escapes(s,d){
    const kicked=step(s,d);
    if(!kicked?.move.ball||kicked.next.status!=='play')return [];
    const choices=[];
    for(let dir=0;dir<4;dir++){
      const after=step(kicked.next,dir);
      if(after&&!after.move.ball&&after.next.status!=='caught'){
        choices.push({dir,at:after.move.steps[0],to:after.next.hero});
      }
    }
    return choices;
  }
  // Prefer fewer walking moves (wait is free), then an earlier finish.
  // All timers decrease and bombs never respawn, so this graph is acyclic.
  function key(s) {
    return [s.hero,s.mobs.join('.'),s.walls.join('.'),...s.bombs.map(b=>b.at*16+b.fuse)].join('/');
  }
  function solve(s, memo=new Map()) {
    if(s.status!=='play') return s.status==='win'? {route:'',cost:0}:null;
    const id=key(s);
    if(memo.has(id)) return memo.get(id);
    let best=null;
    for(let d=0; d<=4; d++) {
      const r=step(s,d);
      if(!r) continue;
      const sub=solve(r.next,memo);
      if(!sub) continue;
      const cost=sub.cost+(d===4?0:1);
      if(!best || cost<best.cost || (cost===best.cost && sub.route.length+1<best.route.length))
        best={cost,route:dirs[d]+sub.route};
    }
    memo.set(id,best);
    return best;
  }
  root.Fuse={read,dirs,belts,plan,forecast,step,key,solve,escapes};
})(typeof window==='undefined'?module.exports:window);
