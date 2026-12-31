/* Orthographic workbench. Geometry and heights are in hundredths of a socket.
   The floor and the turned wooden parts are cached independently. */
const Atelier=(()=>{
  'use strict';
  const {dx,dz}=Marble, PI=Math.PI, tau=PI*2, cos=Math.cos,sin=Math.sin;
  const ink='#795039',edge='#97633e',cream='#fff1c8',jade='#29685c';
  let c,C,S,T,V,quality=1;
  function view(yaw,pitch){
    C=cos(yaw);S=sin(yaw);T=sin(pitch);V=cos(pitch);
  }
  function pos(x,z,y=0){return [x*C-z*S,(x*S+z*C)*T-y*V]}
  function local(x,z,y,d){
    return pos(x*dx[d]-z*dz[d],x*dz[d]+z*dx[d],y);
  }
  function paint(fill,stroke,lw){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=lw??1.15;c.strokeStyle=stroke;c.stroke()}
  }
  function line(a,stroke,width=1,fill=null){
    c.beginPath();c.moveTo(...a[0]);
    for(let j=1;j<a.length;j++)c.lineTo(...a[j]);
    if(fill)c.closePath();
    paint(fill,stroke,width);
  }
  function oval(x,y,rx,ry,fill,s,w){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);paint(fill,s,w);
  }
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
  }
  function radial(x,y,r,...colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
  }
  function range(n,fn){return Array.from({length:n+1},(_,j)=>fn(j/n,j))}
  function plane(x,z,y,w,h,r=0){
    c.save();c.transform(C,S*T,-S,C*T,0,-y*V);
    c.beginPath();c.roundRect(x-w/2,z-h/2,w,h,r);c.restore();
  }
  function top(x,z,y,w,h,r,fill,stroke,lw){
    plane(x,z,y,w,h,r);paint(fill,stroke,lw);
  }
  function cylinder(x,z,y,r,h,colors,s=ink){
    const [px,py]=pos(x,z,y);
    const g=Array.isArray(colors)?grad(px-r,0,px+r,0,...colors):colors;
    c.beginPath();c.ellipse(px,py,r,r*T,0,0,PI);
    c.lineTo(px-r,py-h*V);c.ellipse(px,py-h*V,r,r*T,0,PI,tau);c.closePath();paint(g,s,1);
    oval(px,py-h*V,r,r*T,g,s,.9);
  }
  const gold=['#a86720','#ecad42','#fff2a0','#e8aa3d','#b97025'];
  const wood=['#aa6541','#d99355','#edba7f','#d58e51','#b47040'];
  const green=['#38675a','#54927a','#80baa1','#559683','#377364'];
  function bolt(x,y,r=3.5){
    oval(x,y+.9,r+.2,r*T+.25,'#89573292');
    oval(x,y,r,r*T,grad(x-r,y,x+r,y,'#c4893c','#fff1ad','#c78a45'),ink,.85);
    line([[x-r*.48,y+r*.29],[x+r*.48,y-r*.29]],'#936034',.95);
  }
  function paper(w,h,alpha){
    const grain=document.createElement('canvas');grain.width=192;grain.height=192;
    const ctx=grain.getContext('2d'),image=ctx.createImageData(192,192);
    let seed=29;
    for(let i=0;i<image.data.length;i+=4){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const k=seed/4294967296;
      image.data[i]=image.data[i+1]=image.data[i+2]=k<.48?53:255;
      image.data[i+3]=Math.abs(k-.48)*alpha;
    }
    ctx.putImageData(image,0,0);return c.createPattern(grain,'repeat');
  }
  function shadow(x,y,w,h,alpha=.21){
    c.save();c.translate(x,y);c.scale(w,h);
    oval(0,0,1,1,radial(0,0,1,'rgba(89,48,16,'+alpha+')','rgba(107,65,24,'+alpha*.64+')','#784b1600'));
    c.restore();
  }
  function base(b){
    const w=b.w*100+31,h=b.n*100+31;
    c.save();c.shadowColor='#76471f3d';c.shadowOffsetX=-3*quality;c.shadowOffsetY=12*quality;c.shadowBlur=18*quality;
    top(0,0,-22,w,h,23,'#a06542');c.restore();
    for(let i=22;i>=3;i--){
      const fill=i===15?'#b1784a':i===14?'#ffdfa0':grad(-w/2,0,w/2,0,'#bb7944','#db995b','#e8b675','#cd8e53','#b97b46');
      top(0,0,-i,w,h,22,fill,i===22?'#895533':null,1.5);
    }
    top(0,0,0,w,h,22,grad(-w/2,-h/2,w/3,h/2,'#f5d7a2','#f8e4ba','#f4d7a8','#f7dcae'),edge,1.6);
    top(0,0,1,w-4,h-4,20,null,'#fff1c9',2.6);
    c.save();plane(0,0,0,w-7,h-9,17);c.clip();
    c.transform(C,S*T,-S,C*T,0,0);
    for(let j=-h/2;j<h/2;j+=3.3+2*cos(j)){
      const x=sin(j*9.1)*w*.54,len=w*(.13+.7*Math.abs(sin(j*23)));
      line(range(36,t=>[x+t*len-len/2,j+.98*sin(7*t+j*2)+1.2*sin(17*t-j/50)]),'rgba(169,89,24,'+(.061+.043*cos(j*23))+')',.55+Math.abs(sin(j*2)));
    }
    c.restore();
    top(0,0,.1,w-22,h-22,14,null,'#c99359',1);
    top(0,0,.15,w-24,h-24,13,'#fff9e53b','#fff1ca',1.45);
    for(const u of [-1,1])for(const v of [-1,1])bolt(...pos(u*(w/2-11),v*(h/2-11)),4.6);
    for(let i=0;i<b.w*b.n;i++){
      const x=(i%b.w-b.w/2+.5)*100,z=(Math.floor(i/b.w)-b.n/2+.5)*100;
      top(x,z,0,94,94,11,'#fff4e020','#b38b604f',.85);
      const [px,py]=pos(x,z);
      oval(px,py+1.4,4.7,4.7*T,'#fff2c9');
      oval(px,py,4.4,4.4*T,grad(px,py-4,px,py+4,'#ab7444','#d3a060'));
    }
  }
  function socket(h,style){
    const hi=h*56;
    if(h){
      cylinder(0,0,1,27,5,wood);
      cylinder(0,0,6,18,hi-12,green);
      cylinder(0,0,hi-14,20,6,gold);
      cylinder(0,0,hi-8,27,8,green);
    }
    if(!style)return;
    const color={hint:'#418052',guide:'#448555',error:'#cb4c35',hover:jade,erase:'#b3452d',focus:'#396880'}[style];
    c.save();c.setLineDash(['hint','guide'].includes(style)?[6,4]:[]);
    top(0,0,hi+2,88,88,14,color+'24',color,2.4);
    c.restore();
    if(style==='guide'){
      const [x,y]=pos(0,0,hi+2);
      oval(x,y,16,16,'#50815a','#fff9cd',1.5);
      line([[x-7,y],[x+7,y]],'#fffbe4',3);line([[x,y-7],[x,y+7]],'#fffbe4',3);
    }
  }
  function rail(p,d=p.d,start=0,end=1){
    const bend=p.k==='L', ramp=p.k==='H',high=p.h*56;
    const track=(f,v,y)=>{
      const t=f*(end-start)+start;
      const h=high+y+(ramp?t*56:0);
      if(!bend)return local((t-.5)*100,v,h,d);
      return local(50-(50-v)*cos(PI*t/2),50-(50-v)*sin(PI*t/2),h,d);
    };
    const path=(v,y,s=0,e=1)=>range(bend?20:1,t=>track(s+(e-s)*t,v,y));
    const flat=(v1,v2,y,fill,stroke,lw)=>line([...path(v1,y),...path(v2,y,1,0)],stroke,lw,fill);
    const a=track(0,-31,0),b=track(1,31,0);
    const light=grad(a[0],a[1],b[0],b[1],'#f9ce89','#ffde9a','#efb56f');
    // A continuous laminated apron under each channel.
    for(const h of [1,2,3,4,5,6,7,8,9,10,11,12,13,14]){
      flat(-32,32,h,h===1?'#b87546':h===7?'#c58550':'#db9554',h===1?ink:h===7?'#b77342':null,h===1?1.75:1);
    }
    flat(-32,32,15,light,ink,1.3);
    flat(-22,22,15,grad(a[0],a[1],b[0],b[1],'#c98551','#e4a565','#f1b977','#d7935a'));
    for(const v of [-19,19,-17,17,-14,14])line(path(v,15),'#8a45231f',2.2);
    for(let i=-2;i<=2;i++){
      const v=5.5*i;
      line(range(15,t=>track(.09+t*.75+.061*sin(i*14),v+1.2*sin(t*7+i),15)),i%2?'#ffdf9f7a':'#b16a3d50',.8);
    }
    for(const n of [-1,1]){
      for(const h of [17,19,21,23])flat(22*n,32*n,h,h===23?'#f6bf71':'#cd8649',h===23?ink:'#a56034',h===23?1.06:.72);
      line(path(24*n,23),'#fff0af',2.25);line(path(29*n,23,.1,.72),'#ffda90',1.35);
      if(p.f)for(const f of [.12,.88])bolt(...track(f,27*n,23),2.35);
    }
    if(ramp){
      for(const t of [.28,.5,.72]){
        const arrow=[track(t-.065,-11,16),track(t+.035,0,16),track(t-.065,11,16)];
        line(arrow,'#fff0b7',6.8);line(arrow,'#4c8269',4.6);
      }
    }
  }
  function arrow(d,y){
    const a=local(43,0,y,d);
    line([local(29,-9,y,d),a,local(29,9,y,d)],'#fff4bd',8);
    line([local(29,-9,y,d),a,local(29,9,y,d)],jade,5);
  }
  function dome(x,y,r,colors,h){
    const g=grad(x-r,0,x+r,0,...colors);
    c.beginPath();c.ellipse(x,y,r,r*T*.57,0,0,PI);
    c.bezierCurveTo(x-r*.98,y-h*.62,x-r*.66,y-h,x,y-h);
    c.bezierCurveTo(x+r*.66,y-h,x+r*.98,y-h*.62,x+r,y);paint(g,ink,1.1);
  }
  function bell(p,rang=0){
    const h=p.h*56,d=p.d,side=(S*dx[d+1]+C*dz[d+1])>0?-1:1;
    const [x,y]=local(0,side*32,h+32,d);
    const [mx,my]=local(0,0,h+16,d);
    line([[x,y+3],[mx,my]],'#9e713a',6);
    line([[x,y+3],[mx,my]],'#f3bd60',3.2);
    oval(mx,my,13,13*T,'#f0bf51',ink,1);
    oval(mx,my-1,10,10*T,rang?'#4b916f':'#f9d771','#bb7e39',1);
    c.save();c.translate(x,y);c.rotate(rang>0?sin(rang*22)*.22*Math.max(0,1-rang):0);
    oval(0,3,21,17*T,'#955426',ink,1.2);
    oval(0,0,22,17*T,grad(-22,0,22,0,...gold),ink,1);
    dome(0,-3,19,gold,24);
    c.beginPath();c.ellipse(0,-4,18,10*T,0,.18,PI-.18);paint(null,'#b16b28',1.7);
    oval(0,-27,5,4,'#aa692c',ink,1);oval(0,-30,4.2,3.7,'#ffc952',ink,.9);
    oval(-5,-20,3,2,'#fff8c4');
    line([[11,-6],[20,0],[22,-14]],ink,2);
    oval(22,-15,4.6,4.6,'#de6542',ink,1);
    if(rang>0&&rang<1)for(let n of [-1,1])for(let f=0;f<3;f++)line([[n*(19+f*4),-27+f*7],[n*(23+f*5),-33+f*8]],'#d38223',2.4);
    c.restore();
  }
  function spring(p,act){
    const h=p.h*56,d=p.d;
    const [x,y]=pos(0,0,h+18);
    const lift=act>0&&act<.65?sin(act/.65*PI)*12:0;
    oval(x,y,19,18*T,'#80563d',ink);
    const coil=range(84,t=>[x+sin(t*tau*3.2)*13,y-t*(15+lift)+cos(t*tau*3.2)*T*11]);
    line(coil,'#874936',4.8);line(coil,'#ffd274',2.9);
    oval(x,y-15-lift,17,17*T,'#a13c29',ink,1);
    oval(x,y-18-lift,17,17*T,'#e97449',ink,1.25);
    const up=y-18-lift;
    line([[x-7,up+2],[x,up-4],[x+7,up+2]],'#fff7ce',3);
    for(const n of [-1,1])line([local(32*n,-13,h+16,d),local(32*n,13,h+16,d)],'#ac5533',3.6);
  }
  function gate(p,open){
    const d=p.d,h=p.h*56;
    const pts=[-1,1].map(n=>local(0,28*n,h+24,d)).sort((a,b)=>a[1]-b[1]);
    function post([x,y]){
      line([[x,y],[x,y-26]],ink,10);line([[x,y],[x,y-26]],'#bf8247',7);
      oval(x,y-26,6,6,open?'#67ae74':'#f5774b',ink,1.2);
      oval(x-1.3,y-28,2,1.6,'#fff0b2');
    }
    const a=pts[0],b=pts[1],u=Number(open);
    post(a);
    const bar=t=>[a[0]+(b[0]-a[0])*(1-u*.94)*t,a[1]-16+((b[1]-a[1])*(1-u)-43*u)*t];
    line([bar(0),bar(1)],ink,11);
    line([bar(0),bar(1)],'#fff0b4',8);
    for(let i=0;i<3;i++)line([bar(i/3),bar(i/3+.14)],u?'#58a177':'#cd543b',7.6);
    post(b);
  }
  // Each crossing is two independent channels. The green stringers mark the upper one.
  function deck(p){
    const d=p.d;
    rail({...p,h:1},d);
    for(const v of [-27,27]){
      const pt=u=>local(u,v,80,d);
      line([pt(-48),pt(48)],'#345744',8);
      line([pt(-48),pt(48)],'#5b9982',5);
      line([pt(-46),pt(39)],'#bde2b2',1.2);
      for(const u of [-37,37])bolt(...pt(u),3.4);
    }
  }
  function bridge(p){
    rail(p,1-p.d);
    oval(0,-15*V,33,30*T,'#6b402b56');
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=36*a,z=36*b;
      cylinder(x,z,1,6,55,green);
      cylinder(x,z,12,7,6,gold);
    }
    deck(p);
  }
  function pad(p,active){
    const h=p.h*56,d=p.d;
    const pt=(u,v,y=20)=>local(u,v,h+y,d);
    for(const n of [-1,1]){
      const [x,y]=pt(0,27*n,25);
      oval(x,y,8,8*T,active?'#71b26d':'#926697','#583e50',1.2);
      oval(x,y-1,4,4*T,active?'#e2f697':'#ffe5ee');
    }
    const corners=y=>[pt(-20,0,y),pt(0,-19,y),pt(20,0,y),pt(0,19,y)];
    line(corners(16),'#68425a',2,'#69445a');
    line(corners(active?17:21),active?jade:'#643e56',1.3,active?'#71a65e':'#ae70a6');
    line([pt(-9,0),pt(0,-9),pt(9,0),pt(0,9),pt(-9,0)],'#fff5cd',3.2);
    if(active){const [x,y]=pt(0,0,22);oval(x,y,6,6*T,'#fff8b2')}
  }
  function bowl(p){
    const h=p.h*56,x=0,y=-h*V;
    c.save();c.translate(x,y);
    cylinder(0,0,0,24,6,wood);
    c.beginPath();c.ellipse(0,-23*V,39,39*T,0,PI,tau);
    c.bezierCurveTo(35,39*T,15,32*T,0,32*T);
    c.bezierCurveTo(-15,32*T,-35,39*T,-39,-23*V);
    paint(grad(-39,0,39,0,...green),ink,1.4);
    oval(0,-23*V,39,39*T,grad(-39,0,39,0,'#90b697','#c1dfb4','#6fac90'),ink,1.45);
    oval(0,-23*V,32,32*T,grad(0,-44,0,18,'#23443e','#377465','#5aa185'),jade,1.7);
    oval(0,-19*V,24,24*T,'#315c50','#417466',1.3);
    c.beginPath();c.ellipse(0,-23*V,36,36*T,0,.1,2.7);paint(null,'#edf2b8',1.6);
    line([[21,-23*V-25*T],[21,-23*V-25*T-44]],ink,3.5);
    const y0=-23*V-25*T-44;
    line([[21,y0+4],[45,y0+9],[39,y0+16],[45,y0+25],[21,y0+21]],jade,1,'#598d74');
    line([[26,y0+13],[30,y0+17],[37,y0+11]],'#fff8db',2.8);
    oval(21,y0,3.6,3.6,'#f6c963',ink,1);
    c.restore();
  }
  function ball(x,y,k,r=21,spin=0){
    const red=k==='R',stroke=red?'#963f28':'#285877';
    c.save();c.translate(x,y);c.scale(r/20,r/20);
    const colors=red?['#ffb785','#ff7959','#ed4935','#b72d24','#fd8251']:['#a8ecf7','#4dbddb','#2a87c6','#24559c','#55b7ce'];
    oval(0,0,20,20,radial(-5,-6,27,...colors),stroke,1.35);
    c.save();c.beginPath();c.arc(0,0,19.2,0,tau);c.clip();c.rotate(spin-.6);
    c.beginPath();c.moveTo(-20,-5);c.bezierCurveTo(-9,1,9,-12,20,-1);
    c.bezierCurveTo(7,-5,-5,13,-20,-5);paint(red?'#ffc780ac':'#aff6e2b8');
    c.restore();
    c.beginPath();c.ellipse(0,.2,17.8,17.8,0,.35,2);paint(null,red?'#ffb267':'#88ddff',1.6);
    c.beginPath();c.ellipse(-7,-9,6.2,3.7,-.6,0,tau);paint('#fffaf0');
    oval(2,-13,2.2,2.2,'#fffdf4');
    oval(11,7,1.3,1.3,'#ffebce');
    c.restore();
  }
  function part(p,act=0,plane=-1){
    if(p.h)socket(1);
    const h=p.h*56;
    if(p.k==='O'){
      for(let i=0;i<=9;i+=3)top(0,0,i,71,71,14,i===9?'#b4b2a1':'#988876','#867866',1.2);
      for(const s of [-1,1])line([pos(-15,15*s,10),pos(15,-15*s,10)],'#827762',6);
    }else if(p.k==='Y'){
      if(plane===-1)bridge(p);
      else{
        if(plane)deck(p);else rail(p,1-p.d);
        // Retain the four brass corner posts so a cutaway is still
        // distinguishable from an ordinary straight rail.
        for(const x of [-37,37])for(const z of [-37,37]){
          const pt=pos(x,z,plane*56+18);
          oval(...pt,7,7*T,jade,ink,1);
          bolt(...pt,4.6);
        }
      }
    }
    else if(p.k==='F')bowl(p);
    else if(p.k==='R'||p.k==='U'){
      cylinder(0,0,h,36,13,wood);
      rail(p,p.d,.5,1);
      cylinder(0,0,h+11,32,8,wood);
      oval(0,-(h+19)*V,28,28*T,p.k==='R'?'#b74a32':'#2c6d93',ink,1.2);
      oval(0,-(h+19)*V,25,25*T,'#844834','#f5bd71',1.6);arrow(p.d,h+18);
    }else{
      if(p.k==='H'){
        const d=p.d;
        cylinder(dx[d]*35,dz[d]*35,0,17,42,green);
        cylinder(dx[d]*35,dz[d]*35,35,18,6,gold);
      }
      rail(p);
      if(p.k==='X'){
        rail(p,1,0,.27);rail(p,1,.73,1);
        top(0,0,h+24,43,65,0,'#ebb478');
        for(let i=0;i<4;i++)bolt(...local(27,27,h+24,i),4);
      }
      if(p.k==='D')pad(p,act);
      if(p.k==='B')bell(p,act);
      if(p.k==='G')gate(p,act);
      if(p.k==='J')spring(p,act);
    }
  }
  function camera(angle,topView){return [angle*PI/2+(topView?0:.29),topView?1.408:.92]}
  function scene(canvas){
    const ctx=canvas.getContext('2d');
    let W,Z,b,ratio,yaw,pitch,origin,unit,floor,points,byIndex,texture,cache,staticLayer,staticTracks,traceLayer,traceRoutes;
    let layer=-1;
    function faint(p,i){
      return layer!==-1&&!(p&&'YHO'.includes(p.k))&&(p?.h??b.high[i])!==layer;
    }
    function setup(board,angle,topView,orbit=null){
      b=board;W=canvas.clientWidth;Z=canvas.clientHeight;
      if(W<1||Z<1)return;
      ratio=orbit?1:Math.min(2.5,Math.max(1.25,devicePixelRatio));
      canvas.width=Math.round(W*ratio);canvas.height=Math.round(Z*ratio);
      [yaw,pitch]=orbit||camera(angle,topView);
      view(yaw,pitch);
      const w=Math.abs(C)*(b.w*100+27)+Math.abs(S)*(b.n*100+27);
      const h=(Math.abs(C)*(b.n*100+27)+Math.abs(S)*(b.w*100+27))*T;
      unit=Math.min((W-6)/(w+16),(Z-6)/(h+94*V+40));
      origin=[W*.5,Z*.5+unit*26*V];
      quality=unit*ratio;
      staticLayer=staticTracks=traceLayer=traceRoutes=null;
      floor??=document.createElement('canvas');floor.width=canvas.width;floor.height=canvas.height;
      c=floor.getContext('2d');layout();base(b);
      texture=orbit?null:paper(W,Z,31);cache=new Map();
      points=Array.from({length:b.w*b.n},(_,i)=>{
        const x=(i%b.w-b.w/2+.5)*100,z=(Math.floor(i/b.w)-b.n/2+.5)*100;
        return {i,xy:pos(x,z),x,z};
      });
      byIndex=points.slice();points.sort((a,b)=>a.xy[1]-b.xy[1]);
    }
    function layout(){
      c.setTransform(unit*ratio,0,0,unit*ratio,origin[0]*ratio,origin[1]*ratio);
      c.lineCap='round';c.lineJoin='round';
    }
    function center(i,a,p=a[i]){
      const pt=byIndex[i];
      const h=(p?.k==='H'||(p?.k==='Y'&&layer<0)?28:(p?.k==='Y'?layer:p?.h??b.high[i])*56)+(p?14:0);
      return [origin[0]+unit*pt.xy[0],origin[1]+unit*(pt.xy[1]-h*V)];
    }
    function pick(x,y,a){
      view(yaw,pitch);
      let dist=Infinity,id=-1;
      for(const {i} of points){
        const [u,v]=center(i,a),xx=(x-u)/unit,zz=(y-v)/unit/T;
        const s=Math.max(Math.abs(C*xx+S*zz),Math.abs(-S*xx+C*zz));
        const weight=s+(faint(a[i],i)?25:0);
        if(s<55&&weight<dist){id=i;dist=weight}
      }
      return id;
    }
    function sprite(p){
      const key=p.k+p.d+p.h+Number(p.f)+(p.k==='Y'?layer:'');
      const quality=Math.min(4,Math.max(1.4,unit*ratio));
      if(!cache.has(key)){
        const img=document.createElement('canvas'),old=c;
        img.width=Math.ceil(158*quality);img.height=Math.ceil(215*quality);
        c=img.getContext('2d');c.scale(quality,quality);c.translate(79,139);
        c.lineJoin='round';c.lineCap='round';
        part(p,0,layer);cache.set(key,img);c=old;
      }
      const img=cache.get(key);c.drawImage(img,-79,-139,img.width/quality,img.height/quality);
    }
    // Cutaway overlay. Curves, ramp heights and spring arcs sample the same
    // geometry as the moving marbles, even where the deck hides a lower track.
    function paths(routes,a){
      const segments=[],arrows=[],tags=[],breaks=[];
      for(const o of routes){
        const red=o.k==='R',color=red?'#ba4028':'#225f9e';
        const point=t=>{
          const m=Marble.position(b,a,o,t+o.start);
          const x=(m.x-b.w/2+.5)*100,z=(m.z-b.n/2+.5)*100;
          return pos(x,z,22+m.h*56+m.lift*100);
        };
        o.nodes.forEach((node,j)=>{
          if(layer>=0&&node.k!=='H'&&node.h!==layer)return;
          const finish=node.k==='F',s=j?j-.5:0,e=finish?j:j+.5;
          const pts=range(14,f=>point(s+f*(e-s)));
          const height=node.skip?2:node.h;
          segments.push({pts,height,color,red});
          if(!finish&&!node.skip&&node.k!=='J'){
            const [x,y]=point(j+.32),q=point(j+.24);
            arrows.push({x,y,angle:Math.atan2(y-q[1],x-q[0]),color});
          }
          if(['G','B','D','F'].includes(node.k))tags.push({xy:point(j),beat:j+o.start,color,red});
        });
        if(o.mismatch&&(layer<0||layer===o.mismatch.h)){
          const {i,from,h}=o.mismatch,{x,z}=byIndex[i];
          breaks.push(pos(x+50*dx[from],z+50*dz[from],22+h*56));
        }
      }
      c.save();
      const w=Math.min(9,Math.max(4,2.9/unit));
      for(const {pts,red,color} of segments.sort((a,b)=>a.height-b.height)){
        line(pts,'#fff7dacc',w+4);
        if(!red)c.setLineDash([12,9]);
        line(pts,color,w);
        c.setLineDash([]);
      }
      for(const {x,y,angle,color} of arrows){
        c.save();c.translate(x,y);c.rotate(angle);
        line([[-8,-8],[2,0],[-8,8]],'#fff9df',w+3);
        line([[-8,-8],[2,0],[-8,8]],color,w*.84);c.restore();
      }
      const radius=Math.max(12,Math.min(24,8.5/unit));
      for(const {xy:[x,y],color,beat} of tags){
        oval(x,y,radius,radius,color,'#fff7de',2);
        c.font='bold '+radius*1.18+'px sans-serif';c.textAlign='center';
        c.fillStyle='#fffdf5';c.fillText(beat,x,y+.4*radius);
      }
      for(const [x,y] of breaks){
        const r=radius*.74;
        oval(x,y,r,r,'#a64228','#fff8df',2.6);
        for(const d of [-1,1])line([[x-r*.4,y-d*r*.4],[x+r*.4,y+d*r*.4]],'#fff9de',r*.27);
      }
      c.restore();
    }
    function celebrate(balls,t){
      c.save();
      c.globalAlpha=Math.min(1,4*(1-t));
      const colors=['#de7547','#659b77','#efb535','#6b99ac','#f6cf62'];
      for(const m of balls){
        const {x,z}=byIndex[m.i];
        for(let j=0;j<17;j++){
          const theta=j*2.4,spread=30+(48+j%4*11)*t;
          const up=25+(285+j%5*37)*t-410*t*t;
          if(up<10)continue;
          const [u,v]=pos(x+cos(theta)*spread,z+sin(theta)*spread,m.h*56+up);
          c.save();c.translate(u,v);c.rotate(theta+6*t);
          c.scale(.2+.8*Math.abs(sin(theta+t*9)),1);
          line([[-3,-6],[3,-6],[3,6],[-3,6]],'#81542a80',.9,colors[j%5]);
          c.restore();
        }
      }
      c.restore();
    }
    function render({a,trial,routes,celebration,time=0,hint,hover=-1,preview,error=-1,guide=-1,focus=-1,flash,delay=0,plane=-1}){
      if(!floor)return;
      if(layer!==plane){layer=plane;staticTracks=traceRoutes=null}
      c=ctx;view(yaw,pitch);
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
      const events=trial?.events.filter(e=>e.t<=time)||[],rings=events.filter(e=>e.k==='B');
      const sync=events.filter(e=>e.k==='D').some((e,j,hits)=>j&&hits[j-1].t===e.t);
      const since=time-(rings.at(-1)?.t??-10);
      const open=Math.max(0,Math.min(1,since*4,(3.6-since)*4));
      // During playback the wooden base and rails do not move. Composite those
      // once at display resolution and redraw only mechanisms and marbles.
      const reuse=trial&&staticLayer&&a===staticTracks;
      c.drawImage(reuse?staticLayer:floor,0,0);layout();
      if(!reuse){
        for(const {i,xy} of points){
          const p=a[i];
          if((!p&&!b.high[i])||faint(p,i))continue;
          const y=p?.h?10:4;
          shadow(xy[0]-y*.55,xy[1]+y,p?.k==='O'?52:64,p?.k==='O'?38:54,p?.h ? .25 : .29);
        }
        for(const {i,xy} of points){
          c.save();c.translate(...xy);
          const p=a[i],style=i===error?'error':i===hint?.i?'hint':i===guide?'guide':i===focus?'focus':i===hover?'hover':'';
          if(faint(p,i))c.globalAlpha=.22;
          if(!p)socket(b.high[i],trial?'':style);
          if(p){
            sprite(trial&&'GBJD'.includes(p.k)?{...p,k:'I'}:p);
          }
          c.globalAlpha=1;
          const ghost=hint?.i===i?hint.p:i===hover?preview:null;
          if(ghost){
            if(p)top(0,0,22+p.h*56,88,88,12,'#fff6d8cc');
            c.globalAlpha=hint?.i===i ? .8 : .55;sprite(ghost);c.globalAlpha=1;
          }
          if(!trial&&(style==='error'||style==='hint'||style==='focus'||(style==='hover'&&p))){
            c.setLineDash([6,4]);
            top(0,0,20+(p?.h??b.high[i])*56,91,91,15,null,i===error?'#bc4330':i===focus?'#336697':jade,2.8);c.setLineDash([]);
          }
          if(p&&!p.f&&b.gears&&!trial){
            const [x,y]=pos(-28,-25,39+p.h*56);
            oval(x,y,18,18,'#216461','#fff6da',2.6);
            c.fillStyle='#fffbdf';c.font='bold 24px sans-serif';c.textAlign='center';
            c.fillText('ABCDE'[b.gears.indexOf(i)],x,y+8);
          }
          if(p&&!p.f&&!b.free&&!trial&&!ghost&&!faint(p,i)){
            const q=pos(-34,-34,5+p.h*56);
            oval(...q,9,9,jade,'#fff3d3',1);
            c.beginPath();c.arc(...q,4,.1,PI*1.72);paint(null,'#fff3d3',1.25);
            line([[q[0],q[1]-4],[q[0]+3,q[1]-3],[q[0]+2,q[1]-6]],'#fff3d3',1.05);
          }
          c.restore();
        }
        if(trial&&texture){
          staticLayer??=document.createElement('canvas');
          staticLayer.width=canvas.width;staticLayer.height=canvas.height;
          staticLayer.getContext('2d').drawImage(canvas,0,0);
          staticTracks=a;
        }
      }
      if(trial)for(const {i,xy} of points){
        const p=a[i];
        if(!p||!'GBJD'.includes(p.k))continue;
        const e=events.find(ev=>ev.i===i&&time-ev.t<1);
        const age=e?time-e.t:0;
        c.save();c.translate(...xy);
        if(faint(p,i))c.globalAlpha=.22;
        if(p.k==='G')gate(p,open);
        if(p.k==='B')bell(p,age);
        if(p.k==='J')spring(p,age);
        if(p.k==='D')pad(p,sync||!!e);
        c.restore();
      }
      if(trial&&error>=0){
        c.save();c.translate(...byIndex[error].xy);c.setLineDash([7,4]);
        top(0,0,16+(a[error]?.h??b.high[error])*56,91,91,14,'#ce48351c','#bf402c',3);
        c.restore();
      }
      // The projected paths are stationary until the layout, delay or camera changes.
      if(routes&&texture){
        if(traceRoutes!==routes){
          traceLayer??=document.createElement('canvas');
          traceLayer.width=canvas.width;traceLayer.height=canvas.height;
          c=traceLayer.getContext('2d');layout();paths(routes,a);c=ctx;
          traceRoutes=routes;
        }
        c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(traceLayer,0,0);c.restore();
      }else if(routes)paths(routes,a);
      const balls=trial?trial.balls.map(o=>({...Marble.position(b,a,o,time),k:o.k,start:o.start})):
        points.filter(({i})=>a[i]&&'RU'.includes(a[i].k)).map(({i})=>({i,x:i%b.w,z:Math.floor(i/b.w),h:a[i].h,k:a[i].k,lift:0,start:a[i].k==='R'?0:delay}));
      balls.sort((a,b)=>a.h+a.lift-b.h-b.lift);
      // Marbles on the lower lane pass behind the bridge.
      for(const m of balls){
        c.save();
        if(layer>=0&&m.h!==layer&&a[m.i]?.k!=='H')c.globalAlpha=.25;
        const x=(m.x-b.w/2+.5)*100,z=(m.z-b.n/2+.5)*100,y=m.h*56;
        const [u,v]=pos(x,z,y+17),[bx,by]=pos(x,z,y+36+m.lift*100);
        shadow(u-1,v+3,29,21*T,m.lift>.1?.23:.54);
        const roll=Math.min(time-m.start,(trial?.balls.find(o=>o.k===m.k)?.nodes.length??1)-1);
        ball(bx,by,m.k,21.5,Math.max(0,roll)*3.8);
        if(layer===-1&&a[m.i]?.k==='Y'&&!m.h&&!m.lift){
          c.save();c.translate(...byIndex[m.i].xy);c.globalAlpha=.74;deck(a[m.i]);c.restore();
        }
        if(m.k==='U'&&time<m.start){
          oval(bx+18,by-21,12,12,'#285c7b','#fff6d3',1.5);
          c.fillStyle='#fff9dc';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText(Math.ceil(m.start-time),bx+18,by-15);
        }
        c.restore();
      }
      if(flash){
        const {t,ok}=flash;
        for(const i of flash.indices){
          const q=byIndex[i],h=a[i]?.k==='Y'?Math.max(0,layer):a[i]?.h??0;
          if(q)for(let j=0;j<9;j++){
            const ang=j*2.4,k=31+t*26;
            const x=q.xy[0]+k*cos(ang),y=q.xy[1]-h*56*V+k*sin(ang)*T-t*16;
            c.globalAlpha=1-t;line([[x,y],[x+7*cos(ang),y+7*sin(ang)]],ok?(j%2?'#cd7d1c':jade):'#bc4929',2.5);
          }
        }
        c.globalAlpha=1;
      }
      if(celebration)celebrate(balls,celebration.t);
      if(!texture)return;
      c.save();c.globalCompositeOperation='source-atop';
      c.setTransform(1,0,0,1,0,0);c.fillStyle=texture;c.fillRect(0,0,canvas.width,canvas.height);c.restore();
    }
    return {setup,render,pick,center};
  }
  function icon(canvas,k,h=0){
    c=canvas.getContext('2d');c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);view(.31,.85);
    const u=canvas.width/(k==='L'?145:132);
    c.setTransform(u,0,0,u,canvas.width/2,canvas.height*.58+h*24*u);
    c.lineCap='round';c.lineJoin='round';shadow(0,6,60,43);
    if(k==='logo'){
      line([[-59,14],[-27,10],[-6,2]],'#bd7443',4);line([[-50,-7],[-13,-12]],'#e59a4a',4);
      ball(14,-7,'R',40);
    }else{
      if(k==='L')c.translate(-20,16);
      if(k==='H')c.translate(0,17);
      if(k==='Y'){c.translate(0,18);c.scale(.8,.8)}
      if(k==='B'||k==='F')c.translate(0,9);
      part(Marble.tile(k,k==='H'?2:k==='L'?3:0,h));
      if('RU'.includes(k))ball(0,-(36+h*56)*V,k);
    }
  }
  function medal(canvas,grade){
    const ctx=canvas.getContext('2d');
    c=ctx;c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
    const s=canvas.width/100;
    c.setTransform(s,0,0,s,50*s,44*s);c.lineJoin='round';
    const prize=grade==='S',second=grade==='A',color=prize?'#975c19':second?'#326b5a':'#6f6253';
    for(const n of [-1,1]){
      const pts=[[4,19],[24,14],[35,47],[23,43],[15,53]].map(([x,y])=>[x*n,y]);
      line(pts,'#734d38',1.6,prize?'#d45d3b':second?'#4e8774':'#6487a4');
      line([[n*14,25],[n*22,43]],'#fff0bb',2);
    }
    const palette=prize?['#ffefaa','#f9bf53','#d88c32']:second?['#fff5c9','#d5e2bd','#98b9a4']:['#f5dfc0','#d7bf98','#b79775'];
    const rim=range(96,(_,j)=>{
      const a=tau*j/96,r=39+1.7*cos(a*16);
      return [cos(a)*r,sin(a)*r];
    });
    line(rim,color,1.5,grad(-15,-30,14,40,...palette));
    oval(0,0,32,32,null,'#fff9d6',2.5);
    oval(0,0,29,29,'#fffae6',color,1.2);
    c.textAlign='center';c.fillStyle=color;c.font='bold 37px Georgia,serif';c.fillText(grade,0,11);
    for(const n of [-1,0,1])oval(9*n,18-Math.abs(n)*1.8,n?1.6:2.2,n?1.6:2.2,color);
  }
  return {scene,icon,camera,medal};
})();
