/* Small drawings are made once at print resolution. Eyes, moons and gestures
   are drawn over the paper so they can move independently. */
(() => {
  'use strict';
  const {TAU} = Cosmos;
  const colors = [
    ['#a3f0df','#57c6c9','#2b879c','#275566','#80e9e1'],
    ['#ffdcaf','#fb9471','#dc5c4f','#854238','#ffa080'],
    ['#efdbff','#b59be7','#816abe','#56446e','#d7b4ff'],
    ['#fff4ad','#f7c365','#d48637','#865328','#ffdc80'],
    ['#d0f4b5','#86cc90','#4c9979','#395f52','#aff1a6']
  ];
  const make = (w,h) => Object.assign(document.createElement('canvas'), {width:w,height:h});
  function random(seed) {
    let n = seed;
    return () => ((n = Math.imul(1664525,n) + 1013904223 >>> 0) / 4294967296);
  }
  function ellipse(c,x,y,rx,ry,fill,stroke,width=1,angle=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,TAU);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function line(c,d,fill,stroke,width=1) {
    const path = new Path2D(d);
    if (fill) { c.fillStyle=fill; c.fill(path); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path); }
  }
  function grain(c,amount,rnd) {
    const frame=c.getImageData(0,0,c.canvas.width,c.canvas.height), d=frame.data;
    for(let i=0;i<d.length;i+=4) {
      if (!d[i+3]) continue;
      const f=(rnd()+rnd()-1)*amount;
      d[i]+=f; d[i+1]+=f; d[i+2]+=f;
    }
    c.putImageData(frame,0,0);
  }
  function texture(c,rnd,n,size,dark,light) {
    c.save();
    for(let i=0;i<n;i++) {
      const x=rnd()*size*2-size,y=rnd()*size*2-size, len=rnd()*10+2;
      c.globalAlpha=.06+rnd()*.14;
      c.strokeStyle=rnd()>.44?dark:light;
      c.lineWidth=.2+rnd()*.9;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+len,y-len*(.6+rnd()*.6)); c.stroke();
    }
    c.restore();
  }
  function pine(c,x,y,s) {
    c.save(); c.translate(x,y); c.scale(s,s);
    line(c,'M0 2L0 -16',null,'#735239',3);
    line(c,'M0 -40Q-3 -31 -9 -25L-5 -25Q-8 -19 -12 -16L-7 -16L-15 -7Q-2 -2 14 -8L8 -16L12 -15L6 -25L9 -25Q3 -33 0 -40','#79a344','#456435',1.6);
    line(c,'M0 -36Q-1 -23 -7 -19L0 -22L-9 -10L0 -14L0 -6Q-5 -5 -12 -8L-5 -17L-10 -17L-4 -25L-7 -25Z','#b5cd5b');
    line(c,'M-8 -12L-2 -17M4 -15L8 -12M2 -24L4 -21',null,'#456435',1.5);
    c.restore();
  }
  function village(c,stage) {
    if(stage < 2) return;
    pine(c,-17,-45,.87);
    pine(c,stage===2?9:-3,-48,.58);
    if(stage<3) return;
    c.save(); c.translate(18,-45); c.rotate(.24);
    line(c,'M-13 1L-13 -14L-5 -24L12 -17L12 1Z','#fff3cd','#835233',1.8);
    line(c,'M-4 -21L2 -14V-1H12V-15L7 -20Z','#e2ac71');
    line(c,'M6 -21V-27H10V-18','#b6634b','#7b4538',1.6);
    line(c,'M-16 -13L-6 -25H6L15 -13L2 -14L-6 -22L-13 -12Z','#f06c43','#923c22',1.6);
    line(c,'M-10 0V-9H-4V0M5 -9H9V-5H5Z','#a76744','#845235',1.3);
    c.restore();
  }
  function planetArt(index,stage) {
    const [pale,base,shade,ink]=colors[index], img=make(360,360), c=img.getContext('2d'), rnd=random(854+index);
    c.translate(180,180); c.scale(2,2); c.lineJoin=c.lineCap='round';
    village(c,stage);
    const grad=c.createRadialGradient(-17,-22,3,-12,-15,68);
    grad.addColorStop(0,pale); grad.addColorStop(.65,base); grad.addColorStop(1,shade);
    ellipse(c,0,0,50,49.7,grad,ink,2.4);
    c.save(); c.clip();
    if(stage===0) {
      c.rotate([.24,-.27,.4,-.47,-.2][index]);
      if(index===1 || index===3) {
        for(let i=0;i<4;i++) {
          const x=[-24,15,29,-38][i], y=[-33,37,-35,22][i], r=[8,10,4,7][i];
          ellipse(c,x,y,r,r*.64,shade+'a9',pale,1.6,.1);
          ellipse(c,x,y-1,r-1,r*.49,null,ink+'66',1);
        }
      } else {
        line(c,'M-51 -43Q-4 -16 51 -40V-32Q-6 -6 -51 -29Z',pale+'bc');
        line(c,'M-53 19Q-11 34 51 15L50 22Q-10 44 -51 28Z M-54 30Q5 52 54 25V33Q-9 62 -52 36Z',shade+'99');
        ellipse(c,30,25,7,4,pale+'ac');
      }
    } else {
      const green = ['#a8cc57','#dfad51','#97c98a','#83c374','#b7d45b'][index];
      for(const d of [
        'M-52 -26L-34 -36Q-22 -31 -30 -25L-35 -22Q-31 -12 -40 -9L-52 2Z',
        'M-34 -49L-23 -37Q-18 -33 -11 -37Q-4 -41 2 -36L13 -38Q21 -31 31 -36L34 -45L11 -57Z',
        'M50 -22Q36 -23 36 -10L30 -5L36 1L39 11L54 14Z',
        'M-7 52L0 36Q12 27 25 30L34 24L47 26L48 46L4 55Z',
        'M-54 0L-37 14L-34 23Q-22 25 -19 36L-33 43L-51 29Z'
      ]) line(c,d,green,'#53784e',1.45);
      line(c,'M-15 30Q-10 33 -6 29M9 -28Q15 -24 20 -28M-42 6Q-38 9 -34 6',null,'#fffbe3bf',2.2);
      ellipse(c,-12,41,3,2,green);
    }
    line(c,'M-51 -3Q-29 66 37 20L53 -7L47 43L-14 61L-51 26Z',ink+'23');
    texture(c,rnd,1050,55,ink,'#fffdf2');
    c.restore();
    line(c,'M-38 -21Q-33 -34 -23 -36',null,'#fff8dba8',3);
    ellipse(c,-17,-39,2,1.4,'#fff8dbcc');
    if(index===2 && !stage) {
      line(c,'M-48 2C-99 56 99 9 45 -21',null,'#573e6d',10);
      line(c,'M-48 2C-99 56 99 9 45 -21',null,'#fad899',6);
    }
    grain(c,34,rnd);
    return img;
  }
  function corona(c,blue,rnd) {
    const ink=blue?'#6672bf':'#cf6f27';
    for(let i=0;i<12;i++) {
      c.save();
      c.rotate(i*TAU/12 + .08 + rnd()*.045);
      const h=66+rnd()*5;
      line(c,`M-16 -45Q-8 -52 -2 -${h-2}Q0 -${h+3} 3 -${h-2}Q8 -55 16 -46L0 -39Z`,
        blue?'#a1c4fb':i%2?'#ff993b':'#ffa234',ink,1.25);
      line(c,'M-12 -46L-1 -61L-6 -49M4 -50L2 -56',null,blue?'#e2ebff':'#ffcb5c',1.3);
      c.restore();
    }
  }
  function sunArt(blue) {
    const img=make(480,480), c=img.getContext('2d'),rnd=random(388);
    c.translate(240,240); c.scale(3,3); c.lineCap='round';
    corona(c,blue,rnd);
    const grad=c.createRadialGradient(-10,-14,4,0,-3,55);
    grad.addColorStop(0,blue?'#fffbeb':'#fff4a6'); grad.addColorStop(.72,blue?'#c3effc':'#ffdf60'); grad.addColorStop(1,blue?'#89bdec':'#ffb435');
    ellipse(c,0,0,50,50,grad,blue?'#6298b6':'#e59026',1.3);
    c.save();c.clip();
    line(c,'M-49 2Q-33 45 15 40Q37 35 50 13L37 46L-11 60L-46 31Z',blue?'#748dca4d':'#ed8c223b');
    for(let i=0;i<28;i++) {
      const a=TAU*rnd(),r=37+10*rnd();
      ellipse(c,Math.cos(a)*r,Math.sin(a)*r,.3+1.1*rnd(),1,blue?'#6b9cde91':'#e78a2d83');
    }
    c.restore();
    line(c,'M-40 -19Q-34 -33 -20 -39M-15 -41L-11 -42',null,'#fffbd7a8',2);
    c.save(); c.globalCompositeOperation='source-atop';
    texture(c,rnd,2900,70,blue?'#558ed1':'#ca6712','#ffffed'); c.restore();
    grain(c,38,rnd);
    return img;
  }
  const cache=new Map();
  function sprite(key,fn) {
    if(!cache.has(key)) {
      const master=fn(), size=key.length>3?220:144;
      const tile=make(size,size), ctx=tile.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(master,0,0,size,size);
      cache.set(key,tile);
    }
    return cache.get(key);
  }
  function face(c,time,lookX,lookY,emotion,sun) {
    c.save();
    c.translate(lookX*4,lookY*4);
    c.lineJoin=c.lineCap='round';
    const ink='#57352b';
    const shut = emotion==='joy' || time % 4.15 < .124;
    for (const sign of [-1,1]) {
      const x=sign*16;
      ellipse(c,sign*25,6,10,6,sun?'#ff8e4b88':'#ff9a7fbf');
      for(let j=-1;j<=1;j++) line(c,`M${sign*25+j*4-1} 8l2 -4`,null,'#e978548e',1.3);
      if (shut) line(c,`M${x-5} -4q5 -8 10 0`,null,ink,3.1);
      else {
        ellipse(c,x,-6,5.8,6.6,'#fff7de',ink,1.1);
        const ex=x+lookX*2,ey=-6+lookY*2;
        ellipse(c,ex,ey,4.3,5,ink);
        ellipse(c,ex-1.4,ey-2,1.45,1.45,'#fffbea');
      }
      if(sun) line(c,`M${x-4} -19q5 -4 9 0`,null,'#9b562e',1.9);
    }
    if(sun) for(let i=0;i<7;i++) ellipse(c,i*2.65-8,i%2*2-.8,.8,.8,'#e58937');
    if(emotion==='oh') ellipse(c,0,9,4,5,'#82422b');
    else if(sun || emotion==='joy'){
      line(c,'M-7 6Q0 9 7 6Q5 14 0 14Q-5 14 -7 6Z','#903d2a',ink,1.6);
      line(c,'M-4 11Q0 8 4 11Q0 16 -4 11Z','#fa8b68');
    } else line(c,'M-6 6Q0 14 6 6',null,ink,2.8);
    c.restore();
  }
  function planet(c,x,y,r,index,stage,time=1,angle=.2,emotion='') {
    c.save(); c.translate(x,y); c.scale(r/50,r/50); c.rotate(Math.sin(time*.95+index)*.09);
    const drawMoon=()=>{
      const mx=78*Math.cos(time*2.2),my=32*Math.sin(time*2.2)-mx*.25;
      ellipse(c,mx,my,12,12,'#eee4c9','#726969',1.8);
      ellipse(c,mx+3,my-3,4,3,'#c7baa2'); ellipse(c,mx-5,my+2,2,2,'#bba894');
    };
    const moon=stage===4,front=Math.sin(time*2.2)>0;
    if(moon && !front) drawMoon();
    c.drawImage(sprite(index+'-'+stage,()=>planetArt(index,stage)),-90,-90,180,180);
    face(c,time+index*.8,Math.cos(angle),Math.sin(angle),emotion,false);
    if(moon && front) drawMoon();
    c.restore();
  }
  function sun(c,x,y,r,time,angle,emotion,blue=false) {
    c.save(); c.translate(x,y); c.scale(r/50,r/50);
    c.save(); c.rotate(Math.sin(time*.65)*.115);
    c.drawImage(sprite(blue?'cool':'warm',()=>sunArt(blue)),-80,-80,160,160);
    c.restore();
    c.rotate(Math.sin(angle)*.09);
    face(c,time+.7,Math.cos(angle),Math.sin(angle),emotion,true);
    c.restore();
  }
  function glint(c,x,y,r,fill) {
    c.save(); c.translate(x,y); c.scale(r/10,r/10);
    line(c,'M0 -12Q1 -1 8 0Q1 1 0 12Q-1 1 -8 0Q-1 -1 0 -12',fill);
    c.restore();
  }
  function background(w,h,dpr) {
    const img=make(Math.round(w*dpr),Math.round(h*dpr)),c=img.getContext('2d'),rnd=random(1221);
    c.scale(dpr,dpr);
    const sky=c.createRadialGradient(w*.48,h*.48,0,w*.5,h*.5,Math.max(w,h)*.68);
    sky.addColorStop(0,'#304d68');sky.addColorStop(.58,'#253c59');sky.addColorStop(1,'#1e2e49');
    c.fillStyle=sky; c.fillRect(0,0,w,h);
    c.save();c.translate(w/2,h/2);
    texture(c,rnd,w*h*.025,Math.max(w,h)/2,'#0c203e55','#fffcec40');
    c.restore();
    grain(c,8,rnd);
    for(let i=0;i<w*h/2300;i++) {
      const x=rnd()*w,y=rnd()*h;
      c.globalAlpha=.3+rnd()*.6;
      const tint=['#ffdfa1','#dfeff6','#97b9d2','#ffe7c7'][i%4];
      if(i%14===1) glint(c,x,y,2+rnd()*4,tint);
      else ellipse(c,x,y,.4+1.1*rnd(),.6+rnd()*.9,tint);
    }
    c.globalAlpha=1;
    return img;
  }
  window.CosmosArt={make,colors,background,sun,planet,glint,ellipse,line};
})();
