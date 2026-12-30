/* All solid data is in stone coordinates. Orthographic camera axes are right, down, viewer. */
(function (root) {
  'use strict';
  const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul = (a,k) => [a[0]*k,a[1]*k,a[2]*k];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const norm = a => Math.sqrt(dot(a,a));
  const unit = a => mul(a,1/(norm(a)||1));
  const lerp = (a,b,t) => add(mul(a,1-t),mul(b,t));
  const clamp = (v,l,h) => Math.min(h,Math.max(l,v));
  const mean = ps => mul(ps.reduce(add,[0,0,0]),1/ps.length);
  const basis = n => unit(cross(n,Math.abs(n[2])<.8?[0,0,1]:[0,1,0]));
  const I = [[1,0,0],[0,1,0],[0,0,1]];
  const transform = (M,p) => [dot(M[0],p),dot(M[1],p),dot(M[2],p)];
  const transpose = M => M[0].map((_,i)=>M.map(row=>row[i]));
  const product = (A,B) => {
    const Bt=transpose(B);
    return A.map(row=>transform(Bt,row));
  };
  function rotate(n,angle) {
    const [x,y,z]=unit(n), s=Math.sin(angle), c=Math.cos(angle), k=1-c;
    return [[x*x*k+c,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,y*y*k+c,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,z*z*k+c]];
  }
  function toward(a,b) {
    const axis=cross(a,b);
    return {axis:norm(axis)<1e-8?basis(a):unit(axis), angle:Math.acos(clamp(dot(a,b),-1,1))};
  }
  const blade=[.8,-.6,0];
  const onScreen=(M,n)=>transform(transpose(M),n);
  const EPS=1e-8;
  function unique(points) {
    const list=[];
    for (const v of points) if (!list.some(p=>norm(sub(p,v))<EPS)) list.push(v);
    return list;
  }
  function area(ps) {
    let value=0;
    for (let i=2;i<ps.length;i++) value+=norm(cross(sub(ps[i-1],ps[0]),sub(ps[i],ps[0])))*.5;
    return value;
  }
  function volume(faces) {
    let v=0;
    for (const {ps} of faces)
      for (let i=2;i<ps.length;i++) v+=dot(ps[0],cross(ps[i-1],ps[i]));
    return v/6;
  }
  function extent(faces,n) {
    let hi=-Infinity;
    for (const f of faces) for (const p of f.ps) hi=Math.max(hi,dot(n,p));
    return hi;
  }
  // Sutherland–Hodgman on each boundary polygon, then close with one outward facing cap.
  function clip(faces,n,d,id) {
    const next=[], rim=[];
    if (extent(faces,n)<=d+EPS) return {faces,cap:null};
    for (const f of faces) {
      const polygon=[];
      let a=f.ps[f.ps.length-1], h=dot(a,n)-d;
      if (Math.abs(h)<EPS) h=0;
      for (const b of f.ps) {
        let k=dot(b,n)-d;
        if (Math.abs(k)<EPS) k=0;
        if (h*k<0) {
          const v=lerp(a,b,h/(h-k));
          polygon.push(v);
          rim.push(v);
        }
        if (k===0) rim.push(b);
        if (k<=0) polygon.push(b);
        a=b; h=k;
      }
      if (polygon.length>2 && area(polygon)>EPS*EPS) next.push({...f,ps:polygon});
    }
    const ps=unique(rim);
    let cap=null;
    if (ps.length>2 && area(ps)>EPS*EPS) {
      const center=mean(ps), u=basis(n), v=cross(n,u);
      const angle=p=>Math.atan2(dot(sub(p,center),v),dot(sub(p,center),u));
      ps.sort((a,b)=>angle(a)-angle(b));
      cap={ps,n,id,cut:true};
      next.push(cap);
    }
    return {faces:next,cap};
  }
  // A small convex hull from offset rings. Avoid introducing false diagonals on planar faces.
  function rough(kind) {
    const [count,phase,sx,sy,sz,twist]=[
      [7,-.22,1,1,.86,.21], [6,.08,.88,1.11,.94,.35], [8,.42,1.12,.88,.89,.23],
      [5,-.26,1,1,1,.43], [6,.55,1.06,.98,1.02,.17], [8,-.06,1.01,1.05,.95,.31]
    ][kind%6];
    const clouds=[];
    for (const [z,r,offset] of [[-.8,.54,-twist],[-.03,1,0],[.71,.65,twist]]) {
      for(let i=0;i<count;i++) {
        const a=Math.PI*2*i/count+phase+offset, k=r*(1+.036*Math.cos(i*3.87+kind+z));
        clouds.push([Math.cos(a)*k*sx,Math.sin(a)*k*sy,z*sz]);
      }
    }
    const faces=[], used=new Set();
    for(let i=0;i<clouds.length;i++) for(let j=0;j<i;j++) for(let k=0;k<j;k++) {
      const p=clouds[i], q=clouds[j], s=clouds[k];
      let n=unit(cross(sub(q,p),sub(s,p)));
      if (dot(n,p)<0) n=mul(n,-1);
      const h=dot(n,p);
      if (clouds.some(v=>dot(v,n)>h+EPS)) continue;
      const ps=clouds.filter(v=>Math.abs(dot(v,n)-h)<EPS);
      const tag=ps.map(v=>clouds.indexOf(v)).join('-');
      if(used.has(tag)) continue;
      used.add(tag);
      const c=mean(ps), u=basis(n), v=cross(n,u);
      const a=t=>Math.atan2(dot(sub(t,c),v),dot(sub(t,c),u));
      faces.push({ps:ps.sort((t,b)=>a(t)-a(b)),n,id:faces.length});
    }
    return faces;
  }

  // Branches are real line segments. A partial cut leaves the clipped ends in the stone.
  function fracture(center,n,seed) {
    const a=basis(n), u=transform(rotate(n,seed*1.8+.3),a), v=cross(n,u);
    const p=(x,y,z)=>add(center,add(mul(n,z),add(mul(u,x),mul(v,y))));
    const main=[p(-.078,-.15,.025),p(-.018,-.067,-.016),p(-.056,-.026,.012),
      p(.025,.038,-.028),p(-.002,.074,.014),p(.061,.153,.017)];
    return {center,segments:[
      ...main.slice(1).map((b,i)=>[main[i],b]),
      [main[1],p(.081,-.074,.018)],[p(.081,-.074,.018),p(.115,-.108,.01)],
      [main[3],p(-.108,.062,.016)],[main[3],p(.112,.016,-.012)]
    ]};
  }
  function trim(cracks,n,d) {
    const result=[];
    for (const crack of cracks) {
      const segments=[];
      for (const [a,b] of crack.segments) {
        const h=dot(n,a)-d, k=dot(n,b)-d;
        if (Math.min(h,k)>=-EPS) continue;
        if (Math.max(h,k)<=0) segments.push([a,b]);
        else {
          const p=lerp(a,b,h/(h-k));
          segments.push(h<0?[a,p]:[p,b]);
        }
      }
      if (segments.length) result.push({...crack,segments,center:mean(segments.flat())});
    }
    return result;
  }
  const starRadius=.133;
  const pct=fraction=>Math.floor(100*fraction+1e-7);
  const tolerance=.043;
  function status(level,state) {
    const {faces,stars,cracks,count}=state;
    const percent=pct(volume(faces)/level.volume);
    const matches=level.targets.map(({n,d})=>{
      const excess=extent(faces,n)-d;
      if(excess < -tolerance) return -1;
      if(excess > tolerance) return 0;
      return faces.some(f=>f.cut && dot(f.n,n)>.966 && area(f.ps)>.1 &&
        Math.abs(dot(n,mean(f.ps))-d)<=tolerance+.015)?1:0;
    });
    const fitted=matches.filter(x=>x===1).length;
    const clean=!cracks.length && fitted===matches.length;
    const failure=level.free?'':stars.length<level.stars.length?'lost':
      percent<level.min?'small':matches.includes(-1)?'past':!clean && count>=level.limit?'limit':'';
    const ready=!failure && (level.free?count>0:clean);
    return {percent,matches,fitted,failure,ready};
  }
  function start(level) {
    const state={faces:level.faces,stars:level.stars,cracks:level.cracks,count:0};
    return {...state,...status(level,state)};
  }
  function slice(level,state,n,d) {
    const {faces,cap}=clip(state.faces,n,d,100+state.count);
    if (!cap || volume(faces)<level.volume*.025 || volume(state.faces)-volume(faces)<level.volume*.00005) return null;
    const next={faces,cap,count:state.count+1,cracks:trim(state.cracks,n,d),
      stars:state.stars.filter(p=>dot(n,p)+starRadius<=d+EPS)};
    return {...next,...status(level,next)};
  }
  // A radial pass uses the viewer's axis as its arbor. Each part is a real
  // slice, so material, flaws, stars, the cut budget and undo stay per cut.
  function radial(level,state,pose,d,copies) {
    if(!Number.isInteger(copies)||copies<1||copies>8||state.count+copies>level.limit)return [];
    const parts=[];
    for(let i=0;i<copies;i++){
      if(state.failure||(!level.free&&state.ready))return [];
      const view=i?product(rotate([0,0,1],i*2*Math.PI/copies),pose):pose;
      const next=slice(level,state,onScreen(view,blade),d);
      if(!next)return [];
      parts.push({pose:view,depth:d,state:next});
      state=next;
    }
    return parts;
  }
  const api={radial,add,sub,mul,dot,cross,norm,unit,lerp,clamp,mean,basis,I,transform,transpose,product,rotate,toward,blade,onScreen,
    area,volume,extent,clip,rough,fracture,trim,starRadius,tolerance,start,slice};
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.GemMath=api;
})(globalThis);
