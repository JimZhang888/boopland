/* Small pencil and wash illustrations, drawn at the final device scale. */
(() => {
  'use strict';
  let c;
  const umber='#734e39', dark='#49382f', ink='#824f30', red='#c9473e', teal='#307665', ochre='#b46c1a';
  const TAU=Math.PI*2, clamp=v=>Math.max(0,Math.min(1,v)), mix=(a,b,k)=>a+(b-a)*k;
  function path(d,fill,line,w=1.8) {
    const p=typeof d==='string'?new Path2D(d):d;
    if (fill) {c.fillStyle=fill; c.fill(p);}
    if (line) {
      c.lineWidth=w; c.strokeStyle=line; c.stroke(p);
      if(w>1.4) {
        c.save(); c.translate(.57,-.51); c.globalAlpha*=.24; c.lineWidth=.9; c.stroke(p); c.restore();
      }
    }
  }
  const stroke=(d,l=umber,w=1.6)=>path(d,null,l,w);
  function oval(x,y,a,b,f,l,w,r=0) {
    const p=new Path2D(); p.ellipse(x,y,a,b,r,0,TAU); path(p,f,l,w);
  }
  function wash(x,y,r,...colors) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v)); return g;
  }
  function grad(y,h,...colors) {
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function at(x,y,k,a,fn,flip=1) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(k*flip,k); fn(); c.restore();
  }
  function fade(alpha,fn) {
    c.save(); c.globalAlpha*=clamp(alpha); fn(); c.restore();
  }
  function ground(i) {
    const soil='#ab7549';
    at(0,16,1,0,()=>{c.scale(1,.28);oval(0,0,115,115,wash(-3,0,114,'#90653955','#89614236','#96663a00'));});
    path('M-91 6Q-97 -3 -85 -10Q-81 -21 -64 -21Q-53 -30 -38 -28Q-22 -34 -9 -31Q10 -36 23 -31Q46 -32 53 -26Q71 -26 79 -16Q93 -12 91 0Q99 12 83 16Q75 26 55 25Q43 35 25 32Q13 37 -7 34Q-19 38 -33 32Q-49 34 -62 26Q-77 27 -82 18Q-92 16 -91 6Z',grad(-33,73,'#d6965d','#f2c48b','#eab87e','#d7995e'),soil,1.7);
    path('M-89 4Q-86 15 -66 16Q-54 26 -43 23Q-32 30 -7 28Q16 31 28 26Q50 26 58 20Q77 18 89 8Q87 15 79 16Q72 25 54 24Q40 33 24 31Q7 36 -9 32Q-24 36 -33 30Q-54 32 -62 25Q-82 22 -89 4','#b06b3654');
    path('M-76 0C-76 -30 72 -34 76 -1C78 25 -70 29 -76 0Z',grad(-24,45,'#604636','#78503a','#926244'), '#855637',2.2);
    path('M-73 1Q-71 -21 -7 -22Q62 -22 74 -2C54 -14 -48 -17 -73 1','#4a372d55');
    stroke('M-73 11Q-43 27 20 21M33 20Q59 17 71 9M-82 -9L-77 -12M-58 -19L-42 -23M23 -26L42 -24','#fff0be',2);
    stroke('M-68 2l6 -3m-2 5 7 -3M49 -5l7 2M42 -8l7 1M-41 10l13 2','#b48359',1.5);
    const crumbs = [
      [[-86,13,8],[-94,21,3],[67,19,7],[80,15,4],[-49,28,5],[39,30,4],[91,5,5]],
      [[-86,8,5],[-80,17,9],[-65,23,4],[-19,32,3],[61,24,5],[88,11,7],[97,17,3]],
      [[-91,9,5],[-63,20,7],[-57,27,4],[31,31,6],[72,19,6],[82,20,3],[91,-4,4]]
    ];
    for (const [x,y,s] of crumbs[i]) at(x,y,s*.1,x/80,()=>{
      oval(0,5,11,6,'#95623955');
      path('M-10 1Q-6 -10 5 -7Q13 -4 10 5Q4 10 -6 7Q-12 6 -10 1Z','#d69c60','#99603b',1.8);
      stroke('M-6 -1Q-4 -5 2 -4','#ffe6af',2.4);
    });
    for (let j=0;j<28;j++) {
      const x=80*Math.sin(34*j+i),y=(j%3===1?-1:1)*(26-12*(x*x/6400)+3*Math.sin(3*j));
      oval(x,y,.9+(j%3)*.48,.85,j%4?'#995d37a8':'#fff1bf',null,0,-.4);
    }
    stroke('M-54 23l-4 3m9 -2 -5 4m9 -3 -3 3M23 28l-2 3m6 -4 -2 3M79 7l4 -3', '#b97843',1);
  }
  function hammer() {
    // turned handle, leather loop, red painted wooden striking head
    stroke('M180 -2C215 -15 212 24 190 30Q171 35 184 4','#84432d',6);
    stroke('M180 -3C216 -15 210 23 190 29Q173 35 184 4','#d88352',3.3);
    path('M49 -12Q118 -9 176 -16Q187 -14 186 -6L186 9Q186 16 177 16Q106 10 45 14Z',grad(-15,31,'#d5a163','#ffe0a0','#edbb79','#b97d46'),ink,2.3);
    stroke('M73 5Q112 2 131 5T176 6M83 -5Q107 -4 137 -7M141 10L159 10','#bb7f47',1.1);
    stroke('M86 -7L113 -8M151 -9L173 -11','#ffedb6',2.6);
    path('M160 -14Q156 0 160 15L174 16Q171 -2 174 -16Z','#698377','#66533f',1.6);
    stroke('M165 -12Q163 -7 164 -4','#b6c4a1',2.4);
    path('M-65 -39C-59 -51 58 -51 63 -38Q70 -21 66 33C61 51 -54 52 -65 36Q-70 15 -65 -39Z',grad(-44,92,'#db9253','#fac782','#e9a259','#b76936'),ink,2.6);
    path('M-64 -34C-56 -47 51 -49 61 -37C48 -27 -56 -27 -64 -34Z','#ffd89c','#a9643d',1.5);
    stroke('M-55 -36Q-26 -43 29 -40M-28 -35Q-7 -37 12 -36M43 -36l8 -1','#d9965e',1.2);
    stroke('M-63 13Q-51 9 -54 -3T-55 -31M-48 31Q-43 24 -47 2T-47 -29M-36 -26Q-29 -17 -34 4T-36 31M-30 23Q-27 6 -23 5M-18 -24Q-17 -6 -23 9T-23 33M-9 15Q-5 27 6 32M9 -25Q6 -8 15 6T21 35M23 -27Q16 -9 28 13M33 -19Q32 3 41 10Q48 15 40 31M53 -31Q50 -10 54 0T59 23','#b27540a6',1.5);
    stroke('M-41 -21Q-34 -7 -40 7M-14 29l3 -7M39 -18Q37 -4 42 4M60 -16l1 10','#ffdfa0',2);
    path('M-65 -31Q-3 -20 65 -32L66 -17Q4 -4 -66 -16Z',grad(-32,24,'#b84531','#de6748','#b74029'),'#94472a',1.7);
    path('M-66 20Q-3 35 66 20L65 34Q10 54 -65 35Z',grad(18,27,'#e4724b','#c94e32','#ad3927'),'#894226',1.7);
    stroke('M-60 -29Q-42 -24 -5 -25M17 -25L50 -28M-58 24Q-33 29 -21 28M19 29L45 26','#f99770',2.4);
    stroke('M-62 -42Q-47 -51 -9 -49M36 46Q50 44 61 39M-70 3l1 21','#a0673688',1.2);
    oval(0,4,12.8,13,'#ba7441','#925932',1.6);
    oval(0,2,10,10,grad(-8,19,'#ffe7aa','#d69c54'),'#8d512d',1.6);
    stroke('M-4 5l8 -6','#996034',2.4);
    stroke('M-7 -44Q12 -45 22 -44','#fff0bf',2.5);
  }
  function walnut(left,right) {
    path('M-4 -46Q7 -52 18 -42Q32 -41 37 -28Q48 -22 46 -10Q53 4 44 14Q44 29 31 34Q25 44 13 43Q5 50 -7 45Q-23 48 -31 37Q-45 33 -44 17Q-53 6 -46 -7Q-48 -23 -36 -28Q-30 -42 -19 -40Q-12 -46 -4 -46Z',wash(-9,-22,72,'#ffe29e','#eeb364','#c57b3c'),ink,2.4);
    path('M-6 -45Q-17 -37 -8 -20T-7 5Q-18 25 -7 45L2 46Q-4 34 4 14Q10 1 5 -10T4 -43Z','#cb793f87');
    stroke('M0 -46C-14 -31 4 -18 -1 0Q-11 26 -3 44','#96512c',3);
    stroke('M4 -45C-6 -32 10 -16 3 2Q-5 28 1 42','#ffdf90',3.6);
    stroke('M-16 -37Q-25 -33 -20 -23T-20 -6M-30 -31Q-36 -29 -31 -18M-16 37Q-24 23 -16 13M-33 29Q-37 24 -32 19M17 -34Q12 -30 16 -21Q24 -9 17 -4M31 -28Q33 -17 37 -16M16 12Q10 20 20 25Q23 31 17 36M31 15Q36 23 28 30','#ae6933',2.5);
    stroke('M-15 -31Q-10 -15 -16 -9M-28 -26l4 8M-25 23l3 -11M21 -35l5 10M25 25l3 -10M14 30l-2 8M-40 -13l4 -6','#ffe4a0',3);
    for(const side of [-1,1]) {
      const color=side<0?left:right;
      if(!color) continue;
      at(0,0,1,0,()=>{
        const crack='M7 -22L26 -12L15 -2L42 5L35 13L49 16';
        stroke(crack,'#fff1c4',10);
        stroke(crack,color,6.6);
      },side);
    }
  }
  function kernel(gold=false) {
    path('M0 -21Q8 -31 18 -24Q25 -22 24 -12Q36 -7 30 5Q32 17 22 18Q17 29 5 25Q-2 29 -7 23Q-20 28 -23 17Q-35 13 -29 0Q-35 -13 -22 -15Q-19 -28 -7 -25Z',wash(-5,-9,37,gold?'#fff171':'#fff2ad',gold?'#ffbe28':'#ffcd5e','#e29528'),'#985429',2.3);
    stroke('M-2 -18Q5 -14 1 -8Q-5 -2 0 5Q5 10 0 17M13 -11Q6 -3 17 2M-16 -7Q-9 -8 -14 4Q-16 10 -10 12M22 6l-5 4','#cf7f2b',2.6);
    stroke('M-22 -4Q-22 -10 -16 -10M-13 -18l6 -1M7 10l3 6M9 -17l6 -1','#fff7c6',3.8);
  }
  function shell() {
    path('M-36 -18Q-32 17 1 23Q29 26 36 -13L21 -8L13 -19L0 -8L-6 -15L-17 -7Z',grad(-14,39,'#fac57d','#bc733e'),ink,2);
    path('M-35 -18Q3 -36 36 -13L21 -8L13 -19L0 -8L-6 -15L-17 -7Z','#ffe5ac','#985c32',2);
    stroke('M-20 -3Q-17 8 -11 10M-4 -6Q-5 11 7 20M14 -12Q13 5 21 12','#9d5d31',2);
  }
  function star(r=1,color='#ffd669') {
    at(0,0,r,0,()=>path('M0 -16Q3 -3 12 -1Q3 2 0 14Q-2 4 -13 0Q-3 -3 0 -16Z',color,'#cc892e',1.6));
  }
  function paw() {
    path('M-21 2Q-21 -16 -7 -18Q1 -23 9 -17Q22 -16 23 1Q26 12 16 12Q10 20 1 15Q-9 19 -13 13Q-24 12 -21 2Z',grad(-20,33,'#f8ba91','#ffdcba','#f5b390'),umber,2);
    stroke('M-12 13Q-15 7 -11 1M1 15Q-2 10 0 4M15 12Q14 7 12 4','#a45e44',1.7);
    stroke('M-11 -8Q-7 -13 1 -13','#fff0cb',2.8);
  }
  function mole(face='wait',look=0,open=0,lean=0,bob=0,blink=false) {
    path('M-57 6Q-56 -55 -34 -56L40 -54Q57 -49 57 8Q16 28 -57 9Z',grad(-49,69,'#705447','#997664'),dark,2);
    path('M-31 14Q-29 -29 -2 -31Q31 -30 32 14Q2 21 -31 14Z','#f6d3a0');
    // knotted neckerchief
    path('M31 -35Q62 -53 84 -32Q82 -28 66 -26Q83 -24 88 -13Q56 -4 34 -26Z',grad(-43,32,'#92b6a1','#4f9383','#337669'),'#425b4b',2);
    stroke('M48 -30Q69 -23 78 -18M58 -32L71 -34','#bed4a9',1.5);
    path('M-54 -43Q-6 -28 51 -47Q62 -42 49 -26Q23 -16 9 3Q4 7 -2 3Q-29 -15 -49 -20Q-58 -26 -54 -43Z',grad(-44,50,'#3c6c5c','#60a18a','#6fb69c'),'#355849',2.1);
    stroke('M-44 -23Q-17 -15 2 -1Q18 -15 42 -24','#ffe9ad',2.4);
    oval(49,-32,11,10,'#6f9f84','#365e4a',1.8);
    at(0,-79+bob,1,lean,()=>{
      path('M-66 -6Q-66 -48 -31 -61L-36 -68Q-24 -69 -17 -66Q-22 -74 -10 -77Q2 -74 6 -68Q16 -74 22 -72L20 -65Q63 -56 66 -7L71 -11L68 4L74 3Q71 17 64 21L68 23Q58 48 23 50Q-16 58 -48 45Q-60 41 -68 26L-64 25Q-72 20 -74 6L-68 9Q-71 0 -70 -8Z',wash(-18,-43,105,'#b59278','#97725e','#694f46'),dark,2.45);
      // soft fur edges, arranged in locks
      path('M-62 14Q-67 -36 -33 -55Q-42 -45 -42 -35Q-33 -51 -12 -55L-23 -44Q-7 -54 4 -49L-5 -44Q30 -43 52 -27Q35 -53 18 -58Q-20 -74 -46 -50Q-60 -40 -62 14','#edbf892c');
      stroke('M-57 -23Q-53 -40 -40 -47M-53 -35l-4 5M-19 -62Q-12 -64 -6 -58M-13 -68l6 5M-8 -72l9 6M12 -62l6 -4M32 -54l9 6M43 -42l6 6M-65 -2l2 8M57 -24l4 11','#eaca9cad',2);
      stroke('M-29 -59l5 3M-32 -55l8 3M-2 -56l6 3M14 -52l4 3M53 -19l3 7M-58 -8l-2 6M-63 14l3 7M62 11l-4 7M54 27l-6 7M-49 31l6 6','#624436a6',1.4);
      at(look*5,0,1,0,()=>{
        c.save(); if(face==='chew') c.scale(1.09,1.06);
        path('M-52 19Q-54 3 -34 -3Q-23 -7 -18 -17Q-10 -32 7 -28Q18 -26 22 -14Q23 -7 35 -4Q53 1 51 19Q48 41 25 47Q2 55 -21 48Q-51 41 -52 19Z',wash(-4,4,57,'#ffefd0','#ffdfb8','#e9b386'),'#744f3e',1.7);
        c.restore();
        for(const side of [-1,1]) at(0,0,1,0,()=>{
          oval(40,14,18,12,wash(41,14,17,'#f37e68a8','#ed837024'));
          stroke('M35 16l2 -4M40 17l2 -4M45 16l2 -4','#e7856c',1.5);
          stroke('M46 6Q61 1 78 4M49 11Q65 12 76 18','#543c30',1.45);
          oval(25,8,1.6,1.5,'#a16746'); oval(31,4,1.3,1.3,'#a16746');
          if (face==='bonk') stroke('M23 -23l12 12m1 -13L22 -11',dark,4);
          else if (face==='chew') stroke('M22 -11Q29 -22 37 -12',dark,3.6);
          else if (blink) stroke('M22 -13Q29 -8 37 -14',dark,3.4);
          else {
            const ex=30+side*look*2, ey=(face==='sad'?-11:-18)-open*3;
            oval(ex,ey,8.7,10.4,'#edc29e55');
            oval(ex,ey-1,7.6,9.2,'#3d2d29','#332823',1.4);
            oval(ex-side*2,ey-4,2.6,2.6,'#fff7d9'); oval(ex+side*3,ey+2,1.15,1.15,'#ffd8ad');
          }
          stroke(face==='sad'?'M20 -31Q25 -25 34 -25':face==='alert'?'M23 -32Q30 -40 37 -33':'M22 -33Q26 -37 33 -35','#543b31',2.3);
        },side);
        if(open>.04) {
          const h=9+21*open, w=9+12*open;
          at(0,11,1,0,()=>{
            path('M-'+w+' 0Q0 -10 '+w+' 0C'+(w+1)+' '+(h*1.28)+' '+(-w-2)+' '+(h*1.35)+' '+(-w)+' 0Z','#632f2b','#492a24',2.2);
            oval(0,h*.70,w*.61,h*.25,'#f28d80');
            if(h>16) path('M-7 -3L-7 1Q-7 5 -1 4L-1 -4M1 -4L1 4Q6 5 7 2L7 -3','#fff4d6','#703d30',1.1);
          });
        } else if (face==='sad'||face==='bonk') stroke('M-11 24Q0 13 11 24',dark,2.8);
        else if (face==='chew') stroke('M-6 13Q-1 16 -4 21Q4 25 8 16',dark,2.7);
        else {
          path('M-8 14L-6 23Q1 26 7 22L8 14','#fff7dc','#7f513a',1.6);
          stroke('M0 16v7','#886246',1.2);
          stroke('M-16 10Q-11 21 0 13Q9 20 16 10M0 13V4',dark,2.7);
        }
        oval(0,-3,19,12,'#a35b4740');
        path('M-18 -11C-20 -28 16 -29 18 -12C20 0 6 6 -1 6Q-17 4 -18 -11Z',grad(-24,30,'#ffb09a','#e9796a','#b55146'),'#763c35',2);
        oval(-6,-16,6,3,'#ffdfb8',null,0,-.3);
        oval(7,-6,2.5,2,'#954439');
        oval(-7,-6,2.5,2,'#954439');
      });
    });
    for(const d of [-1,1]) at(d*48,face==='bonk'?-16:0,1,d*-.12,paw,d);
  }
  function chainIcon() {
    stroke('M-4 -3L4 -11C16 -23 30 -8 19 3L11 11Q4 17 -2 10M4 3L-4 11C-16 23 -30 8 -19 -3L-11 -11Q-4 -17 2 -10',teal,6);
  }
  function dial() {
    path('M-4 -22h8v6h-8Z','#cc9858',umber,2);
    oval(0,2,19,19,'#ede4bf',umber,2.5);
    stroke('M0 -11V2L10 7',red,3.5);
  }
  function use(ctx) {
    c=ctx; c.lineCap='round'; c.lineJoin='round';
  }
  function icon(canvas,name) {
    use(canvas.getContext('2d'));
    const x=canvas.width/2;
    c.clearRect(0,0,x*2,x*2);
    const [fn,k,tx]=({kernel:[kernel,.91,0],chain:[chainIcon,1.1,0],clock:[dial,1.16,0],
      hammer:[hammer,.207,-12],star:[star,1.65,0]})[name];
    at(x,x,x/30,0,()=>at(tx,0,k,name==='hammer'?-.6:0,fn));
  }
  function paper(tile) {
    const ctx=tile.getContext('2d');
    let seed=187;
    const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
    const data=ctx.createImageData(tile.width,tile.height);
    for(let j=0;j<data.data.length;j+=4) {
      const v=(random()+random()+random()-1.5);
      data.data[j]=v>0?255:82;data.data[j+1]=v>0?253:51;data.data[j+2]=v>0?233:29;
      data.data[j+3]=Math.abs(v)*11;
    }
    ctx.putImageData(data,0,0);
    for(let j=0;j<1200;j++) {
      const x=random()*tile.width, y=random()*tile.height;
      ctx.strokeStyle=random()<.5?'#fffee929':'#9561380d';
      ctx.lineWidth=.53;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*9,y+random()*4-2);ctx.stroke();
    }
  }
  function geometry(w,h) {
    const k=Math.min(w/720,h/492);
    const span=Math.min(368,w/k*.33);
    const height=Math.min(h/k,543);
    return {k,span,height,x:w/2,y:h/2+k*(height*.5-67)};
  }
  function ring(x,rx,ry,color,width,dash=[]) {
    c.save(); c.setLineDash(dash);
    oval(x,3,rx,ry,null,color,width,-.017);
    c.restore();
  }
  function tip(x,y,color,k=1) {
    at(x,y,k,0,()=>{
      const d='M-17 -8Q-7 -5 0 4L17 -8';
      stroke(d,'#fff7dd',13);
      stroke(d,color,7.5);
    });
  }
  function targetMark(x,color,kind,offset) {
    ring(x,103,43,color,4.3,[13,8]);
    if (kind) {
      at(x,-140+offset,1,0,()=>{
        oval(0,0,43,28,'#fff6dc',color,3.2);
        if(kind==='chain') chainIcon();
        else {
          stroke('M-22 -6l13 13M-9 -6L-22 7M3 -8C5 -19 24 -17 21 -6Q20 -1 4 12L23 12',color,4.8);
        }
      });
    }
    tip(x,(kind?-88:-69)+offset,color,1.18);
  }
  function curve(x,z,y,h,color,end) {
    const sign=Math.sign(z-x);
    const dx=z-x;
    const d='M'+(x+sign*58)+' '+y+' Q'+(x+dx*.83)+' '+(y-h)+' '+z+' '+end;
    c.save();
    c.setLineDash([10,12]); stroke(d,'#fff6de',9);stroke(d,color,5.2);
    c.restore();
  }
  function arc(x,z,f) {
    // Enter the mouth from above, not through the soil.
    const pass=4*f*(1-f), same=x===z;
    const dir=x>0?-1:1;
    if(same) return [x+dir*pass*(79+92*Math.cos(Math.PI*f)),mix(-54,-67,f)-pass*212];
    return [mix(x,z,f),mix(-54,-67,f)-pass*(158+Math.abs(z-x)*.087)];
  }
  function trace(x,z,p,color) {
    const line=new Path2D();
    for(let i=0;i<=36;i++) {
      const [a,b]=arc(x,z,i/36*p);
      if (!i) line.moveTo(a,b); else line.lineTo(a,b);
    }
    c.save(); c.setLineDash([8,10]); stroke(line,color,4); c.restore();
  }
  function shards(x,t) {
    fade(1-(t-.32)*1.8,()=>{
      const p=Math.min(1,t*2.2);
      for(let d of [-1,1]) {
        at(x+d*(32+54*p),-27-42*Math.sin(p*3.32),.7,d*(.46+2*p),shell,d);
        for(let j=1;j<=4;j++) {
          const a=d*(33+j*17)*p,b=-25-(40+j*15)*Math.sin(p*3.15+j*.13);
          at(x+a,b,1,d*(p*3+j),()=>path('M0 -7L7 1L-3 5Z',j%2?'#f6c374':'#d38a4e',umber,1.3));
        }
      }
    });
  }
  function dust(x,p) {
    fade(.84-p,()=>{
      for(const d of [-1,1]) {
        for(let i=0;i<4;i++) oval(x+d*(51+42*p+i*6),-3-48*p*Math.sin(i+1)-i*6,6-i,4-i*.6,'#d29b60','#925729',1.1);
      }
    });
  }
  function draw(canvas,s,time,calm) {
    const ctx=canvas.getContext('2d');
    use(ctx);
    const {width:w,height:h}=canvas;
    const g=geometry(w,h), X=i=>(i-1)*g.span;
    const {pos,anchor,target,phase,move,fork,t,result}=s;
    const ready=phase==='ready',wind=phase==='wind',lock=phase==='lock',fly=phase==='fly',react=phase==='react'||phase==='end';
    const color=teal, bounce=calm?0:Math.sin(time*4.2);
    const bonus=MoleRun.returning(s);
    const u=wind?t/s.wind:0, f=bonus?(t-s.flight)/MoleRun.returnTime(s):fly?t/s.flight:0;
    const hop=1-move/MoleRun.moveTime;
    const a=X(anchor), z=X(target), player=X(pos), returning=anchor===target;
    const drift=wind&&move?mix(X(s.from),a,hop):a;
    const aimColor=returning?ochre:teal;
    const lifting=wind?clamp(t/.22):0;
    const hit=result==='hit',miss=result==='miss',happy=!!s.gain;
    const shake=!calm && ((fly&&t<.13)||(hit&&t<.15)) ? Math.sin(t*74)*5*(1-clamp(t/.15)):0;
    const bob=calm?0:bounce*1.85;
    const nutY=-201+bob-(wind?Math.sin(lifting*Math.PI)*20:0);
    const malletTop=-g.height+154;
    const swing=Math.pow(clamp(1-(s.lock-t)/.205),2.2);
    const angle=drift<-110?1:drift>110?-1:target>anchor?-1:1;
    // Offsets in board space, with parallel CSS buttons spanning all three lanes.
    c.clearRect(0,0,w,h); c.save();
    c.translate(g.x,g.y); c.scale(g.k,g.k); c.translate(shake,0);
    if (ready||wind||lock) {
      const cues=fork?[[z,teal,'chain'],[-z,ochre,'double']]:[[z,aimColor,'']];
      for(const [end,col,badge] of cues) {
        if(returning) {
          const dir=a>0?-1:1;
          at(a,-202,1,0,()=>{
            c.save();c.setLineDash([10,11]);
            stroke('M59 -4C190 -58 213 94 101 91',ochre,5);
            c.restore(); stroke('M117 77L99 91L118 104',ochre,6);
          },dir);
          for(let i=0;i<3;i++) if(Math.abs(anchor-i)===1 && pos===anchor) tip(X(i),-59+bounce*4,teal);
        } else {
          if (lock&&pos!==anchor) fade(.56,()=>trace(a,end,1,col));
          else curve(a,end,nutY+7,44,col,badge?-181:-100);
          
          if(Math.abs(anchor-target)===2 && pos===anchor) {
            at(0,-70+bob,1,0,()=>{
              stroke('M-20 -10L-9 0L-20 10M2 -10L13 0L2 10',teal,5.8);
            },target===2?1:-1);
          }
          if(!lock||X(pos)!==end) targetMark(end,col,badge,bounce*4);
          else ring(end,104,44,col,5);
        }
      }
    }
    if (ready||wind) {
      const r=121-u*24;
      ring(drift,r,54-u*14,'#b37432',3.5,[10,9]);
      if(wind) {
        c.save();c.translate(drift,3);c.scale(1,.44);
        c.beginPath();c.arc(0,0,r,-Math.PI*.5,u*TAU-Math.PI*.5);
        c.strokeStyle=u>.79?'#d77736':'#c28841';c.lineWidth=9;c.stroke();c.restore();
      }
    }
    if(lock) {
      const pulse=calm?0:Math.sin(t*16);
      ring(a,104,45,red,8);
      ring(a,111+3*pulse,50+pulse*2,'#ce42348c',2.6);
      for(const side of [-1,1]) at(a,0,1,0,()=>{
        path('M-116 -16L-97 0L-117 14Z',red,'#fff4da',2);
      },side);
    } else if(fly&&t<.4) fade(1-t/.4,()=>ring(a,104,45,red,6));
    if (bonus) {
      ring(z,103,43,teal,5);
      ring(a,107,47,ochre,5,[10,7]);
      if(a!==player) targetMark(a,ochre,'double',bob);
      if(z!==player) targetMark(z,teal,'chain',bob);
    } else if (fly) {
      const dest=fork?[z,-z]:[z];
      for(const end of dest) {
        const col=end===z?teal:ochre;
        fade(.33,()=>trace(a,end,1,col));
        if(end!==player) targetMark(end,col,fork?(end===z?'chain':'double'):'',bob);
        else ring(end,104,44,col,5);
      }
    }
    if (react&&happy) fade(1-t/.66,()=>ring(player,104+t*14,44+t*6,result==='double'?ochre:teal,6));
    if (react&&miss) fade(1-t/.92,()=>ring(z,104,44,'#b57e40',5,[8,8]));
    for(let i=0;i<3;i++) at(X(i),0,1,0,()=>ground(i));
    if(s.queued>=0) {
      ring(X(s.queued),98,39,teal,5.5);
      at(X(s.queued),0,1,0,()=>stroke('M-14 -2L-2 8L17 -11','#ffedb9',5));
    }
    const dive=move?Math.sin(Math.PI*hop):0;
    const px=hop<.5?X(s.from):player;
    const dine=fly && (player===z || (bonus&&player===a) || (fork&&player===-z));
    const face=hit?'bonk':react&&happy?'chew':react?'sad':lock?'alert':'wait';
    let mouth=fly ? .48+.52*clamp(f*2) : lock&&pos!==anchor ? .57 : happy?1-clamp(t*9):0;
    if(fly&&!dine)mouth=.3;
    const look=happy?0:fly?Math.sign(a-player)*(1-f):lock?Math.sign(a-player):.15*Math.sign(z-a);
    const bonkY=hit?89*(1-clamp((t-.14)*4)):0;
    const pop=happy?Math.sin(clamp(t/.43)*Math.PI*2)*5:wind?Math.sin(lifting*Math.PI)*9:0;
    c.save();
    c.translate(px,0);
    c.clip(new Path2D('M-124 -280H124V-4Q91 -2 76 4Q52 31 0 21Q-49 28 -77 4L-124 -7Z'));
    at(0,dive*163+bonkY,1,0,()=>{
      if(happy)c.scale(1+.055*Math.sin(t*23),1-.035*Math.sin(t*23));
      mole(face,look,mouth,look*.116,bob-pop,!calm && time%3.7>3.585 && !fly);
    });
    c.restore();
    if(move&&!calm) dust(px,hop);
    // Once locked, the shell remains at the target even after the player leaves.
    if(ready||wind||lock) {
      let y=nutY;
      
      if(lock&&pos!==anchor)y=-43-(s.from===anchor?158*(move/MoleRun.moveTime)**2:0);
      
      const dir=returning?(anchor===2?-1:1):Math.sign(z-a);
      const l=fork&&dir===1?ochre:dir<0?aimColor:null;
      const r=fork&&dir===-1?ochre:dir>0?aimColor:null;
      at(drift,y,1,wind?Math.sin(lifting*Math.PI)*.12:0,()=>walnut(l,r));
      const my=lock?mix(malletTop-18,-88,swing):malletTop+(wind?-20*u:bob*1.8);
      at(drift,my,1,angle*(lock?-.18-.17*swing:-.08-.13*u),hammer,angle);
      if(lock) {
        at(a,my,1,0,()=>stroke('M78 -30l8 -20M86 -16l20 -12M82 -3l22 -2',red,4),-angle);
      }
    }
    if(fly||hit) {
      const p=clamp((t-.05)/.34);
      const pull=1-(1-p)**2;
      const dx=fly&&!fork&&!returning?Math.sign(a-z)*(anchor===1?82:32)*pull:0;
      fade(1-p*p,()=>at(a+dx,-85-88*pull,1,angle*(-.35-.25*p),hammer,angle));
      if(fly) shards(a,t);
      if(!calm) fade(1-t/.32,()=>at(a,-66,1,0,()=>{
        for(const side of [-1,1]) at(0,0,1,0,()=>stroke('M70 -7L108 -22M77 5L114 7M66 16L90 32','#dd8e2e',5),side);
      }));
    }
    if(bonus) {
      const [x,y]=arc(z,a,f);
      fade(.65,()=>trace(z,a,f,ochre));
      at(x,y,1.04,f*6.5,()=>kernel(true));
      if(!calm)at(x-31,y-30,.63,f*3,star);
    } else if(fly) {
      for(const end of fork?[z,-z]:[z]) {
        const [x,y]=arc(a,end,f);
        const k=.91+Math.sin(f*Math.PI)*.22-.42*clamp((f-.86)*7);
        fade(.76,()=>trace(a,end,f,end===z?teal:ochre));
        if(end!==z)at(x+15,y-9,k*.8,f*5,()=>kernel(true));
        at(x,y,k,f*6.5,()=>kernel(end!==z));
        if(!calm) at(x-31,y-32,.67,f*3,star);
      }
    }
    if(happy) {
      for(let j=0;j<6;j++) {
        const angle=TAU*j/6;
        const d=86+42*t;
        at(px+d*Math.sin(angle),-83+d*Math.cos(angle),.45+Math.sin(t*6)*.66,angle,star);
      }
      at(px,-190-40*t,1.45,0,()=>{
        c.font='bold 38px Georgia,serif'; c.textAlign='center';
        c.strokeStyle='#fff8e4'; c.lineWidth=7; c.strokeText('+'+s.gain,0,0);
        c.fillStyle=s.gain===2?ochre:teal; c.fillText('+'+s.gain,0,0);
      });
    }
    if(hit) {
      for(let i=0;i<3;i++) at(px+Math.cos(t*7+i*2.1)*65,-185+Math.sin(t*7+i*2.1)*18+bonkY,1.14,t,star);
    }
    if(miss) {
      const p=clamp(t/.43);
      fade(1-p,()=>at(z,-59*(1-p),.68-p*.26,p*3,kernel));dust(z,t);
    }
    if(result==='drop') {
      const d=pos===2?-1:1, fall=clamp(t/.46), bounce=clamp((t-.46)/.3);
      const x=player+d*(119*fall+19*bounce);
      const y=-195+204*fall*fall-29*Math.sin(bounce*Math.PI);
      fade(1-clamp((t-.46)/.32),()=>at(x,y,.94,d*t*6,()=>walnut(null,null)));
      if(t>.46&&!calm) dust(x,bounce);
    }
    if(s.bad===1 && s.flash>0) tip(0,-73,ochre,1.35);
    c.restore();
  }
  globalThis.MoleArt={draw,geometry,paper,icon,use,at,hammer,kernel,walnut,ground,mole,chainIcon,star,shards,shell,ring};
})();
