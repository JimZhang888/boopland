'use strict';
const HoopArt = (() => {
  const art = {};
  const ready = Promise.all(['pup','ball','star'].map(name => new Promise((ok,fail) => {
    const img = new Image();
    img.onload = () => { art[name] = img; ok(); };
    img.onerror = fail;
    img.src = name+'.webp';
  })));
  const {xRatio,clamp,point,zone,predict,landingScore}=Court;
  const pi=Math.PI, tau=pi*2, taupe='#785337', green='#25715c';
  const field=document.querySelector('#field');
  let c=field.getContext('2d'), W,H,top,rim,range,ballR,starR,dpr,k,pupH,netH,back;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const X=x=>xRatio(x)*W, Y=h=>rim-h*range;
  let effects=[], time=0, kick=-1, bank=-1, cheer=-1, fail=-1;
  let previews=null, previous='';
  let lastHoop=null, coast=0, drift=0;
  function paper(){
    let s= document.createElement('canvas');s.width=s.height=170;
    const ctx=s.getContext('2d'), data=ctx.createImageData(s.width,s.height);
    for(let i=0;i<data.data.length;i+=4){
      data.data[i]=105;data.data[i+1]=77;data.data[i+2]=34;data.data[i+3]=Math.random()**3*12;
    }
    ctx.putImageData(data,0,0);
    document.documentElement.style.setProperty('--grain','url('+s.toDataURL()+')');
  }
  function path(color,line,coords,fill){
    c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let j=2;j<coords.length;j+=2)c.lineTo(coords[j],coords[j+1]);
    if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=line;c.strokeStyle=color;c.stroke()}
  }
  function oval(x,y,w,h,fill,stroke,line=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
  }
  function sprite(img,x,y,w,angle=0){
    const h=w*img.height/img.width;
    c.save();c.translate(x,y);c.rotate(angle);c.drawImage(img,-w/2,-h/2,w,h);c.restore();
  }
  function drawCourt() {
    const ctx=c;
    back=document.createElement('canvas');
    back.width=field.width;back.height=field.height;
    c=back.getContext('2d');
    c.scale(dpr,dpr);c.lineCap='round';c.lineJoin='round';
    const side=W*.043, base=H-pupH*.31, line='#e7d3b074';
    // Court chalk keeps the landing plane and side bounds visible.
    path(line,1.8*k,[side,top*.8,side+1,base,W-side,base-1,W-side,top*.8]);
    const r=Math.min(W*.168,range*.265), y=rim-range*.48;
    oval(W/2,y,r,r,'#efb56c0c',line,1.65*k);
    path(line,1.5*k,[W/2,top*.7,W/2,base]);
    path('#eace993d',1.4*k,[side,y,W-side,y]);
    for(let x of [side,W-side]){
      c.save();c.translate(x,y);if(x>W/2)c.scale(-1,1);
      c.beginPath();c.arc(0,0,r*.86,-pi/2,pi/2);c.strokeStyle=line;c.stroke();c.restore();
    }
    c.setLineDash([4*k,7*k]);path('#b4895899',1.5*k,[side,rim,W-side,rim]);c.setLineDash([]);
    for(let i=0;i<=4;i++){
      const x=X(i);
      oval(x,rim,4*k,4*k,'#fff6e6','#c09b65',1.25*k);
      path('#c19c6a77',1.4*k,[x-4*k,base,x+4*k,base]);
    }
    c=ctx;
  }
  function resize(){
    const box=field.getBoundingClientRect();
    W=box.width;H=box.height;
    if(!W||!H)return;
    dpr=Math.min(2.5,window.devicePixelRatio||1);
    field.width=Math.round(W*dpr);field.height=Math.round(H*dpr);
    c.scale(dpr,dpr);c.lineCap='round';c.lineJoin='round';
    k=clamp(Math.min(W/535,H/435),.81,1.58);
    ballR=clamp(Math.min(.036*W,.048*H),13,32);
    starR=clamp(Math.min(.047*W,.06*H),16,40);
    pupH=Math.min(.259*W,H*.212);
    netH=Math.min(.091*W,H*.097);
    rim=H-pupH-netH-11*k;
    top=starR*1.66+7*k;range=rim-top;
    drawCourt();
  }
  function lines(a,from,color,size,dash){
    const steps=84;
    const until=(!a.drop&&a.dx===0&&from===0) ? .5 : 1;
    c.beginPath();
    for(let i=0;i<=steps;i++){
      let p=point(a,from+(until-from)*i/steps);
      if(!i)c.moveTo(X(p.x),Y(p.h));else c.lineTo(X(p.x),Y(p.h));
    }
    c.strokeStyle=color;c.lineWidth=size*k;c.setLineDash(dash.map(q=>q*k));c.stroke();c.setLineDash([]);
  }
  function star(g,mode,lit) {
    const x=X(g.x),y=Y(g.h), r=starR;
    const pulse=reduced.matches?0:Math.sin(time*4);
    c.save();c.translate(x,y);
    if (mode===0) {
      c.setLineDash([3*k,4*k]);oval(0,0,r*.72,r*.72,'#fff7e9d9','#bb9c6e',1.3*k);
      c.setLineDash([]);
      c.globalAlpha=.44;sprite(art.star,0,0,r*1.05);
    } else {
      if(mode===3){c.globalAlpha=.62;c.setLineDash([3*k,4*k])}
      const u=mode===2 ? .82 : 1;
      c.scale(u,u);
      oval(0,0,r*1.22,r*1.22,lit?'#d6edd0b0':'#fff3bb9d',lit?green:'#dd9b3f',1.6*k);
      const size=1.96*r;
      sprite(art.star,0,0,size,-.06+.055*pulse);
      if(mode===1)for(let i=0;i<5;i++){
        const angle=i*tau/5-pi*.5+.35;
        const m=r*(1.37+.035*pulse);
        path(lit?green:'#ce8131',1.9*k,[Math.cos(angle)*m,Math.sin(angle)*m,Math.cos(angle)*(m+.14*r),Math.sin(angle)*(m+.14*r)]);
      }
    }
    c.restore();
  }
  function arrow(x,y,d,len,color,w,banked){
    const a=d===0?0:d*.81;
    c.save();c.translate(x,y);c.rotate(a);
    path(color,w,[0,len*.45,0,-len*.42]);path(color,w,[-len*.39,-len*.06,0,-len*.46,len*.39,-len*.06]);
    if(banked)path(color,w*.7,[-len*.27,-len*.76,len*.27,-len*.76]);
    c.restore();
  }
  function basket(ctx,x,y,half,net,pup,scale,active,dirs,squish=0,blink=0,over=false){
    const last=c;c=ctx;
    c.save();c.translate(x,y);
    c.lineCap='round';c.lineJoin='round';
    const b=net*.96, feet=net+pup*.912;
    oval(-1,feet,pup*.51,pup*.045,'#b9844924');
    oval(-2,feet,pup*.4,pup*.026,'#96632f20');
    const ph=pup-(squish*.5);
    c.drawImage(art.pup,-ph*.443,feet-ph,ph*.886,ph);
    c.translate(0,squish);
    const rope='#a57446', ink='#82502d';
    // Knotted cords and a stitched lower hoop sit behind the colour bands.
    const foot=Math.min(half*.8,ph*.34);
    const top=half*.94;
    for(let i=0;i<=8;i++){
      let u=i/4-1, v=(i+1)/4-1;
      path(rope,1.25*scale,[u*top,3*scale,u*foot,b]);
      if(i<8){
        path('#b68b5499',1.1*scale,[u*top,5*scale,v*foot,b]);
        path('#b68b5499',1.1*scale,[v*top,5*scale,u*foot,b]);
      }
    }
    path(rope,3.2*scale,[-foot,b,0,b*1.01,foot,b]);
    path('#e7b168',1.35*scale,[-foot,b-.7*scale,foot,b-.7*scale]);
    const lip=net*.37;
    oval(0,1,half-.1*scale,lip*.65,'#f7d39e',ink,1.35*scale);
    for(let j=-1;j<2;j++){
      const x0=half*(j*2-1)/3,x1=half*(j*2+1)/3,mid=(x0+x1)/2;
      const fill=j===active?(blink?'#b4482b':'#2c8068'):over?'#eeb85f':j?'#efad68':'#f7d08c';
      c.beginPath();c.moveTo(x0,-lip*.18);
      c.quadraticCurveTo(mid,-lip*.29,x1,-lip*.18);
      c.lineTo(x1*(j===1 ? .94 : 1),net*.61);
      c.quadraticCurveTo(mid,net*.83,x0*(j===-1 ? .94 : 1),net*.61);
      c.closePath();
      c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=1.3*scale;c.stroke();
      c.save();c.clip();
      c.setLineDash([1.5*scale,3*scale]);
      path('#81503166',.9*scale,[x0,net*.55,mid,net*.63,x1,net*.55]);
      c.restore();
      path('#fff7db99',1.15*scale,[x0+3*scale,1*scale,x1-3*scale,1*scale]);
      if(!over){
        const dir=dirs[j+1];
        arrow(mid*.98,net*.326,Math.sign(dir?.dx||0),net*.466,j===active?'#fffceb':'#674022',2.15*scale,dir?.wall!=null);
      }
    }
    c.restore();c=last;
  }
  function wall(x,hot){
    const y0=top-starR,y1=rim-12*k;
    const x0=X(x)+(x<0?-ballR:ballR);
    path('#9a653c',8*k,[x0,y0,x0,y1]);
    path(hot?'#ffca6d':'#ce8660',5*k,[x0,y0,x0,y1]);
    c.setLineDash([6*k,6*k]);path('#fff0c7',1.6*k,[x0,y0,x0,y1]);c.setLineDash([]);
  }
  function event(name,p,chain) {
    if(name==='catch'||name==='won')kick=time;
    if(name==='bank')bank=time;
    if(name==='won')cheer=time;
    if(name==='left'||name==='right')fail=time;
    if(['star','bank','won','catch'].includes(name)){
      effects.push({name,x:p.x,h:p.h,start:time,chain});
    }
  }
  function sparks(){
    effects=effects.filter(f=>time-f.start<.69);
    for(const f of effects){
      const u=(time-f.start)/.69;
      let x=X(f.x),y=Y(f.h);
      c.save();c.globalAlpha=Math.min(1,(1-u)*2);
      const star=f.name==='star', won=f.name==='won';
      if(!reduced.matches){
        if(!won)oval(x,y,starR*(.8+u*1.6),starR*(.8+u*1.6),null,star?'#efb23a99':'#77ae9899',1.8*k*(1-u));
        for(let j=0;j<(won?26:star?12:6);j++){
          const a=won?j*2.4:j*2.399;
          const dy=won?-Math.abs(Math.cos(a)):Math.cos(a);
          const d=(.8+u*(won?7:star?2.2:1.4))*(1+(j%3)*.2)*starR;
          const x0=x+Math.sin(a)*d,y0=y+dy*d+u*u*20*k;
          path(['#eeae37','#4d966f','#dd7547'][j%3],2.4*k,[x0,y0,x0+4*k*Math.sin(a),y0+dy*5*k]);
        }
      }
      if(star){
        c.fillStyle='#875022';c.font='bold '+17*k+'px Georgia';c.textAlign='center';
        const ty=clamp(y-(reduced.matches?0:32*k*u),20*k,H-20*k);
        c.strokeStyle='#fff9ea';c.lineWidth=4*k;
        const t=f.chain>1?'×'+f.chain:'+1';
        c.strokeText(t,x,ty);c.fillText(t,x,ty);
      }
      c.restore();
    }
  }
  function draw(level,s,dt,readyState,countdown=0,queued=null) {
    if(!back||!art.pup)return;
    time+=dt;
    c.clearRect(0,0,W,H);c.drawImage(back,0,0,W,H);
    const a=s.flight,pos=point(a,s.t),g=level.goals[s.score];
    const z=zone(level,a.to,s.hoop), n=landingScore(s);
    const key=[level.id,level.mirror,level.lap,a.to,n].join('.');
    if(previous!==key){
      previews=[-1,0,1].map(d=>predict(level,a.to,n,d));
      previous=key;
    }
    const last=n>=level.goals.length||s.jumps>=level.limit;
    const candidate=last||z==null?null:previews[z+1];
    const good=candidate?.hits.length>0;
    if(a.wall!=null||previews.some(p=>p?.wall!=null)){
      wall(-.5,time-bank<.19);wall(4.5,time-bank<.19);
    }
    if(!s.outcome){
      lines(a,s.t,'#b0783ebd',2,[3,5]);
      if(candidate){
        lines(candidate,0,good?green:'#659a85',good?3:2.3,[5,6]);
        if(candidate.to!==a.to)oval(X(candidate.to),rim,6*k,6*k,'#fff6dd','#699982',1.7*k);
        if(candidate.wall!=null){
          const h=point(candidate,(candidate.wall-candidate.x)/candidate.dx).h;
          oval(X(candidate.wall),Y(h),5*k,5*k,'#fff5d8','#c37a37',1.65*k);
        }
      }
    }
    if(g){
      const next=level.goals[s.score+1];
      if(next && (next.twin || Math.hypot(W*(xRatio(next.x)-xRatio(g.x)),range*(next.h-g.h))>starR*2.08))
        star(next,next.twin?2:0,good&&candidate.hits.some(hit=>hit.i===s.score+1));
      star(g,s.score===n&&s.t<a.reveal?3:1,good&&s.score===n);
    }
    const cx=s.hoop*W,half=W*level.half,miss=z==null;
    // The skates leave two quick strokes. The hoop itself always tracks input.
    if(lastHoop!=null&&dt>0&&Math.abs(s.hoop-lastHoop)>.14*dt){
      drift=Math.sign(s.hoop-lastHoop);
      coast=.2;
    }
    lastHoop=s.hoop;
    if(coast>0&&!reduced.matches){
      const rear=cx-drift*pupH*.48, y=rim+netH+pupH*.8;
      c.save();c.globalAlpha=Math.min(.7,coast*4);
      path('#b88955',1.7*k,[rear,y,rear-drift*20*k,y+1]);
      path('#c49a60',1.4*k,[rear-drift*2*k,y-6*k,rear-drift*13*k,y-6*k]);
      c.restore();coast-=dt;
    }
    const t=time-kick, squish=t<.28&&!reduced.matches?Math.sin(pi*t/.28)*netH*.14:0;
    if(readyState&&!reduced.matches&&s.jumps===0){
      for(let d of [-1,1]){
        const x=cx+d*(half+17*k+Math.sin(time*4)*3*k);
        const y=rim+netH*.45;
        if(x>15*k&&x<W-15*k){
          path('#926432ab',2.4*k,[x-d*5*k,y-5*k,x,y,x-d*5*k,y+5*k]);
          path('#926432ab',2*k,[x-d*10*k,y,x,y]);
        }
      }
    }
    const won=s.outcome==='won';
    const finishOffset=won?Math.min(1,(time-cheer)*4.5):0;
    const bx=X(pos.x),by=Y(pos.h)+finishOffset*ballR*.35;
    let fall=0;
    if(s.outcome==='left'||s.outcome==='right')fall=reduced.matches?0:Math.min(1,(time-fail)*3)**2*(H-rim+2*ballR);
    if(!reduced.matches&&!s.outcome&&s.t>.05){
      const t0=Math.max(0,s.t-.049),p=point(a,t0);
      for(let i of [-1,1]){
        let x=X(p.x)+i*ballR*.51,y=Y(p.h);
        path('#e79b4966',1.9*k,[x,y,x+(bx-X(p.x))*.8,y+(by-y)*.8]);
      }
    }
    if(!s.outcome||miss){
      const dot=miss?'#bd4529':green;
      const x=X(a.to),y=rim-12*k;
      oval(x,y,7.2*k,7.2*k,dot,'#fffbed',2*k);
      path(dot,2*k,[x-4*k,y-15*k,x,y-11*k,x+4*k,y-15*k]);
    }
    if(candidate&&queued!=null){
      const x=queued*W,y=rim-44*k,hit=X(candidate.to);
      const offset=zone(level,candidate.to,queued),ink='#415c92';
      c.save();
      c.setLineDash([4*k,3*k]);
      path(ink,2*k,[x-half,y-7*k,x+half,y-7*k,x+half,y+7*k,x-half,y+7*k,x-half,y-7*k],'#f4f6ffff');
      path(ink,1.6*k,[hit,y+8*k,hit,rim]);
      c.setLineDash([]);
      for(const d of [-1,0,1]){
        const middle=x+d*2*half/3;
        c.fillStyle=offset===d?ink:'#d1dbef';
        c.fillRect(middle-half/3+2*k,y-4*k,half*2/3-4*k,8*k);
      }
      oval(hit,y,6*k,6*k,offset==null?'#bd4529':ink,'white',2*k);
      c.restore();
    }
    sprite(art.ball,bx,by+fall,ballR*2,reduced.matches?0:s.t*(a.dx<0?-pi:pi)*1.2);
    const settle=won&&n>=level.goals.length;
    basket(c,cx,rim,half,netH,pupH,k,last?null:z,previews,squish,0,last);
    if(settle)oval(bx,rim-2*k,ballR*.6,1.4*k,'#99602777');
    sparks();
    if(countdown>0){
      oval(W/2,H*.44,30*k,30*k,'#fff8dfed',green,2*k);
      c.textAlign='center';c.font='bold '+32*k+'px Georgia';c.fillStyle=green;
      c.fillText(Math.ceil(countdown),W/2,H*.44+10*k);
    }
  }
  function diagram(canvas){
    const ctx=canvas.getContext('2d');
    basket(ctx,220,60,174,72,192,2,1,[{dx:-1},{dx:0},{dx:1}]);
    ctx.drawImage(art.ball,305,0,58,60);
  }
  function reset(){lastHoop=null;coast=0;effects=[];kick=bank=fail=cheer=-1;time=0;previous=''}
  paper();
  return {ready,resize,draw,reset,event,diagram};
})();
