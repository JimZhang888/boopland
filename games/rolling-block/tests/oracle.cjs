'use strict';
// Independent model: rotate the bounding box of a solid cuboid around a ground edge.
// It deliberately does not import the engine, its geometry table, or its solver.
const DELTA = { up:[0,-1], right:[1,0], down:[0,1], left:[-1,0] };
const directions = Object.keys(DELTA);
function box(s) { return { x:s.x, y:s.y, w:s.o==='X'?2:1, d:s.o==='Y'?2:1, h:s.o==='U'?2:1 }; }
function cells(b) { const c=[]; for(let y=b.y;y<b.y+b.d;y++)for(let x=b.x;x<b.x+b.w;x++)c.push([x,y]);return c; }
function landing(b,direction) {
  const [dx,dy]=DELTA[direction];
  if(dx)return { x:b.x+(dx>0?b.w:-b.h), y:b.y, w:b.h, d:b.d, h:b.w };
  return { x:b.x, y:b.y+(dy>0?b.d:-b.h), w:b.w, d:b.h, h:b.d };
}
function step(level,state,direction) {
  if(state.status!=='playing'||!directions.includes(direction))return state;
  const before=box(state),after=landing(before,direction),occupied=cells(after);
  let mask=state.mask,reason=null;
  if(level.tide)mask += (mask&4)?-4:4;
  function supported(m) {
    return occupied.every(([x,y])=>{
      const c=level.rows[y]?.[x];
      if(!c||c==='.'||c===' ')return false;
      if(c==='1'||c==='2')return Number(c)%2 === (state.moves+1)%2;
      if(c==='a')return m%2===1;
      if(c==='b')return Math.floor(m/2)%2===1;
      return true;
    });
  }
  if(!supported(mask))reason=occupied.some(([x,y])=>level.rows[y]?.[x]===String(1+((state.moves+1)%2)))?'tideFall':'edge';
  else if(after.h===2&&level.rows[after.y][after.x]==='~')reason='fragile';
  else {
    const beforeCells=cells(before),toggles=[0,0];
    for(const s of level.switches||[]) {
      const was=(!s.hard||before.h===2)&&beforeCells.some(c=>c[0]===s.x&&c[1]===s.y);
      const now=(!s.hard||after.h===2)&&occupied.some(c=>c[0]===s.x&&c[1]===s.y);
      if(now&&!was){if(s.mask%2)toggles[0]++;if(Math.floor(s.mask/2)%2)toggles[1]++;}
    }
    for(let i=0;i<2;i++)if(toggles[i]%2)mask+=(Math.floor(mask/(2**i))%2?-1:1)*2**i;
    if(!supported(mask))reason='bridge';
  }
  if(!reason && after.h===2 && level.portals) {
    const [a,b]=level.portals;
    const on=p=>after.x===p[0]&&after.y===p[1];
    if(on(a)) [after.x,after.y]=b;
    else if(on(b)) [after.x,after.y]=a;
  }
  let locked=false;
  for(const [i,p] of (level.gems||[]).entries()){
    const bit=2**(3+i);
    if(!reason && cells(after).some(([x,y])=>p[0]===x&&p[1]===y) && !(mask&bit))mask+=bit;
    if(!(mask&bit))locked=true;
  }
  const status=reason?'failed':!locked&&after.h===2&&after.x===level.goal[0]&&after.y===level.goal[1]?'won':'playing';
  return {x:after.x,y:after.y,o:after.h===2?'U':after.w===2?'X':'Y',mask,moves:state.moves+1,status,reason};
}
function initial(l){return{x:l.start[0],y:l.start[1],o:'U',mask:l.initialMask||0,moves:0,status:'playing',reason:null};}
function key(s){return[s.x,s.y,s.o,s.mask].join(':');}
function solve(l,from=initial(l)) {
  const q=[{state:from,route:[]}],seen=new Set([key(from)]);
  for(let head=0;head<q.length;head++)for(const d of directions){
    const s=step(l,q[head].state,d);if(s.status==='failed'||seen.has(key(s)))continue;
    const route=[...q[head].route,d];if(s.status==='won')return route;
    seen.add(key(s));q.push({state:s,route});
  }
  return null;
}
module.exports={box,cells,landing,step,initial,solve,directions};
