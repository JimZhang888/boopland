(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('paperJuggler.'+key,values);
  const Act=JugglingAct, Art=PaperTheatre, stage=$('stage');
  const pads=[$('left'),$('right')], ups=[$('upLeft'),$('upRight')];
  const buttons=[...pads,...ups];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const pointers=new Map(), keys=new Map();
  const oldKey='boopland.paper-juggler.best.v1', storeKey='boopland.paper-juggler.shows.v2';
  const modes=['challenge','practice','free'];
  const shows=['classic','mixed','encore'];
  const count=Act.acts.length;
  const number=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const safe=r=>({score:number(r?.score),streak:number(r?.streak),stars:r?.stars<=3?number(r?.stars):0});
  const merge=(a,b)=>Object.fromEntries(['score','streak','stars'].map(k=>[k,Math.max(a[k],b[k])]));
  let temporary=false;
  function read(){
    let data={},legacy=0;
    try {
      const raw=pageStorage().getItem(oldKey);
      if(/^\d+$/.test(raw))legacy=number(Number(raw));
      try { data=JSON.parse(pageStorage().getItem(storeKey))||{}; } catch { /* discard broken JSON */ }
    } catch {temporary=true}
    const classic=safe(data.classic);
    classic.score=Math.max(legacy,classic.score);
    return {classic,mixed:safe(data.mixed),encore:safe(data.encore),sets:number(data.sets),acts:Act.acts.map((_,i)=>safe(data.acts?.[i]))};
  }
  const book=read();
  function save(){
    if(!act || act.practice) return;
    const newer=read();
    book.sets=Math.max(book.sets,newer.sets,act.sets||0);
    for(const k of shows) book[k]=merge(book[k],newer[k]);
    book.acts.forEach((r,i)=>book.acts[i]=merge(r,newer.acts[i]));
    const r=record();
    r.score=Math.max(act.score,r.score);
    r.streak=Math.max(act.longest,r.streak);
    r.stars=Math.max(act.stars,r.stars);
    try {
      pageStorage().setItem(storeKey,JSON.stringify(book));
      if(book.classic.score) pageStorage().setItem(oldKey,String(book.classic.score));
      temporary=false;
    } catch {temporary=true}
  }
  let mode='challenge', free='classic', index=window.BooplandFeed?.pick(Act.acts.length) ?? Math.max(0,book.acts.findIndex(r=>!r.stars));
  let state='ready', previous='', speed=0, act=null, tick=null, last=null;
  let layout,sprites=[],hands=[],toast='',toastUntil=0,feedback=[null,null];
  const record=()=>mode==='free'?book[free]:book.acts[index];
  const program=()=>mode==='free'?t(free):((index+1)+' / '+count+'  ·  '+t('name'+index));
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const speedText=()=>[t('step'),'× 0.7','× 1'][speed];
  function target(live=false) {
    if(mode==='free')return t(free+'Goal');
    const sheet=Act.acts[index];
    const parts=[t('catches')+' '+(live?act.catches+'/':'')+sheet.limit];
    for(const [k,n] of Object.entries(sheet.goals)) {
      const reached=live&&act.tricks[k]>=n;
      parts.push(t(k)+' '+(live?act.tricks[k]+'/':'')+n+(reached?'✓':''));
    }
    return parts.join(' · ');
  }
  function briefing(){
    for(const tab of modes) $(tab).setAttribute('aria-pressed',String(tab===mode));
    $('selection').textContent=program();
    const r=record();
    $('record').textContent=(mode==='challenge'?stars(r.stars)+'  ·  ':'')+
      (mode==='practice'?t('unlimited'):mode==='free'&&free==='encore'?t('mostSets')+' '+book.sets:t('best')+' '+r.score+' · ×'+r.streak);
    $('task').textContent=mode==='practice'?t('drill')+' · '+t('name'+index):target();
    $('hint').textContent=t(mode==='free'?free+'Hint':'hint'+index);
    $('speed').hidden=mode!=='practice';
    $('speed').textContent=speedText();
    $('speed').setAttribute('aria-label',t('speed')+' '+speedText());
  }
  function hud(){
    if(!act) return;
    $('act-number').textContent=mode==='free'?['Ⅰ','Ⅱ','Ⅲ'][act.balls.length-1]:(index+1);
    $('act-name').textContent=mode==='challenge'?target(true):
      mode==='practice'?speedText()+' · '+t('catches')+' '+act.catches:
      act.order?'✓ '+act.sets+'  ·  '+(act.beat+1)+'/3  '+t(act.request):
      (free==='classic'?t('act'+act.balls.length):t('mixed'))+' · '+t('best')+' '+record().score;
    $('score').textContent=String(act.score).padStart(4,'0');
    $('streak').textContent='×'+act.streak;
    $('lives').setAttribute('aria-label',act.practice?t('unlimited'):t('remaining',{n:3-act.drops}));
    [...$('lives').children].forEach((node,i)=>node.classList.toggle('spent',i>=3-act.drops));
    notice();
  }
  function notice(){
    $('notice').hidden=state!=='playing'||!toast||act.time>=toastUntil;
    if(!$('notice').hidden) $('notice').textContent=t(toast);
  }
  function announce(key,seconds=.8){
    toast=key;toastUntil=act.time+seconds;notice();
  }
  function panel() {
    const body=$('panel-body'), help=state==='help', paused=state==='paused';
    const next=state==='ended' && act.won && index<count-1;
    $('panel-title').textContent=t(help?'help':paused?'paused':act.won?'won':
      mode==='challenge' && act.drops<3?'short':'ended');
    const finale=state==='ended'&&act.won;
    const badge=document.querySelector('.flourish');
    badge.classList.toggle('victory',finale);
    badge.textContent=finale?stars(act.stars):'✦';
    body.classList.toggle('guide',help);
    body.replaceChildren();
    if(help){
      for(const [label,text] of [['stageLabel','controls'],['high','moves'],['challenge','challengeHelp'],
        ['practice','practiceHelp'],['free','freeHelp'],['encore','encoreHint'],['score','points']]) {
        const p=document.createElement('p'), b=document.createElement('strong');
        b.textContent=t(label)+'  ';
        p.append(b,t(text));body.append(p);
      }
    }else {
      const r=record(), lines=[program()];
      if(mode==='challenge') lines.push(target(true));
      if(act.order) {
        lines.push('✓ '+act.sets+' · '+t('mostSets')+' '+book.sets);
        if(paused) lines.push(act.order.map((k,i)=>(i<act.beat?'✓ ':'')+t(k)).join(' → '));
      }
      if(finale) lines[0]+='   ·   ★ '+book.acts.reduce((n,r)=>n+r.stars,0)+' / '+count*3;
      lines.push(t('score')+' '+act.score+'  ·  '+t('streak')+' ×'+act.longest+'  ·  '+t('perfect')+' '+act.tricks.perfect);
      if(!act.practice)lines.push(t('best')+' '+r.score+'  ·  ×'+r.streak);
      if(paused || (mode==='challenge'&&!act.won))lines.push(t(mode==='free'?free+'Hint':'hint'+index));
      if(act.won) lines.push(t('medal',{n:Math.ceil(act.catches*.6)}));
      if(act.drops>=3)lines.push(t('out'));
      if(temporary)lines.push(t('temporary'));
      body.textContent=lines.join('\n');
    }
    $('primary').textContent=t(help?'close':paused?'resume':next?'next':'retry');
    $('secondary').hidden=!paused&&!next;
    $('menu').hidden=help;
    $('menu').textContent=t(paused && mode!=='challenge'?'finish':'menu');
  }
  function ui(){
    const ready=state==='ready'||(state==='help'&&previous==='ready');
    const dialog=state!=='playing'&&state!=='ready';
    $('tabs').hidden=$('intro').hidden=!ready;
    $('hud').hidden=$('pads').hidden=ready;
    for(const e of [$('tabs'),$('intro'),$('pads')]) e.inert=dialog;
    $('pause').disabled=state!=='playing';
    $('help').disabled=state==='help';
    $('frame').classList.toggle('live',state==='playing');
    $('overlay').hidden=!dialog;
    if(ready) briefing();else hud();
    if(dialog)panel();
  }

  function svg(tag,attrs,parent){
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    parent.append(node);return node;
  }
  function drawSet(){
    const box=stage.getBoundingClientRect();
    if(!box.width||!box.height)return;
    layout=Art.layout(box.width,box.height);
    const L=layout;
    stage.setAttribute('viewBox','0 0 '+L.w+' '+L.h);
    stage.innerHTML=Art.print(L);
    stage.classList.toggle('preview',!act);
    if(!act){
      const types=mode==='free'?(free!=='classic'?['ring','ball','scarf']:['ball','ball','ball']):
        index===0||index===1||index===4?['ball','ball','ball']:
        index===2?['ring','ball','ring']:index<6?['ball','scarf','ball']:['ring','ball','scarf'];
      $('props').innerHTML=Art.preview(L,types);
      return;
    }
    sprites=[0,1,2].map(id=>({
      route:svg('path',{stroke:Art.palette[id],'stroke-dasharray':'3 6','stroke-width':1.45,opacity:.51},$('trails')),
      tail:svg('path',{stroke:Art.palette[id],'stroke-width':2.4,opacity:.76},$('trails')),
      mark:svg('path',{d:'M-5 3 L0 -2 5 3 M-5 -2 L0 -7 5 -2',fill:'none',stroke:'#a65a2f','stroke-width':2},$('trails')),
      orb:svg('use',{},$('props'))
    }));
    hands=[0,1].map(side=>({
      palm:$('palm'+side),arm:$('arm'+side),zone:$('zone'+side),
      gain:svg('text',{x:side?L.w-L.x:L.x,'text-anchor':'middle','font-family':'Georgia,serif',
        'font-size':Math.max(14,L.radius*1.02),'font-weight':'bold','paint-order':'stroke',stroke:'#fff4dc','stroke-width':4},$('props'))
    }));
    render();
  }
  function render(){
    const L=layout;
    if(!act||!hands.length)return;
    const near=[null,null];
    let focus=null;
    sprites.forEach(({orb,route,tail,mark},i)=>{
      const b=act.balls[i];
      const show=b && b.age>=0 && (b.phase!=='dropped'||b.fall<.38);
      orb.style.display=show?'':'none';
      mark.style.display=show&&b.high&&b.phase==='flight'?'':'none';
      route.style.display=tail.style.display=show&&b.phase==='flight'?'':'none';
      if(!show)return;
      const pos=Act.position(b), p=Math.min(1,b.age/b.duration);
      const angle=b.type==='scarf'?21*Math.sin(p*Math.PI*4):
        (b.from?-1:1)*(p*(b.type==='ring'?340:135)+b.fall*180);
      const sx=b.type==='ring'?1-.31*Math.sin(p*Math.PI*2)**2:1;
      const x=L.x+L.span*pos.x,y=L.h*pos.y;
      if(b.high)mark.setAttribute('transform',`translate(${x} ${Math.max(9,y-L.radius*1.52)}) scale(${Math.min(1.28,L.radius/13)})`);
      const href='#'+Art.symbol(b);
      if(orb.getAttribute('href')!==href)orb.setAttribute('href',href);
      orb.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${sx*L.radius/16} ${L.radius/16})`);
      if(b.phase!=='flight')return;
      const prev=near[b.target];
      if(!prev||b.duration-b.age<prev.duration-prev.age)near[b.target]=b;
      if(!focus||b.duration-b.age<focus.eta)focus={eta:b.duration-b.age,x};
      route.setAttribute('d',Art.trail(L,b,p,1));
      tail.setAttribute('d',Art.trail(L,b,Math.max(0,p-.18),p));
    });
    let bounce=0;
    hands.forEach(({palm,arm,zone,gain},side)=>{
      const b=near[side], ready=b && Act.inZone(b);
      const eta=b?b.duration-b.age:2;
      const sweet=ready&&Math.abs(eta/b.window+.5)<=.285;
      const ring=zone.children[0], timer=zone.children[1];
      ring.setAttribute('stroke-dasharray',ready?'none':'5 4');
      ring.setAttribute('stroke-width',sweet?3:ready?2:1.35);
      ring.setAttribute('fill',sweet?'#ffbe4a':ready?'#ffe391':'#fff7db');
      ring.setAttribute('fill-opacity',ready?.91:.4);
      timer.setAttribute('stroke-dashoffset',Math.min(1,Math.max(0,ready?-eta/b.window:eta/.86)));
      for(const button of [pads[side],ups[side]]){
        button.classList.toggle('ready',!!ready);
        button.classList.toggle('sweet',!!sweet);
      }
      const f=feedback[side], age=f?act.time-f.at:1;
      const held=act.balls.some(ball=>ball.phase==='held'&&ball.target===side);
      const spring=age<.32?Math.sin(Math.PI*age/.32):0;
      const lift=held?-3:(ready?2:0)+spring*(f?.good?11:4);
      if(f?.good)bounce=Math.max(bounce,spring);
      palm.setAttribute('transform',`translate(0 ${-lift}) rotate(${lift*1.15} 0 18)`);
      const shoulder=L.cx+(side?1:-1)*61*L.s;
      arm.setAttribute('transform',`rotate(${(side?-1:1)*Math.atan2(lift*L.handScale,L.span/2-61*L.s)*57.3} ${shoulder} ${L.base-41*L.s})`);
      gain.style.display=age<.5&&f?.good?'':'none';
      if(age<.5&&f?.good){
        gain.setAttribute('fill',f.perfect?'#96501f':'#39574f');
        gain.setAttribute('y',L.h*.605-(reduce.matches?0:age*L.radius*1.7));
        gain.textContent=(f.perfect?'✦ ':'')+'+'+f.gain;
      }
    });
    const lean=reduce.matches?0:((focus?.x??L.cx)-L.cx)/L.span*10;
    $('actor').setAttribute('transform',`translate(0 ${reduce.matches?0:-L.s*bounce*5}) rotate(${lean} ${L.cx} ${L.base})`);
  }

  function stop(){
    if(tick!==null)cancelAnimationFrame(tick);
    tick=last=null;
    pointers.clear();keys.clear();heldStyles();
  }
  function end(){
    save();stop();state='ended';ui();$('primary').focus({preventScroll:true});
  }
  function release(ball,high){
    if(state!=='playing'||act.release(ball,high)===null)return;
    const {flags,gain,side}=act.last;
    feedback[side]={at:act.time,good:true,gain,perfect:flags.perfect};
    const key=['switches','weave','pairs','high'].find(k=>flags[k]);
    if(key)announce(key,.58);
    else if(!act.sheet && [4,12].includes(act.catches))announce(free!=='classic'?'mixed':'act'+act.balls.length);
    hud();render();
    if(act.ended)end();
  }
  function frame(now){
    tick=null;
    if(state!=='playing')return;
    const dt=last===null?0:Math.max(0,(now-last)/1000);
    last=now;
    if(dt>.35){pause();return}
    for(const p of pointers.values()) if(p.ball && now-p.start>=175) {
      release(p.ball,false);p.ball=null;
    }
    if(state!=='playing')return;
    const drops=act.drops;
    act.advance(dt*(act.practice&&speed===1?.7:1));
    if(drops!==act.drops){announce('miss');hud()}
    if(act.time>=toastUntil)$('notice').hidden=true;
    render();
    if(act.ended){end();return}
    tick=requestAnimationFrame(frame);
  }
  function start(){
    stop();
    act=new Act(mode==='free'?free:mode,index,speed===0);
    feedback=[null,null];state='playing';
    toast='first';toastUntil=1.18;
    if(act.balls.length>1){toast=act.sheet.duet?'pairs':act.practice? 'drill':''}
    $('lives').innerHTML=act.practice?'∞':'<i></i><i></i><i></i>';
    ui();drawSet();tick=requestAnimationFrame(frame);
  }
  function resume(){
    state='playing';last=null;ui();tick=requestAnimationFrame(frame);
  }
  function pause(){
    if(state!=='playing')return;
    for(const p of pointers.values())if(p.ball)release(p.ball,false);
    if(state!=='playing')return;
    stop();state='paused';save();ui();$('primary').focus({preventScroll:true});
  }
  function home(){
    stop();act=null;state='ready';ui();drawSet();$('start').focus({preventScroll:true});
  }
  function openHelp(){
    const running=state==='playing';
    if(running)pause();
    previous=running&&state==='paused'?'playing':state;
    state='help';ui();$('panel-body').scrollTop=0;$('primary').focus({preventScroll:true});
  }
  function closeHelp(){
    if(previous==='playing')resume();
    else{state=previous;ui()}
    (state==='ended'||state==='paused'?$('primary'):$('help')).focus({preventScroll:true});
  }
  function change(by){
    if(mode==='free')free=shows[(shows.indexOf(free)+by+shows.length)%shows.length];
    else index=(index+by+count)%count;
    briefing();drawSet();
  }
  for(const m of modes) $(m).onclick=()=>{mode=m;briefing();drawSet()};
  $('prev').onclick=()=>change(-1);
  $('next').onclick=()=>change(1);
  $('speed').onclick=()=>{speed=(speed+1)%3;briefing()};
  $('start').onclick=$('secondary').onclick=start;
  $('primary').onclick=()=>{
    if(state==='paused')resume();
    else if(state==='help')closeHelp();
    else if(state==='ended'){
      if(act.won&&index<count-1){index++;home()}
      else start();
    }
  };
  $('menu').onclick=()=>{
    if(state==='paused'&&mode!=='challenge'){end();return}
    home();
  };
  $('help').onclick=openHelp;
  $('pause').onclick=pause;

  function heldStyles(){
    const held=[...pointers.values(),...keys.values()];
    buttons.forEach(b=>b.classList.toggle('pressed',held.some(p=>p.button===b)));
  }
  function grab(side){
    const ball=act.grab(side);
    if(!ball){
      feedback[side]={at:act.time,good:false};
      if(act.balls.some(b=>b.target!==side && Act.inZone(b)))announce('other',.42);
      else if(!act.balls.some(b=>b.phase==='held') && !act.streak)announce('early',.45);
    }
    render();return ball;
  }
  function down(event,side,high=false){
    if(state!=='playing'||event.button!==0||pointers.has(event.pointerId))return;
    event.preventDefault();
    const p={surface:event.currentTarget,button:(high?ups:pads)[side],ball:grab(side),y:event.clientY,start:performance.now()};
    pointers.set(event.pointerId,p);
    event.currentTarget.setPointerCapture(event.pointerId);
    heldStyles();
    if(high){release(p.ball,true);p.ball=null}
  }
  buttons.forEach(button=>{
    const side=Number(button.dataset.side),high=ups.includes(button);
    button.onpointerdown=e=>down(e,side,high);
    button.onclick=e=>{if(e.detail===0&&state==='playing')release(grab(side),high)};
  });
  // A touch can synthesize a second click on a newly shown result button.
  // Suppress compatibility mouse events only on the actual playing surfaces.
  for(const surface of [stage,...buttons]){
    surface.addEventListener('touchstart',e=>{
      if(state==='playing'||state==='ended')e.preventDefault();
    },{passive:false});
  }
  stage.onpointerdown=e=>{
    const r=stage.getBoundingClientRect();
    down(e,Number(e.clientX>=r.left+r.width/2));
  };
  function move(e){
    const p=pointers.get(e.pointerId);
    if(!p || e.type==='lostpointercapture' && e.target!==p.surface)return;
    const swipe=(e.type==='pointermove'||e.type==='pointerup')&&p.y-e.clientY>=Math.min(26,innerHeight*.044);
    if(p.ball&&(swipe||e.type!=='pointermove')){release(p.ball,swipe);p.ball=null}
    if(e.type!=='pointermove'){pointers.delete(e.pointerId);heldStyles()}
  }
  for(const type of ['pointermove','pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,move,true);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.repeat){
      if(state==='playing')pause();
      else if(state==='paused')resume();
      else if(state==='help')closeHelp();
      else if(state==='ended')home();
      return;
    }
    if(state!=='playing'||e.altKey||e.ctrlKey||e.metaKey)return;
    const b=({ArrowLeft:pads[0],ArrowRight:pads[1],KeyA:ups[0],KeyD:ups[1]})[e.code]||
      (['Enter',' '].includes(e.key)&&buttons.includes(e.target)?e.target:null);
    if(!b)return;
    e.preventDefault();
    if(e.repeat||keys.has(e.code))return;
    keys.set(e.code,{button:b});heldStyles();
    release(grab(Number(b.dataset.side)),ups.includes(b));
  });
  document.addEventListener('keyup',e=>{keys.delete(e.code);heldStyles()});
  function away(){
    if(state==='help'&&previous==='playing')previous='paused';
    pause();
  }
  window.addEventListener('blur',away);
  window.addEventListener('pagehide',away);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});
  window.addEventListener('boopland:languagechange',ui);
  new ResizeObserver(drawSet).observe(stage);
  ui();drawSet();
})();
