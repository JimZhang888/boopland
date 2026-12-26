/* Orthographic planet renderer. All geography is anchored to world points.
   The far side is clipped to the curved limb before painting the near side. */
const OrbitArt = (() => {
  'use strict';
  const {TAU,BALL,CUP,seed,point,dot,arc,unit,add,mul,cross,clamp,frame,pose}=Orbit;
  const {sin,cos,sqrt,atan2,PI,hypot,abs,min,max}=Math;
  const themes=[
    ['#a3c27c','#c4d981','#e4eb99','#6f9455','#8baf5b','#d7dc73','#658748','#8b693c'],
    ['#b5c981','#d4df8b','#f1ea9e','#849754','#e99990','#ffd6c7','#ca7d76','#976438'],
    ['#82b992','#b9d98d','#d1ec9c','#518668','#579b72','#a8ca72','#497f5f','#886542'],
    ['#9cc5c4','#c0deca','#e4f2e0','#6e9796','#6eaca4','#e4f4ee','#598997','#83684d'],
    ['#d8ab66','#e6cd7f','#f5df95','#b18747','#e58445','#ffd377','#b56643','#885639']
  ];
  let c,f,w,t,cover=false;
  const color=(fill,line,width)=>{
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  };
  function oval(x,y,a,b,fill,line,width=.006,angle=0) {
    c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);color(fill,line,width);
  }
  function line(x,y,X,Y,ink,width) {
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);color(null,ink,width);
  }
  function curve(x,y,a,b,X,Y,ink,width) {
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,X,Y);color(null,ink,width);
  }
  function radial(x,y,r,colors) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function grad(x,y,u,v,colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  const polar=(p,r=1)=>[r*dot(f[0],p),-r*dot(f[1],p),dot(f[2],p)];
  const screen=(p,lift=0)=>polar(p,1+w.height(p)+lift);
  const around=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n*TAU));
  function ring(p,r,n=44) {
    const [x,y]=frame(p);
    return around(n,a=>arc(p,add(mul(x,cos(a)),y,sin(a)),r));
  }
  function outline(points,fill,ink,width=.005) {
    let start=-1;
    for(let i=0;i<points.length;i++)if(dot(f[2],points[i])>=0){start=i;break}
    if(start<0)return;
    c.beginPath();
    let last=screen(points[start]),hidden=false;
    c.moveTo(last[0],last[1]);
    for(let j=1;j<=points.length;j++) {
      const p=points[(j+start)%points.length];
      if(dot(f[2],p)<0){hidden=true;continue}
      const next=screen(p);
      if(hidden) {
        const a=atan2(last[1],last[0]),b=atan2(next[1],next[0]);
        c.arc(0,0,1.003,a,b,sin(b-a)<0);hidden=false;
      }
      c.lineTo(next[0],next[1]);last=next;
    }
    c.closePath();color(fill,ink,width);
  }
  function detail(p,ink,width) {
    c.beginPath();let draw=false;
    for (const pt of p) {
      const [x,y,z]=screen(pt);
      if(z<0){draw=false;continue}
      if(draw)c.lineTo(x,y);else c.moveTo(x,y);
      draw=true;
    }
    color(null,ink,width);
  }
  function coursePath(world,extra) {
    const {d,center,width}=world;
    const band=[];
    for(const side of [-1,1]){
      for(let i=0;i<48;i++) {
        const x=d*side*(1-i/24);
        band.push(point(x,center(x)+side*(width(x)+extra)));
      }
      const radius=width(-side*d)+extra;
      for(let i=0;i<25;i++) {
        const a=PI*i/25;
        band.push(point(-side*(d+sin(a)*radius),side*cos(a)*radius));
      }
    }
    return band;
  }
  function decorate(world,index,side) {
    const rand=seed(50000+index*8191+side);
    world.bands=[.055,.026,0].map(v=>coursePath(world,v));
    world.stripes=[];
    const step=.164;
    for(let i=-11;i<=10;i+=2){
      const pts=[];
      for(const s of [-1,1])for(let j=-10;j<=10;j++){
        const y=s*j*.065;
        pts.push(point(step*(i+s*.5)+.08*y,y+world.center(step*i)));
      }
      world.stripes.push(pts);
    }
    world.tufts=[];
    for(let i=0;i<1460;i++){
      const x=rand()*TAU-PI,y=Math.asin(rand()*2-1),p=point(x,y),m=world.material(p);
      if(m==='water'||m==='ice'||(m==='grass'&&rand()>.42))continue;
      world.tufts.push({p,k:rand(),s:rand()*.015+.009,m});
    }
    for(const a of world.patches) {
      a.loops=[1.04,1,.964,.89].map(v=>around(86,j=>a.at(j,v)));
      a.marks=[];
      for(let i=0;i<(a.type==='sand'?80:32)*a.h*5;i++) {
        const angle=TAU*rand(),r=sqrt(rand())*.81;
        a.marks.push({p:a.at(angle,r),d:rand()});
      }
    }
    for(const o of world.objects)o.shadow=ring(o.p,o.r*(o.kind==='tree'?1.08:1.19),26);
    world.hills.forEach(m=>m.lines=[1.08,.85,.61,.37].map(r=>ring(m.p,r*m.r,52)));
    world.tee=[ring(world.start,.145),ring(world.start,.125)];
    world.green=[ring(world.end,.301),ring(world.end,.281),ring(world.end,.25)];
    return world;
  }
  function terrain() {
    const [rough,fair,light,stroke]=t;
    oval(0,0,1,1,rough);
    c.save();c.clip();
    for(const {p,k,s,m} of w.tufts) {
      const [x,y,z]=screen(p);if(z<0||k<.41||m!=='rough')continue;
      oval(x,y,s*5,s*5*z,k>.69?'#fff0a714':'#466e4410',null,0,atan2(y,x)+1.57);
    }
    outline(w.bands[0],'#567c3824');
    outline(w.bands[1],light+'97');
    outline(w.bands[2],fair,stroke+'99',.0048);
    if(w.bands[2].some(p=>dot(f[2],p)>0)) {
      c.save();c.clip();
      for(const stripe of w.stripes)outline(stripe,light+'51');
      c.restore();
    }
    for(const h of w.hills) {
      const [x,y,z]=polar(h.p),a=atan2(y,x);
      if(z<-.1)continue;
      c.save();c.translate(x,y);c.rotate(a);
      c.scale(max(.48,z),1);c.rotate(-a);
      oval(.015,.04,h.r*1.46,h.r*1.46,radial(.015,.04,h.r*1.45,['#647638b3','#6d864ada','#5e752b00']));
      oval(-.044,-.067,h.r,h.r,radial(-.044,-.067,h.r,['#fdffb6','#dce68acb','#dae68300']));
      c.restore();
      for(const l of h.lines)outline(l,null,'#687d3a73',.0054);
    }
    outline(w.tee[0],'#f5efa45c',stroke+'80');
    outline(w.tee[1],light+'97');
    outline(w.green[0],stroke+'40');outline(w.green[1],light+'ba');
    c.setLineDash([.022,.022]);outline(w.green[2],null,'#fffaddb3',.008);c.setLineDash([]);
    for(const a of w.patches) {
      if(dot(f[2],a.p)<-max(a.w,a.h)*1.16)continue;
      const ice=a.type==='ice',sand=a.type==='sand';
      const [x,y]=polar(a.p),r=Math.max(a.w,a.h);
      const palette=sand?['#ffe9ae','#f7d994','#eac18a']:ice?['#defaff','#ade2ef','#91cbe6']:['#93ded8','#6ec2c9','#57a2b3'];
      outline(a.loops[0],'#fff3bb96',stroke+'95',.004);
      outline(a.loops[1],sand?'#c6975a':ice?'#6aa1ba':'#67a098',sand?'#a77643':'#538277',.0058);
      outline(a.loops[2],grad(x-r*.2,y+r,x,y-r,palette));
      if(!sand)outline(a.loops[3],null,'#ffffff72',.004);
      for(const q of a.marks) {
        const [u,v,z]=screen(q.p);if(z<=.03)continue;
        const k=q.d;
        if(sand) {
          oval(u,v,.004+k*.0025,.0045*z,k>.6?'#fff4c9':'#b781495c');
          if(k>.91)curve(u-.041,v,u,v+.008,u+.028,v,'#cb995677',.004);
        }else if(ice) {
          const l=(.04+k*.05)*z;
          line(u-l,v+l,u+l,v-l,k<.51?'#f7ffff85':'#effeffc4',k<.51?.024:.006);
        }else {
          const l=.022+k*.031;
          curve(u-l,v,u,v+.013*z,u+l,v,k>.25?'#e7fff9be':'#418e9e71',.0063);
        }
      }
    }
    for(const {p,k,s,m} of w.tufts){
      if(m==='sand')continue;
      const [x,y,z]=screen(p);
      if(z<.04)continue;
      if(m==='grass'||k<.43) {
        oval(x,y,s*.67,s*.29,k>.4?'#fff2aa67':'#70894044',null,0,k-.5);continue;
      }
      const dx=x*.7,dy=y*.7-.38;
      line(x,y,x+(dx-.57)*s,y+(dy-.34)*s,stroke+'ba',.005);
      line(x,y,x+(dx+.27)*s,y+(dy-.54)*s,stroke+'bb',.0054);
      if(k>.74) {
        line(x+s*.3,y,x+(dx+1)*s,y+dy*s,light,.0062);
        if(k>.93){
          const u=x+s*dx,v=y+s*(dy-.9);
          for(let j=0;j<5;j++)oval(u+.011*cos(j*1.257),v+.011*sin(j*1.257),.0087,.0087,'#ffffe6');
          oval(u,v,.008,.008,'#edaa49');
        }
      }
    }
    const shade=c.createRadialGradient(-.21,-.32,.14,-.075,-.097,1.135);
    [[0,'#ffffd530'],[.51,'#faf4ae0b'],[.73,'#446d5e13'],[.88,'#24584838'],[1,'#33535592']].forEach(([a,b])=>shade.addColorStop(a,b));
    oval(0,0,1,1,shade);
    for(const o of w.objects){
      outline(o.shadow,'#384e3942');
      const [x,y,z]=screen(o.p);if(z<.03)continue;
      oval(x+.022,y+.023,o.r*1.16,o.r*.89*z,'#42503233',null,0,atan2(y,x)+1.571);
    }
    c.restore();
    oval(0,0,1,1,null,'#526944',.008);
    oval(-.003,.002,.99,.996,null,'#53634287',.0027);
  }
  function scallop(x,y,r,s,fill,stroke,v) {
    c.beginPath();
    for(let i=0;i<62;i++) {
      const a=i*TAU/62,b=1+.07*sin(5*a+v)+.045*cos(a*9+v)+.036*sin(14*a);
      const X=x+cos(a)*r*b,Y=y+sin(a)*s*b;
      i?c.lineTo(X,Y):c.moveTo(X,Y);
    }
    c.closePath();color(fill,stroke,.05);
  }
  function tree(o,z) {
    const v=o.variant*7,[,,, ,base,lit,shade,bark]=t;
    const h=1.04*sqrt(max(0,1-z*z));
    line(0,.11,0,-h,bark,.32);
    line(-.041,-.04,-.041,-h,'#e1af71',.112);
    line(0,-h*.42,.45,-h*.85,bark,.11);
    if(w.theme===3||w.theme===2&&v>2){
      for(let i=0;i<3;i++){
        const y=-(.63+i*.58)*h,r=(1-i*.195),d=r*(.98+.44*h);
        c.beginPath();c.moveTo(-r,y+.19);
        c.quadraticCurveTo(-.55*r,y-.16,-.1*r,y-d);
        c.quadraticCurveTo(0,y-d-.25,.13*r,y-d+.04);
        c.quadraticCurveTo(.58*r,y-.16,r,y+.19);
        c.quadraticCurveTo(r*.94,y+.48,r*.64,y+.33);
        c.quadraticCurveTo(r*.5,y+.64,.15*r,y+.44);
        c.quadraticCurveTo(-.05*r,y+.71,-.33*r,y+.44);
        c.quadraticCurveTo(-.58*r,y+.62,-.74*r,y+.37);
        c.quadraticCurveTo(-r,y+.44,-r,y+.19);
        color(grad(0,y-d,0,y+.61,[lit,base,shade]),'#455f50',.057);
        if(w.theme===3)curve(-.67*r,y-.09,0,y+.34,.62*r,y-.16,'#f2fff6',.158);
        for(let j=-2;j<=2;j++)line(j*.19*r,y-.33+abs(j)*.07,j*.24*r,y-.17+abs(j)*.062,shade,.046);
      }
    }else {
      c.translate(0,-h*1.21);
      scallop(0,0,.967,.94,radial(-.29,-.48,1.58,[lit,base,shade]),shade,v);
      scallop(-.15,-.26,.82,.73,lit+'50',null,v+1);
      for(let j=0;j<19;j++) {
        const a=2.39996*j+v,r=.81*sqrt(j/19);
        const x=r*cos(a),y=r*sin(a);
        curve(x-.089,y,x-.018,y+.149,x+.085,y-.035,j%3===1?shade+'88':lit+'eb',.051);
        if(j%7===0)oval(x+.083,y-.075,.083,.073,w.theme===0?'#ffe78c':'#fff1bfac');
      }
      curve(-.61,-.39,-.46,-.69,-.23,-.62,'#fff9bd8c',.083);
    }
  }
  function rock() {
    c.beginPath();c.moveTo(-.97,.26);c.lineTo(-.66,-.56);c.lineTo(-.12,-.97);
    c.lineTo(.59,-.73);c.lineTo(.96,-.04);c.lineTo(.72,.68);
    c.lineTo(-.09,.91);c.lineTo(-.77,.54);c.closePath();
    color(grad(.06,-1,0,.95,['#ece1c7','#baa88e','#8a8373']),'#635946',.07);
    c.beginPath();c.moveTo(-.9,.19);c.lineTo(-.61,-.52);c.lineTo(-.13,-.93);c.lineTo(.55,-.7);
    c.lineTo(.19,-.11);c.closePath();color('#fff3d475');
    line(.22,-.1,.58,.29,'#907d6766',.063);
    for(let j=0;j<4;j++)line(.67-.09*j,.28+.083*j,.53-.07*j,.48+.07*j,'#7765547d',.037);
  }
  function object(o) {
    const [x,y,z]=screen(o.p);
    if(z<-.8)return;
    c.save();c.translate(x,y);c.scale(o.r,o.r);
    if(o.kind==='tree'){
      const conifer=w.theme===3||w.theme===2&&o.variant*7>2;
      const s=conifer?.648:.79;
      c.scale(s,s);c.rotate(atan2(x,-y));tree(o,z);
    }else if(o.kind==='rock'){
      c.translate(x*.32,y*.32);rock();
    }else{
      c.translate(x*.46,y*.46);disk(0,0,1,'pad');
    }
    c.restore();
  }
  function star(x,y,r,fill,ink,width=.006) {
    c.beginPath();
    for(let i=0;i<10;i++) {
      const a=PI*i/5,b=i%2===0?r:r*.534;
      c.lineTo(x+sin(a)*b,y-cos(a)*b);
    }
    c.closePath();color(fill,ink,width);
  }
  function disk(x,y,r,type) {
    c.save();c.translate(x,y);c.scale(r,r);
    const gold=type==='jump',pad=type==='pad';
    const [color1,color2,rim]=gold?['#ffdf66','#ef912b','#945727']:pad?['#ffb594','#e56745','#873f2f']:['#dbc5fc','#9077be','#664987'];
    oval(.044,.094,1.022,1.024,'#59403146');
    oval(0,0,1,1,radial(-.23,-.44,1.53,[color1,color2,rim]),rim,.063);
    oval(0,0,.839,.839,null,'#fff4ce',.069);
    if(gold) {
      star(0,0,.685,'#fff8ca',rim,.054);
      for(let j=0;j<10;j++)oval(.908*sin(j*.628),.908*cos(j*.628),.034,.034,rim);
    }else if(pad) {
      for(const d of [-.12,.24]) {
        line(-.42,d+.04,0,d-.247,'#fff7dd',.15);
        line(0,d-.247,.42,d+.04,'#fff7dd',.15);
      }
    }else {
      oval(0,0,.635,.635,radial(0,0,.66,['#564177','#8061b1','#b69ce0']),rim,.06);
      c.beginPath();
      for(let i=0;i<70;i++)c.lineTo(cos(i*.15)*i*.009,sin(i*.15)*i*.009);
      color(null,'#f8e5ff',.065);
      for(const a of [0,PI*.5,PI,1.5*PI])oval(.81*sin(a),.81*cos(a),.089,.089,'#fff8e0');
    }
    c.restore();
  }
  function flag(size=1) {
    const [x,y,z]=screen(w.end);
    if(z<.12)return;
    if(w.launch){disk(x,y,.151,'jump');return}
    const k=max(.48,z),a=atan2(y,x)+PI*.5;
    oval(x,y,.118,.118*k,'#fcf4ba','#738042',.0055,a);
    oval(x,y,.105,.105*k,'#483b32','#514034',.006,a);
    oval(x,y+.013,.094,.073*k,'#372f2b',null,0,a);
    c.save();c.translate(x,y);c.scale(size,size);
    let dx=x*.224,dy=min(-.245,y*.21-.257);
    const ht=hypot(dx,dy);
    c.rotate(atan2(dx,-dy));
    line(0,0,0,-ht,'#674d3d',.033);line(-.002,0,-.002,-ht,'#fff2c4',.018);
    for(let j=0;j<ht-.08;j+=.092)line(0,-.015-j,0,-.058-j,'#d65e43',.020);
    c.translate(0,-ht);
    if(x>.675||y>.4&&x>0)c.scale(-1,1);
    c.beginPath();c.moveTo(.014,.024);
    c.bezierCurveTo(.093,-.011,.175,.063,.298,.041);
    c.quadraticCurveTo(.248,.109,.18,.126);
    c.quadraticCurveTo(.096,.141,.015,.191);c.closePath();
    color(grad(0,0,.206,.093,['#f99861','#f06443','#c44232']),'#89412f',.008);
    curve(.037,.043,.093,.041,.154,.065,'#ffbf8c',.009);
    curve(.039,.083,.044,.104,.039,.147,'#ffb482',.005);
    oval(0,-.003,.026,.026,'#fcc55d','#88603a',.006);
    oval(-.007,-.012,.009,.008,'#fffbd9');
    c.restore();
  }
  function paint(ctx,world,basis,opts={}) {
    c=ctx;f=basis;w=world;t=themes[w.theme];cover=!!opts.cover;
    c.lineJoin='round';c.lineCap='round';
    const order=w.objects.slice().sort((a,b)=>dot(a.p,f[2])-dot(b.p,f[2]));
    for(const o of order)if(dot(o.p,f[2])<0)object(o);
    terrain();
    for(const o of order)if(dot(o.p,f[2])>=0)object(o);
    for(const g of w.gates) {
      const [x,y,z]=screen(g);
      if(z>.08)disk(x,y,.134,'gate');
    }
    flag(cover?1.34:1);
  }
  const dimples=Array.from({length:69},(_,i)=>{
    const y=1-(i+.5)*2/69;
    return point(2.39996*i,Math.asin(y));
  });
  function ball(ctx,x,y,r,rotation) {
    c=ctx;c.save();c.translate(x,y);c.scale(r,r);
    oval(0,0,1,1,radial(-.37,-.4,1.5,['#fffef5','#fffcf0','#eceada','#b7b8ac']),'#524c42',.089);
    for(const p of dimples){
      const u=dot(p,rotation[0]),v=-dot(p,rotation[1]),z=dot(p,rotation[2]);if(z<.325)continue;
      const a=atan2(v,u)+1.571;
      oval(u,v+.046,.144,.12*z,'#fffef1be',null,0,a);
      oval(u,v,.135,.114*z,grad(u,v-.106,u,v+.097,['#77756c80','#d9d6c838']),null,0,a);
    }
    curve(-.7,-.399,-.514,-.743,-.214,-.755,'#fffffe',.065);
    c.restore();
  }
  function paper(canvas) {
    const size=216,rand=seed(493);canvas.height=canvas.width=size;
    const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size);
    for(let i=0;i<img.data.length;i+=4){
      const shade=(rand()+rand()+rand())*78+8;
      img.data[i]=img.data[i+1]=img.data[i+2]=shade;img.data[i+3]=255;
    }
    ctx.putImageData(img,0,0);ctx.lineWidth=.75;
    for(let i=0;i<720;i++){
      const x=rand()*size,y=rand()*size;
      ctx.strokeStyle=i%2?'#78523545':'#ffffff71';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*8,y+rand()*3-1.5);ctx.stroke();
    }
    return canvas;
  }
  function shade(ctx,x,y,r) {
    c=ctx;c.save();c.translate(x,y);c.scale(r,r*.127);
    oval(0,0,1,1,radial(0,0,1,['#7c664835','#a2845940','#9e8a6300']));c.restore();
  }
  return {paint,ball,decorate,paper,shade,themes,star(ctx,x,y,r,fill,ink,width){c=ctx;star(x,y,r,fill,ink,width)}};
})();
