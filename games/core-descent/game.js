(() => {
  'use strict';
  // The shared loader owns the retry screen if an earlier script fails.
  if(!window.CoreDescent||!window.BooplandI18n||!window.createFieldArt)return;
  const {Descent,W,H,MAX_FLOORS,TIME_LIMIT,modes}=CoreDescent;
  const game=new Descent();
  const $=id=>document.getElementById(id),t=(key,values)=>BooplandI18n.t('core.'+key,values);
  const canvas=$('game'),stage=$('stage'),overlay=$('overlay');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art=createFieldArt(game,canvas,reduced);
  const pressed=new Set(),pointers=new Map(),buttons=new Map();
  let raf=0,last=0,helpPaused=false,audioContext=null,sound=false,hudKey='',viewMode='';
  let best=0,endless=0,record=0,album=0,volatile=false,course='journey';
  let toastKey='',toastArgs={},toastUntil=0,lastSaved=0;
  const saves={},prefix='boopland-core-',pendingWrites=new Set();
  const count=mask=>mask.toString(2).replaceAll('0','').length;
  function write(key,value){
    try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(prefix+key,String(value));pendingWrites.delete(key);}catch{pendingWrites.add(key);}
    volatile=pendingWrites.size>0;
  }
  function read(key){
    try{return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(prefix+key);}catch{volatile=true;return null;}
  }
  function number(key,max,whole=true){
    const n=Number(read(key));
    return n>=0&&n<=max&&(!whole||Number.isInteger(n))?n:0;
  }
  function load(key,mode){
    try{
      const save=JSON.parse(read(key));
      if(!save)return null;
      const test=new Descent();
      return test.restore(save)&&test.course===mode?save:null;
    }catch{return null;}
  }
  best=number('best',MAX_FLOORS);
  endless=number('endless-best',1e9);
  record=number('sprint-time',TIME_LIMIT,false);
  album=number('samples',31);
  sound=read('sound')==='true';
  for(const mode of modes)saves[mode]=load('live-'+mode,mode);
  let checkpoint=load('camp','journey');
  const previous=read('course');
  if(modes.includes(previous))course=previous;
  function saveBest(){
    if(course==='journey'&&game.floor>best)write('best',best=game.floor);
    if(course==='endless'&&game.floor>endless)write('endless-best',endless=game.floor);
    if(course==='sprint'&&game.mode==='won'&&(!record||game.time<record))write('sprint-time',record=game.time);
    if((album|game.samples)!==album){write('samples',album|=game.samples);drawAlbum();}
  }
  function saveLive(){
    if(!['playing','paused'].includes(game.mode))return;
    saveBest();
    saves[course]=game.snapshot();
    write('live-'+course,JSON.stringify(saves[course]));
    lastSaved=game.time;
  }
  function clearLive(){
    saves[course]=null;
    write('live-'+course,'');
  }
  function camp(save){
    checkpoint=save;
    write('camp',JSON.stringify(save));
  }
  function available(){return saves[course]||(course==='journey'?checkpoint:null);}
  function drawAlbum(){
    for(const node of document.querySelectorAll('.samples'))art.album(node,album);
    $('album-count').textContent=$('count').textContent=t('samples')+'  '+count(album)+' / 5';
  }
  function audioReady(){if(!sound)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});}catch{sound=false;syncSound();}}
  function tone(type){
    if(!sound||!audioContext||audioContext.state!=='running')return;
    const notes={land:[170,.035],hurt:[90,.16],spring:[430,.13],gem:[820,.12],break:[125,.06],won:[620,.32],over:[120,.26],start:[370,.12]};if(!notes[type])return;
    try{const [f,duration]=notes[type],o=audioContext.createOscillator(),g=audioContext.createGain(),now=audioContext.currentTime;o.type=type==='hurt'?'triangle':'sine';o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(type==='spring'||type==='gem'?f*1.7:f*.55,now+duration);g.gain.setValueAtTime(.055,now);g.gain.exponentialRampToValueAtTime(.001,now+duration);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(now+duration+.01);}catch{}
  }
  function syncSound(){$('sound').classList.toggle('sound-off',!sound);$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',t(sound?'soundOff':'soundOn'));}

  function legend(){
    for(const id of ['legend','help-legend']){
      const list=$(id);
      list.replaceChildren();
      const types=['normal','crumble','spike','spring','belt','shaft','cache'];
      if(id==='help-legend')types.push('rail','prism','ember','wind');
      for(const type of types){
        const li=document.createElement('li');
        li.innerHTML='<canvas width="134" height="86" aria-hidden="true"></canvas><div><strong></strong><small></small></div>';
        li.querySelector('strong').textContent=t(type);
        li.querySelector('small').textContent=type==='cache'?t('shield')+' + 1 '+t('dash'):t(type+'Hint');
        list.append(li);
        art.mini(li.firstChild,type);
      }
    }
    drawAlbum();
    saveInfo();
  }
  function saveInfo(){
    $('help-dialog').querySelector('[data-i18n="core.saveInfo"]').textContent=t(volatile?'volatile':'saveInfo');
  }
  function hint(){
    const b=game.ground;
    if(game.ride)return t('shaft')+' ↓';
    if(b?.pressed)return t('readyDash');
    if(b?.type==='shaft')return t(game.charges?'shaftHint':'empty');
    if(game.floor===0)return t('walk');
    const next=game.platforms.find(v=>v.row>game.landedRow&&v.type!=='spike');
    if(next && game.charges && game.platforms.some(v=>v.row===next.row&&v.type==='spike'))return t('spikeHint');
    if(next?.type==='shaft')return t('cacheHint');
    if(b&&['crumble','ember','belt','spike','rail'].includes(b.type))return t(b.type+'Hint');
    if(next&&['prism','ember','rail','wind','spring'].includes(next.type))return t(next.type+'Hint');
    return game.chain>1?t('chain')+' ×'+game.chain:t('readyDash');
  }
  function syncHud(force=false){
    if(course==='sprint'){
      const remaining=Math.max(0,TIME_LIMIT-game.time);
      const clock=remaining.toFixed(1)+' s';
      if($('clock').textContent!==clock)$('clock').textContent=clock;
      $('clock').classList.toggle('urgent',remaining<6);
    }
    const p=game.player;
    const key=[course,game.floor,game.landedRow,p.standing,game.hp,best,game.mode,game.charges,game.crystals,game.shield,
      game.chain,p.used,!!game.ride,BooplandI18n.language].join('/');
    if(key===hudKey&&!force)return;
    hudKey=key;
    $('clock').hidden=course!=='sprint';
    $('floor').textContent=String(game.floor).padStart(3,'0');
    $('goal').textContent=Number.isFinite(game.goal)?'/ '+game.goal:'∞';
    $('best').textContent=String(course==='journey'?Math.max(game.floor,best):best).padStart(3,'0');
    $('gems').textContent=game.crystals;
    $('hearts').innerHTML=Array.from({length:6},(_,i)=>`<svg viewBox="0 0 20 20" class="${i<game.hp?'':'empty'}" aria-hidden="true"><path d="M10 17 3 10C-2 3 7-1 10 5c3-6 12-2 7 5Z"/></svg>`).join('');
    $('hearts').setAttribute('aria-label',t('healthLabel',{hp:game.hp}));
    $('shield').classList.toggle('active',game.shield);
    $('shield').setAttribute('aria-hidden',String(!game.shield));
    $('zone').textContent=t('zone'+game.zone());
    $('tip').textContent=hint();
    const shaft=game.ground?.type==='shaft',ready=game.charges&&!p.used;
    $('dash-name').textContent=t(shaft?'shaft':'dash')+(shaft?' ↓':'');
    $('dash').classList.toggle('ride',shaft&&!!ready);
    $('dash').classList.toggle('exhausted',!ready);
    $('dash').setAttribute('aria-label',t(shaft?'shaftHint':'dash')+' · '+game.charges+'/3');
    $('charges').innerHTML=[0,1,2].map(i=>'<i class="'+(i<game.charges?'full':'')+'"></i>').join('');
    const length=course==='endless'?48:game.goal;
    const start=course==='endless'?Math.floor(game.floor/48)*48:0;
    $('route-marker').style.top=(game.floor-start)/length*100+'%';
    $('route-start').textContent=start;
    $('route-end').textContent=start+length+(course==='journey'?' · '+t('core'):'');
  }
  function report(){
    const bestText=course==='sprint'?t('bestTime')+'  '+(record?record.toFixed(2)+' s':'—'):
      t('best')+'  '+(course==='journey'?best:endless);
    if(game.mode==='ready')return bestText+'  ·  '+t('samples')+' '+count(album)+'/5';
    return t('result',{floor:game.floor,gems:game.crystals,time:game.time.toFixed(2)})+
      '\n'+t('chain')+' ×'+game.longest+'  ·  '+t('shaft')+' ×'+game.shortcuts+'  ·  '+t('samples')+' '+count(game.samples)+'/5'+
      (game.mode==='paused'?'':'\n'+bestText);
  }
  function showState(force=false){
    if(viewMode===game.mode&&!force)return;
    viewMode=game.mode;
    const ready=game.mode==='ready',paused=game.mode==='paused',playing=game.mode==='playing',won=game.mode==='won';
    overlay.hidden=playing;
    $('pause').disabled=!playing&&!paused;
    $('pause').setAttribute('aria-label',t(paused?'resume':'pause'));
    $('pause').innerHTML=paused?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
    for(const id of ['left','right','dash'])$(id).disabled=!playing;
    syncHud(true);
    if(playing)return;
    $('toast').hidden=true;
    const save=available(),timed=course==='sprint';
    $('overlay-title').textContent=t(ready?'name':paused?'paused':won?timed?'sprintWon':'won':'over');
    $('overlay-description').textContent=t(ready?'goal'+course:paused?(volatile?'volatile':'pausedText'):
      won?timed?'goalsprint':'wonText':game.reason||'overText');
    $('modes').hidden=!ready;
    for(const node of $('modes').children)node.setAttribute('aria-pressed',String(course===node.dataset.course));
    $('intro-hint').hidden=!ready||!!save;
    $('start').textContent=paused?t('resume'):save?t('resumeAt',{floor:JSON.parse(save.json).floor}):t(ready?'start':'restart');
    $('restart').hidden=!paused&&!save;
    $('menu').hidden=ready;
    $('results').textContent=report()+(volatile&&!paused?'\n'+t('volatile'):'');
    const img=overlay.querySelector('img');
    img.src=ready?'fall.webp':game.mode==='over'?'leap.webp':'boots.webp';
    if(!ready&&!$('help-dialog').open)$('start').focus({preventScroll:true});
  }
  function clearInput(){
    pressed.clear();pointers.clear();buttons.clear();
    for(const id of ['left','right'])$(id).classList.remove('held');
  }
  function menu(mode){
    if(game.mode==='paused')saveLive();
    course=mode;
    game.reset(course);
    if(available())game.restore(available());
    game.mode='ready';
    art.clear();clearInput();showState(true);render(0);
  }
  function start(fresh=false){
    if($('help-dialog').open||game.mode==='playing')return;
    clearInput();audioReady();
    if(!fresh&&game.mode==='paused'){
      game.mode='playing';
      if(course==='journey'&&pendingWrites.has('camp'))camp(checkpoint);
    }else{
      if(fresh||!available()||!game.restore(available())){
        if(course==='journey')camp(null);
        game.reset(course);
        tone('start');
      }
      game.mode='playing';
      art.clear();toastUntil=0;
    }
    write('course',course);saveLive();
    last=0;showState();canvas.focus({preventScroll:true});run();
  }
  function pause(){
    if(game.mode!=='playing')return;
    game.mode='paused';clearInput();saveLive();showState();
    if(audioContext)audioContext.suspend().catch(()=>{});
  }
  function togglePause(){if(game.mode==='playing')pause();else if(game.mode==='paused')start();}
  function toast(key,args={},seconds=1){
    toastKey=key;toastArgs=args;toastUntil=game.time+seconds;
    $('toast').textContent=t(key,args);$('toast').hidden=false;
  }
  function consumeEvents(){
    for(const event of game.events){
      tone(event.type);art.react(event);
      if(event.type==='land'&&event.board.index%8===2&&course==='journey'&&game.mode==='playing'&&game.ground===event.board){
        camp(game.snapshot());saveLive();
      }
      if(event.type==='cache'){saveBest();toast('samples',{},.65);}
      if(event.type==='stomp')toast('stomp',{},.7);
      if(event.type==='block')toast('shield',{},.6);
      if(event.type==='milestone')toast('milestone',{floor:event.floor},1.15);
      if(event.type==='over'||event.type==='won'){
        saveBest();clearLive();clearInput();
        if(course==='journey'&&event.type==='won')camp(null);
      }
    }
    game.events.length=0;
  }
  function aim(){let x;for(const value of pointers.values())x=value;return x;}
  function direction(){
    const left=pressed.has('ArrowLeft')||pressed.has('KeyA')||[...buttons.values()].includes(-1);
    const right=pressed.has('ArrowRight')||pressed.has('KeyD')||[...buttons.values()].includes(1);
    if(left||right)return Number(right)-Number(left);
    const dx=aim()-game.player.x;
    return Math.abs(dx)>3?Math.sign(dx):0;
  }
  function dash(){
    if(game.mode!=='playing')return;
    if(!game.dash(direction()))toast(game.charges?'wait':'empty',{},.6);
    syncHud();
  }
  // Number tags follow the actual contact surface, including moving rails.
  const marks=new Map();
  function render(dt){
    art.draw(dt,aim());
    const seen=new Set();
    for(const b of game.platforms){
      const y=b.y-game.camera;
      if(!b.row||b.type==='spike'||b.broken||y<25||y>H-32)continue;
      seen.add(b.id);
      let el=marks.get(b.id);
      if(!el){
        el=document.createElement('span');$('marks').append(el);marks.set(b.id,el);
      }
      const kind=b.type+(game.player.standing===b.id?' current':'');
      if(el.className!==kind)el.className=kind;
      const label=b.row+(b.type==='shaft'?' ⇊':b.type==='cache'?' +':'');
      if(el.textContent!==label)el.textContent=label;
      el.style.left=(b.x+b.w/2)/W*100+'%';
      el.style.top=(y+(b.type==='spring'?27:19))/H*100+'%';
    }
    for(const [id,el] of marks)if(!seen.has(id)){el.remove();marks.delete(id);}
  }
  function fit(){
    const rect=stage.getBoundingClientRect(),scale=Math.min(rect.width/W,rect.height/H);
    const dpr=Math.min(devicePixelRatio||1,2);
    for(const node of [canvas,$('marks')]){
      node.style.width=W*scale+'px';node.style.height=H*scale+'px';
    }
    canvas.width=Math.max(1,Math.round(W*scale*dpr));
    canvas.height=Math.max(1,Math.round(H*scale*dpr));
    render(0);
  }
  function tick(timestamp){
    raf=0;if(document.hidden||game.mode!=='playing')return;
    const dt=last?Math.min((timestamp-last)/1000,.1):0;last=timestamp;
    game.update(dt,direction());consumeEvents();
    if(game.time-lastSaved>=2)saveLive();
    if(game.time>toastUntil&&!$('toast').hidden)$('toast').hidden=true;
    syncHud();showState();render(dt);
    if(game.mode==='playing')run();
  }
  function run(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
  $('start').addEventListener('click',()=>start());
  $('restart').addEventListener('click',()=>start(true));
  $('menu').addEventListener('click',()=>menu(course));
  for(const node of $('modes').children)node.addEventListener('click',()=>menu(node.dataset.course));
  $('pause').addEventListener('click',togglePause);
  $('dash').addEventListener('click',()=>{dash();canvas.focus({preventScroll:true});});
  $('sound').addEventListener('click',()=>{
    sound=!sound;write('sound',sound);
    if(sound){audioReady();tone('start');}else if(audioContext)audioContext.suspend().catch(()=>{});
    syncSound();
  });
  for(const [id,d] of [['left',-1],['right',1]]){
    const node=$(id);
    node.addEventListener('pointerdown',e=>{
      if(game.mode!=='playing')return;
      e.preventDefault();node.setPointerCapture(e.pointerId);
      buttons.set(e.pointerId,d);node.classList.add('held');
    });
    const release=e=>{
      buttons.delete(e.pointerId);
      node.classList.toggle('held',[...buttons.values()].includes(d));
    };
    for(const name of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(name,release);
  }
  const steer=e=>{
    const rect=canvas.getBoundingClientRect();
    pointers.set(e.pointerId,(e.clientX-rect.left)/rect.width*W);
  };
  canvas.addEventListener('pointerdown',e=>{
    if(game.mode!=='playing')return;
    canvas.setPointerCapture(e.pointerId);steer(e);
  });
  canvas.addEventListener('pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))steer(e);});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId));
  window.addEventListener('keydown',e=>{
    if($('help-dialog').open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(game.mode==='playing'){
      if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){e.preventDefault();pressed.add(e.code);}
      if(['KeyX','ShiftLeft','ShiftRight'].includes(e.code)&&!e.repeat){e.preventDefault();dash();}
    }
    if(e.repeat)return;
    const control=e.target.closest?.('button,a,input,select,textarea');
    if(e.code==='KeyP'||e.code==='Escape'||(e.code==='Space'&&!control)){
      if(['playing','paused'].includes(game.mode)){e.preventDefault();togglePause();}
      else if(e.code==='Space'){e.preventDefault();start();}
    }
  });
  window.addEventListener('keyup',e=>pressed.delete(e.code));
  function sleep(){
    clearInput();pause();
    if(raf)cancelAnimationFrame(raf);
    raf=0;last=0;
  }
  window.addEventListener('blur',sleep);
  window.addEventListener('pagehide',sleep);
  document.addEventListener('visibilitychange',()=>document.hidden?sleep():render(0));
  function help(){
    helpPaused=game.mode==='playing';
    if(helpPaused)pause();
    saveInfo();
    $('help-dialog').showModal();
    $('help-dialog').scrollTop=0;
  }
  $('help').addEventListener('click',help);
  $('collection').addEventListener('click',()=>{help();$('album').scrollIntoView({block:'center'});});
  $('help-dialog').addEventListener('close',()=>{
    if(helpPaused){helpPaused=false;start();}else $('help').focus({preventScroll:true});
  });
  function translate(){
    legend();syncSound();showState(true);render(0);
    if(!$('toast').hidden)$('toast').textContent=t(toastKey,toastArgs);
  }
  window.addEventListener('boopland:languagechange',translate);
  window.addEventListener('pageshow',translate);
  window.addEventListener('resize',fit);
  new ResizeObserver(fit).observe(stage);
  menu(course);translate();fit();
  window.BooplandLoader?.waitFor(art.ready.then(fit));
})();
