/* Coordinates relative to the dial centre. Positive turns run clockwise. */
const Shade = (() => {
  'use strict';
  const rail=268, radius=234, foot=7, pad=34, count=12;
  const pos=(n,r=rail)=>[Math.sin(Math.PI*n/6)*r,-Math.cos(Math.PI*n/6)*r];
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const ring=(c,r,n=16)=>Array.from({length:n},(_,i)=>{
    const p=pos(i*12/n,r);
    return [p[0]+c[0],p[1]+c[1]];
  });
  function hull(ps){
    ps.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    function half(arr){
      let out=[];
      for(const p of arr){
        while(out.length>1 && cross(out.at(-2),out.at(-1),p)<=1e-7) out.pop();
        out.push(p);
      }
      out.pop();
      return out;
    }
    return half(ps).concat(half(ps.reverse()));
  }
  // Convex clipping. Walking clearance is measured per edge, never by sampling steps.
  function clip(subject,poly,inset=0){
    let out=subject;
    for(let i=0;i<poly.length && out.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],d=inset*dist(a,b),input=out;
      out=[];
      let prev=input.at(-1),v=cross(a,b,prev)-d;
      for(const p of input){
        const u=cross(a,b,p)-d;
        if((u<0)!==(v<0)) out.push(mix(prev,p,v/(v-u)));
        if(u>=0) out.push(p);
        prev=p; v=u;
      }
    }
    return out;
  }
  const disk=ring([0,0],radius,48);
  // Projection of an upright, many-sided paper crown from a point lamp.
  // f = crown height / (lamp height - crown height).
  function project(tree,light){
    const [x,y,f]=tree,base=ring(tree,31);
    const far=base.map(([u,v])=>[u+(u-light[0])*f,v+(v-light[1])*f]);
    return clip(hull([...base,...far]),disk);
  }
  function shadows(level,lamp,phase){
    const light=pos(lamp);
    return level.trees.map(t=>t[3]==null||t[3]===phase?project(t,light):null);
  }
  function joint(a,b){
    if(!a||!b) return;
    const p=clip(a,b);
    if(p.length<3) return;
    const area=p.reduce((s,v,i)=>s+cross(p[0],v,p[(i+1)%p.length]),0);
    if(area<1e-6) return;
    return [0,1].map(i=>p.reduce((s,v)=>s+v[i],0)/p.length);
  }
  // Exact parameter interval of a segment inside each safe polygon.
  function covered(a,b,polys){
    let spans=[];
    for(const poly of polys){
      if(!poly) continue;
      let lo=0,hi=1;
      for(let i=0;i<poly.length;i++){
        let u=poly[i],v=poly[(i+1)%poly.length],p=cross(u,v,a),q=cross(u,v,b);
        if(p<0&&q<0){hi=-1;break}
        if(p<0) lo=Math.max(lo,p/(p-q));
        if(q<0) hi=Math.min(hi,p/(p-q));
      }
      if(hi>=lo) spans.push([lo,hi]);
    }
    let end=0;
    for(const [l,h] of spans.sort((m,n)=>m[0]-n[0])){
      if(l>end+1e-10) return false;
      end=Math.max(h,end);
    }
    return end>=1;
  }
  const inset=p=>p&&clip(p,p,foot);
  function layout(level,lamp,phase){
    const shade=shadows(level,lamp,phase),safe=shade.map(inset);
    const pads=level.pads.map(p=>inset(ring(p,pad)));
    const links=safe.map((a,i)=>safe.map((b,j)=>i!==j&&joint(a,b)));
    const doors=pads.map(p=>safe.map(q=>joint(p,q)));
    const cache=[];
    function route(i,j){
      if(i===j)return;
      const k=i*pads.length+j;
      if(cache[k]!==undefined) return cache[k];
      const queue=[],seen=new Set();
      doors[i].forEach((p,t)=>{if(p){queue.push([t,[level.pads[i].slice(0,2),p]]);seen.add(t)}});
      // Other pads are separate stops. Corners can only be turned in real shadow.
      for(const [t,path] of queue){
        if(doors[j][t]){
          const full=[...path,doors[j][t],level.pads[j].slice(0,2)],points=[full[0]];
          const allowed=[pads[i],...safe,pads[j]];
          for(let m=0;m<full.length-1;){
            let n=full.length-1;
            while(n>m+1&&!covered(full[m],full[n],allowed))n--;
            points.push(full[n]);m=n;
          }
          return cache[k]=points;
        }
        links[t].forEach((p,r)=>{if(p&&!seen.has(r)){seen.add(r);queue.push([r,[...path,p]])}});
      }
      return cache[k]=null;
    }
    return {shade,safe,pads,route};
  }
  const cache=new WeakMap();
  function board(level,lamp,phase){
    if(!cache.has(level)) cache.set(level,[]);
    const arr=cache.get(level);
    return arr[phase*count+lamp]??=layout(level,lamp,phase);
  }
  const start=l=>({at:0,lamp:l.lamp,phase:0,taken:0,broken:0});
  const starMask=l=>l.pads.reduce((s,p,i)=>p[2].includes('*')?s|(1<<i):s,0);
  const won=s=>s.at===1;
  const ice=(l,s)=>l.pads[s.at][2].includes('i');
  // Action IDs 0..11 are lamp sockets. 12+i lands on pad i.
  function act(l,s,a){
    if(won(s)||!Number.isInteger(a)||a<0||a>=count+l.pads.length) return;
    if(a<count) return !ice(l,s)&&a!==s.lamp?{...s,lamp:a}:undefined;
    const j=a-count;
    if(j===s.at||s.broken&(1<<j)||j===1&&s.taken!==starMask(l))return;
    if(!board(l,s.lamp,s.phase).route(s.at,j))return;
    const kind=l.pads[j][2],prev=l.pads[s.at][2];
    return {at:j,lamp:s.lamp,phase:s.phase^Number(kind.includes('s')),
      taken:s.taken|(kind.includes('*')?1<<j:0),broken:s.broken|(prev.includes('x')?1<<s.at:0)};
  }
  // Project two ordinary actions without touching the current position.
  // The next routes use the landing's switch, stars and broken stones.
  function aim(l,s,pad,lamp){
    if(!Number.isInteger(pad)||pad<0||pad>=l.pads.length||
      !Number.isInteger(lamp)||lamp<0||lamp>=count)return;
    const lit=lamp===s.lamp?s:act(l,s,lamp);
    if(!lit)return;
    const land=act(l,lit,count+pad);
    if(!land)return;
    const next=board(l,land.lamp,land.phase);
    return {
      path:board(l,lamp,s.phase).route(s.at,pad),
      actions:lamp===s.lamp?[count+pad]:[lamp,count+pad],
      land,exits:l.pads.map((_,i)=>act(l,land,count+i)&&next.route(pad,i))
    };
  }
  const key=s=>[s.at,s.lamp,s.phase,s.taken,s.broken].join('/');
  function solve(l,initial=start(l)){
    const queue=[[initial,[]]],seen=new Set([key(initial)]);
    for(const [s,path] of queue){
      if(won(s))return path;
      for(let a=count+l.pads.length-1;a>=0;a--){
        const next=act(l,s,a);
        if(!next||seen.has(key(next)))continue;
        seen.add(key(next));queue.push([next,[...path,a]]);
      }
    }
    return null;
  }
  return {rail,radius,pad,foot,count,pos,dist,mix,ring,clip,joint,covered,shadows,layout,board,
    start,won,ice,act,aim,solve,starMask,key};
})();
if(typeof module!=='undefined')module.exports=Shade;
