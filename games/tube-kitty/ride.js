/* Fixed-step simulation, independent of rendering, wall clock and browser storage. */
(function(root) {
  'use strict';
  const HZ=120, AIR=80, LOCK=24, TURBO=264, TURN=4.85, STEP=TURN/HZ;
  const wrap=a=>a-12*Math.floor((a+6)/12);
  const diff=(a,b)=>Math.abs(wrap(a-b));
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  const angle=(e,z)=>e.a+(e.twist||0)*clamp((z-e.z)/e.len);
  const multiplier=boost=>1+.38*clamp(boost/80);
  // Carving spends part of the board's speed on circumferential motion.
  // Straight lines and diagonal shortcuts therefore matter to the ghost race.
  const speed=(track,s,turn=0)=>track.speed*multiplier(s.boost)*(1-.14*turn*turn);
  function fresh() {
    return {z:0,a:0,tick:0,air:0,trim:0,trimAt:0,lock:0,boost:0,stars:0,taken:0,out:'',hit:-1};
  }
  // One fresh aerial input bends the flight by one lane. Keep takeoff
  // and approach straight, so the paw and collision checks agree at the wall.
  const canTrim=s=>s.air>=24&&!s.trim;
  function offset(s){
    if(!s.trim)return 0;
    const start=Math.min(s.trimAt,AIR-12);
    const u=clamp((start-s.air)/(start-12));
    return s.trim*u*u*(3-2*u);
  }
  function pose(s){
    const f=s.air?1-s.air/AIR:0;
    return {a:s.a+offset(s),r:1-2*f,f};
  }
  function blocked(e,z,a,r=1) {
    if(e.type==='box') return z>=e.z-.35 && z<=e.z+e.len+.35 &&
      r>.72 && diff(a,e.a)<.65;
    if(e.type==='gap') return z>=e.z && z<e.z+e.len &&
      r>=1 && diff(a,angle(e,z))<e.w+.08;
    return false;
  }
  function step(track,s,turn=0,jump=false){
    if(s.out) return;
    if(canTrim(s)&&turn){s.trim=Math.sign(turn);s.trimAt=s.air}
    if(jump && !s.air && !s.lock) s.air=AIR;
    if(!s.air) s.a=wrap(s.a+clamp(turn,-1,1)*STEP);
    s.z+=speed(track,s,s.air?0:clamp(turn,-1,1))/HZ;
    s.tick++;
    if(s.boost) s.boost--;
    if(s.lock) s.lock--;
    if(s.air && !--s.air){
      s.a=wrap(s.a+6+s.trim);s.trim=0;s.trimAt=0;
      s.lock=LOCK;
    }
    const position=pose(s),r=position.r;
    const a=position.a+(r<0?6:0);
    for(const e of track.events){
      if(e.z>s.z+.36) break;
      if(e.z+e.len+.36<s.z || (s.taken & (1<<e.id))) continue;
      if(blocked(e,s.z,a,Math.abs(r))){
        s.out=e.type; s.hit=e.id;
        return;
      }
      if(e.z>s.z || e.z+e.len<s.z) continue;
      if(e.type==='star' && Math.abs(r)>.68 && diff(a,e.a)<.65){
        s.stars++; s.taken|=1<<e.id;
      }
      if(e.type==='boost' && !s.air && diff(a,e.a)<.73){
        s.taken|=1<<e.id; s.boost=TURBO;
      }
    }
    if(s.z>=track.distance){
      s.z=track.distance;
      s.out='finish';
    }
  }
  // Integrate the same speed curve as step(), including a fading boost.
  function ahead(track,s,ticks) {
    let n=Math.min(s.boost,ticks);
    const hi=Math.min(80,s.boost), lo=Math.min(80,s.boost-n);
    const sum=(hi*(hi+1)-lo*(lo+1))/160+n-(hi-lo);
    return s.z+(ticks+.38*sum)*track.speed/HZ;
  }
  function landing(track,s,trim=0){
    const remain=s.air||AIR, z=ahead(track,s,remain), a=wrap(s.a+6+(s.trim||0)+(canTrim(s)?Math.sign(trim):0));
    const f0=s.air?1-s.air/AIR:0;
    // A box can catch the board on takeoff or approach, even if the touchdown is clear.
    const from=ahead(track,s,Math.max(0,remain-11));
    const to=ahead(track,s,Math.max(0,remain-(AIR-11)));
    const unsafe=track.events.some(e=>{
      if(e.type==='gap') return blocked(e,z,a);
      if(e.type!=='box') return false;
      return (f0<.14 && diff(s.a,e.a)<.65 && e.z-.35<=to && e.z+e.len+.35>=s.z) ||
        (diff(a,e.a)<.65 && e.z-.35<=z && e.z+e.len+.35>=from);
    });
    return {z,a,unsafe};
  }
  // Return the first hazard on a straight path. Sampling curved cuts avoids
  // prompting a flip when the next slice is safe and the bend is still far off.
  function threat(track,s){
    if(s.air) return null;
    let nearest=null;
    const v=speed(track,s);
    for(const e of track.events){
      if(e.z>s.z+v*3.7) break;
      if(e.z+e.len+.35<s.z || !['gap','box'].includes(e.type)) continue;
      const start=Math.max(s.z,e.z-(e.type==='box'?.35:0));
      const end=Math.min(e.z+e.len,s.z+v*3.7);
      for(let z=start;z<=end;z+=.48){
        if(blocked(e,z,s.a)){
          const t=(z-s.z)/v;
          if(!nearest||nearest.t>t) nearest={t,e,z};
          break;
        }
        if(!e.twist) break;
      }
    }
    return nearest;
  }
  // Compact, deterministic replay. Only changes in input are stored.
  function record(tape,tick,turn,jump){
    const q=Math.round(turn*100);
    if((tape[tape.length-2]||0)!==q || jump) tape.push(tick,q,+jump);
    return q/100;
  }
  function playback(track,tape,finish){
    if(!Array.isArray(tape)||!Number.isInteger(finish)||finish<1||finish>5400 ||
       tape.length%3||tape.length>3*finish || !tape.every(Number.isSafeInteger)) return null;
    const s=fresh(), path=[{...s}];
    let i=0,turn=0;
    while(!s.out && s.tick<finish){
      let jump=false;
      if(tape[i]===s.tick){
        turn=tape[i+1]/100; jump=!!tape[i+2]; i+=3;
      }
      step(track,s,turn,jump);
      path.push({...s});
    }
    return s.out==='finish'&&s.tick===finish?path:null;
  }
  const api={HZ,AIR,LOCK,TURBO,TURN,STEP,wrap,diff,clamp,angle,speed,fresh,pose,
    canTrim,blocked,step,ahead,landing,threat,record,playback};
  if(typeof module!=='undefined') module.exports=api;
  root.KittyRide=api;
})(typeof window==='object'?window:{});
