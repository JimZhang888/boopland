(() => {
  'use strict';
  const {board,figure,shadow}=PaperInk;
  const PI=Math.PI, TAU=PI*2, clamp=x=>Math.max(0,Math.min(1,x));
  const tones=['#347498','#c45538'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const arena=document.querySelector('#arena');
  const c=arena.getContext('2d');
  let w,h,ratio,scale,oy,depth,bursts=[],tremor=0,clock=0;
  // Preserve the airborne height and tilt across an interrupted jump. These
  // short visual blends never affect collision decisions or landing time.
  let previous=[];
  const stroke=(path,color,size)=>{
    c.strokeStyle=color;c.lineWidth=size;c.stroke(path);
  };
  function pencil(d,color,size) {stroke(new Path2D(d),color,size);}
  function oval(x,y,rx,ry,a,b,color,size){
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,0,a,b);
    stroke(p,color,size);
  }
  function resize(){
    w=arena.clientWidth;h=arena.clientHeight;
    ratio=Math.min(Math.max(w<680?2:1.35,devicePixelRatio||1),2.6);
    arena.width=Math.round(w*ratio);arena.height=Math.round(h*ratio);
    const compact=h/w<.49;
    scale=Math.min(w/966,h/(compact?506:537),1.39);
    depth=1+.47*clamp((h/w-.52)*2.8);
    oy=h/2+scale*(compact?75:73-(depth-1)*54);
    c.lineCap=c.lineJoin='round';
  }
  function emit(e){
    if(!['ready','out'].includes(e.kind)){
      const life=({tap:.29,slip:.27,land:.19,clash:.32,block:.25,smash:.39})[e.kind];
      bursts.push({...e,age:0,life});
    }
    const f={tap:1,land:.4,slip:.6,smash:1.45,clash:1.28,block:.9,out:.85}[e.kind]||0;
    tremor=Math.max(tremor,f);
  }
  function reset(g){
    bursts=[];previous=[];tremor=0;
    for(const id of [0,g.duo?1:g.stage+1]){
      for(const mood of [0,1,2]) figure(id,mood);
    }
  }
  function burst(e){
    const t=clamp(e.age/e.life);
    c.save();c.translate(e.x,0);
    const d=e.i?-1:1;
    if(['land','tap','slip'].includes(e.kind)){
      c.globalAlpha=(1-t)*.87;
      const k=e.kind==='tap'?1:.72;
      oval(0,0,(98+t*62)*k,9+t*27,0,TAU,tones[e.i],3.2*(1-t)+1);
      if(!reduced.matches)for(let i=-1;i<=1;i+=2){
        c.save();c.scale(i,1);c.translate(k*(95+30*t),-8-23*t);
        pencil('M0 0 l14 -7 M-9 -11 l7 -10',tones[e.i],3);
        c.restore();
      }
    }else{
      c.translate(0,-113);
      c.globalAlpha=Math.sqrt(1-t);
      const r=e.kind==='smash'?1.1:.8;
      c.scale(d*r,r);
      if(t<.39){
        c.rotate(.23);
        const points=new Path2D('M-6 -11 L-20 -50 L2 -31 L15 -62 L19 -16 L43 -22 L29 -1 L48 8 L21 13 L27 49 L3 29 L-10 57 L-14 23 L-36 31 L-24 3 L-41 -8Z');
        c.fillStyle='#fff1ac';c.fill(points);stroke(points,'#d28b43',2.5);
      }
      for(let j=0;j<9;j++){
        c.rotate(TAU/9);
        const y=27+t*87+(j%2)*13;
        if(!reduced.matches)pencil('M0 '+y+' l-3 '+(26*(1-t)),j%2?'#ae6236':'#e4a43f',4);
      }
    }
    c.restore();
  }
  function motion(f,g,end){
    const t=f.age,phase=clamp(t/f.life)||0;
    const flight=f.air?Math.sin(PI*clamp(t/f.air)):0;
    const settling=clamp((t-f.air)/(f.life-f.air))||0;
    let a=0,z=0,s=1,face=0,unstable=false;
    if(f.pose==='stand'){
      const signal=!g.duo && f.side && g.plan-g.tick<17 && g.tick>0;
      a=signal?.055:.007*(reduced.matches?0:Math.sin(clock*3+f.side));
      if(signal)s=1-.082*clamp(1-(g.plan-g.tick)/17);
    } else if(f.pose==='parry'){
      const guard=PaperDuel.parrying(f);
      a=guard?.07:-.16*(1-phase);
      s=guard?.86:1-.19*(1-phase);
      face=+!guard; unstable=!guard;
    } else if(f.pose==='hop'){
      a=.137*flight;
      z=flight*48;
      if(t>=f.air){
        a=-.141*Math.sin(settling*TAU)*(1-settling);
        s=1-.09*Math.sin(PI*Math.min(1,settling*2));
        unstable=true;
      }
    } else {
      face=+(f.pose==='slip'||f.pose==='hurt'||f.pose==='recoil');
      if(f.pose==='drive'){
        z=17*flight;
        a=.174*(1-phase)+.025*flight-.098*Math.sin(settling*TAU)*(1-settling);
      }else{
        const amount=f.pose==='slip'?.39:f.pose==='recoil'?.18:f.air>20?.31:.185;
        const rise=clamp((t+2)/12);
        a=-amount*Math.sin(rise*PI/2)*Math.pow(1-phase,.8) + .11*Math.sin(phase*PI*3)*phase;
        z=flight*(f.pose==='hurt'?21:10);
      }
      unstable=true;
    }
    let fall=0;
    if(g.result!==null){
      const t=clamp(end/.54);
      if(f.side===g.result){
        face=2;z=42*Math.sin(t*PI);a=.085*Math.sin(2*t*PI);s=1;
      }else{
        face=1;fall=1-(1-t)*(1-t);a=-.23-.54*fall;s=1-.43*fall;
        z=22*Math.sin(t*PI)-69*fall;
      }
      unstable=false;
    }
    const key=g.result===null?f.pose:'out';
    const before=previous[f.side];
    let origin=before?.origin;
    if(before && before.key!==key){
      origin={a:before.a,z:before.z,s:before.s};
    }
    const blend=g.result!==null?clamp(end/.12):clamp(f.age/(f.pose==='slip'?14:9));
    if(origin && key!=='stand' && key!=='hop' && blend<1){
      z=origin.z*(1-blend)+z*blend;
      a=origin.a*(1-blend)+a*blend;
      s=origin.s*(1-blend)+s*blend;
    }
    previous[f.side]={key,origin,a,z,s};
    return {a,z,s,face,unstable,fall};
  }
  function footing(g,f,pose) {
    const {z,fall}=pose;
    const col=tones[f.side];
    c.save();c.translate(f.x,0);
    shadow(c,-9,5+fall*70,129,15,.43-.004*Math.max(z,0));
    if(fall>.15){
      c.save();c.scale(f.dir,1);
      shadow(c,-67,fall*71,68,11,.35*fall);
      if(fall>.82){
        pencil('M-86 49 l-17 -12 M-95 62 l-22 -3 M-88 74 l-13 6','#bf7142',3.7);
      }
      c.restore();
    }
    if(g.result===null){
      const stable=f.pose==='stand';
      const fill=stable ? 1 : clamp(f.age/f.life);
      // The two arcs meet below the front tab the instant the stance is safe.
      const start=PI/2;
      oval(0,1,93,18,start,start+TAU,'#855e3935',3);
      if(fill>0){
        oval(0,1,93,18,start,start+TAU*fill,col,stable?5.8:3);
        if(stable && f.age<24 && g.tick>0) {
          c.globalAlpha=1-f.age/24;
          oval(0,0,93+f.age*1.3,18+f.age*.56,0,TAU,col,3);
        }
      }
      if(PaperDuel.parrying(f)){
        c.save();c.scale(f.dir,1);
        oval(0,0,113,26,-PI/2,-PI/2+TAU*(1-f.age/29),'#c38324',8);
        pencil('M89 -170 Q141 -111 91 -61 M105 -160 Q145 -111 108 -71','#b77926',6);
        c.restore();
      }
      if(stable){
        c.save();c.scale(f.dir,1);
        pencil('M-95 -1 l-13 -7 M-94 5 l-15 4 M89 9 l10 5',col,4.2);
        c.restore();
      }
      if(Math.abs(f.x)>245){
        c.save();c.translate(-f.x,0);c.scale(f.dir,1);
        oval(0,0,369,94*depth,PI-.36,PI+.36,'#b64828',6);
        pencil('M-393 -8 l-13 -9 M-395 0 l-16 0 M-393 8 l-13 9','#b64828',3.6);
        c.restore();
      }
    }
    c.restore();
  }
  function person(g,f,pose){
    const {z,face,s,a,unstable,fall}=pose;
    c.save();c.translate(f.x,f.side?-4:0);c.scale(f.dir,1);
    if(fall>0)c.translate(-fall*11,0);
    c.translate(0,-z-Math.abs(Math.sin(a))*68);
    c.rotate(a);c.scale(1,s*(1+(depth-1)*.2));
    figure(f.side?(g.duo?1:g.stage+1):0,face)(c);
    if(unstable){
      const n=Math.sin(clock*30)*3;
      c.save();c.translate(-81+n,-227);
      pencil('M3 2 q-14 8 -13 25 M-7 -10 q-23 15 -20 30','#916846',3.4);
      c.restore();
    }
    if(z>26 && f.pose==='hop' && g.result===null){
      pencil('M-113 -72 l-40 12 M-113 -58 l-23 9','#ae7b4c',3);
    }
    if(g.result===f.side){
      for(const i of [-1,1]){
        c.save();c.scale(i,1);
        pencil('M74 -228 l25 -19 M53 -246 l13 -27 M86 -202 l26 -6','#d08c35',5);
        c.restore();
      }
    }
    c.restore();
  }
  function draw(g,dt,end){
    clock+=dt;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,arena.width,arena.height);
    c.setTransform(scale*ratio,0,0,scale*ratio,w*ratio/2,oy*ratio);
    const power=reduced.matches?0:tremor;
    const y=power*Math.sin(clock*116)*5.8;
    tremor=Math.max(0,tremor-dt*5.8);
    shadow(c,-3,152*depth,485,38,.22);
    c.translate(y*.28,y);c.rotate(Math.sin(clock*79)*.003*power);
    c.save();c.scale(1,depth);board(c);c.restore();
    const poses=g.f.map(f=>motion(f,g,end));
    for(const f of g.f)footing(g,f,poses[f.side]);
    for(const f of g.f)if(f.pose!=='drive')person(g,f,poses[f.side]);
    for(const f of g.f)if(f.pose==='drive')person(g,f,poses[f.side]);
    for(const e of bursts){burst(e);e.age+=dt;}
    if(bursts.length)bursts=bursts.filter(e=>e.age<e.life);
    if(g.result!==null && g.result!==2 && end<1.9 && !reduced.matches){
      const x=g.f[g.result].x;
      for(let j=0;j<30;j++){
        const t=clamp((end-j%4*.055)/1.4);
        if(!t||t>=1) continue;
        c.save(); c.translate(x+(j%2?1:-1)*t*(50+(j*37)%226),-180-(380+j%5*46)*t+680*t*t);
        c.globalAlpha=1-t*t;c.rotate(j+t*7);c.fillStyle=['#6c9db1','#e4ab55','#d57758','#8c9c62'][j%4];
        c.fillRect(-4,-7,8,14*Math.cos(t*8));c.restore();
      }
    }
  }
  globalThis.SumoScene={draw,emit,reset,resize};
})();
