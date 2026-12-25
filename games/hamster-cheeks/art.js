// Pencil and wash illustration. Static details are painted once onto transparent
// layers so the hamster can blink, puff its cheeks and chew independently.
const Paint = (() => {
  'use strict';
  let c, seed=658;
  const brown='#895332', fur='#965126', rose='#9c5242', cocoa='#593425';
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const mix=(a,b)=>a+(b-a)*rnd();
  const gradients=(g, colors)=>{
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  };
  const sun=(x,y,r,...colors)=>gradients(c.createRadialGradient(x,y,0,x,y,r),colors);
  const shade=(x,y,u,v,...colors)=>gradients(c.createLinearGradient(x,y,u,v),colors);
  function at(x,y,sx,sy,paint,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); paint(); c.restore();
  }
  function path(d,fill,ink,width=1.8) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(ink) {
      c.strokeStyle=ink; c.lineWidth=width; c.stroke(p);
      if(width>1.15) {
        c.save(); c.translate(.75,-.55);c.globalAlpha*=.29;
        c.lineWidth=.84; c.stroke(p); c.restore();
      }
    }
    return p;
  }
  const line=(d,color=brown,w=1.7)=>path(d,null,color,w);
  function oval(x,y,rx,ry,fill,ink,w,angle=0) {
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    return path(p,fill,ink,w);
  }
  function cloud(x,y,w,h,tone) {
    at(x,y,w,h,()=>oval(0,0,1,1,sun(0,0,1,tone,tone.slice(0,7)+'00')));
  }
  function tuft(x,y,dx,dy,col,width=1.2) {
    path('M'+x+' '+y+'q'+(dx*.38-dy*.12)+' '+(dy*.45+dx*.12)+' '+dx+' '+dy+'q'+(-dx*.4+dy*.15-width)+' '+(-dy*.37-dx*.15-width)+' '+(-dx)+' '+(-dy),col);
  }
  function coat(clipping,count,x,y,w,h) {
    c.save(); c.clip(clipping);
    for(let i=0;i<count;i++) {
      const a=mix(x,x+w), b=mix(y,y+h), side=a>0?1:-1;
      const length=mix(3,14);
      tuft(a,b,length*(a/175+mix(-.22,.22))*1.25,length*mix(.08,.96),
        rnd()<.55?'#fff9cb60':'#a3561b24',mix(.8,2.3)*side);
    }
    for(let i=0;i<160;i++) cloud(mix(x,x+w),mix(y,y+h),mix(7,21),mix(6,17),rnd()<.45?'#fffbe62a':'#bf702010');
    c.restore();
  }
  function leaf(x,y,angle=0,n=1) {
    at(x,y,n,n,()=>{
      path('M0 0C2 -16 18 -22 33 -17C25 -2 16 4 0 0Z',shade(5,-13,19,2,'#c5cf71','#75933e','#55733d'),'#506033',2);
      line('M-3 3Q10 -9 27 -14M13 -7l2 -6M17 -9l6 1','#5f7133',1.5);
      line('M6 -8Q12 -15 24 -16','#edf1a784',2);
    },angle);
  }
  function fruits(k) {
    cloud(1,33,44,11,'#75370c56');
    if(k==='A'){
      path('M0 -25C-39 -44 -49 -8 -34 21Q-22 44 -4 36Q0 34 7 37C36 47 56 -22 25 -28Q15 -32 0 -25Z',
        sun(-18,-15,61,'#ffac84','#f05d4f','#bf3030','#962b28'),'#823833',2.7);
      path('M-32 -14Q-25 -28 -8 -22Q-23 -22 -28 -5Q-33 4 -32 -14','#ffe0c296');
      line('M-9 -19Q0 -12 11 -20','#b23c29',2.3);
      line('M1 -17Q1 -30 -7 -40','#73442b',4);
      leaf(0,-28,.03,.87);
      oval(-23,-12,4,7,'#fff8d9',null,0,.58);
      oval(-28,-1,2.2,2.6,'#ffeaca');
      for(let i=0;i<16;i++)oval(mix(2,25),mix(-10,20),1,1.2,'#ffce915e');
      line('M15 32Q28 28 33 9','#ffac5685',2.7);
    }
    if(k==='B'){
      path('M-39 25L-7 -33Q0 -44 8 -32L40 23Q42 31 30 33Q0 42 -33 34Q-44 32 -39 25Z',
        shade(-24,-22,8,38,'#fff5aa','#ffda43','#efa223'),'#96551f',2.8);
      path('M-40 25Q-1 32 39 22Q45 34 31 37Q0 46 -33 38Q-45 36 -40 25Z','#db841d','#8c4a22',2);
      line('M-31 28l4 9M-14 30l3 9M6 30l-1 10M23 27l-3 10M34 26l-3 8','#9c5529',1.9);
      line('M-27 14L-6 -25M-22 21Q9 25 34 18','#fff5ae',3.4);
      for(let x=-2;x<=2;x++) {
        const dx=x*10;
        line('M'+dx+' 16l'+(-dx*.54)+' -19','#de8f2a8c',2);
        oval(dx,19,1.6,2.2,'#b46a29');
      }
      line('M0 -26l5 8','#fffbd7',4);
    }
    if(k==='C'){
      path('M-36 -21Q-31 -38 -7 -37C26 -40 38 -36 39 -7Q44 33 19 36C-22 43 -43 35 -39 -3Z',
        sun(-13,-19,63,'#adcfe7','#6d98ce','#435eac','#354572'),'#35446f',2.8);
      path('M3 -18L16 -25L15 -13L28 -7L16 -3L14 10L4 2L-8 9L-5 -5L-16 -11L-4 -14L-6 -26Z','#3c528e','#35436f',1.6);
      oval(4,-9,7,6,'#293361');
      line('M-28 -7Q-29 -25 -16 -26','#d7effa',5);
      oval(-28,3,2.5,3.3,'#dfefff');
      line('M-21 30Q18 40 29 20','#9cb8ed8c',2);
      for(let i=0;i<12;i++)oval(mix(-18,23),mix(12,26),1.2,1,'#ccdeff62');
    }
    if(k==='D'){
      path('M-14 -19Q-12 -34 1 -33Q13 -33 16 -16C18 -4 36 -3 36 16Q36 40 0 40C-42 40 -42 8 -28 -3Q-17 -11 -14 -19Z',sun(-17,-7,58,'#e8ef8b','#b8cf51','#74a23e','#558039'),'#516733',2.7);
      line('M1 -29Q0 -37 8 -44','#81572c',4);
      at(1,-33,-.87,.87,()=>leaf(0,0,-.04));
      line('M-24 12Q-24 5 -16 -1','#fcffd7',5);
      oval(-25,20,2.5,2.8,'#fffdce');
      for(let i=0;i<19;i++)oval(mix(0,24),mix(5,27),1.05,1.4,'#4c662975');
    }
  }
  function ear() {
    path('M60 71C50 45 81 15 113 20C161 21 174 76 141 107Q130 120 119 116Z',
      sun(96,39,87,'#ffe19e','#f7af57','#d57331'),brown,2.6);
    path('M76 74C65 46 90 27 115 34C149 44 148 80 128 95Z',
      sun(120,50,47,'#ffb587','#e99071','#bb5a42'),rose,1.9);
    line('M87 45Q110 26 133 52M146 58q4 17 -5 26','#fff4cec9',2.3);
    path('M114 92Q127 68 138 71L132 78L141 75L128 100Z','#ffe6b6');
    for(let i=0;i<11;i++)tuft(mix(77,132),mix(21,30),mix(1,4),mix(-2,6),'#97502c64');
  }
  function foot() {
    path('M78 414Q114 395 151 416Q170 429 158 445Q146 459 98 451Q78 447 78 414Z',
      shade(95,410,100,455,'#fff2d5','#ffdfba','#e79f76'),brown,2.2);
    line('M150 437q5 3 3 11M136 441q3 3 2 10','#a06041',1.8);
    cloud(137,431,24,14,'#f7917587');
  }
  function body() {
    cloud(-9,448,248,27,'#a5723e47');
    cloud(-5,446,178,17,'#72421f55');
    for(const side of [-1,1])at(0,0,side,1,foot);
    const belly=path('M-120 264C-151 296 -171 368 -141 411L-146 410Q-133 456 -3 452Q134 458 149 405L142 410C167 340 134 303 124 260Z',
      sun(-21,352,173,'#ffe5ac','#f9bb62','#d97831'),brown,2.7);
    coat(belly,510,-160,275,320,175);
    path('M-67 315C-99 358 -109 409 -74 440Q-12 459 65 443Q111 400 68 316Z',
      shade(0,315,0,451,'#e6b880','#fff9de','#f8e2bb'));
    line('M-103 442Q5 467 111 438','#86422182',2);
    cloud(0,322,153,69,'#9d541b83');
    for(const side of [-1,1])at(0,0,side,1,ear);
    const head=path('M-146 129Q-131 79 -70 58Q-41 47 -14 48Q-22 39 -17 34Q-6 33 3 42Q5 30 20 29Q15 37 14 43Q24 37 37 40L30 47Q127 55 154 141Q163 161 166 189L174 182L171 198L180 195C199 291 96 337 -1 331C-123 338 -194 281 -178 189L-170 197L-171 182L-162 188Q-161 161 -146 129Z',
      sun(-21,96,212,'#ffdb8e','#ffbf5f','#df842e','#c6742c'),fur,2.55);
    coat(head,1170,-177,44,354,235);
    for(const side of [-1,1])at(0,0,side,1,()=>{
      path('M151 135Q131 103 98 100Q109 111 117 118Q107 113 100 113Q127 137 157 153Z','#ca642659');
      path('M157 159Q142 149 126 152Q139 163 161 177Z','#c4652455');
      line('M50 59Q114 73 138 124','#fff1bc79',3.5);
      for(let i=0;i<26;i++)tuft(mix(37,111),mix(74,128),mix(4,14),mix(3,9),i%3?'#fff7bc61':'#b6602540',1.3);
    });
    path('M-8 49Q-33 59 -25 89L-18 78Q-21 105 -7 120L-2 110Q0 118 7 125Q21 101 20 79L27 87Q31 59 13 48Q7 43 -8 49Z',
      shade(0,44,0,129,'#ffffdcaa','#fff7c100'));
    path('M-155 214C-104 175 -77 210 -41 193Q0 171 39 193C87 212 123 181 153 212Q143 339 -3 335C-97 333 -151 290 -155 214Z',
      shade(0,184,0,335,'#fff5d9','#fff7df','#f1c995'));
    line('M-33 332q33 7 67 0','#ac6c3f',1.8);
    for(const side of [-1,1])at(0,0,side,1,()=>{
      cloud(117,194,47,28,'#f27658b9');
      line('M104 191l-6 8M118 189l-6 9M130 191l-6 8','#b8483879',2.6);
      line('M51 131q7 -7 16 -5','#9d552bc4',3.2);
    });
  }
  // Each cheek grows from the muzzle outwards. The concealing edge stays put.
  function cheek(n) {
    const x=169+n*30, y=305+n*9;
    const d='M70 209Q111 200 141 207Q'+(x-26)+' '+(183-n*4)+' '+(x-8)+' 210L'+(x-5)+' 204L'+(x-4)+' 217L'+x+' 213Q'+(x+20)+' '+(y-22)+' '+(x-44)+' '+(y-4)+'L'+(x-39)+' '+(y-1)+'L'+(x-56)+' '+y+'L'+(x-54)+' '+(y+4)+'Q'+(x-98)+' '+(y+6)+' 38 314';
    const outline=path(d+'Q42 253 70 209Z',shade(0,202,0,y+10,'#fff4d9','#fffbe7','#fff1d2','#f4ce99'));
    coat(outline,165,52,201,x-45,y-195);
    const outer=d.substring(d.indexOf('Q',d.indexOf('207')));
    line('M141 207'+outer,shade(40,0,x,0,'#b77d4000','#ae682faf','#915228'),2.35);
    line('M'+(x-5)+' 251q-3 '+(y-255)+' -64 '+(y-261),'#fff7dbab',3.4);
    for(let i=0;i<14;i++){
      const t=rnd()*.97;
      tuft(x-14-32*t,y-44+33*t,6+t*7,-mix(4,14),'#a45b324f');
    }
    // Delicate whiskers fan out above the line of fruit.
    const a=140+n*12;
    line('M'+a+' 202q34 -29 77 -28M'+(a+9)+' 210q44 -18 74 -11','#824625b5',1.75);
    cloud(116,207,33,13,'#f58c6961');
    for(let i=0;i<7;i++)tuft(mix(89,143),mix(208,216),mix(4,10),-mix(6,10),'#f6c48a82',1.1);
  }
  function paw() {
    const arm=path('M118 340Q96 379 57 348Q27 338 22 373Q21 405 66 409Q134 418 141 368',
      sun(61,357,73,'#fff4cd','#ffca74','#e69441'),shade(90,330,90,406,'#ac602300','#9f6029','#874225'),2.1);
    coat(arm,128,36,343,104,70);
    path('M59 355Q42 335 28 347Q20 351 22 362Q14 365 16 373Q10 382 20 389Q35 407 60 397Q79 384 59 355Z',
      sun(37,362,45,'#fffbe0','#ffe9c3','#eeb487'),brown,2.2);
    line('M22 362q5 0 10 6M16 373q5 -2 12 6','#b47c52',2);
    cloud(35,386,20,11,'#fa9a7285');
    line('M92 398l9 -4M99 397l8 -4M107 395l5 -4','#bd622b92',1.5);
  }
  function eye() {
    cloud(0,4,26,25,'#ca672378');
    oval(0,0,15.1,18.3,shade(0,-18,0,16,'#422818','#4f2f21','#895233'),'#4b2c21',1.8,.03);
    oval(-1,0,11,14,'#40241f');
    oval(-5,-7,5.6,6,'#fffdec');
    oval(5,5,2.35,2.5,'#fff1c4');
    line('M-7 14Q-1 18 7 13','#ffcd87a0',1.9);
  }
  function snout() {
    cloud(0,216,30,15,'#b2764452');
    path('M-14 208C-16 199 16 199 14 208Q13 214 3 218Q0 220 -4 218Q-13 214 -14 208Z',
      shade(0,204,0,219,'#ffaf92','#cd705d'),rose,2);
    line('M-8 206l5 -1','#ffe8c2',2.8);
  }
  function sprite(x,y,w,h,paint,scale=2) {
    const b=document.createElement('canvas');
    b.width=w*scale; b.height=h*scale;
    c=b.getContext('2d',{willReadFrequently:true});
    c.scale(scale,scale);c.translate(-x,-y);
    c.lineCap=c.lineJoin='round';paint();
    // Small dry-brush variations in pigment. No global filter or live noise.
    const pixels=c.getImageData(0,0,b.width,b.height), data=pixels.data;
    for(let i=0;i<data.length;i+=4) {
      if(!data[i+3])continue;
      const p=(rnd()+rnd()-1)*19;
      data[i]+=p;data[i+1]+=p;data[i+2]+=p;
      if(data[i+3]<255)data[i+3]*=.81+.19*rnd();
    }
    c.putImageData(pixels,0,0);
    return ()=>c.drawImage(b,x,y,w,h);
  }
  const bodyArt=sprite(-260,6,520,470,body);
  const sideArt=Array.from({length:5},(_,i)=>sprite(15,155,304,216,()=>{
    cheek(i);
    c.globalCompositeOperation='destination-in';
    c.fillStyle=shade(40,0,106,0,'#0000','#000');
    c.fillRect(15,155,304,216);
  }));
  const armArt=sprite(7,330,145,88,paw);
  const eyeArt=sprite(-27,-24,54,52,eye,3);
  const noseArt=sprite(-31,191,62,43,snout);
  const icons=Object.fromEntries([...'ABCD'].map(k=>[k,sprite(-48,-49,96,98,()=>fruits(k),3)]));
  function fruit(k,x,y,size,angle=0) {
    if(icons[k] && size>0)at(x,y,size/86,size/86,icons[k],angle);
  }
  function star(x,y,size,color) {
    at(x,y,size,size,()=>path('M0 -1Q.11 -.1 .76 0Q.08 .1 0 1Q-.11 .1 -.76 0Q-.11 -.1 0 -1Z',color));
  }
  function set(ctx) {
    c=ctx;c.lineCap=c.lineJoin='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  }
  const gap=[64,127,184,239,290];
  function hamster(ctx,view) {
    set(ctx);
    const {cups,next,smile,blink=1,lean=0,chew=0,shift=0,burst=0,settle=0,paired=false,fly=0,moving,dir=1,cover=false,preview=[]}=view;
    c.save();
    c.translate(320,0);
    bodyArt();
    for(const side of [-1,1]) {
      const cup=cups[side===-1?0:1], count=cup.length;
      const n=count-(side===dir?shift:0)-settle;
      at(0,243,side*(1-(count-n)*27/(178+count*27)),1-(count-n)*.065,()=>{
        c.translate(0,-243);sideArt[count]();
      });
      if(smile)at(side*74,164,side,1,()=>line('M-15 4Q-1 -18 15 3',cocoa,6));
      else at(side*74+lean*4,163+Math.abs(lean)*2,1,blink,eyeArt);
      // Closest fruit has a double rim. More distant ones step down in size.
      if(!cover)at(side*64,255,1,1,()=>{
        oval(0,0,38,38,count?'#fff3c1':'#fff9e4a9');
        if(!count)c.setLineDash([6,6]);
        if(paired || (moving && side===dir)) {
          c.save();c.globalAlpha=paired?1-burst:fly;
          oval(0,0,40,40,'#ffec93','#ce8329',4);
          star(0,-42,12,'#ed9e26');
          c.restore();
        }
        oval(0,0,38,38,null,count?'#a5642c':'#ba8961',2.45);
        c.setLineDash([]);
        path('M-8 54Q-10 54 -8 51L-1 44Q0 43 2 44L9 52Q9 54 6 54Z',count?'#a86835':'#caa06b');
      });
      for(let j=0;j<count;j++) {
        if(!j && moving && side===dir)continue;
        const i=j-(side===dir?shift:0)-(j?settle:0), base=Math.floor(i);
        const x=gap[base]+(gap[base+1]-gap[base])*(i-base);
        const factor=j===0?1-burst:1;
        c.save();
        if(j===0)c.globalAlpha=Math.min(1,(1-burst)*2.6);
        fruit(cup[count-1-j],side*x*factor,255+i*3-burst*17*(j===0), (i<1?62-9*i:53)*(.5+.5*factor),side*(i-.6)*.08);
        c.restore();
      }
    }
    if(chew) {
      oval(0,237,5+chew*8,4+chew*10,'#6e3928','#512f26',1.8);
      oval(0,241+chew*2,3+chew*5,2+chew*3,'#f7a18c');
    } else {
      line('M0 216v8Q-5 239 -17 228M0 224Q5 240 17 227',cocoa,3.6);
      if(smile)path('M-11 233Q0 260 11 233L0 225Z','#d47a62',cocoa,2);
    }
    noseArt();
    if(next)fruit(next,0,368,98*(1-.42*shift),-.08);
    for(const side of [-1,1]) {
      const off=next?10:0;
      const reach=moving?Math.sin(fly*Math.PI)*(side===dir?1:.5):0;
      at(side*off+dir*9*reach,2+chew*5-9*reach,side,1,armArt);
      if(!cover && next && !moving && cups[side===-1?0:1].length<4)at(0,Math.max(0,cups[side===-1?0:1].length-1)*14,side,1,()=>{
        const now=preview[side===-1?0:1];
        line('M172 372Q232 367 242 311M223 326L243 308L251 334',now?'#537845':'#ac7746',4.2);
        if(now)at(255,374,side,1,()=>{
          oval(0,0,34,23,'#f6f3cc','#779155',2.5);
          c.font='bold 32px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
          c.fillStyle='#496834';c.fillText('×'+now,0,1);
        });
      });
    }
    if(moving){
      for(let i=1;i<=3;i++){
        const u=fly-i*.085;
        if(u<=0)continue;
        oval(dir*(64*u+42*Math.sin(Math.PI*u)),368-113*u,9-i*2,9-i*2,'#e5a148a8');
      }
      fruit(moving,dir*(64*fly+42*Math.sin(Math.PI*fly)),368-113*fly,95-33*fly,dir*Math.sin(Math.PI*fly)*.37);
    }
    if(burst>0)for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      star((60+burst*51)*Math.cos(a),248+(48+burst*38)*Math.sin(a),Math.sin(burst*Math.PI)*(i%2?8:13),'#d99228');
    }
    c.restore();
  }
  function queue(ctx,sequence,position) {
    set(ctx);
    const gap=Math.min(73,612/sequence.length), size=gap*.82;
    const w=gap*sequence.length, start=320-w/2+gap/2;
    for(let i=0;i<sequence.length;i++) {
      const x=start+gap*i;
      if(position===i) {
        const r=gap*.5;
        oval(x,46,r,r,'#ffe7a5','#aa662d',2.6);
        oval(x+1,45,r-4,r-4,null,'#fff5ce',2);
        at(x,46+r+5,1,1,()=>path('M-9 10L0 0L9 10Z','#a26232','#a26232',2));
      } else {
        oval(x,47,gap*.44,gap*.44,'#fffdf2a6','#bda07887',1.5);
      }
      if(i<position) {
        c.save();c.globalAlpha=.38;fruit(sequence[i],x,46,size*.91);c.restore();
        at(x+gap*.22,46+gap*.25,gap/62,gap/62,()=>{
          oval(0,0,11,11,'#f3f6dc','#8a985f',1.45);
          line('M-6 0l4 5L6 -5','#526f3e',3.3);
        });
      }
      else fruit(sequence[i],x,46,size+(i===position?gap*.08:0),i%2?.07:-.07);
    }
  }
  function harvest(ctx,keys){
    set(ctx);
    Array.from(keys).forEach((k,j)=>{
      const x=j*146+73;
      oval(x,45,67,39,'#fff6d7','#d5b278',2.5);
      fruit(k,x-28,43,62,-.14);
      fruit(k,x+28,43,62,.14);
    });
  }
  function review(ctx,sequence,choices){
    set(ctx);
    const step=60;
    const x0=(720-(sequence.length-1)*step)/2;
    for(let i=0;i<sequence.length;i++){
      const x=x0+i*step, left=choices[i]==='L';
      fruit(sequence[i],x,34,56);
      at(x,88,left?-1:1,1,()=>{
        line('M-16 0H16M4 -12L17 0L4 12',left?'#97502a':'#396953',5);
      });
    }
  }
  return { hamster, queue, set, fruit, star, review, harvest };
})();