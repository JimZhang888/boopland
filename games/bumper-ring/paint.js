'use strict';
function paperTable(canvas,atlas) {
  const ctx=canvas.getContext('2d'),{PI,cos,sin,hypot,min,max}=Math, tau=PI*2;
  const low=matchMedia('(prefers-reduced-motion: reduce)');
  const paint=['#c74427','#527796','#b8792b','#668555'];
  const palettes=[['#fff6dc','#d89b65'],['#f1f4dc','#849e77'],['#fff0d6','#d78e62'],['#ebf4f0','#75a3ad'],['#fff1e6','#c58875']];
  const paper=document.createElement('canvas');
  paper.width=paper.height=240;
  const brush=paper.getContext('2d');
  let seed=452;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647;}
  for(let i=0;i<16800;i++){
    brush.fillStyle=rand()>.3?'rgba(129,80,37,.048)':'rgba(255,255,255,.16)';
    brush.fillRect(rand()*240,rand()*240,rand()*2+.5,rand()+.25);
  }
  const grain=ctx.createPattern(paper,'repeat');
  let scale=1, shake=0, effects=[],trails=[],last=0;
  const tag=document.getElementById('tag');
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=min(2.5,devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    scale=min(canvas.width,canvas.height)/720;
    tag.style.top='min(84%, '+(h/2+min(w,h)*.337)+'px)';
    ctx.lineJoin=ctx.lineCap='round';
    ctx.imageSmoothingQuality='high';
  }
  function finish(fill,stroke,width){
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width||1;ctx.stroke();}
  }
  function circle(x,y,r,fill,stroke,w,ry=r){
    ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,tau);finish(fill,stroke,w);
  }
  function path(points,fill,stroke,w){
    ctx.beginPath();ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    if(fill)ctx.closePath();
    finish(fill,stroke,w);
  }
  function star(r,fill,line){
    const points=[];
    for(let i=0;i<10;i++){
      let angle=PI*i/5-PI/2,l=i%2?r*.51:r;
      points.push(l*cos(angle),l*sin(angle));
    }
    path(points,fill,line,1.7);
  }
  function rim(r,ink,width,offset=0){
    ctx.beginPath();
    for(let k=0;k<=180;k++){
      const a=k*tau/180,l=r+sin(a*9+offset)*.57+cos(a*35-offset)*.35;
      ctx.lineTo(cos(a)*l,sin(a)*l);
    }
    finish(null,ink,width);
  }
  function board(g,warning){
    const f=g.floor,r=f.r,[base,ink]=palettes[g.map];
    ctx.save();ctx.translate(f.x,f.y);
    for(let i=12;i>=1;i-=3)circle(-2,i,r+i*.46,'#71523509');
    circle(0,7,r,'#e0c79e','#a3825e',2);
    circle(0,4,r,'#fff6d9','#c5aa7c',1.2);
    const shade=ctx.createRadialGradient(0,-20,0,0,0,r+30);
    shade.addColorStop(0,'#fffbef');shade.addColorStop(.85,base);shade.addColorStop(1,ink);
    circle(0,0,r,shade);
    ctx.save();ctx.clip();
    ctx.translate(-f.x,-f.y);
    for(let i=-320;i<=320;i+=32){
      path([i,-320,i-1,320],null,'#91734d1c',1);
      path([-320,i,320,i+.6],null,'#91734d1c',1);
    }
    ctx.fillStyle=grain;ctx.fillRect(-340,-340,680,680);
    ctx.restore();
    ctx.save();
    const emblem=min(1,r/174);
    ctx.scale(emblem,emblem);
    ctx.globalAlpha=.42;
    circle(0,0,69,null,ink,1.7);
    ctx.setLineDash([9,6]);circle(0,0,61,null,ink,2.2);ctx.setLineDash([]);
    for(let side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      for(let i=0;i<3;i++)path([79,12*i-12,134-15*i,12*i-13],null,ink,3);
      ctx.restore();
    }
    star(43,ink,ink);star(30,base);
    ctx.restore();
    rim(r,'#967452',2.2);rim(r-3,'#fffcdf',3,3);
    rim(r-11,ink,12);
    ctx.setLineDash([15,20]);rim(r-11,'#fff8e8',10,3);ctx.setLineDash([]);
    rim(r-19,'#926d4b',1.4);
    if(r>65){
      ctx.setLineDash([5,7]);rim(r-26,ink,1.6);ctx.setLineDash([]);
    }
    if(f.warning){
      ctx.save();
      circle(0,0,r);ctx.clip();
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.moveTo(f.nx-f.x+f.nr,f.ny-f.y);
      ctx.arc(f.nx-f.x,f.ny-f.y,f.nr,0,tau);
      ctx.fillStyle='rgba(196,72,37,'+(low.matches?.23:.21+.07*sin(g.time*9))+')';ctx.fill('evenodd');
      ctx.setLineDash([10,7]);circle(f.nx-f.x,f.ny-f.y,f.nr,null,'#b0472a',4);ctx.setLineDash([]);
      ctx.restore();
    }
    if(warning){
      const me=g.cars[0],a=Math.atan2(me.y-f.y,me.x-f.x);
      ctx.beginPath();ctx.arc(0,0,r-10,a-.43,a+.43);finish(null,'#bd3b24',12);
      ctx.rotate(a);
      for(let i=-1;i<=1;i++){
        ctx.save();ctx.rotate(i*.17);
        path([r-20,0,r-7,-6,r-7,6],'#fff5cd');ctx.restore();
      }
    }
    ctx.restore();
  }
  function device(map,p){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a+PI);
    const r=p.r;
    if(map===3){
      circle(0,0,r,'#92c8d54d','#89b6bf',2);
      ctx.scale(r/80,r/80);
      for(let j=-1;j<=1;j++)path([-42+10*j,j*24+20,34+10*j,j*24-19],null,'#fffef3',6);
    } else if(map===2){
      circle(0,0,r,'#f3d284','#b77a3f',2);
      ctx.scale(r/42,r/42);
      for(const x of [-15,3])path([x-5,-23,x+15,0,x-5,23],null,'#fffbde',9);
    }else{
      circle(-1,5,r,'#a47553','#8d6846',2);
      circle(0,0,r,'#db8160','#865639',2);
      circle(0,0,r*.78,'#ffedba','#9d5a40',1.8);
      circle(0,0,r*.55,'#cb6b49','#a45735',1.5);
      circle(-r*.17,-r*.23,r*.2,'#ffb88b');
    }
    ctx.restore();
  }
  function car(c,g,ready,t){
    const me=c.id===0,dead=c.place>1,drop=dead?min(1,(g.time+(g.fade||0)-c.outTime)/.42):0;
    if(drop>=1||!atlas.naturalWidth)return;
    const dx=drop*c.vx*.138,dy=drop*c.vy*.138;
    ctx.save();ctx.translate(c.x+dx,c.y+dy+drop*drop*32);
    if(dead){ctx.scale(1-drop,1-drop);ctx.rotate(drop*2.5);ctx.globalAlpha=1-drop;}
    const ink=paint[c.id],v=hypot(c.vx,c.vy);
    if(c.dash){
      ctx.save();ctx.rotate(Math.atan2(c.vy,c.vx));
      for(let i=-1;i<=1;i++)path([-22,19*i,-100+19*Math.abs(i),24*i],null,'#d69a49ad',6);
      ctx.restore();
    }
    circle(0,14,42,'#65442617',null,0,31);
    circle(0,17,36,'#65442628',null,0,26);
    if(me){
      circle(0,0,47,'#fff8ea7f','#fffdf4',8);
      circle(0,0,47,null,ink,3);
    }
    if(c.charge>.01){
      ctx.beginPath();ctx.arc(0,0,me?48:43,-PI/2,tau*c.charge-PI/2);
      finish(null,c.charge===1?'#ef9e16':me?'#dc6a32':'#cd993d',me?8:4);
    }
    if(c.guard){
      ctx.save();ctx.rotate(Math.atan2(c.ay,c.ax));
      ctx.beginPath();ctx.arc(0,0,57,-.927,.927);finish(null,'#fffae8',13);
      ctx.beginPath();ctx.arc(0,0,57,-.927,.927);finish(null,'#277973',8);
      ctx.restore();
    }
    if(me && !ready && (c.ax||c.ay) && !c.stun&&!c.guard){
      ctx.save();ctx.rotate(Math.atan2(c.ay,c.ax));
      const full=c.charge===1;
      if(full) {
        ctx.setLineDash([7,9]);
        path([80,0,146,0],null,'#b7512cbb',3.5);ctx.setLineDash([]);
      }
      for(let k=0;k<=(full?1:0);k++){
        path([54,-15,76,0,54,15,59,0],full?'#ffa927':ink,'#fff9e7',2.5);
        ctx.translate(16,0);
      }
      ctx.restore();
    }
    const bob=low.matches?0:ready?sin(t*2.8+c.id)*2:min(1.4,v*.005)*sin(t*23);
    ctx.translate(0,bob);
    if(!low.matches){
      ctx.rotate(Ring.clamp(c.vx/1800,-.24,.24)+sin(c.hit*32)*c.hit*.75);
      ctx.scale(1+c.hit*.41,1-c.hit*.51);
    }
    // Contact circle is centred inside the rubber skirt. Ears sit above it.
    const sx=[36,648,36,648][c.id],sy=[33,21,640,610][c.id],h=[579,588,607,635][c.id];
    const w=ready?103:87,H=w*h/558;
    ctx.drawImage(atlas,sx,sy,558,h,-w/2,35-H,w,H);
    ctx.restore();
  }
  function feedback(events){
    for(const e of events){
      if(e.type==='dash')continue;
      if(e.player && e.power>240)shake=4;
      effects.push({...e,age:0});
    }
  }
  function draw(g,ready,stick,t){
    const dt=min(.045,t-last);last=t;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    const wobble=low.matches?0:shake;
    ctx.setTransform(scale,0,0,scale,canvas.width/2+sin(t*124)*wobble*scale,canvas.height/2+cos(t*120)*wobble*scale);
    shake=max(0,shake-dt*37);
    const me=g.cars[0],f=g.floor;
    const zoom=low.matches?1:1+.54*Ring.clamp((310-f.r)/195);
    ctx.scale(zoom,zoom);
    ctx.translate(-f.x*.67,-f.y*.67);
    board(g,!ready&&!me.place&&f.r-hypot(me.x-f.x,me.y-f.y)<70);
    ctx.save();
    circle(f.x,f.y,Math.max(1,f.r-19));ctx.clip();
    g.pads.forEach(p=>device(g.map,p));
    ctx.restore();
    if(!low.matches){
      for(const c of g.cars)if(!c.place&&hypot(c.vx,c.vy)>150){
        trails.push({x:c.x,y:c.y,a:Math.atan2(c.vy,c.vx),age:0});
      }
      trails=trails.filter(p=>(p.age+=dt)<.36);
      for(const p of trails){
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.globalAlpha=(.36-p.age)*.35;
        for(const y of [-22,22])path([-4,y,4,y],null,'#775639',3);
        ctx.restore();
      }
    }
    [...g.cars].sort((a,b)=>a.y-b.y).forEach(c=>car(c,g,ready,t));
    effects=effects.filter(e=>(e.age+=dt)<.34);
    for(const e of effects){
      const f=e.age/.34,out=e.type==='out',size=out?58:e.type==='side'?43:32;
      ctx.save();ctx.translate(e.x,e.y);ctx.globalAlpha=1-f;
      const r=size*(.42+f);
      if(out)circle(0,0,r,null,'#b9563d',4);
      else star(r,'#ffdb6e','#b86335');
      for(let k=0;k<7;k++){
        ctx.rotate(tau/7);
        path([r+8,0,r+19+(k%2)*9,0],null,k%2?'#d87832':'#b74930',5);
      }
      ctx.restore();
    }
    if(stick && !ready){
      ctx.setTransform(canvas.width/canvas.clientWidth,0,0,canvas.height/canvas.clientHeight,0,0);
      ctx.translate(stick.x,stick.y);
      ctx.globalAlpha=.48;
      circle(0,0,stick.range,'#fffff2aa','#74664b',1.5);
      circle(stick.dx,stick.dy,14,'#b85530','#823822',2);
      ctx.globalAlpha=1;
    }
  }
  function reset(){effects=[];trails=[];shake=0;}
  return {resize,draw,feedback,reset};
}
