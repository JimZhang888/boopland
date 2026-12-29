/* Pitch radii are proportional to tooth counts. Each link fixes the sum,
   so any intact wheel determines the entire train. */
const Workshop = (() => {
  'use strict';
  const stock = [8, 12, 16];
  const orders = [
    // shape, teeth, broken wheels, dust, screws, quarter turns from home
    ['duck',   [12,16,12],       [1],       2, 2, []],
    ['watch',  [16,8,12],        [1,2],     1, 3, []],
    ['train',  [12,12,16],       [0],       2, 2, [1,0,0]],
    ['whale',  [8,16,12],        [0,1],     3, 3, [0,2,1]],
    ['plane',  [16,8,12,8],      [1,2],     2, 4, [1,0,0,1]],
    ['camera', [12,8,16,12],     [0,2,3],   3, 2, [0,1,2,0]],
    ['alarm',  [8,12,8,16],      [0,1,2],   3, 3, [2,1,0,2]],
    ['sub',    [8,12,16,8,8],    [0,2,4],   4, 4, [1,0,1,1,0]],
    ['car',    [12,8,12,8,16],   [0,1,3,4], 3, 4, [1,2,1,0,2]],
    ['bot',    [16,12,8,12,8],   [0,1,2,3], 4, 4, [2,1,2,1,2]]
  ].map(order);
  function order([shape,teeth,cracks,dust,screws,moves],i) {
    const unit = 99 / teeth.reduce((a,b) => a+b);
    let x = -99;
    const wheels = teeth.map(n => {
      const r = n*unit;
      x += r*2;
      return {x:x-r, r};
    });
    const links = teeth.slice(1).map((n,k) => n+teeth[k]);
    const bolts = [[-126,0],[126,0],[0,-63],[0,63]].slice(0,screws);
    const dirt = [[-55,-18],[52,20],[25,-30],[-22,28]].slice(0,dust);
    const dials = moves.map((n,k) => (12-n-(moves[k-1]||0)-(moves[k+1]||0))%4);
    return {i,shape,teeth,cracks,unit,wheels,links,bolts,dirt,dials};
  }

  // Shift the gear train and the damaged axles in opposite directions.
  // The intact wheels are anchors. Scramble the dials by legal turns only.
  function variant(i, number) {
    const l=orders[i];
    if (!Number.isSafeInteger(number)||number<1||number>1e6) return l;
    const count=l.teeth.length;
    const teeth=l.teeth.map((_,j)=>l.teeth[(j+number)%count]);
    const cracks=l.cracks.map(j=>(j+number)%count).sort((a,b)=>a-b);
    const turns=l.dials.map((_,j)=>(Math.floor(number/3**j)+i+j*2)%3);
    const job=order([l.shape,teeth,cracks,l.dirt.length,l.bolts.length,turns],i);
    if(job.dials.length&&!job.dials.some(Boolean))job.dials=spin(job.dials,0,3);
    job.variant=number;
    return job;
  }
  function fresh(l) {
    return {variant:l.variant||0,out:0,open:false,clean:0,parts:l.teeth.map((n,i)=>l.cracks.includes(i)?-1:n),
      locked:false,dials:l.dials.slice(),lid:false,done:false,hints:0,errors:0,turns:0};
  }
  function phase(l,s) {
    if (s.done) return 'done';
    if (s.lid) return s.out ? 'tighten':'start';
    if (!s.open) return s.out === (1<<l.bolts.length)-1 ? 'lift':'loosen';
    if (s.clean !== (1<<l.dirt.length)-1) return 'clean';
    if (s.parts.includes(-1)) return 'remove';
    if (!s.locked) return 'fit';
    return s.dials.some(Boolean) ? 'sync':'seal';
  }
  function fault(l,s) {return l.links.findIndex((sum,i) => s.parts[i]+s.parts[i+1]!==sum)}
  function spin(d,i,n=1) {return d.map((v,k)=>Math.abs(i-k)<=1?(v+n)%4:v)}
  // Only the first disc is free. Every other move count is forced by
  // the preceding disc. Some five-disc layouts have multiple solutions.
  function solve(d) {
    let best;
    for (let n=0;n<4;n++) {
      const turns=[n];
      for(let i=1;i<d.length;i++) turns.push((12-d[i-1]-turns[i-1]-(turns[i-2]||0))%4);
      const sum=a=>a.reduce((u,v)=>u+v,0);
      if ((d.at(-1)+turns.at(-1)+turns.at(-2))%4===0 && (!best||sum(best)>sum(turns))) best=turns;
    }
    return best;
  }
  function restore(l,s) {
    const fallback=fresh(l);
    const range=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
    const mask=(1<<l.bolts.length)-1;
    if(!s||(s.variant??0)!==(l.variant||0)||!range(s.out,mask)||!range(s.clean,(1<<l.dirt.length)-1)||
       !['open','locked','lid','done'].every(k=>typeof s[k]==='boolean')||
       !['hints','errors','turns'].every(k=>range(s[k],1e8))||
       !Array.isArray(s.parts)||s.parts.length!==l.teeth.length||
       !s.parts.every((v,i)=>l.cracks.includes(i)?[-1,0,...stock].includes(v):v===l.teeth[i])||
       !Array.isArray(s.dials)||s.dials.length!==l.dials.length||
       !s.dials.every(v=>range(v,3))||(s.dials.length&&!solve(s.dials))||
       (s.open&&!s.lid&&s.out!==mask)||(s.locked&&(!s.open||s.clean!==(1<<l.dirt.length)-1||fault(l,s)>=0))||
       (s.lid&&(!s.locked||s.dials.some(Boolean)))||(s.done&&(!s.lid||s.out))) return fallback;
    return s;
  }
  return {orders,stock,variant,fresh,phase,fault,spin,solve,restore};
})();
