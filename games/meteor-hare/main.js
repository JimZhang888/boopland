(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress();
  if(!window.BooplandI18n||!window.HareField||!window.HareArt||!window.HarePaint)return;
  const {dt,W,H,stages,endless,create,step,clamp,stars}=HareField;
  const {paint,spot,fieldPaper}=HarePaint;
  const {art,bake}=HareArt, i18n=BooplandI18n;
  const $=q=>document.querySelector(q);
  const t=(key,n)=>i18n.t('meteor.'+key,{n});
  const field=$('#field'),ctx=field.getContext('2d'),shell=$('#shell'),space=$('#space');
  const shade=$('#shade'),card=$('#card'),detail=$('#detail'),actions=$('#actions');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const key='boopland.meteor-hare.1';
  let store,db={id:0,tool:0,best:[],record:0,sound:true};
  const validId=id=>Number.isInteger(id)&&id>=0&&id<=endless;
  try{
    store=window.BooplandFeed?.storage??localProgress;
    const data=JSON.parse(store.getItem(key));
    if(data&&validId(data.id)&&[0,1,2].includes(data.tool)&&Array.isArray(data.best)){
      db={...db,...data};
      db.record=Number.isSafeInteger(data.record)&&data.record>=0?data.record:0;
      db.sound=data.sound!==false;
      db.best=db.best.slice(0,endless).map(n=>[1,2,3].includes(n)?n:0);
    }
  }catch{}
  const initial=window.BooplandFeed?.pick(endless)??db.id;
  let s=create(initial,db.tool),mode='ready',panel='',parent='',focusReturn;
  function savedMatch(q){
    const point=p=>p&&[p.x,p.y,p.vx,p.vy].every(Number.isFinite)&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H;
    return q&&q.id===initial&&q.tool===db.tool&&!q.result&&q.time>0&&q.lives>0&&
      point(q.rabbit)&&point(q.ball)&&(q.ball.reelAt==null||Number.isFinite(q.ball.reelAt)&&q.ball.reelAt<=q.t)&&Array.isArray(q.history)&&q.history.length<=16&&
      q.history.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(Number.isFinite))&&
      Array.isArray(q.mobs)&&q.mobs.length>0&&q.mobs.length<=10&&
      q.mobs.every(e=>point(e)&&['P','G','A','K','D'].includes(e.k)&&
        [e.r,e.hp,e.wait,e.clock,e.mode,e.phase].every(Number.isFinite)&&
        (!e.mode||[e.ux,e.uy,e.range].every(Number.isFinite)))&&
      Number.isInteger(q.round)&&q.round>=0&&(q.id===endless||q.round<stages[q.id].length-2)&&
      [q.t,q.seed,q.time,q.step,q.walk,q.inv,q.spawn,q.ball.spin,q.kills,q.total,q.lives,
        q.target,q.top,q.score,q.last,q.cold,q.from,q.combo].every(Number.isFinite);
  }
  if(savedMatch(db.match)){s=db.match;mode='hold'}
  function save(setting){
    db.match=mode==='hold'||mode==='play'?s:null;
    db.id=s.result==='win'&&s.id<endless-1?s.id+1:s.id;
    db.tool=s.tool;
    try{
      // Two open tabs can play different stages. Preserve both sets of medals.
      const other=JSON.parse(store?.getItem(key)||'null');
      if(Array.isArray(other?.best)){
        other.best.slice(0,endless).forEach((n,i)=>{
          if([1,2,3].includes(n))db.best[i]=Math.max(n,db.best[i]||0);
        });
      }
      if(Number.isSafeInteger(other?.record))db.record=Math.max(db.record,other.record);
    }catch{}
    try{store?.setItem(key,JSON.stringify(db),setting)}catch{}
  }
  let wide=false,paper,last=0,carry=0,raf=0,stamp=0,dirty=true;
  let grab=null,aim=null,flip=false,fx=[],trail=[],film=[],frame=0,filmAt=0;
  let resultAt=0,hotCount=0,firstHot=false,cacheTip='',audio,noticeUntil=0;
  const levelBtn=$('#levels'),toolBtn=$('#tools');
  function stampIcon(tile,k,size=80){
    tile.width=tile.height=size;
    tile.getContext('2d').drawImage(art[k],0,0,size,size);
    tile.setAttribute('aria-hidden','true');
    return tile;
  }
  function icon(k){return stampIcon(document.createElement('canvas'),k)}
  function el(type,cls,txt){
    const a=document.createElement(type);a.className=cls;if(txt!=null)a.textContent=txt;return a;
  }
  function action(txt,go,cls=''){
    const b=el('button',cls,txt);
    b.onclick=go;return b;
  }
  function prime(){
    if(!db.sound)return;
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  // Short percussive effects, with no audio resources to fetch.
  function pop(kind){
    if(!audio||!db.sound||audio.state!=='running'||document.hidden)return;
    const sounds={hit:[470+Math.min(s.combo,6)*73,1250,.115],crack:[296,105,.115],
      hurt:[189,58,.22],win:[670,1410,.33],tap:[452,550,.064],wave:[300,660,.13],hot:[270,670,.078]};
    const [from,to,len]=sounds[kind]||sounds.tap;
    const node=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
    node.type=kind==='hurt'||kind==='crack'?'triangle':'sine';
    node.frequency.setValueAtTime(from,now);node.frequency.exponentialRampToValueAtTime(to,now+len);
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(kind==='hot' ? 0.025:.086,now+.008);
    g.gain.exponentialRampToValueAtTime(.0001,now+len);
    node.connect(g).connect(audio.destination);node.start();node.stop(now+len+.01);
  }
  function statusText(){
    if(mode==='hold')return t('run');
    if(mode==='done')return t(s.result);
    if(mode==='ready')return t('control');
    if(s.spawn>0)return t('wave',s.round+1);
    if(s.inv>1)return t('inv');
    if(s.combo>1)return t('sweep',s.combo);
    if(hotCount>1.55)return t('faster');
    if(s.mobs.some(e=>e.mode===1))return t('dash');
    if(HareField.canReel(s)||s.id===0&&s.kills===0&&s.t<noticeUntil)return t('lit');
    if(s.id===endless)return t('wave',s.round+1)+'  ·  '+s.score;
    if(s.mobs.some(e=>e.hp>1))return t('armor');
    if(s.mobs.some(e=>e.k==='G'||e.k==='A'))return t('guard');
    return t('aim',s.target);
  }
  function write(node,txt){if(node.textContent!==txt)node.textContent=txt}
  let prev='';
  function hud(force=false){
    const state=[s.id,s.round,s.time.toFixed(0),Math.ceil(s.time),s.kills,s.lives,s.top,s.tool,mode,db.sound].join();
    if(force||state!==prev){
      prev=state;
      $('#hearts').setAttribute('aria-label',t('lives',s.lives));
      [...$('#hearts').children].forEach((node,i)=>node.classList.toggle('empty',i>=s.lives));
      write($('#time'),Math.ceil(s.time)+'″');
      $('#clock').classList.toggle('urgent',s.time<=5);
      write($('#kills'),s.kills+'/'+s.total);
      write($('#levels span'),s.id===endless?t('infinite'):t('stage',s.id+1));
      write($('#tools span'),t('tool'+s.tool));
      const met=s.top>=s.target&&s.id!==endless;
      write($('#goal b'),(met?'✓ ':'')+t('sweep',s.id===endless?s.top:s.target));
      $('#goal').classList.toggle('met',met);
      $('#goal').title=s.id===endless?t('best',s.top):t('rating',s.target);
      $('#sound').setAttribute('aria-pressed',String(db.sound));
      stampIcon($('#tools canvas'),s.tool===2?'hot':'cold');
      $('#tools canvas').style.scale=[1,.8,1.11][s.tool];
    }
    const tip=statusText();
    if(force||tip!==cacheTip){
      write($('#tip'),tip);cacheTip=tip;
      $('#tip').classList.toggle('urgent',s.inv>1||s.combo>1||s.spawn>0);
    }
  }
  function resize(){
    const portrait=window.innerHeight>=window.innerWidth;
    const before=wide;
    wide=!portrait;
    if(grab||before!==wide){clearGrab();pauseIfPlaying()}
    shell.style.width='100%';
    const w=wide?H:W,h=wide?W:H;
    const maxW=space.clientWidth,maxH=space.clientHeight;
    const unit=Math.min(maxW/w,maxH/h);
    // On a turn WebKit can deliver resize before a cached media query changes.
    // The short landscape grid needs the full shell for its controls column.
    if(!wide||window.innerHeight>550)shell.style.width=Math.min(maxW,Math.max(300,Math.round(unit*w)))+'px';
    const cssWidth=Math.round(w*unit),cssHeight=Math.round(h*unit);
    field.style.width=cssWidth+'px';field.style.height=cssHeight+'px';
    const ratio=Math.min(window.devicePixelRatio||1,2.5);
    field.width=Math.round(cssWidth*ratio);field.height=Math.round(cssHeight*ratio);
    paper=fieldPaper(field,wide);dirty=true;
    draw(performance.now());
  }
  function draw(now){
    const w=wide?H:W,h=wide?W:H;
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(paper,0,0);
    ctx.setTransform(field.width/w,0,0,field.height/h,0,0);
    paint(ctx,s,{wide,trail,fx,flip,now:mode==='ready'?now/1000:s.t,guide:mode==='ready',reduced:reduced.matches});
    dirty=false;
  }
  function start(id=s.id,tool=s.tool){
    s=create(id,tool);
    mode='ready';flip=false;firstHot=false;hotCount=0;noticeUntil=0;
    fx=[];trail=[];film=[];frame=0;resultAt=0;
    dismiss();clearGrab();save();hud(true);dirty=true;last=0;carry=0;wake();
  }
  function clearGrab(){
    if(grab&&field.hasPointerCapture(grab.id))field.releasePointerCapture(grab.id);
    grab=null;aim=null;
  }
  function pauseIfPlaying(){
    if(mode==='play'){
      mode='hold';clearGrab();save();hud();dirty=true;
      if(!panel)show('pause');
    }
  }
  function record(){
    film.push({t:s.t,inv:s.inv,walk:s.walk,spawn:s.spawn,id:s.id,round:s.round,tool:s.tool,
      rabbit:{...s.rabbit},ball:{...s.ball},mobs:s.mobs.map(e=>({...e})),
      trail:trail.slice(),fx:fx.slice(),flip});
    if(film.length>20)film.shift();
  }
  function emit(kind,e){
    if(kind==='hit'||kind==='crack'||kind==='hurt'){
      const pos=kind==='hurt'?s.rabbit:e;
      fx.push({kind,x:pos.x,y:pos.y,k:e.k,n:s.combo,at:s.t,life:reduced.matches ? 0.18:.48,a:Math.atan2(s.ball.vy,s.ball.vx)});
    }
    if(kind!=='lost')pop(kind);
  }
  function finish(){
    mode='done';clearGrab();record();resultAt=performance.now();
    if(s.result==='win')db.best[s.id]=Math.max(db.best[s.id]||0,stars(s));
    if(s.id===endless)db.record=Math.max(db.record||0,s.score);
    save();hud();dirty=true;
  }
  function simulate(now){
    if(!last)last=now;
    const delta=(now-last)/1000;
    if(delta<0)return;
    last=now;
    if(mode!=='play')return;
    if(delta>.35){pauseIfPlaying();return}
    carry+=delta;
    while(carry+1e-10>=dt&&mode==='play'){
      carry-=dt;
      const b=s.ball;
      step(s,aim,emit);
      if(b.hot&&!firstHot){firstHot=true;pop('hot');noticeUntil=s.t+1.25}
      hotCount=b.hot?0:hotCount+dt;
      const vx=wide?-s.rabbit.vy:s.rabbit.vx;
      if(Math.abs(vx)>35)flip=vx<0;
      if(s.step%2===0){
        trail.push({x:b.x,y:b.y,hot:b.hot});
        if(trail.length>10)trail.shift();
        fx=fx.filter(e=>s.t-e.at<e.life);
      }
      if(s.step%5===0)record();
      if(s.result)finish();
    }
    hud();dirty=true;
  }
  function tick(now){
    raf=0;
    if(document.hidden)return;
    if(panel){
      if(panel==='win'&&!reduced.matches){
        const i=Math.min(film.length-1,Math.floor((now-filmAt)/61)%(film.length+12));
        if(i!==frame)replay(i);
        wake();
      }
      return;
    }
    simulate(now);
    if(mode==='done'){
      if(now-resultAt>(reduced.matches?100:540)){show(s.result);return}
      s.t+=Math.max(0,now-stamp)/1000;dirty=true;
    }
    if(dirty||mode==='ready'&&!reduced.matches&&now-stamp>=30){
      draw(now);stamp=now;
    }
    if(mode==='play'||mode==='ready'&&!reduced.matches||mode==='done')wake();
  }
  function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
  function pointer(e){
    const r=field.getBoundingClientRect();
    const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
    return wide?{x:v*W,y:(1-u)*H}:{x:u*W,y:v*H};
  }
  field.onpointerdown=e=>{
    if(grab||panel||mode==='done'||e.button!==0||!e.isPrimary)return;
    e.preventDefault();prime();
    const p=pointer(e),now=performance.now();
    simulate(now);
    if(panel||s.result)return;
    grab={id:e.pointerId,press:mode==='play'?now:-Infinity,x:p.x,y:p.y,ax:s.rabbit.x,ay:s.rabbit.y,scale:e.pointerType==='touch'?1.28:1};
    field.setPointerCapture(e.pointerId);
    aim={x:s.rabbit.x,y:s.rabbit.y};
  };
  field.onpointermove=e=>{
    if(!grab||e.pointerId!==grab.id)return;
    const p=pointer(e),now=performance.now();
    const x=(p.x-grab.x)*grab.scale,y=(p.y-grab.y)*grab.scale;
    if(Math.hypot(x,y)>8)grab.press=-Infinity;
    if(mode!=='play'){
      if(Math.hypot(x,y)<4)return;
      mode='play';last=now;carry=0;wake();
    }
    simulate(now);
    if(!grab)return;
    const tx=grab.ax+x,ty=grab.ay+y;
    aim={x:clamp(tx,28,W-28),y:clamp(ty,28,H-28)};
    // Rebase at walls so reversing direction always moves the rabbit immediately.
    grab.ax+=aim.x-tx;grab.ay+=aim.y-ty;
  };
  field.onpointerup=e=>{
    if(grab?.id!==e.pointerId)return;
    const now=performance.now();
    simulate(now);
    if(grab&&mode==='play'&&now-grab.press<195&&HareField.reel(s))pop('hot');
    clearGrab();
  };
  field.onpointercancel=field.onlostpointercapture=e=>{
    if(grab?.id===e.pointerId){clearGrab();pauseIfPlaying()}
  };
  field.oncontextmenu=e=>e.preventDefault();


  function dismiss(){
    panel='';parent='';shade.hidden=true;shell.inert=false;
    if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true});
    focusReturn=null;
    last=0;dirty=true;wake();
  }
  function back(){
    if(parent){const up=parent;parent='';show(up)}
    else if(mode==='done')start();
    else dismiss();
  }
  function starsLine(count,big=false){
    const box=el('div','starline'+(big?' big':''));
    for(let i=1;i<=3;i++){
      const it=icon('star');if(i>count)it.className='empty';box.append(it);
    }
    return box;
  }
  function summary(){
    const row=el('div','summary');
    const add=(kind,text)=>{
      const span=el('span','inline');span.append(icon(kind),text);row.append(span);
    };
    add('P',s.kills+'/'+s.total);add('heart',String(s.lives));
    add('hot','×'+s.top);
    detail.append(row);
  }
  function replay(index){
    if(index<0||index>=film.length)return;
    const tile=$('.replay');if(!tile)return;
    const c=tile.getContext('2d'),shot=film[index];
    const {rabbit:a,ball:b}=shot;
    const p=spot(a.x,a.y,wide),q=spot(b.x,b.y,wide);
    const center={x:(p.x+q.x)/2,y:(p.y+q.y)/2};
    // Follow the actual swing. Widen the crop for a vertical, fully extended chain.
    const span=Math.max(305,(Math.abs(p.y-q.y)+89)*2.1),m=tile.width/span;
    c.setTransform(m,0,0,m,0,0);
    c.fillStyle='#fcf2df';c.fillRect(0,0,span,span/2.1);
    c.translate(span/2-center.x,span/4.2-center.y);
    paint(c,shot,{wide,trail:shot.trail,fx:shot.fx,flip:shot.flip,reduced:reduced.matches});
    frame=index;
  }
  function show(name){
    if(!panel)focusReturn=document.activeElement;
    if(mode==='play'){mode='hold';clearGrab();save();hud()}
    if(mode==='done'&&!panel&&name!==s.result)name=s.result;
    panel=name;shade.hidden=false;shell.inert=true;
    const inf=s.id===endless;
    const label=inf?t('infinite'):t('stage',s.id+1);
    const allWon=Array.from({length:endless},(_,i)=>db.best[i]).every(Boolean);
    const wasResult=['time','hurt','win'].includes(name);
    const text=(key,n,cls)=>detail.append(el('p',cls||'',t(key,n)));
    const add=(txt,go,cls)=>actions.append(action(txt,go,cls));
    const open=k=>()=>{parent=panel;show(k)};
    detail.replaceChildren();actions.replaceChildren();
    $('#headline').textContent=name==='win'&&allWon&&s.id===endless-1?t('finish'):t(name);
    $('#close').style.visibility=wasResult?'hidden':'visible';
    $('#close').onclick=back;
    if(name==='levels'){
      const grid=el('div');grid.id='map';
      $('#headline').textContent=t('levels')+' · '+db.best.reduce((a,b)=>a+b,0)+' / '+endless*3;
      for(let i=0;i<endless;i++){
        const btn=action(i+1,()=>start(i),s.id===i?'active':'');
        btn.append(starsLine(db.best[i]||0));
        btn.setAttribute('aria-label',t('stage',i+1)+' · '+(db.best[i]||0)+'/3');
        grid.append(btn);
      }
      detail.append(grid,action(t('infinite')+'  ·  '+t('record',db.record),()=>start(endless),'feature'+(inf?' active':'')));
      text('bonus',null,'muted');
      if(mode==='hold')text('changes',null,'muted');
      const notice=(window.BooplandFeed??window.BooplandStorage)?.saveNote;
      if(notice)detail.append(el('p','muted',notice));
      add(t('close'),back,'primary');
    }else if(name==='tools'){
      for(let i=0;i<3;i++){
        const btn=action('',()=>i===s.tool?back():start(s.id,i),'tool'+(i===s.tool?' active':''));
        const desc=el('span');
        desc.append(el('b','',t('tool'+i)),t('info'+i));
        btn.append(icon(i===2?'hot':'cold'),desc);
        detail.append(btn);
      }
      if(mode==='hold')text('changes',null,'muted');
      add(t('close'),back,'primary');
    }else if(name==='help'){
      for(let [k,word] of [['hand','any'],['hot','swing'],['P','avoid'],['G','guard'],['D','dash'],['K','armor'],['star',inf?'bonus':'rating']]){
        const row=el('div','row');row.append(icon(k),t(word,s.target));detail.append(row);
      }
      add(t('close'),back,'primary');
    }else if(name==='pause'){
      detail.append(el('p','badge',label+'  ·  '+t('wave',s.round+1)));
      summary();
      text(inf?'bonus':'rating',s.target);
      const notice=(window.BooplandFeed??window.BooplandStorage)?.saveNote;
      if(notice)detail.append(el('p','muted',notice));
      detail.append(action(t('tools')+'  ·  '+t('tool'+s.tool),open('tools'),'feature'));
      add(t('levels'),open('levels'));add(t('retry'),()=>start());
      add(t('resume'),dismiss,'primary');
    }else{
      if(name==='win'){
        const tile=el('canvas','replay');tile.width=840;tile.height=400;tile.setAttribute('aria-label',t('last'));
        detail.append(tile);filmAt=performance.now();replay(film.length-1);
        detail.append(starsLine(stars(s),true));
        detail.append(el('p','badge',label+'  ·  '+t('best',s.top)));
        if(stars(s)===3)text('perfect');
        else text('rating',s.target);
      }else{
        const pic=stampIcon(el('canvas'),name==='hurt'?'hurt':'hare',240);pic.className='resultArt';
        detail.append(pic);
        detail.append(el('p','badge',inf?t('wave',s.round+1)+' · '+s.score:label));
        summary();
        if(inf)text('record',db.record);
        const advice=name==='time'?(s.mobs.some(e=>e.hp>1)?'armor':'faster'):s.mobs.some(e=>e.mode===2)?'dash':'dodge';
        text(advice);
      }
      add(t('levels'),open('levels'));
      add(t('retry'),()=>start(),name==='win'?'':'primary');
      if(name==='win'){
        if(s.id<endless-1)add(t('next'),()=>start(s.id+1),'primary');
        else add(t('infinite'),()=>start(endless),'primary');
      }
    }
    detail.scrollTop=0;
    (actions.querySelector('.primary')||$('#close')).focus({preventScroll:true});
    wake();
  }
  $('#pause').onclick=()=>show('pause');
  $('#help').onclick=()=>show('help');
  levelBtn.onclick=()=>show('levels');
  toolBtn.onclick=()=>show('tools');
  $('#sound').onclick=()=>{db.sound=!db.sound;prime();pop('tap');hud(true);save('sound')};
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.repeat)return;
    if(e.code==='KeyR'&&!panel&&mode==='play'){
      simulate(performance.now());
      if(mode==='play'&&HareField.reel(s))pop('hot');
    }
    if(e.key==='Escape'){
      if(panel)back();else if(mode!=='done')show('pause');
    }
    if(e.key==='Tab'&&panel){
      const nodes=[...card.querySelectorAll('a,button')].filter(a=>a.style.visibility!=='hidden');
      if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}
      else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}
    }
  });
  function away(){
    pauseIfPlaying();clearGrab();save();
    if(audio?.state==='running')audio.suspend().catch(()=>{});
    if(raf)cancelAnimationFrame(raf);raf=0;last=0;
  }
  window.addEventListener('blur',()=>{clearGrab();pauseIfPlaying()});
  window.addEventListener('pagehide',away);
  window.addEventListener('pageshow',()=>{last=0;wake()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else{last=0;wake()}});
  window.addEventListener('boopland:languagechange',()=>{hud(true);if(panel)show(panel);resize()});
  window.addEventListener('resize',resize);
  reduced.addEventListener?.('change',()=>{dirty=true;wake()});
  bake();
  for(const node of $('#hearts').children)stampIcon(node,'heart');
  stampIcon($('#points canvas'),'P');
  $('#goal').onclick=()=>show('help');
  hud(true);resize();
  if(mode==='hold')show('pause');
  wake();
})();
