/* Popup Atelier — a rigid fold solver shared by the editor, playback and tests.
   X across the book, Y up, Z towards the reader. Distances are in paper units. */
(function (root) {
  'use strict';
  const X = 5.72, Z = 4.02, pitch = 2.55, hinge = .085;
  const kinds = ['tower','mill','apple','house','light','ship','whale','buoy',
    'pagoda','shop','cat','lamp','balloon','dome','moon','cloud'];
  // Each die has a stack of transverse strips. Numbers in the last column give
  // the top height and width of each strip as fractions of the entire die.
  const dies = [
    [1.93,3.18,[[.60,1],[.8,.78],[1,.34]]],
    [2.31,2.73,[[.32,.79],[.91,1],[1,.61]]],
    [1.90,2.02,[[.28,.62],[.88,1],[1,.58]]],
    [1.97,1.41,[[.66,1],[1,.71]]],
    [1.69,3.45,[[.23,1],[.83,.71],[1,.45]]],
    [2.33,2.34,[[.35,1],[.68,.81],[1,.4]]],
    [2.36,1.39,[[.72,1],[1,.77]]],
    [1.24,1.20,[[.38,1],[.85,.68],[1,.39]]],
    [2.22,3.36,[[.35,1],[.76,.86],[1,.45]]],
    [2.36,1.96,[[.86,1],[1,.7]]],
    [1.45,1.43,[[.88,1],[1,.85]]],
    [1.44,2.64,[[.32,.58],[.85,1],[1,.5]]],
    [2.14,3.10,[[.29,.52],[.91,1],[1,.63]]],
    [2.26,2.18,[[.58,1],[.89,.81],[1,.46]]],
    [1.92,1.88,[[.81,1],[1,.75]]],
    [2.22,1.27,[[.76,1],[1,.65]]]
  ].map(([w,h,strips],i)=>({w,h,strips,name:kinds[i]}));
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
  const side=i=>i%4<2?-1:1;
  const lane=i=>[4.27,1.65,1.65,4.27][i%4];
  const row=i=>(Math.floor(i/4)-1)*pitch;
  function page(s,t){
    const a=t*Math.PI/2, sin=Math.sin(a), cos=Math.cos(a);
    const o=[s*hinge*sin,0,0], u=[cos,s*sin,0], n=[-s*sin,cos,0];
    return {s,o,u,n,at:(d,z,y=0)=>{const p=add(add(o,u,d*s),n,y); p[2]=z; return p;}};
  }
  function pose(p,t,pg=page(side(p.slot),t),deflection=0){
    const {w,h,strips}=dies[p.id];
    // Slotted link. A fast clip pulls the tab farther at equal book angles.
    const a=t*Math.PI/2, b=deflection+Math.atan2((p.fast?2.75:1.02)*Math.sin(a), Math.cos(a));
    const o=pg.at(lane(p.slot),row(p.slot),.025);
    // Rotate the hinge and its entire paper body a quarter turn in the page.
    const u=p.cross?[0,0,-1]:pg.u;
    const axis=p.cross?pg.u:[0,0,1];
    const v=add(add([0,0,0],axis,p.dir*Math.sin(b)),pg.n,Math.cos(b)), n=cross(u,v);
    const at=(x,y,z=0)=>add(add(add(o,u,x),v,y),n,z);
    let low=0;
    const boxes=strips.map(([top,wide])=>{
      const mid=(low+top)*h/2, r=[w*wide/2,(top-low)*h/2,.024];
      low=top;
      return {o:at(0,mid), axes:[u,v,n], r};
    });
    return {p,pg,b,w,h,o,u,v,n,at,boxes};
  }
  const extent=(box,axis)=>Math.abs(dot(box.axes[0],axis))*box.r[0]+
    Math.abs(dot(box.axes[1],axis))*box.r[1]+Math.abs(dot(box.axes[2],axis))*box.r[2];
  // Separating axis test for two oriented, thin but non-zero thickness strips.
  function touch(A,B) {
    const delta=add(B.o,A.o,-1);
    const clear=axis=>Math.abs(dot(delta,axis))>extent(A,axis)+extent(B,axis)+1e-9;
    if(A.axes.some(clear)||B.axes.some(clear)) return false;
    for(const a of A.axes) for(const b of B.axes) if(clear(cross(a,b))) return false;
    return true;
  }
  function atTime(pieces,t){
    const pages=[page(-1,t),page(1,t)];
    const cards=pieces.filter(p=>p.slot>=0).map(p=>pose(p,t,pages[+(side(p.slot)>0)]));
    for(const a of cards){
      const opp=pages[+(a.pg.s<0)];
      for(const box of a.boxes){
        if(a.p.cross){
          const d=a.pg.s*dot(add(box.o,a.pg.o,-1),a.pg.u);
          const reach=extent(box,a.pg.u);
          if(d+reach>X+1e-7||d-reach< -1e-7)return {kind:'edge',a:a.p,point:a.at(0,a.h)};
        }
        if(Math.abs(box.o[2])+extent(box,[0,0,1])>Z+1e-7)
          return {kind:'edge',a:a.p,point:a.at(0,a.h)};
        // Signed distance to the opposite page, including the flexible spine.
        if(dot(add(box.o,opp.o,-1),opp.n)-extent(box,opp.n)<-1e-7){
          const near=box.axes.map((v,i)=>Math.sign(-dot(v,opp.n))*box.r[i]);
          return {kind:'page',a:a.p,point:box.axes.reduce((x,v,i)=>add(x,v,near[i]),box.o)};
        }
      }
    }
    for(let i=0;i<cards.length;i++) for(let j=0;j<i;j++){
      const a=cards[i],b=cards[j];
      if(!a.p.cross&&!b.p.cross&&a.pg.s===b.pg.s && lane(a.p.slot)!==lane(b.p.slot)) continue;
      for(const A of a.boxes) for(const B of b.boxes) if(touch(A,B)){
        // Alternate nearest points on the two strips to locate the contact mark.
        let point=add(A.o,add(B.o,A.o,-1),.5);
        for(let k=0;k<12;k++){
          const box=k%2?A:B, d=add(point,box.o,-1);
          point=box.axes.reduce((x,v,l)=>add(x,v,Math.max(-box.r[l],Math.min(box.r[l],dot(d,v)))),box.o);
        }
        return {kind:'bump',a:a.p,b:b.p,point};
      }
    }
    return null;
  }
  function scan(pieces,steps=240){
    // Sample the whole motion. Refine the earliest contact to sub-frame precision.
    for(let i=1;i<=steps;i++){
      let hi=i/steps, hit=atTime(pieces,hi);
      if(!hit) continue;
      let lo=(i-1)/steps;
      for(let j=0;j<10;j++){
        const t=(lo+hi)/2, h=atTime(pieces,t);
        if(h){hi=t;hit=h;} else lo=t;
      }
      return {...hit,t:hi};
    }
    return null;
  }
  const api={X,Z,dies,side,row,lane,page,pose,atTime,scan,add,dot,cross};
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.PaperFold=api;
})(globalThis);
