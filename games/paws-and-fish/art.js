(() => {
  'use strict';
  // Each coat has its own wash, markings, irises and scarf.
  const coats = [
    ['#b9ccd1','#7d97a5','#506776','#a5cb94','#d9775f','stripe'],
    ['#99857c','#625151','#513d37','#dfba70','#6da593','mask'],
    ['#ffe4b6','#c38251','#704938','#8ab8bd','#84a4c5','calico'],
    ['#fffbeb','#d9c9b9','#90725d','#9ec6d4','#b79bce','white'],
    ['#d8c1a5','#96755d','#694934','#b0c173','#e89756','stripe'],
    ['#757684','#424353','#393944','#f5c36b','#b2a2c4','tux'],
    ['#ffcdac','#c07961','#904f3a','#a9c58f','#568fa2','spots'],
    ['#f0e3ca','#806760','#664838','#81c1cd','#c97d81','mask'],
    ['#a7aca3','#636b63','#434b42','#e7be63','#b45d54','stripe'],
    ['#ffc472','#e58a40','#945832','#ddb063','#829a67','stripe']
  ];
  const ink = '#604633', ivory = '#fff9e9';
  let c;
  const clamp = v => Math.min(1,Math.max(0,v));
  const mix = (a,b,v) => a+(b-a)*v;
  const cache = new Map();
  const push = (x=0,y=0,r=0,s=1,t=s) => {c.save();c.translate(x,y);c.rotate(r);c.scale(s,t)};
  const pop = () => c.restore();
  function grad(y,h,...colors) {
    const g=c.createLinearGradient(0,y,0,h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function paint(p,fill,line,width=2) {
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (line) { c.strokeStyle=line; c.lineWidth=width; c.stroke(p); }
    return p;
  }
  function path(str,...args) {return paint(new Path2D(str),...args)}
  function oval(x,y,a,b,...args) {
    const p=new Path2D();
    p.ellipse(x,y,a,b,0,0,Math.PI*2);
    return paint(p,...args);
  }
  function bloom(x,y,w,h,color) {
    push(x,y,0,w,h);
    const g=c.createRadialGradient(0,0,.05,0,0,1);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    oval(0,0,1,1,g);
    pop();
  }
  function pencil(str,color,w) {
    const p=path(str,null,color,w);
    push(.8,1);
    c.globalAlpha*=.32;
    paint(p,null,color,w*.6);
    pop();
  }
  function shine(x,y,size) {
    push(x,y,.08,size/10);
    path('M0 -13 Q1 -1 10 0 Q2 1 0 13 Q-1 2 -10 0 Q-1 -1 0 -13','#ffdf78','#c17b35',1.7);
    pop();
  }
  // A fixed fine pencil grain, applied only to the ink on the page.
  let paper;
  function texture(W,H) {
    if(!paper) {
      paper=document.createElement('canvas');
      paper.width=paper.height=196;
      const pen=paper.getContext('2d');
      let seed=9102;
      const rand=()=>((seed=seed*16807%2147483647)/2147483647);
      const dots=pen.createImageData(196,196);
      for(let i=0;i<dots.data.length;i+=4) {
        const v=rand()>.47?255:52;
        dots.data.set([v,v,v,rand()*17],i);
      }
      pen.putImageData(dots,0,0);
      for(let i=0;i<460;i++) {
        const x=rand()*196,y=rand()*196;
        pen.beginPath();pen.moveTo(x,y);pen.lineTo(x+rand()*11,y-rand()*8);
        pen.strokeStyle=rand()<.5?'#fffee916':'#8f693010';pen.stroke();
      }
    }
    c.save();
    c.globalCompositeOperation='source-atop';
    c.fillStyle=c.createPattern(paper,'repeat');
    c.fillRect(0,0,W,H);
    c.restore();
  }
  function head(id) {
    const [fur,mark,edge,,,kind]=coats[id];
    const face='M-120 -30 Q-130 -74 -116 -113 Q-111 -128 -95 -121 Q-67 -112 -43 -88 Q-26 -94 -10 -93 L-17 -101 Q1 -100 11 -94 L9 -101 Q20 -98 25 -92 L59 -85 Q79 -106 105 -113 C122 -118 125 -98 127 -76 Q129 -49 123 -28 Q132 -16 135 0 L142 -2 L137 13 L145 10 Q144 24 137 33 L144 32 Q134 57 111 71 L118 72 C84 99 40 102 0 101 Q-70 101 -103 79 L-99 78 Q-127 67 -138 44 L-131 45 Q-144 37 -148 20 L-140 24 L-145 11 L-137 14 Q-137 -9 -120 -30Z';
    const shape=path(face,grad(-125,102,ivory,fur,fur,mark));
    push();
    c.clip(shape);
    bloom(-37,-55,152,175,'#fffbd953');
    if (kind==='stripe') {
      for (let j=-1;j<=1;j++) {
        push(25+31*j,-97, .09-.24*j,1,j===0?1.1:.84);
        path('M-13 -3 Q-8 43 -1 48 Q9 43 11 -4',mark);
        path('M-10 -2 Q-5 27 0 39',null,edge+'50',1.4);
        pop();
      }
      for (let k of [-1,1]) {
        push(k*134,-4,0,-k,1);
        path('M-5 -20 Q27 -18 46 -4 Q41 3 -8 2 M-12 19 Q25 12 43 20 Q36 31 -9 38',mark);
        pop();
      }
    }
    if (kind==='calico'||kind==='spots') {
      path('M-144 -109 Q-18 -127 -17 -59 C-11 -16 -76 11 -155 2',kind==='calico'?'#767578':mark);
      path('M56 -100 Q50 -58 77 -40 Q141 -12 142 -63',mark);
      oval(34,-64,13,12,mark);
      oval(-107,19,16,10,mark);
    }
    if (kind==='mask') {
      bloom(20,15,112,100,edge+'d8');
      for (let x of [-34,72]) oval(x,9,49,57,mark+'b0');
    }
    if (kind==='white') {
      path('M-122 -27 Q-43 -43 -40 -95 L-140 -140',mark);
      oval(55,-58,15,11,mark);
    }
    const bib=kind==='tux'?'M-116 80 C-81 31 -16 64 6 -43 Q21 -73 33 -37 Q50 37 122 59 L90 129 H-94Z':
      'M-133 62 Q-108 68 -78 58 L-84 55 Q-45 51 -23 35 L-30 35 Q6 23 24 12 Q46 25 61 28 L57 30 Q88 42 122 30 L119 33 L140 26 L148 118 L-143 125Z';
    path(bib,grad(20,104,'#fffef2','#fff7e4','#f2dabd'));
    for (const k of [-1,1]) {
      push(k*86,k===-1?-85:-80,0,-k,1);
      path('M-31 30 Q-40 3 -25 -27 Q-16 -36 32 6 Q2 8 -31 30',grad(-26,29,'#c48170','#eca392','#ffdac1'),edge,1.7);
      path('M-25 23 L-27 1 L-15 12 L-12 -2 L-3 10 L10 4 L7 13',ivory);
      path('M-33 35 Q-16 12 28 5 M-29 42 Q-22 33 -12 28',null,edge+'70',1.6);
      pop();
    }
    for (let i=0;i<128;i++) {
      const x=Math.sin(i*15.7+.34)*138,y=Math.cos(i*1.9)*93;
      if (Math.abs(x)<84 && y>-38) continue;
      const dx=x/20;
      path('M'+x+' '+y+' q'+dx+' 2 '+(dx+1)+' 6',null,i%3?'#fffbe855':edge+'3d',1.2);
    }
    for (let x of [-61,99]) {
      bloom(x,42,34,18,'#f18670af');
      push(x,41);
      path('M-9 2 l3 -6 M-2 3 l3 -6 M5 4 l3 -6',null,'#c06451aa',1.8);
      pop();
    }
    pop();
    pencil(face,edge,2.7);
    for (let side of [-1,1]) {
      push(side<0?-102:114,37,0,side,1);
      pencil('M0 -6 Q37 -17 64 -14 M1 4 Q45 3 61 11 M-3 15 Q31 20 48 32',edge+'c9',1.65);
      pop();
    }
    path('M13 37 Q13 32 24 32 Q36 32 34 37 Q25 49 19 43 Z','#d87b6a',ink,2);
    oval(20,36,3,1.5,'#ffe1c6');
  }
  // Cache the most detailed coloured pencil layer at high resolution.
  function portrait(id) {
    if (!cache.has(id)) {
      const dst=c, sheet=document.createElement('canvas');
      sheet.width=744; sheet.height=484;
      c=sheet.getContext('2d'); c.scale(2,2); c.translate(183,130);
      c.lineJoin=c.lineCap='round';
      head(id); c=dst;
      cache.set(id,sheet);
    }
    c.drawImage(cache.get(id),-183,-130,372,242);
  }
  function features(id,pose,t) {
    const {win,lose,miss,swat,intent,tug,blink}=pose;
    const dark='#49372c';
    const iris=coats[id][3];
    const blush=miss||lose;
    for (let side of [-1,1]) {
      push(21+side*53,5,side*.06,side===1?.92:1,1);
      if (win || blink) {
        pencil('M-19 5 Q-2 -13 18 3',dark,5);
      } else if (blush) {
        if (miss) {
          oval(0,0,22,24,ivory,dark,2);
          oval(-3,-1,5,6,dark);
          path('M-16 -31 l9 -4 M-3 -36 l8 -2',null,dark,2);
        } else {
          push(0,0,0,-side,1);
          pencil('M-17 -13 L12 1 L-16 12',dark,5.5); pop();
          oval(-side*19,14,6,4,'#b4d9de','#638697',1.5);
        }
      } else {
        const w=22+intent*2;
        const eye=oval(0,0,w,25,grad(-22,25,'#826047',iris,'#fff6bf'),dark,2.8);
        push(); c.clip(eye);
        const r=tug?8:swat?5:13+intent*6;
        oval(5,3,r,22,grad(-10,24,'#332b28','#553825'));
        oval(0,-8,5.5,6,'#fffcf1');
        oval(11,4,2.4,2.5,ivory);
        path('M-16 9 Q-11 16 -8 17',null,'#fffcdfae',2);
        pop();
        push(0,swat||tug||intent?-26:-33,side*(swat||tug||intent?-.46:.16));
        pencil('M-11 0 Q-2 -4 9 -1',swat||tug||intent?dark:coats[id][2],swat||tug||intent?4:2.7);
        pop();
      }
      pop();
    }
    push(24,44);
    if (win) {
      path('M-13 9 Q-7 39 7 27 Q14 20 15 9 L0 3Z','#ac564d',dark,2.5);
      path('M-7 22 Q-2 15 9 21 Q2 34 -7 22','#ffaea1');
    }
    if (intent>.35 && !win && !lose && !tug) {
      path('M-18 5 Q-22 -8 -12 -8 Q-4 -8 -7 10 Q-17 14 -18 5','#ff9b8d',dark,2);
      path('M-12 -4 L-13 2',null,'#b25450',1.5);
    }
    if (miss||lose) oval(0,12,8,9,'#b86f5a',dark,2.6);
    else pencil('M0 0 L0 3 Q-9 19 -20 5 M0 3 Q10 18 19 3',dark,3);
    if (tug) path('M-15 11 l5 8 4 -10 M7 10 l5 9 4 -10',ivory,dark,1.6);
    pop();
    if (blush||tug) {
      push(-107,-40+Math.sin(t*10)*4,.35);
      path('M0 -18 Q-21 8 -4 13 C9 17 14 4 0 -18','#b0dde5','#558398',1.7);
      oval(-3,5,2,4,ivory); pop();
    }
    if (win) {
      shine(-147,-53,10);
      shine(151,-70,14);
    } else if (swat||intent>.7) {
      path('M130 -76 l19 -15 M141 -57 l26 -5 M115 -99 l7 -15',null,swat?'#b9513b':'#dc8b2f',4.5);
    }
  }
  function collar(id) {
    const scarf=coats[id][4];
    path('M-107 -36 Q-72 -9 97 -23 Q83 25 28 53 Q-68 44 -107 -36',scarf,ink,2);
    path('M-84 -5 Q-20 34 26 43 Q70 22 89 -10',null,'#fff8dba1',1.7);
    if(id===9 || id===2 || id===5) {
      path('M-75 0 Q-154 -34 -161 7 Q-147 21 -103 18 Q-145 32 -134 65 Q-94 52 -75 0',scarf,ink,2.2);
      path('M-126 4 L-93 6 Q-126 31 -122 42',null,'#506245',1.8);
      oval(-87,5,16,13,scarf,ink,2.1);
    }
  }
  function bell(id,offset) {
    if(id!==9 && id!==2 && id!==5) {
      push(-48,offset-17,-.10,.82);
      oval(19,27,7,10,null,ink,3);
      oval(19,43,18,17,grad(26,60,'#ffeda5','#f6c456','#dc8638'),ink,2.3);
      path('M2 44 Q18 39 36 44 M20 49 l-1 10',null,ink,2);
      oval(19,50,3,3,ink);
      oval(12,35,5,3,ivory);
      pop();
    }
  }
  function body(id,t,pose) {
    const [fur,mark,edge]=coats[id];
    push(-97,46,Math.sin(t*2.2)*.12);
    const tail=path('M43 40 C-72 28 -105 -51 -78 -107 C-53 -153 0 -125 -19 -86 Q-43 -34 51 -27Z',grad(-128,37,ivory,fur,mark),edge,2.6);
    c.clip(tail);
    path('M-90 -85 Q-52 -71 -17 -84 M-82 -29 Q-49 -19 -15 -46 M-46 14 Q-26 8 -7 -24',null,mark,16);
    pop();
    path('M-150 69 Q-152 -44 -82 -91 L70 -76 Q124 -4 116 142 L-150 142Z',grad(-75,90,mark,fur,fur),edge,2.6);
    path('M-60 145 Q-55 45 -69 -15 L68 -30 L94 145',ivory);
    collar(id);
    push(6+pose.intent*12,-100+Math.sin(t*2)*2-9*pose.win+6*pose.intent, .055+.092*pose.intent-.12*pose.win-.14*pose.miss);
    portrait(id); features(id,pose,t); pop();
  }
  function paw(id,x,y,angle,reach) {
    const [fur,mark,edge]=coats[id];
    push(x,y,angle);
    const len=reach;
    if (len>0) {
      const arm=path('M-1 -34 Q'+(-len*.8)+' -39 '+(-len)+' -27 Q'+(-len-42)+' -9 '+(-len-12)+' 25 Q'+(-len*.52)+' 37 1 33Z',grad(-38,35,ivory,fur,fur,mark),edge,2.4);
      push();
      c.clip(arm);
      path('M-45 -54 Q-55 -25 -44 -7 Q-36 -18 -31 -50 M-76 -51 Q-87 -29 -79 -15 Q-68 -25 -62 -51',mark);
      pop();
    }
    path('M-30 -28 C-7 -49 40 -34 43 -9 Q50 5 39 14 Q36 25 23 28 Q5 42 -19 30 Q-36 26 -37 10',grad(-37,35,'#fffef5','#fff6e2','#edd5bc'),edge,2.6);
    pencil('M44 -5 Q39 -15 24 -11 M39 14 Q38 3 22 6 M23 28 Q26 18 12 20',edge,2);
    path('M-23 -20 Q-10 -29 1 -28',null,'#ffffffca',4);
    pop();
  }
  function snack(type) {
    const [a,b,d]=[
      ['#ffb568','#dd6538','#9e482d'],
      ['#ffe68c','#f6ad2d','#a46528'],
      ['#b1dfdd','#5da1af','#416878'],
      ['#ffc2b9','#e97886','#9d4d5a']
    ][type];
    path('M-22 -19 Q-4 -47 28 -35 L25 -17 M-2 20 Q15 43 34 34 L21 14',a,d,2);
    path('M-42 -2 Q-63 -24 -78 -24 L-73 -3 Q-85 21 -78 25 Q-59 24 -41 6',grad(-23,24,b,a,b),d,2.5);
    path('M-70 -15 l15 11 M-71 13 l15 -8 M-3 -24 l10 -10 M8 -22 l9 -10',null,d,1.6);
    const fish=path('M-54 1 C-11 -35 38 -41 74 -5 Q79 -1 74 4 C55 29 0 43 -54 1Z',grad(-28,29,b,a,a,'#fff3c5'),d,2.6);
    push();
    c.clip(fish);
    for (let i=-34;i<20;i+=17) {
      push(i,-17,0,.85);
      path('M4 -8 Q-3 6 12 18 Q15 2 12 -8',d+'c9');
      path('M2 20 Q-6 28 5 33 M16 12 Q11 18 17 23',null,d+'77',1.6);
      pop();
    }
    path('M37 -25 Q18 3 39 23 M63 6 Q69 8 79 3',null,d,2.4);
    path('M-25 14 Q11 28 32 15',null,'#fff4cea8',3);
    pop();
    oval(51,-4,6.5,6.5,ink);
    oval(53,-6,2,2,ivory);
    if(type===1) shine(8,-5,10);
    if(type===2) {
      path('M14 2 Q-8 -45 -42 -42 Q-42 -31 -31 -24 Q-42 -15 -27 -10 Q-35 -1 14 2',ivory,d,2);
      path('M-29 -23 L-6 -10 M-26 -10 L-13 -7',null,d,1.5);
    }
    if(type===3) {
      for (let j=0;j<5;j++) {
        push(8,-3,j*1.257);
        oval(0,-8,5,8,'#ffefe9',d,1.2); pop();
      }
      oval(8,-3,4,4,'#edbc57');
    }
  }
  function table(W,H) {
    const w=W/2, h=H-40;
    push(w,h);
    bloom(0,10,w*.96,27,'#86502149');
    path('M'+(30-w)+' -24 q-1 31 42 31 H'+(w-72)+' q42 1 42 -31',grad(-25,6,'#da9e63','#edc086'),'#ac7245',2.4);
    path('M'+(w-92)+' -124 Q'+(w-50)+' -124 '+(w-32)+' -40 Q'+(w-19)+' -9 '+(w-84)+' -11 H'+(84-w)+' Q'+(19-w)+' -8 '+(32-w)+' -40 Q'+(56-w)+' -124 '+(92-w)+' -124Z',grad(-124,-10,'#f4d2a2','#ffe8bc','#f8d39c'),'#a37449',2.6);
    for (let i=0;i<19;i++) {
      const v=Math.sin(i*54.8);
      push(v*(w-155)-33,-116+((i*37)%97));
      path('M-30 0 q25 -6 82 0 l35 0 M0 3 l17 .4',null,'#b37a443d',1.5);
      pop();
    }
    path('M'+(72-w)+' -17 h'+(W-144),null,'#fff7d7aa',3);
    pop();
  }
  function plate(open) {
    bloom(0,18,160,61,'#95512662');
    oval(0,11,133,53,grad(-16,63,'#e5f1db','#a8cdc3','#87b1aa'),'#5a736c',2.3);
    oval(0,0,135,53,grad(-54,55,'#d1e3d0','#ffffea','#c8e3d8'),'#557870',2.5);
    oval(0,-2,126,46,null,'#609795',2.7);
    oval(0,0,100,37,grad(-35,29,'#b2d2c7','#f7f6d7','#ffffee'),'#83a995',1.8);
    for(let side of [-1,1]){
      push(0,0,0,side,1);
      path('M105 -17 l10 2 M108 -8 l11 1 M109 1 l11 0 M109 10 l9 0 M105 19 l9 -2',null,'#689993',3.2);
      pop();
    }
    if(open) oval(0,0,139,57,null,'#c76439',5);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function trophy() {
    const gold=grad(-104,-8,'#fff3ba','#efb44c','#d7873a');
    const line='#98602f';
    bloom(0,6,82,16,'#995a2a59');
    path('M-43 -87 Q-76 -89 -59 -62 Q-52 -50 -30 -49 M40 -87 Q73 -89 59 -62 Q51 -49 29 -49',null,line,11);
    path('M-43 -87 Q-76 -89 -59 -62 Q-52 -50 -30 -49 M40 -87 Q73 -89 59 -62 Q51 -49 29 -49',null,'#f7c86c',6);
    path('M-8 -43 L-12 -18 Q-13 -13 -28 -12 L-28 -2 H28 V-12 Q14 -13 11 -18 L7 -43Z',gold,line,3);
    path('M-42 -94 Q-42 -38 0 -33 Q42 -38 42 -94Z',gold,line,3);
    path('M-44 -103 H44 Q50 -96 44 -91 H-44 Q-49 -96 -44 -103Z',gold,line,3);
    path('M-30 -84 Q-29 -61 -17 -55 M-37 -98 H-9',null,ivory,4);
    for(let [x,y] of [[-13,-71],[-5,-78],[5,-78],[13,-71]]) oval(x,y,3.4,4.6,line);
    path('M-10 -62 Q-1 -80 10 -62 Q14 -54 0 -57 Q-14 -54 -10 -62',line);
    shine(44,-112,10);shine(-68,-101,7);
  }
  function scene(canvas,g,opponent,type,clock,champion) {
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height) return;
    const ratio=Math.min(2.5,devicePixelRatio || 1);
    const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);
    if(canvas.width!==w||canvas.height!==h) {
      canvas.width=w; canvas.height=h;
    }
    c=canvas.getContext('2d');
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,w,h);
    c.lineJoin=c.lineCap='round';
    const portraitView=h/w>.58;
    const W=portraitView?820:912, H=portraitView?Math.min(555,h/w*W):432;
    const z=Math.min(w/W,h/H);
    c.translate((w-W*z)/2,(h-H*z)/2);
    c.scale(z,z);
    const t=reduced.matches?0:clock, cx=W/2;
    const tug=g.phase==='tug', end=g.phase==='point';
    const wasTug=end && ['early','tie','pull'].includes(g.reason);
    const both=tug||wasTug;
    const p=end?clamp((g.age-.075)*3):0;
    const wave=tug?Math.sin(t*28):0;
    const fx=cx+wave*7+(g.winner===null?0:(g.winner?1:-1)*p*(cx-254));
    const fy=H-91-p*30+wave*2;
    const catX=portraitView?208:221, bodyY=252+(H-432)*.56;
    const poses=[0,1].map(i=>{
      const attack=g.turn===i, win=end && g.winner===i, lose=end && !win && g.winner!==null;
      const miss=!end&&!attack&&g.stun>0;
      const swat=!end&&!attack&&g.slap>0;
      const intent=attack?clamp(g.prep/.12)*(1-p):0;
      const blink= !end&&!miss&&!swat&&!intent&&!both&&(t+1+i*.54)%3.7<.117;
      return {win,lose,miss,swat,intent,tug,blink,attack,id:i?opponent:9};
    });
    poses.forEach((pose,i)=>{
      push(i?W:0,0,0,i?-1:1,1);
      push(catX,bodyY+wave*2+(pose.lose?5:0),0,portraitView?1.07:1);
      body(pose.id,t,pose);
      pop(); pop();
    });
    table(W,H);
    poses.forEach((pose,i)=>{
      push(i?W-catX:catX,bodyY,0,i?-1:1,1);
      bell(pose.id,(H-432)*.13);
      pop();
    });
    const atRisk=!end&&!tug&&g.paw>=PawsGame.risk;
    push(cx,H-91); plate(atRisk); pop();
    if(champion && g.age>.52) {
      push(cx,H-91,0,reduced.matches?1:clamp((g.age-.52)*4));trophy();pop();
    }
    if(type && !end) {
      shine(cx-89,H-137+Math.sin(t*4)*6,11);
      shine(cx+91,H-56+Math.sin(t*4+1)*5,8);
    }
    push(fx,fy,-.09+(iSign(g.winner)*p*.48)+wave*.05,both?1.12:1);
    bloom(1,12,87,29,'#a4572f70');
    snack(type);
    pop();
    function iSign(i){return i===0?-1:i===1?1:0}
    for (const i of [g.turn,1-g.turn]) {
      const pose=poses[i], dir=i?-1:1;
      push(i?W:0,0,0,dir,1);
      const y=H-153;
      const x=catX+6;
      push(catX-88,y+4,.98,.93);
      bloom(0,6,56,44,'#a3663e79');
      paw(pose.id,0,0,0,0);pop();
      const prog=pose.attack?g.paw:clamp((g.slap-.057)/(PawsGame.hit-.057));
      const lift=pose.attack?pose.intent*20:pose.miss?0:g.slap?Math.sin(clamp(g.slap/PawsGame.hit)*Math.PI)*104:30;
      // Land on the extended paw, following its visible position during the downswing.
      const victim=mix(x+44,cx-41,g.paw);
      let target=pose.attack?cx-41:g.paw>.22?W-victim-34:cx+8;
      if(both) target=cx-65+dir*wave*7;
      let px=mix(x+44,target,both?1:prog);
      let py=mix(y+50,H-(both?110:pose.attack?92:105),both?1:prog)-lift*(both?0:1);
      if (pose.miss) {
        const f=clamp(g.stun*1.22);
        px=mix(x+44,cx-72,f); py=y+50+12*f;
        py+=Math.sin(t*40)*3;
      }
      if(end) {
        px=mix(px,pose.win?232:catX+26,p);
        py=mix(py,pose.win?fy-10:y+24,p);
      }
      const dx=px-x+4, dy=py-(y-6-(H-432)*.22);
      const angle=Math.atan2(dy,dx);
      bloom(px,y+59,64,19,'#944f2b60');
      paw(pose.id,px,py,angle,Math.hypot(dx,dy));
      if(pose.miss){
        push(px+17,py-41,0,1,1);
        path('M-7 -14 L-3 -2 M10 -5 L17 -15 M21 5 L32 0',null,'#9e6742',3);
        pop();
      }
      pop();
    }
    if(both&&!end || (g.reason==='caught'&&p<.5)) {
      push(cx,fy-46);
      path('M-24 1 L-41 -18 M-11 -11 L-17 -36 M6 -15 L13 -39 M23 -7 L42 -23',null,'#ac542a',5);
      pop();
    }
    if(end && g.winner!==null) {
      shine(fx-56,fy-45,9);
      shine(fx+49,fy-51,13);
    }
    texture(W,H);
  }
  function icon(canvas,id,isFood) {
    c=canvas.getContext('2d'); c.lineJoin=c.lineCap='round';
    c.clearRect(0,0,canvas.width,canvas.height);
    push(canvas.width/2,canvas.height/2+4,0,canvas.width/(isFood?180:355));
    if(isFood) snack(id);
    else {portrait(id);features(id,{intent:0},0)}
    pop();
  }
  window.PawsArt = {scene,icon};
})();
