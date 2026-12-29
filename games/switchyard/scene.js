'use strict';
function railroad(c,rail,project){
  const {place,rect,oval}=brush(c);
  const sides=[new Path2D(),new Path2D()];
  const mid=new Path2D();
  function frame(s){
    const a=project(locate(rail,s-1)),b=project(locate(rail,s+1));
    return {...project(locate(rail,s)),angle:Math.atan2(b.y-a.y,b.x-a.x)};
  }
  for(let s=0;s<rail.length+4;s+=4){
    const {x,y,angle}=frame(Math.min(s,rail.length));
    mid.lineTo(x,y);
    for(let i=0;i<2;i++){
      const d=i===0?-9:9;
      sides[i].lineTo(x-Math.sin(angle)*d,y+Math.cos(angle)*d);
    }
  }
  rail.line=mid;
  c.strokeStyle='#c6a47c35'; c.lineWidth=37; c.stroke(mid);
  for(let s=8;s<rail.length;s+=18){
    if(rail.parent.out.length>1 && rail.side && s<54)continue;
    const {x,y,angle}=frame(s);
    place(x,y,1,angle+.022*Math.sin(s));
    rect(-3.7,-15,7.4,31,1.1,'#c89d73','#8a6e54',.95);
    rect(-2.7,-14,1.6,28,.6,'#eec999',null);
    for(let k of [-12,12])oval(.3,k,.85,.85,'#816552');
    c.restore();
  }
  for(const line of sides){
    c.strokeStyle='#655f56';c.lineWidth=4.4;c.stroke(line);
    c.strokeStyle='#ccc6b2';c.lineWidth=1.8;c.stroke(line);
  }
}
function landscape(c,yard,project,portrait){
  const {oval,place,path,rect,shade,station}=brush(c);
  let seed=2312+yard.index;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const season=yard.season;
  const light=['#c6cd87','#8fc39d','#ebbe6b','#b5ccca'][season];
  const green=['#a3b776','#78aa89','#d99554','#93aea9'][season];
  const border='#817e5d';
  function grass(x,y,size){
    place(x,y,size);
    path('M-5 1l-3 -4M0 0l1 -8 M6 0l4 -3',null,green,1.8);
    c.restore();
  }
  function tree(x,y,s){
    place(x,y,s);
    shade(4,3,19,5);
    path('M-3 2L-2 -25 3 -25 3 2Z','#c49363',border);
    if(season===3){
      path('M0 -73L-15 -45H-9L-22 -24H-14L-26 -9Q-3 -5 26 -10L14 -24H21L9 -45H14Z',green,border);
      path('M0 -73L-14 -47Q-10 -41 -4 -47Q1 -41 5 -48Q10 -44 14 -46Z M-10 -41L-20 -26Q-11 -21 -5 -27Q4 -20 8 -26L20 -25 11 -40Q4 -35 -10 -41Z',cream,'#858d7a',1);
    }else{
      path('M-19 -15C-32 -20 -24 -41 -19 -43 Q-16 -68 2 -65Q18 -64 20 -42 C34 -22 19 -5 5 -11 Q-6 -7 -19 -15Z',green,border);
      path('M-21 -23Q-28 -32 -18 -43 Q-13 -66 2 -63Q17 -62 15 -40 Q12 -26 2 -27Q-6 -14 -21 -23Z',light,null);
      path('M-12 -46 Q-9 -59 0 -58 M-6 -34l3 2 3 -4 M8 -43l3 -3',null,'#f5e5a7',2);
      path('M0 -8L-1 -26 M0 -13L9 -21 M-1 -18L-9 -24',null,border,1.7);
      if(!season)for(const [a,b] of [[-14,-38],[7,-50],[12,-31]])oval(a,b,3.3,3.5,'#da8061','#a7624c',.8);
    }
    c.restore();
  }
  function meadow(u,v,s,side){
    const p=project({x:u,y:v});
    place(p.x,p.y,s);
    oval(0,4,105,25,light+'33');oval(24,9,95,23,green+'1f');
    for(let i=0;i<13;i++)grass(random()*210-100,random()*45-14,.48+random()*.46);
    c.save();c.scale(side,1);
    path('M-48 -12H14V-7H-48Z M-48 -1H14V4H-48Z','#f3d2a0','#af916b',1);
    for(let i=-48;i<18;i+=28)rect(i,-16,6,23,1.5,'#ffe1b3','#af916b',1.1);
    c.restore();
    tree(-48,-4,.92);tree(-16,6,.73);
    if(season!==3)for(let i=0;i<4;i++){
      const x=20+i*10,y=8+random()*12;
      path('M'+x+' '+y+'l1 -10',null,green,1.5);
      oval(x+1,y-10,4,3.8,i%2?'#e3a266':'#fffdf3','#bea36d',.5);
      oval(x+1,y-10,1.7,1.7,'#e3b645');
    }
    c.restore();
  }
  function pond(u,v){
    const p=project({x:u,y:v});place(p.x,p.y,1);
    path('M-90 8Q-125 -17 -63 -22C-26 -30 -17 -14 19 -22Q93 -38 89 0C122 36 59 42 3 33C-23 28 -66 48 -90 8Z','#c3d9c7','#a5c4b6');
    for(let i=0;i<16;i++){
      const x=random()*149-80,y=random()*42-17;
      path('M'+x+' '+y+'q7 2 14 0',null,'#fff9dc',1.4);
    }
    for(let i=0;i<5;i++){
      place(-67+i*7,-15+random()*4,.65+random()*.4,i*.11-.3);
      path('M0 0V-22 M0 -1L-8 -13 M0 -2L6 -12',null,'#89a36d',2);
      rect(-2,-28,4,12,2,'#b6835a','#967451',.9);
      c.restore();
    }
    for(let i=0;i<2;i++){
      place(i?-10:21,i?13:2,i?.68:1);
      oval(0,1,18,3,'#799d913e');
      path('M8 -10Q5 -23 16 -21Q23 -20 21 -12L28 -10 20 -8Q18 4 -6 0L-15 -12Q-5 -8 8 -10Z',i?'#f3ca6a':cream,'#836947',1.3);
      path('M-6 -7Q4 0 8 -6',null,'#c9b384');oval(16,-15,1.4,1.4,ink);c.restore();
    }
    c.restore();
  }
  function house(u,v){
    const p=project({x:u,y:v});place(p.x,p.y,1);
    oval(0,6,87,18,light+'50');tree(45,-7,1.16);tree(68,2,.78);
    shade(-5,6,48,7);
    rect(-42,-34,66,39,1,'#f4d9a4','#946f50');
    rect(-31,-13,12,18,1,'#b07c54','#825738');
    for(const x of [-10,7]){
      rect(x,-19,11,13,1,'#a7c3bf','#927052');
      path('M'+(x+5)+' -18v10',null,cream,1);
    }
    rect(3,-57,9,25,1,'#ab7358','#976349');
    path('M-49 -29L-36 -50 14 -50 31 -29Z','#cb8662','#93593f');
    path('M-49 -29L-36 -50 14 -50 31 -29Z',season===3?cream:null,'#93593f');
    path('M-45 -33H26M-39 -42H18',null,season===3?'#e0e2cb':'#e6ac83',1.5);
    for(let i=0;i<4;i++)oval(-44+i*5,3,6,6,green,border,.8);
    c.restore();
  }
  c.globalAlpha=.86;
  if(season===1||!season)pond(175,126);
  else meadow(175,137,1,1);
  house(237,478);
  if(yard.stops.length<4)meadow(740,315,.8,1);
  if(!portrait&&yard.stops.length>=4)meadow(440,81,.68,-1);
  for(let i=0;i<48;i++){
    const x=35+random()*920,y=24+random()*555;
    if(yard.tracks.some(r=>r.points.some((p,j)=>j%4===0 && Math.hypot(x-p.x,y-p.y)<68)))continue;
    const p=project({x,y});
    grass(p.x,p.y,.55+random()*.47);
    oval(p.x+12,p.y+6,3,1.4,'#cfad7f66');
  }
  c.globalAlpha=1;
  for(const rail of yard.tracks)railroad(c,rail,project);
  const p=project(yard.origin);
  place(p.x,p.y,1,portrait?-PI/2:0);
  shade(-1,24,40,10);
  path('M-34 20V-10C-32 -65 29 -63 33 -10V20Z','#bdb8a4','#726859',1.5);
  path('M-30 18V-13Q-16 -65 25 -26',null,'#e1dac4',4);
  path('M-17 18V-9C-17 -43 19 -43 20 -9V18Z','#67675b');
  for(let a=0;a<PI;a+=PI/6){
    place(1,-11,1,-a);
    path('M20 0L31 0',null,'#847562',1.2);
    c.restore();
  }
  rect(-4,-48,10,15,1,'#e6d5ab','#877660');c.restore();
}

function makeView(canvas,controls){
  const back=document.createElement('canvas'), c=canvas.getContext('2d');
  const {place,path,oval,emblem,engine,coach,steam,station,lever}=brush(c);
  let scale,portrait,stretch,left,top,dpr;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function project(p){
    return portrait?{x:p.y,y:(1000-p.x)*stretch}:{x:p.x*stretch,y:p.y};
  }
  function resize(yard){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if(!w||!h)return;
    portrait=h>w;
    stretch=Math.min(1.29,Math.max(.86,Math.max(w,h)/Math.min(w,h)*.6));
    scale=Math.min(Math.min(w,h)/600,Math.max(w,h)/(1000*stretch));
    left=(w-(portrait?600:1000*stretch)*scale)*.5;
    top=(h-(portrait?1000*stretch:600)*scale)*.5;
    dpr=Math.min(3,devicePixelRatio||1);
    canvas.width=back.width=Math.round(w*dpr);
    canvas.height=back.height=Math.round(h*dpr);
    const g=back.getContext('2d');
    for(const ctx of [g,c]){
      ctx.setTransform(scale*dpr,0,0,scale*dpr,left*dpr,top*dpr);
      ctx.lineCap=ctx.lineJoin='round';
    }
    landscape(g,yard,project,portrait);
    for(const node of yard.junctions){
      const p=project(node),b=controls.children[node.id];
      b.style.left=left+p.x*scale+'px';b.style.top=top+p.y*scale+'px';
      b.style.width=b.style.height=Math.max(46,scale*84)+'px';
    }
  }
  function drawTrain(train,t,idle){
    const turn=idle?0:t*10;
    const hitchA=project(onTrain(train,67)),hitchB=project(onTrain(train,86));
    c.beginPath();c.moveTo(hitchA.x,hitchA.y);c.lineTo(hitchB.x,hitchB.y);
    c.strokeStyle=dark;c.lineWidth=5;c.stroke();
    function body(offset,draw){
      const a=project(onTrain(train,offset-22)),b=project(onTrain(train,offset+22));
      const p=project(onTrain(train,offset));
      const angle=Math.atan2(a.y-b.y,a.x-b.x);
      place(p.x,p.y,1,angle);
      c.scale(Math.hypot(a.x-b.x,a.y-b.y)/44,1);
      draw(train.symbol,turn);
      c.restore();return {p,angle};
    }
    const {p,angle}=body(110,coach);
    const cab=body(39,engine);
    place(cab.p.x,cab.p.y,1,cab.angle);
    for(let i=0;i<3;i++){
      const v=((still.matches?0:t*1.4)+i)/3%1;
      steam(20-v*45,-43-v*42,.32+v*.86,1-v*.73);
    }
    c.restore();
    emblem(train.symbol,p.x+Math.sin(angle)*12,p.y-Math.cos(angle)*12,21);
  }
  function draw(yard,time,idle){
    if(!scale)return;
    c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
    c.drawImage(back,0,0);c.restore();
    const wave=still.matches?0:Math.sin(time*5);
    const active=yard.trains.filter(t=>!t.done&&t.distance>=0);
    const preview=new Set();
    for(const train of active){
      let rail=train.road[train.road.length-1];
      while(!rail.end.symbol){
        const n=rail.end;
        rail=n.out[(yard.state>>n.id)&1];
        preview.add(rail);
      }
    }
    for(const n of yard.junctions){
      const rail=n.out[(yard.state>>n.id)&1];
      c.strokeStyle=preview.has(rail)?'#ffde83':'#fff2c9';
      c.lineWidth=13;c.stroke(rail.line);
      c.save();c.setLineDash([8,17]);c.lineDashOffset=still.matches?0:-time*30;
      c.strokeStyle=preview.has(rail)?'#996027':'#c3a471';c.lineWidth=4.2;
      c.stroke(rail.line);c.restore();
    }
    for(const train of active){
      const rail=train.road[train.road.length-1];
      if(train.road.length===1)continue;
      c.save();c.strokeStyle=paints[train.symbol][0];c.lineWidth=5;
      c.setLineDash([10,13]);c.lineDashOffset=still.matches?0:-time*33;
      c.stroke(rail.line);c.restore();
    }
    for(const train of active){
      c.save();
      if(train.road.length===1){
        const p=project(yard.origin);
        c.beginPath();
        if(portrait)c.rect(-100,-100,900,p.y+115);
        else c.rect(p.x-14,-100,1500,900);
        c.clip();
      }
      drawTrain(train,time,idle);c.restore();
    }
    for(const stop of yard.stops){
      const p=project(stop);
      const size=yard.stops.length===5?1:yard.stops.length===4?1.17:1.37;
      place(p.x,p.y,size);
      station(stop.symbol);
      c.restore();
    }
    for(const n of yard.junctions){
      const p=project(n),side=(yard.state>>n.id)&1;
      const age=time-(n.click??-1);
      const highlight=idle&&yard.index===0&&yard.taps===0;
      const pop=still.matches?0:Math.max(0,1-age*4);
      place(p.x,p.y,Math.max(1,Math.min(1.28,19/scale))+.12*pop);
      const crossing=active.find(t=>t.road[t.road.length-1].parent===n&&t.distance<157);
      if(crossing){
        if(crossing.distance<68&&!still.matches){
          const f=crossing.distance/68;
          c.globalAlpha=1-f;
          oval(0,0,33+f*17,33+f*17,null,paints[crossing.symbol][0],4);
        }
        c.globalAlpha=.52;
      }else if(yard.trains.every(t=>t.done||t.road[t.road.length-1].end.symbol))c.globalAlpha=.48;
      if(highlight||pop){
        const r=highlight?40+4*wave:36+8*(1-pop);
        oval(0,0,r,r,null,'#e3ab42',3.5);
      }
      lever((portrait?-PI/2:0)+(side?1:-1)*(.68-.18*pop),!!pop);
      c.restore();
    }
    for(const train of yard.trains){
      const age=time-train.arrived;
      if(!train.done||age>1.25)continue;
      const stop=train.road[train.road.length-1].end,p=project(stop);
      const color=train.ok?'#438363':'#b94c3e';
      c.save();c.globalAlpha=Math.min(1,(1.25-age)*4);
      place(p.x-(portrait?0:60),p.y+(portrait?55:0)-(still.matches?0:age*12),1);
      oval(0,0,24,24,color,cream,3.5);
      path(train.ok?'M-12 0L-4 9 13 -10':'M-9 -9L9 9M-9 9L9 -9',null,cream,5);
      if(!train.ok)emblem(train.symbol,portrait?0:-42,portrait?42:0,19);
      if(train.ok&&!still.matches)for(let i=0;i<9;i++){
        c.rotate(PI*2/9);
        const r=29+age*47;
        oval(r,0,5,2.8,i%2?brass:'#97af83');
      }
      c.restore();c.restore();
    }
  }
  return {resize,draw,still};
}
