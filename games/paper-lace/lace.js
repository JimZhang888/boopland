'use strict';
// Coordinates are fractions of the paper radius, with the origin at the folded tip.
const Lace = (() => {
  const pi = Math.PI, clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const dist = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const point = (n,r,t)=>[r*Math.sin((2*t-1)*pi/n),-r*Math.cos((2*t-1)*pi/n)];
  const angle = ([x,y],n)=>.5+Math.atan2(x,-y)*n/(2*pi);
  const mix = (a,b,f)=>a.map((x,k)=>x+(b[k]-x)*f);
  function path(line, close=false) {
    const p=new Path2D();
    line.forEach(([x,y])=>p.lineTo(x,y));
    if(close)p.closePath();
    return p;
  }
  function sample(line, count=64) {
    const along=[0];
    for(let i=1;i<line.length;i++)along.push(along[i-1]+dist(line[i],line[i-1]));
    let j=1;
    return Array.from({length:count},(_,i)=>{
      const at=along.at(-1)*i/(count-1);
      while(j<along.length-1 && along[j]<at)j++;
      return mix(line[j-1],line[j],(at-along[j-1])/(along[j]-along[j-1]||1));
    });
  }
  function smooth(line,steps=8){
    const res=[];
    for(let i=0;i<line.length-1;i++){
      const a=line[i-1]||line[i], b=line[i], c=line[i+1], d=line[i+2]||c;
      for(let k=0;k<steps;k++){
        const u=k/steps;
        res.push(b.map((v,j)=>v+.5*u*(c[j]-a[j]+u*(2*a[j]-5*v+4*c[j]-d[j]+u*(3*(v-c[j])+d[j]-a[j])))));
      }
    }
    return [...res,line.at(-1)];
  }
  // Trace the actual perimeter (two straight folds and the outer circular arc).
  function edge(n,t){
    t=(t+3)%3;
    if(t<1)return point(n,t,0);
    if(t<2)return point(n,1,t-1);
    return point(n,3-t,1);
  }
  function nearest(p,n){
    const choices=[1+clamp(angle(p,n))];
    for(const side of [0,1]){
      const [x,y]=point(n,1,side), r=clamp(p[0]*x+p[1]*y);
      choices.push(side?3-r:r);
    }
    const d=t=>dist(p,edge(n,t));
    const t=choices.sort((a,b)=>d(a)-d(b))[0];
    return {t,d:d(t),p:edge(n,t)};
  }
  function area(line){
    return Math.abs(line.reduce((sum,[x,y],i)=>{
      const b=line[(i+1)%line.length];
      return sum+x*b[1]-y*b[0];
    },0))/2;
  }
  function outside(n,t,stack){
    const [x,y]=edge(n,t);
    t=(t+3)%3;
    if(!stack&&(t<1||t>2))return [x,y];
    const offset=t<1?-.016:t>2?.016:0;
    return [x*1.016+offset,y*1.016+.008*(Math.abs(t-1.5)>1.49)];
  }
  function around(line,a,b,n,stack){
    const l=[...line,edge(n,a),outside(n,a,stack)];
    if(b<a)b+=3;
    for(let k=Math.floor(a*80)+1;k<b*80;k++)l.push(outside(n,k/80,stack));
    return [...l,outside(n,b,stack),edge(n,b)];
  }
  // Clip each segment against both folds and the rim. A swipe may start
  // or end well outside the sheet, even if there are no events in between.
  function trim(line,n){
    const slope=Math.tan(pi/n),inside=[];
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i];
      const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
      if(!len)continue;
      const d=a[0]*dx+a[1]*dy;
      const det=d*d-len*(a[0]*a[0]+a[1]*a[1]-1);
      if(det<0)continue;
      let from=Math.max(0,(-d-Math.sqrt(det))/len),to=Math.min(1,(-d+Math.sqrt(det))/len);
      for(const s of [-1,1]){
        const offset=s*a[0]+slope*a[1],delta=s*dx+slope*dy;
        if(delta>0)to=Math.min(to,-offset/delta);
        else if(delta<0)from=Math.max(from,-offset/delta);
        else if(offset>0)to=-1;
      }
      if(to>from){
        if(!inside.length||from>0)inside.push(mix(a,b,from));
        inside.push(mix(a,b,to));
      }
    }
    return inside;
  }
  function shape(line,n,stack=false){
    const a=nearest(line[0],n),b=nearest(line.at(-1),n);
    let poly=line;
    if(dist(line[0],line.at(-1))>.035 && a.d<.059 && b.d<.059){
      const p=around(line,b.t,a.t,n,stack),q=around([...line].reverse(),a.t,b.t,n,stack);
      poly=area(p)<area(q)?p:q;
    }
    // A straight incision has no enclosed area. Give it a narrow scissor kerf.
    const slit=area(poly)<.001;
    return {p:path(poly,true), stroke:path(line),slit};
  }
  function punch(ctx,cut){
    ctx.fillStyle=ctx.strokeStyle="#000";
    ctx.fill(cut.p,'evenodd');
    ctx.lineCap=ctx.lineJoin='round';
    ctx.lineWidth=cut.slit?.029:.002;
    ctx.stroke(cut.slit?cut.stroke:cut.p);
  }
  // One polar sketch per incision. Fold coordinates run from 0 (left) to 100 (right).
  const sketch=(pairs,round=true)=>({pairs,round});
  const flip=s=>sketch(s.pairs.map(([r,t])=>[r,100-t]),s.round);
  const heart=(a,b,w)=>sketch([[b-9,0],[b, w*.39],[b-3,w*.82],[b-14,w],[a+(b-a)*.4,w*.76],[a,0]]);
  const leaf=(a,b,w)=>sketch([[b,0],[b-(b-a)*.32,w*.85],[(a+b)/2,w],[a+(b-a)*.25,w*.82],[a,0]]);
  const notch=(a,b,w)=>sketch([[b,0],[(a+b)/2,w],[a,0]],false);
  const scallop=(a,b,w)=>sketch([[b,0],[b-(b-a)*.16,w*.76],[(a+b)/2,w],[a+(b-a)*.16,w*.76],[a,0]]);
  const spear=(a,b,w)=>sketch([[b,0],[b-8,w],[(a+b)/2,w*.6],[a,0]],false);
  const corner=(r,t,round=false)=>sketch([[r,0],[r+(100-r)*.6,t*(round?.18:.47)],[100,t]],round);
  const tip=(r,w,round=false)=>sketch([[r,0],[r*w,.5*100],[r,100]],round);
  const outer=(r,width,round=false)=>sketch([[100,50-width],[r,50],[100,50+width]],round);
  const bud=(a,b,w,round=true)=>sketch([[b,50],[(a+b)/2,50+w],[a,50],[(a+b)/2,50-w],[b,50]],round);
  const curl=sketch([[88,0],[81,31],[73,39],[65,29],[59,11],[52,0]]);
  const bell=sketch([[91,0],[84,40],[76,30],[68,42],[61,20],[58,0]],false);
  const rim=sketch([[100,13],[92,28],[96,50],[92,72],[100,87]]);
  const moon=sketch([[89,49],[81,73],[69,64],[57,27],[73,42],[89,49]]);
  const wave=sketch([[100,0],[91,20],[84,30],[78,61],[89,87],[100,100]]);
  const designs=[
    [8,heart(22,89,46)],
    [6,outer(56,39),tip(32,.52)],
    [8,corner(57,48,true),flip(leaf(23,81,35))],
    [6,leaf(27,86,34),flip(notch(35,92,42))],
    [10,flip(corner(61,46)),notch(42,88,36),tip(26,.5)],
    [6,bud(34,89,30),tip(28,.48,true),rim],
    [8,heart(37,89,36),flip(corner(46,46,true)),tip(25,.68,true)],
    [8,scallop(54,86,34),flip(spear(24,77,38)),outer(82,25)],
    [6,moon,leaf(21,79,24),flip(corner(81,26,true))],
    [10,leaf(38,87,44),flip(leaf(25,65,31)),rim],
    [8,corner(62,35),flip(corner(62,35)),bud(29,83,27,false)],
    [6,curl,flip(scallop(37,89,30)),tip(31,.44),outer(83,21)],
    [8,wave,notch(31,72,40),flip(leaf(19,68,35))],
    [8,tip(36,.52),scallop(48,74,27),flip(heart(44,86,40)),corner(84,41,true)],
    [10,corner(66,32,true),flip(corner(66,32,true)),bud(53,90,21),notch(18,49,33)],
    [6,bell,flip(leaf(34,77,36)),notch(19,50,42),flip(corner(83,39))],
    [12,outer(65,30),leaf(26,65,34),flip(notch(31,74,37)),tip(19,.52)],
    [8,tip(27,.53),curl,flip(corner(58,44,true)),flip(scallop(32,52,36)),outer(90,23)],
    [6,leaf(26,66,23),flip(leaf(26,66,23)),bud(43,84,18),rim,tip(19,.48)],
    [10,heart(53,89,39),flip(spear(30,74,35)),notch(22,49,36),flip(corner(83,36))],
    [8,corner(78,39),flip(corner(78,39)),bud(61,88,27,false),leaf(28,56,42),flip(notch(18,55,32))],
    [6,wave,scallop(40,63,29),flip(notch(42,69,29)),bud(26,60,13,false),tip(19,.57)],
    [12,corner(61,37,true),flip(corner(61,37,true)),bud(47,88,20),notch(24,51,38),flip(notch(24,51,38))],
    [8,tip(26,.6,true),heart(35,68,36),flip(leaf(27,78,30)),corner(78,33,true),flip(corner(84,25,true)),bud(71,94,15)]
  ].map(([n,...parts])=>({n, lines:parts.map(({pairs,round})=>{
    const l=pairs.map(([r,t])=>point(n,r/100,t/100));
    return sample(round?smooth(l):l,96);
  })}));
  // Compare cut-away masks rather than counting gestures. Each incision contributes
  // equally, so a tiny interior detail still matters next to a large outer trim.
  function mask(n,lines){
    const c=document.createElement('canvas');
    const r=240,w=Math.ceil(r*Math.sin(pi/n));
    c.width=w*2;c.height=r;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.translate(w,r);g.scale(r,r);
    g.beginPath();g.moveTo(0,0);g.arc(0,0,1,-pi/2-pi/n,-pi/2+pi/n);g.clip();
    for(const l of lines)punch(g,shape(l,n));
    const data=g.getImageData(0,0,w*2,r).data;
    const bits=new Uint8Array(w*2*r);
    let size=0;
    for(let j=0;j<bits.length;j++)size+=bits[j]=+(data[j*4+3]>=128);
    return {bits,size};
  }
  function makeGoal(id){
    const {n,lines}=designs[id];
    const parts=lines.map(l=>mask(n,[l]));
    const all=mask(n,lines);
    return current=>{
      const overlap=m=>{
        let count=0;
        for(let i=0;i<m.bits.length;i++)count+=m.bits[i]&current.bits[i];
        return count;
      };
      const cover=parts.map(p=>overlap(p)/p.size);
      const precision=overlap(all)/(current.size||1);
      const recall=cover.reduce((a,b)=>a+b,0)/parts.length;
      const score=Math.round(100*(2*precision*recall/(precision+recall||1)));
      const missing=cover.findIndex(v=>v<.78);
      const need=missing<0?cover.indexOf(Math.min(...cover)):missing;
      const ok=score>=(id<3?67:id<12?74:80) && Math.min(...cover)>.48;
      return {cover,score,ok,need,extra:current.size>0 && (precision<.5 || (precision<.72 && recall>.68))};
    };
  }
  function assist(line,goal,n,id){
    const l=sample(line,96);
    let best=Infinity,match;
    for(const guide of goal){
      for(const dir of [guide,[...guide].reverse()]){
        const d=l.map((p,i)=>dist(p,dir[i]));
        const err=d.reduce((s,x)=>s+x)/d.length+.18*(d[0]+d.at(-1));
        if(err<best){best=err;match=dir;}
      }
    }
    const reach=(id===0?.18:id<6?.117:.093)*Math.min(1,8/n+.18);
    if(best>reach)return line;
    return l.map((p,i)=>mix(p,match[i],i===0||i===95?1:clamp(.90-best/ reach*.20)));
  }
  // Stamp the last cut into a new ring. Rotation and uniform scale preserve
  // the drawn curve. Clamp the whole motif, never individual vertices.
  function imprint(line,n,at){
    const radius=Math.hypot(...at);
    if(radius<.05||radius>1.055||nearest(at,n).d>.045&&(angle(at,n)<0||angle(at,n)>1))return null;
    const radii=line.map(p=>Math.hypot(...p)),outer=Math.max(...radii);
    if(outer<.01)return null;
    const angles=line.filter((_,i)=>radii[i]>.001).map(p=>clamp(angle(p,n)));
    const low=Math.min(...angles),high=Math.max(...angles),mid=(low+high)/2;
    const scale=Math.min(1/outer,2*radius/(outer+Math.min(...radii)));
    const turn=clamp(angle(at,n)-mid,-low,1-high);
    return line.map((p,i)=>point(n,radii[i]*scale,clamp(angle(p,n))+turn).map(v=>+v.toFixed(5)));
  }
  return {imprint,point,angle,trim,dist,path,sample,smooth,shape,punch,designs,mask,makeGoal,assist,clamp};
})();
