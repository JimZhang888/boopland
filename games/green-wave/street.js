(() => {
  'use strict';
  const {PI}=Math, tau=2*PI;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ink='#655549';
  // Smooth approach at the ends of long blocks. The stop lines are separated
  // from the centre by at least .38 block at every phase change.
  function position({kind,events},t) {
    const first=events[0], last=events[events.length-1];
    if (kind==='bus') return {x:first.j, y:1.38*(t-first.time-.5)};
    const dir=kind==='car'?1:-1;
    let x;
    if(t<first.time+.5) x=first.j+dir*(t-first.time-.5)*1.18;
    else if(t>=last.time+.5) x=last.j+dir*(t-last.time-.5)*1.18;
    else {
      const i=events.findIndex(e=>e.time+.5>t);
      const a=events[i-1], b=events[i], d=b.time-a.time, u=t-a.time-.5;
      const fraction=d===1?u:u<.5?u*.76:u>d-.5?1-(d-u)*.76:.38+.24*(u-.5)/(d-1);
      x=a.j+dir*fraction;
    }
    return {x,y:dir*.146};
  }
  function path(c,d,fill,line=ink,width=1.7) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
  }
  function rect(c,x,y,w,h,r,fill,line=ink,width=1.6) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke();}
  }
  function oval(c,x,y,a,b,fill,line=null,width=1.5) {
    c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  }
  function wash(c,x,y,X,Y,colors) {
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));
    return g;
  }
  function grain(c,w,h,amount,seed=234) {
    let rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    const frame=c.getImageData(0,0,w,h), pix=frame.data;
    for(let k=0;k<pix.length;k+=4) {
      if (!pix[k+3])continue;
      const delta=(rnd()+rnd()-1)*amount;
      pix[k]+=delta; pix[k+1]+=delta; pix[k+2]+=delta;
    }
    c.putImageData(frame,0,0);
  }
  function surface(w,h) {
    const el=document.createElement('canvas'); el.width=w; el.height=h;
    const c=el.getContext('2d');c.lineCap=c.lineJoin='round';return c;
  }
  function vehicle(kind) {
    const bus=kind==='bus', pink=kind==='van';
    const c=surface(432,248);
    c.translate(216,124); c.scale(4,4);
    const body=bus?['#97ced9','#78b4cc','#4c88a7']:pink?['#f5ab99','#eb8574','#c45946']:['#ffd98c','#f8af50','#d77b37'];
    const trim=bus?'#436582':pink?'#a64b39':'#af5e27';
    const glass=wash(c,0,-18,0,17,['#bcdadc','#87a9ab','#659093']);
    const edge=bus?'#4d5657':'#704b36', cream='#fff3cf';
    const half=bus?48:43;
    for(const side of [-1,1]){
      for (const axle of [-1,1])rect(c,axle*(half-16)-8,side*21-3.4,16,6.8,2,'#524c46',edge,1);
      rect(c,side*half-2,-15,4,30,2,'#e2d4b5',edge);
    }
    path(c,bus?'M-45 -17 Q-44 -21 -39 -21 L37 -21 Q47 -21 47 -12 L47 12 Q47 21 37 21 L-39 21 Q-46 20 -46 15 Z':
      'M-41 -10 Q-40 -20 -28 -21 Q-12 -23 17 -21 C32 -20 40 -19 42 -10 Q44 0 42 11 C40 19 30 21 19 21 Q-9 23 -28 21 Q-41 20 -41 10Z',wash(c,0,-23,-3,22,body),edge,2);
    for(const side of [-1,1]) {
      c.save();c.scale(1,side);
      rect(c,-half+2,9,4,8,2,'#e16b4e',edge,1.2);
      path(c,bus?'M-34 15 L24 15 L29 19 L-34 19Z':'M-30 16 Q-14 11 11 16 L16 20 Q-18 21 -30 18Z',glass,edge,1);
      for(let x=bus?-26:-14;x<18;x+=12)path(c,'M'+x+' 15v4',null,cream,1.8);
      rect(c,half-6,8,4,8,2,'#fff7cb',trim,1);
      path(c,'M17 18 Q23 29 16 26 L14 20Z',body[1],edge,1.4);
      c.restore();
    }
    if(bus){
      rect(c,-40,-16,69,32,6,'#fff3d6',trim);
      rect(c,-31,-12,50,24,5,'#e7dec4','#c7ab86',1);
      rect(c,-29,-11,47,20,4,'#fff1d2',null);
      for(let x=-24;x<-8;x+=3)path(c,'M'+x+' -6v10',null,'#ccb694',1.1);
      rect(c,5,-7,11,12,2,'#faf6df','#caae88',1.1);
      path(c,'M30 -16 Q36 -17 39 -12 L39 12 Q36 17 30 16 Q34 0 30 -16Z',glass,edge);
      path(c,'M34 -10l2 4 M35 -4l1 2',null,'#d4eee9',1.6);
    } else {
      path(c,'M-23 -15 L15 -16 L24 -13 Q29 -3 24 13 L15 16 L-23 15 L-31 12 Q-35 0 -31 -12Z',glass,edge,1.6);
      path(c,'M-17 -17 Q-1 -19 12 -16 Q19 -1 13 16 Q-3 19 -20 16 Q-25 13 -24 -3 Q-24 -17 -17 -17Z',wash(c,0,-17,-1,18,['#fff9df','#ffebbf','#e5c18e']),edge,1.5);
      path(c,'M-20 -10 Q-19 -15 -13 -14 L7 -14 M20 -10 L24 -3 M21 0 L23 4 M29 -13Q35 -13 36 -10',null,'#fffbe6',1.8);
      path(c,'M31 -16 Q27 -6 30 6 L31 16 M-35 -9 L-35 8',null,trim,1);
      if(pink) {
        rect(c,-16,-10,20,20,4,'#ffe0c0','#ab7651',1.5);
        path(c,'M-15 -6 L3 -6 M-15 6L3 6 M-7 -10V10',null,'#d7866e',2);
      }
    }
    path(c,'M-36 -19 Q-19 -21 8 -20 M-32 19 Q-21 22 -4 21',null,'#fff4c8',1.1);
    grain(c,432,248,27);
    return c.canvas;
  }
  function arrow(c,x,y,v,size,color,width) {
    c.save();c.translate(x,y);
    if(v)c.rotate(PI/2);
    c.scale(size,size);
    path(c,'M-1 0Q0 -.06 1 0 M-.56 -.42L-1 0L-.56 .42 M.56 -.42L1 0L.56 .42',null,color,width);
    c.restore();
  }
  function lamp(horizontal) {
    const c=surface(240,360);
    c.translate(120,182);c.scale(4,4);
    oval(c,0,39,16,3,'#725b3b27');
    rect(c,-3,12,6,26,1,'#b19a76',ink);
    rect(c,-10,34,20,5,2,'#e6c382',ink);
    rect(c,-19,-36,38,61,10,'#c89b57',ink,2);
    path(c,'M-18 -26 Q-18 -35 -10 -35 L8 -36 Q18 -36 18 -26 L18 12 Q18 21 10 21 L-10 21 Q-18 21 -18 12Z',
      wash(c,-14,-35,10,22,['#ffe3a3','#f9c778','#e9ae59']),ink,1.8);
    rect(c,-15,-32,30,50,8,'#59574d','#8c663c',1.6);
    oval(c,0,-20,9,9,horizontal?'#80615a':'#f27b60','#413f37');
    oval(c,-2,-23,3.6,1.6,horizontal?'#9a7266':'#ffbf9b');
    oval(c,0,3,12,12,horizontal?'#82d492':'#85c8de','#434136');
    arrow(c,0,3,!horizontal,8,horizontal?'#174d32':'#154761',.29);
    path(c,'M-12 -30l14 -1 M-16 -23v16 M9 22h-6',null,'#fff1c4',1);
    grain(c,240,360,27);
    return c.canvas;
  }
  const sprites={},lamps=[];
  function drawCar(c,v,x,y,u,flat=false) {
    const img=sprites[v] ||=vehicle(v);
    c.save();c.translate(x,y);
    if(v==='bus') c.rotate(PI/2); else if(v==='van')c.rotate(PI);
    const len=v==='bus'?u*.476:u*.45, h=len*248/432;
    if(!flat){
      c.save();c.translate(u*.008,u*.019);
      rect(c,-len*.42,-h*.4,len*.84,h*.82,u*.066,'#51381332',null);
      c.restore();
    }
    c.drawImage(img,-len/2,-h/2,len,h);
    c.restore();
  }
  function icon(v) {
    const c=surface(120,120);
    drawCar(c,v,60,60,245,true);
    return c.canvas.toDataURL();
  }
  const roadColors=[['#d7d3be','#c2bfae'],['#dfcdb2','#c8b595'],['#cdd7cf','#acbeb7'],
    ['#cdd6de','#b2c0c3'],['#ddd1c8','#c7b7a9'],['#d6d4bd','#bfbca7']];
  function paintRoad(w,h,xs,u,mid,district){
    const c=surface(w,h), [base,deep]=roadColors[district];
    c.translate(0,mid);c.scale(u,u);
    const W=w/u, y=h/u;
    const street=(x0,x1,wide)=>{
      c.save();
      const span=x1-x0;
      for(let sign of [-1,1]) {
        c.save();c.scale(1,sign);
        rect(c,x0,wide-.04,span,.105,.02,'#e8dfc8','#a79b8270',.006);
        let seed=14;
        for(let i=x0;i<x1-.05;i+=.115+(seed++%3)*.014){
          c.beginPath();c.moveTo(i,wide+.01);c.lineTo(i+.005,wide+.055);
          c.strokeStyle='#aa967a86';c.lineWidth=.006;c.stroke();
        }
        c.restore();
      }
      c.fillStyle=wash(c,0,-wide,0,wide,[deep,base,base,deep]);c.fillRect(x0,-wide,span,2*wide);
      for(let sign of [-1,1]){
        c.save();c.scale(1,sign);
        c.beginPath();c.moveTo(x0,wide);c.quadraticCurveTo(W*.5,wide-.012,x1,wide);
        c.lineWidth=.009;c.strokeStyle='#887a60'; c.stroke();
        c.beginPath();c.moveTo(x0,wide-.02);c.lineTo(x1,wide-.024);
        c.lineWidth=.009;c.strokeStyle='#fff9df';c.stroke();c.restore();
      }
      c.restore();
    };
    street(0,W,.287);
    c.strokeStyle='#fffbe7';c.lineWidth=.014;c.setLineDash([.11,.088]);
    c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.stroke();c.setLineDash([]);
    xs.forEach(cx=>{
      c.save();c.translate(cx/u,0);
      c.save();c.rotate(PI/2);street(-mid/u,y-mid/u,.165);c.restore();
      c.fillStyle=base;c.fillRect(-.235,-.353,.47,.706);
      for (let s of [-1,1]) {
        c.save();c.scale(s,s);
        for(let i=0;i<5;i++)rect(c,-.128+i*.055,.325,.031,.085,.004,'#fffdf2df',null);
        path(c,'M-.265 .04 L-.265 .242 M.117 -.45 L-.117 -.45',null,'#fffbea',.018);
        path(c,'M-.138 -.27Q-.16 -.28 -.156 -.34 M.138 -.27Q.16 -.28 .156 -.34',null,'#f6f0d8',.01);
        c.restore();
      }
      c.restore();
    });
    c.globalCompositeOperation='destination-in';
    c.fillStyle=wash(c,0,-mid/u,0,y-mid/u,['#0000','#000','#000','#000','#000','#000','#000','#000','#0000']);
    c.fillRect(0,-mid/u,W,y);
    const fade=c.createLinearGradient(0,0,W,0);
    fade.addColorStop(0,'#0000');fade.addColorStop(.055,'#000');fade.addColorStop(.945,'#000');fade.addColorStop(1,'#0000');
    c.fillStyle=fade;c.fillRect(0,-mid/u,W,y);
    c.globalCompositeOperation='source-over';
    grain(c,w,h,16);
    return c.canvas;
  }
  function glints(c,x,y,u,scale) {
    c.save();c.translate(x,y);c.scale(u*scale,u*scale);
    for(const [a,r] of [[-.72,.125],[-.23,.098],[.29,.135]]) {
      c.save();c.rotate(a);path(c,'M.048 0 L'+(r+.035)+' -.004',null,'#d89a3f',.022);c.restore();
    }
    c.restore();
  }
  function motion(c,x,y,u,v,glide) {
    c.save();c.translate(x,y);c.scale(u,u);
    if(v==='bus')c.rotate(PI/2);else if(v==='van')c.rotate(PI);
    const hue=v==='bus'?'#6e9caf':v==='car'?'#c78438':'#c96c54';
    if(glide){
      c.globalAlpha*=.8;
      path(c,'M-.247 -.04L-.329 -.04M-.249 .012Q-.32 .018 -.404 .012 M-.24 .067L-.34 .067',null,hue,.012);
    }else{
      path(c,'M.236 -.04L.279 0L.236 .04 M.295 -.04L.336 0L.295 .04',null,hue,.021);
    }
    c.restore();
  }
  class Street {
    constructor(el){this.el=el;}
    setup(street,district) {
      const box=this.el.getBoundingClientRect(), d=Math.max(2,Math.min(devicePixelRatio || 1,2.5));
      const w=this.el.width=Math.max(2,Math.round(box.width*d)),h=this.el.height=Math.max(2,Math.round(box.height*d));
      const pitch=w/(street.n+.72),u=Math.min(pitch,h/1.82);
      const xs=street.controls.map((_,i)=>(i+.86)*pitch), mid=h*.56;
      Object.assign(this,{w,h,pitch,xs,u,mid,street,d,road:paintRoad(w,h,xs,u,mid,district)});
      return xs.map(x=>({left:(x+.342*u)/w*100,top:(mid-.621*u)/h*100,width:.53*u/d,height:.67*u/d}));
    }
    paint(state,sim,t,mode,highlight) {
      const {el,w,h,pitch,xs,u,mid,road,street,d}=this;
      const c=el.getContext('2d'), k=Math.floor(Math.max(t,0)), stopped=mode==='blocked';
      c.clearRect(0,0,w,h);
      c.drawImage(road,0,0);
      c.lineJoin=c.lineCap='round';
      c.imageSmoothingQuality='high';
      const idle=mode==='edit', now=sim.ticks[k]||[],phase=t-k;
      xs.forEach((x,j)=>{
        const go=street.open(state,j,k),warn=stopped && sim.first.j===j;
        const light=lamps[+go] ||=lamp(go);
        const size=Math.max(.392*u,28*d),lx=x+.342*u,ly=mid-.621*u;
        c.save();
        if(warn||highlight===j){
          c.setLineDash([.048*u,.034*u]);
          oval(c,lx,ly,.62*size,.81*size,warn?'#ffce9a42':'#f7cd6933',warn?'#bf5834':'#d69334',.019*u);
          c.setLineDash([]);
        }
        c.drawImage(light,lx-size/2,ly-size*.75,size,size*1.5);
        const passed=now.some(e=>e.j===j) && mode==='play' && phase>.47 && !stopped;
        if((!sim.first && idle) || passed){
          glints(c,lx+.32*size,ly-.06*size,u,passed?Math.sin((phase-.47)*PI/.53):.78);
        }
        const ax=x-.32*u, ay=mid-.555*u;
        const r=Math.max(.097*u,9.8*d);
        oval(c,ax,ay,r,r*1.04,warn?'#ffcfb4':'#fff6d9',warn?'#be5031':'#a18966',.01*u);
        c.font='bold '+Math.round(r*1.42)+'px Georgia';c.fillStyle=warn?'#973d25':'#635643';
        c.textAlign='center';c.textBaseline='middle';c.fillText('ABCD'[j],ax,ay+.06*r);
        arrow(c,x,mid,!go,.106*u,go?'#517456':'#47778d',.155);
        c.restore();
      });
      const displayed=new Set();
      sim.fleet.forEach(v=>{
        const start=v.events[0],end=v.events[v.events.length-1];
        const id=v.kind+(v.kind==='bus'?start.j:'');
        if(t>end.time+1.42)return;
        const at=Math.max(start.time,t),p=position(v,at);
        if(t<start.time && displayed.has(id)) return;
        // A following vehicle rolls into the staging area only after its
        // predecessor has left, even when both depart a single beat apart.
        if(at<start.time+.5)displayed.add(id);
        if(!idle && t<start.time && sim.fleet.some(z=>z.id!==v.id && z.kind===v.kind &&
          z.events[0].j===start.j && z.events[0].time<start.time && z.events[0].time>t-.5))return;
        const x=xs[0]+p.x*pitch,y=mid+p.y*u;
        const wait=stopped && sim.waits.find(e=>e.time===k && e.id===v.id);
        c.save();
        if(t>end.time+1)c.globalAlpha=clamp(1-(t-end.time-1)*3.7);
        if(t<start.time && !idle) c.globalAlpha=.76;
        if(idle&&v.kind!=='bus')motion(c,x,y,u,v.kind,false);
        if(mode==='play' && t>=start.time+.18 && t<end.time+.93)motion(c,x,y,u,v.kind,true);
        if(wait){
          if(v.kind!=='bus'){
            const dir=v.kind==='car'?1:-1;
            c.setLineDash([u*.025,u*.036]);
            c.strokeStyle='#b95632';c.lineWidth=.018*u;
            c.beginPath();c.moveTo(x,y);c.lineTo(xs[wait.j]-dir*.265*u,y);c.stroke();c.setLineDash([]);
          }
          oval(c,x,y,.257*u,.249*u,'#ffdeb977','#cc5837',.018*u);
          const sign=v.kind==='car'?1:-1;
          const bx=x+sign*(v.kind==='bus'?.185:.198)*u,by=y-(v.kind==='bus'?.144:.131)*u;
          oval(c,bx,by,.095*u,.095*u,'#c25234','#fff4de',.012*u);
          c.fillStyle='#fffef3';c.font='bold '+Math.round(u*.151)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('!',bx,by+.008*u);
        }
        drawCar(c,v.kind,x,y,u);
        c.restore();
      });
    }
  }
  Object.assign(window.GreenWave,{position,Street,icon});
})();
