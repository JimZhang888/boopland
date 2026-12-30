(() => {
  'use strict';
  if(!window.CometPaint||!window.CometEngine)return;
  const {stamp,shine,rabbits,gold,hot}=CometPaint;
  const {W,H,SAFE,clamp,dist,project,contact,PICK}=CometEngine;
  const edge=12, tau=2*Math.PI, board=document.querySelector('#board');
  const c=board.getContext('2d'), bg=document.createElement('canvas');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scale=1, rotate=false, width=W, height=H, tick=0, facing=false, particles=[];
  const v=p=>rotate?{x:H-p.y,y:W-p.x}:p;
  const pos=(x,y)=>rotate?{x:W-y,y:H-x}:{x,y};
  function segment(ctx,pts,stroke,size,dash=[]){
    if(!pts.length)return;
    ctx.lineCap=ctx.lineJoin='round';ctx.setLineDash(dash);
    ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);
    ctx.lineWidth=size;ctx.strokeStyle=stroke;ctx.stroke();ctx.setLineDash([]);
  }
  function oval(ctx,x,y,r,h,color,line=0,dash=[]) {
    ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,tau);
    if(line){ctx.setLineDash(dash);ctx.lineWidth=line;ctx.strokeStyle=color;ctx.stroke();ctx.setLineDash([])}
    else {ctx.fillStyle=color;ctx.fill()}
  }
  function halo(ctx,x,y,r,color,flat=1) {
    ctx.save();ctx.translate(x,y);ctx.scale(1,flat);
    const g=ctx.createRadialGradient(0,0,r*.21,0,0,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
  }
  function pin(ctx,x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);
    for(let i=0;i<4;i++){
      ctx.quadraticCurveTo(x,y,x+Math.cos(i*Math.PI/2)*r*.85,y+Math.sin(i*Math.PI/2)*r);
    }
    ctx.fill();
  }
  function paper(ctx,w,h){
    function rim(d,r,color,lw,dash=[]){
      ctx.beginPath();ctx.roundRect(-d,-d,w+2*d,h+2*d,r);
      if(!lw){ctx.fillStyle=color;ctx.fill()}
      else{ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.stroke();ctx.setLineDash([])}
    }
    rim(11.7,21,'#b6c6a6');
    rim(11.4,21,'#6d795f',1.4);
    rim(9.8,19,'#eff1d7',1.4);
    rim(6,15,'#6d876c',1.25,[4,4]);
    rim(1.8,10,'#fff8df',2.8);
    const wash=ctx.createLinearGradient(0,h,w,0);
    wash.addColorStop(0,'#fbefd6');wash.addColorStop(.57,'#fff5df');wash.addColorStop(1,'#fff8e8');
    rim(0,8,wash);
    rim(-2,7,'#87551912',4.5);rim(0,8,'#89795a',1.6);
    for(const x of [1,w-1])for(const y of [1,h-1]){
      oval(ctx,x,y,3.9,3.9,'#7e7256');oval(ctx,x,y,3,3,'#dbad6c');oval(ctx,x+.6,y-1,1.5,1,'#fff0c0');
    }
    let seed=4927;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<w*h/16;i++){
      const x=rand()*w,y=rand()*h;
      ctx.fillStyle=rand()>.5?'#9264430c':'#ffffff62';ctx.fillRect(x,y,.4+rand()*1.9,.42);
    }
  }
  function resize(portrait){
    rotate=portrait;width=rotate?H:W;height=rotate?W:H;
    const box=board.parentNode.getBoundingClientRect(),w=width+edge*2,h=height+edge*2;
    const zoom=Math.min(box.width/w,box.height/h);
    board.style.width=(w*zoom)+'px';board.style.height=(h*zoom)+'px';
    scale=Math.min(3,zoom*Math.min(devicePixelRatio||1,3));
    bg.width=board.width=Math.round(w*scale);bg.height=board.height=Math.round(h*scale);
    const a=bg.getContext('2d');a.scale(scale,scale);a.translate(edge,edge);paper(a,width,height);
  }
  function map(x,y){
    const rect=board.getBoundingClientRect();
    return pos((x-rect.left)*(width+24)/rect.width-edge,(y-rect.top)*(height+24)/rect.height-edge);
  }
  function mirror(ctx,a,b) {
    const pts=[a,b];
    segment(ctx,pts.map(p=>({x:p.x-1,y:p.y+2})),'#995f3e27',13);
    segment(ctx,pts,'#58665e',12);
    segment(ctx,pts,'#8fb6bb',9);
    segment(ctx,pts.map(p=>({x:p.x,y:p.y-1.5})),'#daebe4',3.2);
    segment(ctx,pts,'#658d91',1.3,[5,6]);
    for(const {x,y} of pts){
      oval(ctx,x,y,6,6,'#54655e');oval(ctx,x,y,4.5,4.5,'#f0bf79');
      oval(ctx,x+.6,y-1,2,1.3,'#ffe9bc');
    }
  }
  function cup(ctx,p,used=false){
    const {x,y}=p;
    if(used){
      oval(ctx,x,y,15,15,'#7e9a8380',1.4,[3,5]);
      segment(ctx,[{x:x-6,y},{x:x-1,y:y+5},{x:x+6,y:y-5}],'#749578',2);
      return;
    }
    oval(ctx,x,y+2,21,21,'#97582931');oval(ctx,x,y,20,20,'#476853');
    oval(ctx,x,y-.5,18.2,18.2,'#a9ceaa');oval(ctx,x,y,15,15,'#e0eabb',1.6,[4,3]);
    oval(ctx,x,y,12,12,'#46695a');oval(ctx,x,y+2,10,9,'#5d8b75');
    pin(ctx,x,y,8,'#fcf1cb');
  }
  function diagram(ctx,mode){
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.save();ctx.scale(ctx.canvas.width/260,ctx.canvas.height/133);
    if(mode==='board'){
      mirror(ctx,{x:90,y:95},{x:167,y:24});
      segment(ctx,[{x:12,y:50},{x:110,y:50},{x:110,y:4}],'#cb6748',4,[6,10]);
      stamp(ctx,hot,54,50,56,-.2);
    }else if(mode==='cup'){
      ctx.save();ctx.translate(181,66);ctx.scale(2.35,2.35);cup(ctx,{x:0,y:0});ctx.restore();
      segment(ctx,[{x:29,y:65},{x:130,y:65}],'#cc7051',4,[6,10]);stamp(ctx,hot,69,65,66,.18);
    }else if(mode==='launch'){
      segment(ctx,[{x:14,y:101},{x:204,y:36},{x:241,y:91}],'#cf6550',5,[6,11]);
      stamp(ctx,gold,64,84,66);stamp(ctx,hot,169,47,59,-.16);
    }else{
      const lost=mode==='lost',won=mode==='won';
      halo(ctx,128,119,76,'#b8874c40',.13);
      for(let i=0;i<3;i++)segment(ctx,[{x:26+i*4,y:60+i*11},{x:50+i*4,y:57+i*11}],'#bf935e',1.7);
      stamp(ctx,rabbits[lost?3:won?2:0],123,65,140,lost?.2:-.04);
      if(lost)stamp(ctx,hot,190,38,56,.26);
      else {
        stamp(ctx,gold,218,51,48,.12);shine(ctx,218,51,24,.14);
        pin(ctx,185,25,8,'#e6a634');pin(ctx,231,97,6,'#ebba61');
        if(won){pin(ctx,57,31,11,'#e3a339');pin(ctx,88,96,5,'#edbd48')}
      }
    }
    ctx.restore();
  }
  function effect(type,p) {
    if(reduced.matches || type==='near')return;
    const n=type==='bounce'?3:type==='catch'?9:12;
    for(let i=0;i<n;i++){
      const a=i*tau/n+Math.random()*.45, k=30+Math.random()*62;
      particles.push({x:p.x,y:p.y,dx:Math.cos(a)*k,dy:Math.sin(a)*k,
        age:0,life:type==='bounce'?.19:.46,r:type==='bounce'?2.5:6,
        color:type==='bounce'?'#c45f48':type==='catch'?'#66a175':i%2?'#efb02f':'#e58d32'});
    }
  }
  function tracePath(b,t){
    const pts=b.path.concat([b]),out=[];
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],z=pts[i],end=z.t??b.born;
      if(end<t)continue;
      if(!out.length){
        const ratio=clamp((t-a.t)/Math.max(.000001,end-a.t),0,1);
        out.push(v({x:a.x+(z.x-a.x)*ratio,y:a.y+(z.y-a.y)*ratio}));
      }
      out.push(v(z));
    }
    return out;
  }
  function comet(s,b,loser){
    const p=v(b),lit=b.live;
    c.save();
    if(s.dead&&!loser)c.globalAlpha=.27;
    if(s.won)c.globalAlpha=.25;
    const pts=tracePath({...b,t:s.t},s.t-.28);
    segment(c,pts,lit?'#f3996359':'#f4b07458',8);
    segment(c,pts,lit?'#e66d46bd':'#da915b88',2.5);
    if(!s.dead&&!s.won){
      const line=project(s,b,.32).map(v);
      segment(c,line,lit?'#bb452b9a':'#c8785078',1.8,[2,5]);
    }
    if(!lit){
      oval(c,p.x,p.y,15,15,'#fff9e5ae');
      c.beginPath();c.arc(p.x,p.y,15,-Math.PI/2,-Math.PI/2+tau*clamp((s.t-b.born)/SAFE,0,1));
      c.lineWidth=2;c.strokeStyle='#c0774c';c.stroke();
      c.globalAlpha*=.47;
    }
    if(loser)oval(c,p.x,p.y,17,17,'#b5392b',2.2);
    stamp(c,hot,p.x,p.y,29,b.id*.79);
    c.restore();
  }
  function showLoss(s,b) {
    const pts=b.path.concat([b]).map(v).slice(-6),p=v(s.bunny);
    segment(c,pts,'#fff8ee',5);
    segment(c,pts,'#bb4e35',2.8,[6,5]);
    for(const q of pts.slice(1,-1))oval(c,q.x,q.y,4,4,'#bf563a');
    // Keep the number on the actual pickup, even when earlier bank shots
    // have dropped out of the short red trail after a long chase.
    const first=b.source?v(b.source):pts[0];
    if(b.path.length>5 && b.source && Number.isFinite(b.launchX)){
      const line=project({...s,cups:[]},{...b.source,dx:b.launchX,dy:b.launchY},47).map(v);
      segment(c,line,'#bb4e3599',2.6,[4,5]);
      const end=line.at(-1),prev=line.at(-2);
      if(dist(prev,end)>6){
        c.save();c.translate(end.x,end.y);
        c.rotate(Math.atan2(end.y-prev.y,end.x-prev.x));
        segment(c,[{x:-7,y:-4},{x:0,y:0},{x:-7,y:4}],'#ad4932',2);
        c.restore();
      }
    }
    let a=clamp(first.x,19,width-19),z=clamp(first.y,15,height-15);
    if(dist(first,p)<56){
      // If it returned to its launch point, pull the number outside both
      // silhouettes and use a leader to keep the original location clear.
      const around=[-1,1].flatMap(sign=>[
        {x:first.x,y:first.y+sign*57},{x:first.x+sign*57,y:first.y}
      ]).filter(q=>q.x>17&&q.y>17&&q.x<width-17&&q.y<height-17);
      const clearance=q=>Math.min(dist(q,p),dist(q,v(b)),dist(q,v(s.stars[0])));
      const best=around.sort((u,w)=>clearance(w)-clearance(u))[0];
      if(best){
        a=best.x;z=best.y;
        segment(c,[first,best],'#ae573e',1.8);
      }
    }
    oval(c,a,z,14,14,'#ac4230');
    c.textAlign='center';c.textBaseline='middle';c.font='bold 14px sans-serif';c.fillStyle=white;c.fillText(b.id,a,z+1);
    oval(c,p.x,p.y,30,30,'#b94231',2,[4,5]);
  }
  const white='#fffdf4';
  function draw(s,phase,target,now,elapsed,touch=false) {
    c.imageSmoothingQuality="high";
    tick=reduced.matches?0:now/1000;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,board.width,board.height);
    c.drawImage(bg,0,0);
    c.setTransform(scale,0,0,scale,edge*scale,edge*scale);
    const p=v(s.bunny),aim=target&&v(target),lit=s.stars[0],cur=lit&&v(lit);
    const ready=phase==='ready',live=phase==='play',lost=s.dead,won=s.won;
    for(const [x,y,u,z] of s.rails)mirror(c,v({x,y}),v({x:u,y:z}));
    for(const q of s.cups)cup(c,v(q),q.used);
    if(ready&&!s.count&&cur){
      const a=cur.x-p.x,b=cur.y-p.y,d=Math.hypot(a,b),f=clamp((d-37)/d,.18,.96);
      const point=k=>({x:p.x+a*k,y:p.y+b*k});
      const tip=point(f);
      if(d>85){
        segment(c,[point(33/d),tip],'#80926798',2.4,[3,7]);
        c.save();c.translate(tip.x,tip.y);c.rotate(Math.atan2(b,a));
        segment(c,[{x:-9,y:-5},{x:0,y:0},{x:-9,y:5}],'#739064',2.4);c.restore();
      }
    }
    if(live && target && cur){
      const dx=target.x-s.bunny.x,dy=target.y-s.bunny.y,d=Math.hypot(dx,dy);
      if(d>7){
        if(dist(cur,aim)>PICK){
          oval(c,aim.x,aim.y,6,6,'#618061',1.6);
          segment(c,[p,aim],'#74916870',1.6,[2,6]);
        }
        if(contact(s.bunny.x-lit.x,s.bunny.y-lit.y,dx,dy,PICK,1)!==Infinity){
          const path=project(s,{...lit,dx:dx/d*s.speed,dy:dy/d*s.speed},.62).map(v);
          segment(c,path,'#c0663eba',2,[3,5]);
          const end=path.at(-1),prev=path.at(-2);
          c.save();c.translate(end.x,end.y);c.rotate(Math.atan2(end.y-prev.y,end.x-prev.x));
          segment(c,[{x:-7,y:-4},{x:0,y:0},{x:-7,y:4}],'#ba6433',1.8);c.restore();
        }
      }
    }
    for(let i=s.stars.length-1;i>0;i--){
      const q=v(s.stars[i]);
      c.globalAlpha=lost?.18:.43;
      stamp(c,gold,q.x,q.y,34,i*.42);c.globalAlpha=1;
      if(i===1&&!lost)oval(c,q.x,q.y,21,21,'#c99045a6',1.45,[3,5]);
    }
    if(cur){
      if(lost)c.globalAlpha=.32;
      const x=cur.x,y=cur.y,r=25+1.25*Math.sin(4*tick),tilt=.08*Math.sin(tick*3.6);
      halo(c,x,y,45,'#ffd84985');halo(c,x,y+23,20,'#ac702d4b',.24);
      shine(c,x,y,r,tilt);stamp(c,gold,x,y,r*2,tilt);
      pin(c,x-24,y-18,4.6,'#df8e21');pin(c,x+24,y+12,3,'#de8c1d');c.globalAlpha=1;
    }
    if(s.track.length>1){
      const recent=s.track.filter(q=>s.t-q.t<(lost?1.2:.23)).map(v);
      segment(c,recent,lost?'#638273c4':'#9b825467',2.1,[3,6]);
    }
    if(live&&s.charged){
      const b=CometEngine.incoming(s),r=CometEngine.REACH;
      oval(c,p.x,p.y,r,r,b?'#377c65':'#56746070',b?2.5:1.5,[5,7]);
      if(b){
        const q=v(b);
        oval(c,q.x,q.y,21,21,'#fdf5c6',6);
        oval(c,q.x,q.y,21,21,'#287357',3);
      }
    }
    if(s.parry&&s.t-s.parry.t<.45){
      const q=v(s.parry);
      segment(c,[p,q],'#fdf7cf',6);
      segment(c,[p,q],'#3f9074',3,[5,5]);
      shine(c,q.x,q.y,18,0);
    }
    const killer=s.balls.find(b=>b.id===lost);
    for(const b of s.balls)if(b!==killer)comet(s,b,false);
    if(killer)showLoss(s,killer);
    const dir=(aim||cur||p).x-p.x;
    if(Math.abs(dir)>3)facing=dir<0;
    const running=live&&aim&&dist(p,aim)>2;
    const leap=running?Math.sin(tick*23):Math.sin(tick*3);
    const pose=won?2:lost?3:running&&leap<-.22?1:0;
    const size=ready&&!s.count?71:won?68:55;
    halo(c,p.x,p.y+size*.39,size*.46,'#ac77455e',.2);
    if(won){halo(c,p.x,p.y,79,'#ffdb5872');shine(c,p.x,p.y,35,tick*.2)}
    const close=s.balls.some(b=>b.live&&dist(b,s.bunny)<50);
    if(!won&&!lost&&close)oval(c,p.x,p.y,23,23,'#cd5c47c4',1.7,[3,5]);
    stamp(c,rabbits[pose],p.x,p.y-leap*(running?2:1),size,leap*.04+(lost?.2:0),facing);
    if(killer)comet(s,killer,true);
    // When a thumb hides the bunny, put incoming directions outside the
    // contact patch. The arrow moves inward as the collision approaches.
    if(touch&&live&&aim){
      const radius=clamp(34*(width+24)/board.clientWidth,28,57);
      if(dist(p,aim)<radius*.88){
        oval(c,p.x,p.y,radius,radius,'#69835ca6',1.7,[3,6]);
        for(const b of s.balls){
          if(!b.live)continue;
          const q=v(b),d=dist(q,p);
          if(d>radius+70)continue;
          c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
          c.beginPath();c.arc(0,0,radius,-.48,.48);
          c.lineWidth=3.5;c.strokeStyle='#b9422a';c.stroke();
          const a=radius+Math.max(1,(d-21)*.17);
          segment(c,[{x:a+7,y:-6},{x:a,y:0},{x:a+7,y:6}],'#ac3428',3.2);c.restore();
        }
      }
    }
    for(let i=particles.length-1;i>=0;i--){
      const q=particles[i];q.age+=elapsed;
      if(q.age>=q.life){particles.splice(i,1);continue}
      const at=v({x:q.x+q.dx*q.age,y:q.y+q.dy*q.age});
      pin(c,at.x,at.y,q.r*(1-q.age/q.life),q.color);
    }
    if(ready && s.count)oval(c,p.x,p.y,33+Math.sin(tick*4)*2,33+Math.sin(tick*4)*2,'#68895bba',1.8,[5,6]);
  }
  const title=document.querySelector('#shoot').getContext('2d');
  stamp(document.querySelector('#countArt').getContext('2d'),gold,38,38,74,.16);
  for(let i=0;i<3;i++)segment(title,[{x:7+12*i,y:56+13*i},{x:77,y:27+i*14}],'#bb8550',3);
  stamp(title,gold,93,39,72,.21);
  pin(title,49,20,10,'#d89935');
  window.CometScene={map,draw,resize,diagram,effect,reset(){particles=[];facing=false}};
})();
