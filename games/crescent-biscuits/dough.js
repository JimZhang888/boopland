/* All distances are measured in cutter radii. The usable rectangle keeps the
   entire cutter on the rolled sheet, including at its rounded corners. */
const Dough = (() => {
  'use strict';
  const W=8, H=7.2, edge=1.35, TAU=2*Math.PI, EPS=1e-8;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const inside=p=>p.x>=edge-EPS && p.y>=edge-EPS && p.x<=W-edge+EPS && p.y<=H-edge+EPS;
  const clamp=p=>({x:Math.min(W-edge,Math.max(edge,p.x)),y:Math.min(H-edge,Math.max(edge,p.y))});
  const near=(p,sheet)=>sheet.filter(q=>dist(p,q)<2-EPS).map(q=>({x:q.x-p.x,y:q.y-p.y}));
  function crossings(a,b,r=1,s=1) {
    const d=dist(a,b);
    if(d<EPS || d>r+s+EPS || d<Math.abs(r-s)-EPS) return [];
    const x=(r*r-s*s+d*d)/(2*d), h=Math.sqrt(Math.max(0,r*r-x*x));
    const u=(b.x-a.x)/d,v=(b.y-a.y)/d;
    return [h,-h].map(y=>({x:a.x+x*u-y*v,y:a.y+x*v+y*u}));
  }

  // In each open vertical slab, the order of the circle edges is constant.
  // Join strips only across positive-width openings. A tangent point can't
  // hold two biscuits together. This avoids resolution-dependent flood fill.
  function components(holes,xs) {
    if(!holes.length) return 1;
    if(holes.length===1) return dist(holes[0],{x:0,y:0})>EPS ? 1 : 0;
    function strips(x) {
      const t=Math.sqrt(Math.max(0,1-x*x)), cuts=[];
      for(const p of holes){
        const rad=1-(x-p.x)**2;
        if(rad<0)continue;
        const h=Math.sqrt(rad);
        cuts.push([p.y-h,p.y+h]);
      }
      cuts.sort((a,b)=>a[0]-b[0]);
      let lo=-t;
      const out=[];
      for(const [a,b] of cuts){
        if(a>lo)out.push([lo,Math.min(a,t)]);
        lo=Math.max(b,lo);
        if(lo>=t)break;
      }
      if(lo<t)out.push([lo,t]);
      return out;
    }
    const ids=[];
    const root=i=>ids[i]===i?i:(ids[i]=root(ids[i]));
    let prev=[];
    xs.sort((a,b)=>a-b);
    for(let j=1;j<xs.length;j++) {
      const a=xs[j-1], b=xs[j], dx=b-a;
      if(dx<EPS)continue;
      const e=Math.min(1e-9,dx*.0001);
      const left=strips(a+e),right=strips(b-e);
      const gates=strips(a);
      for(let k=0;k<right.length;k++){
        const id=ids.length; ids.push(id); right[k].id=id;
        const l=left[k];
        if(!l)continue;
        for(const p of prev)for(const gate of gates) {
          if(Math.min(l[1],p[1],gate[1])>Math.max(l[0],p[0],gate[0])+1e-10)
            ids[root(p.id)]=root(id);
        }
      }
      prev=right;
    }
    return new Set(ids.map((_,i)=>root(i))).size;
  }
  // Visible circle arcs are the exact outline used by the renderer. Integrate
  // x dy - y dx along them for the true remaining area.
  function outline(holes) {
    const arcs=[], xs=[-1,1], all=[{x:0,y:0},...holes];
    if(holes.some(p=>Math.hypot(p.x,p.y)<EPS))return {arcs,area:0,parts:0};
    let area=0;
    for(const [i,c] of all.entries()) {
      const angles=[0,TAU];
      for(const x of [c.x-1,c.x+1])if(x>-1&&x<1)xs.push(x);
      for(const q of all)if(q!==c) {
        for(const p of crossings(c,q)){
          angles.push((Math.atan2(p.y-c.y,p.x-c.x)+TAU)%TAU);
          if(p.x>-1&&p.x<1)xs.push(p.x);
        }
      }
      angles.sort((a,b)=>a-b);
      for(let j=1;j<angles.length;j++){
        const a=angles[j-1],b=angles[j],t=(a+b)/2;
        if(b-a<EPS)continue;
        const p={x:c.x+Math.cos(t),y:c.y+Math.sin(t)};
        if(i && Math.hypot(p.x,p.y)>1)continue;
        if(holes.some(q=>c!==q && dist(p,q)<1))continue;
        arcs.push({c,a,b,outer:!i});
        area+=(i?-1:1)*(b-a+c.x*(Math.sin(b)-Math.sin(a))-c.y*(Math.cos(b)-Math.cos(a)))/2;
      }
    }
    area=Math.max(0,area);
    return {arcs,area,parts:area<EPS?0:components(holes,xs)};
  }

  // Equal-area polar cells let us compare silhouettes through a full rotation.
  // 128 directions x 32 rings, one bit per cell, no mirroring or scaling.
  const N=128, columns=Array.from({length:N},(_,i)=>[Math.cos(i*TAU/N),Math.sin(i*TAU/N)]);
  function signature(holes){
    const mask=new Uint32Array(N).fill(0xffffffff);
    for(const {x,y} of holes){
      const d2=x*x+y*y;
      for(let i=0;i<N;i++){
        const m=columns[i][0]*x+columns[i][1]*y, r=1-d2+m*m;
        if(r<=0)continue;
        const h=Math.sqrt(r);
        const lo=Math.max(0,m-h),hi=Math.min(1,m+h);
        if(lo>=hi)continue;
        mask[i]&=~(2**Math.round(32*hi*hi)-2**Math.round(32*lo*lo));
      }
    }
    return mask;
  }
  function count(v){
    v=v-((v>>>1)&0x55555555);
    v=(v&0x33333333)+((v>>>2)&0x33333333);
    return (((v+(v>>>4))&0x0f0f0f0f)*0x01010101)>>>24;
  }
  function shape(holes){
    const mask=signature(holes);
    return {holes,...outline(holes),mask,size:mask.reduce((a,v)=>a+count(v),0)};
  }
  function similarity(a,b){
    let best=0, angle=0;
    if(!a.size||!b.size)return {score:0,angle};
    const steps=a.size===32*N||b.size===32*N?1:N;
    const limit=Math.min(a.size,b.size);
    for(let k=0;k<steps;k++){
      let overlap=0;
      for(let i=0;i<N;i++)overlap+=count(a.mask[i]&b.mask[(i+k)&127]);
      if(overlap>best){best=overlap;angle=k*TAU/N;if(best===limit)break;}
    }
    return {score:best/(a.size+b.size-best),angle};
  }
  function judge(p,sheet,targets,threshold){
    const piece=shape(near(p,sheet));
    let score=0,angle=0,index=-1;
    if(piece.parts===1)targets.forEach((target,i)=>{
      if(!target)return;
      const m=similarity(piece,target);
      if(m.score>score){score=m.score;angle=m.angle;index=i;}
    });
    return {piece,score,angle,index,hit:index>=0 && score>=threshold,empty:piece.area<.015};
  }
  function twinTarget(entry) {
    if(!Array.isArray(entry?.holes)||entry.holes.length>80||
      !entry.holes.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.hypot(p.x,p.y)<2))return null;
    const piece=shape(entry.holes);
    return piece.parts===1 && piece.area>=.015 ? piece : null;
  }
  // Each missing bite supplies a radial constraint around ANY existing hole.
  // A second bite suggests intersections of two such circles. The raw cursor
  // stays independent so the player can leave a snap in either direction.
  function snap(raw,sheet,targets,threshold,touchRadius=0){
    const p=clamp(raw), initial=judge(p,sheet,targets,threshold);
    // A finger has the same physical size even on a very small board.
    // Only a promising multi-hole alignment may use the extra reach.
    const precise=touchRadius>0 && !initial.empty && initial.score<.93 &&
      targets.some(t=>t&&t.holes.length>=2);
    const dMax=precise?Math.min(.28,Math.max(.19,8.35/touchRadius)):.19;
    const nearby=sheet.filter(q=>dist(p,q)<2+dMax);
    const list=[];
    function propose(q){
      const d=dist(q,p);
      if(d<dMax && inside(q) && !list.some(v=>dist(v.q,q)<.004))list.push({q,d});
    }
    for(const t of targets)if(t){
      const rs=[...new Set(t.holes.map(h=>+Math.hypot(h.x,h.y).toFixed(6)))];
      for(const a of nearby)for(const r of rs) {
        const d=dist(p,a);
        if(!d || Math.abs(d-r)>dMax)continue;
        propose({x:a.x+r*(p.x-a.x)/d,y:a.y+r*(p.y-a.y)/d});
        if(t.holes.length<2)continue;
        for(const b of nearby)if(b!==a)for(const s of rs) {
          if(Math.abs(dist(p,b)-s)<=dMax)crossings(a,b,r,s).forEach(propose);
        }
      }
    }
    let q=p, best=initial.score;
    list.sort((a,b)=>a.d-b.d);
    for(const candidate of list.slice(0,18)){
      const j=judge(candidate.q,sheet,targets,threshold);
      if(candidate.d>=.19 && (j.score<.93 || j.piece.holes.length<2 ||
        targets[j.index].holes.length<2))continue;
      const value=j.score-.08*candidate.d;
      if(j.hit && value>best+.002){q=candidate.q;best=value;}
    }
    return q;
  }
  // Bonus round. A full cut is legal outside every open disc of radius 2.
  // A nonempty feasible region contains a corner or an exposed intersection
  // of two exclusion edges (including the four straight sheet edges).
  function clearRound(p,sheet){
    return inside(p)&&sheet.every(h=>dist(h,p)>=2-EPS);
  }
  function roundEdges(sheet,visit){
    const xs=[edge,W-edge],ys=[edge,H-edge];
    for(const x of xs)for(const y of ys)if(visit({x,y}))return true;
    for(const [i,h] of sheet.entries()){
      for(const x of xs){
        const dy=Math.sqrt(4-(x-h.x)**2);
        if(Number.isFinite(dy)&&(visit({x,y:h.y+dy})||visit({x,y:h.y-dy})))return true;
      }
      for(const y of ys){
        const dx=Math.sqrt(4-(y-h.y)**2);
        if(Number.isFinite(dx)&&(visit({x:h.x+dx,y})||visit({x:h.x-dx,y})))return true;
      }
      for(let j=0;j<i;j++)if(crossings(h,sheet[j],2,2).some(visit))return true;
    }
    return false;
  }
  function hasRound(sheet){return roundEdges(sheet,p=>clearRound(p,sheet));}
  // Only snap to a nearby tangent under the player's finger. The feasibility
  // test above never supplies a location to the UI or places any biscuits.
  function roundSnap(p,sheet,touchRadius){
    if(clearRound(p,sheet))return p;
    let best=p,r=touchRadius?Math.min(.28,Math.max(.16,8/touchRadius)):.16;
    function test(q){
      const d=dist(p,q);
      if(d<r&&clearRound(q,sheet)){r=d;best=clamp(q);}
    }
    for(const h of sheet){
      const d=dist(p,h);
      if(d<2-r)return p;
      if(d<2)test({x:h.x+2*(p.x-h.x)/d,y:h.y+2*(p.y-h.y)/d});
    }
    roundEdges(sheet,test);
    return best;
  }
  return {W,H,edge,TAU,dist,inside,near,clamp,crossings,shape,judge,twinTarget,snap,similarity,
    clearRound,hasRound,roundSnap};
})();