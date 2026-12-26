/* The world unit is a hexagon radius. Horizontal world coordinates rotate about
   Z before orthographic projection. Geometry below uses hundredths of a unit. */
const IsletArt = (() => {
  'use strict';
  const {cos,sin,PI,sqrt,abs,max,min}=Math;
  const tau=PI*2, hex=PI/3, root=sqrt(3), lip=58, rise=72;
  const ink='#745d46', leaf='#597050', paper='#fff7d9';
  const ring=Array.from({length:6},(_,i)=>[cos(i*hex-hex/2)*100,sin(i*hex-hex/2)*100]);
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const scale=(p,k)=>p.map(x=>x*k);
  function trace(g,pts,close,round=0) {
    g.beginPath();
    if(round && close) {
      const n=pts.length;
      g.moveTo(...mix(pts[n-1],pts[0],.5));
      pts.forEach((p,i)=>{
        const a=pts[(i+n-1)%n],b=pts[(i+1)%n];
        const into=q=>mix(p,q,min(.48,round/(Math.hypot(q[0]-p[0],q[1]-p[1])||1)));
        g.lineTo(...into(a)); g.quadraticCurveTo(...p,...into(b));
      });
    } else {
      g.moveTo(...pts[0]); for(let i=1;i<pts.length;i++) g.lineTo(...pts[i]);
    }
    if(close) g.closePath();
  }
  function finish(g,fill,stroke,lw) {
    if(fill){g.fillStyle=fill; g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
  }
  function poly(g,pts,fill,stroke=ink,lw=1.65,round=1.5) {
    trace(g,pts,true,round);finish(g,fill,stroke,lw);
  }
  function line(g,pts,stroke=ink,lw=1.8) {
    trace(g,pts,false);finish(g,null,stroke,lw);
  }
  function oval(g,x,y,w,h,fill,stroke=null,lw=1.6,angle=0) {
    g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);finish(g,fill,stroke,lw);
  }
  function wash(g,x,y,X,Y,a,b) {
    const z=g.createLinearGradient(x,y,X,Y);
    z.addColorStop(0,a);z.addColorStop(1,b);return z;
  }
  function shadow(g,x,y,w,h,color='#5d542841') {
    g.save(); g.translate(x,y);g.scale(w,h);
    const grad=g.createRadialGradient(0,0,.25,0,0,1);
    grad.addColorStop(0,color);grad.addColorStop(1,'#64533200');
    oval(g,0,0,1,1,grad);g.restore();
  }
  function stone(g,x,y,s,col='#c3ae88') {
    oval(g,x,y,s,s*.64,col,'#958264',1.25);
    line(g,[[x-s*.6,y-s*.22],[x,y-s*.37]],'#fff4d6b5',1.45);
  }
  function puff(g,x,y,s,col,shade,edge=leaf) {
    const shape=[[-.95,.25],[-1.05,-.25],[-.81,-.57],[-.59,-.57],[-.44,-.93],[.1,-1.02],[.49,-.78],[.55,-.53],[.91,-.44],[1.05,-.05],[.9,.29],[.98,.55],[.48,.86],[-.12,.86],[-.32,.76],[-.7,.82],[-1.06,.51]];
    const pts=shape.map(([a,b])=>[x+a*s,y+b*s]);
    poly(g,pts,wash(g,x+s*.14,y-s*.65,x-s*.24,y+s*.7,col,shade),edge,1.6,s*.34);
    line(g,[[x-.4*s,y-.54*s],[x-.26*s,y-.7*s],[x+.08*s,y-.73*s]],'#fff6bc9c',s*.11);
    oval(g,x+.42*s,y-.32*s,.13*s,.08*s,'#fff6bc89');
  }
  // Tangential coordinates along a hex edge: u is in [-50,50], z grows up.
  function cliff(g,m,c,base,top,k,d,rand) {
    const a=ring[d], b=ring[(d+1)%6], low=base===0;
    const pt=(u,z)=>m.p(...mix(a,b,u),z);
    const dark=sin(m.a+d*hex)>.83;
    const side=[pt(0,top),pt(1,top),pt(1,base),pt(0,base)];
    const l=dark?'#b88b60':'#c99f72', h=dark?'#e2af76':'#f4cb90';
    poly(g,side,wash(g,0,-top*m.v,0,-base*m.v,h,l),'#886749',1.6,3);
    poly(g,[pt(.02,base+9),pt(.39,base+6),pt(.66,base+10),pt(.99,base+7),pt(1,base),pt(0,base)],'#9f76553a',null);
    line(g,[pt(.05,base+12),pt(.31,base+10),pt(.59,base+13),pt(.75,base+12)],'#ffe2ac90',1.6);
    for(let j=0;j<7;j++) {
      const u=.08+rand()*.82, z=base+15+rand()*(low?21:32);
      line(g,[pt(u,z),pt(u+.025+rand()*.052,z+1)],rand()>.38?'#8c664d8a':'#fff1c79c',1.2+rand()*1.8);
    }
    const cap=k===1?['#559a97','#79cabe']:k===2?['#bb8847','#e9b952']:['#79925a','#b2c86b'];
    const linepts=[pt(0,top-12),pt(.15,top-14),pt(.28,top-13),pt(.32,top-17),pt(.45,top-18),pt(.53,top-14),pt(.78,top-11),pt(.87,top-15),pt(1,top-12)];
    poly(g,[pt(0,top+1),pt(1,top+1),...linepts.reverse()],dark?cap[0]:cap[1],k===1?'#518e8b':'#786940',1.45,3);
    if(k!==1 && rand()>.34) {
      const u=.14+rand()*.68, offset=rand()*16;
      line(g,[pt(u,top-5),pt(u+.015,top-23),pt(u-.01,top-30-offset)],leaf,1.5);
      for(let j=0;j<5;j++) {
        const s=j%2?1:-1;
        oval(g,...pt(u+s*.036,top-12-j*(4+offset*.26)),3,5,j%2?'#89aa5c':'#bbcb73','#6b834e',1,-s*.7);
      }
    }
  }
  function cascade(g,m,d,z,bottom) {
    const a=ring[d], b=ring[(d+1)%6];
    const pt=(u,h,k=1)=>m.p(...scale(mix(a,b,u),k),h);
    const h=z-bottom;
    const pts=[pt(.17,z,.90),pt(.83,z,.90),pt(.87,z-5,1.03),pt(.82,bottom+14,1.05),pt(.91,bottom,1.13),pt(.09,bottom,1.13),pt(.18,bottom+15,1.05),pt(.13,z-5,1.03)];
    poly(g,pts,wash(g,...pt(.5,z),...pt(.5,bottom),'#8fe5db','#4dabae'),'#589596',1.4,7);
    line(g,[pt(.18,z,.91),pt(.43,z,.91),pt(.82,z,.91)],'#9ee4db',5);
    for(let j=0;j<8;j++){
      const u=.21+j*.082,fall=(j*47+m.time*109)%h;
      line(g,[pt(u,z-fall,1.035),pt(u+.015,z-min(h,fall+h*.22),1.05)],j%2?'#e9fff2':'#b0f6e7',j%2?2.4:4.1);
    }
    for(let j=0;j<10;j++){
      const r=5+2*sin(j*6.1+m.time*4+j);
      oval(g,...pt(.08+j*.095,bottom+3,1.07+j%3*.04),r,r*.8,'#e4fff1d6');
    }
  }
  function water(g,m,nbr,rnd) {
    for(let i=0;i<6;i++){
      const a=ring[i],b=ring[(i+1)%6];
      if(nbr[i]?.t===1) {
        if(nbr[i].h>m.height && sin(m.a+i*hex)<0 && m.v>0) {
          for(let j=0;j<9;j++){
            const r=5+2*sin(j+m.time*4);
            oval(g,...m.p(...scale(mix(a,b,.12+j*.095),.91+j%3*.03)),r,r*.8,'#edfff4dc');
          }
        }
        continue;
      }
      const at=(u,k)=>m.p(...scale(mix(a,b,u),k));
      line(g,[at(.1,.9),at(.4,.88),at(.65,.92),at(.89,.9)],'#e2fff4af',2.8);
      if(i%3===0) {
        stone(g,...at(.38,.88),7,'#a6b7a3');stone(g,...at(.49,.87),4,'#d6c6a5');
      }
    }
    for(let j=0;j<9;j++){
      const v=j*2.4, r=23+rnd()*40,[x,y]=m.p(r*cos(v),r*sin(v));
      const w=4+4*sin(m.time*1.8+v)**2,dx=sin(m.time*1.6+v)*4;
      line(g,[[x-w+dx,y],[x+dx,y+1],[x+w+dx,y-.5]],j%3?'#f2fff1cf':'#489e9a96',2.3);
    }
    const [x,y]=m.p(-8,15);
    for(const [dx,dy,k] of [[0,0,9],[14,5,6],[-8,6,4]]) {
      oval(g,x+dx,y+dy,k,k*.56,'#91b96b','#57896c',1.2);
      line(g,[[x+dx,y+dy],[x+dx-k,y+dy]],'#72bfac',1.5);
    }
    oval(g,x,y-4,4,3,'#ffe4c8','#bc8371',1);
  }
  function pine(g,x,y,s) {
    g.save(); g.translate(x,y);g.scale(s,s);
    shadow(g,-5,1,28,9);
    poly(g,[[-5,0],[-4,-25],[4,-25],[5,0]],'#ac7b52',ink,2);
    for(let j=0;j<3;j++){
      const w=32-j*5,z=-13-j*22;
      poly(g,[[-w,z-4],[-w*.4,z-34],[0,z-58],[w*.47,z-30],[w,z-4],[w*.66,z],[w*.38,z-3],[w*.11,z+1],[-w*.49,z-2],[-w*.76,z+1]],
        wash(g,-w,z,w*.8,z-25,['#44745d','#568153','#669652'][j],['#8db366','#a2c36b','#c1d972'][j]),'#48674b',1.95,5);
      line(g,[[-w*.65,z-10],[-w*.5,z-16]],'#385c4859',2.2);
      line(g,[[w*.36,z-22],[w*.68,z-10]],'#ffe99b88',2.5);
    }g.restore();
  }
  function cherry(g,x,y,s,time) {
    g.save();g.translate(x,y);g.scale(s,s);
    shadow(g,0,0,48,16);
    poly(g,[[-8,0],[-4,-34],[-19,-56],[-15,-59],[0,-46],[6,-74],[11,-62],[10,-45],[25,-59],[28,-53],[6,-30],[9,0]],'#af7852',ink,2);
    for(const [a,b,r] of [[-24,-61,23],[24,-62,24],[3,-82,29],[-3,-55,24]]) {
      puff(g,a,b,r,'#ffd2b3','#dc8381','#a06358');
      for(let i=0;i<6;i++){
        const u=a+cos(i*1.7)*r*.68,v=b+sin(i*1.7)*r*.5;
        oval(g,u,v,3,2,i%2?'#fff3ca':'#ffb7a7');
      }
    }
    for(let i=0;i<4;i++){
      const t=(time*.28+i*.25)%1;
      oval(g,42*cos(i*2.4)+sin(t*5)*10,-49*(1-t),3,1.7,'#ffc1ae','#b97664',.7,t*12);
    }g.restore();
  }
  // Draw on a vertical plane. World (0,1) points toward the front facade.
  function plane(g,m,x,y,z,a,draw){
    const p=m.p(x,y,z), dx=cos(a+m.a),dy=sin(a+m.a);
    g.save();g.transform(dx,dy*m.u,0,m.v,...p);draw();g.restore();
  }
  function windowPane(g,x,y,scale=1) {
    g.save();g.translate(x,y);g.scale(scale,scale);
    poly(g,[[-13,10],[-13,-10],[13,-10],[13,10]],'#86a097',ink,1.7);
    poly(g,[[-9,10],[-9,-12],[9,-12],[9,10]],'#ffda85',ink,2,2);
    line(g,[[0,-11],[0,9]],ink,1.8);line(g,[[-8,-1],[8,-1]],ink,1.8);
    line(g,[[-11,11],[11,11]],'#96664d',3);
    g.restore();
  }
  function door(g,x,y) {
    poly(g,[[x-10,y],[x-10,y-24],[x-6,y-29],[x+5,y-29],[x+10,y-24],[x+10,y]],'#ae6a44',ink,2,3);
    line(g,[[x-6,y-2],[x-6,y-23]],'#efae72',1.6);
    oval(g,x+5,y-11,2,2,'#ffcd60');
  }
  function house(g,m,rnd) {
    const p=m.p, front=cos(m.a)>0?1:-1,side=sin(m.a)>0?1:-1;
    const s=side, f=front;
    const roof=['#d77a37','#c65841','#a14f3e'][m.variant%3];
    shadow(g,...p(-7,4),73,40);
    // Far chimney with rim and a dissipating spiral of steam.
    const chimney=()=>{
      const x=-21,y=-19;
      poly(g,[p(x-7,y,68),p(x-7,y,104),p(x+7,y,104),p(x+7,y,68)],'#ebbc8a',ink,2);
      const [a,b]=p(x,y,104);
      poly(g,[[a-10,b-4],[a+10,b-4],[a+10,b+3],[a-10,b+3]],'#c07755',ink,1.6);
      for(let i=0;i<3;i++){
        const t=(m.time*.45+i/3)%1;
        g.save();g.globalAlpha*=.68*(1-t);
        oval(g,a+t*16+sin(t*5)*3,b-10-42*t,4+t*9,5+5*t,'#fff8e4','#b6987c',1);g.restore();
      }
    };
    if(m.depth(-21,-19)<0)chimney();
    // The long wall and the gable are perpendicular planes.
    plane(g,m,s*43,0,0,PI/2,()=>{
      poly(g,[[-36,0],[-36,-56],[36,-56],[36,0]],'#e5b980',ink,2);
      poly(g,[[-36,-54],[36,-54],[36,-41],[-36,-43]],'#8a553c55',null);
      line(g,[[-36,-4],[36,-4]],'#ae714c',6);
      windowPane(g,-16,-26,.88);windowPane(g,16,-26,.88);
    });
    plane(g,m,0,f*36,0,0,()=>{
      poly(g,[[-43,0],[-43,-56],[0,-98],[43,-56],[43,0]],'#ffedc2',ink,2.1);
      line(g,[[-41,-4],[41,-4]],'#c79162',6);
      line(g,[[-39,-52],[-39,-4]],'#be865b',4);
      line(g,[[39,-52],[39,-4]],'#be865b',4);
      door(g,-13,0);windowPane(g,18,-25,.9);
      oval(g,0,-62,8,8,'#ffd87b',ink,2.2);
      line(g,[[-7,-62],[7,-62]],ink,1.6);line(g,[[0,-69],[0,-55]],ink,1.6);
      line(g,[[-41,-50],[0,-88],[41,-50]],'#9c623c61',5);
    });
    for(const sign of [-s,s]) {
      const at=(k,y,d=0)=>p(sign*k*52,y,101-49*k+d);
      if(m.u*52+m.v*49*sign*sin(m.a)<0) continue;
      poly(g,[at(0,-44),at(0,44),at(1,44),at(1,-44)],wash(g,...at(0,0),...at(1,0),sign>0?'#f6a361':'#e37f55',sign>0?roof:'#b84e3c'),'#934e3b',2.1,3);
      for(let j=1;j<=4;j++){
        const u=j*.236;
        line(g,[at(u,-43),at(u,2,-1),at(u,43)],'#993b2fa3',1.65);
        line(g,[at(u,-40,2),at(u,30,2)],'#ffc17f91',1.4);
        for(let i=0;i<3;i++) {
          const y=-38+28*i+j%2*13;
          line(g,[at(u,y),at(u-.18,y+1)],'#913d346c',1.25);
        }
      }
      line(g,[at(1,-43,-2),at(1,43,-2)],'#864834',4);
      line(g,[at(1,-43,1),at(1,43,1)],'#eb885a',2.6);
    }
    const bar=[p(-52,f*44,52),p(0,f*44,101),p(52,f*44,52)];
    line(g,bar,'#884831',8);line(g,bar,'#ee895a',4.5);
    line(g,[p(0,-42,102),p(0,42,102)],'#a45439',5.6);
    line(g,[p(0,-42,104),p(0,42,104)],'#f7a567',3.5);
    if(m.depth(-21,-19)>=0)chimney();
    for(const x of [-51,51]) {
      const [a,b]=p(x,f*31);
      if(m.depth(x,f*31)>-3) puff(g,a,b-9,12,'#bfd25a','#779c4f');
    }
  }
  function wheel(g,m,d) {
    const a=d*hex, dx=cos(a),dy=sin(a);
    const f=cos(a+m.a)>0?1:-1;
    const x=dx*57,y=dy*57,z=21;
    shadow(g,...m.p(x,y),32,12);
    // Trestles sit on a short jetty fixed to the bank.
    const post=(u,k,h)=>m.p(x+dx*u-dy*k,y+dy*u+dx*k,h);
    poly(g,[post(-6,-15,2),post(36,-15,2),post(36,15,2),post(-6,15,2)],'#c59454',ink,1.8);
    for(let u=2;u<36;u+=9)line(g,[post(u,-14,2),post(u,14,2)],'#8b5f39',1.4);
    for (const s of [-f,f]) {
      line(g,[post(1,s*12,2),post(1,s*12,21),post(15,s*12,2)],'#734c32',5);
      line(g,[post(1,s*12,2),post(1,s*12,21),post(15,s*12,2)],'#daaa61',2.4);
      plane(g,m,x-s*8*dy,y+s*8*dx,z,a,()=>{
        g.rotate(m.time*1.03);
        oval(g,0,0,25,25,null,'#774a32',7);
        oval(g,0,0,25,25,null,'#d0914e',3);
        for(let i=0;i<10;i++){
          g.rotate(tau/10);
          line(g,[[0,0],[0,-26]],'#7e5235',3.6);
          line(g,[[1,0],[1,-24]],'#d49658',1.6);
          poly(g,[[-4,-26],[-4,-30],[4,-30],[4,-26]],'#ae7545',ink,1);
        }
        oval(g,0,0,6,6,'#f1b462',ink);
        oval(g,0,0,2,2,ink);
      });
      if(s===-f) {
        for(let j=0;j<10;j++) {
          const t=m.time*1.03+j*tau/10;
          if(sin(t)*sin(m.a+a)<0)continue;
          const at=(k,w)=>m.p(x+dx*sin(t)*k-w*dy,y+dy*sin(t)*k+w*dx,z-cos(t)*k);
          poly(g,[at(26,-9),at(31,-9),at(31,9),at(26,9)],'#cb8b48',ink,1.2);
        }
      }
    }
    for(let i=0;i<5;i++) {
      const t=(m.time*1.8+i/5)%1;
      oval(g,...m.p(x-dx*t*23,y-dy*t*23,sin(t*PI)*10),2.5,1.9,'#f8fff4');
    }
  }
  function mill(g,m,active) {
    const p=m.p, angle=-.21, a=m.a+angle;
    const at=(t,r,z)=>p(cos(t+angle)*r,sin(t+angle)*r,z);
    shadow(g,...p(-9,3),66,31);
    // Plastered octagonal tower, tiled cone and cloth sails.
    const sails=()=>plane(g,m,-sin(angle)*35,cos(angle)*35,102,angle,()=>{
      g.rotate((active?m.time*.82:0)+.6);
      for(let i=0;i<4;i++) {
        g.rotate(PI*.5);
        poly(g,[[-3,-19],[8,-24],[14,-69],[-6,-73]],'#fff4ce','#845634',2.3,2);
        poly(g,[[-5,-73],[14,-69],[13,-61],[-5,-63]],'#db7550',null);
        for(let j=0;j<3;j++)line(g,[[-3,-33-j*11],[8+j,-36-j*11]],'#bc9462',1.7);
        line(g,[[0,0],[-4,-74]],'#784831',4.7);
        line(g,[[0,0],[-3,-72]],'#db9853',2);
      }
      oval(g,0,0,10,10,'#a44d33','#74402f',2.1);
      oval(g,0,0,5,5,'#ffe39b','#754930',1.9);
    });
    if(cos(a)<=0)sails();
    for(let i=0;i<8;i++){
      const t=i*PI/4-PI/8,end=t+PI/4;
      if(sin(t+PI/8+a)<0)continue;
      const light=cos(t+PI/8+a);
      poly(g,[at(t,44,0),at(t,26,109),at(end,26,109),at(end,44,0)],light<-.25?'#e5ba87':light>.35?'#fff0c0':'#f5d79e','#a68157',1.3);
      line(g,[at(t,44,6),at(end,44,6)],'#a66845',8);
      line(g,[at(t,34,65),at(end,34,65)],'#bf7950',3.1);
      const dir=t+PI/8;
      plane(g,m,cos(dir+angle)*41,sin(dir+angle)*41,0,dir+angle-PI/2,()=>{
        if(i%2===0) door(g,0,0);
        else windowPane(g,0,-40,.65);
      });
    }
    const y=-109*m.v;
    oval(g,0,y+3,34,13,'#91472e',ink,2);
    g.beginPath();g.moveTo(-35,y);g.quadraticCurveTo(-31,y-20,0,y-40*m.v);
    g.quadraticCurveTo(31,y-20,35,y);g.bezierCurveTo(23,y+15,-23,y+15,-35,y);
    finish(g,wash(g,-28,y,23,y-18,'#b74735','#f6985f'),'#8e4934',2.1);
    line(g,[[-18,y-1],[-14,y-11],[-3,y-25]],'#964c37',1.8);
    oval(g,0,y-39*m.v,5,5,'#e6ae51',ink);
    if(cos(a)>0)sails();
  }
  function field(g,m,rnd) {
    // Five strips of grain. The fence faces and crop rows share the tile's yaw.
    const p=m.p, rows=[-52,-26,0,26,52];
    rows.forEach(y=>{
      const w=78-abs(y)*.45;
      poly(g,[p(-w,y-9),p(w,y-9),p(w,y+9),p(-w,y+9)],y%52?'#edb243':'#ffd365','#bf8332',1.55,4);
    });
    if(cos(m.a)<0)rows.reverse();
    for(const y of rows){
      const w=73-abs(y)*.45;
      for(let x=-w+3;x<=w;x+=10) {
        const z=9+8*rnd(),dx=sin(m.time*1.4+x+y)*1.3+2;
        const [a,b]=p(x+dx,y,z);
        line(g,[p(x,y),[a,b]],'#aa742c',2);
        oval(g,a,b,3.5,5.3,x%3?'#ffe38c':'#f6c955','#cb9036',1.1,.42);
      }
    }
    if(cos(m.a)>0)fence(g,m,-36,64,30,.0,3);
    else fence(g,m,-36,-64,30,.0,3);
  }
  function fence(g,m,x,y,step,a,n){
    const pt=(i,z)=>m.p(x+step*i*cos(a),y+step*i*sin(a),z);
    for(const z of [9,20]) {
      line(g,[pt(0,z),pt(n-1,z)],'#875637',5);
      line(g,[pt(0,z+1),pt(n-1,z+1)],'#eac287',2.6);
    }
    for(let i=0;i<n;i++){
      line(g,[pt(i,0),pt(i,26)],'#905d38',7);line(g,[pt(i,2),pt(i,26)],'#ffdda0',3.4);
    }
  }
  function tile(g,m,c,nbr,opt) {
    let rnd=Islet.random(4309+c.q*213931+c.r*718719+c.t*9473);
    const height=h=>h?lip+(h-1)*rise:0;
    const z=height(c.h), base=m.p;
    const faces=[];
    for(let d=0;d<6;d++) if(sin(m.a+d*hex)>.001) faces.push(d);
    if(!opt.flat) {
      for(let h=1;h<=c.h;h++) for(const d of faces) {
        if(nbr[d]?.h>=h) continue;
        cliff(g,m,c,height(h-1),height(h),+c.stack[h-1],d,rnd);
      }
    }
    const top=opt.flat?0:z;
    const p=(x,y,h=0)=>base(x,y,top+h);
    rnd=Islet.random(7823+c.q*417899+c.r*317179+c.t*7127);
    const surface=ring.map(a=>p(...a));
    const colors=[['#d4df83','#a3c36a'],['#9ce4da','#58b9bc'],['#ffdf87','#eab451'],['#deeb99','#b6c96f'],['#b5d67e','#8cb761'],['#dce892','#adc565']][c.t];
    poly(g,surface,wash(g,...p(63,-65),...p(-59,75),...colors),c.t===1?'#558d80':'#748349',1.7,5);
    line(g,ring.slice(0,4).map(a=>p(...scale(a,.968))),'#fffbb969',2.15);
    if(c.t===1) {
      water(g,{...m,p,height:c.h},nbr,rnd);
      if(!opt.flat) for(const d of faces){
        if(nbr[d]?.t===1 && nbr[d].h<c.h) cascade(g,m,d,z,height(nbr[d].h));
      }
    } else if(c.t!==2) {
      for(let j=0;j<21;j++) {
        const t=rnd()*tau,r=sqrt(rnd())*80,[x,y]=p(r*cos(t),r*sin(t));
        if(j%4) oval(g,x,y,1+rnd()*5,1.5,rnd()>.5?'#f9f5a994':'#547c3a45');
        else {
          line(g,[[x-3,y-4],[x,y],[x+3,y-5]],'#658b45',1.8);
          if(j%8===0) oval(g,x+2,y-6,3.4,2.8,j%16?'#fff6d6':'#f1915d');
        }
      }
      for(let d=0;d<6;d++) {
        const b=nbr[d];
        if(b?.h!==c.h || (c.t!==0 && b.t!==0) || b.t===1 || b.t===3)continue;
        const pt=(u,v)=>p(u*cos(d*hex)-v*sin(d*hex),u*sin(d*hex)+v*cos(d*hex));
        line(g,[pt(4,0),pt(51,3),pt(85,0)],'#ecd49b',12);
        for(let i=0;i<4;i++) oval(g,...pt(50+i*9,2-i),2,1.3,'#b8a271');
      }
    }
    const ma=opt.flat?-.32:m.a;
    const depth=(x,y)=>sin(ma)*x+cos(ma)*y;
    const data={...m,depth,a:ma,variant:abs(c.q*11-c.r*7)%3};
    g.save();g.translate(0,-m.v*top);
    const growth=opt.grow===c.id?opt.progress:1;
    if(growth<1){
      const bounce=1-(1-growth)**3*cos(growth*8);
      g.scale(.67+.33*bounce,.02+.98*bounce);
    }
    if(opt.flat) {
      g.scale(.71,.71);g.translate(0,37);data.v=.83;data.u=.56;
      data.p=(x,y,z=0)=>[x*cos(ma)-y*sin(ma),depth(x,y)*.56-z*.83];
    }
    switch(c.t) {
      case 0: {
        const turn=[-.35,0,.25][data.variant];
        const view=pose(data.a+turn,false,data.time,data.u);
        house(g,{...data,...view},rnd);
        break;
      }
      case 1:
        if(!opt.flat) nbr.forEach((b,d)=>{if(b?.t===0&&b.h===c.h)wheel(g,data,d)});
        break;
      case 2: field(g,data,rnd);break;
      case 3: mill(g,data,nbr.some(b=>b?.t===2&&b.h===c.h)||opt.single);break;
      case 4: {
        const trees=[[-37,12,.82],[35,10,.93],[-1,-29,1.22]];
        trees.sort((a,b)=>depth(...a)-depth(...b));
        for(const [x,y,s] of trees) pine(g,...data.p(x,y),s);
        break;
      }
      case 5:
        cherry(g,...data.p(0,-7),1.03,m.time);
        for(const x of [-37,12,40])puff(g,...data.p(x,34,6),11,'#dce96a','#8eb452');
        break;
    }
    g.restore();
    if(opt.flat) {
      const a=base(0,0);
      oval(g,a[0],a[1]+60,18,18,'#ffffe9e6','#78664a',1.5);
      g.fillStyle=ink;g.textAlign='center';g.font='bold 27px sans-serif';g.fillText(String(c.h),a[0],a[1]+69);
    }
    return surface;
  }
  function pose(angle,flat=false,time=0,u=0.57) {
    u=flat?1:u;
    const ca=cos(angle),sa=sin(angle),v=sqrt(1-u*u);
    const depth=(x,y)=>sa*x+ca*y;
    return {a:angle,u,v,depth,time,p:(x,y,z=0)=>[x*ca-y*sa,depth(x,y)*u-z*v]};
  }
  function coords(m,c) {
    const x=root*(c.q+c.r*.5)*100,y=c.r*150;
    const [a,b]=m.p(x,y);
    return {...c,x:a,y:b,depth:m.depth(x,y)};
  }
  function layout(m,board,clean) {
    const land=[...board.map.values()],empty=clean?[]:Islet.options(board).filter(c=>!c.h);
    return [...empty,...land].map(c=>coords(m,c)).sort((a,b)=>a.depth-b.depth);
  }
  function camera(m,list,w,h,cover) {
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for (const c of list) {
      const top=lip+rise*(max(1,c.h)-1);
      const extra=cover?0:(!c.h?66:c.h<3?40:0);
      const up=c.h?(c.t===3?178:c.t===1?8:124):0;
      y0=min(y0,c.y-max(99*m.u+m.v*top,(top+up+extra)*m.v+32*m.u));
      y1=max(y1,c.y+100*m.u+10);
      x0=min(x0,c.x-102);x1=max(x1,c.x+102);
    }
    const sc=min(w/(x1-x0),h/(y1-y0))*(cover?.9:.961);
    return {s:sc,x:(w-(x0+x1)*sc)/2,y:(h-(y0+y1)*sc)/2};
  }
  function draw(g,w,h,board,opt={}) {
    const m=pose(opt.angle??-.25,opt.flat,opt.time,opt.tilt);
    const list=opt.frame?layout(m,opt.frame,false).map(c=>coords(m,board.map.get(c.id)||board.space.get(c.id))):layout(m,board,opt.clean);
    const cam=opt.camera||camera(m,opt.frame?layout(m,opt.frame,false):list,w,h,opt.clean);
    if(opt.pick){
      const c=list.find(c=>c.id===opt.pick);
      const upper=cam.y+(c.y-(lip+rise*(c.h-1)+(c.t===3?180:130))*m.v-23*m.u)*cam.s;
      if(upper<4){
        const k=(h-4)/(h-upper);
        cam.y=h-(h-cam.y)*k;cam.s*=k;
      }
    }
    const {x,y,s}=cam;
    const screen=(c,p)=>[x+(c.x+p[0])*s,y+(c.y+p[1])*s];
    g.save();g.lineJoin=g.lineCap='round';
    g.translate(x,y);g.scale(s,s);
    const hits=[];
    const pick=opt.pick;
    for(const c of list) if(c.h) shadow(g,c.x-13,c.y+24,146,130*m.u,'#8f744739');
    for(const c of list) if(!c.h) {
      const pts=ring.map(a=>m.p(...scale(a,.9),12));
      const center=m.p(0,0,12);
      const hint=opt.hint?.includes(c.id);
      if(c.id===pick)poly(g,pts,'#ed997b44','#b66b4a',2/s,5);
      g.save();g.translate(c.x,c.y);
      g.setLineDash([10,7]);
      poly(g,pts,hint?'#e1ebb9ca':'#fffdf275',hint?'#709150':'#9b9c7fad',(hint?1.7:1.25)/s,6);
      g.setLineDash([]);
      const [a,b]=center;
      const col=hint?'#547543':'#949879';
      line(g,[[a-10,b],[a+10,b]],col,max(3,1.7/s));
      line(g,[[a,b-10],[a,b+10]],col,max(3,1.7/s));
      g.restore();
      hits.push({id:c.id,h:c.h,center:screen(c,center),pts:pts.map(p=>screen(c,p))});
    }
    for(const c of list) if(c.h) {
      g.save();g.translate(c.x,c.y);
      const nbr=Islet.dirs.map((_,d)=>board.map.get(Islet.around(c,d)));
      const top=lip+rise*(c.h-1);
      const surface=tile(g,m,c,nbr,opt);
      const center=m.p(0,0,top);
      if(pick===c.id || opt.linked?.includes(c.id)){
        const active=pick===c.id;
        poly(g,surface,null,active?'#fffce4':'#fcf6b5',max(4,4.5/s),6);
        poly(g,surface,null,active?'#d17a34':'#548354',max(2.7,2.2/s),6);
      }
      g.restore();
      // Project a small picking volume over raised roofs and trees. Check
      // it in the same near-to-far order as the visible tile surfaces.
      const [r,height]=[[49,95],[0,0],[0,0],[35,144],[52,103],[43,105]][c.t];
      const cap=!opt.flat && r ? [[-r,0],[-r,-height*.59],[0,-height],[r,-height*.59],[r,0]]
        .map(([dx,dz])=>screen(c,[dx,center[1]+dz*m.v])) : [];
      hits.push({id:c.id,h:c.h,center:screen(c,center),pts:surface.map(p=>screen(c,p)),cap});
    }
    if(opt.grow && opt.progress<1){
      const col=list.find(c=>c.id===opt.grow);
      if(col){
        g.save();
        const t=opt.progress;
        g.translate(col.x,col.y-(lip+rise*(col.h-1))*m.v);
        g.globalAlpha=Math.sin(Math.PI*t)*.94;
        for(let j=0;j<11;j++){
          const a=j*tau/11,r=50+70*t;
          const px=r*cos(a),py=r*sin(a)*m.u-88*t+35*t*t;
          oval(g,px,py,2.4,5.2,['#fffbd2','#f4b63b','#93be5e'][j%3],'#8a6a4299',1.1,a+t*3);
        }
        g.restore();
      }
    }
    g.restore();
    return {hits,cam};
  }
  function single(canvas,t,variant=0) {
    const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const m=pose(-.43,false,.6,.49);
    g.clearRect(0,0,w,h);
    g.save();g.lineJoin=g.lineCap='round';
    const s=min(w/215,h/250);
    g.translate(w*.5,h*.5+83*s);g.scale(s,s);
    shadow(g,0,18,102,43);
    tile(g,m,{q:variant,r:0,h:1,t,stack:String(t)},[],{single:true});
    g.restore();
  }
  function inside(x,y,points) {
    let on=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++) {
      const [a,b]=points[i],[c,d]=points[j];
      if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) on=!on;
    }
    return on;
  }
  return {draw,single,inside,pose,layout,camera};
})();
