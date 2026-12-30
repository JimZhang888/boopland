const Painter = (() => {
  'use strict';
  const sheet=new Image();
  sheet.src='team.webp';
  const sprites=[[158,3,311,328],[780,3,313,328],[139,336,334,340],[779,336,334,340],
    [11,690,603,310],[641,690,594,310],[15,1020,593,224],[624,1080,624,130]];
  const tau=Math.PI*2;
  const board=document.querySelector('#floor canvas'), ctx=board.getContext('2d');
  const bg=document.createElement('canvas'), paper=document.createElement('canvas');
  paper.width=paper.height=160;
  let seed=428;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const grain=paper.getContext('2d');
  for(let i=0;i<8200;i++) {
    grain.fillStyle=i%3?'#80531b09':'#ffffff38';
    grain.fillRect(rand()*160,rand()*160,rand()*2,.8);
  }
  document.body.style.setProperty('--grain','url('+paper.toDataURL()+')');
  let c=ctx,scale,cache='';
  function size(){
    const f=board.parentElement;
    const w=Math.floor(Math.min(f.clientWidth,.8*f.clientHeight));
    board.style.width=w+'px';board.style.height=w*1.25+'px';
    scale=Math.min(window.devicePixelRatio||1,2.75)*w/400;
    board.width=bg.width=Math.round(400*scale);board.height=bg.height=Math.round(500*scale);
    cache='';
  }
  function line(points,col,width=1){
    c.beginPath();c.moveTo(...points[0]);
    for(let j=1;j<points.length;j++) c.lineTo(...points[j]);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  function box(x,y,w,h,r,fill,stroke,lw=1) {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  }
  function oval(x,y,w,h,fill,stroke,lw=1) {
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  }
  function pin(x,y,r=2.3){
    oval(x,y,r,r,'#efca86','#8f6748',.8);
    line([[x-.7*r,y+.45*r],[x+.6*r,y-.38*r]],'#a87a54',.8);
  }
  function wood(){
    box(0,0,400,500,10,'#f2daaf','#ac855b',1.5);
    c.save();box(7,7,386,486,5,'#fff3da','#9d7349',1.5);c.clip();
    for(let j=0;j<12;j++){
      const y=j*42+6;
      let x=-145+rand()*144;
      while(x<398){
        const w=140+rand()*82;
        box(x,y,w,42,1.5,['#fff5e3','#fff3de','#fff1db','#fef1dd'][Math.floor(rand()*4)],'#e8d3b4',.8);
        for(let i=0;i<6;i++){
          let a=x+rand()*(w-40),b=y+3+rand()*36;
          c.strokeStyle='#bc815a1e';c.lineWidth=.5+rand()*.6;
          c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+16,b+rand()*3-1.5,a+26+rand()*12,b);c.stroke();
          if(i===3&&rand()<.48)oval(a+16,b,3.5,1,'#b4724321');
        }
        x+=w;
      }
    }
    c.restore();
    box(3.3,3,393,494,8,null,'#d0a571',.8);
    for(const x of [5,395])for(const y of [5,495])pin(x,y,2);
  }
  function ice([x,y,r,b]){
    c.save();
    box(x,y,r-x,b-y,8,'#d7eef2ed','#8ebcc7',1.6);c.clip();
    for(let i=x-(b-y);i<r;i+=52) {
      line([[i,b],[i+b-y,y]],'#ffffff76',13);
      line([[i+12,b],[i+b-y+12,y]],'#ffffff84',3);
    }
    for(let j=y+25;j<b;j+=69)for(let i=x+27;i<r;i+=80){
      c.save();c.translate(i,j);
      for(let k=0;k<6;k++){
        c.rotate(tau/6);
        line([[-3,-8],[0,-5],[3,-8]],'#8abac8',1.3);
        line([[0,0],[0,-10]],'#8abac8',1.3);
      } c.restore();
    } c.restore();
  }
  function wall([x,y,r,b],gate=false){
    const w=r-x,h=b-y;
    box(x,y+3,w,h,4,'#7d54252b');
    box(x,y,w,h,4,gate?'#c67542':'#a8835e','#866546',1.3);
    box(x+.5,y+.5,w-1,h-4,3,gate?'#fbcb83':'#e7d5af','#7d6247',1);
    c.save();box(x+2,y+1.5,w-4,h-6,2,gate?'#ffdf98':'#b5c6aa','#f9f2cd',1.4);c.clip();
    if(gate) {
      for(let i=x-h;i<r;i+=16) line([[i,b],[i+h,y]],'#c7613a',7);
    } else {
      const tall=h>w;
      for(let i=0;i<Math.max(w,h);i+=44+rand()*12) {
        const a=tall?x:x+i,d=tall?y+i:y;
        const end=tall?[r,d+rand()*1.3]:[a+rand()*1.3,b];
        line([[a,d],end],'#7d926e80',1.1);
        line([[a+1,d+1],[end[0]+1,end[1]+1]],'#fffce692');
      }
      for(let i=0;i<w*h/120;i++){
        const a=x+rand()*w,d=y+rand()*h;
        line([[a,d],[a+3+rand()*7,d-3]],'#7788683b',.8);
      }
    } c.restore();
    if(w>15&&h>15){
      for(const [a,d] of [[x+7,y+6],[r-7,b-9]]){
        pin(a,d);
        if(w>25&&h>24)pin(a===x+7?r-7:x+7,d);
      }
    }
  }
  function rug(room,q){
    const w=room.w+10,h=room.h+10;
    c.save();c.translate(q.x,q.y);c.rotate(q.a);
    for(let i=-h+6;i<=h-5;i+=4)for(const side of [-1,1]){
      line([[w*side,i],[(w+5+rand()*2)*side,i+rand()*2-1]],'#a28c5f',2);
      line([[w*side,i-1],[(w+5)*side,i-1]],'#fff2c6',1.3);
    }
    box(-w,-h+2,w*2,h*2,7,'#95865460');
    box(-w,-h,w*2,h*2,7,'#96b478','#63764e',1.5);
    for(let i=-w+3;i<=w-3;i+=3)line([[i,-h+3],[i,h-3]],'#54734324',.85);
    c.setLineDash([4,4]);box(-w+4,-h+4,w*2-8,h*2-8,6,null,'#fff9db',1.6);
    c.setLineDash([]);
    const mask=document.createElement('canvas');mask.width=300;mask.height=144;
    const ink=mask.getContext('2d');
    ink.drawImage(sheet,...sprites[room.type+4],0,0,300,144);
    ink.globalCompositeOperation='source-in';
    ink.fillStyle='#fff4ce';ink.fillRect(0,0,300,144);
    ink.globalCompositeOperation="source-atop";ink.globalAlpha=.15;ink.drawImage(sheet,...sprites[room.type+4],0,0,300,144);
    c.drawImage(mask,-room.w*.8,-room.h*.78,room.w*1.6,room.h*1.56);
    c.restore();
  }
  function stairs([x,y]){
    c.save(); c.translate(x,y);
    oval(0,0,44,44,'#e4b371','#875930',1.5);
    for(let i=0;i<12;i++){
      c.rotate(tau/12);c.beginPath();c.moveTo(0,0);c.arc(0,0,41,0,tau/12);c.closePath();
      c.fillStyle='hsl(34 70% '+(62+2.5*i)+'%)';c.fill();
      line([[0,0],[41,0]],'#ac753e',1.25);
    }
    oval(0,0,13,13,'#fff6df','#956033',1.4);
    c.beginPath();c.arc(0,0,26,2.3,6.22);c.strokeStyle='#ac512d';c.lineWidth=4;c.stroke();
    line([[18,-8],[26,0],[32,-10]],'#ac512d',4);
    c.restore();
  }
  function lift(x,y,a,room){
    c.save();c.translate(x,y);c.rotate(a*Movers.rad);
    const w=room.w+11,h=room.h+12;
    box(-w,-h,w*2,h*2,6,'#adcbd7','#566e84',2);
    for(let j=-w+5;j<w-3;j+=7)line([[j,h-3],[j,-h+3]],'#749cb0',.9);
    c.setLineDash([5,4]);box(-w+5,-h+5,w*2-10,h*2-10,5,null,'#fffdf3',2);
    c.restore();
    oval(x,y,17,17,'#4e7793','#fffcde',1.6);
    for(const k of [0,7])line([[x-8,y+1+k],[x,y-6+k],[x+8,y+1+k]],'#fffdf5',2.6);
  }
  function background(room,p){
    seed=301;
    c=bg.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.lineJoin='round';c.lineCap='round';
    wood();room.ice.forEach(ice);
    if(!room.upper||p.lifted)rug(room,room.goal);
    if(room.lift&&!p.lifted) {
      const [x,y,u,v,a]=room.lift;lift(x,y,a,room);
      if(!room.upper)lift(u,v,a,room);
    }
    if(Movers.hasStairs(room,p)&&!p.turned)stairs(room.stairs);
    const walls=Movers.obstacles(room,p);
    walls.forEach((w,i)=>wall(w,Movers.hasStairs(room,p)&&!p.turned&&i===walls.length-1));
    c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(1,1,398,498);c=ctx;
  }
  function hint(room,p) {
    const ix=room.path.findIndex(q=>q.via==='lift');
    const path=room.lift?(p.lifted?room.path.slice(ix):room.path.slice(0,ix)):room.path;
    c.save();c.setLineDash([4,6]);
    line(path.map(q=>[q.x,q.y]),'#965336',2.8);
    c.setLineDash([]);
    path.forEach((q,i)=>{
      if(i===path.length-1||Movers.dist(q,path[i+1])<1)return;
      c.save();c.translate(q.x,q.y);c.rotate(q.a);
      box(-18,-4,36,8,4,'#f5b161','#965336',1.8);
      oval(0,0,2,2,'#fffdf3');c.restore();
    });
    c.restore();
  }
  function turnGuide(room,p,pulse) {
    const start=room.path.findLastIndex((q,i)=>i<room.path.length-1 && Movers.dist(q,p)<19 &&
      Movers.dist(q,room.path[i+1])<1 && !room.path[i+1].via);
    if(start<0)return;
    const angle=Movers.axis(p.a,room.path[start+1].a);
    if(Math.abs(angle)<.28)return;
    c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,Math.sign(angle));
    const col='#aa552c',d=room.d;
    for(let j=0;j<2;j++){
      c.rotate(Math.PI);
      const end=Math.min(Math.abs(angle)+.15,1.25)+pulse*.035;
      if(end<.56)continue;
      c.beginPath();c.arc(0,0,d,.46,end);
      c.strokeStyle='#fff7dc';c.lineWidth=5;c.stroke();
      c.strokeStyle=col;c.lineWidth=2.5;c.stroke();
      c.save();c.rotate(end);line([[d-5,-6],[d,0],[d+5,-6]],col,2.5);c.restore();
    }
    c.restore();
  }
  function team(room,p,walk,ouch,rotation=false){
    c.save();c.translate(p.x,p.y);c.rotate(p.a);
    const flip=Math.cos(p.a)<-.00001?-1:1;
    c.scale(1,flip);
    if(rotation) {
      c.setLineDash([3,6]);oval(0,0,room.d,room.d,null,'#9d4d2a',1.7);c.setLineDash([]);
      for(let i=0;i<8;i++){
        c.rotate(tau/8);
        line([[room.d-3,0],[room.d+3,0]],'#905437',1.6);
      }
    }
    box(-room.w-1,-room.h+5,room.w*2+2,room.h*2,10,'#80512231');
    c.restore();
    c.save();c.translate(p.x,p.y);
    const co=Math.cos(p.a),si=Math.sin(p.a);
    function penguin(i){
      const k=i?1:-1,x=k*room.d*co,y=k*room.d*si;
      oval(x,y+16,17,6,'#72401731');
      c.save();c.translate(x+k*ouch*3*co,y+walk*k*1.9-ouch*3);
      if(co<-.02)c.scale(-1,1);
      c.rotate((walk*.09+ouch*.29)*k+si*.19);
      c.drawImage(sheet,...sprites[i+(ouch>0?2:0)],-21,-24,42,46);
      if(ouch>0){
        for(let j=0;j<3;j++){
          const a=-2.4+j*.76;
          line([[Math.cos(a)*26,Math.sin(a)*26],[Math.cos(a)*32,Math.sin(a)*32]],'#ce632d',2.6);
        }
      }
      c.restore();
    }
    const front=si>.42?1:si<-.42?0:-1;
    for(let i=0;i<2;i++)if(i!==front)penguin(i);
    c.save();c.rotate(p.a+ouch*.05);c.scale(1,flip);
    c.drawImage(sheet,...sprites[4+room.type],-room.w-1,-room.h-1,room.w*2+2,room.h*2+2);
    c.restore();
    if(front!==-1)penguin(front);
    if(rotation)pin(0,0,4);
    c.restore();
  }
  function star(x,y,r,col){
    c.beginPath();c.moveTo(x,y-r);
    for(let i=1;i<=8;i++){
      const angle=i*tau/8,k=i%2?.31:1;
      c.lineTo(x+Math.sin(angle)*r*k,y-Math.cos(angle)*r*k);
    }
    c.fillStyle=col;c.fill();
  }
  function render(index,room,p,fx) {
    const key=[index,p.turned,p.lifted].join();
    if(key!==cache){background(room,p);cache=key}
    c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);
    c.setTransform(scale,0,0,scale,0,0);c.lineCap='round';c.lineJoin='round';
    if(fx.hint)hint(room,p);
    if((fx.hint||index===1)&&!fx.rotation)turnGuide(room,p,fx.pulse);
    if(fx.guide&&!fx.hint){
      const a=fx.pulse;
      for(let i=0;i<3;i++){
        const y=281-i*21+a*3;
        line([[190,y],[200,y-7],[210,y]],'#809055',3);
      }
    }
    if(!room.upper||p.lifted){
      const g=room.goal;
      for(let k of [-1,1]) {
        const x=g.x+k*(Math.cos(g.a)*room.w-Math.sin(g.a)*room.h);
        const y=g.y+k*(Math.sin(g.a)*room.w+Math.cos(g.a)*room.h);
        star(x,y,6+k*fx.pulse*2,'#fff8c7');
      }
    }
    if(fx.near){
      c.save();c.translate(p.x,p.y);c.rotate(p.a);
      box(-room.w-7,-room.h-6,room.w*2+14,room.h*2+12,9,null,fx.near===1?'#458255':'#c27728',3);
      c.restore();
    }
    if(fx.turn!=null)p={...p,a:p.a-(1-fx.turn)*Math.PI/2};
    if(fx.rise!=null)c.globalAlpha=fx.rise;
    if(fx.pinned){
      const pin=Movers.foot(room,p,fx.pinned);
      c.save();c.translate(pin.x,pin.y);
      oval(0,0,26,26,'#fef1c8','#417e74',3);
      c.setLineDash([5,7]);
      const start=p.a+(fx.pinned===1?Math.PI:0);
      c.beginPath();c.arc(0,0,room.d*2,start-.84,start+.84);c.strokeStyle='#326957';c.lineWidth=2;c.stroke();
      c.restore()
    }
    team(room,p,fx.walk,fx.ouch,!fx.pinned&&fx.rotation);
    c.globalAlpha=1;
    if(fx.spark>0){
      for(let j=0;j<14;j++){
        const a=j*tau/14;
        star(p.x+Math.cos(a)*(room.d+40*fx.spark),p.y+Math.sin(a)*(36+44*fx.spark),7*(1-fx.spark),['#df8d38','#729b6a','#c65d40'][j%3]);
      }
    }
  }
  function sample(el,room,full=false,ouch=false){
    c=el.getContext('2d');
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,el.width,el.height);
    const k=Math.min(el.width/(full?room.d*2+60:room.w*2+8),el.height/(full?86:room.h*2+4));
    c.translate(el.width/2,el.height/2);c.scale(k,k);
    if(full)team(room,{x:0,y:0,a:0},0,ouch?1:0);
    else c.drawImage(sheet,...sprites[4+room.type],-room.w,-room.h,room.w*2,room.h*2);
    c=ctx;
  }
  return {size,render,sample,ready:sheet.decode()};
})();
