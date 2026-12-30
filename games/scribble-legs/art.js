// Pencil work is drawn at world scale. The runner and the pen share the same ink.
(() => {
  'use strict';
  if(!window.Stride) return;
  const {TAU, clamp} = Stride;
  const paths = new Map(), tiles = new Map();
  let g;
  function use(ctx) {g=ctx; g.lineCap='round'; g.lineJoin='round';}
  function shape(d,fill,stroke,w=1) {
    if(typeof d==='string') {
      if(!paths.has(d)) paths.set(d,new Path2D(d));
      d=paths.get(d);
    }
    if(fill) {g.fillStyle=fill;g.fill(d);}
    if(stroke) {g.strokeStyle=stroke;g.lineWidth=w;g.stroke(d);}
  }
  function line(x,y,X,Y,color,w) {
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=color;g.stroke();
  }
  function oval(x,y,a,b,fill,stroke,w=1,angle=0) {
    g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
  }
  function ramp(gr,cols) {
    cols.forEach((c,i)=>gr.addColorStop(i/(cols.length-1),c));
    return gr;
  }
  const wash=(x,y,X,Y,...cols)=>ramp(g.createLinearGradient(x,y,X,Y),cols);
  const tint=(x,y,r,...cols)=>ramp(g.createRadialGradient(x,y,0,x,y,r),cols);
  function random(seed) {
    return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function grain() {
    const a=document.createElement('canvas'); a.width=a.height=190;
    const ctx=a.getContext('2d'), im=ctx.createImageData(190,190), r=random(32);
    for(let i=0;i<im.data.length;i+=4) {
      let v=r()*80+88;
      im.data.set([v+16,v+5,v-6,Math.round(r()*11)],i);
    }
    ctx.putImageData(im,0,0);
    return a.toDataURL();
  }
  function horn() {
    shape('M-13 5Q-21 -6 -14 -24 Q-11 -31 -6 -25 Q-2 -16 13 -11 Q19 -7 14 0 Z',
      wash(-16,-10,12,-13,'#ebbc76','#fff3c7','#f8d384'),'#94603b',1.8);
    shape('M-16 -17 Q-10 -12 -2 -17 M-16 -10 Q-8 -5 5 -13',null,'#d69c57',2.3);
    shape('M-11 -21L-11 -18',null,'#fff9d9',2);
  }
  function paw() {
    shape('M-12 -6 C-7 -14 6 -15 12 -10 Q21 -8 18 1 Q14 13 -2 12 Q-10 12 -15 7',
      wash(0,-11,1,14,'#ffdf9c','#f8af60','#e08a49'),'#9d5f37',1.7);
    shape('M11 -9Q10 -6 11 -5 M15 -6L14 -3',null,'#c28347',1.4);
    oval(4,-6,5,2,'#ffecc6',null,1,-.25);
  }
  const fur='M-54 -47 Q-55 -65 -43 -75 L-47 -75 Q-41 -85 -24 -89 Q-29 -94 -34 -95 Q-21 -100 -11 -94 Q-11 -99 -16 -103 Q-6 -104 3 -95 Q8 -101 15 -99 L11 -93 C34 -91 50 -72 52 -53 Q56 -48 56 -39 L52 -41 Q59 -17 39 -5 L43 -5 Q33 4 19 5 C6 10 -24 9 -38 0 L-36 -3 Q-51 -6 -56 -24 L-60 -20 Q-63 -35 -54 -47Z';
  function monster(x,y,time,mood='happy',speed=0,tilt=0,scale=.55) {
    const idle=mood==='idle', effort=mood==='effort', fast=mood==='fast';
    const bob=Math.sin(time*4), flutter=Math.sin(time*15), blink=(time%3.47)<.116;
    const v=clamp(speed/310,0,1);
    g.save();g.translate(x,y);g.rotate(tilt);
    g.scale(scale*(1-(idle?bob*.025:0)),scale*(1+(idle?bob*.036:0)));
    const edge='#9b5934', cocoa='#543831';
    // Knotted scarf, with two separately moving ends.
    g.save();g.translate(-39,-23);g.rotate(.13*v-.36*(1-v)+flutter*.1);
    shape('M0 0 Q-26 -5 -39 -12 L-34 -2 L-46 3 Q-23 13 1 9Z','#428b81','#42695d',1.8);
    g.rotate(v*.24+.08*flutter);
    shape('M4 7 C-13 4 -28 -22 -56 -16 L-50 -25 L-53 -32 C-29 -38 -17 -15 4 -9Z',
      wash(-31,-34,-37,-9,'#94d2b3','#51b5a5','#38857a'),'#416c61',1.7);
    shape('M-43 -32Q-39 -22 -46 -17 M-38 -31Q-34 -22 -40 -16',null,'#f7df9d',2.5);
    shape('M-30 -28Q-24 -25 -19 -21',null,'#cde7c2',1.8);g.restore();
    g.save();g.translate(33,-82);g.rotate(.83);g.scale(.85,.91);horn();g.restore();
    g.save();g.translate(48,-22);g.rotate(-.73-.48*v+.22*flutter);paw();g.restore();
    shape(fur,tint(13,-72,87,'#ffdf8d','#ffc162','#f7a143','#ce6c37'),edge,2.3);
    shape('M-51 -49Q-48 -80 -22 -85 M18 -89Q38 -81 45 -65',null,'#fff1b2',2.4);
    shape('M-57 -37 Q-53 -48 -48 -51 M-54 -23L-58 -27 M-49 -17L-45 -11 M-39 0L-32 -3 M-21 6L-25 1 M45 -13L48 -21',null,'#ba6a3a9c',1.5);
    const rand=random(499);
    for(let i=0;i<49;i++){
      const a=rand()*2.8-1.2,r=35+rand()*13;
      const xx=-Math.cos(a)*r, yy=-44-Math.sin(a)*r;
      line(xx,yy,xx-Math.sin(a)*(rand()*3+2),yy+Math.cos(a)*4,i%3?'#b453232c':'#fff8c899',1.1);
    }
    g.save();g.translate(-28,-78);g.rotate(-.28);horn();g.restore();
    shape('M-42 -68Q-38 -76 -27 -73L-28 -76Q-21 -76 -13 -74', '#ffbd57','#cb7637',1.6);
    // Soft cream face and bib.
    shape('M-30 -35C-30 -45 -18 -50 -7 -48 Q3 -45 6 -49 C22 -67 44 -62 49 -45 Q57 -28 39 -17 Q6 -2 -26 -13Z',
      wash(0,-54,0,-16,'#ffe1a0','#fff0c7','#ffdfa1'));
    oval(3,-6,24,11,'#ffdfaa');
    shape('M-43 -24 Q-25 -9 18 -14 Q40 -16 45 -21 L44 -11 Q17 6 -22 0 Q-43 -4 -46 -13Z',
      wash(13,-19,14,2,'#86d0b2','#50af9e','#37847d'),'#476c5e',1.8);
    shape('M-27 -12 Q-14 -5 15 -9 M28 -11L36 -13',null,'#a2dfbe',1.6);
    shape('M-11 -4Q13 -1 35 -10',null,'#316e66',1);
    oval(-39,-15,10,9,'#5fb6a2','#476c5e',1.7,-.55);
    shape('M-42 -12L-37 -19',null,'#a4dec0',2);
    oval(-18,-34,14,9,tint(-18,-34,13,'#ed8063','#ef865200'));
    oval(43,-37,8,6,'#f08c6e9e');
    for(let i=0;i<3;i++) {
      line(-21+i*4,-36,-23+i*4,-33,'#d56d49',1);
      line(42+i*3,-39,40+i*3,-36,'#d56d49',.9);
    }
    g.save();g.translate(idle?0:2,idle?bob:0);
    for(const side of [-1,1]) {
      g.save();g.translate(side===-1?-10:33,side===-1?-52:-55);
      if(effort || blink) {
        g.scale(-side,1);shape(effort?'M-6 -4 L5 1 L-5 5':'M-5 1 Q0 4 5 1',null,cocoa,3);
      } else {
        oval(0,1,side===1?5:5.8,8.7,cocoa,'#814623',1,.08);
        oval(-1,-2,2.1,2.5,'#fffceb'); oval(2,5,1.3,1,'#bc7c4a');
      }
      g.rotate(side*.11);
      if(fast || effort) line(-5,-15-side*3,5,-15+side*3,cocoa,2.4);
      else shape('M-4 -15 Q-2 -18 3 -17',null,'#985628',1.9);
      g.restore();
    }
    g.translate(13,-39);g.rotate(-.08);
    if (effort) shape('M-5 3Q-2 -3 5 0',null,cocoa,2.6);
    else if(idle) shape('M-8 -1 Q-5 6 0 1 Q5 6 8 -1',null,cocoa,2.6);
    else {
      shape('M-11 -3 Q0 0 10 -4 Q9 11 1 11 Q-7 12 -11 -3Z','#844031',cocoa,2);
      shape('M-5 7Q1 2 7 5Q2 14 -5 7','#ed8f7c');
      shape('M-8 -2L-5 3L-2 -1 M4 -2L6 2L9 -3','#fff6db');
    }
    g.restore();
    g.save();g.translate(-31,-14);g.rotate(Math.PI+.18+.8*v+flutter*.21);paw();g.restore();
    g.restore();
  }
  function trace(p) {
    const d=new Path2D();
    p.forEach(([x,y],i)=>i?d.lineTo(x,y):d.moveTo(x,y));
    return d;
  }
  function pencil(p,w,far=false) {
    const d=trace(p);
    shape(d,null,far?'#617974':'#365763',w+1.4);
    shape(d,null,far?'#74a099':'#488fa4',w);
    g.save();g.translate(-w*.12,-w*.16);shape(d,null,far?'#c1d4ac88':'#8ed2d9',w*.31);
    g.translate(w*.27,w*.33);shape(d,null,'#1c41463d',w*.16);g.restore();
  }
  function runner(s,time,ghost=false,idleZoom=1) {
    const {x,y,leg}=s;
    g.save();g.translate(x,y);
    if(ghost) g.globalAlpha=.31;
    if(leg) {
      g.save();
      if(Stride.at(x).type==='tunnel') g.scale(1,Math.min(1,(Stride.CLEAR-3)/leg.radius));
      g.rotate(s.angle);
      const p=leg.data.p;
      if(!leg.data.loop){g.rotate(Math.PI);pencil(leg.data.mate||p,5,true);g.rotate(-Math.PI);}
      else {
        line(0,0,...p[0],'#457480',3);
        line(0,0,...p[Math.floor(p.length*.53)],'#457480',3);
      }
      pencil(p,5);
      g.restore();
    }
    const idle=!leg, panic=s.stuck>47 || s.y>10;
    if(!ghost && s.boost) {
      for(let i=0;i<3;i++) {
        const d=(time*3.4+i*.37)%1;
        line(-42-d*34,-8-i*12,-55-d*42,-7-i*12,'#eba139ad',2+i*.6);
      }
    }
    const mood=idle?'idle':panic?'effort':s.boost?'fast':'happy';
    const tilt=idle?-.05:.05+clamp(-s.vy*.00058,-.19,.19)+(panic?Math.sin(time*32)*.06:0);
    g.save();
    const squash=Stride.clamp((s.land||0)*.012,0,.11);
    g.scale(1+squash,1-squash);
    monster(0,0,time,mood,s.v,tilt,.56*idleZoom);
    g.restore();
    if(leg) {
      oval(0,0,6,6,'#e6a248','#895332',1.2);oval(0,-.8,4.9,4.2,'#ffdb7c');
      oval(0,0,2,2,'#895c39');oval(-2,-3,1.5,.75,'#fff6cb');
    }
    g.restore();
  }
  function star(x,y,r,phase=0) {
    g.save();g.translate(x,y);g.rotate(.13*Math.sin(phase));
    g.scale(r/12,r/12);
    const d='M-2 -10 Q0 -15 3 -9 L5 -5 L10 -4 Q15 -4 11 1 L8 4 L9 9 Q10 14 4 11 L0 9 L-5 11 Q-10 13 -9 8 L-8 3 L-12 -1 Q-15 -5 -9 -5 L-5 -6Z';
    g.translate(0,1);shape(d,'#d58834','#bd7532',1.3);
    g.translate(0,-2);shape(d,wash(0,-9,2,10,'#fff291','#ffc54d','#ffb332'),'#ca8132',1.1);
    shape('M-9 -3 L-4 -3 L0 -10 M-5 6L-3 5',null,'#fff6c1',2);
    oval(1,0,3,3,'#ffea8966');g.restore();
  }
  function spark(x,y,r,color) {
    g.save();g.translate(x,y);g.scale(r/6,r/6);
    shape('M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8',color);g.restore();
  }
  function rock(x,y,w,h,r,grey=false) {
    g.save();g.translate(x,y);g.scale(w/30,h/20);g.rotate((r()-.5)*.13);
    const col=grey?['#d1c5a9','#aa977f','#8a7b65']:['#f1d49e','#dfb77d','#c39261'];
    shape('M-15 0Q-14 -8 -9 -9Q0 -11 8 -9Q16 -9 15 0 Q15 9 8 10 L-8 10Q-16 10 -15 0',
      wash(0,-10,1,12,col[0],col[1]),col[2],.95);
    shape('M-12 -5Q-10 -8 -4 -7L1 -8',null,'#fff6dd85',1.35);
    shape('M7 4L5 6M10 4L7 7',null,'#835c422e',1);g.restore();
  }
  function tile(w,type) {
    const key=w+'-'+type;
    if(tiles.has(key)) return tiles.get(key);
    const canvas=document.createElement('canvas'), old=g;
    const roof=type==='roof', ice=type==='ice', mud=type==='mud', step=type==='step';
    const h=roof?45:step?137:88;
    canvas.width=(w+8)*2;canvas.height=(h+20)*2;
    use(canvas.getContext('2d'));g.scale(2,2);g.translate(4,17);
    const rnd=random(w+431);
    if(roof || step) {
      g.fillStyle=roof?'#9d8571':'#c79158';g.fillRect(0,1,w,h);
      for(let j=0;j<h/20;j++) {
        let x=0, n=Math.ceil(w/36)+j%2;
        for(let i=0;i<n;i++) {
          const b=i===n-1?w:(i+1)*w/n+rnd()*7-3;
          rock((x+b)/2,10+j*20,b-x,20,rnd,roof);x=b;
        }
      }
    } else {
      g.fillStyle=wash(0,6,0,h,ice?'#9ccaca':mud?'#a5714e':'#d7a76a',ice?'#d0e4d8':mud?'#d3ab76':'#edd1a1','#f4deb6');
      g.fillRect(0,1,w,h);
      for(let i=0;i<w*.28;i++) {
        const x=rnd()*w,y=rnd()*(h-20)+16;
        if(i%6===0) oval(x,y,rnd()*4+2,2+rnd()*1.3,'#fff6c950','#80593938',.8,(rnd()-.5)*.5);
        else line(x,y,x+1+rnd()*3,y-rnd()*2,'#84572e35',.65+rnd());
      }
      for(const x of [0,w]) line(x,2,x,h*.75,'#926c4533',1);
    }
    if(!roof) {
      const top=new Path2D();top.moveTo(0,.2);
      for(let x=0;x<w;x+=14) top.quadraticCurveTo(x+6,rnd()*2-1.1,Math.min(w,x+14),.2);
      top.lineTo(w,11);
      for(let x=w;x>0;x-=16) top.quadraticCurveTo(x-6,16+rnd()*10,Math.max(0,x-16),11+rnd()*3);
      top.closePath();
      const cols=mud?['#bc845c','#925933','#845033']:ice?['#deffff','#8dd3df','#669faa']:['#dce691','#94b460','#798949'];
      g.save();g.translate(0,3);shape(top,'#6a3c1b25');g.restore();
      shape(top,wash(0,0,0,18,cols[0],cols[1]),cols[2],1.15);
      for(let x=5;x<w-4;x+=rnd()*8+5) {
        const y=3+rnd()*8;
        if(mud) {
          oval(x,y,3+rnd()*5,1.4,'#7443267c');
          line(x-3,y,x,y-1,'#f8c98e9e',.94);
          if(rnd()>.7) oval(x,0,2.6,2.1,'#c18d64','#905935',.9);
        } else if(ice) {
          line(x,y,x+4,y-5,'#ffffffac',1.6);
        } else {
          line(x,y,x+1.8,y-2,'#66783d84',1);line(x-2,y-1,x-1,y-3,'#fff4afa8',1);
          if(rnd()>.65) {
            g.save();g.translate(x,0);g.scale(.6+rnd()*.54,.55+rnd()*.5);
            shape('M-3 1Q-10 -8 -3 -5L0 -2Q1 -12 4 -9L4 -3Q11 -7 8 -3L4 1',
              '#b6cc71','#7a8c45',1.05);g.restore();
          }
        }
      }
      line(2,1.7,w-3,1.6,mud?'#e6a976a0':'#fffbc382',1);
    } else {
      line(0,1,w,1,'#826952',2);
      for(let x=0;x<w;x+=21) line(x,1,x+6,6,'#ffc55d',5);
    }
    g.globalCompositeOperation='destination-in';
    g.fillStyle=wash(0,step?85:roof?15:25,0,h,'#000','#00000000');
    g.fillRect(-5,-18,w+10,h+24);
    g=old;tiles.set(key,canvas);
    return canvas;
  }
  function terrain(s) {
    if(s.type==='gap') return;
    const w=s.b-s.a;
    function lay(type) {
      const asset=tile(w,type);
      g.drawImage(asset,-4,-17,asset.width/2,asset.height/2);
    }
    g.save();g.translate(s.a,s.h);lay(s.type);
    if(Stride.at(s.b).type==='gap') line(w,9,w,62,'#9b6c42ad',1.3);
    if(Stride.at(s.a-1).type==='gap') line(0,9,0,62,'#9b6c42ad',1.3);
    if(s.type==='tunnel'){g.translate(0,-Stride.ROOF);g.scale(1,-1);lay('roof');}
    g.restore();
  }
  function flag(x,y,time,label,goal=false) {
    g.save();g.translate(x,y);
    oval(0,0,12,2,'#8a5e383b');
    line(0,-73,0,0,'#835434',3.8);line(.3,-73,.3,-1,'#efbd77',2);
    oval(0,-76,3.3,3.4,'#f7ba51','#91572d',1);
    g.save();g.translate(1,-71);g.scale(1+.06*Math.sin(time*3),1);
    shape('M0 0 C13 -6 20 7 35 2 L28 13 L36 22 C23 28 14 15 0 20 Z',
      goal?'#578974':wash(8,-2,13,23,'#ffa66e','#dc5d39'),'#985b3b',1.2);
    shape('M4 1Q10 0 14 2 M23 20L27 21',null,'#fff9ce96',1.5);
    shape('M5 5L14 10L5 15Z','#fff5cf');g.restore();
    if(label) {
      g.save();g.rotate(-.044);shape('M-21 -41L18 -41L24 -33L18 -25L-21 -25Z','#ffedbd','#af8050',1.2);
      g.textAlign='center';g.fillStyle='#795034'; g.font='bold 11px Segoe UI, sans-serif'; g.fillText(label,0,-29.4,38);g.restore();
    }
    g.restore();
  }
  window.ScribbleArt={use,grain,shape,line,oval,wash,monster,runner,pencil,star,spark,terrain,flag};
})();