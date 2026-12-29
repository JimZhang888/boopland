/* Street slots alternate between residents and towers. One unit of height
   casts a shadow one slot long, or twice that on the late autumn pages. */
const StreetRules=(()=>{
  'use strict';
  const total=h=>h.reduce((n,k)=>n+k,0);
  function splits(n,max,sum){
    let out=[];
    function visit(v,left){
      if(v.length===n){if(!left)out.push(v);return}
      for(let k=0;k<=max&&k<=left;k++)visit(v.concat(k),left-k);
    }
    visit([],sum);return out;
  }
  // Distances use slots, including the empty lots between neighbors.
  function casts(height,j,i,dir,long){
    const d=(2*j+1-2*i)*(dir===0?1:-1);
    return d>0&&height*(long?2:1)>=d;
  }
  function shadow(h,i,dir,long){return h.some((v,j)=>casts(v,j,i,dir,long))}
  function blockers(h,i,dir,long){
    return h.flatMap((v,j)=>casts(v,j,i,dir,long)?[j]:[]);
  }
  // Bit 1 gives the time of day. Bit 0 is set for shade.
  function satisfied(h,day){
    return day.w.map((spec,k)=>shadow(h,k,spec>>1,day.sun[spec>>1])===!!(spec&1));
  }
  const steps=(a,b)=>a.reduce((n,v,i)=>n+Math.max(0,v-b[i]),0);
  const possible=(h,day)=>satisfied(h,day).every(Boolean);
  // Each floor crossing a boundary costs one lift in the alley book.
  // A surplus across a boundary must travel right (a deficit must come left).
  function adjacentSteps(a,b){
    let sum=0,cost=0;
    for(let i=0;i<a.length-1;i++){
      sum+=a[i]-b[i];cost+=Math.abs(sum);
    }
    return cost;
  }
  const distance=(l,a,b)=>(l.adjacent?adjacentSteps:steps)(a,b);
  function nextLift(l,h,goal){
    if(!l.adjacent)return {from:h.findIndex((v,i)=>v>goal[i]),to:h.findIndex((v,i)=>v<goal[i])};
    const here=adjacentSteps(h,goal);
    for(let from=0;from<h.length;from++){
      if(!h[from])continue;
      for(const to of [from-1,from+1]){
        if(to<0||to>=h.length||h[to]>=l.max)continue;
        const trial=h.slice();trial[from]--;trial[to]++;
        if(adjacentSteps(trial,goal)<here)return {from,to};
      }
    }
    return null;
  }
  function futures(l){
    const forms=splits(l.start.length,l.max,total(l.start)),ok=[];
    for(let i=l.days.length-1;i>=0;i--){
      ok[i]=forms.filter(h=>possible(h,l.days[i])&&(!ok[i+1]||ok[i+1].some(g=>distance(l,h,g)===1)));
    }
    return ok;
  }
  function plan(l){
    const paths=futures(l);
    return Math.min(...paths[0].map(g=>distance(l,l.start,g)))+l.days.length-1;
  }
  return {total,splits,shadow,blockers,satisfied,steps,possible,futures,plan,adjacentSteps,distance,nextLift};
})();
if(typeof module!=='undefined')module.exports=StreetRules;
