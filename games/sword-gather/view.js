window.GatherView = function (board, meter) {
  'use strict';
  const E = window.GatherEngine, {mix,distance,clamp,liveLight} = E;
  const art = window.GatherArt.draw;
  const c = board.getContext('2d'), m = meter.getContext('2d');
  const TAU=Math.PI*2, jade='#41796f', vermilion='#bd4933', gold='#ce812e', parchment='#fffaf0';
  const t=(key)=>window.BooplandI18n.t('sword-gather.'+key);
  const less=matchMedia('(prefers-reduced-motion: reduce)');
  const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
  function resize() {
    const box=board.getBoundingClientRect();
    const ratio=Math.min(3,window.devicePixelRatio||1);
    const width=Math.round(box.width*ratio), height=Math.round(box.height*ratio);
    if (board.width!==width || board.height!==height) {
      board.width=width;board.height=height;
      c.setTransform(width/480,0,0,height/432,0,0);
      c.lineJoin=c.lineCap='round';
      c.imageSmoothingQuality='high';
    }
  }
  function ellipse(p,rx,ry,fill,stroke,w=1.5) {
    c.beginPath();c.ellipse(p[0],p[1],rx,ry,0,0,TAU);
    if (fill) {c.fillStyle=fill;c.fill();}
    if (stroke) {c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  }
  function circle(p,r,...a) { ellipse(p,r,r,...a); }
  function arc(p,r,from,to,color,w) {
    c.beginPath(); c.arc(p[0],p[1],r,from,to);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function line(path,color,width,dash=[],offset=0) {
    c.setLineDash(dash);c.lineDashOffset=offset;c.strokeStyle=color;c.lineWidth=width;
    c.beginPath(); c.moveTo(...path[0].slice(0,2));
    for (let i=1;i<path.length;i++) c.lineTo(path[i][0],path[i][1]);
    c.stroke(); c.setLineDash([]);c.lineDashOffset=0;
  }
  function text(msg,p,color,size=16) {
    c.font='bold '+size+'px "Microsoft Yahei", system-ui, sans-serif';
    c.textAlign='center'; c.textBaseline='middle';
    c.lineWidth=5; c.strokeStyle=parchment;
    c.strokeText(msg,p[0],p[1]); c.fillStyle=color;c.fillText(msg,p[0],p[1]);
  }
  function shadow(x,y,w=26) {
    const g=c.createRadialGradient(x,y,0,x,y,w);
    g.addColorStop(0,'#69492436');g.addColorStop(.8,'#92683813');g.addColorStop(1,'#92683800');
    ellipse([x,y],w,6.5,g);
    ellipse([x+1,y],w*.69,3.3,'#76592d14');
  }
  function check(x,y,color=jade) {
    circle([x,y],10.8,color,parchment,2);
    line([[x-4.6,y],[x-1.3,y+3.6],[x+5.2,y-3.7]],parchment,2.75);
  }
  function cross(x,y) {
    circle([x,y],11.3,vermilion,parchment,2);
    line([[x-3.5,y-3.5],[x+3.5,y+3.5]],parchment,2.85);
    line([[x+3.5,y-3.5],[x-3.5,y+3.5]],parchment,2.85);
  }
  function sparkle(x,y,r,fill='#f7b34d') {
    c.beginPath(); c.moveTo(x,y-r);
    c.quadraticCurveTo(x,y,x+r*.8,y);c.quadraticCurveTo(x,y,x,y+r);
    c.quadraticCurveTo(x,y,x-r*.8,y);c.quadraticCurveTo(x,y,x,y-r);
    c.fillStyle=fill;c.fill();
  }
  const lessons=new WeakMap();
  function guide(level,now,start,s) {
    const path=level.route;
    const end=path.at(-1);
    line(path,'#fffaebef',5.5);
    line(path,'#598275b0',2.7,[6,8],-now*.018);
    let badge;
    if(level.foil) {
      if(!lessons.has(level)) {
        const record=E.trace(level);
        const span=E.windows(record).at(-1);
        const opening=E.cursor(record,Math.max(span?.[0]||record.d,path.length>1?record.path.at(-2)[2]:0)).hero;
        lessons.set(level,{record,opening});
      }
      const {record,opening}=lessons.get(level);
      // Highlight the final stretch on which the illustrated return works.
      line([opening,end],'#8fc7a562',15);
      line([opening,end],'#4d927d',2.2,[2,5]);
      if(s.count<record.count) {
        const p=E.cursor(record,s.count*E.step).hero;
        const color=s.count>=4?'#a46121':jade;
        if(distance(p,s.hero)>47) {
          badge=p;
          circle(p,12.8,parchment,color,1.95);
          text(String(s.count+1),p,color,16.5);
          arc(p,15,-Math.PI/2,-Math.PI/2+TAU*(s.d%E.step)/E.step,color,2.7);
          art(c,'sword',p[0]+21,p[1]-13,.222,-.79,1,.96);
        }
      }
    }
    for(let i=1;i<path.length-1;i++) {
      const p=path[i];
      if(badge&&distance(p,badge)<25)continue;
      circle(p,5.2,parchment,'#58846e',2);
      circle(p,2,'#74a994');
    }
    circle(end,23,'#d5e5cd9c','#729877',1.8);
    circle(end,13,null,'#86a47e');
    circle(end,5,'#59856b');
    if (start) {
      const a=path[0];
      const f=angle(a,path[1]);
      const q=mix(a,path[1],clamp(73/distance(a,path[1])));
      c.save(); c.translate(...q);c.rotate(f);
      line([[-10,-7],[0,0],[-10,7]],jade,3.6);c.restore();
      text(t('letGo'),[clamp(end[0],62,418),end[1]+(end[1]>310?-39:42)],jade,18);
      text(t('dragHere'),[clamp(a[0]+12,68,412),a[1]+(a[1]>318?-57:56)],'#745637',18);
    }
  }
  function highlight(p,k,now) {
    const q=(now/880)%1;
    circle(p,42+8*q,null,'rgba(178,123,56,'+(.32*(1-q))+')',2);
    circle(p,38,'#f4d69043','#cfab63',1.45);
    arc(p,38.4,1+k,1.82+k,'#b37736',2.4);
  }
  function motor(p) {
    const a=E.patrol(p,0),b=E.patrol(p,292);
    const v=[Math.sign(b[0]-a[0])*17,Math.sign(b[1]-a[1])*17];
    const left=[a[0]-v[0],a[1]-v[1]],right=[b[0]+v[0],b[1]+v[1]];
    line([left,right],'#50847c65',2.8,[2,5]);
    for (const [p,q] of [[left,right],[right,left]]) {
      c.save();c.translate(...p);c.rotate(angle(p,q));
      line([[6,-5],[0,0],[6,5]],'#4c807a',2.35);
      c.restore();
    }
  }
  function jadeRing(o,p,n,lit,small=false) {
    const [x,y]=o,ink=lit?jade:n?'#874870':'#346b9a';
    if(!small){
      // Number and colour both identify the pair, even when puppets move.
      line([o,p],ink+'80',1.6,[2,6]);
      circle(o,E.ringRadius,ink+'18',parchment,6);
      circle(o,E.ringRadius,null,ink,3.4);
      arc(o,E.ringRadius-4,-2.7,-1.85,'#fffdef',2);
      for(const sign of [-1,1])circle([x+sign*E.ringRadius,y],3.5,'#ffe8a5',ink,1.25);
    }
    text(String(n+1),[x,y+1],ink,small?13:17);
  }
  function guardMark(p,n,ok) {
    const [x,y]=p,ink=ok?jade:n?'#874870':'#346b9a';
    const edge=[[x-32,y-29],[x-21,y-33],[x-10,y-29],[x-11,y-14],[x-21,y-7],[x-31,y-14],[x-32,y-29]];
    line(edge,parchment,5);c.fillStyle=ink;c.fill();line(edge,ink,1.4);
    c.fillStyle=parchment;c.textAlign='center';c.textBaseline='middle';
    c.font='bold 15px system-ui';c.fillText(String(n+1),x-21,y-20);
  }
  function puppet(o,p,hits,KO,bump,now,shake) {
    const runner=o.length>3, armor=o[2]===2, r=armor?32:30;
    const ok=hits >= (o[2] || 1), x=p[0], y=p[1];
    const color=bump?vermilion:ok?jade:armor&&hits?gold:'#cf9761';
    const pulse=less.matches?0:Math.sin(now/466+x);
    const wobble=shake?Math.sin(shake*.032)*Math.max(0,1-shake/240):0;
    circle(p,r,bump?'#ef8b6840':ok?'#b7ddbb70':'#f4cc8b38',color,ok||bump?2.6:1.15);
    if (!KO && ok) arc(p,r+4,-1.9,-.5,jade,2.8);
    shadow(x,y+(KO?21:25));
    const name='post.'+(armor?'armor':runner?'run':'plain')+(KO?'.hit':'');
    art(c,name,x+(KO?3:0),y+(KO?5:pulse*.85)-4*wobble,.584,KO?1.15+wobble*.2:pulse*.025+wobble*.3,1,KO?.82:1);
    if (ok) check(x+22,y-21);
    else if (bump) cross(x+22,y-21);
    else if (armor) {
      for (let i=0;i<2;i++) {
        const v=[x+10+12*i,y-24];
        circle(v,6.5,i<hits?jade:parchment,'#806443',1.65);
        if (i<hits) circle(v,2.35,parchment);
      }
    }
    if (KO) {
      sparkle(x-16,y-17+2*pulse,8);sparkle(x-5,y-25+3*pulse,5);
    }
  }
  function lamp(p,on,warn,burnt,now) {
    const x=p[0],y=p[1];
    if (on && !burnt) {
      const g=c.createRadialGradient(x,y,5,x,y,45);
      g.addColorStop(0,'#ffbd406e');g.addColorStop(1,'#ffbd4000');circle(p,45,g);
    }
    circle(p,27,burnt?'#edc2b084':warn?'#ffb47f65':on?'#fee5a745':'#ebebdf40',warn?vermilion:on?'#c99447':'#a5aa98',warn?2.8:1.3);
    shadow(x,y+25,17);
    const sway=less.matches?0:Math.sin(now*.0026+p[0])*.06;
    art(c,'lamp.'+(burnt?'out':on?'on':'off'),x,y,.58,sway,1,on?1:.82);
    if (warn) cross(x+20,y-20);
    else if (on) sparkle(x+22,y-15,5.3+sway*32);
  }
  function swordMeter(s,live,fract) {
    m.clearRect(0,0,290,86);
    m.save();m.scale(2,2);m.lineJoin=m.lineCap='round';
    for(let i=0;i<4;i++) {
      const x=18+i*36;
      const filled=i<s.swords.length, retiring=i===0&&s.count>=4;
      m.fillStyle=retiring?'#f4d89d':filled?'#d6e5d7':'#e7e3d6';
      m.beginPath();m.roundRect(x-15,3,30,31,10);m.fill();
      art(m,'sword',x+2,16,.275,-.78,1,filled?1:.28);
      if(retiring) {
        m.beginPath(); m.moveTo(x-4,1.5); m.lineTo(x,6); m.lineTo(x+4,1.5);
        m.fillStyle='#b26b29'; m.fill();
      }
    }
    m.beginPath();m.moveTo(6,39);m.lineTo(139,39);m.lineWidth=3;m.strokeStyle='#d9cebc';m.stroke();
    if(fract>0) {
      m.beginPath();m.moveTo(6,39);m.lineTo(6+fract*133,39);m.lineWidth=3.5;m.strokeStyle=s.count>=4?gold:jade;m.stroke();
    }
    m.restore();meter.style.opacity=live?'1':'.74';
  }
  function burst(b,now) {
    const q=clamp((now-b.start)/b.life);
    if(q>=1||q<0||less.matches) return;
    const x=b.p[0],y=b.p[1],color=b.color;
    const ease=1-(1-q)**3;
    c.save(); c.globalAlpha=1-q;
    arc(b.p,10+26*ease,-2+ease,1.7+ease,color,3*(1-q)+.35);
    arc(b.p,15+29*ease,1.8+ease,3.35+ease,color,1.6*(1-q)+.4);
    for(let i=0;i<b.count;i++) {
      const a=(i*2.4+x*3), radius=(23+(i*13%35))*ease;
      const u=x+Math.cos(a)*radius,v=y+Math.sin(a)*radius+18*q*q;
      if(i%4===0) sparkle(u,v,9*(1-q)+1,b.color);
      else {
        c.save();c.translate(u,v);c.rotate(a+q*3);
        ellipse([0,0],2+5*(1-q),1.2+1.5*(1-q),i%3?color:'#efbb64');
        c.restore();
      }
    }
    c.restore();
  }
  // Magnify just the mechanics hidden by a fingertip. Repaint in scene
  // coordinates instead of copying pixels back from the high-DPI canvas.
  function loupe(v,progress) {
    const {s,f}=v,hero=s.hero;
    const r=54;
    const obstacles=f.posts.concat(s.level.lamps,s.level.rings||[],s.swords.filter(p=>distance(p,hero)>35));
    let score=Infinity, center, choice;
    for(let i=0;i<36;i++) {
      const a=i*TAU/12-Math.PI/2, reach=i<12?122:i<24?175:218;
      const p=[hero[0]+reach*Math.cos(a),hero[1]+reach*Math.sin(a)];
      if(p[0]<66||p[0]>414||p[1]<65||p[1]>367)continue;
      let cost=p[1]*.055+(i===v.lensSlot?-52:0)+(i<12?0:i<24?38:65);
      cost+=Math.max(0,p[1]-hero[1]-15)*(Math.abs(p[0]-hero[0])<98?1.55:.52);
      for(const o of obstacles)cost+=Math.max(0,r+38-distance(o,p))*4.6;
      for(const o of s.swords)cost+=Math.max(0,r-E.nearest(p,o,hero))*.47;
      if(v.guide)cost+=Math.max(0,r+26-distance(p,s.level.route.at(-1)));
      if(cost<score){score=cost;center=p;choice=i;}
    }
    if(!center)return;
    v.lensSlot=choice;
    const [x,y]=center;
    const ok=!f.reason,danger=f.reason==='lit';
    const hue=ok?jade:danger?vermilion:'#8b7254';
    line([mix(hero,center,.24),mix(hero,center,.72)],hue+'95',1.9,[2,5]);
    circle([x+2,y+4],r+2,'#796b4930');
    circle(center,r+2,'#fff9e9',hue,2.6);
    c.save();
    c.beginPath();c.arc(x,y,r-3,0,TAU);c.clip();
    c.translate(x,y);c.scale(1.24,1.24);c.translate(-hero[0],-hero[1]);
    f.posts.forEach(p=>{
      const near=distance(p,hero);
      if(near<80) {
        circle(p,E.gap,'#d8856333',near<46?vermilion:'#cb996e',1.5);
        circle(p,21,'#efbb74','#8d6248',1.7);
      }
    });
    s.level.rings?.forEach((p,i)=>{
      if(distance(p,hero)<72){
        circle(p,E.ringRadius,'#fcf5d6',i?'#874870':'#346b9a',2.8);
        jadeRing(p,f.posts[p[2]],i,f.hits[p[2]].length>0,true);
      }
    });
    s.level.lamps.forEach((p,i)=>{
      if(distance(p,hero)<72 && liveLight(s.level,s.count,i))
        circle(p,E.glow,'#f6ce7f',f.burns[i].length?vermilion:'#c39443',1.8);
    });
    s.swords.forEach((p,i)=>{
      const ray=f.rays[i], warn=ray.burning.length>0;
      const color=warn?vermilion:ray.list.length?jade:'#99aa93';
      line([p,hero],color,warn?3.3:2.5,warn?[5,4]:[]);
      if(distance(p,hero)<46) circle(p,5,parchment,color,2);
    });
    if(v.guide) {
      const p=s.level.route.at(-1);
      if(distance(p,hero)<61)circle(p,18,null,'#628864aa',1.8);
    }
    circle(hero,10.5,parchment,hue,2.1);
    if(ok)check(...hero.slice(0,2));
    else if(danger)cross(...hero.slice(0,2));
    else circle(hero,4.5,hue);
    c.restore();
    arc(center,r-2,-Math.PI/2,-Math.PI/2+TAU*progress,s.count>=4?gold:jade,3.6);
    const below=[x,y+36];
    ellipse(below,26,12,parchment,hue,1.4);
    text(f.caught+'/'+f.posts.length,below,hue,18);
  }
  function diagnosis(v,now) {
    const {s,f}=v, last=v.spans?.at(-1);
    if(last) {
      const p=E.cursor(s,(last[0]+last[1])/2).hero;
      if(distance(p,s.hero)>48) {
        circle(p,17,'#e1f0df99',jade,2);check(p[0],p[1]);
      }
    }
    f.hits.forEach((row,i)=>{
      if(row.length>=(s.level.posts[i][2]||1))return;
      const p=f.posts[i];
      const shift=now*.0013;
      for(let j=0;j<4;j++)arc(p,34,shift+j*TAU/4,shift+j*TAU/4+.8,vermilion,3.1);
    });
    f.rays.forEach((ray,i)=>{
      if(!ray.burning.length)return;
      const p=s.swords[i];
      circle(p,20,null,vermilion,2.8);
      cross(p[0]+13,p[1]-15);
    });
  }
  function show(v) {
    const {s,f,phase,time,bursts,returning,preview}=v;
    const now=less.matches?500:time, level=s.level, hero=s.hero;
    const start=s.d<1 && phase==='idle';
    const crash=s.crash>=0 || (phase==='end' && f.reason==='bump');
    const end=phase==='end', flight=phase==='fly';
    const nearEnd=flight||end;
    const progress=((s.d-E.step*(s.count-1))/E.step);
    const live=!(crash||nearEnd);
    const q=flight?returning:end&&!crash?1:0;
    const hasShot=live&&s.d>3;
    swordMeter(s,live,progress);
    c.clearRect(0,0,480,432);
    for(let x=48;x<=432;x+=64) for(let y=56;y<=376;y+=64) {
      circle([x,y],1.5,'#b8a58c5c');
    }
    if (v.guide && !nearEnd && !crash && !preview) guide(level,now,start&&level===window.GatherLevels[0],s);
    level.posts.forEach(o=>{if(o.length>3)motor(o);});
    if(s.d>0) {
      const path=E.trail(s);
      line(path,'#86694924',4.8);
      line(path,'#9a7b526a',1.7,[1,7],-now*.008);
      circle(s.path[0],5,parchment,'#a68857',1.9);
    }
    if(v.pending && v.origin && distance(v.origin,hero)>8) {
      const tone=crash||f.reason==='lit'?vermilion:jade;
      line([v.origin,hero],'#fffdf5c9',6);
      line([v.origin,hero],tone,2.4,[6,5]);
      circle(v.origin,7,parchment,tone,2.8);
    }
    if(v.edit && s.d<v.edit.d) {
      const ghost=[hero], tail=v.edit.d-s.d;
      const interval=Math.max(5,tail/160);
      for(let d=s.d+interval;d<v.edit.d;d+=interval) ghost.push(E.cursor(v.edit,d).hero);
      ghost.push(v.edit.hero);
      line(ghost,'#b765457a',2.6,[3,7]);
      const old=v.edit.hero;
      if(distance(old,hero)>38)cross(old[0],old[1]);
    }
    if(start||v.ask) highlight(hero,0,now);
    if (hasShot||nearEnd&&!crash) s.swords.forEach((p,i)=>{
      const ray=f.rays[i], warning=ray.burning.length>0;
      const strikes=ray.list.length>0, color=warning?vermilion:strikes?jade:'#648481a3';
      c.save();
      if(end) c.globalAlpha=.6;
      line([p,hero],'#fffef4cd',5);
      line([p,hero],color,warning?3.4:strikes?2.75:1.8,warning?[8,4]:strikes?[11,4]:[4,6],-now*.027);
      if (flight) {
        const tip=mix(p,hero,q),tail=mix(p,hero,Math.max(0,q-.42));
        line([tail,tip],warning?'#c65d4866':'#488e885f',10);
        line([tail,tip],'#fffef5',4.5);
        line([p,tip],color,1.7);
      }
      c.restore();
    });
    level.rings?.forEach((o,i)=>{
      const row=f.hits[o[2]],lit=!crash&&row.some(h=>!nearEnd||h.through<=q);
      jadeRing(o,f.posts[o[2]],i,lit);
      if(flight&&lit)sparkle(o[0]+15,o[1]-14,6);
    });
    level.lamps.forEach((o,i)=>{
      const warn=!crash && f.burns[i].length>0;
      const burnt=nearEnd && warn && f.burns[i].some(x=>x.t<=q);
      lamp(o,liveLight(level,s.count,i),warn,burnt,now);
    });
    level.posts.forEach((o,i)=>{
      const hits=crash?0:nearEnd?f.hits[i].filter(x=>x.t<=q).length:f.hits[i].length;
      puppet(o,f.posts[i],hits,nearEnd && hits>=(o[2]||1),s.crash===i,now,v.shake[i]?time-v.shake[i]:0);
      const shield=level.rings?.findIndex(r=>r[2]===i);
      if(shield>=0&&(!nearEnd||!hits))guardMark(f.posts[i],shield,hits>0);
    });
    s.swords.forEach((p,i)=>{
      const from=distance(p,hero);
      if(from<33 || start) return;
      const retire=i===0 && s.count>=4;
      const warn=f.rays[i].burning.length>0;
      const at=mix(p,hero,q);
      const dir=angle(p,hero);
      if(retire&&live) {
        circle(p,20,'#fee7ad82','#be8039',1.5);
        arc(p,20,-Math.PI/2,-Math.PI/2+TAU*progress,'#cb7022',3.7);
        if(progress>.6) sparkle(p[0]+16,p[1]-15,6+3*Math.sin(now*.016));
      } else if (live) {
        circle(p,14.5,warn?'#fde3ccad':'#edf3dbcc',warn?vermilion:'#91a687',1.1);
      }
      if(!end) art(c,'sword',at[0]+Math.cos(dir)*5,at[1]+Math.sin(dir)*5,.455,dir,1,1-q**9);
      if(end && !crash) {
        circle(p,6.5,parchment,warn?vermilion:jade,2.5);
        art(c,'sword',p[0],p[1],.3,dir,1,.69);
      }
    });
    if(live && s.d>0) {
      arc(hero,30,Math.PI*.18,Math.PI*.82,'#dbcbb1',3.2);
      arc(hero,30,Math.PI*.82-.64*Math.PI*progress,Math.PI*.82,s.count>=4?gold:jade,3.35);
    }
    if(end && f.reason && !crash)diagnosis(v,now);
    const step=!less.matches&&live && time-v.last<130 && !start;
    const face=v.face;
    const pose=crash?'hurt':nearEnd?'cast':step?(Math.floor(s.d/32)%2?'run':'stride'):'ready';
    const hop=step?Math.abs(Math.sin(s.d*.065))*3:Math.sin(now*.004)*1.15;
    const x=hero[0], y=hero[1]-hop, lean=step?Math.sin(s.d*.06)*.073:0;
    if (crash) circle(hero,33,'#f7906925',vermilion,2.8);
    if (flight) {
      arc(hero,30+8*q,TAU*q,TAU*q+2.1,jade,3);
      arc(hero,33+11*q,TAU*q+2.8,TAU*q+4.1,gold,2.3);
    }
    shadow(x,hero[1]+31,28);
    art(c,'hero.'+pose,x,y-1,.408,lean,face);
    if (end && !f.reason) {
      sparkle(x+26,y-24,7+Math.sin(now*.005)*2);
      sparkle(x+35,y-32,4);sparkle(x-26,y+16,5);
    }
    if (s.d>0 && live && distance(s.swords.at(-1),hero)<33) {
      const p=s.swords.at(-1);
      art(c,'sword',p[0]-face*12,p[1]+16,.28,-.81*face,face,.92);
    } else if(start) {
      art(c,'sword',hero[0]+face*26,hero[1]+9,.4,-.99*face,face);
    }
    bursts.forEach(b=>burst(b,time));
    if(live && v.touch && s.d>3)loupe(v,progress);
  }
  return {resize,show};
};
