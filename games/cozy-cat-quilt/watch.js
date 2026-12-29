// A night's choreography is deterministic. Only the quilt depends on how
// the player tucked it in. Time is measured in foreground seconds.
const NightWatch = ((Q) => {
  'use strict';
  const warning=1.5, motion=1.45, grace=4, wake=8;
  const duration=id=>[32,33,40,41,42,48,49,50,55,56,57,58][id]??58;
  const blend=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const flat=c=>({...c,side:0,reach:0,duck:0});
  const place=(c,x,y,angle,side=0,reach=0,duck=0)=>({
    ...c,x:Q.clamp(x,106,534),y:Q.clamp(y,158,581),a:c.a+angle,side,reach,duck
  });
  function neighbor(cats,i) {
    let j=i===0?1:0;
    cats.forEach((c,k)=>{if(k!==i&&Q.dist(c,cats[i])<Q.dist(cats[j],cats[i]))j=k;});
    return j;
  }
  function plan(lvl, variant = 0) {
    if(!Number.isInteger(variant)||variant<1||variant>6)variant=0;
    const {id,cats}=lvl, end=duration(id);
    const moves=['roll','kick','stretch','steal','burrow','cuddle'];
    const n=id<2?3:id<5?4:id<8?5:6;
    // Six reproducible schedules per bed. Each uses different postures and
    // rotates through the cats without repeating a mover on consecutive cues.
    let seed=Math.imul(id+397,71147)+variant*4951;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    const sequence=moves.slice(),actors=cats.map((_,i)=>i);
    if(variant){
      sequence.splice(variant-1,1);
      for(const list of [sequence,actors])for(let k=list.length-1;k>0;k--){
        const j=Math.floor(random()*(k+1));
        [list[k],list[j]]=[list[j],list[k]];
      }
      sequence.unshift(moves[variant-1]);
      if(!sequence.slice(0,n).some(k=>k==='steal'||k==='stretch')){
        const a=sequence.indexOf('stretch');
        [sequence[1],sequence[a]]=[sequence[a],sequence[1]];
      }
    }
    let last=cats.map(flat);
    const events=[];
    for(let m=0;m<n;m++) {
      const kind=variant?sequence[m]:id===0?moves[m]:m===0?'roll':moves[1+(m+id-2)%5];
      const i=variant?actors[m%cats.length]:id===0?[0,1,0][m]:(id+m)%cats.length;
      const j=neighbor(cats,i), c=cats[i],other=cats[j];
      const dir=c.x<320?1:-1;
      // Return toward the pillow instead of accumulating displacement.
      const to=last.slice();
      if(kind==='roll'){
        to[i]=place(c,c.x-dir*21*c.s,c.y+14*c.s,-dir*.18,dir,-12);
        if(!id&&!variant)to[j]=place(other,464,250,-.14,0,7);
      }else if(kind==='kick'){
        const p=Q.local(c,0,-10);
        to[i]=place(c,p.x,p.y,.12*dir,0,23);
      }else if(kind==='stretch'){
        const p=Q.local(c,-10*dir,-14);
        to[i]=place(c,p.x,p.y,dir*.16,0,31);
      }else if(kind==='steal'){
        to[i]=place(c,c.x-dir*20,c.y,.25*dir,dir,-9);
      }else if(kind==='burrow'){
        const p=Q.local(c,0,31);
        to[i]=place(c,p.x,p.y,-.12*dir,0,-15,1);
      }else{
        const x=(other.x-c.x)*.095,y=(other.y-c.y)*.095;
        to[i]=place(c,c.x+x,c.y+y,.09*dir,dir,-12);
        to[j]=place(other,other.x-x,other.y-y,-.09*dir,-dir,-7);
      }
      const drift=variant&&m>0&&m<n-1?(random()-.5)*.8:0;
      const at=1.8+m*(end-13.2)/(n-1)+drift;
      events.push({kind,i,j,at,variant,start:at+warning,stop:at+warning+motion,from:last,to});
      last=to;
    }
    return {end,events,variant,braces:variant?(n>=5?2:1):0};
  }

  function pose(event,progress) {
    const {from,to,kind,i}=event;
    const t=smooth(progress), lift=Math.sin(Math.PI*progress)**2;
    return from.map((a,k)=>{
      const b=to[k];
      if(a===b)return a;
      const c={...a};
      for(const name of ['x','y','a','side','reach','duck'])c[name]=blend(a[name],b[name],t);
      if(k===i){
        c.y-=lift*(kind==='roll'?23:9);
        c.a+=lift*(kind==='roll'?-.26:.11)*(a.x<320?1:-1);
        if(kind==='kick')c.reach+=lift*21;
        if(kind==='burrow')c.duck+=lift*.4;
      }
      return c;
    });
  }

  // Move a real hem vertex with the same constraints and limits as a drag.
  // Try smaller tugs if too many other kittens would be uncovered.
  function tug(lvl,sheet,event,braced=false){
    const {kind,i,j,to}=event, c=to[i], other=to[j];
    const rim=Q.outline(sheet);
    const wasWarm=event.from.map(cat=>Q.coverage(cat,rim).warm);
    const target=kind==='steal'?other:c;
    const k=Q.nearest(sheet,Q.local(target,0,kind==='stretch'?139:46),true).k;
    const p=sheet[k], center=Q.local(target,0,91);
    const length=Math.max(1,Q.dist(center,p));
    let dx=(center.x-p.x)/length,dy=(center.y-p.y)/length;
    let d=length+12;
    if(kind==='steal'||kind==='cuddle'){
      const toward=Q.local(c,0,60),r=Math.max(Q.dist(toward,p),1);
      dx=(toward.x-p.x)/r;dy=(toward.y-p.y)/r;
      d=kind==='cuddle'?32:Math.min(185,r*.85);
    }
    if(kind==='burrow'){dx=-Math.sin(c.a+.63);dy=Math.cos(c.a+.63);d=99;}
    if(!lvl.id&&!event.variant&&kind==='roll'){
      // Pull the other kitten's corner across the bed. Keep the orange
      // kitten tucked even if the player initially pulled very high.
      const a=sheet[Q.N];
      return {k:Q.N,to:Q.drag(lvl,sheet,Q.N,398-a.x,395-a.y,[3])};
    }
    const cold=wasWarm.includes(false);
    if(cold)d=Math.min(d,23);
    const fixed=Q.grips({...lvl,cats:event.from},sheet,wasWarm.map(warm=>({warm})))
      .filter(pin=>pin.i!==i&&pin.i!==j&&Q.dist(pin.p,p)>54).map(pin=>pin.k);
    let best=sheet,high=-Infinity;
    for(const scale of [1,.72,.48,.25,0]) {
      const next=scale?Q.drag(lvl,sheet,k,dx*d*scale,dy*d*scale,fixed):sheet;
      const poly=Q.outline(next);
      const exposed=to.filter((cat,k)=>wasWarm[k]&&!Q.coverage(cat,poly).warm).length;
      const desired=cold||kind==='cuddle'?0:1;
      const score=scale-2*Math.abs(exposed-desired);
      if(score>high){best=next;high=score;}
      if(exposed===desired)break;
    }
    // Bracing softens only the pull on the quilt. The cat still turns fully.
    return {k,to:braced&&event.variant?drape(sheet,best,.48):best};
  }
  function drape(start,end,progress){
    const t=smooth(progress);
    const grid=start.map((p,k)=>({x:blend(p.x,end[k].x,t),y:blend(p.y,end[k].y,t)}));
    return Q.crosses(Q.outline(grid))?(progress<.5?start:end):grid;
  }

  const fresh=()=>({time:0,cold:0,settled:0,loss:0,wakes:0});
  function restore(raw,end){
    if(!raw||!Object.keys(fresh()).every(k=>Number.isFinite(raw[k])&&raw[k]>=0&&raw[k]<=end)||
       !Number.isInteger(raw.wakes)||raw.loss>raw.time||raw.cold>raw.time)return null;
    return {time:raw.time,cold:raw.cold,settled:raw.settled,loss:raw.loss,wakes:raw.wakes};
  }
  // Score the whole bed once per second of exposure, however many feet
  // stick out. A brief pass of the hem does not reset a cold spell.
  function tick(clock,dt,warm,moving=false){
    clock.time+=dt;
    if(warm){
      if(clock.cold){
        clock.settled+=dt;
        if(clock.settled>=.5)clock.cold=clock.settled=0;
      }
    }else if(!moving||clock.cold){
      clock.settled=0;
      const before=clock.cold;
      clock.cold+=dt;
      clock.loss+=Math.max(0,clock.cold-Math.max(grace,before));
      if(before<wake&&clock.cold>=wake)clock.wakes++;
    }
  }
  function result(clock){
    const warmth=Math.round(100*(1-clock.loss/Math.max(.01,clock.time)));
    const stars=warmth>=90&&!clock.wakes?3:warmth>=70&&clock.wakes<=1?2:1;
    return {warmth,stars,wakes:clock.wakes};
  }
  return {duration,plan,pose,tug,drape,fresh,restore,tick,result,grace,wake};
})(typeof module==='object' && module.exports ? require('./quilt.js') : Quilt);
if(typeof module==='object' && module.exports)module.exports=NightWatch;
