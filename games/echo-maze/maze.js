/* The action journal is the shared source for live play, replay and resume. */
const EchoMaze = (() => {
  'use strict';
  const maps = EchoMazeMaps;
  const directions = { up:[0,-1], right:[1,0], down:[0,1], left:[-1,0] };
  const names = Object.keys(directions), codes = 'urdl';
  const duration=2400, radius=5.25;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const id=(g,p)=>p.y*g.rows[0].length+p.x;
  function start(level) {
    const rows=typeof level==='string' ? echoDaily(level) : level<maps.length ? maps[level] : EchoSurveys[level-maps.length];
    const portals=[], items=[];
    let player,exit;
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v==='S') player={x,y};
      if(v==='E') exit={x,y};
      if(v==='O') portals.push({x,y});
      if(v==='+' || v==='*') items.push({x,y,v,bit:1<<items.length});
    }));
    return { level, rows, player, entrance:player, exit, portals, items, mask:0, all:(1<<items.length)-1,
      steps:0, charges:3, visited:new Set([player.y*rows[0].length+player.x]), pulse:null,
      won:false, lost:false, casts:[], marks:[], trail:[{...player}], log:'' };
  }

  function neighbor(g,from,dir) {
    const [dx,dy]=directions[dir];
    const x=from.x+dx,y=from.y+dy;
    const tile=g.rows[y]?.[x];
    if(!tile || tile==='#') return null;
    if(tile==='O') return {...g.portals.find(p=>p.x!==x || p.y!==y),via:{x,y}};
    return {x,y};
  }
  // Only plan on the lit cells and the footprints that remain on the chart.
  function walkPath(g,target,reach) {
    const seen=new Set([id(g,g.player)]),queue=[{...g.player,path:[]}];
    for(let i=0;i<queue.length;i++) {
      const from=queue[i];
      for(const dir of Object.keys(directions)) {
        const next=neighbor(g,from,dir);
        if(!next) continue;
        const p=next.via||next,key=id(g,p);
        if(seen.has(key)||(!g.visited.has(key)&&!sight(g,p.x,p.y,reach))) continue;
        const path=from.path.concat({x:p.x,y:p.y,dir});
        if(!distance(target,p)) return path;
        seen.add(key);
        // A portal is a valid destination, never a shortcut into the dark.
        if(!next.via) queue.push({...p,path});
      }
    }
    return [];
  }
  function pickup(g,p) { return g.items.find(a=>a.v==='*' && !distance(a,p))?.bit || 0; }
  // A quarter-circle at twice the radius surveys the same area.
  // The crystals still need a near-field hit, so a beam never unlocks
  // a shortcut unavailable to the full pulse used by the route solver.
  function inBeam(p,target,dir) {
    if(!dir) return true;
    const [dx,dy]=directions[dir], x=target.x-p.x,y=target.y-p.y;
    return x*dx+y*dy>=Math.abs(x*dy-y*dx);
  }
  function range(g,p,dir) {
    return g.items.reduce((mask,a)=>a.v==='+' && distance(a,p)<=radius && inBeam(p,a,dir) ? mask|a.bit : mask,0);
  }
  function pending(g,v) { return g.items.filter(a=>a.v===v && !(a.bit&g.mask)); }
  function finish(g) {
    g.won=g.mask===g.all && !distance(g.player,g.exit);
    g.lost=!g.charges && pending(g,'+').length>0;
    if(g.won || g.lost) g.pulse=null;
  }

  function move(g,dir) {
    if(g.won || g.lost || !Object.hasOwn(directions,dir)) return 'idle';
    const p=neighbor(g,g.player,dir);
    if(!p) return 'wall';
    g.player={x:p.x,y:p.y};
    if(p.via) g.visited.add(id(g,p.via));
    g.visited.add(id(g,p));
    g.steps++;
    g.log+=dir[0];
    g.trail.push(p);
    const old=g.mask;
    g.mask|=pickup(g,p);
    finish(g);
    return g.won?'won':p.via?'warp':old!==g.mask?'caught':!distance(p,g.exit)?'locked':'moved';
  }
  function emit(g,time,dir) {
    if(dir!==undefined && !Object.hasOwn(directions,dir))return false;
    if(g.won || g.lost || (g.pulse && time-g.pulse.time<duration) || !g.charges) return false;
    const pulse=dir?{...g.player,dir}:g.player;
    g.pulse={...pulse,time};
    g.charges--;
    g.log+=dir?dir[0].toUpperCase():'p';
    g.casts.push(pulse);
    g.mask|=range(g,g.player,dir);
    finish(g);
    return true;
  }
  function mark(g) {
    if(g.won || g.lost) return false;
    const at=g.marks.findIndex(p=>!distance(p,g.player));
    if(at!==-1) g.marks.splice(at,1);
    else {
      if(g.marks.length===3) g.marks.shift();
      g.marks.push(g.player);
    }
    g.log+='m';
    return true;
  }
  function replay(level,log) {
    const g=start(level);
    for(const code of log) {
      const dir=names[codes.indexOf(code)];
      if(code==='p' || 'URDL'.includes(code)) {
        const beam=names['URDL'.indexOf(code)];
        if(!emit(g,0,beam)) return null;
        g.pulse=null;
      } else if(code==='m') {
        if(!mark(g)) return null;
      } else if(!dir || ['wall','idle'].includes(move(g,dir))) return null;
    }
    return g;
  }

  // Breadth first by steps. Pulse transitions stay in the current layer.
  // A position with the same finds and fewer spent tickets dominates later visits.
  function solve(g) {
    const best=new Map();
    let layer=[];
    function offer(list,p,mask,spent,log) {
      const key=id(g,p)*256+mask;
      if(best.has(key) && best.get(key)<=spent) return;
      best.set(key,spent);
      list.push({p,mask,spent,log});
    }
    offer(layer,g.entrance,0,0,'');
    while(layer.length) {
      const next=[];
      let result;
      for(const {p,mask,spent,log} of layer) {
        if(mask===g.all && !distance(p,g.exit) && (!result || result.spent>spent)) result={log,spent};
        const hits=range(g,p);
        if(spent<3 && (mask|hits)!==mask) offer(layer,p,mask|hits,spent+1,log+'p');
        for(const dir of names) {
          const to=neighbor(g,p,dir);
          if(to) offer(next,to,mask|pickup(g,to),spent,log+dir[0]);
        }
      }
      if(result) return replay(g.level,result.log);
      layer=next;
    }
    return null;
  }

  // The original square of local sight and the radial sonar are independent.
  function sight(g,x,y,reach=g.pulse?.dir?2*radius:radius) {
    if(!g.rows[y]?.[x]) return 0;
    if(Math.max(Math.abs(x-g.player.x),Math.abs(y-g.player.y))<=1) return 2;
    return g.pulse && distance({x,y},g.pulse)<=reach && inBeam(g.pulse,{x,y},g.pulse.dir) ? 1 : 0;
  }
  return {maps,directions,start,move,emit,duration,radius,range,pending,mark,solve,sight,replay,neighbor,distance,walkPath};
})();
