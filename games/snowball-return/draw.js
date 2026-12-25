(() => {
  'use strict';
  const art=window.SnowArt, match=window.SnowMatch;
  const field=document.getElementById('field'), ctx=field.getContext('2d');
  const court=document.getElementById('court'), tags=[...document.querySelectorAll('.tag')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const call=document.getElementById('call'), ringText=document.getElementById('ringText'), burst=document.getElementById('burst');
  const needle=document.getElementById('needle'), beat=document.getElementById('beat'), shot=document.getElementById('shot');
  const t=(key,values)=>BooplandI18n.t('snowball-return.'+key,values);
  const tau=Math.PI*2;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const setText=(el,str)=>{ if(el.textContent!==str) el.textContent=str; };
  let w,h,cx,cy,unit,r,ax,ay,px,tagHeight;
  function resize() {
    w=field.clientWidth||320; h=field.clientHeight||380;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    field.width=Math.round(w*dpr); field.height=Math.round(h*dpr);
    ctx.setTransform(field.width/w,0,0,field.height/h,0,0);
    ctx.lineJoin=ctx.lineCap='round';
    unit=Math.min(w/468,h/459,1.77);
    cx=w*.5;
    r=Math.max(29,unit*64);
    cy=h-Math.max(52,unit*107);
    px=Math.max(12,Math.min(19,Math.round(17*unit)));
    tagHeight=h*.01+px*1.25+17;
    ax=Math.max(w*.244,(w-355*unit)*.5);
    ay=tagHeight+unit*105;
    court.style.setProperty('--left',ax+'px');
    court.style.setProperty('--tag',px+'px');
    call.style.top=Math.max(tagHeight+10,ay+unit*43)+'px';
    ringText.style.top=cy+r+px*1.19+'px';
  }
  function line(x,y,u,v,color,width) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function dot(x,y,radius,color,ratio=1) {
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,radius,radius*ratio,0,0,tau);ctx.fill();
  }
  function circle(x,y,rad,a,b,color,weight) {
    ctx.beginPath();ctx.arc(x,y,rad,a,b);ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
  }
  function tag(s,i) {
    const type=match.action(s,i), count=s.wall[i], el=tags[i];
    const label = type==='scarf'||type==='interrupt' ? t(type) : t(type,{n:count});
    setText(el.firstElementChild,label);
    const num=s.mode==='bare'?0:count;
    if(el.lastElementChild.children.length!==num) el.lastElementChild.replaceChildren(...Array.from({length:num},()=>document.createElement('em')));
    if(el.dataset.type!==type) el.dataset.type=type;
  }
  function position(side) {return side?w-ax:ax;}
  function rival(s,i,clock) {
    const x=position(i), side=i?-1:1, age=s.time-s.since;
    const since=s.time-(s.event?.at??-5);
    const hit=s.event && s.event.target===i && s.event.kind!=='miss' && since<.49;
    const next=s.balls.find(b=>b.from-s.time>-.48);
    let pose='idle';
    if (s.mode==='bare') pose=i===s.side?'scarf':'charge';
    else if(next&&s.side===i&&!s.ready) pose=s.time<next.from?'draw':'throw';
    if(hit) pose='hit';
    if(s.result==='lost') pose='happy';
    const bounce=reduced.matches?0:Math.sin(clock*2.95+i*3.2)*2.15;
    const jump=hit ? -Math.sin(since*6.38)*9 : pose==='throw' ? -Math.sin((s.time-next.from)*6.5)*7 : 0;
    const y=ay+(bounce+jump)*unit;
    const blink=!reduced.matches && !hit && (clock+1.34*i)%4.7<.13;
    dot(x-5*unit,ay+108*unit,111*unit,'#945a3421',.095);
    art.animal(ctx,x,y,unit,i,pose,blink,hit?side*.055:0);
    art.bank(ctx,x,ay,unit);
    if(s.mode!=='bare'&&s.wall[i]>0) {
      const rise=age<.23&&s.turn>1&&['scarf','interrupt'].includes(s.event?.kind)?1-age/.23:0;
      art.wall(ctx,x,ay+unit*10*rise,unit,s.wall[i],s.weak===i);
    }
    tag(s,i);
  }
  function spray(x,y,f,side,n=16,win=false) {
    const a=clamp(f);
    if (a===1) return;
    ctx.save();ctx.globalAlpha=(1-a*a)*.96;
    for(let j=0;j<n;j++) {
      const angle=j*2.4, distance=(26+j%6*16)*unit;
      const u=x+Math.cos(angle)*distance*a*1.3;
      const v=y+(Math.sin(angle)-.82)*distance*a+unit*58*a*a;
      const radius=(2+j%5)*unit;
      if(win&&j%3===0) dot(u,v,radius,'#df9d3c');
      else {dot(u,v,radius+1,'#90b2c1');dot(u,v,radius,'#fffefa');}
    }
    ctx.restore();
  }
  function ring(s,live) {
    const x=cx,y=cy,edge=live?'#39755c':'#7894a0';
    dot(x,y,r*1.03,live?'#d8edcfb3':'#e2eff16b');
    circle(x,y,r+2,-1.35,4.86,live?'#7fa86391':'#9dbaca80',Math.max(2,unit*4.6));
    circle(x,y,r,-1.68,4.65,edge,Math.max(2,unit*2.9));
    circle(x,y,r-5,-2.5,-.68,'#fffefa',2);
    const b=s.balls[0];
    if(b&&!s.ready) {
      // The two blue strokes meet when the ball centre touches the rim.
      // The green arc then runs out exactly at the far rim.
      const lead=clamp(1-(b.open-s.time)/.7);
      const remaining=clamp((b.end-s.time)/(b.end-b.open));
      const span=Math.PI*lead*remaining;
      if(span>.01) circle(x,y,r+5,Math.PI*.5-span,Math.PI*.5+span,
        live?'#538359':'#4b849c',Math.max(2.7,unit*4.1));
    }
    if(!live) {
      ctx.setLineDash([3*unit,8*unit]);
      circle(x,y,r*.41,0,tau,'#99b4b8',Math.max(1,1.65*unit));ctx.setLineDash([]);
    }
    for (let i=0;i<4;i++) {
      const a=i*Math.PI/2, dx=Math.cos(a), dy=Math.sin(a);
      line(x+dx*r*.91,y+dy*r*.91,x+dx*r*1.07,y+dy*r*1.07,edge,unit*3);
    }
    if(live) for(const sign of [-1,1]) for (let i=0;i<3;i++) {
      const a=-.32-i*.35, dx=sign*Math.cos(a),dy=Math.sin(a), d=r*1.14;
      line(x+dx*d,y+dy*d,x+dx*(d+unit*(i===1?15:10)),y+dy*(d+unit*(i===1?15:10)),'#cc8531',Math.max(2,3.6*unit));
    }
  }
  function hands(s,live,clock) {
    const p=s.hit ? clamp((s.time-s.hit.at)/.44) : 0;
    for(let i=0;i<2;i++){
      const sign=i?1:-1;
      const move=Math.sin(p*Math.PI), cold=s.time<s.lock?.66:0;
      const distance=r*(1.62-(live?.26:0)-.85*move-cold);
      const y=cy+unit*(54-55*move+(reduced.matches?0:2*Math.sin(clock*2)));
      art.hand(ctx,cx+distance*sign,y,unit*.84,i,-sign*(.42+.39*move+cold));
    }
  }
  function spot(side,route,f) {
    const sign=side?1:-1;
    const bx=position(side)-sign*55*unit, by=ay+31*unit;
    // The banked and lobbed paths share the same last straight through the hoop.
    const entry=cx+sign*r*.23, top=cy-r*.97319;
    const dx=entry-bx,dy=top-by;
    const bend=route==='c'?sign*Math.min(.18*w,dy*.68)*Math.sin(f*Math.PI)**2:0;
    const lob=route==='l'?Math.min(85*unit,dy*.43):0;
    const hop=route==='b' ? dy*.39*Math.sin(f*Math.PI)*Math.sin(f*Math.PI*1.7) : 0;
    return [bx+dx*f*(1.6-.6*f)+bend, by+dy*f*(.27+.73*f)-lob*Math.sin(f*Math.PI)+hop];
  }
  function through(side,p) {
    const u=2*p-1;
    return [cx-(side?1:-1)*r*.23*u,cy+r*.97319*u];
  }
  function trail(s,b) {
    if(!b) return;
    const flown=s.ready?0:clamp((s.time-b.from)/(b.open-b.from));
    ctx.save();ctx.lineWidth=Math.max(1.5,unit*2.4);ctx.strokeStyle='#6c94a8b8';
    ctx.setLineDash([unit*5,unit*10]);
    // Retain a faint path back to the thrower as the ball enters the hoop.
    for(const [from,to,opacity] of [[0,flown,.6],[flown,1,1]]) {
      if(from>=to) continue;
      ctx.globalAlpha=opacity;ctx.beginPath();
      for(let j=0;j<=32;j++) ctx.lineTo(...spot(s.side,b.type,from+(to-from)*j/32));
      ctx.stroke();
    }
    ctx.restore();
  }
  function ball(s,b) {
    if(s.time<b.from) return;
    const f=clamp((s.time-b.from)/(b.open-b.from)), p=clamp((s.time-b.open)/(b.end-b.open));
    const [x,y]=f<1?spot(s.side,b.type,f):through(s.side,p);
    const radius=r*(.26+.16*f+.10*p);
    const [tx,ty]=p>.08?through(s.side,p-.08):spot(s.side,b.type,Math.max(0,f-.08));
    const a=Math.atan2(y-ty,x-tx);
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    for(let i=-1;i<=1;i++) {
      const v=radius*i*.51;
      line(-radius*1.1,v,-radius*(i===0?1.94:1.48),v,'#7295a7aa',Math.max(1.6,2.5*unit));
    }
    ctx.restore();
    art.ball(ctx,x,y,radius,f*2+p*.8);
    if (b.count) {
      ctx.save();
      ctx.font='bold '+Math.max(12,radius*1.07)+'px Georgia,serif';
      ctx.fillStyle=b.count===1?'#3b626e':'#995126';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(String(b.count),x,y+1);
      ctx.restore();
    }
  }
  function returnBall(s) {
    const hit=s.hit, sign=hit.target?1:-1;
    const f=clamp((s.time-hit.at)/(hit.until-hit.at));
    const t=clamp((f-.1)/.9);
    let [x,y]=through(s.side,hit.p);
    const toY=ay+(s.mode==='bare'?25:64)*unit;
    x+=(position(hit.target)-x)*t*(.6+.4*t)+sign*Math.sin(t*3.14)*unit*28;
    y+=(toY-y)*t*(1.55-.55*t);
    const radius=r*(.48-.26*t);
    if(t>.1) {
      line(x-sign*unit*7,y+radius,x-sign*unit*16,y+radius+unit*18,'#599876a1',3*unit);
      line(x+sign*unit*5,y+radius+2,x-sign*unit*1,y+radius+unit*14,'#59987695',2*unit);
    }
    art.ball(ctx,x,y,radius,-t*3);
  }

  // A sliding tick predicts the rim. Keep the last contact on the strip
  // during its return, but yield to the second ball before it arrives.
  function timing(s,live) {
    const b=s.balls[0],e=s.event;
    const incoming=b&&(b.open-s.time<=.54 || b.attempt || (!s.hit && s.time>=b.from));
    const recent=!incoming&&(s.hit || (e&&s.time-e.at<1.05?e:null));
    const count=recent?recent.count:b?.count;
    const outcome=recent?.grade||(recent?.p!=null?match.grade(recent.p):'');
    const p=recent ? recent.p : b ? (s.time-b.open)/(b.end-b.open) : null;
    const pos=p==null?(outcome==='early'?6:94):p<0?
      25*clamp(1+(s.time-b.open)/.54):25+50*clamp(p);
    const missed=recent?.kind==='miss';
    needle.style.left=pos.toFixed(2)+'%';
    needle.hidden=!!missed && outcome==='dropped';
    setText(shot,count? t('ballNo',{n:count}):b&&!recent?t('shot'+b.type):t('timingTitle'));
    setText(beat,b?.attempt==='mash'?t('mash'):s.ready?t('now'):live?(match.grade(p)==='perfect'?t('perfect'):t('now')):
      outcome?t(outcome):s.time<s.lock?t('early'):'');
    needle.parentElement.classList.toggle('locked',b?.attempt==='mash');
    const tone=missed?'miss':outcome==='perfect'||live?'on':'';
    if(beat.dataset.tone!==tone)beat.dataset.tone=tone;
  }
  function paint(s,clock) {
    if(field.clientWidth!==w || field.clientHeight!==h) resize();
    ctx.clearRect(0,0,w,h);
    const live=match.can(s), b=s.balls[0], e=s.event, age=e?s.time-e.at:10;
    rival(s,0,clock);rival(s,1,clock);
    ring(s,live);
    trail(s,b);
    hands(s,live,clock);
    s.balls.slice().reverse().forEach(b=>ball(s,b));
    if(s.hit) returnBall(s);
    if(e && age<.65 && !reduced.matches) {
      if(e.kind==='miss') spray(cx,cy+r*.84,age/.61,e.target);
      else {
        spray(position(e.target),ay+50*unit,age/.6,e.target,20,s.result==='won');
        if(e.kind==='interrupt') for(let i=-1;i<=1;i+=2)
          art.ball(ctx,position(e.target)+i*unit*(42+70*age),ay+unit*(47+113*age),unit*(20-26*age));
      }
    }
    const hasBurst=e&&age<.88;
    let pop='';
    if(hasBurst&&e.kind!=='miss') {
      pop=e.kind==='scarf'?t('scarf'):e.kind==='single'?'+1':e.kind==='interrupt'?t('stopped'):
        e.kind==='drill'?t(e.grade):s.mode==='bare'?t('broken'):t('damage',{n:e.kind==='crack'?2:1});
      const x=position(e.target);
      burst.style.left=x+'px';
      burst.style.top=ay+unit*(94-age*25)+'px';
      burst.dataset.kind=e.kind;
    }
    setText(burst,pop);
    const label = live?t('now'):s.lock>s.time?'':
      s.hit&&!s.hit.first?t(match.grade(s.hit.p)):e?.kind==='miss'&&age<.65?t(e.grade||'dropped'):'';
    setText(ringText,label);
    const status=s.lock>s.time || (!live&&e?.kind==='miss'&&age<.65)?'no':'yes';
    if(ringText.dataset.ready!==status) ringText.dataset.ready=status;
    let cue='';
    if(!s.ready&&b&&!s.hit&&!s.result&&s.time<b.from) {
      cue=s.mode==='pair'?t('pair'):s.mode==='bare'?'':t('shot'+b.type);
    }
    setText(call,cue);
    timing(s,live);
  }
  function portrait(canvas,side) {
    const context=canvas.getContext('2d');
    context.save();context.beginPath();context.arc(48,48,48,0,tau);context.clip();
    art.animal(context,48,side?53:60,side?.62:.59,side,'scarf');
    context.restore();
  }
  function seal(canvas,stars) {
    const won=stars>0;
    const context=canvas.getContext('2d');
    for(let i=0;i<2;i++) {
      const x=i?407:165;
      art.animal(context,x,126,1.08,i,won?'hit':'happy');
      art.bank(context,x,126,1.08);
      if(won) art.ball(context,x+(i?65:-65),189,33);
    }
    if(won) {
      context.lineWidth=3;context.strokeStyle='#9b6a2f';context.fillStyle='#ffd273';
      for(let i=0;i<stars;i++) {
        const offset=i-(stars-1)/2;
        context.beginPath();
        for(let j=0;j<10;j++) {
          const angle=j*Math.PI/5-Math.PI/2, radius=(j%2?.53:1)*(offset?21:30);
          context.lineTo(286+offset*56+radius*Math.cos(angle),57+14*Math.abs(offset)+radius*Math.sin(angle));
        }
        context.closePath();context.fill();context.stroke();
      }
    }
  }
  window.SnowDraw=Object.freeze({resize,paint,portrait,seal});
})();
