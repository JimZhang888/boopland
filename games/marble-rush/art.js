(() => {
  'use strict';
  if(!window.MarbleRush)return; // shared loader owns startup failures
  const {W,H,FLOOR,DANGER,clamp}=MarbleRush;
  const board=document.getElementById('game'), buddy=document.getElementById('buddy');
  const base=board.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let c=base,particles=[],labels=[],ripples=[],pull=[],cache,aimPath,edges,spin=0,pop=0;
  const ink='#504331',colors=['#abc772','#eeab78','#8cc8d1','#ebbc5a','#e28369'];
  const glass=new Image();glass.src='glass.webp';
  window.BooplandLoader?.waitFor(glass.decode());
  function shape(p,fill,stroke,w=1){
    const path=typeof p==='string'?new Path2D(p):p;
    if(fill){c.fillStyle=fill;c.fill(path);}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(path);}
  }
  function oval(x,y,rx,ry,fill,stroke,w){
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);shape(p,fill,stroke,w);
  }
  function dot(x,y,r,fill,stroke,w){oval(x,y,r,r,fill,stroke,w);}
  function line(x,y,a,b,color,width=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function label(s,x,y,size,color=ink,width=490,font='"Segoe UI","Microsoft YaHei",sans-serif'){
    c.font='600 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y,width);
  }
  function sprite(i,x,y,r){
    const side=glass.naturalHeight;
    if(side)c.drawImage(glass,i*side,0,side,side,x-r,y-r,r*2,r*2);
    else dot(x,y,r,colors[i%5]);
  }
  function marble(x,y,r,warm){
    dot(x+.6,y+1.3,r,'#77633c38');
    if(!warm){sprite(5,x,y,r);return;}
    const grad=c.createRadialGradient(x-r*.32,y-r*.36,0,x,y,r);
    grad.addColorStop(0,'#fffce6');grad.addColorStop(.5,'#f9bc51');grad.addColorStop(1,'#b66232');
    dot(x,y,r,grad,'#995830',.8);dot(x-r*.3,y-r*.4,r*.22,'#fffdf5');
  }
  function otter(g,now,picture=buddy){
    c=picture.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,160,102);
    c.lineCap='round';c.lineJoin='round';
    const brown='#6c4934',fur='#c38657',cream='#ffe2b6';
    const dx=(g.balls[0]?.x??(270+Math.cos(g.angle)*250))/100-2.7;
    const smile=g.reason?g.reason==='won':g.combo>=3;
    oval(80,95,65,5,'#74512918');
    c.save();c.translate(80,58);c.rotate(reduced.matches?0:dx*.029);c.translate(-80,-58);
    shape('M33 90 Q40 64 60 57 L97 54 Q120 58 128 91 Q76 102 33 90',fur,brown,1.45);
    shape('M54 92 C58 72 98 67 107 93 Q76 99 54 92',cream);
    for(const x of [42,118]){
      dot(x,28,12,'#b77950',brown,1.3);dot(x,29,7,'#915939');oval(x,30,5,4,'#da9275');
    }
    shape('M33 47 Q33 26 53 16 Q64 11 74 12 L69 7 Q76 6 83 11 Q89 5 94 8 L91 13 C119 16 133 38 127 58 L131 57 Q127 75 103 79 Q80 86 57 79 Q29 72 28 55 L32 57Z',fur,brown,1.5);
    shape('M34 51 C37 28 58 18 73 17 Q107 15 122 39 Q114 30 101 29 Q72 18 42 47Z','#e3a87487');
    shape('M33 56 C39 46 51 64 66 49 Q81 37 94 49 C111 63 119 48 127 56 Q125 74 103 78 Q83 85 57 78 Q39 74 33 56',cream);
    for(const side of [-1,1]){
      c.save();c.translate(80,0);c.scale(side,1);
      oval(32,55,7,3.5,'#e4856599');
      shape('M17 35 Q23 31 28 35',null,'#895f42',1.6);
      if(smile&&pop>.15||!reduced.matches&&now%4.3<.14)shape('M15 46 Q21 37 27 46',null,ink,2.3);
      else{oval(21+dx*side,45,4.3,5.6,'#392d26');dot(20+dx*side,43,1.55,'#fffce0');}
      for(let i=0;i<3;i++){
        line(20,60+i*3,51,55+i*8,'#704331b5',.9);
        line(32+i*3,32+i*3,35+i*3,37+i*3,'#835c3b94',.8);
        line(25+i*4,55,27+i*4,52,'#bf644a',.85);
        dot(10+i*3,58+i%2*3,.8,brown);
      }
      c.restore();
    }
    shape('M72 51 C72 46 88 46 88 51 Q80 62 72 51','#443127');oval(78,50,3,1,'#bda28c');
    if(smile)shape('M74 60 Q80 63 86 60 Q79 74 74 60','#b76650',brown,1.1);
    shape('M80 56 L80 59 Q74 64 70 59 M80 59 Q86 64 90 59',null,brown,1.35);
    c.restore();
    c.save();c.translate(0,reduced.matches?0:-pop*10+Math.sin(now*2)*1.4);
    marble(80,84,15,g.armed||g.fury);
    for(const side of [-1,1]){
      c.save();c.translate(80,0);c.scale(side,1);
      shape('M43 92 Q32 97 15 93 C5 90 6 75 15 76 Q27 78 37 81',fur,brown,1.35);
      shape('M13 78 Q8 83 16 85 M12 86 Q9 90 19 91 M30 85 l4 3 M36 86 l3 2',null,brown,1);
      c.restore();
    }
    c.restore();c=base;
  }
  function icon(kind,x,y,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);
    if(kind==='spring'){
      dot(0,2,23,'#84603747');dot(0,0,22,'#edb565','#8b593c',1.6);dot(0,0,18,'#fff3cc','#b2824f');
      for(let i=0;i<6;i++){c.rotate(Math.PI/3);shape('M0 -2 Q-11 -9 -2 -17 Q6 -12 0 -2','#d27b45','#9f5d3b',.8);}
      dot(0,0,6,'#ffe3a4','#935f3b');dot(-1,-2,2,'#fff8dc');
    }else if(kind==='gate'){
      dot(0,2,23,'#655a4a32');dot(0,0,22,'#badbd2','#41786b',1.5);dot(0,0,17,'#5e998e','#fff8dd',1.5);
      shape('M-13 6 C-23 -10 -1 -22 10 -9 C20 4 6 16 -4 10 C-14 5 -5 -9 3 -4 Q9 0 2 4',null,'#e3f9ed',2.4);
      shape('M-12 0 L-13 7 L-19 4',null,'#fff8dd',1.5);
    }else if(kind==='pearl'){
      shape('M-2 9 L-15 -2 Q-18 -9 -11 -9 Q-10 -15 -4 -13 Q0 -19 5 -13 Q12 -14 12 -8 Q19 -7 15 -1 L3 9 Z','#fbddca','#8e503d',1.6);
      for(let i=-2;i<=2;i++)line(0,6,i*5,-12+Math.abs(i)*2,'#b66e50',1);
      dot(0,2,8,'#fffae9','#774932',1.2);oval(2,5,4,2,'#c9dbd3');
    }else if(kind==='bomb'){
      for(let i=0;i<8;i++){c.rotate(Math.PI/4);line(0,-8,0,-15,'#a54326',3.3);}
      dot(0,0,6,'#bf4d23','#98351d');dot(-2,-2,1.8,'#ffc07d');
    }else if(kind==='pickup'){
      dot(0,1,21,'#f1f6de','#698249',1.6);dot(0,0,17,null,'#a7bd83',1);label('+5',0,0,20,'#46643e');
    }else{
      if(kind==='col'){c.rotate(Math.PI/2);c.scale(.72,.9);}
      shape('M-19 0 L-9 -8 L-9 -3 L9 -3 L9 -8 L19 0 L9 8 L9 3 L-9 3 L-9 8Z','#fff0bc','#754326',1.7);
    }
    c.restore();
  }
  function tile(t){
    const x=t.x+29,y=t.y+29,k=t.type,hit=t.hit*10;
    c.save();c.translate(x,y);
    if(hit&&!reduced.matches)c.scale(1+hit*.04,1-hit*.05);
    c.shadowColor='#8057253b';c.shadowOffsetY=2;c.shadowBlur=2;
    sprite(k==='bomb'?4:k==='pearl'?2:k==='normal'?t.color:3,0,0,29);
    c.shadowColor='transparent';
    if(k!=='normal')icon(k,0,-8);
    if(t.hp<t.max*.5)shape('M17 -27 l-4 7 4 2 -4 6 M13 -20 l-4 1',null,'#613c277a',1.3);
    if(hit){c.globalAlpha=hit*.42;const p=new Path2D();p.roundRect(-28,-28,56,56,9);shape(p,'#fff');c.globalAlpha=1;}
    label(t.hp,0,k==='normal'?0:16,k==='normal'?30:20,'#493623',52,'Georgia,serif');
    c.restore();
  }
  function guide(kind){
    const pic=document.createElement('canvas');pic.width=112;pic.height=112;
    c=pic.getContext('2d');c.scale(2,2);c.lineCap='round';icon(kind,28,28);c=base;return pic;
  }
  function event(k,d){
    if(k==='break'){
      const {tile:t,points}=d,x=t.x+29,y=t.y+29;
      labels.push({x,y,s:'+'+points,life:.78});pop=.9;
      if(!reduced.matches)for(let i=0;i<12;i++){
        const a=Math.random()*6.28,v=40+Math.random()*135;
        particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a)-60,r:2+Math.random()*4,color:colors[t.type==='bomb'?4:t.color],life:.35+Math.random()*.3});
      }
    }
    if(k==='pickup')labels.push({x:d.x,y:d.y,s:'+5',life:1});
    if(k==='spring')spin+=.27;
    if(k==='recall')pull=d.balls.map(b=>({x:b.x,y:b.y,target:d.target,life:.32}));
    if(['bomb','gate','spring','wall'].includes(k)&&!reduced.matches){
      const p=d.out||d;
      ripples.push({x:p.x,y:p.y,life:.35,type:d.type||k});
      if(ripples.length>48)ripples.shift();
    }
  }
  function path(points,review,warm){
    let hit=false;
    c.save();c.lineCap='round';
    for(let i=1;i<points.length;i++){
      const prev=points[i-1],p=points[i];
      if(p.kind==='exit')continue;
      const color=warm?'#ae5223':review?'#a14d30':hit?'#a46036':'#297163';
      c.setLineDash(review?[]:hit?[3,9]:[4,8]);
      c.globalAlpha=review?.57:hit?.78:.98;
      line(prev.x,prev.y,p.x,p.y,color,review?2:2.7);c.setLineDash([]);
      if(p.kind==='tile'){
        if(!hit&&!review){dot(p.x,p.y,9,'#fff6d8ae',color,2);marble(p.x,p.y,5,warm);}
        hit=true;
      }else if(p.kind!=='tail')dot(p.x,p.y,4,'#fff9de',color,2);
    }
    c.restore();
  }
  function draw(g,dt,info){
    c=base;c.setTransform(board.width/W,0,0,board.height/H,0,0);
    c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';
    for(let y=65;y<560;y+=34)line(21,y,519,y,'#b099631a',.85);
    for(const x of [14,526]){
      line(x,42,x,583,'#a5794340',7);line(x-3,42,x-3,583,'#9b7b4e90',1);
      line(x+1,42,x+1,583,'#fff6dd',1.5);
      for(let y=49;y<581;y+=10)line(x-2,y+2,x+2,y,'#97704955',1);
      dot(x,41,4,'#d2ad73','#886744');line(x-2,42,x+2,40,'#825835');
    }
    line(20,36,520,36,'#a1835666',1.3);
    label(info.head,270,18,info.small?23:19,'#545d42',508);
    if(g.mode!=='goals'){
      const hot=g.tiles.some(t=>t.hp&&t.y+58+68>=DANGER);
      c.setLineDash([6,7]);line(20,DANGER,520,DANGER,hot?'#aa492a':'#bf8b68',hot?3:1.4);c.setLineDash([]);
      for(const x of [24,516])shape('M'+x+' 556 l7 12 h-14Z','#c5774a');
    }
    for(const m of g.machines)icon(m.kind,m.x,m.y,m.kind==='spring'&&!reduced.matches?spin:0);
    for(const t of g.tiles)if(t.hp)tile(t);
    for(const p of g.pickups)icon('pickup',p.x,p.y);
    c.save();c.beginPath();c.rect(0,0,W,566);c.rect(0,597,W,63);c.clip();
    if(g.state==='aim'&&!info.review){
      const key=[g.mode,g.day,g.level,g.wave,g.angle,g.origin,g.armed,g.fan,g.seed].join();
      if(cache!==key){aimPath=g.trajectory();edges=g.edges();cache=key;}
      for(const p of edges){
        c.setLineDash([5,8]);line(g.origin,FLOOR-1,p.x,p.y,'#3a7663',2.6);c.setLineDash([]);
        dot(p.x,p.y,6,'#fffae3','#3a7663',2);
      }
      path(aimPath,false,g.armed);
    }else if(info.review&&g.trace)path([...g.trace,g.lead],true,g.fury);
    c.restore();
    for(const b of g.balls){
      if(!reduced.matches)line(b.x-b.vx*.017,b.y-b.vy*.017,b.x,b.y,g.fury?'#d0763c66':'#5fa4a856',7);
      marble(b.x,b.y,b.r+.55,g.fury||b.boost);
    }
    for(const r of ripples){
      r.life-=dt;c.globalAlpha=Math.max(0,r.life/.35);
      if(r.type==='row')line(22,r.y,518,r.y,'#c86c30',5);
      else if(r.type==='col')line(r.x,42,r.x,540,'#c86c30',5);
      else dot(r.x,r.y,(.36-r.life)*(r.type==='bomb'?300:70)+4,null,r.type==='bomb'?'#bd693b':'#508a7d',2);
    }
    ripples=ripples.filter(r=>r.life>0);
    for(const p of particles){
      p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;
      c.globalAlpha=clamp(p.life*3,0,1);c.save();c.translate(p.x,p.y);c.rotate(p.life*9);
      c.fillStyle=p.color;c.fillRect(-p.r,-p.r/2,p.r*2,p.r);c.restore();
    }
    particles=particles.filter(p=>p.life>0);
    for(const l of labels){
      l.life-=dt;l.y-=dt*36;c.globalAlpha=clamp(l.life*3,0,1);
      label(l.s,l.x,l.y,19,'#873f23');
    }
    labels=labels.filter(l=>l.life>0);c.globalAlpha=1;
    for(const p of pull){
      p.life-=dt;const f=clamp(p.life/.32,0,1);
      if(!reduced.matches)marble(p.target+(p.x-p.target)*f,FLOOR+(p.y-FLOOR)*f*f,5,false);
    }
    pull=pull.filter(p=>p.life>0);
    label(info.foot,270,582,info.small?25:19,info.alert?'#a44425':'#675942',490);
    const x=g.state==='volley'?(g.nextOrigin??g.origin):g.origin;
    line(24,614,516,614,'#bda77b7d',1.3);
    for(let i=30;i<=510;i+=20)line(i,610,i,i%100===10?620:616,'#a383567d');
    oval(x,FLOOR+4,19,12,'#b9875540');
    dot(x,FLOOR,16,'#f9e8b9','#856440',1.4);dot(x,FLOOR,13,'#fff8db','#b88e54');
    marble(x,FLOOR,10,g.armed||g.fury);
    label('×'+(g.state==='volley'?g.returned:g.count),clamp(x,44,496),641,19,'#496858');
    pop=Math.max(0,pop-dt*1.8);
    if(info.buddy)otter(g,info.now);
  }
  function badge(g){
    const pic=document.createElement('canvas');pic.width=320;pic.height=204;
    pic.className='badge';pic.setAttribute('aria-hidden','true');otter(g,1,pic);return pic;
  }
  window.MarbleArt={draw,event,guide,badge,
    hasEffects:()=>!!(particles.length||labels.length||ripples.length||pull.length||pop),
    onReady(fn){if(!glass.complete)glass.addEventListener('load',fn,{once:true});},
    reset(){cache=null;labels=[];particles=[];pull=[];ripples=[];pop=0;}};
})();


