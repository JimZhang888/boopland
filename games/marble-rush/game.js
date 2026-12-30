(() => {
  'use strict';
  if(!window.MarbleRush||!window.MarbleArt||!window.BooplandI18n)return;
  let audio=null,lastNote=0;
  function unlock(){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
  function note(kind,pitch=0){
    if(!sound||!audio||audio.state!=='running')return;const now=audio.currentTime;
    if(kind==='hit'&&now-lastNote<.035)return;if(kind==='hit')lastNote=now;
    const osc=audio.createOscillator(),gain=audio.createGain();osc.connect(gain);gain.connect(audio.destination);
    const tones=[392,440,523.25,587.33,659.25,784,880,1046.5];let freq=tones[pitch%tones.length],duration=.1,volume=.035;
    if(kind==='bomb'){freq=130;duration=.24;volume=.1;osc.type='triangle';osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(35,now+duration);}else{osc.type='sine';if(kind==='pickup'){freq=1046;duration=.22;}if(kind==='launch')freq=294;if(kind==='power'){freq=196;duration=.4;osc.type='triangle';}osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(freq*(kind==='pickup'?1.5:.92),now+duration);}
    gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume,now+.004);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.start(now);osc.stop(now+duration+.02);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }

  const {Game,W,H,FLOOR,DANGER,STEP,levels,modes,dateKey}=MarbleRush;
  const $=id=>document.getElementById(id),canvas=$('game'),art=MarbleArt;
  const t=(key,v)=>BooplandI18n.t('marbleRush.'+key,v);
  const root='boopland-marble-rush-',speeds=[1,2,4,.5];
  const tables=window.BooplandFeed?.storage ?? window.BooplandProgress({
    settings:{speed:speeds},
    merge(next,other,before){
      if(other.version!==1)return;
      const today='daily-'+dateKey();
      if(other.active===today&&next.active.startsWith('daily-')&&next.active!==today){
        Object.assign(next,other);
        return;
      }
      for(const key of Object.keys(next.best)){
        next.best[key]=Math.max(next.best[key],score(other.best?.[key]));
        if(other.won?.[key]===true)next.won[key]=true;
        if(JSON.stringify(next.slots[key])===JSON.stringify(before.slots?.[key]))next.slots[key]=other.slots?.[key];
      }
    }
  });
  let volatile=false,changingPause=false;
  function read(k){try{return (k==='tables'?tables:(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage)).getItem(root+k);}catch{volatile=true;return null;}}
  function write(k,v){try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(root+k,v);}catch{volatile=true;}}
  function score(n){return Number.isSafeInteger(n)&&n>0&&n<=1e9?n:0;}
  function load(){
    const out={best:{classic:score(Number(read('best')))},won:{},slots:{},active:'classic',speed:1};
    try{
      const s=JSON.parse(read('tables'));
      if(s?.version!==1)return out;
      const keys=['classic','daily-'+dateKey(),'race',...levels.map((_,i)=>'goals-'+i)];
      if(keys.includes(s.active))out.active=s.active;
      if(speeds.includes(s.speed))out.speed=s.speed;
      for(const k of keys){
        out.best[k]=Math.max(score(s.best?.[k]),out.best[k]||0);
        if(s.won?.[k]===true)out.won[k]=true;
        if(s.slots?.[k])out.slots[k]=s.slots[k];
      }
    }catch{}
    return out;
  }
  let sound=read('sound')!=='off',book=load(),game,modal='',backModal='',replay=null,record=null,playing=false;
  let pointer=null,cancel=false,hold=null,oldTime=0,notice='',noticeUntil=0,bestBefore=0,dirty=true,small=false;
  let framePending=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function wake(){
    if(framePending||document.hidden)return;
    framePending=true;
    requestAnimationFrame(frame);
  }
  function invalidate(){dirty=true;wake();}
  motion.addEventListener?.('change',invalidate);
  art.onReady(invalidate);
  const idFor=(mode,level=0,day=dateKey())=>mode==='goals'?'goals-'+level:mode==='daily'?'daily-'+day:mode;
  const slot=()=>idFor(game.mode,game.level,game.day);
  const title=g=>t(g.mode)+(g.mode==='goals'?' '+(g.level+1):'');
  const objective=g=>g.mode==='goals'?t('target')+'  '+g.pearls+' / '+g.goal:g.limit?t('score')+'  '+g.score+' / '+g.goal:t('safe');
  const danger=g=>g.mode!=='goals'&&g.tiles.some(b=>b.hp>0&&b.y+b.h+68>=DANGER);
  function hint(g){
    if(g.fan&&g.state==='aim')return 'fanHelp';
    if(g.mode==='classic')return g.wave%3===0?'relay':g.wave===1?'bombHelp':'hint';
    if(g.mode!=='goals')return g.wave===1?'fixed':g.wave%2?'gate':'spring';
    if(g.wave>1)return g.wave===2?'hint':'precision';
    return ['pearl','bombHelp','relay','relay','spring','spring','relay','gate','gate','gate','spring','relay'][g.level];
  }
  function pauseTable(){
    changingPause=true;
    try{game.pause();}finally{changingPause=false;}
  }
  function persist(setting,checkpoint=false){
    try{
      if((checkpoint||changingPause) && tables.canCheckpoint?.(root+'tables')===false)return;
    }catch{volatile=true;return;}
    volatile=false;
    const key=slot();book.active=key;book.speed=game.speed;
    book.best[key]=Math.max(book.best[key]||0,game.score);
    if(game.mode==='classic')write('best',String(Math.max(book.best[key],score(Number(read('best'))))));
    if(game.state==='over'){
      delete book.slots[key];if(game.reason==='won')book.won[key]=true;
    }else book.slots[key]=game.checkpoint();
    try{tables.setItem(root+'tables',JSON.stringify({...book,version:1}),setting);}catch{volatile=true;}
    if(!volatile && notice==='local'){notice='';$('live').textContent='';}
  }
  function switchTo(mode,level=0,fresh=false,day=dateKey()){
    if(game)persist();
    const key=idFor(mode,level,day);
    const old=fresh?null:Game.restore(book.slots[key]);
    const restored=old&&idFor(old.mode,old.level,old.day)===key;
    game=restored?old:new Game();
    if(!restored){game.reset(mode,level,day);game.start();}
    game.onEvent=event;game.speed=book.speed;bestBefore=book.best[key]||0;
    replay=null;record=null;notice='';pointer=null;cancel=false;hold=null;art.reset();modal='';backModal='';
    if(restored&&game.state!=='aim'){game.pause();modal='paused';}
    persist();display();sync();
    if(volatile)toast('local');
  }
  function toast(key,duration=1.6){notice=key;noticeUntil=performance.now()+duration*1000;$('live').textContent=t(key);invalidate();}
  function event(kind,data){
    art.event(kind,data);invalidate();
    if(kind==='hit')note('hit',Math.floor(game.combo/2)+Math.floor(game.time*3)%3);
    if(kind==='bomb')note('bomb');
    if(kind==='pickup')note('pickup');
    if(kind==='fire'){note(data.fury?'power':'launch');notice='';if(data.fury)toast('power');}
    if(kind==='clear'){toast('clear');note('pickup');}
    if(kind==='wave'){
      $('live').textContent=t('next',{wave:game.wave})+' · '+objective(game);
      if(game.energy===100)toast('full');
    }
    if(kind==='over'){modal='over';display();}
    if(kind==='state'){persist();sync();}
  }
  function label(id,value){
    const node=$(id);
    if(node.textContent!==String(value))node.textContent=value;
  }
  function attr(id,key,value){
    const node=$(id);
    if(node.getAttribute(key)!==String(value))node.setAttribute(key,value);
  }
  function disable(id,value){
    const node=$(id);
    if(node.disabled!==value)node.disabled=value;
  }
  function hide(id,value){
    const node=$(id);
    if(node.hidden!==value)node.hidden=value;
  }
  function updateScore(g){
    label('score',g.score);label('best',Math.max(book.best[slot()]||0,game.score));
  }
  function sync(){
    const g=replay||game,shot=g.state==='volley',aim=!modal&&!replay&&g.state==='aim';
    const active=!!replay;
    updateScore(g);
    label('wave',g.wave+(g.limit?'/'+g.limit:''));label('balls',g.count);
    label('mode',active?t('review'):title(g));
    label('energy-number',g.energy+'%');attr('energy-track','aria-valuenow',g.energy);
    $('energy-fill').style.width=g.energy+'%';$('energy-track').parentNode.classList.toggle('full',g.energy===100);
    label('objective',objective(g));
    label('hint',active?t('review')+' · '+(g.tick*STEP).toFixed(2)+' s':t(danger(g)?'dangerHint':hint(g)));
    hide('fury',shot||active);disable('fury',!aim||g.energy<100);
    attr('fury','aria-pressed',String(g.armed));attr('fury','title',t('furyTip'));
    hide('recall',!shot||active);disable('recall',g.shotTime<2||!!modal);
    label('recall',t('recall')+(g.shotTime<2?' '+(2-g.shotTime).toFixed(1):''));
    hide('review',active);disable('review',!aim||!game.last);
    disable('modes',active);disable('help',active);
    label('speed',g.speed+'×');attr('speed','aria-label',t('speedLabel')+' '+g.speed+'×');
    disable('pause',game.state==='over'&&!active);
    const paused=active?!playing:!!modal;
    label('pause',paused?'▷':'Ⅱ');attr('pause','aria-label',t(paused?'resume':'pause'));
    label('sound',sound?'♪':'♩');attr('sound','aria-pressed',String(sound));
    attr('sound','aria-label',t(sound?'mute':'unmute'));
    hide('aimbar',active);hide('scrub',!active);
    attr('fan','aria-pressed',String(g.fan));
    for(const id of ['minus','plus','fire','fan'])disable(id,!aim);
    const deg=(g.angle+Math.PI/2)*180/Math.PI;
    label('fire',shot?t('returning',{n:g.balls.length+g.queued}):g.state==='settle'?'+'+(g.score-(g.last?.before.score||0)):t('launch')+'  '+(deg>0?'+':'')+deg.toFixed(1)+'°');
    canvas.classList.toggle('warm',g.fury||g.armed);
    if(active){
      label('play',playing?'Ⅱ':'▷');attr('play','aria-label',t(playing?'pause':'play'));
      $('seek').value=g.tick;
      hide('review',true);
    }
    $('controls').classList.toggle('viewing',active);invalidate();
  }
  function el(tag,text,cls){
    const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;
  }
  function button(text,action){
    const b=el('button',text);b.onclick=action;return b;
  }
  function display(focus=true){
    const visible=!!modal;
    $('overlay').hidden=!visible;$('panel').inert=visible;$('stage').inert=visible;
    if(!visible){if(focus&&game.state!=='aim')canvas.focus({preventScroll:true});return;}
    const body=$('content');body.replaceChildren();body.scrollTop=0;
    const add=(txt,cls='')=>body.append(el('p',txt,cls));
    const over=modal==='over',won=game.reason==='won',tables=modal==='tables';
    const next=over&&won&&game.mode==='goals'&&game.level<levels.length-1;
    $('overlay-title').textContent=t(over?game.reason:tables?'tables':modal==='help'?'help':'paused');
    $('overlay').dataset.page=modal;$('close').hidden=over;$('restart').hidden=!next&&modal!=='paused';
    $('start').textContent=t(next?'nextLevel':over?'retry':modal==='paused'?'resume':'close');
    $('start').onclick=()=>{
      unlock();
      if(next)switchTo('goals',game.level+1);
      else if(over)restart();else close();
    };
    if(tables){
      const choices=el('div','','choices');
      for(const m of modes){
        // The pearl table opens the first unfinished board. Its badge describes all boards.
        const openLevel=m==='goals'?levels.findIndex((_,i)=>!book.won[idFor(m,i)]):0;
        const key=idFor(m,Math.max(0,openLevel));
        const complete=m==='goals'?openLevel<0:book.won[key];
        const b=button(t(m),()=>{
          if(key===slot()&&game.state!=='over')resume();else switchTo(m,Math.max(0,openLevel));
        });
        b.dataset.mode=m;b.setAttribute('aria-current',String(m===game.mode));
        const detail=m==='classic'?t('safe'):m==='goals'?levels.filter((_,i)=>book.won[idFor(m,i)]).length+' / '+levels.length:
          (m==='daily'?dateKey().slice(5)+' · ':'')+t('turns',{n:m==='daily'?6:8})+' · '+(m==='daily'?5500:7500);
        b.append(el('span',detail+(book.slots[key]&&key!==slot()?' · '+t('saved'):'')+(complete?' ✓':'')));choices.append(b);
      }
      body.append(choices);add(t('choose')+' · '+t('target'));
      const grid=el('div','','levels');
      levels.forEach((_,i)=>{
        const key=idFor('goals',i),current=key===slot();
        const b=button(String(i+1).padStart(2,'0')+(book.won[key]?' ✓':book.slots[key]?' •':''),()=>{
          if(current&&game.state!=='over')resume();else switchTo('goals',i);
        });
        b.dataset.level=i;b.classList.toggle('done',!!book.won[key]);b.classList.toggle('selected',current);grid.append(b);
      });body.append(grid);
    }else if(modal==='help'){
      add(t('aimHelp')+' '+t('precision'));add(t('hint')+' '+t('furyHelp'));
      for(const [kind,key] of [['bomb','bombHelp'],['row','relay'],['spring','spring'],['gate','gate'],['pearl','pearl']]){
        const row=el('div','','guide');row.append(art.guide(kind),el('span',t(key)));body.append(row);
      }
      add(t('fanHelp'));add(t('fixed'));add(t('more'));add(t('keyboard'));
    }else{
      if(over){
        body.append(art.badge(game));
        add((won?'✓  ':'')+game.score,'summary');
        if(game.score>bestBefore)add(t('record'),'detail');
        add(title(game)+' · '+(game.limit?objective(game):t('line')),'detail');
        add(t('result',{wave:game.wave-(game.reason==='line'?1:0),combo:game.bestCombo})+'\n'+t('recordLink')+' ×'+game.peak,'detail');
        if(!won)add(t(game.reason==='line'?'dangerHint':hint(game)),'detail');
      }else{
        add(title(game)+' · '+objective(game),'detail');add(t('pauseText'),'detail');
      }
      const links=el('div','','links');
      const tablesBtn=button(t('tables'),()=>open('tables'));tablesBtn.id='choose';
      const review=button(t('review'),startReplay);review.id='last';review.disabled=!game.last||game.previous==='volley'&&!over;
      links.append(tablesBtn,review);body.append(links);
    }
    if(volatile)add(t('local'));
    if(focus)(tables?$('close'):$('start')).focus({preventScroll:true});
  }
  function open(which){
    if(replay||modal===which)return;
    cancelInput();backModal=game.state==='over'?'over':game.state==='paused'?'paused':'';
    modal=which;
    if(!['paused','over'].includes(game.state))pauseTable();
    display();sync();
  }
  function close(){
    if(modal==='paused')return resume();
    if(backModal){modal=backModal;backModal='';display();sync();}
    else resume();
  }
  function resume(){
    modal='';backModal='';display();unlock();
    if(game.state==='paused')pauseTable();
    canvas.focus({preventScroll:true});sync();
  }
  function restart(){switchTo(game.mode,game.level,true,game.day);}
  function togglePause(){
    if(replay)return togglePlay();
    if(game.state==='over')return;
    if(modal)resume();else open('paused');
  }
  function startReplay(){
    if(!game.last)return;
    cancelInput();backModal=modal;modal='';record=game.last;
    replay=Game.replay(record,0);replay.speed=1;playing=true;
    $('seek').max=record.ticks;art.reset();display();sync();$('play').focus({preventScroll:true});
  }
  function seek(tick){
    const speed=replay.speed;
    replay=Game.replay(record,tick);replay.speed=speed;playing=false;sync();
  }
  function togglePlay(){
    if(replay.tick>=record.ticks)seek(0);
    playing=!playing;sync();
  }
  function stopReplay(){
    if(!replay)return;
    replay=null;record=null;playing=false;modal=backModal;backModal='';art.reset();display();sync();
  }
  $('play').onclick=togglePlay;$('exit').onclick=stopReplay;$('review').onclick=startReplay;
  $('seek').oninput=e=>seek(+e.target.value);
  $('pause').onclick=togglePause;$('help').onclick=()=>open('help');$('modes').onclick=()=>open('tables');
  $('close').onclick=close;$('restart').onclick=restart;
  $('sound').onclick=()=>{
    sound=!sound;write('sound',sound?'on':'off');
    if(sound){unlock();note('pickup');}else audio?.suspend().catch(()=>{});sync();
  };
  $('speed').onclick=()=>{
    const g=replay||game;g.speed=speeds[(speeds.indexOf(g.speed)+1)%speeds.length];
    if(!replay)persist('speed');sync();
  };
  $('recall').onclick=()=>game.recall();
  $('fury').onclick=()=>{unlock();if(game.toggleFury()){notice='';persist();sync();canvas.focus({preventScroll:true});}};
  function launch(){
    if(modal||replay||game.state!=='aim')return;
    cancelInput();unlock();canvas.focus({preventScroll:true});game.fire();
  }
  $('fan').onclick=()=>{
    if(modal||replay||!game.toggleFan())return;
    notice='';persist();sync();canvas.focus({preventScroll:true});
  };
  $('fire').onclick=launch;
  function cancelInput(){pointer=null;hold=null;cancel=false;invalidate();}
  function aim(e){
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
    cancel=y>=FLOOR||x<0||x>W||y<0;
    if(!cancel){
      game.aim(x,y);
      // Snap to the precision shown on the button, including on touch screens.
      const degrees=Math.round((game.angle*180/Math.PI+90)*10)/10;
      game.angle=MarbleRush.clamp((degrees-90)*Math.PI/180,-Math.PI+.14,-.14);
    }
    sync();
  }
  canvas.onpointerdown=e=>{
    if(replay||modal||game.state!=='aim'||e.button!==0||pointer!==null||!e.isPrimary)return;
    unlock();canvas.focus({preventScroll:true});pointer=e.pointerId;canvas.setPointerCapture(pointer);aim(e);
  };
  canvas.onpointermove=e=>{
    if(replay||modal||game.state!=='aim')return;
    if(pointer===e.pointerId||pointer===null&&e.pointerType==='mouse')aim(e);
  };
  canvas.onpointerup=e=>{
    if(e.pointerId!==pointer)return;aim(e);if(!cancel)launch();else cancelInput();
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer)cancelInput();};
  function nudge(dir){
    game.turn(dir*Math.PI/360);sync();
  }
  function begin(dir){nudge(dir);hold={dir,start:performance.now()};}
  for(const [id,dir] of [['minus',-1],['plus',1]]){
    const b=$(id);
    b.onpointerdown=e=>{if(e.isPrimary&&e.button===0){b.setPointerCapture(e.pointerId);begin(dir);}};
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{hold=null;};
    b.onclick=e=>{if(!e.detail)nudge(dir);};
  }
  // A quick tap just after dragging on the canvas can end without a synthetic
  // click. Resolve taps at touchend, leaving scrolls and cancelled touches alone.
  let tap=null;
  document.addEventListener('touchstart',e=>{
    const b=e.target.closest('button');
    tap=e.touches.length===1&&b&&!b.disabled?{button:b,point:e.touches[0]}:null;
  },{passive:true});
  document.addEventListener('touchcancel',()=>{tap=null;},{passive:true});
  document.addEventListener('touchend',e=>{
    const start=tap;tap=null;
    if(!start||!e.cancelable)return;
    const p=e.changedTouches[0],b=start.button;
    if(p.identifier!==start.point.identifier)return;
    e.preventDefault();
    if(b.id==='plus'||b.id==='minus')return; // nudged already on pointerdown
    if(Math.hypot(p.clientX-start.point.clientX,p.clientY-start.point.clientY)<14&&
       document.elementFromPoint(p.clientX,p.clientY)?.closest('button')===b)b.click();
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input')&&e.code!=='Escape')return;
    if(e.code==='Space'&&e.target.closest('button,a'))return;
    if(!['Space','KeyP','Escape','KeyF','KeyV','ArrowLeft','ArrowRight'].includes(e.code))return;
    e.preventDefault();if(e.repeat)return;
    if(e.code==='Escape'){
      if(pointer!==null)cancelInput();else if(replay)stopReplay();else if(modal&&modal!=='over')close();else togglePause();return;
    }
    if(e.code==='KeyP'){togglePause();return;}
    if(modal)return;
    if(e.code==='Space'){if(replay)togglePlay();else launch();return;}
    if(replay||game.state!=='aim')return;
    if(e.code==='KeyV')$('fan').click();
    else if(e.code==='KeyF')$('fury').click();
    else begin(e.code==='ArrowLeft'?-1:1);
  });
  window.addEventListener('keyup',e=>{if(e.code.startsWith('Arrow'))hold=null;});
  function autoPause(){
    cancelInput();
    if(replay){playing=false;sync();}
    else if(!modal)open('paused');
    audio?.suspend().catch(()=>{});oldTime=0;persist(null,true);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();else {oldTime=0;invalidate();}});
  window.addEventListener('blur',autoPause);window.addEventListener('pagehide',autoPause);
  window.BooplandDay?.onChange(()=>{
    if(modal!=='tables')return;
    const choices=()=>document.querySelectorAll('#overlay button');
    const focus=[...choices()].indexOf(document.activeElement);
    display(false);
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',()=>{sync();if(modal)display(false);});
  function resize(){
    const r=$('stage').getBoundingClientRect(),s=Math.min(r.width/W,r.height/H);
    if(s<=0)return;
    const ratio=Math.min(2.5,Math.max(1.25,devicePixelRatio||1));
    canvas.style.width=W*s+'px';canvas.style.height=H*s+'px';
    canvas.width=Math.round(W*s*ratio);canvas.height=Math.round(H*s*ratio);
    small=W*s<360;cancelInput();
  }
  new ResizeObserver(resize).observe($('stage'));resize();
  let lastUI=0,lastRender=0;
  function frame(now){
    framePending=false;
    const dt=oldTime?Math.min((now-oldTime)/1000,.08):0;oldTime=now;
    if(!document.hidden){
      const g=replay||game;
      if(replay&&playing){
        g.bank+=dt*g.speed;
        while(g.bank>=STEP&&g.state==='volley'&&g.tick<record.ticks){g.step();g.bank-=STEP;}
        if(g.tick>=record.ticks||g.state!=='volley'){
          if(record.recalled)g.recall();playing=false;sync();
        }
      }else if(!replay&&!modal){
        if(hold&&now-hold.start>280){g.turn(hold.dir*dt*(now-hold.start>900?.78:.28));sync();}
        g.update(dt);
      }
      const live=!modal&&(replay?playing:g.state==='volley'||g.state==='settle');
      if(live&&now-lastUI>=55){sync();lastUI=now;}
      else if(live)updateScore(g); // Keep the score in step with the on-board combo.
      if(notice&&now>=noticeUntil){notice='';dirty=true;}
      const ambient=!motion.matches||art.hasEffects();
      if(dirty||live||!modal&&ambient&&now-lastRender>80){
        const elapsed=Math.min(.1,(now-lastRender)/1000);dirty=false;lastRender=now;
        const alert=danger(g),wide=$('tips').offsetWidth>0;
        const head=replay?t('review')+' · '+(g.tick*STEP).toFixed(2)+' s · +'+(g.score-record.before.score):
          g.mode==='classic'?(g.state==='volley'?t('returning',{n:g.balls.length+g.queued}):alert?t('dangerHint'):t('aim')):objective(g);
        const foot=replay?t('chain',{n:g.combo}):cancel&&pointer!==null?t('cancel'):
          notice&&now<noticeUntil?t(notice):g.armed?t('armed'):g.state==='volley'?
          (g.combo?t('chain',{n:g.combo})+'   +'+(g.score-g.current.before.score):t('firing')):
          alert?t('dangerHint'):g.mode==='classic'?t('safe'):wide?t('aim'):t('brief'+hint(g));
        art.draw(g,modal?0:elapsed,{head,foot,small,alert,review:!!replay,buddy:$('buddy').offsetWidth>0,now:now/1000});
      }
      if(!modal&&(live||ambient||hold||notice))wake();
      else oldTime=0;
    }
  }
  if (window.BooplandFeed) book.active = "goals-" + window.BooplandFeed.pick(levels.length);
  const [mode,index]=book.active.split('-');
  switchTo(mode,mode==='goals'?Number(index):0);
  wake();
})();
