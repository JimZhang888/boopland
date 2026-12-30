/* Original pencil and wash drawings. The same plates are printed at HUD,
   race and illustration scales. All paint coordinates are in local units. */
window.MarbleArt=(()=>{
  'use strict';
  if(!window.MarbleRace) return;
  const {tileAt,floorAt,R,clamp}=MarbleRace;
  const tau=2*Math.PI, ink='#714c39', cool='#414e53';
  const pathCache=new Map();
  let c;
  function use(context) {c=context;c.lineJoin='round';c.lineCap='round';}
  function pen(p,fill,line,width=1) {
    if (fill) {c.fillStyle=fill;c.fill(p);}
    if(line) {
      c.lineWidth=width;c.strokeStyle=line;c.stroke(p);
      if(width>=1.2) {
        c.save();c.translate(-width*.45,width*.46);
        c.globalAlpha*=.44;c.lineWidth=width*.44;c.stroke(p);c.restore();
      }
    }
  }
  function path(d,fill,line,width) {
    if (typeof d==='string') {
      if(!pathCache.has(d)) pathCache.set(d,new Path2D(d));
      d=pathCache.get(d);
    }
    pen(d,fill,line,width);
  }
  function oval(x,y,a,b,fill,line,width=1,angle=0) {
    const p=new Path2D();
    p.ellipse(x,y,a,b,angle,0,tau);pen(p,fill,line,width);
  }
  function line(x,y,a,b,col,w=1) {
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function paint(g,cols) {
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
  }
  function wash(x,y,a,b,...cols) {return paint(c.createLinearGradient(x,y,a,b),cols);}
  function rand(i) {
    let n=Math.imul(i|0,0x9e3779b1);
    n=Math.imul(n^n>>>15,0x846ca68b);
    return ((n^n>>>16)>>>0)/4294967296;
  }
  function paper(size=220,amount=1) {
    const a=document.createElement('canvas');a.width=a.height=size;
    const ctx=a.getContext('2d'), pixels=ctx.createImageData(size,size), d=pixels.data;
    for(let i=0;i<d.length;i+=4) {
      const value=rand(i+100000)*.74+rand((i>>3)+858)*.26;
      d[i]=value>.5?255:87;d[i+1]=value>.5?251:57;d[i+2]=value>.5?245:35;
      d[i+3]=Math.abs(value-.5)*38*amount;
    }
    ctx.putImageData(pixels,0,0);
    for(let i=1;i<190;i++) {
      const x=rand(i)*size,y=rand(i+137)*size;
      ctx.strokeStyle='rgba(121,92,65,.035)';ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+2+rand(i-324)*6,y+rand(i+212)*4-2);ctx.stroke();
    }
    return a;
  }
  function shadow(x,y,w,h,opacity=.27) {
    c.save();c.translate(x,y);c.scale(w,h);oval(0,0,1,1,
      paint(c.createRadialGradient(0,0,0,0,0,1),['rgba(81,52,35,'+opacity+')','rgba(97,65,43,0)']));
    c.restore();
  }
  function rivet(x,y,r,gold=false) {
    oval(x,y+.5,r*1.13,r*1.12,'#5a422948');
    oval(x,y,r,r,gold?'#e3aa61':'#9aabac',gold?ink:cool,r*.21);
    oval(x-.22*r,y-.33*r,r*.42,r*.22,gold?'#ffeeae':'#f4f1da',null,0,-.4);
    line(x+.15*r,y+.7*r,x+.56*r,y+.35*r,'#55453475',r*.24);
  }
  function globe(iron) {
    const d=iron?cool:ink;
    const body=paint(c.createRadialGradient(-17,-23,3,-5,-5,57),iron?
      ['#e3eee6','#b5c9cd','#8ea9b7','#648195','#506474','#9eaeb4']:
      ['#fff0b8','#f9d68e','#edb671','#dc9350','#bd703f','#e6ac65']);
    oval(0,0,49.5,49.4,body,d,2.1);
    const mask=new Path2D();mask.arc(0,0,48,0,tau);
    c.save();c.clip(mask);
    if (iron) {
      path('M-45 -20 Q-11 -13 47 -25 L53 -16 Q6 -5 -49 -11Z','#e8f7f225');
      path('M-50 6 Q-12 22 52 8 L43 19 Q-12 33 -50 22Z','#4b617315');
      path('M-44 -30 Q-16 15 -33 43 L-53 20 Z','#52697f36');
      path('M-41 -26 Q-19 7 -33 36 M41 -32 Q29 1 34 37',null,'#e2eddfb0',2.6);
      path('M-43 -25 Q-20 6 -35 36 M39 -32 Q27 1 32 37',null,'#415766b5',1.35);
      for(const [x,y] of [[-38,13],[38,7],[40,-12],[-39,-8],[36,23],[-36,28]]) rivet(x,y,2.7);
      path('M-31 -20 L-15 -33 L-4 -35 L-27 -15Z','#fcfff35f');
      path('M-24 -13 L-4 -30 L1 -28 L-22 -10Z','#fffff74a');
      path('M-24 37 Q-13 42 3 41 M31 -28 L36 -20 M28 -27 L31 -23 M-18 31 L-12 26 M-16 33 L-8 27',null,'#c9dce19c',1.4);
    } else {
      for(const stroke of [
        'M-58 -8 Q-30 -48 9 -34 Q34 -24 48 -38',
        'M-49 -8 Q-32 -31 4 -27 T57 -37',
        'M-55 6 Q-29 -19 -4 -17 T53 -22',
        'M-51 17 C-33 -8 -33 -6 -6 -10 Q20 -19 53 3',
        'M-58 27 C-31 18 -27 -8 1 -5 Q31 10 53 7',
        'M-49 34 C-19 22 -11 -4 8 6 S23 20 49 14',
        'M-49 46 C-20 37 0 3 14 16 Q30 28 52 20',
        'M-36 50 Q-1 25 10 26 Q25 33 44 27',
        'M-10 50 Q0 36 16 36 T37 34']) {
        c.save();c.translate(0,1.7);path(stroke,null,'#ffeda355',1.9);c.restore();
        path(stroke,null,'#a2552f55',1.32);
      }
      oval(-32,9,10,5,null,'#a4633987',1.6,-.67);
      oval(-32,9,6,2.8,'#af643d55','#a4633966',1,-.67);
      oval(24,26,5,1.7,'#ad572e60',null,0,.14);
      path('M-25 32 L-17 28 M-27 -18 Q-15 -25 -6 -24 M25 -18 L34 -16 M6 31 L15 32',null,'#99563287',1.2);
    }
    for(let i=1;i<=93;i++){
      const x=rand(i*5)*100-50,y=rand(i+412)*94-47;
      if(y>26 || x>26 || x< -38) line(x,y,x+rand(i)*6,y-2.6,'#5d412a35',.75);
    }
    path('M-40 -13 Q-39 -30 -17 -40 M9 -43 Q24 -41 29 -34',null,'#fff8da9a',2.2);
    path('M-35 29 Q-2 62 35 28',null,'#fff7d538',3.4);
    c.restore();
  }
  const trim=[
    ['#e76847','#b84431','#ff9261','#833e30'],
    ['#72a388','#457761','#c3d994','#37564a'],
    ['#948bb9','#6f6790','#d8c7ed','#554b70']
  ];
  function ribbon(id,wind) {
    const [p,s,l,d]=trim[id];
    c.save();c.translate(-39,-20);c.rotate(wind);
    path('M0 1 C-17 -8 -20 19 -46 12 Q-33 33 -14 20 L3 7Z',s,d,1.9);
    path('M-35 18 Q-22 22 -10 10',null,p,3);
    path('M5 -1 C-19 -17 -24 4 -56 -13 Q-57 -7 -51 -3 L-59 0 C-30 18 -14 3 1 10Z',p,d,1.9);
    path('M-49 -6 Q-36 0 -21 -2 M-17 0 Q-12 -2 -8 0',null,l,2);
    path('M-47 3 Q-35 8 -18 3',null,s,1.7);c.restore();
  }
  function face(id,expression) {
    const [p,s,l,d]=trim[id];
    path('M-48 -12 Q-47 -24 -38 -33 Q-15 -18 41 -29 Q49 -22 49 -13 Q-11 3 -48 -12Z',
      wash(0,-32,0,-5,l,p,p,s),d,1.96);
    path('M-40 -28 Q-12 -15 40 -25 M-34 -13 L-18 -10',null,'#ffe6b588',1.8);
    path('M-25 -10 Q7 -5 43 -15',null,d,.85);
    path('M9 -21 L17 -22 L13 -18 L18 -18 L8 -9 L11 -15 L6 -15Z','#ffedb7');
    oval(-44,-17,7.2,8,p,d,1.6,.26);
    path('M-49 -18 L-47 -21 M-43 -12 L-40 -14',null,l,1.4);
    oval(-14,16,7.8,4.2,'#ee805bad');oval(38,12,6,3.9,'#ee805b9c');
    for(let x of [-17,-13,35,39]) line(x, x<0?17:13,x+2,x<0?14:10,'#ffdbacb0',1.3);
    const eyes='#3d322b';
    if(expression==='ouch'||expression==='happy'){
      path(expression==='happy'?'M-7 8 Q-3 -1 3 7 M24 6 Q28 -3 33 5':'M-7 3 L1 8 L-6 11 M33 1 L25 6 L33 9',null,eyes,3.2);
    } else {
      for(const [x,y] of [[-2,7],[29,5]]) {
        oval(x,y,3.7,5.5,eyes);
        oval(x-.65,y-1.9,1.12,1.24,'#fff3cd');
      }
      if(expression==='rush') path('M-8 -2 L1 1 M26 -1 L33 -4',null,eyes,2.6);
    }
    if(expression==='happy'||expression==='rush'){
      path('M8 14 Q13 16 20 13 Q17 27 8 14Z','#824039',eyes,1.9);
      path('M11 18 Q14 16 17 18 Q14 22 11 18','#fb9074');
    } else path(expression==='ouch'?'M9 20 Q12 13 19 18':'M9 15 Q14 21 19 14',null,eyes,2.5);
  }
  // Bake the detailed grain only once, then rotate it under the expression.
  const stamps={};
  function plate(key,draw) {
    if(!stamps[key]) {
      const prior=c,a=document.createElement('canvas');a.width=a.height=320;
      use(a.getContext('2d'));c.translate(160,160);c.scale(3,3);draw();
      stamps[key]=a; c=prior;
    }
    c.drawImage(stamps[key],-160/3,-160/3,320/3,320/3);
  }
  function marble(x,y,r,iron,id=0,angle=0,wind=0,expression='',stretch=0) {
    c.save();c.translate(x,y);c.scale(r/50*(1+stretch),r/50*(1-stretch));
    ribbon(id,wind);
    c.save();c.rotate(angle);plate('b'+iron,()=>globe(iron));c.restore();
    plate('f'+id+expression,()=>face(id,expression));c.restore();
  }
  function gate(x,y) {
    c.save();c.translate(x,y);
    shadow(13,1,42,7);
    path('M1 -104 L11 -112 L31 -110 L31 -7 L21 0Z','#a66a43',ink,1.55);
    path('M1 -104 L10 -112 L31 -110 L22 -102 Z','#fee1a5',ink,1.4);
    path('M0 -104 L22 -102 L22 -2 L1 0 Z',wash(0,-28,20,-28,'#f6c883','#e6a767','#d79357'),ink,1.65);
    path('M4 -101 L5 -49 M4 -43 L4 -4 M9 -100 C7 -87 17 -79 12 -61 M14 -56 C9 -34 16 -33 14 -5 M26 -72 L26 -18',null,'#945731a8',.88);
    path('M2 -100 L2 -6 M17 -87 L18 -72 M11 -29 L12 -20',null,'#ffe5ac',1.15);
    oval(10,-76,2,5,null,'#ae703d',1);
    // Hinges and painted diagonal hazard stripes.
    for(const a of [-99,-18]){
      c.save();c.translate(0,a);
      path('M-2 0 L24 1 L24 13 L-2 12Z','#77837d','#5d4e3e',1.2);
      path('M24 1 L33 -7 L33 4 L24 13Z','#69746b','#5d4e3e',1.2);
      line(0,2,22,3,'#e8e0b6',1);
      rivet(4,6,2.45,true);rivet(17,6,2.45,true);c.restore();
    }
    path('M1 -74 L22 -85 L22 -77 L1 -66Z M1 -27 L22 -38 L22 -30 L1 -19Z','#c4593b','#96402e',.7);
    oval(9,-51,18,18,'#a35a37','#774531',1.3);
    oval(7,-52,17,17,'#faeac6','#8c5437',1.25);
    oval(7,-52,13.4,13.4,'#d46143','#ab4c35',.7);
    oval(7,-52,8.8,8.8,'#fff1ce');
    oval(7,-52,4.8,4.8,'#cb5537');
    path('M-5 -63 Q2 -71 14 -66 M19 -46 L16 -42',null,'#ffefce',1.15);
    c.restore();
  }
  function flag(x,y,finish=true) {
    c.save();c.translate(x,y);
    line(0,0,0,-116,ink,4);line(-.6,-1,-.6,-116,'#f1cd82',1.7);
    rivet(0,-117,4,true);
    if(finish) {
      for(let i=0;i<6;i++) for(let j=0;j<4;j++) {
        const dy=k=>Math.sin(k*1.1)*3.3+j*8-111,x=i*8;
        const p=new Path2D();
        p.moveTo(x,dy(i));p.lineTo(x+8,dy(i+1));p.lineTo(x+8,dy(i+1)+8);p.lineTo(x,dy(i)+8);
        p.closePath();pen(p,(i+j)%2?'#4d5951':'#fff8dc','#73604c',.56);
      }
    } else {
      path('M1 -111 Q23 -103 46 -110 L34 -96 L43 -84 Q22 -78 1 -85Z','#de694c','#8b4132',1.35);
      path('M6 -107 Q17 -102 33 -105 M6 -89 L19 -87',null,'#f7aa74',1.6);
      path('M14 -101 L25 -95 L14 -91Z','#fff0be');
    }
    c.restore();
  }
  function arrow(x,y,sz,fill,lineColor) {
    c.save();c.translate(x,y);c.scale(sz,sz);
    path('M-11 -12 L-2 -12 L10 0 L-2 12 L-11 12 L0 0Z',fill,lineColor,1.25);
    path('M-7 -10 L-3 -10 L5 -2',null,'#fff4b4',1.45);c.restore();
  }

  function track(t,left,right) {
    const at=x=>floorAt(tileAt(t,x),x)+R;
    const ridge=new Path2D();
    left=Math.floor(left/6)*6-75;right+=75;
    for(let x=left;x<right;x+=5) ridge.lineTo(x,at(x)+.28*Math.sin(x/11));
    function band(dy,w,col) {
      c.save();c.translate(0,dy);pen(ridge,null,col,w);c.restore();
    }
    band(18,25,'#9768430d');band(16,23,'#94684314');
    band(-8,70,'#906141');band(-8,67,'#c0814e');
    band(9,27,'#d29860');band(16,14,'#c38553');band(19,1.25,'#f9d186a6');
    band(-20,46,'#79583f');band(-20,43,'#efd2a0');
    band(-33,12,'#e5be89');band(-38,2,'#fbe4ba');band(-28,1,'#a9744955');
    band(-7,9,'#f4daa9');band(-1,2.5,'#fff0c8');band(5,1.4,'#f2c489');
    for(let i=Math.floor(left/34);i<right/34;i++) {
      const x=i*34, y=at(x);
      const dy=(at(x+3)-at(x-3))/6;
      c.save();c.translate(x,y);c.transform(1,dy,0,1,0,0);
      if (i%4===0){
        line(0,-41,0,24,'#81523d',1.05);line(2,-40,2,21,'#fff3c893',1.3);
        rivet(9,13,2.75);rivet(-9,13,2.75);
      } else {
        const k=rand(i)*7;
        line(-15,9+k,11+k,8+k,'#8a4f3695',.85);
        if(i%4===2) {
          oval(2,14,8,3,'#b96c4066','#a86643',.8);oval(2,14,3.4,1,'#9b583f');
        } else line(-8,18,10,18.8,'#f4ca87a1',1.3);
        line(-11,-15-k,5+k,-16-k,'#bd865473',.85);
        line(0,-9,11,-9,'#ffeac395',1.1);
      }
      c.restore();
    }
    for(const s of t.tiles) {
      if (s.x>right || s.end<left || !s.depth) continue;
      water(s,left,right);
    }
  }
  function water(s,left,right) {
    const outline=new Path2D();
    outline.moveTo(s.x,R-41);
    for(let x=s.x;x<=s.end;x+=4) outline.lineTo(x,floorAt(s,x)+R);
    outline.lineTo(s.end,R);outline.lineTo(s.end,R-41);outline.closePath();
    c.save();c.clip(outline);
    c.fillStyle=wash(0,-12,0,s.depth+20,'#82cbc8df','#abe0d7dc','#83c9c8c9','#4799afba');
    c.fill(outline);
    for(let i=Math.max(0,Math.floor((left-s.x)/59));i<s.w/59 && i*59+s.x<right;i++){
      const x=s.x+i*59;
      for(let k=1;k<=6;k++){
        const y=7+rand(i*127+k)*(s.depth-6), dx=rand(i+50*k)*55;
        line(x+dx,y,x+dx+11+rand(k+i)*27,y-.7,'#f4ffed45',1.1+rand(k*i)*1.7);
      }
      if (i%4===2) {
        c.save();c.translate(x,0);
        path('M0 -10 L-58 135 L-23 130 L17 -10Z M26 -10 L-16 128 L-8 121 L30 -10Z','#fff9d924');
        c.restore();
      }
      for(let k=0;k<4;k++) {
        const dx=x+rand(i*4+k)*54, y=21+rand(i*34+k+1)*s.depth, r=rand(i*6+k)*3.8+.95;
        oval(dx,y,r,r,'#b0e1d842','#f5f7e7d6',.91);
        if (r>2.2) oval(dx-1,y-1,.95,.95,'#ffffe9cc');
      }
    }
    c.restore();
    line(s.x,R-41,s.end,R-41,'#528f91',1.5);
    line(s.x+1,R-39,s.end-1,R-39,'#faffea',1.3);
    for(let x=s.x+10;x<s.end-30;x+=39) {
      const y=rand(Math.floor(x))*25-11;
      line(x,y,x+14,y+.4,'#e7ffefa3',1.6);
      line(x+18,y-.5,x+22,y-1,'#e8ffffae',1.3);
    }
  }
  function surface(s,left,right,clock) {
    const wave=new Path2D();
    const start=Math.max(s.x,left-15),end=Math.min(s.end,right+15);
    for(let x=start;x<=end;x+=3) {
      const h=Math.min(1,(x-s.x)/40,(s.end-x)/40);
      wave.lineTo(x,R-10+(Math.sin(x/13+clock*3.8)+Math.sin(x/6+clock*2.3)*.6)*2.05*h);
    }
    pen(wave,null,'#448d947a',4.4);
    c.translate(0,-1);pen(wave,null,'#f5ffefea',2.8);c.translate(0,1);
    for(let x=s.x+17;x<s.end-20;x+=27) {
      const y=26+Math.sin(x*.35+clock*3)*2;
      line(x,y,x+10,y+.6,'#e8fff3a3',1.8);
    }
  }
  function lane(pad,depth,lit,clock) {
    c.save();
    c.translate(pad.x,pad.deep?depth+R-6:0);
    path('M-3 0 Q0 -6 7 -7 L107 -7 Q116 -6 117 0 L112 6 L2 6Z',lit?'#f8dfa4':'#3b8c90','#42787b',1.3);
    line(5,-4,108,-4,'#d8f5dc',1.4);
    for(let i=0;i<4;i++) {
      const x=i*26+18;
      const y=-14+Math.sin(i+clock*5)*1.7;
      arrow(x,y,1.12,lit?'#ffeecd':'#ffbe48','#99562c');
    }
    c.restore();
  }
  function streak(x,y,shade) {
    c.save();c.translate(x,y);
    path('M-47 5 Q-75 -1 -98 5 M-53 13 Q-72 9 -84 14 M-65 -5 L-73 -5',null,shade,1.65);
    c.restore();
  }
  function particle(o) {
    c.save();c.translate(o.x,o.y);c.rotate(o.a);
    c.globalAlpha*=Math.min(1,o.life*4);
    c.scale(o.size,o.size);
    if(o.kind==='chip') {
      path('M-7 -3 L9 -2 L5 0 L10 3 L-8 2 L-5 0 Z',o.col,'#955237',.87);
      line(-3,-1,6,-1,'#ffe6a5',1.15);
    } else if(o.kind==='drop') {
      path('M0 -6 Q8 5 0 6 Q-7 5 0 -6Z','#87d9d7','#4d969f',.86);oval(-1,1,1,2,'#fffde9');
    } else if(o.kind==='star') {
      path('M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8Z',o.col,'#c68a45',.65);
    } else oval(0,0,4,3,o.col);
    c.restore();
  }
  function rider(r,id,clock,ox,oy,effects,reduced) {
    const x=r.x+ox, y=r.y+oy;
    const hit=!!r.recoil, speedy=r.boost>0;
    const face=hit?'ouch':r.finished?'happy':speedy||r.iron?'rush':'';
    const angle=clamp((r.vy||0)*.00044,-.17,.18);
    const wind=reduced?0:Math.sin(clock*14+id*3)*.11+angle;
    const sz=id===1?R*.84:R;
    shadow(x,y+sz-1,sz*1.24,5);
    if (speedy||r.vx>289) streak(x,y,speedy?'#df9637':'#9875568e');
    const boost=effects&&effects.pop>0?Math.sin(effects.pop*Math.PI*6)*.072:0;
    marble(x,y,sz,r.iron,id,r.rot,wind,face,hit?.067:boost);
    if (id===0 && effects && effects.ring>0) {
      c.save();c.globalAlpha=effects.ring*3.4;
      oval(x,y,50-effects.ring*89,50-effects.ring*89,null,r.iron?'#7499a7':'#efa54a',2);c.restore();
    }
  }
  function heightRatio(w,h) {return w/h>2 ? 336:344;}
  function scene(context,w,h,state) {
    use(context);
    const {t,r,ai,ghost,fx,clock,reduce,ready}=state;
    const narrow=w/h<1.05;
    const zoom=clamp(w/(narrow?463:780),.54,2.56);
    const scale=Math.min(zoom,h/(heightRatio(w,h)));
    const focus=narrow?.245:.26;
    const loc=w*focus;
    const left=r.x-loc/scale,right=r.x+(w-loc)/scale;
    // Ease the framing between high gates and the bottom of the trough.
    let low=4,high=-60;
    for (const s of t.pools) if(s.x<right+60 && s.end>left-60) low=Math.max(low,s.depth);
    for (const g of t.gates) if(g.x<right+60 && g.x>left-60) high=Math.min(high,g.y-84);
    const focusY=h*(narrow?.457:.416)-clamp(r.y,-90,145)*scale*.275;
    const target=clamp(focusY,Math.max(-high, r.x<95?131:0)*scale+2, h-(low+57)*scale-2);
    const follow=fx.viewH===h && fx.viewW===w && !reduce;
    const base=follow ? target+(fx.base-target)*Math.exp(-11*(clock-fx.last)) : target;
    fx.base=base;fx.last=clock;fx.viewH=h;fx.viewW=w;
    c.save();
    c.translate(loc-r.x*scale,base+(reduce?0:fx.kick*Math.sin(clock*83)));
    c.scale(scale,scale);
    track(t,left,right);
    if(left<6) {
      flag(-91,R-40,false);
      line(0,R-41,0,R,'#fff9da',3);
    }
    if(right>t.length-65) {
      flag(t.length,R-40);
      line(t.length,R-41,t.length,R,'#fff9e1',7);
      for(let j=0;j<5;j++) line(t.length,-15+j*8,t.length,-11+j*8,cool,6);
    }
    const waters=t.pools.filter(s=>s.end>=left && s.x<=right);
    for(const s of waters) for(const p of s.pads) lane(p,s.depth,r.pad===p.id,clock);
    if (ghost && !ready && ghost.x>left-60 && ghost.x<right+50) {
      c.save(); c.globalAlpha=.46;
      rider(ghost,2,clock,0,-17,null,reduce);c.restore();
    }
    if(ai.x>left-60 && ai.x<right+70) {
      c.save();c.globalAlpha=.9;
      rider(ai,1,clock,ready?-32:-9,-39,null,reduce);c.restore();
    }
    for (const g of t.gates) {
      if (g.id>=r.gate && g.x<right+30 && g.x>left-55) gate(g.x,g.y+R);
    }
    if(r.trim>=0 && r.wet) {
      const pool=waters.find(s=>s.x<=r.x&&r.x<s.end);
      if(pool) {
        const x=r.x+50,y=pool.depth*r.trim/100;
        c.save();
        line(x,0,x,pool.depth,'#fffce4',5);
        line(x,0,x,pool.depth,'#4e7f83',2);
        for(let i=0;i<=4;i++)line(x-5,pool.depth*i/4,x+5,pool.depth*i/4,'#4e7f83',2);
        c.setLineDash([6,5]);
        line(r.x-35,y,x,y,'#fff5cd',3);
        c.setLineDash([]);
        oval(x,y,8,8,'#ffcd58','#895328',2);
        oval(x-2,y-2,3,3,'#fff5cd');
        c.restore();
      }
    }
    rider(r,0,clock,0,0,fx,reduce);
    for(const s of waters) surface(s,left,right,clock);
    for(const p of fx.dust) particle(p);
    c.restore();
  }
  return {use,scene,paper,marble,shadow,gate,flag,arrow,particle,streak,oval,path,line,pen,rivet,wash,water,surface,track,rand};
})();
