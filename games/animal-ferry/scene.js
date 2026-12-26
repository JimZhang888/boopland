// Orthographic miniature. Boat coordinates are centimetres; v is height.
(() => {
  'use strict';
  const {seats, X, Z, corners, weights} = Ferry;
  const {sin,cos,PI,abs,min,max} = Math;
  const tau = PI*2;
  const clamp=(x,a,b)=>max(a,min(b,x));
  function project(b,time,rock,travel) {
    // The painted waterline is 28 below the deck. Each clearance unit
    // represents 6 more. Both axes use the same cap at extreme heel.
    const k=min(6/165,.31/(Math.hypot(b.x,b.z)||1));
    const u=b.x*k+.008*rock*sin(time*1.75)+travel*.048*cos(time*8);
    const w=b.z*k+.007*rock*cos(time*1.4)+travel*.044*sin(time*10);
    const a=Math.sqrt(1-u*u), q=w/a, h=Math.sqrt(1-q*q);
    const yaw=.216+rock*.008*sin(time*.6)+travel*.09;
    const s=sin(yaw), c=cos(yaw), pitch=.772-travel*.12, m=sin(pitch), n=cos(pitch);
    const rise=28+6*b.base+rock*1.25*sin(time*2)+travel*3*cos(time*8);
    return (x,z,v=0) => {
      const ex=a*x-u*q*z+u*h*v, ez=h*z+q*v;
      const height=rise-u*x-w*z+a*h*v;
      const depth=s*ex+c*ez;
      return [c*ex-s*ez, 39+depth*m-height*n, height, depth*n+height*m];
    };
  }
  let ctx,seed=101;
  const random=() => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const ink='#805335', rim='#ac6939';
  function pen(color,width=1){if(color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}}
  function fill(color){if(color){ctx.fillStyle=color;ctx.fill();}}
  function line(a,b,color,width=1){
    ctx.beginPath();ctx.moveTo(...a.slice(0,2));ctx.lineTo(...b.slice(0,2));pen(color,width);
  }
  function curve(a,b,d,color,width=1) {
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(...b,...d);pen(color,width);
  }
  function path(points,color,stroke,width=1) {
    ctx.beginPath();for (const a of points) ctx.lineTo(a[0],a[1]);ctx.closePath();fill(color);pen(stroke,width);
  }
  function oval(x,y,rx,ry,color,stroke,width=1){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);fill(color);pen(stroke,width);
  }
  function box(x,y,w,h,r,color,stroke,width=1){
    ctx.beginPath();
    ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);
    ctx.closePath();fill(color);pen(stroke,width);
  }
  function gradient(x,y,x1,y1,...colors) {
    const g=ctx.createLinearGradient(x,y,x1,y1);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function plane(P,v,paint){
    const o=P(0,0,v),a=P(100,0,v),b=P(0,100,v);
    ctx.save();ctx.transform((a[0]-o[0])/100,(a[1]-o[1])/100,(b[0]-o[0])/100,(b[1]-o[1])/100,o[0],o[1]);
    paint();ctx.restore();
  }
  function shade(x,y,rx,ry,color) {
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.48,color);g.addColorStop(1,color.slice(0,7)+'00');
    oval(0,0,1,1,g);ctx.restore();
  }
  function texture(w,h,scale,draw) {
    const old=ctx,c=document.createElement('canvas');
    c.width=w*scale;c.height=h*scale;ctx=c.getContext('2d');
    ctx.scale(scale,scale);ctx.translate(w/2,h/2);ctx.lineJoin=ctx.lineCap='round';
    draw();ctx=old;return c;
  }
  function paper() {
    const tile=document.createElement('canvas');
    tile.width=tile.height=160;
    const t=tile.getContext('2d'),a=t.createImageData(160,160);
    for(let i=0;i<a.data.length;i+=4){
      const white=random()<.5;
      a.data[i]=white?255:86;a.data[i+1]=white?255:64;a.data[i+2]=white?249:39;
      a.data[i+3]=random()*(white?30:14);
    }
    t.putImageData(a,0,0);return tile.toDataURL();
  }
  function pool() {
    seed=14;
    for(let k=0;k<5;k++) {
      const points=[];
      for(let i=0;i<120;i++) {
        const a=tau*i/120;
        const r=1+sin(a*4+1)*.022+sin(a*9)*.013+random()*.023-k*.024;
        points.push([248*cos(a)*r,181*sin(a)*r]);
      }
      path(points,['#b8dcd349','#a1d8d143','#88c4c148','#83cec35c','#73c0b846'][k]);
    }
    for(let i=0;i<190;i++) {
      const x=random()*460-230,y=random()*344-172;
      if(Math.hypot(x/228,y/162)>1)continue;
      const size=3+random()*12;
      curve([x-size,y],[x,y+random()*3],[x+size,y],i%2?'#f6ffff54':'#3c918a29',random()*2+.35);
    }
  }
  function timber(){
    seed=68;
    box(-173,-173,346,346,34,'#9f613b',ink,1.6);
    box(-171,-171,342,342,33,gradient(0,-171,0,171,'#fcd693','#d59456','#e9a459'),ink);
    box(-165,-165,330,330,28,null,'#fff0ac',1.6);
    ctx.save();
    box(-161,-161,322,322,24,'#905131');ctx.clip();
    for (let j=0;j<10;j++){
      const y=-160+j*32;
      box(-161,y,322,31,2,gradient(0,y,0,y+31,'#ffe2ae',['#edb673','#f1ba7e','#eab87a'][j%3],'#efb472'));
      line([-156,y+1],[156,y+1],'#fff7cc',1.4);
      for(let k=0;k<24;k++) {
        const x=random()*330-170,z=y+random()*28+2;
        curve([x,z],[x+28,z+random()*4-2],[x+random()*64+34,z],k%2?'#fff1b764':'#9947222e',random()*.7+.35);
      }
      for(const x of [-152,152]){oval(x,y+15,1.9,1.9,'#975c39');oval(x-.3,y+14.6,1.35,1.3,'#ffdf9c');}
    }
    ctx.restore();
    box(-159,-159,318,318,23,null,'#71301930',5);
    for(const i of seats) {
      const x=X(i)*99,z=Z(i)*99;
      ctx.save();ctx.translate(x,z);
      shade(1,4,54,55,'#763a254f');
      box(-41,-38,82,82,23,'#b58251','#ac8051',1.2);
      box(-41,-41,82,81,22,gradient(-10,-42,12,40,'#fff4ca','#ffe5a9','#eed291'),'#be8e55',1.2);
      box(-39,-39,78,77,21,null,'#fff8cf',1.4);
      ctx.setLineDash([4,4]);box(-35,-35,70,69,18,null,'#bb905b',1.15);ctx.setLineDash([]);
      line([-7,0],[7,0],'#c99959',2.1); line([0,-7],[0,7],'#c99959',2.1);
      for(let n=0;n<58;n++){
        const x=random()*58-29,y=random()*58-29;
        line([x,y],[x+4,y+2],'#ad753220',.73);
      }
      ctx.restore();
    }
  }
  function water(pool,t,travel) {
    ctx.drawImage(pool,-264,29-200,528,400);
    for(let i=0;i<27;i++) {
      const a=i*2.4,r=.88+.05*cos(3*i);
      const x=246*r*cos(a)+4*sin(t+2*i),y=29+183*r*sin(a)+2*sin(i*3+t*2);
      ctx.globalAlpha=.55+.34*cos(i+t*2);
      const g=3+i%5;
      curve([x-g,y],[x,y+3],[x+g,y],'#ffffec',1.6);
      if(i%2)oval(x-g-6,y+3,1.6,1.2,'#fffcee');
    }
    ctx.globalAlpha=1;
    if(travel)for(let i=0;i<25;i++){
      const x=(i%2?1:-1)*(171+i%7*6),y=190-((t*350+i*109)%300);
      line([x,y],[x+5,y-22],'#fff9dfaa',2.6);
    }
    shade(-8,47,229,169,'#396b7166');
  }
  function ring(P,x,z,v,side) {
    const pt=(d,b)=>side?P(x*(1+(v-b)*.0017),z+d,v-b):P(x+d,z*(1+(v-b)*.0017),v-b);
    const p=pt(0,0),dx=pt(1,0),dy=pt(0,1);
    ctx.save();ctx.transform(dx[0]-p[0],dx[1]-p[1],dy[0]-p[0],dy[1]-p[1],p[0],p[1]);
    const limit=d=>pt(d,0)[2]/(p[2]-dy[2]);
    path([[-30,-60],[30,-60],[30,limit(30)],[-30,limit(-30)]]);
    ctx.clip();
    if(side) {
      oval(0,0,8,8,'#f3bd66',ink,1.45);oval(0,0,5.5,5.5,'#59747a',ink);
      line([-3,1],[1,-3],'#f4f2c7',1.2);
    }else{
      oval(0,0,15,15,null,ink,12);oval(0,0,15,15,null,'#fef2d8',10);
      for(let i=0;i<4;i++){
        ctx.rotate(PI/2);ctx.beginPath();ctx.arc(0,0,15,-.48,.48);
        ctx.lineCap='butt';pen('#df583e',10);
      }
      oval(0,0,17,17,null,'#fff8d991',1.6);
    }
    ctx.restore();
  }
  function hull(P,t) {
    // Clip each plank to the horizontal water plane before projection.
    const edge=[];
    for (const [x,z,a] of [[139,-139,-1],[139,139,0],[-139,139,1],[-139,-139,2]]) {
      for(let j=0;j<6;j++)edge.push([x+34*cos((a+j/5)*PI/2),z+34*sin((a+j/5)*PI/2)]);
    }
    const at=(pt,v) => P(pt[0]*(1+v*.0017),pt[1]*(1+v*.0017),v);
    const surface=[];
    for (let j=0;j<edge.length;j++) {
      const a=edge[j], b=edge[(j+1)%edge.length],A=at(a,0),B=at(b,0);
      const ra= -A[2]/(at(a,1)[2]-A[2]), rb= -B[2]/(at(b,1)[2]-B[2]);
      if(A[0] < B[0])continue;
      const side=a[0]>140;
      for(const [top,bottom,color] of [[0,-9,side?'#af673f':'#cf8248'],[-9,-18,side?'#ebcf9c':'#fff0c9'],[-18,-86,side?'#c04e35':'#db6348']]) {
        if(ra>top&&rb>top)continue;
        const ap=at(a,max(ra,bottom)), bp=at(b,max(rb,bottom));
        path([at(a,top),at(b,top),bp,ap],color,color,1);
        line(at(a,top),at(b,top),top===-18?'#af5533':ink,1);
      }
      if(ra<0||rb<0)surface.push([at(a,ra),at(b,rb)]);
    }
    for(const z of [-100,-30,40,110])ring(P,173,z,-19,true);
    for(const x of [-119,-70,70,119]) {
      const a=P(x,169,-19);
      if(a[2]<3)continue;
      oval(a[0],a[1],7,6,'#ebbe75',ink,1.3);
      oval(a[0],a[1],4.8,4,'#58727b',ink,.9);
      line([a[0]-2,a[1]],[a[0],a[1]-2],'#fff6cc',1.4);
    }
    ring(P,0,174,-19,false);
    for(const pair of surface) {
      const [a,b]=pair;
      line(a,b,'#b9e3d6',3);
      if(Math.hypot(a[0]-b[0],a[1]-b[1])>40) {
        for (let k=0;k<13;k++){
          const u=k/13, x=a[0]*(1-u)+b[0]*u,y=a[1]*(1-u)+b[1]*u+sin(k*4+t*3)*2;
          oval(x,y+2,7+k%5,3.6,'#acdcd0');curve([x-7,y],[x,y+3],[x+6,y],'#fffeed',1.85);
        }
      }
    }
  }
  function flag(P,t) {
    const base=P(-55,-153,0), top=P(-55,-153,62);
    line(base,top,ink,6);line(base,top,'#f9c97f',3.4);
    const [x,y]=top, flap=3*sin(t*3);
    path([[x,y+5],[x-14,y+6+flap],[x-38,y+12],[x-26,y+21+flap],[x-37,y+29],[x-14,y+25+flap],[x,y+25]],'#df6247','#ac4831',1.2);
    line([x-9,y+6],[x-9,y+24],'#fff1cb',3);
    oval(x,y,5,5,'#efb747',ink);
    oval(x-1,y-2,2,1,'#fff2b2');
  }
  function crate(P,i) {
    const x=X(i)*99,z=Z(i)*99;
    const q=(a,b,v)=>P(x+a,z+b,v);
    path([q(32,-31,0),q(32,31,0),q(32,31,47),q(32,-31,47)],'#ae6c39',ink,1.35);
    path([q(-32,31,0),q(32,31,0),q(32,31,47),q(-32,31,47)],'#d79452',ink,1.35);
    path([q(-32,31,47),q(32,31,47),q(32,-31,47),q(-32,-31,47)],'#f1bb73',ink,1.35);
    for(const a of [-20,20]){
      line(q(a,31,0),q(a,31,47),'#8f5232',6);line(q(a,31,47),q(a,-31,47),'#a46236',6);
      line(q(a,31,42),q(a,31,40),'#f8ce83',2);
    }
    line(q(-31,31,34),q(31,31,34),ink,1.35);
    const [u,v]=q(0,31,31);
    box(u-6,v-6,12,13,3,'#ffd87b',ink);oval(u,v,2,3,ink);
    plane(P,47,()=>{
      box(x-11,z-12,22,23,4,'#fff1ba','#95653b');
      line([x,z+7],[x,z-7],ink,2);line([x-5,z-2],[x,z-7],ink,2);line([x+5,z-2],[x,z-7],ink,2);
    });
  }
  function tag(x,y,value,scale,bad=false) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    oval(0,2,10,10,'#7551244d');oval(0,0,10,10,bad?'#417672':'#fffbed',bad?'#fff9d8':'#9c6944',1.1);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=bad?'white':'#603e2e';ctx.font='bold 14px Arial';ctx.fillText(value,0,.8);
    ctx.restore();
  }
  function gauge(P,i,v,hint,scale,t) {
    const [x,y] = P(X(i)*164,Z(i)*164,-12);
    const bad=v<0,ok=v>0;
    const color=bad?'#ba422e':ok?'#287367':'#ae671f';
    const u=clamp(x+X(i)*27,-240+20*scale,240-20*scale);
    const z=clamp(y+Z(i)*16+(bad?2*sin(t*6):0),-204+16*scale,211-16*scale);
    line([x,y],[u,z],'#fff7e5',4);line([x,y],[u,z],color,1.8);
    oval(x,y,4,4,color,'#fff8db',1.3);
    ctx.save();ctx.translate(u,z);ctx.scale(scale,scale);
    box(-18,-12,36,29,10,'#69412624');
    box(-18,-14,36,29,10,bad?color:'#fffdf1',hint?'#eaae3b':color,hint?2.8:1.45);
    ctx.fillStyle=bad?'#fffcf0':color;
    ctx.font='bold 15.4px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText((ok?'+':'')+v,0,-1.5);
    ctx.beginPath();ctx.moveTo(-9,9);
    for(let a=-9;a<9;a+=6)ctx.quadraticCurveTo(a+3,5,a+6,9);
    pen(bad?'#fff1cb':color,1.5);
    ctx.restore();
  }
  function build(canvas) {
    const pond=texture(528,400,2,pool),deck=texture(350,350,3,timber);
    const rendered=canvas.getContext('2d');
    let width,height,unit,ratio,centers=[],occupants=[];
    function resize() {
      width=canvas.clientWidth;height=canvas.clientHeight;
      unit=min(width/490,height/438);
      ratio=min(2.6,window.devicePixelRatio||1);
      canvas.width=Math.round(width*ratio);
      canvas.height=Math.round(height*ratio);
    }
    function screen(x,y) { return [width*.5+x*unit,height*.5+y*unit]; }
    function hit(x,y,drop=false) {
      const px=(x-width*.5)/unit,py=(y-height*.5)/unit;
      let best=1, index=-1;
      function test(cx,cy,i,rx,ry) {
        const r=Math.hypot((px-cx)/rx,(py-cy)/ry);
        if (r<best) {best=r;index=i;}
      }
      if (!drop) for(const [u,v,i] of occupants) test(u,v,i,38,31);
      for(const [i,[u,v]] of centers.entries())test(u,v,i,54,43);
      if(index===-1&&drop)for(const [u,v,i] of occupants)test(u,v,i,42,40);
      return index;
    }
    function render(o) {
      if (!width||!height)return;
      const {time:t,board,values,selected,target,tip,keyboard,motion,travel,pose,jump,fail,cover}=o;
      const P=project(pose,t,motion,travel);
      const scale=clamp(1.04/unit,.95,1.45);
      centers=seats.map(i=>P(X(i)*99,Z(i)*99,0));occupants=[];
      ctx=rendered;
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
      ctx.lineCap=ctx.lineJoin='round';
      ctx.translate(width/2,height/2);ctx.scale(unit,unit);
      water(pond,t,travel);
      hull(P,t);
      plane(P,0,()=>{
        ctx.drawImage(deck,-175,-175,350,350);
        for(const i of seats) {
          const x=X(i)*99,z=Z(i)*99;
          const hot=target===i,chosen=selected && selected===board[i],hint=i===tip;
          if (i===keyboard||hot||chosen||hint) {
            const edge=hint?'#b67111':hot||chosen?'#23796b':'#506999';
            box(x-42,z-42,84,84,22,hint?'#ffdb6b':'#b3dbc0',edge,3.4);
            ctx.setLineDash([4,5]);box(x-36,z-36,72,72,20,null,'#fff9d8',2);ctx.setLineDash([]);
            if((hint||hot)&&board[i]==='.'){
              const mark=hint?'#925b1e':'#fffde0';
              oval(x,z+5,10,8,mark);
              for(let k=-1;k<=1;k++)oval(x+10*k,z-8+3*Math.abs(k),3.65,4.25,mark);
            }
          }else if(selected && board[i]==='.')box(x-35,z-35,70,70,18,'#fff6c73a','#a5914c',1.65);
        }
        for (const i of seats) if (board[i]!=='.') {
          const x=X(i)*99,z=Z(i)*99;
          shade(x+6,z+4,49,42,'#7f46253c');shade(x,z+1,34,23,'#6f442869');
        }
      });
      for (const i of corners) {
        const [x,y]=P(X(i)*150,Z(i)*150,2);
        oval(x,y,6,4.8,'#85512e',ink);oval(x,y-3,5.4,4,'#e6b061',ink);
        line([x-2,y-4],[x+1,y-5],'#ffefb8',1.3);
      }
      flag(P,t);
      const axis=P(0,0,70), base=P(0,0);
      const roll=Math.atan2(axis[0]-base[0],base[1]-axis[1])*.68;
      const tags=[];
      for (const i of seats.slice().sort((a,b)=>centers[a][3]-centers[b][3])) {
        const id=board[i];if (id==='.')continue;
        const chosen=selected===id, loaded=id==='x';
        let [x,y]=centers[i], lift=chosen?6:0;
        if(jump && jump.from[id]!==undefined){
          const old=jump.from[id];
          const a=jump.port?[-226,65]:old<0?[197,155]:centers[old];
          const p=jump.p;
          x=a[0]+(x-a[0])*p;y=a[1]+(y-a[1])*p;
          lift+=40*sin(PI*p);
        }
        // Keep faces readable on the downhill side when two seats overlap.
        const behind=i>=3 && board[i-3]!=='.';
        const gap=behind ? Math.hypot(x-centers[i-3][0],y-centers[i-3][1]) : 100;
        const size=(90*Puppets.sizes[id]||83)*clamp((gap+13)/83,.77,1);
        let exit=0;
        if(o.depart?.includes(id)){
          const order=o.depart.indexOf(id);
          exit=clamp((o.progress-.62-.025*order)/.26,0,1);
          lift+=sin(exit*PI)*47;
          x+=(262-x)*exit*exit;
          y+=(order*28+28-y)*exit;
          ctx.globalAlpha=1-exit*exit;
        }
        const blink=((t*1.6+i*2.01)%6)<.18 && motion;
        if (loaded)crate(P,i);
        else Puppets.draw(ctx,id,x,y-lift,size,{
          roll:roll+(chosen?.04*sin(t*6):0)+sin(PI*exit)*.31,
          bob:1.45*sin(t*2.6+i)*motion-2*travel, nod:(motion*.046*sin(t*1.45+i)+.06*X(i))*(chosen?2:1),
          blink,mood:fail?2:travel>.47?1:0
        });
        occupants.push([x,y-size*.37,i]);
        ctx.globalAlpha=1;
        if(!cover&&!travel)tags.push([x+24,y-lift-1,weights[id],scale,chosen]);
      }
      if(!cover && !travel && (o.waveX || o.waveZ)) {
        const dx=o.waveX, dz=o.waveZ;
        const arrow=(x,y,angle,n)=>{
          ctx.save();ctx.translate(x,y);ctx.rotate(angle);
          for(let j=0;j<Math.abs(n);j++){
            const u=(j-(Math.abs(n)-1)/2)*12+2*sin(t*3);
            for(const [color,w] of [['#fffde8',5.8],['#337c88',3.2]]) {
              line([u-5,-7],[u+2,0],color,w);line([u-5,7],[u+2,0],color,w);
            }
          }
          ctx.restore();
        };
        if(dx)arrow(-208*Math.sign(dx),18,dx>0?.16:PI+.16,dx);
        if(dz)arrow(0,dz>0?-181:185,dz>0?PI*.56:-PI*.44,dz);
      }
      for(const tagInfo of tags)tag(...tagInfo);
      if(!cover&&!travel)for(const [n,i] of corners.entries())gauge(P,i,values.heights[n],target>=0,scale,t);
      if(fail&&motion)for(let n=0;n<4;n++)if(values.heights[n]<0) {
        const i=corners[n],a=P(X(i)*145,Z(i)*155);
        for(let j=0;j<13;j++){
          const p=(t*1.8+j*.239)%1;
          oval(a[0]+(j-6)*8*p,a[1]-48*sin(p*PI)+24*p,2+3*p,3+4*p,'#95d4cc','#fffce7');
        }
      }
    }
    return {resize,render,hit,location:i=>screen(...centers[i])};
  }
  window.FerryScene={build,paper};
})();
