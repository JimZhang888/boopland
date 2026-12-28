/* Original cut-paper stage. Actor joints, hat passes, camera and props are
   evaluated from the film clock so that seeking or changing lenses is exact. */
const StreetArt = (() => {
  'use strict';
  let g;
  const pi = Math.PI, tau = 2 * pi;
  const {sin, cos, min, max, abs, floor} = Math;
  const clamp = x => min(1, max(0, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const mix = (a,b,t) => a + (b-a) * t;
  const edge = '#73513b', light = '#ffefcc', brown = '#9d6546', milk = '#fff8e4';
  const paints = [
    ['#ef9a65','#c96545','#93402e'], ['#90b6a0','#528b78','#315c57'],
    ['#8ca2bb','#55728c','#36495c'], ['#e9a6a1','#c76f6a','#8e4749'],
    ['#ae91ac','#806084','#563c5b'], ['#93c5bf','#5e9ea3','#357079']
  ];
  const gold = ['#ffda85','#ecaa49','#bf6b35'], fur = ['#efb976','#d89654','#b66e40'];
  const paths = new Map();
  function shape(d) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  }
  function bind(c) {
    g = c.getContext('2d');
    g.lineJoin = 'round'; g.lineCap = 'round'; g.imageSmoothingQuality = 'high';
  }
  function place(x,y,s=1,a=0,mirror=1) {
    g.save(); g.translate(x,y); g.rotate(a); g.scale(s*mirror,s);
  }
  function end() { g.restore(); }
  function grad(y,h,colors) {
    const b = g.createLinearGradient(-.25*h,y,.25*h,y+h);
    colors.forEach((c,i) => b.addColorStop(i/(colors.length-1),c)); return b;
  }
  function fillStroke(d,f,c,w) {
    if (f) { g.fillStyle=f; g.fill(d); }
    if (c) { g.strokeStyle=c; g.lineWidth=w; g.stroke(d); }
  }
  function path(d,f,c=edge,w=1.55) { fillStroke(shape(d),f,c,w); }
  function pen(d,c=edge,w=1.15) { path(d,null,c,w); }
  function oval(x,y,rx,ry,f,c=null,w=1.4,a=0) {
    const d=new Path2D(); d.ellipse(x,y,rx,ry,a,0,tau); fillStroke(d,f,c,w);
  }
  function rect(x,y,w,h,r,f,c=edge,line=1.5) {
    const d=new Path2D(); d.roundRect(x,y,w,h,r); fillStroke(d,f,c,line);
  }
  function blush(x,y,w,h,c) {
    place(x,y); g.scale(w,h);
    const b=g.createRadialGradient(0,0,.08,0,0,1); b.addColorStop(0,c); b.addColorStop(1,'transparent');
    oval(0,0,1,1,b); end();
  }
  function shadow(x,y,w) {
    blush(x,y,w,7,'#824e2d5c');
    oval(x-1,y-1,w*.56,2,'#9b684239');
  }
  function dash(d,c,w,pattern=[3,4]) {
    g.setLineDash(pattern); pen(d,c,w); g.setLineDash([]);
  }
  function spark(x,y,size,f='#ffcf65',a=0) {
    place(x,y,size/10,a);
    path('M0 -11 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -11',f,'#bb7939',.85); end();
  }
  function flower(x,y,s,p=0,a=0) {
    const hue=[['#f18a6e','#b95948'],['#ffda80','#ca8b40'],['#ffe8cb','#bd8859'],['#edafa8','#b76761']][p];
    place(x,y,s,a);
    path('M-6 -6 C-12 -20 8 -19 6 -7 C18 -16 23 4 9 4 C20 14 0 21 -1 9 C-9 21 -22 7 -10 3 C-24 0 -16 -15 -6 -6Z',grad(-14,30,[hue[0],hue[1]]),edge,1.75);
    oval(0,0,5.4,5.1,'#ffc85e',edge,1.3); oval(-1,-2,2,1,light); end();
  }
  function seal(x,y,s=1) {
    place(x,y,s);
    oval(0,0,5,5,'#dc6242','#92371e',1);
    oval(0,-.2,3.4,3.3,'#ef8962','#b74d34',.9);
    pen('M-1.7 -1L-1 -2L1 -2','#ffd6ac',1); end();
  }
  // Each shop sign is the same object the customer takes away.
  function prop(k,x,y,s=1,a=0) {
    place(x,y,s,a);
    if (k===0) {
      path('M-23 2 C-22 -7 -14 -13 -3 -13 C14 -14 23 -8 24 4 Q25 13 2 13 Q-25 14 -23 2Z',grad(-13,27,['#fff1b6','#efba5e','#cb7232']));
      pen('M-20 5 Q-13 11 4 10 Q17 10 21 6','#ffe29a',1.4);
      pen('M-10 -11 Q-16 -6 -15 -2 M0 -13 Q-6 -7 -5 -3 M10 -11 Q4 -7 5 -3','#b76b33',3);
      pen('M-11 -11L-13 -6 M-1 -12L-3 -7 M9 -11L7 -6','#ffefbb',2.5);
      oval(15,1,1.6,1,light); oval(-8,4,1,1,light);
    } else if (k===1) {
      path('M-21 -13 Q0 -15 21 -13 L21 13 Q0 14 -21 13Z',grad(-12,25,[milk,'#f6e1b9']));
      pen('M-20 12 L-5 0 M20 12L5 0','#c7875f');
      path('M-21 -12 Q-1 5 0 4 Q2 4 21 -12',milk,edge,1.3); seal(0,3,.85);
    } else if (k===2) {
      pen('M-12 9L-18 18M12 9L18 18 M-12 17H12',edge,3);
      rect(-16,-15,32,30,7,grad(-12,26,gold),edge,1.8);
      rect(-12,-11,24,13,3,grad(-10,12,paints[2]),edge);
      pen('M0 -10V2', '#fff2c7',2); pen('M6 -9L3 -3 M9 -8L7 -4','#b6d3df');
      oval(-9,8,3.3,3.1,milk,edge,1); oval(9,8,3.3,3.1,milk,edge,1);
      pen('M-6 -16H6',edge,3.6);
    } else if (k===3) {
      path('M-20 -7L-4 17Q0 21 4 17L19 -8Z',grad(-4,22,['#fff5d9','#d9b480']));
      path('M-1 8Q-23 8 -22 -11Q-10 -10 -1 8 M3 9Q22 5 24 -10Q6 -10 3 9','#6d9766');
      flower(-11,-6,.62,0); flower(11,-7,.62,1); flower(0,-12,.64,3);
      pen('M-6 9Q-1 13 6 9 M0 11L-6 19 M0 11L6 18','#b54834',2.5);
    } else if (k===4) {
      rect(-16,-15,22,30,3,milk); pen('M-13 -10H-10M-13 -7H-10','#d56645',2);
      place(6,0,1,.26); rect(-11,-15,22,30,3,grad(-14,28,['#fff6df','#eed6ad']));
      path('M0 7C-18 -6 -5 -10 0 -4C6 -11 16 -4 0 7','#d95d47','#ab523b',1.3); end();
      spark(19,-13,8);
    } else {
      path('M-10 0 L-2 19 Q0 23 2 19L11 0Z',grad(0,20,gold));
      pen('M-6 7L7 2 M-4 13L5 9 M-8 3L5 10','#a05d38');
      path('M-10 -6C-13 -20 11 -21 10 -6C19 -2 13 8 7 4C3 10 -3 8 -4 4C-14 10 -18 -4 -10 -6Z',grad(-14,18,['#ffe8d5','#ed9d91']));
      oval(4,-16,4,4,'#da6147',edge,1); pen('M4 -20L6 -24');
    }
    end();
  }
  // Attachment point of every hat is the middle of its lower band.
  function hat(k,x,y,s=1,a=0) {
    place(x,y,s,a);
    const p=paints[k], ink=p[2];
    if (k===0) {
      path('M-25 -5 C-38 -8 -43 -28 -25 -31 Q-22 -32 -19 -31 C-18 -43 7 -44 12 -35 C31 -41 43 -18 27 -10L25 -5Z',grad(-35,37,['#fffdf3','#fff7e2','#dabb99']));
      pen('M-18 -30Q-21 -25 -19 -22 M12 -34Q16 -30 14 -27 M-14 -17L-11 -8 M-3 -14V-10 M15 -18L13 -9','#bf976a');
      path('M-25 -12Q-2 -18 26 -11L25 1Q-1 -4 -25 1Z',grad(-12,17,['#fffdf4','#fff0d5','#d5a678']));
      pen('M-21 -9Q-7 -13 13 -10','#ffffff',2);
    } else if (k===3) {
      path('M-27 -8Q-27 -35 0 -34Q29 -32 27 -6Z',grad(-30,26,gold));
      path('M-25 -15Q0 -18 26 -13L27 -6H-27Z',grad(-17,11,p),ink,1);
      path('M-25 -9C-52 -8 -46 6 -25 2Q0 -6 26 1C50 8 43 -7 26 -8Q0 -13 -25 -9',grad(-10,14,['#ffe7a8','#d9a159']));
      dash('M-21 -21Q-6 -26 18 -21','#a36536',1,[3,2]); flower(-19,-11,.72,3);
    } else if (k===4) {
      path('M-22 -5L-28 -39Q0 -45 28 -39L22 -3Z',grad(-40,38,p));
      path('M-24 -17Q2 -20 24 -16L22 -6H-22Z',grad(-17,13,gold));
      path('M-22 -8C-47 -8 -43 6 -22 2Q0 -3 22 2C46 6 45 -8 22 -8Q0 -11 -22 -8',grad(-9,12,p));
      pen('M-22 -34L-21 -27','#d1b3d1',2); spark(13,-19,10);
    } else if (k===5) {
      path('M-27 -3 L-32 -31 L0 -22 L28 -32L25 -1Z',grad(-27,22,[milk,'#ebd7aa']));
      path('M-31 -30 L-4 -22L-22 -6Z','#e9aaa1'); pen('M-23 -28L-14 -14M22 -27L10 -12',milk,3);
      path('M-26 -10Q-1 -14 27 -9L25 -1Q0 -4 -26 1Z',grad(-12,12,p));
    } else {
      if (k===1) {
        oval(-1,-31,5,3,'#f1b85b',edge,1);
        path('M-27 -5Q-46 -17 -23 -27Q-6 -35 14 -29Q38 -23 29 -10L26 -5Z',grad(-32,31,p));
        pen('M-1 -29Q-19 -24 -22 -11 M0 -29 Q12 -25 13 -13',ink,.9);
        pen('M-27 -21Q-15 -28 -7 -28','#c7d4ac',2);
      } else {
        path('M-28 -6 L-34 -19Q-35 -25 -27 -27L4 -37Q10 -38 15 -36L32 -29Q38 -26 35 -22L26 -7Z',grad(-35,30,p));
        pen('M-31 -23 L5 -34 Q12 -36 31 -27','#c7cadd',1.5);
      }
      path('M-27 -12 Q-4 -17 28 -12L27 -2Q-3 -6 -27 0Z',grad(-13,11,[p[1],ink]));
      path('M-3 -4Q16 -7 30 -5Q46 -3 39 1Q22 9 -3 -4Z',grad(-6,13,['#b58453','#603e2f']));
      pen('M3 -3 Q19 3 37 -1','#f3c57c',1.55);
      oval(-18,-6,2.6,2.6,'#ffd369',edge,1);
      pen('M-16 -6Q-8 -10 27 -9','#f5cb6d',1.7);
      if(k===1) prop(1,9,-16,.42);
      else {
        path('M1 -16L-9 -19L-6 -14L2 -12 M18 -16L29 -20L25 -14L18 -12','#fbcd78',edge,1.25);
        oval(10,-16,9,9,grad(-24,17,gold),edge,1);
        spark(10,-16,5,milk);
      }
    }
    end();
  }
  function eye(x,y,mode) {
    place(x,y);
    if(mode==='blink') pen('M-3 0Q-1 2 3 0','#573421',2);
    else if(mode==='joy') pen('M-3 1Q0 -5 3 1','#532f1c',2);
    else {
      const r=mode==='panic'?1.19:1;
      oval(0,0,3*r,4.45*r,'#4f2e22','#523027',.6);
      oval(-.7,-1.55,1.15,1.3, '#fff8de'); oval(.7,2,.55,.6,'#eab671');
    }
    end();
  }
  function cheek(x,y) {
    blush(x,y,10,6,'#e77855bd');
    place(x,y); pen('M-3 0L-2 -1 M0 1L1 -1 M3 1L4 0','#ffddae',1.15); end();
  }
  function shirt(k) {
    const p=paints[k];
    path('M-20 -51L17 -54Q25 -44 26 -21Q5 -13 -27 -19Q-27 -40 -20 -51Z',grad(-46,30,p));
    if (k===0||k===3||k===5) {
      path('M-10 -49Q-8 -40 -13 -38L-17 -17Q6 -14 23 -19L18 -47Z',grad(-41,26,[milk,'#eacfa7']));
      pen('M-12 -43L-12 -48M15 -44L15 -50',edge,2);
      if (k===3) flower(5,-28,.43,3);
      else pen('M-12 -23Q0 -20 17 -23',p[1],2);
    } else {
      path('M-13 -51L8 -32L17 -49Z',milk);
      pen('M8 -32V-19 M-22 -23L-15 -22',p[2]);
      oval(4,-28,2.35,2.45,'#f9ca66',edge,.9);
      oval(4,-22,2.35,2.45,'#f9ca66',edge,.9);
      if(k===4) path('M7 -43Q-13 -56 -7 -36L6 -41L18 -36Q21 -54 7 -43','#cd5d49');
    }
    pen('M-21 -36L-23 -29 M20 -29L21 -24','#ffdeb179',1.25);
  }
  function limb(x,y,a,k,foot=false,running=false) {
    place(x,y,1,a);
    if (foot && running) {
      path('M-9 -3Q-7 -10 7 -7L8 12Q13 10 17 15C22 21 17 27 11 27L-3 27Q-10 26 -9 16Z',grad(-6,34,fur));
      pen('M-7 20Q-6 24 -3 24H9 M13 24L15 23','#ffd291',1.3);
      pen('M11 16L12 13 M14 17L15 15','#99583d',1.15);
      oval(3,18,5,3,'#db9758');
    } else if (foot) {
      path('M-8 -2Q-7 -9 5 -7L8 3Q16 4 15 11Q15 16 8 16H-5Q-9 16 -9 10Z',grad(-4,21,fur));
      pen('M-7 13Q2 15 12 13','#efbd84',1.45);
      pen('M10 8L10 6M13 9L13 8','#98634a',.95);
    } else {
      path('M-8 11Q-11 24 -5 27Q5 31 8 22L8 9Z',grad(11,16,fur));
      pen('M-6 24Q-5 22 -3 22M-2 26L-1 24','#a86544',.95);
      pen('M2 27L3 24 M5 25L6 22','#ab734b',.95);
      pen('M-7 18L-7 21','#ffd293',1.25);
      path('M-9 -1Q-8 -7 5 -7Q10 -7 9 15L-9 16Z',grad(-6,23,paints[k]));
      pen('M-8 12Q0 13 9 11','#ffeead',2);
      pen('M-7 3L-6 7 M-4 -1L-4 3','#ffefbe69',1.4);
      pen('M7 1V7 M4 7L5 9','#60372b49',1.05);
    }
    end();
  }
  function satchel(loaded) {
    pen('M14 -48Q-1 -31 -25 -26','#6d4733',6.2);
    pen('M14 -48Q-1 -31 -25 -26','#db8e48',4);
    pen('M6 -41L1 -38','#ffd99b',1);
    place(-28,-23,1,.095);
    if(loaded!=null) hat(loaded,-9,-9,.55,-.28);
    rect(-15,-10,30,22,4,grad(-12,23,['#f1b860','#c87939']));
    path('M-15 -9Q0 -11 15 -9V-2Q12 4 0 4Q-19 5 -15 -9Z',grad(-10,15,['#ffce79','#e18142']));
    dash('M-12 -6V-3Q-8 3 6 1L12 -2','#ffe2a1',.95,[1,2]);
    pen('M-11 4L-11 8 M-9 9L-1 10 M9 -8L11 -7','#ffda8d',1.15);
    rect(-3,0,6,7,1,'#c26b37',edge,.95); oval(0,2,1.5,1.5,'#ffda75');
    end();
  }
  function face(mood) {
    for(const sx of [-1,1]) {
      place(sx*32,-15,1,.13*sx);
      oval(0,0,13,14,grad(-13,27,fur),edge,1.6);
      oval(0,1,8,9,grad(-8,17,['#ad653e','#f19e79']),'#9f6141',.85);
      pen('M2 -6L4 -4M5 -4L6 -2 M-1 -7L1 -6','#ffb378',.95);
      pen('M-8 -6Q-5 -11 -1 -11','#fbd394',1.7); end();
    }
    path('M-36 -4Q-35 -25 -16 -29L-17 -31L-11 -30Q-6 -35 -4 -33L-4 -31Q27 -33 34 -12Q38 -1 37 1L39 0L38 5L40 6L37 8Q35 24 13 28Q-9 31 -24 24Q-35 20 -37 12L-41 10L-39 8L-42 5L-38 5L-40 1L-37 2Z',grad(-27,58,['#e7a964','#f0ba75','#ce874e']),edge,1.7);
    pen('M-32 -10Q-29 -20 -20 -23 M-34 1L-34 -4 M-30 -4L-28 -9 M34 -4L31 -11','#ffd395',1.4);
    pen('M-31 16L-26 19M-29 20L-23 22M-19 23L-16 24M28 18L31 15','#a06545',.95);
    pen('M-30 12L-29 14 M-27 15L-25 16M-21 18L-19 19 M22 21L24 20 M27 14L29 13','#ffde97',1.05);
    pen('M-18 -16L-15 -18 M-11 -15L-8 -17 M19 -16L21 -14 M24 -13L26 -10','#fbce83',1.35);
    oval(10,13,16.85,12.6,grad(1,24,['#fff0cd','#f7d7a2']),'#ce945e',.85);
    cheek(-21,10); cheek(30,9);
    eye(-9,1,mood); eye(24,0,mood);
    if(mood==='panic') pen('M-15 -6Q-8 -8 -7 -12 M18 -13Q20 -9 26 -9',edge,1.5);
    if(mood==='run') pen('M-13 -10Q-8 -10 -6 -7 M20 -8L25 -10',edge,1.7);
    path('M4 6Q5 2 11 3Q19 3 17 7Q16 10 11 11Q5 10 4 6','#573425','#502d20',.8);
    oval(8,5.6,2.4,1.1,'#ab7655');
    pen('M11 10V14','#663c2b',1.4);
    if(mood==='panic'||mood==='run') {
      oval(11,17.4,mood==='panic'?4.7:3,4.5,'#6e3520',edge,1);
      oval(11,19.4,mood==='panic'?3.3:2.3,1.6,'#f08c74');
    } else pen('M4 14Q7 20 11 14Q15 19 18 14','#673c2b',1.6);
    if(mood==='panic') {
      path('M-26 -14Q-36 -5 -30 0Q-20 3 -26 -14','#b6dde0','#53889a',.9);
      oval(-29,-4,1,2,'#fff');
    }
  }
  function actor(k,x,y,s,{dir=1,step=0,mood='calm',hold=false,next=null,over=k,lift=0,tilt=0,wave=0}={}) {
    const run=mood==='run'||mood==='panic';
    place(x,y,s,0,dir);
    oval(-24,-21,8,8,'#d99d61',edge);
    limb(11,-17,-.17-step*.84,k,true,run);
    limb(-14,-17,.18+step*1.09,k,true,run);
    place(0,-24,1,run?.105:0);g.translate(0,24);
    const arm = run ? -.49-step*1.08 : -.83-wave*.46;
    limb(19,-43,arm,k);
    if(hold) prop(k,32,-47-wave*7,.75,-.2);
    shirt(k);
    limb(-18,-43,run?.7+step*.84:.35+wave*.85,k);
    if(k===1 || next!=null) satchel(next);
    place(run?5:1,-74,1,tilt);
    face(mood);
    if(over!=null) hat(over,0,-20-lift,1,-.045-lift*.012);
    end(); end();
    if(mood==='panic') {
      pen('M-47 -106L-54 -117M-52 -100L-63 -105','#c85b39',2.7);
    }
    end();
  }

  function rabbit(x,y,s,dir,phase,walk,mood,item,surprise=0) {
    const hop = walk ? abs(sin(phase)) : 0;
    const coat = grad(-46,29,['#ffd984','#db9c49','#aa5e37']);
    place(x,y-hop*7-5*surprise,s,-dir*.08*surprise,dir);
    const wool=grad(-73,77,['#fffdf4','#fff7e4','#e1c69e']);
    oval(-23,-14,10,9,wool,edge); pen('M-30 -14L-26 -18',milk,3);
    for(const d of [-1,1]) oval(10*d+d*hop*7,-5-hop*(d+1),11,6,milk,edge,1.5,.2*d*hop);
    path('M-12 -43L11 -40Q17 -32 19 -13Q-2 -7 -22 -14Q-23 -31 -12 -43Z',coat);
    pen('M-18 -16Q-8 -12 15 -16','#ffe4a2',1.7);
    oval(7,-27,2,2,milk,edge,.9); oval(7,-20,2,2,milk,edge,.9);
    oval(-13,-25-6*surprise,6,11,milk,edge,1.3,-.4+hop+surprise);
    if(item!=null) prop(item,24,-31,.72,-.26);
    oval(19,-25,7,6,milk,edge,1.4);
    path('M-16 -43L-38 -39L-30 -35L-32 -30L-15 -35 M-19 -45H16V-38Q5 -31 -19 -36Z','#da7755');
    place(1,-57,1,(walk ? .08 : -.13)-.19*surprise);
    for (const d of [1,-1]) {
      place(d*12,-13,1,.23*d-.12-hop*.28+surprise*(.26+.13*d));
      oval(0,-18,8.5,25,grad(-42,50,['#fff8e7',milk,'#dbbe90']),edge,1.6);
      oval(1,-19,4.3,17,grad(-38,27,['#ffc8ae','#efa281'])); end();
    }
    path('M-27 2 Q-25 -23 -2 -23Q21 -25 25 -7 Q29 -3 29 5Q25 23 -1 21 Q-31 21 -27 2',grad(-23,44,['#fff9e7','#fffdf3','#e8d4b2']));
    place(0,0,.78); eye(-3,-1,mood); eye(25,-1,mood); end();
    cheek(-12,8); cheek(23,7);
    oval(10,4,3.5,2.2,'#ce805d',edge,.85);
    if(mood==='panic') oval(10,10,3.3,3.2,'#743e2b');
    else pen('M10 6V9 M6 9Q7 12 10 9Q11 12 14 9',edge,1.2);
    pen('M-17 6L-33 3 M-18 11L-31 13 M27 7L35 6','#a26f4e',.85);
    end(); end();
  }
  function cart(x,y,s,angle) {
    place(x,y,s);
    shadow(0,0,73);
    for(const d of [-1,1]) {
      place(d*40,-17,1,angle);
      oval(0,0,17,17,'#95613d',edge,2);
      oval(0,0,12,12,'#5a4a3f','#f2bf7b',2.2);
      pen('M-11 0H11M0 11V-11M-8 -8L8 8 M-8 8L8 -8','#d5a369',2.5);
      oval(0,0,5,5,'#ebbc76',edge); end();
    }
    path('M-66 -72L-60 -17Q-7 -11 59 -17L66 -72Z',grad(-78,70,['#dda560','#c8894e','#b2683c']),edge,2);
    pen('M-61 -33H61M-61 -46H61','#905832',1.6);
    pen('M-60 -31H60M-60 -44H60','#f6c884',1.4);
    for(const d of [-1,1]){
      rect(d*51-5,-65,10,50,2,'#e4a45f'); oval(d*51,-24,2,2,'#70472f');
    }
    path('M-69 -57L-57 -114Q0 -146 55 -112L69 -57Q1 -51 -69 -57Z',grad(-120,69,['#a6b46b','#507755']));
    for(let i=0;i<7;i++) {
      place(-63+i*20,-84-(3-abs(3-i))*10,1,(i-3)*.28);
      path('M0 0Q-18 -15 -7 -35Q8 -26 0 0','#73955e');
      pen('M-3 -24L-2 -8','#b9c778',1.7); end();
    }
    rect(-70,-65,140,11,3,'#a75e35');
    for(let j=0;j<2;j++) for(let i=0;i<5;i++) {
      flower(-54+i*27+j*4,-96-(2-abs(2-i))*7+j*30,1.21+sin(i+angle*.3)*.07,(i+2*j)%4,.4*i+.12*sin(angle));
    }
    flower(0,-43,1,1); end();
  }
  function shop(k,x) {
    const p=paints[k], wood='#875a38';
    place(x,345);
    shadow(0,2,120);
    rect(-95,-180,190,180,5,grad(-180,186,['#f4d4a0','#ffe5b8','#e1ba82']),edge,2.3);
    for(let i=-4;i<=4;i++) {
      place(i*20,0);
      pen('M0 -128L1 -9','#bd90674d',1.5); end();
    }
    rect(-99,-13,198,15,3,grad(-13,15,p),edge,2.2);
    rect(-75,-149,150,113,6,grad(-149,113,['#574239','#89654d','#bd8a59']),wood,3);
    pen('M-61 -103L-40 -118 M-38 -110L-25 -119 M38 -98L52 -109','#eec78f38',3.6);
    // Curtains with facing folds.
    for(const d of [-1,1]) {
      place(0,0,1,0,d);
      path('M-71 -136H-34Q-38 -105 -60 -85L-48 -40H-72Z',grad(-126,88,p));
      pen('M-58 -130Q-59 -98 -68 -90L-58 -48',p[2],1.2);
      pen('M-51 -128Q-55 -103 -62 -98 M-63 -77L-60 -64','#ffe69a6b',2.4);
      path('M-73 -91L-55 -89V-82L-73 -84Z','#f0b458');
      rect(-92,-140,13,125,3,grad(-133,120,['#c2844e','#efc078','#b17748']),wood,1.5);
      pen('M-88 -115V-71 M-87 -54V-36','#ffda93',1.6);
      end();
    }
    rect(-83,-44,166,14,4,grad(-44,12,['#e6bd85','#d29759','#b37446']),edge,2);
    pen('M-79 -41Q-30 -43 75 -41','#ffe09e',2.4);
    // Sloping awning, each panel with a different vanishing point.
    path('M-90 -189Q0 -195 90 -189L104 -145H-104Z',grad(-185,40,p),edge,2.5);
    for(let i=0;i<9;i++) {
      const dx=i-4;
      const pale=(i%2===1);
      if(pale) {
        const d=new Path2D();
        d.moveTo(dx*20-10,-189); d.lineTo(dx*20+10,-189); d.lineTo(dx*23+11.5,-145); d.lineTo(dx*23-11.5,-145); d.closePath();
        fillStroke(d,grad(-189,44,['#dfbe8d',milk,'#f0d5a9']),edge,1);
      }
      place(dx*23,-145);
      path('M-11.5 0Q-12 15 0 16Q12 16 11.5 0Z',pale?'#f4dfb6':p[1],edge,1.6);
      pen('M-8 4Q-6 12 2 12',pale?'#fff4dc':p[0],1.9); end();
    }
    pen('M-94 -170L-103 -146H102',wood,1.5);
    rect(-95,-198,190,13,4,grad(-198,13,['#d8a967','#ac663c']),wood,2);
    pen('M-89 -195H89','#f9d297',1.8);
    // Medallion and object.
    oval(0,-186,43,30,'#ac7444',wood,2.2);
    oval(0,-189,41,30,'#f4cb82',wood,1.8);
    oval(0,-190,36,26,grad(-213,53,['#fff6d9','#fff9e8','#f3dfb4']),'#b37a46',1.35);
    oval(-31,-188,1.55,1.6,wood); oval(31,-188,1.55,1.6,wood);
    prop(k,0,-190,1.08,-.075);
    // small service bell, cloth or ticket box on the sill
    place(56,-45,.8);
    if(k===0 || k===3 || k===5) {
      path('M-4 -12L-15 -17L-12 -24L4 -20L14 -24L16 -14L10 -9Z',p[0]);
      rect(-15,-13,30,14,2,'#cd945a');
      pen('M-11 -8H7','#ffdea1',1.4);
    } else {
      oval(0,-19,4,4,'#ebb055',edge);
      path('M-15 -3Q-14 -18 0 -17Q14 -17 15 -3Z',grad(-18,16,gold));
      pen('M-8 -10L-5 -13','#fff4d2',2.5);
      rect(-18,-5,36,7,2,edge);
    }
    end(); end();
  }
  const cell=222;
  const center = i => (i+.5)*cell;
  function ground(script) {
    const n=script.shops.length, w=cell*n;
    const old=g, sheet=document.createElement('canvas');
    sheet.width=w*3; sheet.height=350*3;
    bind(sheet); g.scale(3,3); g.translate(0,-104);
    rect(5,350,w-10,45,18,grad(350,45,['#d1ae7d54','#c9a57527']),null);
    pen('M10 353L213 354 M265 355L410 354 M454 354H610','#b17a4b78',1.8);
    for(let i=0;i<n;i++) {
      shop(script.shops[i],center(i));
      place(center(i),0); pen('M-49 375L-11 374M55 380L66 376M34 410L75 409M-85 423L-69 421','#b383525c',1.65); end();
    }
    g=old; return sheet;
  }
  function texture(size,seed=3141) {
    const c=document.createElement('canvas');
    c.width=c.height=size;
    const ctx=c.getContext('2d'), img=ctx.createImageData(size,size);
    function rand() { seed=seed*16807%2147483647;return seed/2147483647; }
    for(let i=0;i<img.data.length;i+=4){
      const v=rand()+rand()-1, tone=v<0?27:255;
      img.data[i]=tone; img.data[i+1]=tone; img.data[i+2]=tone; img.data[i+3]=abs(v)*24;
    }
    ctx.putImageData(img,0,0); return c;
  }
  const grain = texture(200);
  function paper(w,h,alpha=.5) {
    g.save(); g.globalAlpha=alpha;
    g.fillStyle=g.createPattern(grain,'repeat'); g.fillRect(0,0,w,h); g.restore();
  }

  function skids(x,y,d,s=1) {
    place(x,y,s,0,d); pen('M-80 -82L-57 -84 M-91 -66L-62 -70 M-75 -53L-60 -56','#ab774b',2.6); end();
  }
  function notice(x,y,alert) {
    place(x,y);
    path('M-5 15Q-19 13 -18 -2 Q-17 -20 1 -19Q20 -19 19 -2Q19 11 6 15L2 24Z','#fffbec',edge,1.7);
    if(alert) {
      pen('M0 -11V1','#c95334',5); oval(0,8,2.5,2.5,'#c95334');
    } else {
      pen('M-6 -7Q-6 -14 1 -12Q9 -11 6 -5Q5 -3 0 0V2',edge,3.4); oval(0,8,2,2,edge);
    }
    end();
  }
  function aisle(script,w,missing) {
    rect(6,14,w-12,91,24,grad(10,94,['#f1debd','#efd9b5','#e9cb9c']), '#b586577d',1.55);
    for(let i=0;i<script.shops.length;i++){
      const x=center(i);
      place(x,95);
      dash('M0 0V29','#9e7353',2,[3,5]);
      oval(0,-2,15,4,'#6b452f36'); oval(0,-3,6,3,'#c48d57'); end();
      place(x-66,68);
      pen('M-18 -18H18M0 -17V18M-15 20H15',edge,4);
      pen('M-17 -19H18M-14 19H12','#e3b37f',1.7);
      if(!missing.includes(script.shops[i])) hat(script.shops[i],0,-15,.67,-.09);
      end();
    }
    g.save();g.beginPath();g.moveTo(center(0),92);g.lineTo(center(script.shops.length-1),92);
    g.setLineDash([5,8]);g.lineWidth=2.5;g.strokeStyle='#8f684d88';g.stroke();g.restore();
  }
  function legGuide(a,b,y,risk) {
    const col=risk?'#ba513a':'#57764e';
    place(a,y,1,0,Math.sign(b-a));
    g.save();g.beginPath();g.moveTo(3,0);g.lineTo(abs(b-a)-15,0);
    g.setLineDash([8,9]);g.lineWidth=3.8;g.strokeStyle=col;g.stroke();g.restore();
    oval(0,0,6,6,milk,col,3);
    place(abs(b-a)-8,0);pen('M-12 -10L0 0L-12 10',col,4.5);end();
    end();
  }
  function windowActor(job,x,dir,t,mood,raise,hold) {
    g.save();
    g.beginPath();g.rect(x-58,173,116,127);g.clip();
    actor(job,x-5*dir,319+(1-raise)*76,1,{dir,mood,hold,tilt:.035*sin(t*.055),wave:.55+.44*sin(t*.09)});
    if(job===0&&hold) {
      for(let i=0;i<2;i++){
        place(x+dir*(30+9*i),258-4*sin(i+t*.12),1);
        pen('M0 0C-6 -6 5 -9 0 -15','#fff0c6a0',1.8);end();
      }
    }
    if(job===4) {
      for(let i=0;i<3;i++) spark(x+dir*(14+i*12),254-8*sin(i+t*.12),4+.8*i);
    }
    g.restore();
  }
  function corners(w,h,rec) {
    for(const a of [-1,1]) for(const b of [-1,1]) {
      g.save();g.translate(a<0?13:w-13,b<0?13:h-13);g.scale(a<0?1:-1,b<0?1:-1);
      pen('M0 24V0H24','#795136ad',2.5);g.restore();
    }
    if(rec) oval(29,29,5,5,'#c55136');
  }
  // A cart enters before Bear is in the street, then rolls past the
  // destination. Its wheels follow the distance, even in reverse playback.
  function parade(shots,time,behind) {
    const size=behind?.96:1.1;
    for(const shot of shots) {
      if(!shot.front||shot.exposed||time<shot.run-23||time>shot.at+23) continue;
      const start=center(shot.from), target=center(shot.to), dir=Math.sign(target-start);
      const enter=ease((time-shot.run+23)/23), exit=ease((time-shot.at)/23);
      const progress=clamp((time-shot.run)/(shot.at-shot.run));
      const x=mix(start,target,progress)+dir*136*(enter+exit-1);
      const angle=(x-start)/(17*size);
      g.save();
      g.globalAlpha=(behind?.38:1)*min(enter,1-exit);
      cart(x,403+sin(angle*2)*1.3,size,angle);
      g.restore();
    }
  }
  function ticket(shot) {
    const x=center(shot.to)-72;
    const warning=shot.exposed||shot.late>0;
    place(x,166,1,-.055);
    oval(0,0,21,21,milk,edge,1.5);
    oval(0,0,17,17,warning?'#b05238':'#527257');
    g.font='bold 27px sans-serif';g.fillStyle=milk;
    g.textAlign='center';g.textBaseline='middle';
    g.fillText(String(shot.i+1),0,1);
    end();
  }
  function stage(canvas) {
    let script, backdrop, cached;
    return ({scene,show,time,behind,preview,clock,active,idle,playing}) => {
      if(scene!==script) {
        script=scene; backdrop=ground(script); cached=null;
      }
      const w=canvas.width,h=canvas.height;
      if(!w||!h) return;
      const shots=show.shots, endShot=shots[shots.length-1];
      const t=time, freeze=preview<0&&show.fail&&t>=show.stop-.02;
      let q=shots.find(shot=>t<shot.cue)||endShot;
      if(freeze) q=shots[show.fail.i];
      if(preview>=0) q=shots[preview];
      const start=center(q.from), target=center(q.to), d=Math.sign(target-start);
      const stroll = clamp((t-q.start-41)/max(25,q.cue-q.start-49));
      const prev=shots[q.i-1];
      const prior=prev ? Math.sign(prev.to-prev.from) : d;
      const turn=prior===d?1:ease((t-q.start)/38);
      const bx=mix(start,target,stroll), bunnyX=bx-39*mix(prior,d,turn);
      const visible=freeze && show.fail.type!=='late', late=freeze&&show.fail.type==='late';
      const done=preview<0&&t>=endShot.cue&&!show.fail;
      const surprise=preview<0&&show.fail?ease((t-show.stop+19)/19):0;
      const sinceVisit=t-(done?endShot.cue:q.start);
      const waiting=t<q.depart+44;
      const racing=!waiting&&t<q.at;
      const p=clamp((t-q.run)/(q.at-q.run)), arc=sin(p*pi);
      const ax=mix(start,target,p);
      const tracking=preview<0&&show.fail?.i===q.i&&show.fail.type!=='late';
      const eyeX=tracking?mix(bx,ax,ease((t-show.stop+45)/45)):bx;
      const worldW=cell*script.shops.length;
      const scale=behind?min(w/(worldW+8),h/493):min(w/306,h/350);
      const cx=behind?worldW/2:eyeX;
      const cy=behind?217:287;
      bind(canvas);
      g.fillStyle='#fcf0d9'; g.fillRect(0,0,w,h);
      place(w/2,h/2,scale);
      g.translate(-cx,-cy);
      if(behind) {
        const missing=[];
        if(q.reuse) missing.push(q.job);
        if(q.pack&&racing) missing.push(q.next);
        aisle(script,worldW,missing);
      }
      g.drawImage(backdrop,0,104,worldW,350);
      if(behind&&!done) {
        const guide=idle?shots[active]||q:q;
        legGuide(center(guide.from),center(guide.to),guide.front?382:92,guide.exposed);
        ticket(guide);
      }
      const wall=idle?clock:t;
      const mood=done?'joy':(wall%315>305?'blink':'calm');
      parade(shots,t,behind);
      if(!racing) {
        const x=waiting?start:target, k=waiting?script.roles[q.i]:q.job;
        const pop=clamp((t-q.at)/20);
        const rise=waiting?1-ease((t-q.depart-28)/16):.76+.24*ease(pop)+.10*sin(pop*pi);
        windowActor(k,x,-d,wall,mood,rise,(!waiting&&!done)||sinceVisit<14);
      } else if((q.front&&q.exposed&&t>=q.run)||behind) {
        const packing=t<q.run&&q.pack;
        const onStreet=q.front&&!packing;
        const floorY=onStreet?388:114;
        const scale=onStreet ? .94 : .716;
        const y=floorY-abs(sin(t*.2))*5-arc*4;
        const change=q.reuse ? .25 : .63;
        const uplift=1-clamp(abs(p-change)/.21);
        const panic=!!freeze||(q.exposed&&p>.36);
        const sprint=sin(t*.225);
        shadow(ax,floorY,46);
        if(p>.1) skids(ax,y,d,scale*.9);
        actor(p<change?script.roles[q.i]:q.job,ax,y,scale,{
          dir:d,step:packing?0:panic ? .93 : sprint,mood:panic?'panic':packing?'calm':'run',
          next:q.pack&&!packing?q.next:q.reuse&&p<change?q.job:null,
          tilt:-.075*sin(t*.18)-.14*uplift,lift:(panic?17:0)+sin(uplift*pi/2)*23,
          over:p<change?script.roles[q.i]:q.job
        });
        if(packing) {
          const v=ease((t-q.depart-44)/(q.run-q.depart-44));
          const px=center(script.shops.indexOf(q.next))-66;
          hat(q.next,mix(px,ax-28*d,v),mix(53,y-21,v)-sin(v*pi)*45,.68-v*.31,-v*.35);
        } else if(p>=change&&uplift>0&&!panic) {
          const u=1-uplift;
          g.save();g.globalAlpha=uplift;
          hat(script.roles[q.i],ax-d*(36+43*u)*scale,y-(106+u*7)*scale,(.76-.24*u)*scale,-d*(.4+u*.7));
          g.restore();
        }
        if(!panic&&p>change+.18&&p<change+.35)
          spark(ax+32*d*scale,y-102*scale,8*sin(pi*(p-change-.18)/.17),'#f7c665');
        if(visible) notice(ax+57*d,248,true);
      }
      const receiving=turn===1&&(stroll>.94||stroll<.03);
      const present=done?q.job:script.roles[q.i];
      const delivery=clamp((sinceVisit-14)/20);
      const item=delivery===1&&(done||stroll<.91)&&!surprise?present:null;
      shadow(bunnyX,445,43);
      rabbit(bunnyX,443,.94,turn<.86?prior:d,t*.117,!receiving,surprise>.25?'panic':receiving?'joy':mood,item,surprise);
      if(delivery>0&&delivery<1) {
        const x=mix((done?target:start)-d*26,bunnyX+23*d,delivery);
        const y=mix(270,414,delivery)-sin(pi*delivery)*23;
        prop(present,x,y,.74,-d*(.15+.24*sin(pi*delivery)));
      }
      if(late) {
        notice(target,252,false);
        penHighlight(target,252);
      }
      if(done) {
        for(let i=0;i<10;i++){
          const v=(i*.383+clamp((t-endShot.cue)/95))%1;
          const x=target+cos(i*1.4)*(49+v*60),y=274-v*112+sin(i*1.3)*56;
          spark(x,y,4+7*sin(pi*v),i%2?'#e77e4f':'#ffc552',i);
        }
      }
      end();
      if(!behind) corners(w,h,playing);
      if(!cached||cached.width!==w||cached.height!==h) {
        const old=g; cached=document.createElement('canvas'); cached.width=w;cached.height=h;
        bind(cached); paper(w,h,.51); g=old;
      }
      g.drawImage(cached,0,0);
    };
  }
  function penHighlight(x,y) {
    place(x,y); pen('M-39 -33L-53 -43 M-45 -17L-56 -21 M39 -33L53 -43 M45 -17L56 -21','#cd6141',4); end();
  }
  function icon(canvas,key,k) {
    const previous=g;
    canvas.width=108;canvas.height=96;bind(canvas);
    if(key==='hat') hat(k,52,72,1.13,-.075);
    else if(key==='cart') cart(54,94,.61,.2);
    else if(key==='bear') {
      place(52,64,1.04); face('calm'); hat(k,0,-21,1,-.07); end();
    } else if(key==='bunny') rabbit(52,131,1.13,1,0,false,'calm',null);
    else prop(k,54,49,1.83,-.075);
    g=previous;
  }
  return {stage,icon};
})();
