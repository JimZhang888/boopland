/* Coloured pencil and transparent washes, in 100-unit leaf sections. */
(() => {
  'use strict';
  const ink = '#604732', green = '#536b39', cream = '#fff8d6';
  const {sin, cos, PI, abs, min, max} = Math;
  const tau = 2 * PI;
  const clamp = t => min(1,max(0,t));
  function random(seed) {
    return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  }
  const surface = (w,h) => {
    const a = document.createElement('canvas');
    a.width = Math.ceil(w);
    a.height = Math.ceil(h);
    return a;
  };
  function pen(a) {
    const p=a.getContext('2d');
    p.lineJoin='round';
    p.lineCap='round';
    return p;
  }
  function paper() {
    const a=surface(256,256), c=pen(a), rand=random(842);
    const b=c.createImageData(256,256);
    for (let i=0; i<b.data.length; i+=4) {
      const d=rand()+rand()-1;
      b.data[i]=d>0?255:83;
      b.data[i+1]=d>0?254:66;
      b.data[i+2]=d>0?245:41;
      b.data[i+3]=abs(d)*46;
    }
    c.putImageData(b,0,0);
    for(let i=0;i<4300;i++) {
      c.strokeStyle=rand()<.5?'#fffcec23':'#62452111';
      c.lineWidth=.3+rand();
      const x=rand()*256, y=rand()*256;
      c.beginPath(); c.moveTo(x,y);
      c.lineTo(x+rand()*8,y-rand()*7);
      c.stroke();
    }
    return a;
  }
  const texture=paper();
  const draw=(c,d,f,s,w=1.8)=>{
    const p=typeof d==='string'?new Path2D(d):d;
    if (f) { c.fillStyle=f; c.fill(p); }
    if (s) { c.strokeStyle=s; c.lineWidth=w; c.stroke(p); }
    return p;
  };
  function oval(c,x,y,a,b,f,s,w,r=0) {
    const p=new Path2D();
    p.ellipse(x,y,a,b,r,0,tau);
    return draw(c,p,f,s,w);
  }
  function glaze(c,x,y,r,...colors) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  function pencil(c,d,f,s=ink,w=2.1) {
    const p=draw(c,d,f,s,w);
    c.save();c.translate(-.93,.72);c.globalAlpha*=.35;
    draw(c,p,null,s,w*.57); c.restore();
    return p;
  }
  function grain(c,path,alpha) {
    c.save(); c.globalAlpha*=alpha;
    draw(c,path,c.createPattern(texture,'repeat'));
    c.restore();
  }
  function worm(c,t,look=0,mouth=0,joy=0,sad=false) {
    const lift=sin(t*2.7), bob=3*lift-11*mouth-9*joy;
    const blush=joy>0||mouth>0;
    c.save();
    c.scale(1.14,1.14);
    c.save(); c.translate(-65,52);c.scale(1,.13);
    oval(c,0,0,150,150,glaze(c,0,0,148,'#82613739','#91704721','#98774400'));
    c.restore();
    // An articulated row of soft pleats and tiny prolegs.
    const body=[[-169,28,18],[-143,19,25],[-113,12,30],[-79,14,32],[-49,17,33],[-22,14,33]];
    for(let k=0;k<body.length;k++) {
      let [x,y,r]=body[k];
      const wave=sin(3*t-k*1.1);
      x+=wave*2; y+=2*wave+min(0,bob)*(k/7)**2;
      c.save();c.translate(x,y);c.rotate(-.23+wave*.04);
      if(k===0) pencil(c,'M-11 -5Q-23 -6 -24 -21Q-14 -12 -4 -14','#f8d689',ink,1.8);
      const shade=k%2?'#b8cf79':'#f2da88',dark=k%2?'#93ad64':'#d9af62';
      const a=oval(c,0,0,r*.92,r,glaze(c,-r*.28,-r*.6,r*1.63,'#fff6c9',shade,shade,dark),ink,2);
      grain(c,a,.77);
      draw(c,'M-'+(r*.7)+' -4 Q-'+(r*.6)+' -'+(r*.66)+' -3 -'+(r*.77),null,'#fff8cfb3',2.8);
      for(let i=0;i<4;i++)draw(c,'M'+(-r*.67+i*3)+' '+r*.41+'l-2 4',null,'#846a4466',1);
      if(k>=1) {
        oval(c,-r*.48,3,2.8,2,'#9884479c');
        oval(c,-r*.47-3,8,1.3,1.3,'#87774773');
        pencil(c,'M-14 '+(r-4)+'q-3 12 7 11q7 0 6 -7','#f2db94',ink,1.8);
      }
      c.restore();
    }
    c.save(); c.translate(7,bob); c.rotate(-.18+.026*lift+look*.10+joy*.08);
    for(const sign of [-1,1]) {
      c.save(); c.scale(sign,1); c.translate(22,-35);c.rotate(sin(t*3+sign)*.067+joy*.18);
      draw(c,'M0 2Q3 -16 17 -29',null,ink,3.3);
      oval(c,17,-29,5.3,6.6,'#896038',ink,1.7,.52);
      oval(c,16,-31,2,2,'#ffe4a3'); c.restore();
    }
    const head=pencil(c,'M-51 -11C-46 -37 -28 -48 -5 -49C23 -52 44 -33 49 -12C52 1 56 17 42 31C28 45 4 49 -20 42C-48 36 -59 14 -51 -11Z',
      glaze(c,-9,-27,83,'#fffce6','#fff5ca','#ffeab0','#e9b973'),ink,2.5);
    grain(c,head,.64);
    draw(c,'M-44 -16Q-37 -34 -20 -38M-15 -39L-10 -40',null,'#fffef1',3.6);
    draw(c,'M-40 23Q-32 35 -13 38',null,'#d6995275',1.6);
    draw(c,'M-4 -42Q-1 -36 -5 -32M2 -42Q6 -37 3 -34',null,'#d196585c',1.45);
    c.translate(6+look*4,-6-mouth*5);
    for(const s of [-1,1]) {
      c.save();c.translate(s*22,0);
      oval(c,5*s,12,15,10,glaze(c,5*s,12,15,blush?'#ef8261eb':'#f09976dc','#f49d6490','#f39a5400'));
      draw(c,'M2 11l-2 3M6 10l-2 4M10 10l-2 3',null,'#cb694488',1);
      const blink=t%4.31>4.13;
      if (blink||joy>.27) draw(c,'M-6 0Q-1 -9 6 -1',null,ink,3.4);
      else {
        oval(c,0,-3,5,6.9,'#493627',null,0,s*.06);
        oval(c,1,-6,1.95,2.1,'#fffef4');
        oval(c,-1,-.4,1.25,1.1,'#b07d42');
      }
      if (sad) { c.scale(s,1);draw(c,'M-8 -18Q-3 -12 6 -13',null,ink,2.1); }
      c.restore();
    }
    if(mouth>.05) {
      const b=5+mouth*10;
      oval(c,1,6,7+mouth*4,b,'#74362b',ink,2);
      oval(c,1,6+b*.43,5+mouth*2,b*.37,'#ee9276');
    } else if (sad) draw(c,'M-6 9Q1 2 8 9',null,ink,2.7);
    else if (joy>.2) pencil(c,'M-9 4Q0 8 11 3C10 19 -6 21 -9 4Z','#cf6a51',ink,2.3);
    else draw(c,'M-7 4C-5 12 5 12 8 4',null,ink,3);
    c.restore();
    c.save();c.translate(2,bob*.76);
    for(const sign of [-1,1]){
      c.save(); c.scale(sign,1); c.translate(18,38-10*mouth);
      c.rotate(.4-mouth*.36+sign*.24);
      const arm=pencil(c,'M-10 6C-10 -5 -6 -9 2 -9Q14 -9 10 4Q7 12 -1 12','#ffe8aa',ink,1.8);
      grain(c,arm,.5);
      draw(c,'M-6 -2L-5 -4M-1 -3L1 -6',null,'#bc8358a6',1.25);
      c.restore();
    }
    c.restore();c.restore();
  }
  function bug(c,t,scared=false,fly=false) {
    c.save();
    const step=sin(t*3);
    c.rotate(-.33+step*.066+(scared?.08*sin(32*t):0));
    c.translate(0,1.6*step);
    oval(c,-2,7,35,34,'#5365363a');
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      for(let k=0;k<3;k++) {
        c.save();c.translate(24,k*14-12);
        c.rotate(.42*(k-1)+sin(t*6+s+k)*.16);
        draw(c,'M0 0Q12 0 13 6l3 -1',null,'#493a30',2.8);c.restore();
      }
      c.save();c.translate(8,-29);c.rotate(step*.16+(scared?.3:0));
      draw(c,'M0 4Q1 -11 12 -13',null,'#49372b',2.4);oval(c,12,-13,2.5,2.5,'#49372b');c.restore();
      c.restore();
    }
    oval(c,0,-19,20,16,'#3f342d',ink,1.6);
    if (fly) oval(c,0,6,21,27,'#503829');
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      if(fly) {c.translate(0,-10);c.rotate(-.69-.29*sin(55*t));c.translate(0,10)}
      const wing=pencil(c,'M0 -16Q11 -23 22 -14C39 1 34 30 5 35L0 34Q3 3 0 -16Z',
        glaze(c,11,-9,49,'#ffab68','#ef6241','#d54931','#ae3e30'),'#51372b',2.05);
      grain(c,wing,.88);
      oval(c,12,-5,5.3,6,'#47352d');
      oval(c,21,10,4.4,5.5,'#4a362c',null,0,.25);
      oval(c,9,23,4.1,4.5,'#46372b');
      draw(c,'M6 -14Q16 -20 23 -8',null,'#ffdbaeaa',2.5);
      if(s<0)oval(c,22,-4,2.3,4,'#fff7cdca',null,0,.37);
      c.restore();
      oval(c,s*8,-24,4,4.8,cream);
      oval(c,s*8-1,-24,2.25,3,'#3b2d27');
    }
    if(scared)draw(c,'M-27 -33l-6 -9M-32 -28l-11 -4',null,'#9b462c',3.4);
    c.restore();
  }
  function point(c,t) {
    c.save();c.translate(0,3*sin(4.4*t));c.rotate(-.46);c.scale(.88,.88);
    const hand=pencil(c,'M-13 50C-22 40 -32 31 -36 23Q-41 14 -33 11Q-27 8 -16 18L-16 -8C-16 -23 0 -22 0 -8L1 9Q10 2 16 10Q25 7 30 17Q40 16 39 28Q38 40 29 54L28 61L-9 61Z','#fff9e8',ink,2.5);
    grain(c,hand,.55);
    draw(c,'M1 9L1 18M16 10L16 19M30 17L29 23',null,ink,2);
    pencil(c,'M-13 52Q8 56 31 53L30 68Q8 72 -13 67Z','#e9bc68');
    draw(c,'M-10 58Q11 62 29 59',null,'#fff2c0',2);
    c.restore();
  }
  const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  function geometry(l,stretch=1) {
    const {w,h,stem}=l, mid=(stem/w|0);
    const rand=random(9213*w+h);
    const pts=Array.from({length:h+1},(_,y)=>Array.from({length:w+1},(_,x)=>{
      const dx=(x-w/2)/(w*.5),dy=(y-h*.5)/(h*.5);
      return [x*100+(rand()-.5)*20+sin(y*1.4)*8+dy*(x>1?12:5),
        y*100*stretch-.055*x*100+17+dx*dx*dy*24+9*cos(x*1.31+y*.6)+(rand()-.5)*17];
    }));
    const cells=Array.from(l.start,(ch,i)=>{
      const x=i%w,y=i/w|0;
      const corners=[pts[y][x],pts[y][x+1],pts[y+1][x+1],pts[y+1][x]];
      const center=mix(mix(corners[0],corners[2],.5),mix(corners[1],corners[3],.5),.5);
      const near=[i-w,x<w-1?i+1:-1,i+w,x>0?i-1:-1];
      const test=new Path2D();
      test.moveTo(...corners[0]); for(let j=1;j<4;j++)test.lineTo(...corners[j]);test.closePath();
      return {corners,center,near,test,ch,i,x,y};
    });
    function shape(i,board) {
      const {corners:p,center:[cx,cy],near,ch,x,y}=cells[i];
      const open=near.map(j=>!board[j]||board[j]==='.');
      const radii=open.map((a,k)=>a&&open[(k+3)%4]?(ch==='S'?41:29+6*sin(i*1.3+k)):0);
      const path=new Path2D(), outline=new Path2D(),seams=new Path2D();
      const part=(a,b,u,v,t)=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*u+t*t*b[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*v+t*t*b[1]];
      for(let k=0;k<4;k++) {
        const j=(k+1)%4;
        const a=mix(p[k],p[j],radii[k]/100), b=mix(p[j],p[k],radii[j]/100);
        const d=mix(p[j],p[(j+1)%4],radii[j]/100);
        const other=near[k], cut=open[k]&&l.start[other]==='g';
        if(!k) path.moveTo(...a);
        const edge=open[k]?outline:i<other?seams:null;
        edge?.moveTo(...a);
        const bow=(...v)=>{path.quadraticCurveTo(...v);edge?.quadraticCurveTo(...v);};
        const dx=(b[1]-a[1])/100, dy=(a[0]-b[0])/100,
          m=mix(a,b,.5), n=(min(i,other)+1)*57+max(i,other)*33;
        if(cut) {
          const num=radii[k]&&radii[j]?2:3;
          for(let z=0;z<num;z++){
            const u=mix(a,b,(z+.5)/num);
            bow(...mix(u,[cx,cy],.39+.1*sin(i+z)),...mix(a,b,(z+1)/num));
          }
        } else if(open[k]) {
          const tip=k===1&&x===w-1;
          const lift=tip?38:17+sin(8*i+k)*6;
          const u=m[0]+dx*lift,v=m[1]+dy*lift;
          const toothed=(ch!=='S'&&(open[j]||open[(k+3)%4])&&((i+k)%3!==1||tip));
          if(toothed){
            const t=tip?.29:.62;
            const pt=part(a,b,u,v,t);
            const point=[pt[0]+dx*(tip?22:6),pt[1]+dy*8-(tip?12:0)];
            bow(...part(a,b,u,v,t*.5),...point);
            const notch=part(a,b,u,v,t+.075);
            path.lineTo(...notch);edge?.lineTo(...notch);
            bow(...part(a,b,u,v,(1+t)*.5),...b);
          } else bow(u,v,...b);
        } else {
          const sign=(i>other?1:-1);
          // The two sides of a shared vein trace the same bowed edge.
          bow(m[0]+dx*sin(n)*14*sign,m[1]+dy*sin(n)*14*sign,...b);
        }
        if(radii[j])bow(...p[j],...d);
      }
      path.closePath();
      return {path,outline,seams,open};
    }
    return {cells,shape,w,h,mid};
  }

  function stalk(c,base) {
    c.save();c.translate(...base);
    const stem=pencil(c,'M16 -9Q-69 9 -145 103Q-143 113 -130 114Q-62 28 16 7Z','#8da04c','#566434',2.7);
    grain(c,stem,1);
    draw(c,'M-136 102Q-76 27 -5 6',null,'#d9d584',4);
    draw(c,'M-129 105Q-98 66 -59 38',null,'#4f642d99',1.5);
    oval(c,-137,108,8.6,4.6,'#d7bd6d','#71613a',2,.64);
    c.restore();
  }
  function pigment(c,{shape,cells,w,h,mid},board) {
    const rand=random(283);
    const pieces=[], fill=new Path2D();
    for(const cell of cells) if(board[cell.i]!=='.'){
      const o=shape(cell.i,board);
      pieces.push({...cell,...o}); fill.addPath(o.path);
    }
    const background=c.createLinearGradient(0,0,w*19,h*102);
    background.addColorStop(0,'#cedf83');
    background.addColorStop(.48,'#aacc78');
    background.addColorStop(1,'#83b678');
    draw(c,fill,background,'#9ebb6c',1.7);
    c.save(); c.clip(fill);
    // Broad translucent washes span many pieces.
    for(let i=0;i<95;i++) {
      const r=28+rand()*134,x=rand()*w*100,y=rand()*h*100;
      const wash=['#f9f09961','#549a7152','#eeec794b','#5892614f','#ffed9e50'][i%5];
      oval(c,x,y,r,r,glaze(c,x,y,r,wash,wash.slice(0,7)+'00'));
    }
    for(let i=0;i<w*h*31;i++) {
      const x=rand()*w*100,y=rand()*h*100;
      oval(c,x,y,.3+rand()*3,rand()*1.9,rand()<.46?'#fbffc841':'#406c272d',null,0,-.5);
    }
    c.restore();

    for(const {i,center:[x,y],path,outline,ch} of pieces){
      if(ch==='Y') {
        const gold=glaze(c,x-13,y-30,105,'#ffee87','#ffcb4a','#f1ac32','#d9872a');
        draw(c,path,gold,'#b78239',2.8);
      } else if(ch==='S') draw(c,path,'#709653','#587338',2.8);
      else draw(c,path,glaze(c,x-7,y-19,88,'#fcf1901d','#5684420b','#41632234'));
      c.save();c.clip(path);
      draw(c,outline,null,ch==='Y'?'#b3561e45':'#39634336',19);
      draw(c,outline,null,'#ffffbd84',10);
      draw(c,outline,null,ch==='Y'?'#9a541c78':'#4d713f88',4);
      for(let j=0;j<84;j++){
        const px=x+rand()*144-72,py=y+rand()*126-63;
        draw(c,'M'+px+' '+py+'l'+(4+rand()*18)+' -'+(4+rand()*9),null,rand()<.45?'#fffab529':'#355d3212',.3+rand()*1.3);
      }
      c.restore();
    }
    for(const o of pieces){
      const {path,center:[x,y],i,ch,seams,outline}=o;
      c.save();c.clip(path);
      const gold=ch==='Y',root=ch==='S';
      const shade=gold?'#a26a2c':root?'#415e2c':'#41672d';
      const tint=gold?'#fff7be':root?'#ede394':'#edf3ad';
      const dir=o.y>mid?1:-1;
      c.translate(x,y);
      const a=(o.y===mid?-.09+.11*sin(i):dir*(.72+.24*cos(i*2.72)));
      c.rotate(a);
      if(dir>0)c.scale(1,-1);
      const curve='M-89 12Q-12 -4 17 1Q53 3 81 -14';
      const twigs=i%3===0?'M-28 4Q-15 19 -9 42M-14 26L-6 28M2 0Q7 -19 27 -30M10 -15L12 -28M24 1Q31 12 51 18M-25 4Q-8 -3 -6 -17':
        i%3===1?'M-34 4Q-19 9 -12 30M-17 20L-1 28M-6 1Q11 -8 11 -30M7 -14L21 -17M16 1Q23 24 40 30M28 0Q37 -13 39 -26':
        'M-26 3Q-14 -11 -6 -42M-14 -20Q-1 -21 11 -29M-3 0Q12 10 30 35M10 12L29 18M19 0Q28 -19 45 -26M-30 3Q-24 20 -17 23M-5 0Q15 -4 19 -14';
      c.save(); c.translate(0,2.2);c.globalAlpha=.48;
      draw(c,curve,null,shade,root?12:5.5);
      draw(c,twigs,null,shade,2.6); c.restore();
      draw(c,curve,null,tint,root?10:o.y===mid?6.6:4.1);
      draw(c,twigs,null,tint,2.3);
      if (gold) {
        for(let j=0;j<22;j++)oval(c,rand()*94-47,rand()*92-46,rand()*2.5,.5+rand(),j%2?'#fff8ce9c':'#ad661955');
      }
      c.restore();
      draw(c,seams,null,'#54744173',5.8);
      draw(c,seams,null,'#eff3b3',3.3);
      draw(c,outline,null,gold?'#995927':green,3.1);
      c.save();c.translate(-1.7,1.5);
      draw(c,outline,null,'#4f5c3878',1.4);
      c.restore();
    }
    grain(c,fill,1);
    for(const {ch,i,center:[x,y]} of pieces){
      if(ch==='g'&&i%9===2){
        c.save();c.translate(x+16,y-19);
        oval(c,0,0,8,8,'#4b772f69');
        oval(c,1,-2,7.8,7.6,glaze(c,3,2,10,'#e7f6c2','#bcdca672','#8bba7f'));
        oval(c,-1,-6,3.1,2,'#ffffed',null,0,-.45);
        oval(c,9,9,3,3,'#eaf1bf','#5d764966',1);
        c.restore();
      }
    }
  }
  function stamp(c,x,y,size,color='#f4b03e'){
    c.save(); c.translate(x,y); c.scale(size,size);
    draw(c,'M0 -13 Q1 -1 10 0Q1 0 0 13Q-1 1 -10 0Q-1 -1 0 -13Z',color,'#b67a33',1.25);
    c.restore();
  }
  function render(canvas) {
    const c=pen(canvas);
    let l,geo,scale,board,print,ox,oy,zoom,w,h,fall,head,paths,wormSize,stretch;
    function layer(s,main){
      const a=surface((w+235)*zoom,(h+220)*zoom),p=pen(a);
      p.scale(zoom,zoom);p.translate(135,110);
      if(main) {
        stalk(p,geo.cells[l.stem].center);
        if(l.stems.length>1) {
          p.save();
          p.translate(...geo.cells[l.stems[1]].center);
          p.scale(-.88,1);
          stalk(p,[0,0]);
          p.restore();
        }
      }
      pigment(p,geo,s);
      if(main) {
        const shadow=surface(a.width,a.height),b=pen(shadow);
        b.shadowColor='#6a532733';
        b.shadowOffsetX=-3*zoom;
        b.shadowOffsetY=9*zoom;
        b.shadowBlur=11*zoom;
        b.drawImage(a,0,0);
        return shadow;
      }
      return a;
    }
    function paintLeaf(){
      print=layer(board,true);
      paths=geo.cells.map(({i})=>board[i]!=='.'?geo.shape(i,board).path:null);
    }
    function size() {
      const r=canvas.getBoundingClientRect(),dpr=min(devicePixelRatio||1,2.5);
      const pw=r.width,ph=r.height;
      canvas.width=Math.round(pw*dpr); canvas.height=Math.round(ph*dpr);
      c.lineCap='round';c.lineJoin='round';
      const spare=clamp((ph*(w+175)/pw-l.h*100-245)/380);
      stretch=1+.205*spare;
      geo=geometry(l,stretch);h=l.h*100*stretch;
      wormSize=1+.31*spare;
      head=[w*.5+37,h+122+spare*104];
      scale=min(pw/(w+(l.stems.length>1?220:175)),ph/(h+252+135*spare),1.44);
      ox=pw/2-(w-(l.stems.length>1?0:68))*scale/2; oy=ph/2-(h+119+spare*135)*scale/2;
      zoom=min(2.2,max(.91,scale*dpr*1.2));
      if(board)paintLeaf();
      return geo.cells.map(({center:[x,y]})=>({x:ox+x*scale,y:oy+y*scale,r:scale*50}));
    }
    function init(level,s) {
      l=level;w=l.w*100;
      board=s;fall=null;
      return size();
    }
    function update(s,bite){
      board=s;fall=null;
      if(bite){
        fall=bite.falling.map((group,k)=>{
          const map=Array.from(s,()=>'.');
          let x=0,y=0;
          for(const i of group){map[i]=l.start[i]; x+=geo.cells[i].center[0]; y+=geo.cells[i].center[1];}
          return {pic:layer(map.join(''),false),group,gold:map.includes('Y'),x:x/group.length,y:y/group.length,k};
        });
      }
      paintLeaf();
    }
    function locate(x,y){
      const u=(x-ox)/scale,v=(y-oy)/scale;
      const i=paths.findIndex(p=>p&&c.isPointInPath(p,u,v));
      if(i>=0)return i;
      let ans=-1,r=49;
      geo.cells.forEach(({i,center:[x,y]})=>{
        const d=Math.hypot(x-u,y-v);
        if(paths[i]&&d<r){ans=i;r=d;}
      });
      return ans;
    }
    function image(a) { c.drawImage(a,-135,-110,a.width/zoom,a.height/zoom); }
    function ring(i,colour,arrow=false) {
      draw(c,paths[i],colour+'24','#fffdf0',9);
      c.save(); c.setLineDash([10,7]);draw(c,paths[i],null,colour,4);c.restore();
      if(arrow&&board[i]!=='R'){
        c.save(); c.translate(...geo.cells[i].center);
        const a='M0 -19L0 18M-15 4L0 19L15 4';
        draw(c,a,null,'#fff9da',13);draw(c,a,null,colour,6); c.restore();
      }
    }
    function crumbs(x,y,t,gold){
      if(t>=1||t<0)return;
      c.save();c.translate(x,y);
      c.globalAlpha=1-t*t;
      const r=random(gold?48:183);
      for(let i=0;i<15;i++) {
        const a=tau*r(),v=(28+81*r())*t;
        c.save();c.translate(v*cos(a),v*sin(a)-68*t+113*t*t);c.rotate(a+6*t);
        draw(c,'M-4 -5Q-3 -1 7 -5L3 6L-6 4Z',gold?'#f2b73f':i%2?'#93bb56':'#c6da71',gold?'#b47629':green,1.2);
        c.restore();
      }
      c.restore();
    }
    function drawScene({t,anim,preview,target,trail,fault,stemName,status,ending,reduced}){
      c.clearRect(0,0,canvas.width,canvas.height);
      c.save(); const dpr=canvas.width/canvas.getBoundingClientRect().width;
      c.scale(dpr,dpr);c.translate(ox,oy);c.scale(scale,scale);
      if(reduced)t=0;
      const dt=anim?anim.elapsed/anim.duration:1;
      const feeding=anim&&anim.fed&&!anim.lost;
      const joy=feeding&&dt>.72?sin((dt-.72)/.28*PI):!anim&&status==='won'?.85:0;
      const mouth=feeding&&dt<.79?clamp((dt-.16)*3)*clamp((.79-dt)*11):0;
      const danger=preview?.lost, accent=danger?'#ac3828':'#985126';
      let look=target>=0?target:preview?.index;
      let dir=look!=null?(geo.cells[look].center[0]-w/2)/w:sin(t)*.22;
      image(print);
      if(stemName){
        c.save(); c.translate(...geo.cells[l.stem].center);
        const fontSize=min(39, max(22,14/scale));
        c.font='600 '+fontSize+'px "KaiTi","Segoe UI",sans-serif';c.textAlign='center';
        c.fillStyle='#5b6c3d';c.fillText(stemName,-41,-99,145);
        draw(c,'M-46 -85Q-98 -58 -78 42M-89 29L-77 43L-69 26',null,'#768149',max(2,1.4/scale));
        c.restore();
      }
      if(!anim&&status==='lost'){
        // Leave the broken link and the displaced insects visible after a fall.
        const [x,y]=geo.cells[fault].center;
        c.save();c.translate(x,y);
        c.setLineDash([7,7]);
        oval(c,0,0,37,37,'#e888532a','#b05b38',3.5);
        c.setLineDash([]);draw(c,'M-12 -13L13 13M-12 13L14 -13',null,'#ac472e',6);
        c.restore();
        for(const {i,ch,center:[u,v]} of geo.cells)if(ch==='R'&&board[i]==='.'){
          c.save();c.translate(u,v+(reduced?0:6*sin(t*5)));
          bug(c,t*.33,true,true);c.restore();
        }
      }
      if(status==='empty'&&!anim)trail=l.path(board);
      if(trail){
        const d=new Path2D();
        trail.forEach((i,k)=>d[k?'lineTo':'moveTo'](...geo.cells[i].center));
        draw(c,d,null,'#fff9cdde',11);
        c.save();c.setLineDash([3,12]);draw(c,d,null,'#925a24',5);c.restore();
      }
      for(const {i,center:p} of geo.cells)if(board[i]==='R'){
        c.save();c.translate(...p);c.scale(.96,.96);
        bug(c,t+i*2,danger&&preview.next[i]==='.'&&!reduced);c.restore();
      }
      if(preview){
        for(const g of preview.falling)for(const i of g)ring(i,accent,true);
        ring(preview.index,accent);
        c.save();c.translate(...geo.cells[preview.index].center);
        const cross='M-12 -12L12 12M-12 12L12 -12';
        draw(c,cross,null,'#fffadf',14);draw(c,cross,null,accent,6);
        c.restore();
      } else if(target>=0){
        ring(target,'#39592d');
        const [x,y]=geo.cells[target].center;
        c.save();c.translate(x,y);
        oval(c,0,0,20+sin(t*4)*4,20+sin(t*4)*4,null,'#fffceb',4);
        point(c,t);c.restore();
      }
      c.save();c.translate(...head);c.scale(wormSize,wormSize);
      worm(c,t,dir,mouth,joy,status==='lost'||status==='empty'); c.restore();
      if(anim){
        const [x,y]=geo.cells[anim.index].center;
        if(!reduced)crumbs(x,y,anim.elapsed/460,false);
        if(fall)for(const item of fall){
          const {x,y,pic,k,gold,group}=item;
          const eat=gold&&!anim.lost;
          const f=clamp((dt-k*.04)/.73);
          const n=f*f*(3-2*f),drift=(k%2===0?1:-1)*sin(f*PI);
          const dx=eat?x+(head[0]+wormSize*16-x)*n+drift*51:x+drift*66;
          const dy=eat?y+(head[1]-wormSize*19-y)*f**1.52:y+(h+180-y)*f*f;
          c.save();
          if (reduced)c.globalAlpha=1-f;
          else {
            c.translate(dx,dy);
            c.rotate(.28*sin(f*7+k)*f+drift*.22);
            const z=eat?1-f**2.5:1-f*.21;
            c.scale(z,z); c.translate(-x,-y);
            c.globalAlpha=eat?clamp(6*(1-f)):clamp(2-2*f);
          }
          image(pic);c.restore();
          for(const i of group)if(l.start[i]==='R'){
            const [u,v]=geo.cells[i].center;
            c.save();c.translate(u+30*drift,v+55*drift);
            bug(c,t*.33,true,true);c.restore();
          }
        }
        if(feeding&&!reduced)crumbs(head[0]+10,head[1]-10,(dt-.70)/.32,true);
      }
      if((joy>.1||status==='won')&&!reduced) {
        for(let i=0;i<5;i++) {
          const a=i*.87-3.35;
          stamp(c,head[0]+cos(a)*117*wormSize,head[1]+sin(a)*91*wormSize,.86+.29*sin(t*6+i));
        }
      }
      if(!anim&&status==='won'&&ending<1&&!reduced){
        for(let k=0;k<16;k++){
          c.save();c.globalAlpha=sin(ending*PI);
          stamp(c,w*.43+cos(k*1.8)*(75+230*ending),h*.49+sin(k*1.8)*170*ending+105*ending*ending,.6+k%4*.22);
          c.restore();
        }
      }
      c.restore();
    }
    return {size,init,update,locate,draw:drawScene};
  }
  SilkLeaf.art={render,worm,bug,point,pen,stamp,texture,geometry,pigment,stalk};
})();
