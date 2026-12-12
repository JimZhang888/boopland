// Artwork in tray coordinates. The stationary pen and grain layers are cached per board.
const Wood = (() => {
  const ink='#624334', tau=Math.PI*2, size=760, inset=49, span=662;
  const palette=[
    ['#154862','#1478a1','#53d7d8','#ff8968','#fff4c5'],
    ['#773656','#c34e65','#ffad91','#ffde79','#fffae5'],
    ['#284a44','#268369','#85dab3','#ffc957','#fff6c0'],
    ['#453559','#7c5dac','#dfb9fb','#81f1e1','#fff1cd'],
    ['#753d28','#df7531','#ffd96c','#ff8368','#fff8d1'],
    ['#2c3456','#435599','#7fbcff','#ffd468','#fff9dd']
  ];
  const colors=['#398978','#bb5362'];
  function random(seed) {
    return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  }
  function place(c,x,y,z,angle,draw) {
    c.save(); c.translate(x,y); c.scale(z,z); c.rotate(angle); draw(); c.restore();
  }
  function finish(c,fill,line,w=1) {
    if(fill) {c.fillStyle=fill;c.fill();}
    if(line) {c.lineWidth=w;c.strokeStyle=line;c.stroke();}
  }
  function path(c,d,...args) {
    const p=new Path2D(d);
    const [fill,line,w=1]=args;
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p);}
  }
  function oval(c,x,y,a,b,...args) {
    c.beginPath();c.ellipse(x,y,a,b,0,0,tau);finish(c,...args);
  }
  function rect(c,x,y,w,h,r,...args) {
    c.beginPath();c.roundRect(x,y,w,h,r);finish(c,...args);
  }
  function gradient(g,cols) {
    cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
  }
  function flecks(c,w,h,density,seed) {
    const r=random(seed);
    for(let i=0;i<density;i++) {
      c.fillStyle=r()>.5?'#783c2114':'#ffffed44';
      c.fillRect(r()*w,r()*h,r()*2+.3,r()*1.2+.5);
    }
  }
  function star(c,x,y,r,lit=true,angle=0) {
    place(c,x,y,r/32,angle,()=>{
      c.lineJoin='round';c.lineCap='round';
      const d='M-6 -24 Q0 -38 6 -23 L12 -13 L25 -11 Q39 -9 27 2 L18 11 L20 25 Q21 35 11 29 L0 23 L-13 29 Q-24 34 -21 22 L-18 10 L-28 0 Q-37 -9 -24 -11 L-11 -13 Z';
      if (lit) {
        c.translate(1,3);path(c,d,'#a5672b',ink,3);
        c.translate(-1,-3);
        path(c,d,gradient(c.createLinearGradient(0,-23,8,27),['#ffef91','#ffcf49','#f4a335']), '#895429',2.7);
        path(c,'M-24 -6 L-8 -8 L0 -25 M-17 17 L-15 10',null,'#fffad7',4);
        path(c,'M0 18 L16 25 L14 11 L25 -2',null,'#ed9036',2);
        path(c,'M-3 6 L5 -3 M3 8 L8 3',null,'#fff7a1',2.3);
      } else path(c,d,'#ede3cf','#9c8971',3.3);
    });
  }
  function glint(c,x,y,r,color='#fff9c4') {
    place(c,x,y,r,0,()=>path(c,'M0 -1 Q.08 -.15 .79 0 Q.09 .12 0 1 Q-.11 .12 -.79 0 Q-.1 -.16 0 -1',color));
  }
  function marble(c,x,y,r,index=0,roll=0) {
    const [outline,dark,light,swirl,ribbon]=palette[index];
    place(c,x,y,r/50,0,()=>{
      c.lineCap='round';
      oval(c,4,10,51,48,'#66321424');
      oval(c,3,10,47,45,'#5f301e41');
      oval(c,0,0,50,50,gradient(c.createRadialGradient(-17,-26,0,4,7,53),[light,dark,outline,light]),outline,3.2);
      place(c,0,0,1,roll*.59,()=>{
        path(c,'M-45 9 C-8 41 -4 -47 41 -17 C5 -19 12 45 -31 33 Q-41 26 -45 9',swirl);
        path(c,'M-45 9 C-5 31 -10 -41 41 -17 C-1 -27 1 40 -40 20Z',ribbon);
        path(c,'M-29 -31 Q-6 -15 19 -39 Q3 -21 -21 -18 Z',light);
        path(c,'M4 35 C32 8 28 -8 43 -12 Q43 20 4 35',light);
      });
      oval(c,0,0,47,47,gradient(c.createRadialGradient(-8,-10,5,0,0,47),['#ffffff00','#ffffff00',outline+'70']));
      path(c,'M-41 -14 Q-21 -58 20 -38 C-8 -44 -23 -13 -41 -14','#fffff252');
      path(c,'M-24 31 Q4 51 32 22 M34 18 L37 13',null,light,5);
      path(c,'M-18 38 Q3 47 20 36',null,'#ffffdc',2.5);
      place(c,-19,-25,1,-.59,()=>oval(c,0,0,13,7,'#fffef1'));
      oval(c,-33,-11,4,4,'#fffef1');
      oval(c,26,-22,3,3,'#fffef1');
      oval(c,0,0,50,50,null,outline,3.3);
    });
  }
  function flag(c,x,y,r,t=0) {
    place(c,x,y,r/45,0,()=>{
      c.lineJoin='round';c.lineCap='round';
      oval(c,0,6,44,39,'#fff0bc');
      oval(c,0,3,43,39,'#6eb49a','#544631',3);
      oval(c,0,4,34,31,gradient(c.createLinearGradient(0,-28,0,35),['#332d26','#564137','#997052']),'#4b4732',2.7);
      path(c,'M-30 9 Q-13 33 13 26',null,'#f3cb91',2);
      path(c,'M-7 10 L-7 -60',null,ink,7);
      path(c,'M-8 6 L-8 -60',null,'#fff1bc',2.5);
      place(c,-6,-54,1,Math.sin(t*3)*.04,()=>{
        path(c,'M0 0 C17 -10 31 5 51 3 L37 16 L48 32 C31 35 13 20 0 29 Z','#e5634e','#743e31',3);
        path(c,'M4 4 Q12 0 25 5',null,'#ffa589',3);
        path(c,'M21 6 Q23 15 30 16 Q21 17 20 24 Q19 17 12 14 Q20 14 21 6','#fff8d0');
      });
      oval(c,-7,-61,5,5,'#fed06c',ink,2.6);
    });
  }
  function sprig(c,x,y,z,a,paint=true) {
    place(c,x,y,z,a,()=>{
      const pen=paint?'#626346':'#9c6236';
      path(c,'M0 0 Q33 1 60 -18',null,pen,1.9);
      for(const [xx,yy,b,h] of [[10,0,-.94,1],[20,-3,.64,.86],[32,-6,-1.2,.81],[41,-9,.4,.77],[52,-13,-.64,.75]]) {
        place(c,xx,yy,h,b,()=>{
          path(c,'M0 0 Q9 -13 25 -2 Q14 8 0 0Z',paint?(b<0?'#94af87':'#baca99'):'#a7693b46',pen,1.7);
          path(c,'M2 0 L17 -2',null,pen,1.15);
        });
      }
      oval(c,9,-16,3.8,3.8,paint?'#e99b64':'#a7693b46',paint?'#995a3b':pen,1.2);
      oval(c,37,-25,2.8,2.8,paint?'#edb568':'#a7693b46',pen,1);
    });
  }
  function grain(c,r) {
    const knots=Array.from({length:8},()=>[r()*660+50,r()*650+60,8+r()*16]);
    for(let i=0;i<175;i++) {
      const y=r()*740, p=r()*7, x0=r()*820-200;
      const end=x0+50+r()*400;
      c.beginPath();
      for(let x=x0;x<=end;x+=6) {
        let h=y+Math.sin(x*.018+p)*2+Math.sin(x*.048+p)*.62+r()*.5;
        for(const [u,v,s] of knots) {
          const dy=y-v;
          if(Math.abs(dy)<45) h+=Math.sign(dy)*s*.7*Math.exp(-((x-u)**2/3800+dy*dy/440));
        }
        c.lineTo(x,h);
      }
      finish(c,null,i%3?'#ab653622':'#fffce071',.5+r()*1.7);
    }
    for(const [x,y,s] of knots) {
      place(c,x,y,s/20,r()*.15-.075,()=>{
        path(c,'M-48 2 C-10 -10 19 -11 27 -2 C34 8 -19 10 -22 1 C-24 -5 16 -5 14 0 Q11 4 -9 1',null,'#b0744139',1.7);
        oval(c,1,0,8,1.7,'#a6663926');
        path(c,'M-40 5 Q-10 18 46 2',null,'#b3683a2c',1.25);
      });
    }
  }
  function rails(c,segments,unit,rng) {
    const pen=new Path2D(), grain=new Path2D(), hatch=new Path2D();
    for (const [a,b,d,e] of segments) {
      const x=inset+a*unit,y=inset+b*unit, horizontal=b===e;
      const len=(d-a+e-b)*unit;
      const pt=(p,q)=>horizontal?[x+p,y+q]:[x+q,y+p];
      pen.moveTo(x,y);
      for(let j=15;j<len-5;j+=15) pen.lineTo(...pt(j,rng()*.95-.475));
      pen.lineTo(...pt(len,0));
      for(let j=6;j<len-6;j+=12+rng()*53) {
        const k=unit*(rng()*.052-.026);
        grain.moveTo(...pt(j,k));
        grain.quadraticCurveTo(...pt(j+6,k+1.2),...pt(Math.min(len,j+6+rng()*37),k-.6));
        hatch.moveTo(...pt(j,1));hatch.lineTo(...pt(j+3,unit*.045));
      }
    }
    const w=unit*Maze.halfWall*2;
    function layer(p,ox,oy,width,color) {
      c.save();c.translate(ox,oy);c.strokeStyle=color;c.lineWidth=width;c.stroke(p);c.restore();
    }
    layer(pen,2,6,w+9,'#7b432021');layer(pen,2,6,w+4,'#6b3b2152');
    layer(pen,0,3,w+3.3,ink);layer(pen,0,2,w+.5,'#b37447');
    layer(pen,0,-2,w+3,ink);layer(pen,0,-2,w,'#ffdf9e');
    layer(pen,0,-1,w-2,'#ebb578');
    layer(grain,0,-1,1.4,'#ad6c3e9c');layer(hatch,0,-1,1,'#a061384a');
  }
  function tray(c,run,index) {
    const {m,walls}=run, u=span/m.n, r=random(6839+index);
    c.save();c.lineJoin='round';c.lineCap='round';
    rect(c,14,23,734,731,42,'#85502320');
    rect(c,11,15,738,734,42,'#ad7049',ink,3.4);
    rect(c,11,10,738,729,41,'#e4a86d',ink,3.1);
    rect(c,14,13,732,723,39,null,'#ffdb92',3);
    rect(c,29,28,702,695,30,null,'#995b396e',1.4);
    rect(c,32,31,696,689,28,null,'#ffe5a77a',1.6);
    rect(c,inset,inset,span,span,7,gradient(c.createLinearGradient(0,0,210,720),
      [['#fae2b9','#f6d39f'],['#f7d5b2','#f3c79e'],['#f9e4b5','#f0d399'],['#f8dcbc','#efc9a8'],['#f6dfba','#f1cc9c']][Math.floor(index/6)]));
    c.save();rect(c,13,12,734,725,40);c.clip();
    grain(c,r);flecks(c,760,740,17000,index+413);c.restore();
    rails(c,walls.filter(w=>w.length===4),u,r);
    for(let i=0;i<4;i++) {
      place(c,380,375,1,i*Math.PI/2,()=>{
        place(c,-345,-340,1,r()*2,()=>{
          oval(c,0,2,10,10,'#87542d72');
          oval(c,0,0,9.4,9.4,'#eec580',ink,2.1);
          oval(c,-1,-1,6.5,6.5,'#ffe2a1');
          path(c,'M-5 1 L5 1',null,ink,2.7);
        });
        c.save();c.globalAlpha=.7;
        sprig(c,-53,-346,.75,.25,false);
        c.translate(0,-692);c.scale(-1,-1);
        sprig(c,-53,-346,.75,.25,false);
        c.restore();
      });
    }
    for (const id of m.pits) {
      const {x,y}=Maze.point(id,m.n);
      place(c,inset+x*u,inset+y*u,u/100,0,()=>{
        oval(c,0,2,33,32,'#ffe5b5');
        oval(c,0,0,32,31,gradient(c.createLinearGradient(0,-29,0,29),['#2a2524','#372c2a','#765038']),ink,2);
        path(c,'M-10 -9 L10 10 M-9 10 L10 -10',null,'#ec9672',4);
      });
    }
    c.restore();
  }
  function symbol(c,i,x,y,s,color) {
    if(i===0) oval(c,x,y,s,s,null,color,s*.56);
    else place(c,x,y,s,0,()=>path(c,'M0 -1.3 L1.15 0 L0 1.3 L-1.15 0 Z',null,color,.55));
  }
  function plate(c,i,x,y,u,on) {
    place(c,x,y,u/100,0,()=>{
      oval(c,0,1,28,27,'#aa8057',ink,2);
      oval(c,0,on?1:-3,25,25,on?'#e4dabb':colors[i],ink,2);
      oval(c,0,on?1:-3,21,21,null,'#fff9d1b0',1.7);
      if(on)path(c,'M-11 1 L-3 9 L12 -9',null,colors[i],4);
      else symbol(c,i,0,-3,10,'#fff8da');
    });
  }
  function gate(c,i,w,u,open) {
    const [x,y,xx,yy]=w;
    place(c,inset+(x+xx)*u/2,inset+(y+yy)*u/2,u/100,y===yy?0:Math.PI/2,()=>{
      if(open>=1) {
        path(c,'M-35 0 L-29 0 M-21 0 L-15 0 M-7 0 L-2 0 M6 0 L12 0 M20 0 L26 0 M34 0 L37 0',null,colors[i]+'ae',2);
      }
      for (let j=0;j<2;j++) {
        if(open<1) {
          c.save();rect(c,-44,-9,44*(1-open),19,2,colors[i],ink,2);
          c.clip();path(c,'M-39 6 L-29 -7 M-23 6 L-13 -7 M-7 6 L3 -7',null,'#fffbe343',6);
          c.restore();
        }
        rect(c,-50,-12,10,24,3,colors[i],ink,1.8);
        path(c,'M-47 -8 L-47 7',null,'#fff7d6',1.7);
        c.rotate(Math.PI);
      }
      if(open===0) {
        rect(c,-12,-13,24,25,6,colors[i],ink,2);
        symbol(c,i,0,0,6,'#fff9d7');
      }
    });
  }
  return {size,span,inset,star,marble,flag,glint,tray,plate,gate,colors,place,sprig,flecks};
})();