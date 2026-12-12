const BayPaint = (() => {
  const {sin,cos,PI} = Math;
  const ink = '#374e53', shell = '#fff9e9';
  const themes = [
    ['#fbf3df','#f8cf8d','#d5ddc8','#a6c4b6','#a0dcd5','#72bcbe','#4e939e','#487e79','#e28562','#678c71'],
    ['#ffeddb','#f4aa83','#edd2b6','#bcbdaa','#b9dacc','#85bcba','#608f9d','#547776','#cf725c','#87905f'],
    ['#efe7df','#fff4cd','#d4c9d0','#abb4c4','#a7ced2','#7baec3','#687f9d','#4b6d81','#dc9075','#647e86']
  ];
  let c;
  function use(ctx) { c=ctx; c.lineCap='round'; c.lineJoin='round' }
  function shape(d,fill,edge,width=1) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
  }
  function line(d,col,width) {shape(d,null,col,width)}
  function oval(x,y,rx,ry,col,edge,width=1,a=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,a,0,2*PI);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function place(x,y,k=1,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}
  function end(){c.restore()}
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function grad(y,h,...cols){
    const g=c.createLinearGradient(0,y,0,y+h);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
  }
  function random(seed) {
    let n=seed;
    return () => ((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  }
  function grain(ctx,w,h,alpha=.12) {
    const tile=document.createElement('canvas');
    tile.width=tile.height=240;
    const p=tile.getContext('2d'), bits=p.createImageData(240,240), rnd=random(7054);
    for(let i=0;i<bits.data.length;i+=4){
      const v=Math.floor(248*rnd());
      bits.data[i]=v; bits.data[i+1]=v; bits.data[i+2]=v; bits.data[i+3]=Math.floor(195*rnd());
    }
    p.putImageData(bits,0,0);
    for(let i=0;i<1250;i++){
      const x=rnd()*240,y=rnd()*240;
      p.beginPath();p.moveTo(x,y);p.lineTo(x+rnd()*9-4,y+rnd()*5-2);
      p.strokeStyle=i%2?'#6b492a40':'#fffffc7f';p.stroke();
    }
    ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=ctx.createPattern(tile,'repeat');
    ctx.fillRect(0,0,w,h);ctx.restore();
  }
  function star(x,y,r,a=0,col='#ffda74',stroke='#94603a') {
    place(x,y,r/10,a);
    shape('M-2.8 -4 Q0 -14 2.8 -4 Q14 -4 4.6 2 Q8 12 0 6 Q-9 12 -4.6 2 Q-14 -4 -2.8 -4Z',col,stroke,1.1);
    line('M-5 -2 L-2 -2.5 L-.6 -6',shell,1.3);
    end();
  }
  function glint(x,y,k,col=shell) {
    place(x,y,k);shape('M0 -7 Q.5 -.8 5 0 Q.5 1 0 7 Q-.6 1 -5 0 Q-.7 -1 0 -7',col);end()
  }
  function dolphin(x,y,k,a,time,blink=false) {
    const stroke='#364d58', back='#6e9fb4', dark='#548298', white='#fff6dc';
    place(x,y,k,a);
    const wave=sin(time*8);
    place(-37,6,1,.24*wave);
    shape('M2 1 C-6 -4 -12 -9 -24 -7 Q-27 -6 -24 -4 Q-16 1 -14 6 Q-13 10 -20 17 C-21 21 -9 19 -4 14 Q0 10 1 7Z',back,stroke,1.3);
    shape('M-19 -5 Q-10 -4 -5 3 Q-14 -3 -19 -5M-16 17 Q-4 13 -3 8 Q-4 15 -16 17',dark);
    line('M-19 -6 Q-14 -6 -10 -4 M-16 15 L-12 9','#add0cf',1);
    end();
    shape('M-8 2 Q-10 14 -26 17 Q-29 16 -26 13 Q-19 6 -18 -1',dark,stroke,1.1);
    const body='M-41 6 C-29 -6 -28 -8 -24 -11 Q-21 -15 -29 -23 Q-33 -27 -28 -27 Q-17 -28 -9 -16 L-2 -18 C11 -22 31 -22 38 -9 Q40 -6 40 -3 Q53 -4 54 -.6 C55 4 44 5 41 7 C26 22 8 19 -5 16 C-17 13 -26 6 -38 14 Q-40 11 -41 6Z';
    shape(body,grad(-19,37,'#92bcc7',back,dark));
    shape('M-40 11 C-30 2 -17 3 -9 4 Q13 7 23 3 Q35 1 41 2 Q49 2 54 -.6 C55 4 44 5 41 7 C26 22 8 19 -5 16 C-17 13 -26 6 -38 14Z',white);
    shape('M-31 6 Q-14 1 -4 6 Q8 10 26 4 C16 10 -6 10 -18 6Z','#d5e5db');
    shape('M-25 -23 Q-17 -22 -14 -15 L-23 -10 Q-19 -15 -25 -23',dark);
    line('M-35 4 Q-27 -4 -22 -9 M-27 -25 Q-19 -24 -15 -20 M-1 -15 Q18 -20 29 -14','#c9e2dc',1.6);
    line('M-27 0 L-22 -3 M-23 .5 L-18 -2.5 M-16 0 L-14 -1 M10 -12 L14 -13', '#527e945e',.9);
    line(body,stroke,1.3);
    line('M-38 4 Q-29 -7 -20 -12 M5 -20 Q32 -25 39 -9 M13 19 Q30 19 39 10',stroke+'65',.6);
    place(4,-15,1,.11*wave);
    shape('M1 0 Q-7 -6 -11 -6 Q-15 -6 -22 -11 L-20 -6 L-25 -4 Q-18 2 -9 -1 Q-5 -2 -1 4Z','#e77b55','#744c3c',1);
    line('M-18 -6 Q-12 -3 -7 -4','#ffc988',1.3);end();
    shape('M3 -19 Q1 -8 9 7 Q12 14 16 18 L11 19 Q-1 7 -2 -18 Q0 -20 3 -19Z','#de7050','#784e41',1.05);
    line('M.6 -16 Q.6 -7 4 0','#ffba85',1.3);
    oval(1,-17,3.6,3,'#f18b61','#724e42',.9,-.3);
    star(10,11,4,.15);
    place(-4,5,1,.09*wave);
    shape('M2 0 C-2 1 -9 9 -18 13 Q-22 15 -18 17 C-9 19 5 13 7 4',dark,stroke,1.2);
    line('M-15 14 Q-10 14 -5 10','#99c0c4',1.3);end();
    oval(22,4,4.9,2.4,'#eea68b',null,1,-.1);
    if(blink) line('M23 -1 Q26 -5 29 -1',stroke,1.8);
    else {
      oval(26,-2,2.65,3.25,'#2d414b');
      oval(26.75,-3.3,.95,1,shell);
    }
    line('M22 -9 Q24 -11 27 -10',stroke,1.1);
    line('M32 3 Q35 7 41 3 C44 2 49 3 53 0',stroke,1.25);
    line('M31.5 4 L33 2.5 M42 -1 L46 -1',stroke,.8);
    oval(31,-10,2.4,1,'#c7e0df',null,1,.6);
    end();
  }
  function ring(x,y,r,front,active=false,blue=false) {
    place(x,y,r/40,-.11);
    const path = front ? 'M0 -40 C-30 -40 -30 40 0 40' : 'M0 -40 C30 -40 31 39 0 40';
    const edge=blue?'#44677d':'#97603b';
    line(path,edge,9);
    line(path,blue?'#7eb9d3':'#e79b46',6.4);
    line(path,active?'#fff9ba':blue?'#baeaf0':'#ffd36e',4.5);
    line(front?'M-8 -37 Q-20 -29 -21 -10 M-20 13 Q-18 26 -13 30':'M12 -33 Q22 -21 21 -4 M20 14 L19 19',shell,1.7);
    if(front) {
      shape('M-5 -42 Q-14 -48 -21 -45 Q-16 -43 -17 -40 L-10 -38 L-13 -35 Q-8 -34 -2 -37 M5 -42 Q13 -48 20 -45 Q16 -43 16 -40 L10 -38 L13 -35 Q7 -34 2 -37',blue?'#bde1dd':'#f5b852',edge,1.2);
      star(0,-41,16,.12);
      glint(-22,8,1.1);glint(20,-18,.75);
    }
    end();
  }
  function spray(x,y,k,mirror=1) {
    place(x,y,k);c.scale(mirror,1);
    const p='M-76 2 Q-61 -7 -52 -4 Q-61 -16 -74 -17 Q-78 -19 -73 -22 Q-55 -26 -40 -13 Q-45 -27 -55 -32 C-62 -37 -58 -43 -49 -41 Q-29 -37 -21 -11 Q-17 -7 -18 -17 Q-19 -27 -15 -26 Q-8 -27 -5 -10 Q-1 -18 14 -18 Q18 -14 12 -12 L5 -5 Q20 -13 30 -2 Q40 -6 50 3 Q16 12 -16 6 Q-45 11 -76 2Z';
    shape(p,'#fffdf0','#609ca4',1);
    shape('M-54 -36 Q-35 -32 -24 -8 Q-32 -17 -39 -19 Q-37 -24 -54 -36 M-66 -19 Q-51 -20 -38 -8 L-52 -14 M-53 2 Q-43 -7 -25 -3 Q-16 -1 -12 -11 Q-11 -3 10 -1 Q0 6 -26 3Z','#a1dad8');
    line('M-68 1 Q-45 6 -30 4 M-12 5 Q11 9 27 3','#75b6b8',1.4);
    oval(-66,-41,5,3,'#e6f7ee','#5a9397',1,.6);
    oval(-77,-32,2.3,2.5,shell,'#5a9397',.9);
    oval(-25,-40,3.8,6,'#e2f6ec','#5a9397',1,-.5);
    oval(-39,-52,1.9,2,shell,'#5a9397',.7);
    end();
  }
  function coast(x,y,k,theme) {
    const p=themes[theme], pen='#687771';
    place(x,y,k);
    shape('M-111 1 Q-75 -5 -68 -15 Q-64 -23 -49 -23 Q-32 -35 -14 -29 Q1 -39 28 -29 Q44 -19 60 -16 Q71 -5 108 1Z', '#cbb99e',pen);
    shape('M-80 -9 Q-61 -26 -43 -25 Q-29 -35 -12 -31 Q5 -39 31 -29 L55 -14 Q26 -21 14 -17 L9 -20 Q-7 -15 -24 -18 L-32 -15 Q-46 -21 -80 -9',p[9]);
    line('M-56 -9 L-47 -15 L-28 -13 L-27 -6 M-43 -12 L-45 -8 M14 -11 L21 -16 L36 -14 M42 -4 L53 -9 L61 -6 M-18 -4 L-9 -9 L9 -8','#a8977f');
    if(theme===0){
      shape('M-18 -28 L-13 -79 L3 -79 L10 -29Z',shell,pen,1.3);
      shape('M-15 -61 L5 -61 L7 -48 L-16 -48Z',p[8]);
      shape('M-12 -79 L-9 -79 L-11 -29 L-17 -29Z','#64756b33');
      shape('M-14 -78 L-14 -91 L4 -91 L4 -78Z','#ffdb92',pen);
      shape('M-19 -91 L-6 -101 L9 -91Z M-18 -78 L8 -78 L7 -75 L-17 -75Z',p[8],pen);
      line('M-6 -101 L-6 -111 M-18 -78 L-18 -84 L8 -84 L8 -78 M-8 -91 L-8 -78 M-2 -91 L-2 -78',pen);
      shape('M-5 -110 L10 -107 L-5 -104Z',p[8],pen,.7);
      rect(-7,-70,4,6,pen);rect(-7,-41,5,11,pen);
    } else if(theme===1) {
      shape('M-24 -29 L-17 -74 L5 -74 L10 -29Z',shell,pen);
      shape('M-25 -73 Q-11 -104 12 -73Z',p[8],pen);
      rect(-11,-44,8,14,pen);
    } else {
      shape('M-31 -26 L-31 -48 L14 -48 L14 -25Z',shell,pen);
      shape('M-31 -49 A22 23 0 0 1 14 -49Z',p[9],pen);
      shape('M-2 -63 L19 -87 L28 -78 L3 -57Z',shell,pen);
      line('M-20 -50 Q-19 -63 -10 -70 M17 -83 L24 -76 M-30 -44 L14 -44',pen,1.5);
      for(let j=-24;j<13;j+=10)rect(j,-40,4,7,'#ecae62');
    }
    shape('M6 -23 L6 -40 L17 -49 L39 -40 L39 -23Z',shell,pen);
    shape('M2 -38 L16 -52 L33 -52 L45 -39 L28 -39 L16 -48Z',p[8],pen);
    rect(13,-36,6,12,pen);rect(28,-35,6,7,'#91afaf');
    for(const [dx,dy,r] of [[-55,-22,9],[-44,-23,14],[-28,-23,8],[42,-20,7],[51,-18,10],[60,-14,6]]){
      oval(dx,dy-r*.85,r*.72,r*1.5,p[9],pen,.8);
      line('M'+dx+' '+(dy+4)+'v-'+(r*1.7)+'m0 7l-3 -4',pen,.9);
    }
    line('M-104 -1 Q-40 4 0 0 L108 1 M-68 5 L-32 5 M2 5 L80 7','#fff9e5',2);
    end();
  }
  function scenery(w,h,sea,theme) {
    const p=themes[theme], rnd=random(42);
    rect(0,0,w,h,grad(0,sea,p[0],theme===2?'#c8c9d7':'#fff6df',p[0]));
    const sx=w*.68,sy=sea-174-(sea-255)*.53;
    oval(sx,sy,33,33,p[1]);
    if(theme===2){
      oval(sx-13,sy-10,30,30,'#d3d0da');
      for(let i=0;i<40;i++)glint(rnd()*w,rnd()*(sea-60),rnd()*.8+.2);
    } else {
      for(let i=0;i<12;i++){
        place(sx,sy,1,i*PI/6);
        line('M0 41 L1 47',p[1],1.4);end();
      }
    }
    for(let i=0;i<w/185+1;i++){
      place(i*202+34, i%2 ? sy-28 : sy+50, .6+rnd()*.7);
      shape('M-90 0 Q-73 -5 -50 -5 Q-45 -18 -30 -15 C-22 -48 17 -43 20 -22 Q44 -27 50 -8 Q83 -6 94 -1 Q27 2 -90 0', '#fffdf2d6','#bfb5a247',.9);
      line('M-47 6 L8 6 M21 6 L39 6','#fffdf2',1.4);end();
    }
    const horizon=sea-36;
    for(let z=0;z<2;z++){
      const y=horizon+3;
      for(let j=-1;j<Math.ceil(w/380);j++){
        place(j*380+(z?95:0),y,1);
        c.scale(1,.53+rnd()*.38+(!z?.26:0));
        const ridge='M-70 0 C-3 -9 3 -29 47 -34 C78 -37 91 -72 131 -58 Q168 -48 193 -45 Q211 -45 234 -26 Q260 -14 295 -19 C342 -27 362 2 425 0Z';
        shape(ridge,p[z+2],z?'#66887538':'#9a977d35',.8);
        shape('M66 -35 Q92 -57 108 -58 Q95 -44 92 -36 Q74 -35 53 -23 M145 -52 Q175 -44 192 -43 Q170 -37 156 -39', '#ffffef45');
        end();
      }
    }
    rect(0,horizon,w,40,grad(horizon,40,p[4],p[5]));
    for(let i=0;i<w/6;i++) oval(rnd()*w,horizon+36*rnd(),rnd()*30,.4+rnd()*.55,'#fffef094');
    coast(w*(w<610?.48:.84),horizon+7,w<610?.66:.86,theme);
    for(let j=0;j<2;j++){
      place(w*(.064+j*.071),horizon+5+j*5,.35+j*.17);
      shape('M-28 0 L26 -1 L16 7 L-20 7Z',p[8],'#7a8277');
      shape('M-1 -50 Q-8 -25 -21 -6 L-1 -6 Z M4 -34 Q14 -17 20 -6 L4 -6Z',shell,'#889892');
      line('M1 0 L1 -55','#72827c');end();
    }
    rect(0,sea,w,h-sea,grad(sea,h-sea,p[4],p[5],p[6]));
    for(let i=0;i<w/80;i++){
      place(i*94+rnd()*40,sea);
      shape('M0 0 L45 0 L-110 370 L-129 370Z M59 0 L64 0 L-66 275Z',grad(0,245,'#fffef02b','#fffef000'));end()
    }
    const bottom=h-sea;
    for(let layer=0;layer<2;layer++){
      for(let i=0;i<w/100+2;i++){
        const x=i*105-40, y=h+22+layer*20;
        oval(x,y,125,Math.max(44,bottom*.19)*(1+rnd()*.42),p[7]+(layer?'aa':'40'));
        if(i%3===1)continue;
        place(x,y-30,Math.min(1,bottom/310)*(.82+.45*rnd()));
        for(let a=-2;a<=2;a++){
          place(a*10,0,.55+rnd()*.62,a*.32);
          shape('M0 0 C-20 -37 14 -54 -3 -90 C31 -54 -4 -43 8 0',p[7]+'ce');
          line('M3 -5 Q0 -26 7 -53','#a9cdc269',1.2);end()
        }
        end();
      }
    }
    for(let n=0;n<3;n++){
      place(w*[.16,.76,.93][n],h-8,Math.min(1,bottom/290)*(.94+rnd()*.44));
      const d='M1 2 Q10 -34 1 -51 L5 -71 M4 -39 Q25 -40 24 -63 M6 -24 Q-23 -34 -22 -56 M-18 -43 L-36 -49 M20 -48 L36 -52';
      line(d,p[7],9);line(d,n%2?'#d68772':'#e9b17f',7);line(d,'#ffe5bc65',2);
      oval(-20,1,34,13,'#769a8a',p[7]);
      star(-23,-11,11,-.32,'#ffc080','#956654');end();
    }
  }
  function seaLife(w,h,sea,theme,t,travel) {
    const p=themes[theme];
    const wrap=(x,n)=>x-n*Math.floor(x/n);
    if(theme===1){
      place((w<610?.48:.84)*w-5,sea-(w<610?75:88),w<610?.65:.84,t*.45);
      for(let a=0;a<4;a++){
        c.rotate(PI/2);shape('M0 0 L0 -39 L8 -39 L8 -12 L1 -12Z',shell,'#947f69',1.4);
      }
      oval(0,0,4,4,p[8],ink);end()
    }
    for(let i=0;i<3;i++){
      place(w-wrap((.45+i*.055)*w+t*6,w+80)+38,sea-186+i*11+6*sin(t+i),.7+.22*i);
      const dy=-6+3*sin(t*3+i);
      line('M-11 '+dy+' Q-4 -5 0 1 Q5 -5 11 '+dy,'#72847f',1.4);end();
    }
    let d='M-6 10';
    for(let x=-6;x<w+8;x+=5){
      const y=3*sin((x+travel)*.056+t)+1.6*sin((x+travel)*.113-t);
      d+=' L'+x+' '+y.toFixed(1);
    }
    place(0,sea);
    shape(d+'v15 H-6Z',p[4]);line(d,'#528e92',6);line(d,'#ffffee',4.3);
    const rnd=random(1457);
    for(let i=0;i<w/5;i++){
      const x=wrap(rnd()*(w+40)-travel*.94,w+40)-20,y=rnd()*23-10;
      oval(x,y,rnd()*10+1,.9,'#fffff0b5');
      if(i%12===0)glint(x,y-3,.65+.3*cos(t*3+i));
    }
    for(let i=0;i<w/9;i++){
      const x=wrap(rnd()*(w+22)-travel*.43,w+22)-11,y=wrap(rnd()*(h-sea)-t*6,h-sea);
      const r=rnd()*3+.5;
      oval(x,y,r,r,'#fffce52b','#fffdf080',.9);
    }
    for(let i=0;i<7;i++){
      place(w-wrap(43*i+t*18+travel*.31,w+180)+60,(h-sea)*.67+sin(i*12.3+t*.9)*26,.45+rnd()*.42);
      shape('M-17 0 Q-4 -15 11 -3 L21 -8 L19 8 L11 4 Q-5 14 -17 0',p[7]+'75');
      oval(-10,-1.5,1.2,1.2,p[7]);end()
    }
    end();
  }
  return {use,oval,star,glint,dolphin,ring,spray,grain,scenery,seaLife,place,end,line,shape,random};
})();
