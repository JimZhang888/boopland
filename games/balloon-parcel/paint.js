'use strict';
const PostArt=(()=>{
  const A=AirMail, canvas=document.querySelector('canvas'), g=canvas.getContext('2d');
  const names='red gold mint cake flowers glass pad flag star bakery shutters blue'.split(' ');
  const sprites={}, loads=names.map(name=>{
    const img=sprites[name]=new Image();
    img.src='assets/'+name+'.webp';
    const ready=img.decode();
    window.BooplandLoader?.waitFor(ready);
    return ready;
  });
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const colors=['red','mint','gold','red'], buildings=names.slice(-3);
  let ropes=[],bits=[],loose=[],pulse=0;
  const {sin,cos,PI}=Math;
  function addBalloon(i,scale=0){
    ropes.push({i,a:0,da:0,len:35,v:0,scale});
  }
  function reset(){
    ropes=[];bits=[];loose=[];pulse=0;
    addBalloon(0,1);addBalloon(1,1);
    ropes[0].a=-.53;ropes[1].a=.53;
  }
  function point(s){
    // The rig leans inwards at the map edge so all balloon counts stay legible.
    const x=A.clamp(s.x+54*sin(s.angle),52,568);
    return {x,y:s.y-33-53*cos(s.angle)};
  }
  function pos(b,p){
    const dx=A.clamp(b.len*sin(b.a),25-p.x,595-p.x);
    return {x:p.x+dx,y:p.y-Math.sqrt(Math.max(0,b.len*b.len-dx*dx))};
  }
  function burst(x,y,kind,n=10){
    if(reduce.matches)return;
    for(let i=0;i<n;i++)bits.push({x,y,kind,t:i*.009,dx:110*sin(i*4.1),dy:-138+Math.sin(i*5)*80});
  }
  function change(s,d){
    if(d>0)addBalloon(s.n-1,reduce.matches?1:0);
    else{
      const b=ropes.pop();
      if(!reduce.matches)loose.push({...pos(b,point(s)),i:b.i,t:0,v:s.vx*.5});
    }
    pulse=.25;
  }
  // Each tether has a constrained length and its own angular spring. The
  // changing fan and the knot follow the same physics clock as the parcel.
  const fan=[[],[0],[-.53,.53],[-.92,.92,0],[-1.16,1.16,-.37,.37]];
  function tick(s,dt,clock,idle=false){
    const air=A.wind(s.l,s.y),turb=A.heat(s.l,s.x);
    for(const b of ropes){
      const i=b.i, a=fan[ropes.length][i];
      const gust=(idle||reduce.matches?0:(air*s.l.cargo.wind-s.vx)*.0026);
      const wave=reduce.matches?0:sin(clock*2.3+i*1.5)*.082+sin(clock*4+i*2.1)*.026;
      b.da+=((a+wave+gust+s.angle*.35-b.a)*63-b.da*10)*dt;
      b.a=A.clamp(b.a+dt*b.da,-1.43,1.43);
      const length=(ropes.length>2?44:35)+Math.min(4,turb*.04)+wave*18;
      b.v+=((length-b.len)*81-b.v*12)*dt;
      b.len=A.clamp(b.len+dt*b.v,29,52);
      b.scale=Math.min(1,b.scale+dt*6);
    }
    effects(dt);
  }
  function effects(dt){
    pulse=Math.max(0,pulse-dt);
    for(const b of loose){b.t+=dt;b.x+=dt*b.v;b.y-=dt*(140+b.t*200);}
    for(const b of bits){b.t+=dt;b.x+=b.dx*dt;b.y+=b.dy*dt;b.dy+=dt*370;}
    loose=loose.filter(b=>b.t<.9&&b.y>0);
    bits=bits.filter(b=>b.t<.85);
  }
  function line(x,y,x2,y2,col,w=1,bow=0){
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);
    g.quadraticCurveTo((x+x2)*.5+bow,(y+y2)*.5+Math.abs(bow)*.4,x2,y2);g.stroke();
  }
  function dot(x,y,r,col,ry=r){
    g.beginPath();g.ellipse(x,y,r,ry,0,0,2*PI);g.fillStyle=col;g.fill();
  }
  function sprite(name,x,y,w,h=w){
    g.drawImage(sprites[name],x-w/2,y-h/2,w,h);
  }
  function courier(s,t){
    const p=point(s), tilt=s.angle*.46+(reduce.matches?0:sin(t*3)*.02);
    for(const b of loose){
      g.globalAlpha=Math.max(0,.85-b.t);
      line(b.x,b.y,b.x-7,b.y+29,'#8f7353',1.4,5);
      sprite(colors[b.i],b.x,b.y-23,39,48);
    }
    g.globalAlpha=1;
    for(const b of ropes){
      const end=pos(b,p);
      line(p.x,p.y,end.x,end.y,'#836441',1.7,sin(t*3+b.i)*1.7);
    }
    for(const b of ropes){
      const end=pos(b,p);
      g.save();g.translate(end.x,end.y);g.rotate(b.a*.24);
      g.scale(b.scale,b.scale);
      sprite(colors[b.i],0,-24,41,51);g.restore();
    }
    if(s.n){
      for(const sign of [-1,1])
        line(s.x+sign*19,s.y-29,p.x,p.y,'#926440',2.1,sign*5);
      dot(p.x,p.y,3.4,'#a67845');
    }
    if(s.boost){
      const sign=-s.thrust;
      g.save();g.translate(s.x+26*sign,s.y-31);g.scale(sign,1);
      const length=37+11*sin(t*9);
      for(let i=-1;i<=1;i++){
        line(0,6*i,length-6*Math.abs(i),14*i,'#fffdf3',8,i*3);
        line(0,6*i,length-6*Math.abs(i),14*i,'#428689',3.2,i*3)
      }
      dot(2,0,7,'#65472b',11);dot(2,0,4,'#f4ba58',8);
      g.restore();
    }
    g.save();g.translate(s.x,s.y);g.rotate(tilt);
    sprite(s.l.cargo.name,Math.max(-4,28-s.x),-35,56,71);g.restore();
    if(pulse>0&&!reduce.matches){
      g.globalAlpha=pulse*3;
      for(const i of [-1,1]) line(s.x+29*i,s.y-19,s.x+i*(42-pulse*28),s.y-26,'#ce703f',3);
      g.globalAlpha=1;
    }
  }
  function arrow(x,y,d,col,up=false){
    g.save();g.translate(x,y);if(up)g.rotate(-PI*.5);
    g.scale(Math.sign(d),1);
    const len=Math.abs(d)*.22+10;
    line(-len,y*0,6,0,col,2.4,-1);
    line(0,-6,7,0,col,2.6);line(0,6,7,0,col,2.6);g.restore();
  }
  function currents(l,t){
    const levels=[0,288,394,550];
    l.winds.forEach((v,i)=>{
      const y=levels[i],h=levels[i+1]-y;
      g.fillStyle=v<0?'#e8a08722':['#a2d9d826','#99d4c313','#edbc7220'][i];
      g.fillRect(0,y,620,h);
      if(i){
        g.setLineDash([5,9]);line(0,y,620,y,'#8a967e69',1.35);g.setLineDash([]);
      }
      const spacing=145, color=v<0?'#ae5949b0':'#588b8399';
      for(let k=-1;k<=5;k++){
        const x=spacing*k+(t*v*.53%spacing)+i*43;
        arrow(x,y+h*(i?.5:.73),v,color);
        if(Math.abs(v)>=75)arrow(x-19*Math.sign(v),y+h*(i?.5:.73)+10,v*.51,color);
      }
    });
    for(const [x,w] of l.vents){
      const grad=g.createLinearGradient(0,150,0,550);
      grad.addColorStop(0,'#f1923500');grad.addColorStop(1,'#f3a84b63');
      g.fillStyle=grad;g.fillRect(x-w/2,130,w,430);
      for(let i=0;i<6;i++){
        const y=524-((t*72+64*i)%384);
        g.globalAlpha=Math.min(1,(y-140)/90);
        arrow(x+sin(y*.04)*9,y,60,'#ca6a32cc',true);
      }
      g.globalAlpha=1;
      for(let i=-2;i<=2;i++) line(x+i*11,520,x+i*11+1,508,'#a1532f',3,3);
    }
  }
  function terrain(l,t){
    for(let i=0;i<l.roofs.length;i++){
      const [x,y,w]=l.roofs[i];
      const asset=sprites[buildings[(i+l.index)%3]];
      g.drawImage(asset,x-w/2,y,w,Math.max(w*3.2,552-y));
    }
    const x=l.x,y=l.goal,w=l.w;
    g.drawImage(sprites.shutters,x-w/2,y+8,w,w*3.1);
    sprite('flag',x+w/2-17,y-28,48,55);
    sprite('pad',x,y+3,w,39);
    // Brackets outline the exact three-star centre zone.
    const z=l.precision;
    for(let i of [-1,1]){
      line(x+i*z,y-19,x+i*z,y-6,'#476f42',3);
      line(x+i*z,y-19,x+i*(z-8),y-19,'#476f42',3);
    }
    // Keep the painted ivory star on the cushion unobstructed.
    line(0,532,620,532,'#b48b684f',1.5);
  }
  function letter(x,y,t){
    g.save();g.translate(x,y);g.rotate(-.12);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);g.rotate(sin(t*7)*.16);
      for(let k=0;k<3;k++){
        line(13,k*4-1,27-k*4,k*6-8,'#b99059',6,1);
        line(13,k*4-1,27-k*4,k*6-8,'#fffaf0',3.5,1);
      }
      g.restore();
    }
    g.beginPath();g.roundRect(-17,-12,34,25,3);g.fillStyle='#fff9df';g.fill();
    g.strokeStyle='#a36b34';g.lineWidth=2;g.stroke();
    line(-16,-10,0,1,'#b78954',2);line(0,1,16,-10,'#b78954',2);
    dot(0,1,4.8,'#de6143');dot(-1,0,1.6,'#f9b07e');
    g.restore();
  }
  function forecast(s){
    const q={...s};
    for(let i=1;i<=360&&!q.result;i++){
      A.step(q);
      if(i%15===0)dot(q.x,q.y,2.6,i<190?'#4e6c61bb':'#4e6c6166');
    }
    if(!q.result||q.result==='drift')return;
    const ok=q.stars&&q.soft;
    const col=ok?'#44754b':'#ba5335';
    dot(q.x,q.y-2,10,col);
    if(ok){
      line(q.x-5,q.y-2,q.x-1,q.y+2,'#fff',2.5);
      line(q.x-1,q.y+2,q.x+5,q.y-6,'#fff',2.5);
    }else{
      line(q.x,q.y-7,q.x,q.y-2,'white',2.6);
      dot(q.x,q.y+3,1.5,'white');
    }
  }
  function render(s,t,live){
    if(reduce.matches)t=0;
    const l=s.l;
    g.setTransform(canvas.width/620,0,0,canvas.height/550,0,0);
    g.clearRect(0,0,620,550);g.lineCap='round';g.lineJoin='round';
    currents(l,t); terrain(l,t);
    if(!s.letter)letter(...l.letter,t);
    if(live)forecast(s);
    let surface=A.floor;
    for(const [x,y,w] of l.roofs) if(Math.abs(x-s.x)<w/2)surface=y;
    if(Math.abs(s.x-l.x)<=l.w/2)surface=l.goal;
    if(surface>=s.y){
      g.setLineDash([4,7]);line(s.x,s.y,s.x,surface,'#81593980',1.6);g.setLineDash([]);
      dot(s.x,surface,17,'#6f4b3855',4);
    }
    courier(s,t);
    for(const b of bits){
      g.globalAlpha=Math.max(0,1-b.t/.85);
      if(b.kind==='star')sprite('star',b.x,b.y,13,12);
      else dot(b.x,b.y,4,'#cc6541');
    }
    g.globalAlpha=1;
  }
  function size(){
    const scale=Math.min(2.25,devicePixelRatio||1)*canvas.clientWidth/620;
    canvas.width=Math.round(620*scale);
    canvas.height=Math.round(550*scale);
  }
  return {reset,tick,render,size,burst,effects,change,ready:Promise.all(loads)};
})();
