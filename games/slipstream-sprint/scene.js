(() => {
  'use strict';
  if(!window.VeloArt || !window.RoadRace)return;
  const {start,rider,oval,path,line,label,at,done,team,cream,moss,ink}=VeloArt;
  const R=RoadRace, clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  function setup(canvas){
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2.25);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    const ctx=canvas.getContext('2d');
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);start(ctx);
    return {ctx,w,h};
  }
  function flag(ctx,x,y,k=1){
    at(x,y,-.06);ctx.scale(k,k);
    path('M0 0L0 -35M0 -35Q5 -39 13 -36T27 -35L27 -16Q22 -14 14 -17T0 -16Z',cream,ink,1.8);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      ctx.fillStyle=(i+j)%2?cream:'#4a4940';
      ctx.fillRect(.5+i*6.4,-35+j*6+Math.sin((i-1.5)*1.5)*1.05,6.55,6.18);
    }
    oval(0,-38,2.35,2.35,'#e19c44',ink,1);done();
  }
  function finish(ctx,x,y,z,k){
    const d=Math.max(4,Math.min(14,k*14)),n=Math.round((z-y)/d);
    ctx.fillStyle='#fffef1';ctx.fillRect(x,y,d*2+3,z-y);
    ctx.fillStyle='#5b5548';
    for(let i=0;i<n;i++)ctx.fillRect(x+2+(i%2)*d,y+(z-y)/n*i,d+.1,(z-y)/n+.2);
    line('#55483e',1.7,x,y,x,z);line('#fffdf5',2,x-1.8,y,x-1.8,z);
    flag(ctx,x,y,Math.min(1.05,k*1.6));
  }
  function chevron(ctx,x,y,k,rot,col){
    at(x,y,rot);ctx.scale(k,k);
    path('M-10 -10L1 -10L11 0L1 10L-10 10L0 0Z',col,null);done()
  }
  function wake(ctx,s,b,X,Y,k,pitch,sec,t){
    const f=R.reach(sec),on=b.id===s.behind&&!s.bikes[0].hot;
    const y0=Y(b.l),x=X(b.tip),dy=(d)=>y0+pitch*R.slip(d,sec);
    const g=ctx.createLinearGradient(x-f*100*k,0,x-128*k,0);
    g.addColorStop(0,'#94c67403');g.addColorStop(.65,on?'#7dc580a8':'#86c89269');g.addColorStop(1,'#79bb8850');
    ctx.beginPath();
    for(const sign of [-1,1]){
      for(let i=0;i<=28;i++){
        const z=sign===1?1-i/28:i/28,d=1.22+z*(f-1.22);
        const xp=x-d*100*k,yp=dy(d)+sign*pitch*(.04+Math.sqrt(z)*.31);
        if(i===0&&sign<0)ctx.moveTo(xp,yp);else ctx.lineTo(xp,yp)
      }
    }
    ctx.closePath();ctx.fillStyle=g;ctx.fill();
    for(const sign of [-1,1]){
      ctx.setLineDash([10*k+2,8*k+2]);ctx.lineDashOffset=t*25;
      ctx.beginPath();
      for(let i=0;i<=24;i++){
        const z=i/24,d=1.46+z*(f-1.86),dx=x-d*100*k,y=dy(d)+sign*pitch*(.09+Math.sqrt(z)*.22);
        if(i)ctx.lineTo(dx,y);else ctx.moveTo(dx,y);
      }
      ctx.strokeStyle=on?'#509265':'#6ba775a8';ctx.lineWidth=1.35;ctx.stroke();
      ctx.setLineDash([]);
    }
    for(let j=0;j<3;j++){
      const d=2.32+j*.38-((t*1.8)%1)*.18;
      chevron(ctx,x-d*100*k,dy(d),k*1.28,0,on?'#407a55':'#679867')
    }
  }
  function route(canvas,s,ghost){
    const {ctx,w,h}=setup(canvas);
    const c=R.tracks[s.id],p=s.bikes[0],left=9,right=w-23;
    const X=x=>left+clamp(x/c.m,0,1)*(right-left);
    const profile=[0];
    c.legs.forEach((sec,i)=>profile.push(profile[i]+sec.hill*((c.legs[i+1]?.x??c.m)-sec.x)));
    const low=Math.min(...profile),high=Math.max(...profile);
    const Y=i=>h-10-(profile[i]-low)/(high-low||1)*Math.max(0,h-34);
    c.legs.forEach((sec,i)=>{
      const x=X(sec.x),end=X(c.legs[i+1]?.x??c.m);
      const y=Y(i),y1=Y(i+1);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(end,y1);ctx.lineTo(end,h);ctx.lineTo(x,h);ctx.closePath();
      ctx.fillStyle=sec.hill?'#dfc68e55':'#cbd6c257';ctx.fill();
      line('#c5b89e',3.5,x,y,end,y1);
      if(p.x>sec.x)line('#d87437',3.5,x,y,Math.min(end,X(p.x)),y+(y1-y)*Math.min(1,(X(p.x)-x)/(end-x)));
      if(i)oval(x,y,2.7,2.7,'#fff5de','#b29573',1.25);
      if(p.x>=sec.x&&p.x<(c.legs[i+1]?.x??c.m)+.01){
        const d=y+(y1-y)*(X(p.x)-x)/(end-x);
        oval(X(p.x),d,5.2,5.2,'#e16f28',cream,2);
      }
      if(c.legs.length>1&&end-x>21&&h>=32){
        const symbol=sec.side>0?'↓':sec.side?'↑':sec.wind>0?'→':sec.wind?'←':sec.hill>0?'↗':sec.hill?'↘':'·';
        label(symbol,(x+end)/2,(y+y1)/2-14,16,moss);
      }
    });
    // Personal best travels along the same elevation profile, above the rider dot.
    if(ghost && s.t>0){
      const ms=s.t*1000;
      let index=ghost.findIndex(v=>v>ms);
      const from=(index-1)*5;
      const x=index<1?c.m:from+Math.min(c.m-from,5)*(ms-ghost[index-1])/(ghost[index]-ghost[index-1]);
      const i=c.legs.indexOf(R.segment(c,x));
      const u=(x-c.legs[i].x)/((c.legs[i+1]?.x||c.m)-c.legs[i].x);
      const y=Y(i)+(Y(i+1)-Y(i))*u;
      line('#5b7882',1.3,X(x),y-5,X(x),y-11);
      oval(X(x),y-12,5,5,'#fff7e7','#547584',1.5);
      line('#547584',1.15,X(x),y-15,X(x),y-12,X(x)+2.5,y-11);
    }
    flag(ctx,right,Y(profile.length-1),Math.min(.57,(Y(profile.length-1)-1)/40));
  }
  function draw(canvas,s,t,status,you){
    const {ctx,w,h}=setup(canvas);
    if(w<4||h<4)return;
    const p=s.bikes[0],c=R.tracks[s.id],sec=R.segment(c,p.x);
    const practice=c.lanes===2;
    const k=Math.min(w/(practice?620:720),h/(practice?406:565),1.74);
    const pitch=Math.min(k*(practice?283:232),(h-k*122)/c.lanes);
    const top=-(pitch*c.lanes)*.5+34*k,bot=top+pitch*c.lanes;
    const scale=k*100;
    const lead=p.tip-Math.max(...s.bikes.slice(1).map(b=>b.tip));
    const closing=clamp((c.m-p.tip)/7,0,1);
    const offsetBack=clamp((lead+1)*.071,0,.27)*closing;
    const focus=(practice?.432:.386)+offsetBack;
    const finishPan=clamp((2.5-c.m+p.tip)/2.5,0,1);
    const pan=Math.min(w*(.69-focus),scale*1.85)*finishPan;
    const X=x=>(x-p.tip)*scale+w*focus+pan;
    const Y=l=>top+pitch*(l+.5)+k*45;
    const i=c.legs.indexOf(sec);
    const ramp=clamp((p.x-sec.x)/6,0,1);
    const gradient=sec.hill*ramp+(c.legs[i-1]?.hill||0)*(1-ramp);
    const slope=(-.022-gradient*.077)*Math.min(1,h*2.15/w);
    at(0,h/2);ctx.transform(1,slope,0,1,0,-slope*w/2);
    // Chalk road, distance stakes and moving shoulder strips
    const wash=ctx.createLinearGradient(0,top,0,bot);
    wash.addColorStop(0,'#ecdbba');wash.addColorStop(.14,'#f6e8cf');wash.addColorStop(1,'#efddbd');
    ctx.fillStyle=wash;ctx.fillRect(0,top,w,bot-top);
    const stride=scale*2;
    const offset=X(0)%stride;
    for(let j=0;j<2;j++){
      const y=j?bot:top;
      line('#c6a578',1,0,y,w,y);line('#fff5dc',3,0,y+(j?-5:5)*k,w,y+(j?-5:5)*k);
      for(let x=offset-stride;x<w;x+=stride){
        line('#c8784ab3',4*k,x,y,x+stride*.42,y);
        line('#efd2a6',2*k,x,y+2*k,x+stride*.36,y+2*k);
      }
    }
    for(let j=1;j<c.lanes;j++){
      ctx.setLineDash([stride*.56,stride*.44]);ctx.lineDashOffset=-offset;
      line('#fffdf0',Math.max(2,4*k),0,top+pitch*j,w,top+pitch*j);
      ctx.setLineDash([]);
    }
    for(let i=0;i<54;i++){
      const y=top+(i*67.13%97)/97*(bot-top);
      const x=((i*73.39*scale-p.x*scale)%(w+60)+w+60)%(w+60)-34;
      line(i%2?'#b391652c':'#fff6da94',1.3*k,x,y,x+scale*(.06+i%5*.09),y-.4);
    }
    for(let m=Math.max(10,Math.floor((c.m-p.x-14)/10)*10);m<=Math.min(c.m,c.m-p.x+16);m+=10){
      const x=X(c.m-m),size=clamp(k,.45,1);
      if(x<28*size||x>w-32*size)continue;
      at(x,top);ctx.scale(size,size);
      line('#926e4f',3,0,0,0,-15);
      path('M-28 -11L-29 -35Q-29 -39 -24 -39L24 -39L30 -25L24 -11Z',cream,'#9d805e',1.6);
      label(m+'m',-1,-24,15);done();
    }
    if(X(c.m)<w+60 && X(c.m)>-40)finish(ctx,X(c.m),top,bot,k);
    ctx.save();ctx.beginPath();ctx.rect(0,top,w,bot-top);ctx.clip();
    for(const b of s.bikes.slice(1))wake(ctx,s,b,X,Y,k,pitch,sec,t);
    if(sec.wind||sec.side){
      for(let j=0;j<10;j++){
        const speed=sec.wind>0?38:-95;
        const x=((j*137+t*speed)%(w+95)+w+95)%(w+95)-60;
        const y=top+((j*107+t*sec.side*78)%(bot-top)+(bot-top))%(bot-top);
        at(x,y,sec.side?-.84*sec.side:0);
        ctx.scale(k,k);
        path('M-18 -6 Q6 -8 37 -7 M0 2Q18 1 54 1',null,'#fffdf6ce',2.6);done();
      }
    }
    ctx.restore();
    for(const b of s.bikes.slice().sort((a,b)=>a.l-b.l||b.id-a.id)){
      const x=X(b.tip),y=Y(b.l);
      if(x<-12||x>w+k*220)continue;
      if(b.hot){
        for(let i=0;i<5;i++){
          const left=x-(184+((i*37+t*200)%34))*k,base=y-(24+i*16)*k;
          line(team[b.id][1]+'96',2*k,left,base,left-(i%2?24:48)*k,base+.5);
        }
      }
      if(!b.id){
        if(s.reserve>0||s.surge||s.window){
          const count=s.surge||s.window?3:Math.floor(3*s.reserve+.01);
          for(let i=0;i<3;i++)chevron(ctx,x-(168-23*i)*k,y-118*k,k*.95,0,
            i<count?(s.surge||s.window?'#e5831f':'#317452'):'#95735156');
        }
        oval(x-91*k,y+2*k,k*110,k*13,'#e9a3515c','#d98843',1.4);
      }
      rider(b,x,y,k,t,{hill:sec.hill,side:sec.side,wind:sec.wind,blink:(t+b.id*.8)%4>3.89});
      if(b.turn){
        chevron(ctx,x-12*k,y-127*k,Math.max(.8,k*1.15),b.turn*Math.PI/2,team[b.id][1]);
      }
    }
    const u=X(p.tip)-174*k,v=Y(p.l)-154*k;
    at(u,v,-slope);
    const tagK=clamp(k*1.15,.8,1.16);ctx.scale(tagK,tagK);
    const bw=Math.max(20,you.length*4.4+6);
    ctx.fillStyle='#af4b24';ctx.beginPath();ctx.roundRect(-bw,-14,bw*2,24,8);ctx.fill();
    path('M-3 9L4 16L9 8Z','#af4b24',null);
    label(you,0,-1.6,14,'#fff9ea');done();
    if(!s.id&&p.to===1&&p.x<30&&s.dr<.3&&!p.hot){
      const x=X(p.x)-k*211,y=Y(.5)-k*14;
      for(let j=0;j<2;j++)chevron(ctx,x,y-k*(j*20+Math.sin(t*5)*5),1.25*k,-Math.PI/2,moss);
    }
    done();
    // When a wheel is beyond the crop, preserve its lane, team and gap.
    const markers=[];
    for(const b of s.bikes.slice(1)){
      const x=X(b.tip);
      if(x>=w+92*k||x<4){
        const dir=x<4?-1:1;
        const a=dir>0?w-26:26;
        let y=clamp(h/2+Y(b.l)-58*k+slope*(a-w/2),18,h-18);
        while(markers.some(m=>m.dir===dir&&Math.abs(m.y-y)<23))y+=b.l<1?24:-24;
        markers.push({dir,y});
        ctx.fillStyle=team[b.id][1];ctx.beginPath();ctx.roundRect(a-24,y-11,48,22,10);ctx.fill();
        label((dir<0?'‹ ':'')+Math.round(Math.abs(p.tip-b.tip))+'m'+(dir>0?' ›':''),a,y,12,cream);
      }
    }
  }
  function photo(canvas,s){
    const {ctx,w,h}=setup(canvas);
    const first=s.photo[0],second=first.id?s.photo.find(v=>!v.id):s.photo[1];
    const gap=first.tip-second.tip;
    // Reproject both bikes on separate timing strips, at the identical instant.
    const k=Math.min(h/414,w/445,1.42);
    const x=w*.757,span=Math.min(gap*100*k,x-210*k);
    ctx.fillStyle='#f4e6ca';ctx.fillRect(0,0,w,h);
    line(cream,3,0,h/2,w,h/2);
    finish(ctx,x,0,h,k);
    const award=Math.min(1.18,w/460,h/260);
    at(w*.146,h*.226,-.11);ctx.scale(award,award);
    path('M-18 9L-26 45L-10 37L-3 49L5 19L15 47L22 36L35 41L19 6Z','#c9653f','#89482f',1.5);
    oval(1,0,29,29,'#d9a24f','#926336',1.9);oval(0,-2,28,28,'#f8d17d','#966337',1.8);
    oval(0,-2,22,22,'#ffe3a1','#c18c47',1.4);label('1',0,-1,30,'#9f542d');
    path('M-21 -10Q-18 -21 -5 -23 M-34 -4L-45 -8M-28 -21L-36 -30M-10 -34L-12 -44M35 -14L44 -20',null,'#cc8238',2.4);done();
    const bikes=[first,second];
    for(let i=0;i<2;i++){
      const b=bikes[i],y=h*(i*.5+.47),bx=x-i*span;
      rider(b,bx,y,k,s.t);
      line(team[b.id][1],1.4,bx,y-70*k,bx,y+4*k);
      if(i&&span>24){
        line('#936c48',1.4,bx,y-31*k,x,y-31*k);
        if(span<gap*100*k-.01){
          const mid=(x+bx)/2;
          line('#f4e6ca',8,mid-4,y-31*k,mid+4,y-31*k);
          line(ink,1.8,mid-6,y-26*k,mid-1,y-36*k);line(ink,1.8,mid,y-26*k,mid+5,y-36*k);
        }
      }
    }
    flag(ctx,x+22*k,Math.min(53,h*.38),Math.min(.91,k*1.3));
    at(12,12);
    path('M0 14V0H14',null,ink,1.6);done();
    at(w-12,h-12,Math.PI);path('M0 14V0H14',null,ink,1.6);done();
  }
  window.RoadView={draw,photo,route};
})();