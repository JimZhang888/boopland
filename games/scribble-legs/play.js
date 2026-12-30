(() => {
  'use strict';
  // A missing startup script is handled by the shared loader and its retry button.
  if(!window.BooplandI18n || !window.Stride || !window.ScribbleArt) return;
  const E=Stride, A=ScribbleArt, {M,HZ,LIMIT,FINISH,clamp}=E;
  const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
  const modes=$$('#modes button'), samples=$$('#samples button'), tips=['free','timed','race'];
  const t=(key,value)=>BooplandI18n.t('scribble.'+key,{value});
  const text=(el,str)=>{ if(el.textContent!==str) el.textContent=str; };
  const pad=$('#pad'),scene=$('#scene'), shade=$('#shade');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.scribble-legs.1', resumeKey=key+'.resume';
  const blank=()=>({v:1,free:0,timed:0,race:0,track:[]});
  let mode=0, run=E.start(), prev=null, ghost, guide, nextChange, log=[], saved=blank();
  let dialog='', pending=0, effect='', until=0, particles=[], view=0, time=2, last=0, debt=0;
  let pairing=false;
  let drag=null, padSize={}, sceneSize={}, bestBefore=0, locked=false;
  const seed=[[0,E.legs[0].data],[428,E.legs[1].data],[720,E.legs[2].data],[1063,E.legs[0].data],[1336,E.legs[3].data]];
  const validNum=(a,b)=>Number.isFinite(a) && a>=0 && a<=b;
  const validLog=(a,n)=>Array.isArray(a) && a.length>0 && a.length<=50000 && a.every((p,i)=>
    Array.isArray(p) && Number.isInteger(p[0]) && p[0]<=n && (!i?p[0]===0:p[0]>=a[i-1][0]) && E.validInk(p[1]));
  function read(k) {
    try {const data=JSON.parse((window.BooplandStorage??localStorage).getItem(k));return data?.v===1?data:null;} catch {return null;}
  }
  function records() {
    const d=read(key);
    if(!d) return;
    for(const k of ['free','timed']) if(validNum(d[k],1e9)) saved[k]=Math.max(saved[k],d[k]);
    if(d.race && Number.isInteger(d.race) && validNum(d.race,1e7) && (!saved.race||d.race<saved.race) && validLog(d.track,d.race)) {
      saved.race=d.race;saved.track=d.track;
    }
  }
  function store() {
    try {records();(window.BooplandStorage??localStorage).setItem(key,JSON.stringify(saved));}catch{/* Storage is optional. */}
  }
  // Resume data and race records are independent. A page losing focus must
  // not clear the legs or replay saved by the page the player just used.
  let lastResume;
  function keep() {
    if(!mode && run.x>saved.free){saved.free=run.x;store();}
    try {
      if ((window.BooplandStorage??localStorage).getItem(resumeKey) !== lastResume) return;
      if(!run.leg||locked) {
        (window.BooplandStorage??localStorage).removeItem(resumeKey);
        lastResume = null;
      }
      else {
        const snap={...run,leg:run.leg.data,contact:null};
        const obj={v:1,mode,snap,prev:prev?.data,log};
        if(mode===2 && ghost.leg) {
          obj.opponent={...ghost,leg:ghost.leg.data,contact:null};
          obj.opponentTime=guide.ticks;
        }
        const text = JSON.stringify(obj);
        (window.BooplandStorage??localStorage).setItem(resumeKey,text);
        lastResume = text;
      }
    } catch {/* Private browsing still supports the current run. */}
  }
  function initGhost() {
    ghost=E.start();nextChange=0;
    guide=saved.race?{ticks:saved.race,track:saved.track}:{ticks:1717,track:seed};
  }
  function chase() {
    if(ghost.x>=FINISH) return;
    while(guide.track[nextChange]?.[0]===ghost.t) {
      E.equip(ghost,E.build(guide.track[nextChange++][1]));
    }
    E.step(ghost);
  }
  function unpack(data) {
    return E.legs.find(l=>JSON.stringify(l.data)===JSON.stringify(data)) || E.build(data);
  }
  function validSnapshot(s) {
    return s && E.validInk(s.leg) && validNum(s.t,1e7) && Number.isInteger(s.t) &&
      [s.x,s.y,s.v,s.vy,s.angle,s.stars,s.nextStar,s.safe,s.stuck,s.falls,s.boost,s.lastX].every(Number.isFinite) &&
      validNum(s.x,1e8) && Math.abs(s.y)<=240 && Math.abs(s.v)<=1000 && Math.abs(s.vy)<=1000 &&
      validNum(s.safe,s.x) && validNum(s.stars,s.nextStar) && validNum(s.nextStar,1e7) && validNum(s.boost,HZ*2);
  }
  function restore() {
    records();
    try { lastResume = (window.BooplandStorage??localStorage).getItem(resumeKey); } catch {}
    const d=read(resumeKey), s=d?.snap;
    if(!validSnapshot(s)||![0,1,2].includes(d.mode)) return;
    if(d.mode===1 && s.t>=LIMIT || d.mode===2 && (!validLog(d.log,s.t)||s.x>=FINISH)) return;
    mode=d.mode;run={...s,leg:unpack(s.leg),contact:null,event:''};
    if(E.validInk(d.prev)) prev=unpack(d.prev);
    if(mode===2) {
      initGhost();log=d.log;
      if(run.t>=guide.ticks) {ghost.x=FINISH;ghost.t=guide.ticks;}
      else if(d.opponentTime===guide.ticks && validSnapshot(d.opponent) && d.opponent.t===run.t) {
        ghost={...d.opponent,leg:unpack(d.opponent.leg)};
        while(guide.track[nextChange]?.[0]<run.t) nextChange++;
      } else {
        // Reconstruct from input if a newer best replaced the saved opponent.
        for(let i=0;i<Math.min(run.t,24000);i++) chase();
      }
    }
    view=Math.min(E.at(run.x).h,run.y+75);
    open('saved');
  }
  function newRun(id) {
    pairing=false;keep(); mode=id;run=E.start();locked=false;log=[];prev=null;effect='';particles.length=0;view=0;
    if(mode===2) initGhost();
    keep();close();
  }
  const seconds=ticks=>(ticks/HZ).toFixed(2)+' s';
  const metres=x=>(Math.floor(x/M*10)/10).toFixed(1)+' m';
  const score=(k,n)=>k===2?seconds(n):metres(n);
  function togglePair(){
    if(dialog||drag||locked||!run.leg||run.leg.data.loop)return;
    pairing=!pairing;refresh();
  }
  function chooseLeg(leg){
    if(pairing){
      const mixed=E.pair(run.leg,leg);
      if(!mixed){effect='openOnly';until=run.t+210;refresh();return;}
      leg=mixed;
    }
    change(leg);
  }
  function change(leg) {
    if(dialog||drag||locked) return;
    if(!run.leg) {last=performance.now();records();if(mode===2)initGhost();}
    // Drawing or choosing new legs is an explicit change of the active run.
    try { lastResume = (window.BooplandStorage??localStorage).getItem(resumeKey); } catch {}
    pairing=false;prev=run.leg;
    E.equip(run,leg);effect='';
    if(mode===2) {
      log.push([run.t,leg.data]);
    }
    puff(run.x,run.y,'#539998',7);
    refresh();
  }
  function finish() {
    locked=true;records();
    const k=tips[mode], value=mode===1?run.x:run.t;
    bestBefore=saved[k];
    if(!bestBefore || (mode===1 ? value>bestBefore:value<bestBefore)) {
      saved[k]=value;
      if(mode===2) saved.track=log;
      store();
    }
    keep();open('result');
  }
  let trigger;
  function open(state) {
    if(!dialog)trigger=document.activeElement;
    drag=null;dialog=state;debt=0;
    shade.hidden=false;
    for(const el of [$('#modes'),$('#tools'),$('nav')]) el.inert=true;
    refresh();$('#primary').focus({preventScroll:true});
    if(state==='help')$('#details').scrollTop=0;
  }
  function close() {
    dialog='';shade.hidden=true;last=0;
    for(const el of [$('#modes'),$('#tools'),$('nav')]) el.inert=false;
    refresh();
    trigger?.focus({preventScroll:true});trigger=null;
  }
  function panel() {
    let title=dialog, confirm='resume', other='restart', lines=[];
    if(dialog==='help') {
      lines=[t('guide1'),t('pairTip'),t('guide2'),t('guide3')]; confirm='ok';other='';
    } else if(dialog==='change') {
      lines=[t(tips[pending])];other='start';
    } else if(dialog==='result') {
      title=mode===1?(run.x>bestBefore?'record':'timeUp'):run.t<guide.ticks?'win':'finish';
      const s=score(mode,mode===1?run.x:run.t);
      lines=[s+'   ★ '+run.stars];
      if(mode===2) lines.push(t('ghost',seconds(guide.ticks)));
      lines.push(t('best',score(mode,saved[tips[mode]])));
      confirm='again';other='free';
    } else {
      lines=[t(tips[mode])+'   ·   '+metres(run.x)+'   ★ '+run.stars];
      if(mode===1) lines.push(seconds(LIMIT-run.t));
      if(mode===2) lines.push(seconds(run.t)+'   /   '+t('ghost',seconds(guide.ticks)));
      if(!run.leg) {confirm='ok';other='';}
    }
    text($('#caption'),t(title));
    const detail=$('#details');
    detail.className=dialog==='help'?'guide':'';
    detail.replaceChildren(...lines.map((s,i)=>{
      const el=document.createElement(!i && dialog==='result'?'strong':'p'); el.textContent=s;return el;
    }));
    text($('#primary'),t(confirm));$('#secondary').hidden=!other;
    if(other)text($('#secondary'),t(other));
  }
  function request(id) {
    pending=id;
    if(run.leg && !locked) open('change');else newRun(id);
  }
  function accept() {if(locked)newRun(mode);else close();}
  $('#primary').onclick=accept;
  $('#secondary').onclick=()=>newRun(dialog==='result'?0:dialog==='change'?pending:mode);
  $('#pause').onclick=()=>open('pause');
  $('#help').onclick=()=>open('help');
  $('#reset').onclick=()=>request(mode);
  $('#pair').onclick=togglePair;
  $('#undo').onclick=()=>{if(prev)change(prev);};
  modes.forEach((b,i)=>b.onclick=()=>{if(i!==mode)request(i);});
  samples.forEach((b,i)=>b.onclick=()=>chooseLeg(E.legs[i]));
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat) return;
    if(e.key==='Escape'||e.key.toLowerCase()==='p') {
      if(dialog) accept();else if(run.leg)open('pause');
    } else if(!dialog && /^[1-4]$/.test(e.key)) chooseLeg(E.legs[+e.key-1]);
    else if(e.code==='KeyM')togglePair();
  });
  function interrupt() {
    if(drag){drag=null;drawPad();wake()}
    if(!dialog&&run.leg&&!locked)open('pause');keep();last=0;
  }
  window.addEventListener('pagehide',interrupt);
  window.addEventListener('blur',interrupt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();else wake();last=0;});
  $('header a').addEventListener('click',keep);
  window.addEventListener('boopland:languagechange',refresh);
  function refresh() {
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
    samples.forEach((b,i)=>{
      b.setAttribute('aria-pressed',run.leg===E.legs[i]); b.setAttribute('aria-label',b.textContent);
    });
    $('#pause').disabled=!run.leg;
    $('#reset').disabled=!run.leg && !drag;
    $('#undo').disabled=!prev;
    $('#world').classList.toggle('busy',mode>0);
    $('#pair').hidden=!run.leg||run.leg.data.loop;
    $('#pair').setAttribute('aria-pressed',pairing);
    text($('#pair'),t('pair'));
    text($('#cue span'),t(pairing?'addLeg':run.leg?'redraw':'draw'));
    if(dialog) panel();
    hud();drawPad();wake();
  }
  let hudKey='';
  function hud() {
    const live=!!run.leg;
    text($('#distance'),metres(run.x));text($('#stars'),String(run.stars));
    text($('#clock'),!mode?'':mode===1?Math.ceil((LIMIT-run.t)/12)/10+' s':seconds(run.t));
    const part=E.at(run.x), ahead=E.at(run.x+clamp(run.v*.83,152,229));
    let type=part.type;
    if(ahead.type!=='grass' && ahead.a-run.x>0 && (type==='grass'||ahead.a-run.x<83)) type=ahead.type;
    if(run.stuck>40 && run.stop) type=run.stop;
    if(mode===2 && run.x>FINISH-215) type='grass';
    const k=[BooplandI18n.language,mode,live,type,run.stars,run.boost>0,run.stuck>40,effect,saved[tips[mode]],mode===2&&live?Math.round((run.x-ghost.x)/M):0].join('|');
    if(k===hudKey)return;
    hudKey=k;
    $$('#chain i').forEach((el,i)=>el.classList.toggle('active',run.stars%3>i || run.boost>0));
    const record=saved[tips[mode]];
    const message=live?mode===2&&run.x>FINISH-215?'80 m':t(type):t(['ready','startTimed','startRace'][mode]);
    let info=live?t(type+'Tip'):record?t('best',score(mode,record)):mode===2?t('seed'):t('try');
    if(mode===2 && live && type==='grass') {
      const delta=Math.round((run.x-ghost.x)/M);
      info=t('ghost',seconds(guide.ticks))+'  '+(delta>=0?'+':'')+delta+' m';
    }
    text($('#tip b'),message);text($('#tip span'),info);
    $('#toast').hidden=!effect;text($('#toast'),effect?t(effect):'');
    samples.forEach((el,i)=>{
      const want=effect==='fall'?2:type==='tunnel'?0:type==='gap'?2:type==='step'?3:-1;
      el.classList.toggle('suggest',i===want && live && (run.stuck>40||effect==='fall'));
    });
  }
  function fit(canvas) {
    const {width:w,height:h}=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2.4);
    canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));
    const ctx=canvas.getContext('2d');
    ctx.setTransform(d,0,0,d,0,0);
    return {w,h,ctx};
  }
  function resize() {
    drag=null;
    $('main').style.setProperty('--header',$('header').getBoundingClientRect().bottom+'px');
    sceneSize=fit(scene);padSize=fit(pad);drawPad();paint();
  }
  function point(e) {
    const b=pad.getBoundingClientRect();
    return [clamp(e.clientX-b.left,5,b.width-5),clamp(e.clientY-b.top,5,b.height-5)];
  }
  pad.onpointerdown=e=>{
    if(drag||dialog||e.button!==0||!e.isPrimary)return;
    pad.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,p:[point(e)]};
    drawPad();wake();
  };
  pad.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const p=drag.p,q=point(e),v=p[p.length-1];
    if(Math.hypot(q[0]-v[0],q[1]-v[1])>=1.6)p.push(q);
    if(p.length>1600)drag.p=E.sample(p,1,800);
    drawPad();wake();
  };
  function penLeg(p) {
    const scale=clamp(130/(padSize.h-35),.54,1.65);
    return E.stroke(p.map(([x,y])=>[x*scale,y*scale]));
  }
  pad.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const p=drag.p;p.push(point(e));drag=null;
    chooseLeg(penLeg(p));
  };
  pad.onlostpointercapture=pad.onpointercancel=e=>{
    if(drag?.id===e.pointerId){drag=null;drawPad();wake();}
  };
  function drawPad() {
    const {w,h,ctx:g}=padSize;if(!g)return;
    A.use(g);g.clearRect(0,0,w,h);
    if(drag) {
      const p=drag.p;
      if(p.length>1) {A.pencil(p,5);drag.leg=penLeg(p);}
      A.oval(...p[0],4,4,'#ffc657','#9d6634',1.6);
      return;
    }
    if(run.leg) {
      const {p,loop,mate}=run.leg.data;
      const rear=mate?.map(([x,y])=>[-x,-y]);
      const b=E.bounds(rear?p.concat(rear):p);
      const k=Math.min((h-53)/Math.max(98,b.h),(w-30)/Math.max(98,b.w),1.7);
      g.save();g.translate(w/2-b.x*k,(h+35)/2-b.y*k);
      g.scale(k,k);
      if(rear) A.pencil(rear,clamp(5/k,2.8,8),true);
      A.pencil(p,clamp(5/k,2.8,8));
      const r=4/k;
      A.oval(0,0,r,r,'#ffc657','#9d6634',1.4/k);
      if(loop) A.oval(0,0,r*.37,r*.37,'#9d6634');
      g.restore();
    } else {
      // Trace a single open hook on the blank sheet.
      const k=Math.min((h-48)/94,w/186,2.4);
      g.save();g.translate(w/2,(h+30)/2);g.scale(k,k);
      const path='M-57 -25 C-40 -43 -19 -34 -18 -20 C-17 -8 -39 14 -28 27 C-13 45 17 30 29 7 C35 -5 42 -4 50 6';
      g.setLineDash([5,6]);A.shape(path,null,'#92b4b7',2.8);g.setLineDash([]);
      A.oval(-57,-25,3.6,3.6,'#f4c669','#ad7944',1);
      g.translate(50,6);g.rotate(.55+(reduce.matches?0:Math.sin(time*3)*.07));
      A.shape('M0 0L-5 -15 L-5 -55 Q0 -59 5 -55L5 -15Z','#ffda92','#88543a',1.15);
      A.shape('M-5 -15V-52H5V-15L2 -18L0 -15L-2 -18Z','#e98050','#a36240',.9);
      A.line(-2,-20,-2,-49,'#ffbb74',2);A.line(2,-20,2,-49,'#b4583a',1);
      A.shape('M0 0L-1.8 -5H1.8Z','#415d68','#415d68',1);g.restore();
    }
  }
  function puff(x,y,color,count) {
    if(reduce.matches) return;
    for(let i=0;i<count;i++) particles.push({x,y,life:1,vx:Math.random()*104-93,vy:-Math.random()*86-25,color});
  }
  function tick() {
    E.step(run);if(mode===2) {
      // Catch up a very long imported replay over multiple frames.
      for(let i=0;i<24 && ghost.t<run.t && ghost.x<FINISH;i++) chase();
    }
    if(run.t>=until)effect='';
    if(run.event==='star'||run.event==='boost') {
      const a=E.star(run.nextStar-1);puff(a.x,a.y,'#eba838',8);
    }
    if(run.event==='boost'||run.event==='fall'){effect=run.event;until=run.t+(effect==='fall'?174:104);}
    if(run.contact && run.t%10===0 && run.v>20) {
      const f=E.at(run.contact.x);
      puff(run.contact.x,f.h,{ice:'#69aabe',mud:'#9e623d'}[f.type]||'#a1ae59',2);
    }
    for(const p of particles) {
      p.life-=2.6/HZ;p.x+=p.vx/HZ;p.y+=p.vy/HZ;p.vy+=234/HZ;
    }
    particles=particles.filter(p=>p.life>0);
    if((mode===1 && run.t>=LIMIT)||(mode===2 && run.x>=FINISH))finish();
    else if(run.t%(5*HZ)===0)keep();
  }
  function paint() {
    const {w,h,ctx:g}=sceneSize;if(!g || !h || !w)return;
    A.use(g);g.clearRect(0,0,w,h);g.save();
    const idle=!run.leg && !drag?.leg, z=idle?Math.min(w/323,h/222,2.58):Math.min(w/331,(h*.78-41)/168,2.42);
    const offset=w*(w<500 ? .297 : .274), left=run.x-offset/z, right=left+w/z;
    const floor=Math.min(h*.79,h-36);
    g.translate(offset-run.x*z,floor-view*z);g.scale(z,z);
    const pieces=E.sections(left-10,right+10);
    // Join uninterrupted stretches of turf across course boundaries.
    for(let i=0;i<pieces.length;i++) {
      const part=pieces[i];
      if(part.type==='grass' && pieces[i+1]?.type==='grass') part.b=pieces[++i].b;
      A.terrain(part);
    }
    for(let n=Math.max(1,Math.ceil((left-20)/(20*M)));n*20*M<right+20;n++) {
      const x=n*20*M;
      if(mode===2 && x>=FINISH)break;
      const f=E.at(x);
      if(!['gap','tunnel','mud'].includes(f.type)) A.flag(x,f.h,time,n*20+' m');
    }
    if(left<-106)A.flag(-99,0,time,'');
    if(mode===2 && right>FINISH-40)A.flag(FINISH,0,time,'80 m',true);
    for(let i=run.nextStar;i<run.nextStar+13;i++) {
      const a=E.star(i);
      if(a.x>right+17 || (mode===2 && a.x>=FINISH))break;
      const b=reduce.matches?0:Math.sin(i*2+time*3);
      // Fade distant stars that would pass through the status text on a climb.
      g.globalAlpha=clamp((floor+(a.y-view-13)*z-51-h*.05)/16,0,1);
      A.star(a.x,a.y+b*2,11,time+i);
      A.spark(a.x-12,a.y-10,3+b*1.3,'#eda93a');
    }
    g.globalAlpha=1;
    if(mode===2&&run.leg&&ghost.leg&&Math.abs(ghost.x-run.x)>8 && ghost.x>=left-60&&ghost.x<right+70) A.runner(ghost,time,true);
    const f=E.at(run.x);
    if(f.type!=='gap')A.oval(run.x,f.h,clamp(32+(run.y-f.h)*.12,13,34),3.8,'#704e2e38');
    for(const p of particles) {
      g.globalAlpha=p.life;
      if(p.color==='#eba838')A.spark(p.x,p.y,p.life*5,p.color);
      else A.oval(p.x,p.y,p.life*3,p.life*1.6,p.color,null,1,p.vx*.02);
    }
    g.globalAlpha=1;
    if(drag?.leg) {
      const preview={...run};
      E.equip(preview,pairing?E.pair(run.leg,drag.leg)||run.leg:drag.leg);
      A.runner(preview,time,false,1);
    } else A.runner(run,time,false,idle?1.36:1);
    if(!drag&&run.contact)A.oval(run.contact.x,run.contact.y,4,1.6,'#584c304d');
    g.restore();
  }
  let raf=0,timer=0;
  function wake() {
    clearTimeout(timer);
    if(!raf&&!dialog&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  reduce.addEventListener('change',()=>{drawPad();wake()});
  function frame(now) {
    const dt=last?clamp((now-last)/1000,0,.1):0;last=now;
    if(!dialog&&!document.hidden) {
      if(!reduce.matches)time+=dt*(drag ? .32 : 1);
      if(run.leg) {
        debt+=dt*HZ*(drag ? .32 : 1);
        while(debt>=1 && !dialog){debt--;tick();}
        const ground=E.at(run.x).h;
        const target=Math.min(ground,run.y+74);
        view=Math.min(run.y+90,view+(target-view)*Math.min(1,dt*15));
        hud();
      } else if(!drag && !reduce.matches)drawPad();
      paint();
    }
    raf=0;
    if(dialog||document.hidden)return;
    if(run.leg)wake();
    else if(!reduce.matches)timer=setTimeout(wake,30);
  }
  $$('svg:not([viewBox])').forEach(el=>el.setAttribute('viewBox','0 0 24 24'));
  document.body.style.setProperty('--grain','url('+A.grain()+')');
  restore();resize();refresh();
  const observer=new ResizeObserver(resize);observer.observe(pad);observer.observe(scene);
})();