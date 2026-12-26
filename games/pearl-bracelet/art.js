/* All sprites are painted on local canvases, in shell and bead coordinates. */
const Nacre = (() => {
  'use strict';
  const pi = Math.PI, tau = pi*2, cos = Math.cos, sin = Math.sin;
  const ink = '#876044';
  const shells = [
    ['#f3a08c','#ffddba','#cd6f6b','#985554',9,1.04,.98,1],
    ['#e2c099','#fff4d0','#bf9079','#956953',13,.98,1.00,.42],
    ['#7aafc9','#cfebe6','#51869a','#536477',7,1,1.04,1.2],
    ['#91c5ad','#e9efc6','#509783','#546f60',11,1.02,.96,.52],
    ['#be9dc9','#ffdacb','#996997','#795670',9,.95,1.06,1.3],
    ['#e9ad63','#ffe6a2','#c8714d','#985533',15,1.035,.97,.35]
  ];
  const pearls = [
    ['#fff9e7','#e5d5ba','#b39d93','#d1def1','#dbb6aa'],
    ['#ffe0ca','#ec9f9d','#b76470','#f9c0d7','#d4837f'],
    ['#cce8f3','#76b7d4','#54799a','#bfebea','#5a829f'],
    ['#d2f5da','#8dd0b9','#488780','#ddefc7','#61b69a'],
    ['#f5e0f9','#c4a9de','#826399','#aad6ed','#ab86bf'],
    ['#fff2b5','#f5bf6d','#c08240','#ffd8ac','#dfa05a'],
    ['#bad9de','#648395','#36475e','#dfb1ef','#506577'],
    ['#ffe8e0','#efb6d8','#b773b0','#fae8b6','#ba7d9f'],
    ['#dffff4','#7ec7c5','#457995','#f9c0dc','#79c2c5']
  ];
  function seeded(seed) {
    return () => (seed=(seed*1664525+1013904223)>>>0)/4294967296;
  }
  function surface(w,h,d=1) {
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
    const c=canvas.getContext('2d');
    c.scale(d,d); c.lineJoin='round'; c.lineCap='round';
    return c;
  }
  function at(c,x,y,sx,sy,angle,draw) {
    c.save(); c.translate(x,y); if(angle) c.rotate(angle); c.scale(sx,sy);
    draw(); c.restore();
  }
  function stops(g,colors) {
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  const linear=(c,x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors);
  const radial=(c,x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors);
  function paint(c,p,fill,line,w=1) {
    if(fill){c.fillStyle=fill; c.fill(p)}
    if(line){c.strokeStyle=line; c.lineWidth=w; c.stroke(p)}
  }
  const path=(c,d,...args)=>paint(c,new Path2D(d),...args);
  function oval(c,x,y,rx,ry,fill,line,w=1,angle=0) {
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,tau); paint(c,p,fill,line,w);
  }
  function shadow(c,x,y,w,h,strength=.24) {
    at(c,x,y,w,h,0,()=>oval(c,0,0,1,1,radial(c,0,0,1,'rgba(121,74,44,'+strength+')','#8e593600')));
  }
  function glint(c,x,y,r,ink='#c8873c',fill='#fff4b0') {
    at(c,x,y,r/10,r/10,0,()=>path(c,'M0 -12Q1 -2 8 0Q1.5 1.6 0 12Q-1.4 1.5 -8 0Q-1 -2 0 -12Z',fill,ink,.96));
  }
  // A second, finer broken contour and small dry pigment marks give the shells a pencil edge.
  function flecks(c,seed,x,y,w,h,n,dark,light) {
    const next=seeded(seed);
    for(let i=0;i<n;i++){
      const px=x+w*next(), py=y+h*next(), r=.18+next()*.9;
      c.globalAlpha=.04+next()*.18;
      c.fillStyle=next()>.5?dark:light;
      c.fillRect(px,py,r*1.6,r);
    }
    c.globalAlpha=1;
  }
  const shellCache=new Map();
  function makeShell(id,inside) {
    const c=surface(490,306,2);
    c.translate(245,23);
    const [base,light,dark,line,n,sw,sh,depth]=shells[id];
    const rng=seeded(151+id), points=[];
    // The ribs fan out from the hinge and meet at the valleys of the lip.
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*3.56;
      points.push([sw*206*sin(a)+(rng()-.5)*3, sh*(104+138*cos(a))+(rng()-.5)*3]);
    }
    const curve=(p,q,k=1)=>{
      const dx=q[0]-p[0],dy=q[1]-p[1];
      return [(p[0]+q[0])/2-dy*.31*k*depth,(p[1]+q[1])/2+dx*.31*k*depth];
    };
    const outline=new Path2D();
    outline.moveTo(-47,2);
    outline.bezierCurveTo(-89,0,-170,9,...points[0]);
    for(let i=0;i<n;i++) outline.quadraticCurveTo(...curve(points[i],points[i+1]),...points[i+1]);
    outline.bezierCurveTo(164,12,98,-1,44,2); outline.quadraticCurveTo(0,-7,-47,2);
    outline.closePath();
    const lip=inside?11:7;
    at(c,0,lip,1,1,0,()=>paint(c,outline,linear(c,-200,70,180,145,dark,base,light,base,dark),line,2.45));
    at(c,0,lip*.7,1,1,0,()=>paint(c,outline,null,dark+'cb',1.35));
    paint(c,outline,linear(c,-20,0,10,254,light,base,base,dark),line,2.45);
    const rib=p=>[p[0]*.47,p[1]*.32-19*Math.abs(p[0]/200)];
    c.save(); c.clip(outline);
    for(let i=0;i<n;i++){
      const p=points[i],q=points[i+1],tip=curve(p,q),r=new Path2D();
      r.moveTo(0,2); r.quadraticCurveTo(...rib(p),...p);
      r.quadraticCurveTo(...tip,...q); r.quadraticCurveTo(...rib(q),0,2);
      const tint=linear(c,p[0]*.73,p[1]*.73,q[0]*.73,q[1]*.73,dark,base,light,base,dark);
      c.globalAlpha=.85;
      paint(c,r,tint,line+'99',1.12);
      const endL=rib(p);
      c.beginPath(); c.moveTo(1,3);
      c.quadraticCurveTo(endL[0]+2,endL[1]+3,p[0]+2,p[1]+3);
      c.strokeStyle=light; c.lineWidth=2; c.stroke();
      // Fine growth rings alternate in width and spacing.
      c.save(); c.clip(r);
      for(let j=0;j<55;j++){
        const k=Math.sqrt(rng())*1.04;
        c.beginPath(); c.moveTo(p[0]*k,p[1]*k);
        c.quadraticCurveTo(tip[0]*k,tip[1]*k+5,q[0]*k,q[1]*k);
        c.strokeStyle=j%3?line:light;
        c.lineWidth=.46+rng()*1.1;
        c.globalAlpha=.08+rng()*.19;
        c.stroke();
      }
      if(!inside){
        for(let j=0;j<16;j++){
          const t=.06+rng()*.88,k=.45+rng()*.53;
          const x=(p[0]*(1-t)+q[0]*t)*k,y=(p[1]*(1-t)+q[1]*t)*k;
          c.globalAlpha=.17+rng()*.5;
          oval(c,x,y,rng()*2.3+.68,1+rng()*2.2,j%4?light:line,null,0,-Math.atan2(x,y));
        }
      }
      c.restore();
    }
    c.globalAlpha=1;
    paint(c,outline,linear(c,-30,0,35,260,'#fff2cbb0',base+'10',light+'00',dark+'22'));
    if(inside){
      at(c,0,8,.944,.903,0,()=>paint(c,outline,linear(c,0,19,0,241,base,light,'#ffefdd'),line+'88',1.5));
      at(c,0,13,.91,.86,0,()=>{
        paint(c,outline,linear(c,-196,72,202,164,base+'bf','#ffe4df','#fff3d6','#dbefeb','#fee6e0',light),'#fff9d9',5);
        paint(c,outline,linear(c,0,-2,0,220,line+'77',dark+'30','#ffecd800','#fffdf288'),dark+'aa',1.3);
      });
      for(let i=0;i<n;i++){
        const p=points[i], q=points[i+1],m=curve(p,q);
        c.beginPath(); c.moveTo(p[0]*.86,p[1]*.81+12);
        c.quadraticCurveTo(m[0]*.85,m[1]*.79+11,q[0]*.86,q[1]*.81+12);
        c.strokeStyle='#ffffffb5'; c.lineWidth=3; c.stroke();
      }
      path(c,'M-147 78Q-71 15 61 43Q-50 35 -147 78','#fffaf095');
      path(c,'M-128 158C-87 209 83 220 129 151Q9 235 -128 158','#fffef0b5');
    }else{
      for(let s of [.25,.34,.71,.88,.98]){
        at(c,0,0,s,s,0,()=>paint(c,outline,null,light+'66',s>.5?2:4));
      }
      path(c,'M-158 50Q-118 18 -47 18Q-122 13 -158 50','#fff9e299');
    }
    flecks(c,44+id,-230,0,470,270,17000,line,'#fffeda');
    c.restore();
    paint(c,outline,null,line,1.7);
    at(c,1,1,1.006,1.004,0,()=>paint(c,outline,null,line+'8f',.85));
    path(c,'M-54 6Q-47 -7 -35 -5Q-8 -11 32 -6Q44 -9 55 7Q17 24 -54 6Z',linear(c,0,-8,1,17,light,base,dark),line,1.65);
    path(c,'M-37 -1Q-9 7 32 -1 M-23 7Q-7 12 19 7',null,light,2.3);
    return c.canvas;
  }
  function shell(c,id,x,y,sx=1,sy=1,inside=false,rotation=0) {
    const k=id*2+Number(inside);
    if(!shellCache.has(k)) shellCache.set(k,makeShell(id,inside));
    at(c,x,y,sx,sy,rotation,()=>c.drawImage(shellCache.get(k),-245,-23,490,306));
  }
  const beadCache=new Map();
  function makePearl(id,rare) {
    const c=surface(120,120,2);
    c.translate(60,60);
    const [base,mid,dark,flash,edge]=pearls[id];
    const tint=stops(c.createRadialGradient(-17,-22,2,0,1,50),['#fffef8',base,base,mid,dark,flash]);
    oval(c,0,0,50,50,tint,dark,1.85);
    path(c,'M-43 1Q-32 40 12 30Q43 22 44 -12C54 53 -41 65 -43 1',linear(c,-38,16,47,12,edge+'6a',flash+'99','#fff9e8a5',edge+'55'));
    path(c,'M-46 0Q-34 -45 16 -41Q-33 -52 -46 0',flash);
    path(c,'M-29 33Q1 55 35 26Q6 58 -29 33','#ffefd7ca');
    oval(c,-18,-23,15.5,7.5,'#fffefaec',null,1,-.61);
    oval(c,1,-33,4,3.6,'#ffffffd1');
    oval(c,31,14,5,2,'#ffffff9c',null,1,-1.16);
    if(rare) {
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        oval(c,9+cos(a)*12,4+sin(a)*12,9,5,'#fff9d8aa','#a3674785',.8,a);
      }
      oval(c,9,4,5,5,'#ffd775','#a57042',1.4);
      glint(c,-28,-22,11,'#e8ac53','#fffef4');
    }
    c.save(); c.beginPath(); c.arc(0,0,49,0,tau); c.clip();
    flecks(c,88+id,-50,-50,100,100,1500,dark,'#fff'); c.restore();
    oval(c,-.55,-.8,50,49.7,null,'#805436a6',1.2);
    return c.canvas;
  }
  function pearl(c,token,x,y,r,shadowed=true) {
    if(shadowed) shadow(c,x+r*.12,y+r*.71,r*1.26,r*.62,.42);
    if(!beadCache.has(token)) beadCache.set(token,makePearl(token%10,token>=10));
    c.drawImage(beadCache.get(token),x-r*1.2,y-r*1.2,r*2.4,r*2.4);
  }
  function gold(c,x,y,r=7) {
    oval(c,x,y,r,r,radial(c,x-r*.34,y-r*.5,r*1.55,'#fffcd6','#f7ce74','#bf7737','#ffe69d'),ink,Math.max(.86,r*.12));
    oval(c,x-r*.29,y-r*.34,r*.24,r*.15,'#fff9dc',null,1,-.6);
  }
  function charm(c,id,x,y,s=1,tilt=0) {
    at(c,x,y,s,s,tilt,()=>{
      const edge='#9d5e33',honeysuckle=linear(c,-22,5,22,58,'#fff6c2','#f5c268','#db8647','#ffe092');
      oval(c,0,7,5.5,10,null,ink,5);
      oval(c,0,7,5.5,10,null,'#fcd574',2.6);
      switch(id) {
        case 0: // Starfish
          path(c,'M-7 28 Q-2 1 4 19 L8 29 Q39 24 16 40 Q32 72 1 50 Q-26 70 -14 41 Q-44 24 -7 28Z',honeysuckle,edge,2.2);
          path(c,'M1 22L0 38M-18 33L0 38L19 32M-10 52L0 38L12 53',null,'#fff3a8',2.45);
          for(let i=0;i<5;i++) gold(c,cos(i*tau/5-1.57)*11,37+sin(i*tau/5-1.57)*11,1.8);
          pearl(c,0,0,37,6,false);
          break;
        case 1: // Scallop
          shell(c,0,0,15,.134,.17,false);
          pearl(c,0,0,20,5,false);
          break;
        case 2: // A drop of sea glass
          path(c,'M0 13C-4 22 -20 31 -18 44 C-17 67 19 66 18 42Q18 31 0 13Z',honeysuckle,edge,2);
          path(c,'M0 18C-3 25 -16 32 -14 44C-10 63 16 57 14 42Q14 33 0 18Z',linear(c,-9,23,11,52,'#fff8e5','#9ce7d4','#52a4a9','#9edbc2'),'#537f7b',1.4);
          path(c,'M-8 44Q-11 38 -4 32M-7 48L-5 49',null,'#fffee9',3);
          break;
        case 3:
          for(let i=0;i<5;i++) at(c,0,37,1,1,i*tau/5,()=>{
            path(c,'M0 1C-19 -9 -9 -29 0 -22C9 -29 18 -8 0 1Z',linear(c,0,-22,0,0,'#fff0d9','#f1a59d','#e3897c'),edge,1.65);
            path(c,'M0 -2L-1 -10M1 -6L3 -8',null,'#fff6d1',1.6);
          });
          gold(c,0,37,7); break;
        case 4:
          path(c,'M6 13 C-10 27 -4 55 24 47 C10 72 -25 58 -21 33 Q-16 13 6 13Z',honeysuckle,edge,2.2);
          path(c,'M-16 40Q-19 25 -4 20 M-14 45L-12 48',null,'#fff5b5',2.4);
          glint(c,13,30,10,edge,'#fdd66d'); break;
        case 5:
          path(c,'M0 20 C-17 2 -45 27 0 58 C49 26 16 2 0 20Z',linear(c,0,16,14,52,'#ffe7df','#df92ac','#ad6290'),edge,2.1);
          path(c,'M-16 30Q-16 21 -10 22M-13 35L-12 37',null,'#fffce4',3);
          pearl(c,0,1,35,6,false); break;
      }
    });
  }
  function clasp(c,x,y,s,tilt=0) {
    at(c,x,y,s,s,tilt,()=>{
      oval(c,0,0,16,9,null,ink,6);
      oval(c,0,0,16,9,null,'#ffd482',3.5);
      path(c,'M-4 -10Q0 -13 5 -10L6 9Q1 12 -4 10Z',linear(c,-4,-9,4,10,'#fff4b6','#e7a450','#ffdb75'),ink,1.3);
    });
  }
  const sand=surface(446,252,1.6);
  const heap=new Path2D('M-184 101C-176 24 -120 20 -69 15 Q-28 5 72 10 C150 21 186 51 185 111Q172 189 98 206 Q12 248 -86 220 C-136 204 -182 168 -184 101Z');
  function prepareSand() {
    const c=sand, rng=seeded(3943);
    c.translate(223,4);
    paint(c,heap,linear(c,0,19,0,220,'#dec098','#ffe3b0','#ecc18c'));
    const palette=['#ad7d4e','#fff6d2','#e2b087','#d2a06c','#ffe1a4','#faf0c1'];
    for(let i=0;i<9400;i++) {
      const x=390*rng()-195,y=rng()*240;
      if(!c.isPointInPath(heap,(x+223)*1.6,(y+4)*1.6)) continue;
      const r=.4+rng()**2*2.85;
      c.globalAlpha=.28+rng()*.58;
      oval(c,x,y,r,r*(.58+.41*rng()),palette[i%6],i%6?'#af835522':null,.6,rng()*pi);
      if(i%12===0) oval(c,x-1,y-1,1,1,'#fff0cc');
    }
    c.globalAlpha=1;
  }
  function sandLayer() {
    if(!sand.ready) {prepareSand(); sand.ready=true}
    const c=surface(446,252,1.6);
    c.drawImage(sand.canvas,0,0,446,252); c.translate(223,4);
    c.globalCompositeOperation='destination-out';
    c.lineWidth=87;
    return c;
  }
  function erase(c,a,b) {
    c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x+.01,b.y); c.stroke();
  }
  function scatter(c,id,x,y,s=1) {
    const rng=seeded(895+id);
    at(c,x,y,s,s,0,()=>{
      for(let i=0;i<90;i++){
        const a=rng()*pi,b=.37+rng()*.68;
        const px=cos(a)*b*110,py=sin(a)*b*22,r=rng()**2*2+.42;
        oval(c,px,py,r,r*.76,i%3?'#dbad7555':'#94674080');
      }
      for(let j=0;j<4;j++) oval(c,15*j-12,rng()*21-7,5-j*.69,4-j*.61,'#f2d4a7','#ba8e65',.75,rng());
    });
  }
  return {at,shadow,glint,shell,pearl,gold,charm,clasp,oval,path,scatter,sandLayer,erase,seeded};
})();
