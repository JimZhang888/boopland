/* Original coloured-pencil drawings. Coordinates are in hundredths of a sweet. */
window.CandyArt = (function () {
  'use strict';
  const tau = Math.PI*2;
  const sprites = new Map();
  const random = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function sheet(w,h=w) {
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    return c;
  }
  function path(c,d,fill,stroke,width=1) {
    const p=typeof d==='string'?new Path2D(d):d;
    c.lineJoin=c.lineCap='round';
    if(fill){c.fillStyle=fill; c.fill(p,'evenodd');}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
    return p;
  }
  function dot(c,x,y,r,ry,fill,angle=0) {
    c.beginPath();c.ellipse(x,y,r,ry,angle,0,tau);
    c.fillStyle=fill;c.fill();
  }
  function pill(c,x,y,w,h,r,fill,stroke,width=1) {
    const p = new Path2D();
    p.moveTo(x+r,y);
    p.lineTo(x+w-r,y); p.quadraticCurveTo(x+w,y,x+w,y+r);
    p.lineTo(x+w,y+h-r); p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    p.lineTo(x+r,y+h); p.quadraticCurveTo(x,y+h,x,y+h-r);
    p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);
    return path(c,p,fill,stroke,width);
  }
  function washes(c,x,y,r,stops) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
    return g;
  }
  // Roughen the edges of the high resolution paper cutouts by a fraction of a
  // display pixel. Grain is baked into each sprite, never animated.
  function grain(c,seed,strength,wobble=0) {
    const {width:w,height:h}=c.canvas;
    const rng=random(seed);
    const px=c.getImageData(0,0,w,h), out=px.data;
    const src=wobble?out.slice():out;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++) {
      const j=(x+y*w)*4;
      const i=!wobble?j:4*(Math.round(x+wobble*(.46*Math.sin(y*.24)+rng()-.5)) +
        w*Math.round(y+wobble*(.4*Math.cos(x*.17)+rng()-.5)));
      const n=strength*(rng()+rng()+rng()-1.5);
      for(let k=0;k<3;k++)out[j+k]=src[i+k]+n;
      out[j+3]=src[i+3];
    }
    c.putImageData(px,0,0);
  }
  function paper() {
    const canvas=sheet(240);
    const c=canvas.getContext('2d');
    const rng=random(7224);
    c.fillStyle='#fbf8ee';c.fillRect(0,0,240,240);
    for(let i=0;i<960;i++) {
      dot(c,rng()*240,rng()*240,rng()*4+.15,rng()*.7+.05,
        i%3?'#a67a3e0c':'#ffffff77',rng()*3);
    }
    grain(c,71,3.1);
    return canvas.toDataURL();
  }
  const sweets = {
    R:{
      edge:'#a44d42', rim:'#cb5848', light:'#ffceab', mid:'#fa8979', shade:'#db5f59',
      shell:'M-1 -24 C-17 -46 -43 -34 -43 -12 C-44 8 -22 24 -5 38 Q0 42 6 38 C21 26 43 7 43 -11 C43 -34 16 -47 -1 -24Z',
      inset:'M-1 -19 C-14 -38 -36 -31 -37 -13 C-39 3 -15 24 -3 33 Q1 35 5 31 C21 18 38 3 37 -12 C36 -32 13 -39 -1 -19Z',
      gleam:'M-34 -10 Q-35 -22 -24 -25 Q-18 -26 -21 -21 Q-28 -17 -30 -10 Q-33 -6 -34 -10Z',
      glint:[-14,-23], blush:5, face:0, seed:106
    },
    Y:{
      edge:'#a7682e',rim:'#d78c26',light:'#fff1ae',mid:'#ffd460',shade:'#efa238',
      shell:'M-7 -36 Q-1 -50 7 -37 L17 -20 L36 -17 Q52 -15 42 -3 L28 12 L30 31 Q32 46 18 39 L0 30 L-19 39 Q-33 44 -30 29 L-27 11 L-42 -4 Q-52 -16 -37 -18 L-17 -20Z',
      inset:'M-5 -30 Q0 -42 5 -31 L13 -14 L35 -11 Q42 -10 36 -4 L21 10 L24 29 Q25 36 17 32 L1 24 L-17 32 Q-26 36 -24 28 L-21 9 L-36 -5 Q-42 -12 -33 -12 L-13 -15Z',
      gleam:'M-10 -19 Q-7 -30 -2 -33 Q3 -35 1 -30 L-6 -18 Q-10 -15 -10 -19Z',
      glint:[-26,-11],blush:10,face:4,seed:53
    },
    B:{
      edge:'#496b86',rim:'#5087ac',light:'#d3f0ed',mid:'#86c6e4',shade:'#5791c6',
      shell:'M-42 0 C-43 -22 -26 -41 -1 -41 C21 -42 41 -27 41 -3 C43 23 24 42 0 42 C-23 42 -42 25 -42 0Z M-14 -4 C-14 -12 -9 -18 0 -18 C9 -19 15 -12 15 -4 C16 4 10 10 1 11 C-8 11 -14 5 -14 -4Z',
      inset:'M-36 -1 C-36 -21 -21 -36 -1 -36 C17 -36 35 -24 35 -3 C37 19 21 36 1 36 C-19 36 -36 20 -36 -1Z M-18 -4 C-18 -16 -12 -22 0 -23 C11 -23 19 -15 19 -4 C19 8 10 15 1 15 C-11 15 -18 7 -18 -4Z',
      gleam:'M-31 -10 Q-29 -24 -14 -29 Q-8 -30 -12 -25 Q-21 -20 -26 -10 Q-30 -5 -31 -10Z',
      glint:[-5,-30],blush:18,face:15,seed:400
    },
    G:{
      edge:'#547849',rim:'#759550',light:'#eff3ba',mid:'#a1ce7e',shade:'#6fa264',
      shell:'M-37 -14 Q-38 -36 -17 -37 L17 -37 Q38 -37 38 -16 L38 16 Q38 37 18 38 L-19 38 Q-38 38 -38 17Z',
      inset:'M-32 -15 Q-32 -32 -15 -32 L17 -32 Q32 -31 32 -16 L32 16 Q31 32 17 32 L-18 32 Q-32 32 -32 16Z',
      gleam:'M-29 -12 Q-29 -25 -17 -27 Q-12 -27 -16 -22 Q-23 -20 -25 -12 Q-28 -8 -29 -12Z',
      glint:[-8,-26],blush:6,face:0,seed:13
    },
    P:{
      edge:'#806085',rim:'#9d75a5',light:'#f7dbed',mid:'#cf9fdc',shade:'#ae7bbe',
      shell:'M-17 -24 C-12 -49 16 -49 18 -24 C42 -34 55 -7 33 7 C51 25 30 48 11 34 Q0 48 -13 34 C-33 47 -51 23 -33 7 C-54 -7 -40 -32 -17 -24Z',
      inset:'M-14 -17 C-10 -44 11 -44 14 -17 C36 -30 49 -6 25 6 C45 20 28 41 10 27 Q0 42 -11 27 C-31 40 -42 21 -26 6 C-46 -5 -37 -29 -14 -17Z',
      gleam:'M-34 -7 Q-35 -17 -24 -17 Q-19 -17 -23 -14 Q-28 -12 -30 -7 Q-33 -4 -34 -7Z',
      glint:[-8,-28],blush:8,face:2,seed:47
    }
  };
  function drawCandy(c,id,mood) {
    const s=sweets[id];
    const rng=random(s.seed);
    const shape=new Path2D(s.shell);
    path(c,shape,washes(c,-12,-17,62,[s.light,s.mid,s.mid,s.shade]));
    c.save();
    c.clip(shape,'evenodd');
    // Pooled pigment on the lower edge and a translucent bevel.
    c.translate(-1,-6);
    path(c,shape,null,s.rim+'57',12);
    c.translate(1,6);
    path(c,shape,null,s.rim+'86',4);
    path(c,s.inset,'#fff7d919','#fff6d895',1.05);
    if(id==='G') {
      path(c,'M-41 4 L5 -40 H17 L-40 16Z M-20 40 L41 -18 V-6 L-5 40Z','#fffac265');
    }
    if(id==='P') {
      for(let i=0;i<6;i++) {
        c.rotate(Math.PI/3);
        path(c,'M-1 -19 Q-4 -26 0 -31 Q3 -28 -1 -19','#fff6d94d');
      }
    }
    for(let i=0;i<125;i++) {
      const x=rng()*90-45,y=rng()*90-45;
      dot(c,x,y,1+rng()*5,.3+rng()*2,i%2?'#fff9df13':s.rim+'0a',rng()*3);
    }
    for(let i=0;i<65;i++) {
      const x=rng()*90-45, y=rng()*90-45;
      if(Math.abs(x)<18 && y<20 && y>-16)continue;
      dot(c,x,y,.4+rng()*.9,.3+rng()*.65,i%4?'#fff5dc8f':s.rim+'bb',rng()*3);
    }
    for(let i=0;i<20;i++) {
      const a=4+i*2.15,b=44-i*.98;
      path(c,'M'+a+' '+b+'l-4 6',null,s.edge+'48',.72);
    }
    path(c,s.gleam,'#fffee7e3');
    dot(c,...s.glint,2.2,1.6,'#ffffeddc',-.4);
    c.restore();
    path(c,shape,null,s.edge,1.45);
    c.save();
    c.translate(.7,.6); path(c,shape,null,s.edge+'73',.85);
    c.restore();
    const eyes=id==='B'?18:11.6, y=s.face;
    const ink = '#56392e';
    for(const d of [-1,1]) {
      const x=d*eyes, cheek=d*(eyes+6);
      dot(c,cheek,s.blush,5.2,2.95,id==='R'?'#e1494999':'#ed7f6299',-d*.09);
      for(let i=0;i<2;i++)path(c,'M'+(cheek-1+2*i)+' '+(s.blush-1)+'l-1 1.8',null,'#fff1d98d',.88);
      if(mood==='pop'||mood==='wink'&&d===1) {
        path(c,'M'+(x-3.7)+' '+y+'q3 -5 7 0',null,ink,2.2);
      } else {
        dot(c,x,y-1,2.45,3.55,ink,-.06);
        dot(c,x-.6,y-2.5,.78,1,'#fff9df');
      }
    }
    const my=id==='B'?20:y+3.1;
    c.save();c.translate(0,my);
    if(mood==='pop') {
      path(c,'M-5 0 Q0 1 5 0 Q4 7 0 7 Q-4 7 -5 0',ink,ink,1.3);
      path(c,'M-3 4 Q0 2 3 4 Q0 9 -3 4','#ffad90');
    } else if(id==='G')path(c,'M-5 0 Q-2 4 0 1 Q3 4 5 0',null,ink,1.85);
    else path(c,'M-4 0 Q0 5.8 4 0',null,ink,1.96);
    c.restore();
  }
  function drawWrapper(c) {
    for(let i=0;i<2;i++) {
      c.scale(-1,1);
      path(c,'M21 -7 Q33 -19 44 -17 L41 -7 L47 -3 L42 3 L45 12 Q40 16 25 10 L19 5Z','#f9c781','#9a6542',1.6);
      path(c,'M24 0 L37 -8 L29 0 L39 5 L27 4','#e59053');
      path(c,'M24 -6 L38 -14 M24 4 L35 9',null,'#fff0c9',2);
      path(c,'M22 -7 L27 -7 L27 7 L21 8Z','#de7257','#955432',1.2);
    }
    const shell=path(c,'M-24 0 Q-24 -22 0 -22 Q24 -22 24 0 Q24 21 0 21 Q-23 21 -24 0Z','#f48c75');
    c.save();c.clip(shell);
    path(c,'M-28 8 L-12 -25 L-2 -25 L-25 20Z M-15 24 L10 -25 H20 L-3 24Z M8 24 L30 -17 V0 L18 24Z','#fff1c6');
    path(c,'M-24 7 Q0 23 26 6 L23 25 H-24Z','#b655374a');
    c.restore();
    path(c,shell,null,'#9a533b',1.9);
    path(c,'M-17 -5 Q-14 -14 -7 -15',null,'#fffbe9',3.5);
  }
  function sprite(id,mood='') {
    const key=id+mood;
    if (!sprites.has(key)) {
      const c=sheet(300),ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.scale(3,3);ctx.translate(50,50);
      if(id==='wrap')drawWrapper(ctx);
      else drawCandy(ctx,id,mood);
      grain(ctx,31,14,1);
      sprites.set(key,c);
    }
    return sprites.get(key);
  }
  function sweet(c,id,x,y,size,angle=0,mood='',shade=true) {
    if(!id||id==='.')return;
    c.save(); c.translate(x,y); c.rotate(angle);
    if(shade) {
      c.save();
      c.translate(-size*.02,size*.36);c.scale(1,.29);
      const r=size*.44;
      dot(c,0,0,r,r,washes(c,0,0,r,['#8751244c','#98623736','#94552b00']));
      c.restore();
    }
    c.drawImage(sprite(id,mood),-size/2,-size/2,size,size);
    c.restore();
  }
  function arrow(c,x,y,size,active=true) {
    c.save();c.translate(x,y);c.scale(size/100,size/100);
    const line=active?'#48654b':'#778c60';
    const p=path(c,'M-35 -10 L4 -10 L2 -26 Q2 -34 9 -29 L41 -4 Q46 0 40 5 L8 32 Q2 35 2 27 L3 11 L-34 12 Q-39 11 -38 6 L-38 -4 Q-38 -9 -35 -10Z',active?'#72965f':'#adc18d',line,2.5);
    path(c,'M-31 -5 L9 -5 L8 -22 M13 -20 L31 -6',null,'#fbf6cfb5',2.1);
    path(c,'M-34 8 L8 7 L7 26 L36 3',null,line+'97',3.1);
    c.translate(.6,.8);path(c,p,null,line,1.1);c.restore();
  }
  function sparkle(c,x,y,size,color='#e4a041') {
    c.save();c.translate(x,y);c.scale(size/20,size/20);
    path(c,'M0 -12 Q2 -2 9 0 Q2 2 0 12 Q-2 2 -10 0 Q-2 -2 0 -12',color);
    c.restore();
  }
  // Parchment-lined confectionery tray, rendered once per size.
  function tray(c,w,h,unit) {
    const rng=random(279);
    c.save();c.scale(unit/100,unit/100);
    const W=w*100,H=h*100;
    for(let i=10;i>0;--i) {
      pill(c,-17-i*.75,-8-i*.5,W+30+i*1.5,H+30+i*1.4,28,'#80532a06');
    }
    pill(c,-15,-11,W+30,H+31,25,'#d59963','#99704d',1.5);
    pill(c,-15,-15,W+30,H+30,24,'#f2c387','#aa7652',1.55);
    pill(c,-12,-12,W+24,H+24,21,null,'#ffedbb',2);
    // Short broken pencil hatching along the folded rim.
    for(let i=5;i<W;i+=4+rng()*8) {
      path(c,'M'+i+' -7 l3 -4 M'+(i-1)+' '+(H+14)+'l4 -6',null,'#b772454c',1);
    }
    for(let i=5;i<H;i+=4+rng()*10) {
      path(c,'M-12 '+i+'l5 -3 M'+(W+8)+' '+i+'l5 -3',null,'#ad69444d',1.2);
    }
    const well=pill(c,-6,-6,W+12,H+12,17,'#fff7e3','#b68050',1.45);
    c.save();c.clip(well);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++) {
      c.fillStyle=(x+y)%2?'#fbefd9':'#fff8e9';
      c.fillRect(x*100,y*100,100,100);
    }
    for(let i=0;i<5;i++){
      c.translate(0,1.1);path(c,well,null,'#904c2610',1.9);
    }
    c.restore();
    for(let x=100;x<W;x+=100) {
      path(c,'M'+x+' -4 q-1 '+(H*.49)+' 0 '+(H+9),null,'#d8bc8eaa',1);
    }
    for(let y=100;y<H;y+=100) {
      path(c,'M-5 '+y+' q'+(W/2)+' 1 '+(W+10)+' 0',null,'#ceb08abb',1.15);
    }
    for(let i=0;i<95*w*h;i++) {
      dot(c,rng()*W,rng()*H,1+rng()*3,.2+rng()*.6,i%3?'#bd875519':'#fffdf5a8',rng()*3);
    }
    c.restore();
  }
  return {sweet,sprite,arrow,sparkle,pill,path,dot,tray,paper,sheet};
})();
