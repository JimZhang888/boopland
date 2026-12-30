/* Horizontal coordinates are percentages of the platform width.
   Rows run downwards. A timber is a support for the deck directly
   above it and part of the moving load on every deck below it. */
'use strict';
const Timber = (() => {
  const shapes = {
    a:[[1,50],[54,99]], b:[[1,39],[44,99]], c:[[1,56],[61,99]],
    d:[[1,30],[35,65],[70,99]], e:[[1,36],[40,65],[71,99]],
    f:[[1,29],[35,60],[64,99]], g:[[1,24],[29,54],[60,96]],
    h:[[4,40],[46,71],[76,99]], i:[[1,23],[27,48],[52,73],[77,99]],
    j:[[1,25],[30,53],[57,76],[80,99]], k:[[1,20],[24,43],[47,70],[75,99]],
    l:[[1,42],[48,72],[78,99]], m:[[1,22],[28,52],[58,99]],
    n:[[1,33],[39,61],[67,99]]
  };
  function level([side, spec, spans, rated = false, bell = false, paired = false]) {
    const planks = [];
    const rows = spec.split(' ').map((r, row) => shapes[r[0]].map(([l,h],i) => {
      const block = {row, i, l, h, x:(l+h)/2, length:+r[i+1], id:planks.length};
      planks.push(block);
      return block;
    }));
    const gaps = Array.from(spans,Number);
    const rabbit = side[0] === 'L' ? 16 : 84;
    const cart = side.length === 1 ? 0 : +side[1];
    const start = {mask:0,cart};
    return {rows, planks, rabbit, rated, bell, paired, gaps, total:gaps.reduce((a,b)=>a+b), start};
  }
  const has = (s,b) => !(s.mask & 1<<b.id);
  const dock = (lv,cart) => (lv.rabbit < 50 ? [0,42,85] : [0,15,58])[cart];
  function measure(lv,s) {
    let mass = 3, moment = mass*lv.rabbit, count=0, sum=0, failure=null, load=null;
    if(s.cart) { mass+=7; moment+=7*dock(lv,s.cart); }
    const rows=lv.rows.map((list,r)=>{
      // Each shelf has mass 2 at the midpoint. Its posts do not
      // contribute to the load until the next shelf is measured.
      mass+=2; moment+=100;
      const x=moment/mass, posts=list.filter(b=>has(s,b));
      const lo=posts[0]?.l ?? 50, hi=posts[posts.length-1]?.h ?? 50;
      const margin=posts.length ? Math.min(x-lo, hi-x) : -50;
      if(lv.rated && r===lv.rows.length-1) load={count,limit:posts.length*r,per:r};
      if(!failure) {
        if(!posts.length) failure={row:r,why:'empty'};
        else if(margin<0) failure={row:r,why:x<lo?'left':'right'};
        else if(load && count>load.limit) failure={row:r,why:'heavy'};
      }
      count+=posts.length;
      for(const b of list) {
        if(has(s,b)) {mass+=b.length; moment+=b.x*b.length;}
        else sum+=b.length;
      }
      return {lo,hi,x,margin};
    });
    let next=0, end=lv.gaps[0];
    while(next<lv.gaps.length && sum>=end) end+=lv.gaps[++next]||0;
    const room=end-sum, won=!failure && sum===lv.total;
    // Each pier takes exactly two planks on the tandem routes. Legal earlier
    // pairs are complete, so the mask also determines the current socket.
    const closing=lv.paired && (lv.planks.length-count)%2===1;
    const stuck=!won && !failure && !lv.planks.some(b=>has(s,b)&&fits(lv,room,closing,b.length));
    return {rows,load,failure,sum,next,room,closing,won,stuck};
  }
  function fits(lv,room,closing,length){
    return lv.paired ? (closing ? length===room : length<room) : length<=room;
  }
  function move(lv,s,id,info=measure(lv,s)){
    if(info.failure || info.won || info.stuck || !Number.isInteger(id)) return null;
    if(id===-1) return s.cart ? {mask:s.mask,cart:3-s.cart} : null;
    const b=lv.planks[id];
    if(!b || !has(s,b) || !fits(lv,info.room,info.closing,b.length)) return null;
    const next={mask:s.mask|1<<id, cart:s.cart};
    if(lv.bell && b.length===info.room && info.next+1<lv.gaps.length && !measure(lv,next).failure){
      next.cart=3-next.cart;
    }
    return next;
  }
  // Search for a shortest continuation, memoizing only logical states.
  // A consecutive pair of cart shifts cancels, so exclude it from the search.
  function guide(lv){
    const cache = new Map();
    function solve(s,shift=true) {
      const key=s.mask*8+s.cart*2+Number(shift);
      if(cache.has(key)) return cache.get(key);
      const info=measure(lv,s);
      let best=info.won ? [] : null;
      if(!info.won && !info.failure && !info.stuck){
        for(let id=shift && s.cart ? -1 : 0;id<lv.planks.length;id++){
          const to=move(lv,s,id,info);
          if(!to) continue;
          const route=solve(to,id!==-1);
          if(route && (!best || route.length+1<best.length)) best=[id,...route];
        }
      }
      cache.set(key,best);
      return best;
    }
    return solve;
  }
  return {level, has, dock, measure, move, guide};
})();
if(typeof module!=='undefined') module.exports=Timber;
