/* Small fixed-step rigid-body solver. Axes are world-space columns, +Y is up.
   Face contacts use a clipped polygon. Edge pairs use closest points. */
(() => {
  'use strict';
  const V = (x=0,y=0,z=0) => [x,y,z];
  const plus = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul = (a,s) => [a[0]*s,a[1]*s,a[2]*s];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm = a => Math.sqrt(dot(a,a));
  const unit = a => mul(a, 1/(norm(a)||1));
  const add = (a,b,s) => {a[0]+=b[0]*s;a[1]+=b[1]*s;a[2]+=b[2]*s;return a};
  const clamp = (x,a,b) => x<a?a:x>b?b:x;
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const dt=1/100, skin=.002;
  const density={wood:.73,stone:1.6,arch:1.05,lime:1.05,clock:1.12,roof:.43,vase:1};
  function box(id,kind,x,y,z,w,h,d) {
    const m=w*h*d*density[kind];
    return {id,kind,p:[x,y+h/2,z],a:[X,Y,Z],r:V(w/2,h/2,d/2),
      v:V(),o:V(),m,im:1/m,I:[12/(m*(h*h+d*d)),12/(m*(w*w+d*d)),12/(m*(w*w+h*h))]};
  }
  const vertex=(b,x,y,z)=>add(add(add([...b.p],b.a[0],x),b.a[1],y),b.a[2],z);
  function radius(b,n) {
    return Math.abs(dot(b.a[0],n))*b.r[0]+Math.abs(dot(b.a[1],n))*b.r[1]+Math.abs(dot(b.a[2],n))*b.r[2];
  }
  function clip(poly,origin,n,w) {
    const out=[];
    let p=poly[poly.length-1], d=p&&dot(sub(p,origin),n)-w;
    for(const q of poly) {
      const e=dot(sub(q,origin),n)-w;
      if((d<=0)!=(e<=0))out.push(add([...p],sub(q,p),d/(d-e)));
      if(e<=0)out.push(q);
      p=q;d=e;
    }
    return out;
  }
  function edge(b,i,n) {
    const p=[...b.p];
    for(let k=0;k<3;k++)if(k!==i)add(p,b.a[k],dot(n,b.a[k])>0?b.r[k]:-b.r[k]);
    return p;
  }
  function collide(a,b,contact) {
    const dist=sub(b.p,a.p);
    let pen=Infinity, which, axis;
    function test(n,k) {
      const v=dot(n,dist), overlap=radius(a,n)+radius(b,n)-Math.abs(v);
      if(overlap < -skin)return false;
      // Favour a face if axes agree to within a few millimetres.
      if(overlap+(k>=6?.004:0)<pen) {
        pen=overlap;which=k;axis=v>=0?n:mul(n,-1);
      }
      return true;
    }
    for(let i=0;i<3;i++)if(!test(a.a[i],i)||!test(b.a[i],i+3))return false;
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const n=cross(a.a[i],b.a[j]), l=norm(n);
      if(l>.001&&!test(mul(n,1/l),6+i*3+j))return false;
    }
    if(!contact)return true;
    if(which>=6) {
      const i=Math.floor((which-6)/3),j=which%3;
      const pa=edge(a,i,axis),pb=edge(b,j,mul(axis,-1)), u=a.a[i],v=b.a[j], delta=sub(pb,pa);
      const c=dot(u,v);
      const s=clamp((dot(delta,u)-dot(delta,v)*c)/(1-c*c),-a.r[i],a.r[i]);
      const t=clamp(s*c-dot(delta,v),-b.r[j],b.r[j]);
      contact(a,b,axis,mul(plus(add(pa,u,s),add(pb,v,t)),.5),pen);
      return true;
    }
    if(which>=3){[a,b]=[b,a];which-=3;axis=mul(axis,-1)}
    const org=add([...a.p],axis,a.r[which]);
    let i=0;
    for(let k=1;k<3;k++)if(Math.abs(dot(b.a[k],axis))>Math.abs(dot(b.a[i],axis)))i=k;
    const c=add([...b.p],b.a[i],dot(b.a[i],axis)>=0?-b.r[i]:b.r[i]);
    const j=(i+1)%3,k=(i+2)%3, u=mul(b.a[j],b.r[j]),v=mul(b.a[k],b.r[k]);
    let poly=[plus(plus(c,u),v),plus(sub(c,u),v),sub(sub(c,u),v),sub(plus(c,u),v)];
    for(let q=0;q<3;q++)if(q!==which) {
      poly=clip(poly,org,a.a[q],a.r[q]);
      poly=clip(poly,org,mul(a.a[q],-1),a.r[q]);
    }
    for(const p of poly) {
      const depth=dot(sub(org,p),axis);
      if(depth>=-skin)contact(a,b,axis,add(p,axis,depth/2),depth);
    }
    return true;
  }
  function inertia(b,u) {
    const r=V();
    for(let i=0;i<3;i++)add(r,b.a[i],dot(b.a[i],u)*b.I[i]);
    return r;
  }
  const floor={kind:'floor',im:0,p:V(),v:V(),o:V(),a:[X,Y,Z],I:V()};
  function jacobian(a,b,ra,rb,n) {
    const u=cross(ra,n),v=cross(rb,n),i=inertia(a,u),j=inertia(b,v);
    return {n,u,v,i,j,sum:0,scale:1/(a.im+b.im+dot(u,i)+dot(v,j))};
  }
  function speed(a,b,k) {
    return dot(b.v,k.n)-dot(a.v,k.n)+dot(b.o,k.v)-dot(a.o,k.u);
  }
  function solve(a,b,k,target,min,max) {
    const old=k.sum;
    k.sum=clamp(old+(target-speed(a,b,k))*k.scale,min,max);
    const force=k.sum-old;
    add(a.v,k.n,-force*a.im);add(a.o,k.i,-force);
    add(b.v,k.n,force*b.im);add(b.o,k.j,force);
    return k.sum;
  }
  function integrate(b) {
    add(b.p,b.v,dt);
    const [x,y]=b.a;
    const u=unit(add([...x],cross(b.o,x),dt)), w=unit(cross(u,add([...y],cross(b.o,y),dt)));
    b.a=[u,cross(w,u),w];
    b.v=mul(b.v,.998);b.o=mul(b.o,.995);
  }
  function world(plan) {
    const blocks=plan.blocks.map((p,i)=>box(i,...p));
    const clocks=blocks.filter(b=>b.kind==='clock');
    if(plan.pads||plan.order)clocks.forEach((b,i)=>{
      b.mark=plan.order?plan.order.indexOf(i+1)+1:i+1;
      b.pad=plan.pads?.[i];
    });
    return {blocks,mat:plan.mat,ordered:!!plan.order,batch:!!plan.batch,quota:plan.moves,
      turn:0,tick:0,quiet:0,hit:[],broken:false,fault:'',events:[]};
  }
  // Slide the post beneath its load for an instant. Apply friction once per
  // supported body, at the centroid of its actual contact patch. Side faces,
  // gaps and stationary vases do not transmit the tug.
  function slide(w,post,tug) {
    const amount=Math.hypot(...tug);
    if(!Number.isFinite(amount)||!amount)return;
    const along=unit([tug[0],0,tug[1]]);
    for(const b of w.blocks){
      if(b===post||b.out||b.kind==='vase')continue;
      let count=0,normal;
      const center=V();
      collide(post,b,(a,other,n,p)=>{
        const up=a===post?n:mul(n,-1);
        if(up[1]<.65)return;
        add(center,p,1);count++;normal=up;
      });
      if(!count)continue;
      const tangent=sub(along,mul(normal,dot(normal,along)));
      const lever=sub(mul(center,1/count),b.p);
      const k=jacobian(floor,b,V(),lever,unit(tangent));
      const impulse=2.6*Math.min(amount,1)*norm(tangent)*normal[1]*k.scale;
      add(b.v,k.n,impulse*b.im);add(b.o,k.j,impulse);
    }
  }
  function pull(w,id,tug=null) {
    const b=w.blocks[id];
    if(!b||b.out||b.kind!=='wood')return false;
    if(w.batch||!Array.isArray(tug)||tug.length!==2||!tug.every(Number.isFinite))tug=null;
    if(tug)slide(w,b,tug);
    b.out=true;
    w.tick=w.quiet=w.lastImpact=0;w.turn++;
    w.events=[{kind:'wood',p:b.p,b,force:4,tug}];
    return true;
  }
  // A simultaneous cut is atomic. The solver never sees a partially removed group.
  function cut(w,ids) {
    if(!w.batch||w.turn||ids.length!==w.quota||new Set(ids).size!==ids.length||
       ids.some(i=>!Number.isInteger(i)||w.blocks[i]?.kind!=='wood'||w.blocks[i].out))return false;
    const events=[];
    for(const i of ids){pull(w,i);events.push(...w.events)}
    w.events=events;
    return true;
  }
  function step(w) {
    const contacts=[],live=[],jars=[];
    let loud=1.5, impact;
    w.tick++;
    w.events=[];
    function contact(a,b,n,p,depth) {
      const u=unit(cross(n,Math.abs(n[1])>.75?X:Y)),v=cross(n,u);
      const ra=sub(p,a.p),rb=sub(p,b.p);
      const row=axis=>jacobian(a,b,ra,rb,axis);
      const normal=row(n), approach=-speed(a,b,normal);
      const restitution=approach>1.2?approach*(b.kind==='wood'||a.kind==='wood'?.16:.11):0;
      const bias=clamp((depth-.003)*.17/dt,0,1.6);
      contacts.push({a,b,normal,u:row(u),v:row(v),target:Math.max(bias,restitution)});
      const force=approach*Math.sqrt(Math.min(2,1/(a.im+b.im)));
      if(force>loud){loud=force;impact={kind:'thud',p,b,force}}
    }
    for(const b of w.blocks)if(!b.out){
      if(b.kind==='vase'){jars.push(b);continue}
      b.v[1]-=15*dt;
      const size=b.bounds=[radius(b,X),radius(b,Y),radius(b,Z)];
      if(b.p[1]<=size[1]+skin) {
        for(let i=0;i<8;i++) {
          const p=vertex(b,i&1?b.r[0]:-b.r[0],i&2?b.r[1]:-b.r[1],i&4?b.r[2]:-b.r[2]);
          if(p[1]<=skin)contact(floor,b,Y,p,-p[1]);
        }
        if(b.kind==='clock'&&!w.hit.includes(b.id)&&!w.fault) {
          const m=b.pad||w.mat;
          const inside=!m||(Math.abs(b.p[0]-m[0])<=m[2]/2&&Math.abs(b.p[2]-m[1])<=m[3]/2);
          if(w.ordered&&w.hit.length+1!==b.mark)w.fault='orderFail';
          else if(b.pad&&!inside)w.fault='padFail';
          if(w.fault){
            w.failed=b.mark;
            w.events.push({kind:'fault',b,p:[...b.p]});
          }else if(inside) {
            w.hit.push(b.id);w.events.push({kind:'hit',b,p:[...b.p]});
          }
        }
      }
      for(const a of live) {
        if(Math.abs(a.p[0]-b.p[0])>a.bounds[0]+size[0]+skin||
           Math.abs(a.p[1]-b.p[1])>a.bounds[1]+size[1]+skin||
           Math.abs(a.p[2]-b.p[2])>a.bounds[2]+size[2]+skin)continue;
        collide(a,b,contact);
      }
      live.push(b);
    }
    if(impact&&(!w.lastImpact||w.tick-w.lastImpact>5||impact.force>5)) {
      w.events.push(impact);w.lastImpact=w.tick;
    }
    for(const jar of jars) {
      if(live.some(a=>collide(a,jar))){
        jar.out=true;w.broken=true;w.events.push({kind:'break',b:jar,p:jar.p});
      }
    }
    for(let i=0;i<14;i++)for(const c of contacts) {
      const {a,b,normal,u,v,target}=c;
      const friction=solve(a,b,normal,target,0,Infinity)*.57;
      solve(a,b,u,0,-friction,friction);
      solve(a,b,v,0,-friction,friction);
    }
    let motion=0;
    for(const b of live) {
      integrate(b);
      motion=Math.max(motion,norm(b.v)+norm(b.o)*.55);
    }
    w.motion=motion;
    w.quiet=motion<.24?w.quiet+1:0;
    if(w.quiet>=30||w.tick>=600){
      for(const b of live){b.v=V();b.o=V()}
      return true;
    }
    return false;
  }
  function result(w,plan) {
    if(w.broken)return 'broken';
    if(w.fault)return w.fault;
    if(w.hit.length===plan.clocks)return 'won';
    if(w.turn>=plan.moves||!w.blocks.some(b=>!b.out&&b.kind==='wood'))return w.mat?'miss':'high';
    return '';
  }
  globalThis.WreckPhysics={V,plus,sub,mul,dot,cross,norm,unit,add,clamp,vertex,radius,world,step,pull,cut,result,dt};
})();
