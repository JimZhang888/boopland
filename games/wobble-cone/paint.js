(() => {
  'use strict';
  const {orders,tip,jointX,lean,reach,clamp}=ConePhysics;
  const $=id=>document.getElementById(id);
  const image=new Image();
  image.src='./treats.webp';
  const ready=image.decode();
  const rects=[
    [33,70,370,296],[436,71,369,298],[841,69,376,297],
    [32,436,375,303],[435,438,368,303],[838,434,380,305],
    [56,794,323,406],[487,800,293,381],[829,925,389,170]
  ];
  const ink='#59382e', sage='#518162', accent='#b7493c';
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const pi=Math.PI;
  let W,H,c;
  const effects=[];
  function size(el,w=el.clientWidth,h=el.clientHeight){
    const d=Math.min(window.devicePixelRatio||1,3);
    el.width=Math.round(w*d);el.height=Math.round(h*d);
    const ctx=el.getContext('2d');
    ctx.setTransform(d,0,0,d,0,0);ctx.lineCap=ctx.lineJoin='round';
    return ctx;
  }
  function stamp(ctx,id,x,y,w,h=w*rects[id][3]/rects[id][2]){
    ctx.drawImage(image,...rects[id],x-w/2,y-h/2,w,h);
  }
  function dot(ctx,x,y,a,b,color,angle=0){
    ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,2*pi);
    ctx.fillStyle=color;ctx.fill();
  }
  function stroke(ctx,d,color,width,fill){
    const path=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(path)}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);
  }
  function star(ctx,x,y,r,filled){
    ctx.beginPath();
    for(let i=0;i<10;i++){
      const a=i*pi/5-pi*.51,l=r*(i%2?.55:1);
      ctx.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));
    }
    ctx.closePath();ctx.fillStyle=filled?'#f9ce65':'#f4ead5';
    ctx.fill();ctx.lineJoin='round';ctx.strokeStyle=filled?'#af713b':'#cfc1ab';ctx.lineWidth=r*.10;ctx.stroke();
    if(filled)dot(ctx,x-r*.15,y-r*.24,r*.08,r*.15,'#fff5c2',.7);
  }
  function stars(el,n){
    const ctx=el.getContext('2d'), r=el.height*.44;
    for(let i=0;i<3;i++)star(ctx,(i+.5)*el.width/3,el.height/2,r,i<n);
  }
  function awning(){
    const el=$('awning'), w=el.clientWidth,h=el.clientHeight;
    const ctx=size(el);
    const n=2*Math.round(w/h/3.1)+1, step=w/n;
    for(let j=0;j<n;j++){
      const x=step*j, left=x+(n/2-j)*.75;
      const path=new Path2D();
      path.moveTo(left,-1);path.lineTo(x,h*.42);
      path.bezierCurveTo(x+.07*step,h*1.06,x+.92*step,h*1.05,x+step,h*.42);
      path.lineTo(left+step-.75,-1);
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,j%2?'#f6e5b7':'#e89376');
      g.addColorStop(.52,j%2?'#fff2cf':'#f7ad91');
      g.addColorStop(1,j%2?'#fae9c1':'#f2a082');
      ctx.fillStyle=g;
      ctx.shadowColor='#9760372e';ctx.shadowOffsetY=2;ctx.shadowBlur=3;ctx.fill(path);
      ctx.shadowColor='transparent';ctx.strokeStyle='#966549a6';ctx.lineWidth=1.05;ctx.stroke(path);
      ctx.setLineDash([2.8,3.8]);ctx.translate(0,-h*.145);
      ctx.strokeStyle='#a7785059';ctx.lineWidth=.87;ctx.stroke(path);
      ctx.translate(0,h*.145);ctx.setLineDash([]);
      for(let i=1;i<7;i++){
        const a=x+step*i/7;
        stroke(ctx,'M'+a+' 0l-1 '+(h*(.34+.1*Math.cos(i))), '#fff8cf3b',.8);
      }
    }
  }
  function fit(){
    const el=$('game');
    W=el.clientWidth;H=el.clientHeight;
    c=size(el);
    awning();
    stamp($('logo').getContext('2d'),7,46,51,69);
  }
  function recipe(s){
    const el=$('flavours'),list=s.endless?[s.flavour]:orders[s.level].flavours;
    el.style.width=(list.length*40)+'px';
    const w=el.clientWidth,h=el.clientHeight;
    const ctx=size(el), t=Math.min(w/list.length,h*.97);
    for(let j=0;j<list.length;j++){
      const x=(j+.5)*w/list.length,y=h*.5;
      const past=!s.endless&&j<s.k, current=s.endless||j===s.k;
      ctx.globalAlpha=past?.69:current?1:.78;
      stamp(ctx,list[j],x,y,t*(current?1:.80));
      ctx.globalAlpha=1;
      if(past){
        ctx.save();ctx.translate(x,y+1);ctx.scale(t/30,t/30);
        stroke(ctx,'M-7 0l5 6L8-6','#fffefa',5);
        stroke(ctx,'M-7 0l5 6L8-6','#336447',2.7);
        ctx.restore();
      }else if(current){
        ctx.beginPath();ctx.moveTo(x-t*.32,y+t*.44);ctx.quadraticCurveTo(x,y+t*.5,x+t*.32,y+t*.43);
        ctx.strokeStyle=sage;ctx.lineWidth=2.1;ctx.stroke();
      }
    }
  }

  // Local units are hundredths of a scoop. The eyes, mouth and cheeks
  // follow gaze and physical state independently of the watercolour.
  function face(ctx,f,mood,gaze,blink){
    const scared=mood==='oops', worried=mood==='worry', happy=mood==='joy', falling=mood==='fall';
    for(const side of [-1,1]){
      const x=side*16,y=3;
      const blush=ctx.createRadialGradient(x*1.45,11,1,x*1.45,11,9);
      blush.addColorStop(0,'#ea726aab');blush.addColorStop(1,'#ec797100');
      dot(ctx,x*1.45,11,9,5,blush);
      ctx.save();ctx.translate(x,y);ctx.scale(side,1);
      if(scared)stroke(ctx,'M6-4 -3 1 6 5',ink,2.95);
      else if(blink||happy||falling&&f===0)
        stroke(ctx,blink?'M-4.5 1 Q0 4 4 1':'M-5 2Q-1-6 5 2',ink,2.65);
      else{
        const u=gaze*side*2.4;
        dot(ctx,u,0,3.25,4.6,ink);
        dot(ctx,u-.78*side,-1.65,1.08,1.32,'#fffdf7');
        if(f===3||f===4)stroke(ctx,'M2-2 5-4',ink,1.75);
      }
      ctx.restore();
    }
    if(scared)stroke(ctx,'M-5 12Q0 6 5 12',ink,2.2);
    else if(worried||falling&&f===2)dot(ctx,0,11,3.2,4.1,ink);
    else if(happy||falling&&f===0){
      stroke(ctx,'M-6 8Q0 10 6 8Q5 17 0 17Q-5 17-6 8Z',ink,1.4,ink);
      dot(ctx,0,14.1,3,1.9,'#fc9286');
    } else stroke(ctx,f===1||f===4?'M-6 9Q-4 14 0 10Q4 14 6 9':'M-4.8 9Q0 15 5 9',ink,2.15);
    if(scared||worried)stroke(ctx,'M35-11Q26-1 32 1 Q42 4 35-11Z','#448097',1.6,'#c5e6ea');
  }
  function scoop(ctx,f,x,y,w,angle,squish,mood,gaze,blink){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.scale(w/100*(1+squish*.55),w/100*(1-squish));
    if(f%2){ctx.scale(-1,1);stamp(ctx,f,0,0,100,80);ctx.scale(-1,1)}
    else stamp(ctx,f,0,0,100,80);
    face(ctx,f,mood,gaze,blink);
    ctx.restore();
  }
  function badge(el,kind,s){
    const ctx=el.getContext('2d');
    ctx.clearRect(0,0,256,160);
    if(kind==='win'){
      stamp(ctx,8,128,130,178,48);
      stamp(ctx,7,128,72,103);
      star(ctx,48,75,14,true);star(ctx,202,37,11,true);
    }else if(kind==='lost'){
      dot(ctx,120,126,88,13,'#925c4120');
      scoop(ctx,s.flavour,124,85,151,.22,.15,'oops',0,false);
    }else if(kind==='help'){
      stamp(ctx,6,119,111,76,88);
      scoop(ctx,1,124,55,83,.1,0,'joy',0,false);
      stroke(ctx,'M58 112H18l13-12m-13 12 13 12 M182 112h40l-13-12m13 12-13 12',sage,4);
    }else{
      stamp(ctx,8,128,122,178,58);
      scoop(ctx,s.flavour,127,81,140,0,0,'rest',0,true);
    }
  }

  function geometry(s){
    const n=s.endless?Math.max(4,Math.min(8,s.k+1)):orders[s.level].lanes.length;
    const w=Math.min(W*.245,H/(4.66+.535*(n-4)));
    const unit=W/400;
    const bx=unit*s.x, by=H-1.14*w;
    let x=bx, y=by-(s.bounce>0?Math.sin(pi*s.bounce/.39)*w*.11:0);
    const balls=[];
    s.layers.forEach((a,j)=>{
      x=unit*jointX(x/unit,a,j);
      y-=w*(j?.553:.253)*Math.cos(a.angle);
      const elapsed=.45-s.flash-(s.layers.length-j-1)*.022;
      let press=elapsed<=0||!s.flash?0:Math.sin(elapsed*25)*.17*Math.exp(-9*elapsed);
      y+=w*press*.32;
      balls.push({x,y,press});
    });
    return {bx,by,w,unit,balls,topY:y,landY:y-w*(balls.length?.553:.253)};
  }
  function scatter(s){
    if(reduced.matches)return;
    const g=geometry(s), success=s.event==='cherry';
    for(let i=0;i<(success?25:9);i++){
      const angle=Math.random()*3.6-.25, speed=.6+Math.random()*.95;
      effects.push({x:tip(s)/400,y:(g.topY-g.w*(success?.53:.18))/H,
        birth:s.age,vx:Math.cos(angle)*speed,vy:-Math.sin(angle)*speed,
        color:['#df7661','#db9e48','#72966d','#a48abd'][i%4],spark:i%4===0});
    }
  }
  function particles(s,w){
    for(let i=effects.length-1;i>=0;i--){
      const p=effects[i],t=s.age-p.birth;
      if(t>.65||t<0){effects.splice(i,1);continue}
      c.save();
      c.translate(W*p.x+p.vx*t*w*1.7,p.y*H+w*(p.vy*t*1.5+t*t*2.1));
      c.rotate(p.vx*t*5);
      c.globalAlpha=1-t/.65;
      if(p.spark)star(c,0,0,w*.078,true);
      else dot(c,0,0,w*.017,w*.05,p.color);
      c.restore();
    }
  }
  function dash(x,y,toY,r,good,offset){
    c.save();
    c.setLineDash([4,7]);c.lineDashOffset=offset;
    c.beginPath();c.moveTo(x,y);c.lineTo(x,toY);c.lineWidth=1.85;
    c.strokeStyle=good?'#61916ac9':'#b78259b2';c.stroke();c.setLineDash([]);
    const ry=Math.max(4,r*.18);
    dot(c,x,toY,r,ry,good?'#b3d49873':'#e1be8639');
    c.strokeStyle=good?'#69945e':'#b58d67';c.lineWidth=1.3;c.stroke();c.restore();
  }
  function pointer(x,y,scale,right){
    c.save();c.translate(x,y);c.scale(right?scale:-scale,scale);
    stroke(c,'M-21 2Q-5-2 19 0M9-8 20 0 9 8',sage,2.7);
    stroke(c,'M-19 4L14 2','#45896766',1);
    c.restore();
  }
  function draw(s,now,dir=0){
    if(!W||!H)return;
    const rest=s.phase==='ready', spill=s.phase==='spill'||s.phase==='lost';
    const serve=s.phase==='serve', crowned=s.phase==='cherry'||s.phase==='win';
    const falling=rest||s.phase==='fall';
    const row=orders[s.level], {bx,by,w,unit,balls,topY,landY}=geometry(s);
    const t=reduced.matches?0:now, high=s.danger>=.76;
    const active=falling||spill&&['wrong','miss'].includes(s.reason);
    const px=unit*s.lane, tx=tip(s)*unit, err=Math.abs(tip(s)-s.lane);
    const good=err<=reach(s);
    const p=rest?0:spill?1:Math.min(1,s.time/s.duration);
    const startY=Math.min(.58*w,H*.129)+Math.sin(t*3)*.032*w*(1-p);
    const dropY=startY+(landY-startY)*(.15*p+.85*p*p);
    const floor=H-w*.12;
    c.clearRect(0,0,W,H);

    // A single pencil guide along the counter; no scenery behind the game.
    c.save();c.setLineDash([3,7]);c.lineWidth=1.4;c.strokeStyle='#bea68082';
    c.beginPath();c.moveTo(12,floor-1);c.bezierCurveTo(W*.25,floor-5,W*.75,floor+4,W-12,floor);c.stroke();c.restore();
    if(active && !spill){
      dash(px,dropY+w*.28,floor,unit*reach(s),true,-(t*13)%11);
      if(!good||rest){
        const arrowY=Math.min(landY,dropY+w*.68);
        c.save();c.translate(px,arrowY);c.scale(w*.012,w*.012);
        stroke(c,'M-6-4 0 2 6-4',sage,2.4);c.restore();
      }
    }
    if(serve||crowned&&row.plate){
      const x=row.plate*unit;
      dash(x,by+.33*w,floor,unit*26,true,-(t*15)%11);
      stamp(c,8,x,floor-.06*w,w*1.10,w*.32);
      if(serve&&Math.abs(s.x-row.plate)>26)
        pointer(x,by+.21*w,Math.min(1,w*.012),s.x<row.plate);
      row.bumps.forEach((lane,i)=>{
        if(i<s.mark)return;
        c.save();c.translate(lane*unit,floor);c.scale(w*.012,w*.012);
        stroke(c,'M-13 0Q-11-13-2-13Q8-15 13 0Q-2 4-13 0Z','#987055',1.5,'#d3b69b');
        stroke(c,'M-7-6Q-4-11 2-10','#fff5da',1.9);c.restore();
      });
    }
    dot(c,bx-w*.03,floor,w*.36,w*.055,'#8f612021');
    dot(c,bx,floor,w*.22,w*.033,'#8b541b26');
    if(rest){
      const gap=w*.62+Math.sin(t*4)*3;
      pointer(bx-gap,by+w*.43,Math.min(1.3,w*.012),false);
      pointer(bx+gap,by+w*.43,Math.min(1.3,w*.012),true);
    }
    const bob=s.bounce>0?Math.sin(pi*s.bounce/.39)*w*.11:0;
    c.save();c.translate(bx,by-bob);
    c.rotate(-s.v/5000);
    stamp(c,6,0,w*.428,w*.90,w*1.12);
    c.restore();
    if(!reduced.matches&&Math.abs(s.v)>155&&!spill){
      c.save();c.translate(bx,by+w*.54);c.scale(-Math.sign(s.v)*w/100,w/100);
      c.globalAlpha=clamp((Math.abs(s.v)-155)/130,0,1);
      stroke(c,'M35-5Q49-10 64-9M39 3Q50 0 56 1','#c08459',1.65);
      c.restore();
    }
    if(!reduced.matches&&s.danger>.32&&!spill){
      c.save();c.translate(tx,topY);c.scale(-Math.sign(lean(s))*w/100,w/100);
      c.globalAlpha=clamp((s.danger-.32)*5,0,1);
      stroke(c,'M53-14Q60-6 57 3M61-18Q70-8 66 2','#b57449',1.9);c.restore();
    }
    const topple=spill&&s.reason==='tip';
    const k=balls.length;
    for(let j=0;j<k;j++){
      const a=s.layers[j],pose=balls[j];
      const q=topple?Math.min(1,s.time/.74):0;
      const arc=s.side*q*(.5+.38*j)*w;
      const x=pose.x+arc;
      const y=pose.y+q*q*(H-pose.y+w)-Math.sin(pi*q)*w*.17;
      const mood=spill?'oops':s.danger>.38&&j===k-1?'worry':high||s.danger>.48&&j===0?'oops':crowned||s.flash>.15?'joy':'look';
      const blink=!reduced.matches&&(t+j*.45)%3.8<.12;
      const rot=a.angle*.68+q*s.side*2;
      scoop(c,a.flavour,x,y,w,rot,pose.press,mood,clamp((px-x)/w,-1,1),blink);
    }
    if(s.k>8){
      c.save();c.translate(bx,by+w*.22);
      dot(c,0,0,w*.31,w*.165,'#fff7e4');
      c.font='bold '+Math.max(11,Math.floor(w*.22))+'px Georgia';c.fillStyle=ink;
      c.textAlign='center';c.textBaseline='middle';c.fillText('+'+(s.k-8),0,1);c.restore();
    }
    if(active){
      const q=spill?Math.min(1,s.time/.67):0;
      const fall=(x,f,extra)=>{
        const away=extra?-s.side:s.side;
        c.save();
        c.translate(x+away*w*.6*q,dropY+q*q*(H-dropY+w)-Math.sin(pi*q)*w*.32);
        if(extra)c.globalAlpha=.77;
        scoop(c,f,0,0,w,Math.sin(t*2.6)*.06*(1-p)+away*q*2,0,spill?'oops':extra?'look':'fall',
          clamp((tx-x)/w,-1,1),!reduced.matches&&t%3.5<.14);
        if(s.extra&&!spill){
          c.save();c.translate(w*.37,w*.22);
          const z=Math.max(8,.13*w);
          dot(c,0,0,z,z,extra?'#fff1e5':'#477557');
          c.strokeStyle=extra?'#af6854':'#3f694b';c.lineWidth=1.3;c.stroke();
          c.scale(z/10,z/10);
          stroke(c,extra?'M-4-4 4 4M-4 4 4-4':'M-5 0 -1 4 5-4',extra?accent:'#fff',2.35);
          c.restore();
        }
        c.restore();
      };
      if(s.extra)fall(s.extra*unit,s.extraFlavour,true);
      fall(px,s.flavour,false);
      if(good&&!spill){
        c.save();c.translate(tx,landY+w*.29);c.scale(w/100,w/100);
        stroke(c,'M-24 0Q0 7 24 0','#fffcdf',5.3);
        stroke(c,'M-24 0Q0 7 24 0','#468154',3);c.restore();
      }
    }
    if(s.phase==='fall' && s.k>=1) {
      const drift=ConePhysics.forecast(s,dir);
      const x=drift.x*unit, y=floor-2, r=Math.min(8,Math.max(4,w*.07));
      const color=drift.fall?accent:drift.aligned?'#36705b':'#98602c';
      c.save();
      c.lineWidth=2.8;c.strokeStyle='#427962';
      c.beginPath();c.moveTo(px-reach(s)*unit,y);c.lineTo(px+reach(s)*unit,y);c.stroke();
      c.translate(x,y-r);c.scale(r/6,r/6);
      stroke(c,'M-6 0L0 -7L6 0L0 7Z','#fffcef',1.7,color);
      c.restore();
    }
    if(high&&!spill){
      c.save();c.translate(tx,topY-w*.53);c.scale(w/100,w/100);
      stroke(c,'M-8 0l-5-10M0-3v-12M8 0l6-10',accent,3.1);
      c.restore();
    }
    if(s.phase==='hold'||serve&&Math.abs(s.x-row.plate)<=26||crowned){
      const q=crowned?clamp(s.time/.37,0,1):0;
      const y=topY-w*.57-w*(1-q*q)*.44+Math.sin(pi*q)*w*.11;
      if(!crowned){
        c.save();c.globalAlpha=.36;stamp(c,7,tx,y,w*.34);c.restore();
        c.beginPath();c.arc(tx,y,w*.32,0,pi*2);c.strokeStyle='#d6ccb7';c.lineWidth=3;c.stroke();
        c.beginPath();c.arc(tx,y,w*.32,-pi/2,pi*(2*s.settle-.5));c.strokeStyle=sage;c.stroke();
      }else stamp(c,7,tx+w*.038,y,w*.36);
    }
    particles(s,w);
  }
  window.ConeArt={ready,fit,recipe,draw,scatter,stars,badge,clear:()=>{effects.length=0}};
})();