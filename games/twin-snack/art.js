/* All artwork is drawn in local coordinates, one tile = 100 units. */
const TwinArt = (() => {
  'use strict';
  let c;
  const ink='#684b39', paper='#fff5da', eye='#452f29';
  const red='#c45541', blue='#416d91';
  const layers = new Map();
  const point = (r,i) => [i%r.w*100+50, Math.floor(i/r.w)*100+50];
  function place(x,y,s,fn,angle=0,sy=s) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,sy);fn();c.restore();
  }
  function random(seed) {
    return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function paint(path,fill,stroke,width) {
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
  }
  function p(d,fill,stroke,width=1.8) {
    const path=new Path2D(d);paint(path,fill,stroke,width);return path;
  }
  function l(d,color=ink,width=1.8) {p(d,null,color,width)}
  function oval(x,y,rx,ry,fill,stroke,width=2,angle=0) {
    const a=new Path2D();a.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    paint(a,fill,stroke,width);
  }
  function wash(x,y,r,...tones) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    tones.forEach((color,i)=>g.addColorStop(i/(tones.length-1),color));return g;
  }
  function shade(w=39,y=31,h=10){
    place(0,y,1,()=>oval(0,0,w,w,wash(0,0,w,'#6743204a','#75512f2c','#64472c00')),0,h/w);
  }
  function leaf(x,y,s,a) {
    place(x,y,s,()=>{
      p('M0 0Q3 -21 32 -15Q22 6 0 0Z',wash(7,-12,25,'#c6da7d','#9fb967','#719055'),'#59633c',1.6);
      l('M1 0Q10 -8 25 -12M13 -7l4 -5M11 -6l7 1','#59633cb0',1.1);
      l('M7 -10Q11 -14 20 -15','#f7ecb9b0',1.35);
    },a);
  }
  function apple(){
    shade(36,30);
    const outline='M0 -22C-21 -32 -36 -15 -32 4C-30 19 -18 36 -5 31Q0 29 5 31C21 36 34 11 32 -5Q28 -32 0 -22Z';
    p(outline,wash(-12,-11,49,'#ffb87c','#f97753','#d74e3b','#b33e33'),'#893e2e',2.3);
    p('M-28 5Q-19 30 0 24Q16 31 29 8Q19 37 5 30Q0 28 -5 30Q-18 34 -28 5','#9c362b4f');
    l('M-26 -6Q-24 -16 -16 -17','#fff5cd',4.7);
    oval(-26,2,2,2.6,'#fff0cd');
    l('M-7 -20Q0 -15 8 -21','#9e3f25',1.6);
    l('M0 -19Q1 -31 -6 -37','#795337',4);
    l('M1 -20Q2 -32 -5 -38','#c4945c',1.2);
    leaf(0,-28,.88,.04);
    l('M17 21l6 -8M12 24l3 -3M18 13l3 -4','#ffd3ab9c',1.25);
    oval(-16,17,1.2,1.3,'#fff0a2');oval(-20,13,1,1,'#fbe6a9');
  }
  function berry(){
    shade(38,31,11);
    leaf(-4,-20,.85,-.35);leaf(-2,-21,.72,-2.12);
    function one(x,y,s,a) {
      place(x,y,s,()=>{
        p('M-20 0C-18 -27 18 -26 20 -2C23 25 -22 29 -20 0Z',
          wash(-7,-10,34,'#b6d5ed','#829ed5','#546fa2','#404e82'),'#3f5275',2.1);
        p('M0 -6l3 -6 2 6 7 1 -6 4 1 6 -6 -4 -6 4 1 -7 -6 -4Z','#4c5789','#414d74',1.25);
        l('M-14 -5Q-12 -11 -7 -13','#e3f9f9',3.2);
        oval(-14,1,1.35,1.6,'#c9e2fe');
        l('M5 15l6 -4M9 16l5 -4','#d4e3ff93',1.2);
      },a);
    }
    one(15,-7,.95,.42);one(-15,-4,.97,-.46);one(4,13,1.09,.1);
  }
  function rock(n) {
    place(0,0,n===1?.96:1,()=>{
      shade(47,32,11);
      const d='M-40 17Q-39 2 -31 -16Q-29 -21 -23 -24L-3 -34Q2 -36 8 -34L27 -26Q31 -24 33 -17L40 13Q42 21 34 25L16 34Q12 36 5 35L-27 31Q-42 29 -40 17Z';
      p(d,wash(-15,-26,77,'#e0ddc6','#c9c8b5','#aaa995'),'#797867',1.9);
      p('M-30 -16Q-17 -22 -1 -32L23 -25L27 -18L12 -8L-15 -7Z','#e9e4d1');
      p('M12 -8L30 -19L39 18L12 32L7 22Z','#9b9c8f99');
      p('M-39 21Q-38 28 -25 29L11 34L6 23L-20 20L-29 7Z','#9e9d8a75');
      l('M-25 -15L-14 -8L12 -8L29 -20M12 -8L8 15M-34 4L-29 8L-18 21L0 22M16 19l8 -8m-6 12l12 -13m-6 12l5 -5','#868673ad',1.25);
      l('M-23 -19L-3 -29M-8 -10L10 -10','#fffcecbd',2.25);
      oval(-18,3,3,2,'#a6a28f');oval(-12,7,1.8,1.45,'#aaa798');oval(-4,1,1.6,1.1,'#9d9c86');
    },[-.06,.08,.02][n]);
  }
  function cap(side) {
    if (side) {
      p('M-18 -28 Q-25 -46 -10 -37 L-4 -34 C-3 -50 8 -49 9 -35 Q26 -43 18 -29 Q3 -23 -18 -28Z',
        wash(-5,-43,23,'#a7cde7','#6597c9','#52759f'),'#4b6079',2);
      l('M-10 -31l-4 -4M3 -41l1 7M14 -32l3 -3','#dceef6',2);
    } else {
      l('M-1 -30Q-3 -40 -10 -43','#744832',4.7);
      l('M-2 -32Q-4 -39 -10 -42','#e7ac75',1.4);
      leaf(-1,-34,.91,.1);
    }
  }
  // Compact faces use the same silhouettes and fruit-shaped crests as the board.
  function face(side,dx=0,dy=0,mood='smile') {
    const contour=side?'#405777':'#884b38';
    const crown=side?'M-40 -1C-38 -24 -22 -35 1 -34C25 -35 42 -19 41 4C39 27 22 37 1 36C-23 36 -44 24 -40 -1Z':
      'M-42 4C-43 -19 -23 -38 -5 -34Q0 -31 6 -34C23 -38 42 -20 42 4C42 26 23 36 0 36C-20 36 -41 25 -42 4Z';
    p(crown,side?wash(-11,-18,60,'#b7e2ed','#87bde0','#639dca','#5380ac'):wash(-12,-16,60,'#ffc096','#ff9270','#ef7658','#d65c47'),contour,2.45);
    cap(side);
    l('M30 -17q5 5 6 13M34 14q-3 7 -8 9M37 12l-3 7M-37 3l1 6',side?'#40668772':'#c45d4091',1.1);
    l('M-31 7l-2 6m5 -4l-2 6m59 -6l-2 5','#fff0c282',1.5);
    l('M-32 -12Q-29 -20 -22 -23',side?'#eefaf8cb':'#fff2ceca',3.1);
    oval(-34,-6,1.7,1.8,'#fff2dcab');
    const cream=wash(0,12,36,'#fff9e7','#fff1cf','#f5d7b5');
    p('M-34 14 Q-29 6 -16 6 Q-8 6 0 3 Q8 6 18 6 Q34 7 34 17 C26 40 -28 40 -34 14Z',cream);
    l('M-25 25Q-14 34 1 33T27 24','#d9a27b7a',1.6);
    for(const f of [-1,1]){
      oval(26*f,9,10,6,wash(26*f,9,10,'#ef846dcc','#f493786e','#eb785400'));
      l('M'+(26*f-3)+' 11l2 -4m2 4l2 -4','#bb645095',1.1);
      place(f*16+dx*4,-2+dy*6,1,()=>{
        if(mood==='sad') {
          l(f<0?'M-5 -7Q-1 -6 4 -11':'M-4 -11Q1 -6 5 -7',eye,2.1);
          oval(0,2,3.45,4.3,eye);
          oval(-1,.5,1.25,1.3,'white');
        }
        else if(mood==='happy') l('M-5 1Q0 -7 5 1',eye,3.2);
        else if(mood==='ouch') l(f<0?'M-4 -4L3 0L-4 3':'M4 -4L-3 0L4 3',eye,2.9);
        else if(mood==='blink') l('M-4 1Q0 3 4 1',eye,2.6);
        else {
          oval(0,0,4.2,5.9,eye);
          oval(-1.1,-2.5,1.5,1.7,'#fffced');
          oval(1,2.7,.9,1.1,'#b9976e');
        }
      });
      oval(f*3+dx*4,7+dy*3,1,1.35,'#91664c');
    }
    place(dx*4,dy*3,1,()=>{
      if(mood==='sad')l('M-6 20Q0 14 6 20',eye,2.4);
      else if(mood==='ouch')oval(0,17,3.4,4,ink);
      else if(mood==='happy'||mood==='hungry'){
        p('M-9 14Q0 16 9 14C9 28 -7 28 -9 14Z','#84403a',eye,2);
        p('M-5 20Q0 16 6 20Q0 27 -5 20Z','#f98b82');
        if(mood==='hungry'){
          c.save();c.scale(dx<-.2?-1:1,1);
          p('M-3 21Q0 18 5 19Q10 23 17 20L14 24L17 27Q8 28 -3 23','#f48178','#8f4138',1.1);
          c.restore();
        }
      }else l('M-8 15Q0 23 8 15',eye,2.4);
    });
    if(side)l('M-11 -22l5 5 5 -5 6 5 5 -5','#4f7eab',2.5);
    else {
      oval(-6,-22,2.6,3,'#dc6951');oval(1,-18,2.4,2.85,'#d76751');oval(6,-24,2.1,2.4,'#d96857');
    }
  }
  function candy(){
    shade(32,29,7);
    const d='M-8 -26Q0 -49 8 -26L14 -14 30 -12Q48 -9 32 5L23 13 26 28Q28 45 11 34L0 28 -12 34Q-29 43 -26 26L-23 13 -34 3Q-48 -11 -27 -13L-14 -14Z';
    p(d,wash(-9,-19,58,'#fff8b5','#ffd15a','#ed873c'),'#955830',2.6);
    l('M-29 -7Q-12 -7 -8 -12L0 -28','#fff8ce',3.8);
    oval(-10,3,2.7,4,ink);oval(10,3,2.7,4,ink);
    l('M-5 10Q1 17 6 10',ink,2.3);
    sparkle(27,-26,.89);
  }
  const treat=(r,s,i)=>({a:apple,b:berry,x:candy})[TwinPuzzle.fruit(r,s,i)];
  function gold(){
    p('M-25 21C-40 0 -16 -27 33 -35C21 -11 36 35 -19 28Z',wash(8,-28,58,'#ffe894','#fac660','#e69d36'),'#975832',2.6);
    l('M-36 37Q-27 15 19 -19M-6 6l1 -18M-17 17l20 1M7 -7l13 -2','#a56b35',2.6);
    l('M-20 -2Q-10 -16 17 -25','#fff6cf',3);
  }
  function sparkle(x,y,s,fill='#fff3ae',outline='#ad752f') {
    place(x,y,s,()=>p('M0 -12Q1 -2 10 0Q1 2 0 12Q-2 2 -10 0Q-2 -2 0 -12Z',fill,outline,1.6));
  }
  function arrow(color) {
    p('M-23 -5L1 -5L0 -16Q0 -20 5 -17L25 -2Q28 0 25 2L4 17Q0 20 1 14L2 5L-23 6Q-27 3 -23 -5Z',color,'#fff9ed',3.5);
  }
  function fit(canvas,w,h,pixel=window.devicePixelRatio||1) {
    const width=Math.max(1,Math.round(canvas.clientWidth*Math.min(3,pixel)));
    const height=Math.max(1,Math.round(canvas.clientHeight*Math.min(3,pixel)));
    if (width!==canvas.width||height!==canvas.height) {
      canvas.width=width;canvas.height=height;
    }
    c=canvas.getContext('2d');
    c.setTransform(width/w,0,0,height/h,0,0);
    c.clearRect(0,0,w,h);c.lineCap=c.lineJoin='round';
  }
  function symbol(canvas,key) {
    if(key==='badge') {
      fit(canvas,230,130);
      place(115,63,1,()=>{
        shade(95,50);l('M-53 -4Q-51 64 -5 22Q46 -17 52 0',ink,38);
        l('M-53 -4Q-51 64 -5 22Q46 -17 52 0','#edba61',34);
        place(-42,-2,1,()=>face(0,1,0,'happy'),-.19);
        place(43,-3,1,()=>face(1,-1,0,'happy'),.16);
        place(-12,29,.87,apple,-.22);place(19,32,.72,berry,.13);
        sparkle(-97,-17,.86);sparkle(94,-31,.9);sparkle(101,-15,.5);
      });
    } else if(key==='logo') {
      fit(canvas,220,112);
      l('M50 56C110 121 115 -12 175 61',ink,39);
      l('M50 56C110 121 115 -12 175 61','#edbb68',34);
      place(50,53,1,()=>face(0,1,0),-.12);
      place(170,62,1,()=>face(1,-1,0),.14);
    } else {
      fit(canvas,100,100);place(50,51,1,()=>({
        apple,berry,candy,gold,red:()=>face(0,.8,0,'hungry'),blue:()=>face(1,.8,0,'hungry')
      })[key]());
    }
  }
  function tileFrame(w,h) {
    const x=w*100+12,y=h*100+12;
    return 'M34 -12Q'+(x*.41)+' -14 '+(x-36)+' -12Q'+(x+1)+' -12 '+x+' 24L'+x+' '+(y-38)+'Q'+x+' '+y+' '+(x-38)+' '+y+'Q'+(x*.62)+' '+(y+3)+' 25 '+y+'Q-12 '+y+' -12 '+(y-38)+'L-12 25Q-12 -12 34 -12Z';
  }
  function floor(r,small=false) {
    const rng=random(28), frame=tileFrame(r.w,r.h);
    place(-1,4,1,()=>p(frame,'#c1b28c90','#98815566',2));
    p(frame,'#c2ceaa','#697754',2);
    c.setLineDash([4.5,5.6]);l(frame,'#fcf7dcb0',1.6);c.setLineDash([]);
    for(let i=0;i<r.grid.length;i++) {
      const [x,y]=point(r,i), odd=(i%r.w+Math.floor(i/r.w))%2;
      if(r.grid[i]==='-')continue;
      place(x,y,1,()=>{
        const d='M-35 -49 Q-10 -50 36 -49 Q49 -49 49 -36 L49 36 Q49 49 36 49 Q4 50 -36 49 Q-49 49 -49 36 L-49 -36 Q-49 -49 -35 -49Z';
        place(0,1,1,()=>p(d,'#9f9976'));
        p(d,odd?'#f9efd5':'#fff6df','#c0b78f',1.15);
        if(!small){
          l('M-46 1L-46 -32Q-47 -46 -34 -46L31 -46','#fffdf0c7',2);
          l('M-39 46L34 46Q45 46 46 35','#b8986232',2);
          for(let k=0;k<9;k++)oval(rng()*80-40,rng()*80-40,.6+rng()*.9,.5+rng()*.5,'#9568331b');
        }
        if(r.grid[i]==='#')rock(i%3);
      },rng()*.012-.006);
    }
  }
  function food(r,s,skip=-1) {
    r.fruits.forEach(i=>{
      if(!(s.charCodeAt(0)&r.bits[i])||skip===i)return;
      const [x,y]=point(r,i);
      place(x,y,1.04,treat(r,s,i),.05*(i%4-2));
    });
  }
  function smooth(points) {
    const path=new Path2D();
    path.moveTo(...points[0]);
    for(let i=1;i<points.length-1;i++){
      const [x,y]=points[i], [a,b]=points[i-1],[u,v]=points[i+1];
      const f=Math.min(.34,34/Math.hypot(x-a,y-b)),g=Math.min(.34,34/Math.hypot(u-x,v-y));
      path.lineTo(x+(a-x)*f,y+(b-y)*f);
      path.quadraticCurveTo(x,y,x+(u-x)*g,y+(v-y)*g);
    }
    path.lineTo(...points.at(-1));return path;
  }
  const mix=(a,b,t)=>a.map((k,j)=>k*(1-t)+b[j]*t);
  function tube(pts,dots) {
    const path=smooth(pts);
    place(-1,6,1,()=>paint(path,null,'#71562e35',56));
    place(0,3,1,()=>paint(path,null,'#894e3533',57));
    paint(path,null,'#8e6338',56);
    paint(path,null,'#d99548',52);
    place(0,-2,1,()=>paint(path,null,'#f3bf64',47));
    place(-.5,-5,1,()=>paint(path,null,'#ffd880',35));
    c.setLineDash([10,5,3,42]);
    place(-1,-16,1,()=>paint(path,null,'#fff6b78c',2.6));
    c.setLineDash([]);
    for(const [x,y,a] of dots){
      place(x,y,1,()=>{
        oval(-1,0,10,13,'#fff2b1');
        oval(10,9,3.6,4.6,'#fff1b4');
        oval(-11,-10,3.3,4.4,'#fff1b4');
        l('M-20 -12Q-12 0 -21 11M19 -10Q24 1 18 12','#bf803a85',1.7);
      },a);
    }
  }
  function sample(path,k) {
    const n=Math.floor(k);
    if(n>=path.length-1)return path.at(-1);
    return mix(path[n],path[n+1],k-n);
  }
  // Trim a moving window along the old cells. Keep the bends in the polyline
  // until the trailing head has actually crossed them, even at a corner.
  function pose(r,s,anim) {
    const body=Array.from(s.slice(1),v=>point(r,v.charCodeAt(0)));
    let start=0,end=body.length-1;
    if(anim){
      const {from,to,move,t}=anim;
      if(from.length===to.length) {
        if(move>=4)body.unshift(point(r,from.charCodeAt(1)));
        else body.push(point(r,from.charCodeAt(from.length-1)));
      }
      start=move>=4?(from.length===to.length?t:0):1-t;
      end=body.length-1-(move<4?(from.length===to.length?t:0):1-t);
    }
    const pts=[sample(body,start)],dots=[];
    for(let i=Math.floor(start)+1;i<end;i++) pts.push(body[i]);
    pts.push(sample(body,end));
    for(let k=0;k<body.length;k++){
      const u=k+(anim?(anim.move>=4?anim.t:1-anim.t):0);
      if(u<start+.37||u>end-.37)continue;
      let [x,y]=sample(body,u);
      const v=Math.round(u);
      if(v>0&&v<body.length-1&&Math.abs(u-v)<.37){
        const f=9*(1-Math.abs(u-v)/.37)/100;
        x+=(body[v-1][0]+body[v+1][0]-2*body[v][0])*f;
        y+=(body[v-1][1]+body[v+1][1]-2*body[v][1])*f;
      }
      const [a,b]=sample(body,u-.32),[m,n]=sample(body,u+.32);
      dots.push([x,y,Math.atan2(n-b,m-a)]);
    }
    return {pts,dots};
  }
  function gaze(r,s,side,x,y) {
    let best=Infinity,dx=0,dy=0;
    for(let i of r.fruits){
      if(!(s.charCodeAt(0)&r.bits[i])||(r.grid[i]!=='x'&&side!==+(TwinPuzzle.fruit(r,s,i)==='b')))continue;
      const [a,b]=point(r,i),d=Math.hypot(a-x,b-y);
      if(d<best){dx=(a-x)/d;dy=(b-y)/d;best=d}
    }
    return [dx,dy,best];
  }
  function snake(r,s,mode={}) {
    const {anim,side,time=0,bump,bite,mini,won,cover}=mode;
    const {pts,dots}=pose(r,s,anim);
    tube(pts,dots);
    [0,1].forEach(k=>{
      const [x,y]=k?pts.at(-1):pts[0],active=k===side;
      const [dx,dy,d]=gaze(r,s,k,x,y);
      const ouch=!!bump&&active;
      const chew=bite&&bite.side===k?Math.sin(Math.PI*bite.t):0;
      const hop=chew*6;
      const blink=!mini&&((time+830*k+1740)%4800)<115;
      const mood=mode.dead?'sad':ouch?'ouch':won||chew>.05?'happy':blink?'blink':d<121?'hungry':'smile';
      place(x,y,1,()=>{
        shade(46,36,12);
        if(active&&!won) {
          oval(0,0,47,46,'#fff7da85','#fff9e4',5);
          oval(0,0,47,46,null,k?blue:red,3.3);
        }
        const wiggle=ouch?Math.sin(bump.t*Math.PI*4)*5:0;
        const sx=1+.08*chew,sy=1-.09*chew;
        place(wiggle,-hop+(mini?0:1.1*Math.sin(time/540+k)),sx,()=>face(k,dx,dy,mood),dx*.105+(cover?dx*.08:0),sy);
      });
    });
  }
  // Static paint is reused while the snake slides, blinks or reacts.
  function landscape(canvas,r,s,anim) {
    const key=[r.grid,r.w,s.charCodeAt(0),canvas.width,canvas.height].join(';');
    if(!layers.has(key)){
      const sheet=document.createElement('canvas'),old=c;
      sheet.width=canvas.width;sheet.height=canvas.height;
      c=sheet.getContext('2d');c.setTransform(old.getTransform());c.lineCap=c.lineJoin='round';
      floor(r);food(r,s);
      c=old;
      if(layers.size>1)layers.delete(layers.keys().next().value);
      layers.set(key,sheet);
    }
    c.save();c.resetTransform();c.drawImage(layers.get(key),0,0);c.restore();
    if(anim&&anim.from.length<anim.to.length) {
      const j=TwinPuzzle.head(anim.to,anim.move>>2);
      place(...point(r,j),1.04*(1-anim.t),treat(r,anim.from,j));
    }
  }
  const pad=22;
  let grain;
  function finishPaper(){
    if(!grain){
      grain=document.createElement('canvas');grain.width=grain.height=192;
      const ctx=grain.getContext('2d'),data=ctx.createImageData(192,192),rand=random(329);
      for(let i=0;i<data.data.length;i+=4){
        const value=rand()<.5?28:255;
        data.data[i]=value;data.data[i+1]=value;data.data[i+2]=value;
        data.data[i+3]=rand()*11;
      }
      ctx.putImageData(data,0,0);
      ctx.strokeStyle='#6e3a1812';
      ctx.lineWidth=.55;
      for(let i=0;i<310;i++){
        const x=rand()*192,y=rand()*192;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+rand()*6,y-4);ctx.stroke();
      }
    }
    c.save();c.resetTransform();c.globalCompositeOperation='source-atop';
    c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
  }
  function board(canvas,r,s,mode) {
    fit(canvas,r.w*100+pad*2,r.h*100+pad*2);
    c.translate(pad,pad);
    if(mode.mini){floor(r,true);food(r,s);snake(r,s,mode);return}
    const {time,anim,hint,side,hover,bite,won,dead,guide,bump}=mode;
    const state=anim?anim.to:s;
    landscape(canvas,r,state,anim);
    const pulse=Math.sin(time/285), tint=side?blue:red;
    if(mode.changed&&hint==null){
      for(const i of mode.changed){
        const [x,y]=point(r,i);
        c.save();c.setLineDash([6,7]);
        oval(x,y,44,44,null,'#b48736',2.6);
        c.restore();sparkle(x+32,y-30,1+pulse*.1);
      }
    }
    if(!won&&!anim&&!dead&&!mode.replay) {
      for(let m=side*4;m<side*4+4;m++) {
        let n=TwinPuzzle.step(r,s,m);
        if(!TwinPuzzle.legal(n))continue;
        const i=TwinPuzzle.head(n,side),[x,y]=point(r,i);
        const focus=hint===m||guide===m;
        if(focus||hover===i) {
          const d='M-43 -25Q-44 -44 -26 -43L28 -43Q44 -43 43 -26L44 26Q43 43 26 43L-28 43Q-43 42 -43 24Z';
          place(x,y,1,()=>{
            p(d,side?'#87baed20':'#ff815020',tint,focus?3.25:1.8);
            if(focus&&s.length!==n.length)sparkle(29,-30,1+pulse*.2);
          });
        }
        if(n.length===s.length&&!focus)place(x,y,.7,()=>arrow(side?'#8cadaf':'#d79573'),[-Math.PI/2,Math.PI,Math.PI/2,0][m%4]);
      }
    }
    if(mode.tail&&!dead){
      const {a,b,t,side:k}=mode.tail;
      const [x,y]=point(r,a),[m,n]=point(r,b);
      place(x,y,1,()=>{
        c.globalAlpha=Math.min(.83,(1-t)*1.85);
        const hue=k?blue:red;
        l('M-21 -5Q-10 -7 0 -6M-31 6L-17 6',hue,2.7);
        place(20,0,.81,()=>arrow(hue));
      },Math.atan2(n-y,m-x));
    }
    snake(r,state,mode);
    const arrowMove=hint??guide;
    if(arrowMove!=null&&!anim&&!dead&&!won&&!mode.replay){
      const k=arrowMove>>2,n=TwinPuzzle.step(r,s,arrowMove);
      if(TwinPuzzle.legal(n)){
        const [x,y]=point(r,TwinPuzzle.head(s,k)),[a,b]=point(r,TwinPuzzle.head(n,k));
        const t=n.length===s.length?.89:.56;
        const pos=mix([x,y],[a,b],t+pulse*.04);
        place(...pos,1,()=>arrow(k?blue:red),Math.atan2(b-y,a-x));
      }
    }
    if(bump&&bump.i>=0&&bump.i<r.grid.length){
      const [x,y]=point(r,bump.i);
      place(x,y,.86,()=>{
        l('M-12 -12L12 12M-12 12L12 -12','#fffaf0',11);
        l('M-12 -12L12 12M-12 12L12 -12','#b75536',6);
      });
    }
    if(bite){
      const [x,y]=point(r,bite.i);
      for(let k=0;k<8;k++){
        const angle=k*.785+.42,rad=32+45*bite.t;
        sparkle(x+Math.cos(angle)*rad,y+Math.sin(angle)*rad,Math.sin(Math.PI*bite.t)*(k%2?.57:1),
          k%2?'#ffe086':bite.side?'#afd8f8':'#ffb793',k%2?'#bf8137':bite.side?blue:red);
      }
    }
    finishPaper();
  }
  return {pad,board,symbol};
})();
