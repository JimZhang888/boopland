(() => {
  'use strict';
  const E=window.PaperBlast, I=window.BooplandI18n, $=id=>document.getElementById(id), t=(k,v)=>I.t('paperBlast.'+k,v);
  const canvas=$('scene'),SAVE='boopland-paper-blast-path-v1' + PaperTrial.suffix;
  const paint=window.createPaperBlastArt(canvas,$('sketch'),draw);
  if(!window.BooplandProgress)return;
  const storage=window.BooplandProgress();
  let raw=null,storageWorks=true;
  try{raw=storage.getItem(SAVE);}catch{storageWorks=false;}
  if (PaperTrial.active) E.ROOMS.forEach(room=>{room.expert=true;});
  const loaded=raw?E.load(raw):{state:E.create(),recovered:false};
  let state=loaded.state,hasSave=!!raw&&!loaded.recovered,started=false,modal='intro',last=0,acc=0,saveAt=0;
  let pending={},held={left:new Set(),right:new Set()},noticeKey=loaded.recovered?'recovered':!storageWorks?'storageOff':'readyBomb',noticeUntil=0,drawTime=0,focusBefore=null;
  state.active=false;
  function save(passive=false){
    try{
      if(passive&&!storage.canCheckpoint(SAVE))return;
      storage.setItem(SAVE,E.save(state));hasSave=true;storageWorks=true;
      if(noticeKey==='storageOff'){noticeKey='readyBomb';noticeUntil=0;updateHud();}
    }catch{if(storageWorks)notify('storageOff',8);storageWorks=false;}
  }
  function notify(key,seconds=3){noticeKey=key;noticeUntil=state.frames+seconds/E.DT;updateHud();}
  let gesture=null;
  function clearInput(){cancelAim();held.left.clear();held.right.clear();pending={};document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
  function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
  function paragraph(body,key,cls){body.append(node('p',t(key),cls));}
  function icon(type) {
    const i = node('i',undefined,'icon '+type);
    i.setAttribute('aria-hidden','true');
    return i;
  }
  function guide(body,type) {
    const row=node('div',undefined,'guide-row'),copy=node('div');
    copy.append(node('strong',t(type)),node('p',t(type+'Desc')));
    row.append(icon(type),copy);
    body.append(row);
  }
  function setPrimary(key,fn){$('primaryButton').textContent=t(key);$('primaryButton').onclick=fn;}
  function setSecondary(key,fn){const b=$('secondaryButton');b.hidden=!key;if(key){b.textContent=t(key);b.onclick=fn;}}
  function setModal(kind){
    if($('overlay').hidden)focusBefore=document.activeElement;
    $('overlay').dataset.kind=kind;
    modal=kind;state.active=false;clearInput();acc=0;$('overlay').hidden=false;
    const body=$('dialogBody'),header=$('dialogTitle').parentElement;
    body.before(header);
    body.replaceChildren();body.scrollTop=0;setSecondary(null);$('dialogEyebrow').textContent=t('subtitle');
    if(kind==='intro'){
      $('dialogTitle').textContent=t('title');
      const hero=node('div',undefined,'hero'),img=node('img');
      img.src='cover-play.webp';img.alt='';img.className='intro-cover';
      hero.append(header,img,node('p',PaperTrial.active?PaperTrial.t('jump'):t('intro'),'intro-copy'));
      body.append(hero);
      const how=node('div',undefined,'howto');
      ['how1','how2','how3'].forEach((k,i)=>{
        const d=node('div');
        d.append(icon(['boots','pop','open'][i]),node('p',t(k)));
        how.append(d);
      });
      body.append(how);
      if(loaded.recovered)paragraph(body,'recovered','saved-note warning');else if(hasSave)paragraph(body,'saved','saved-note');
      if(!storageWorks)paragraph(body,'storageOff','saved-note warning');
      paragraph(body,'shortkeys','shortcuts');
      setPrimary(hasSave?'continue':'start',resume);
      if(hasSave)setSecondary('new',()=>setModal('restart'));
    } else if(kind==='pause'){
      GamePace.mount(body);
      $('dialogTitle').textContent=t('paused');paragraph(body,'pausedText','intro-copy');paragraph(body,'shortkeys');
      const status=node('p',t('journey',{n:E.stats(state).cleared})+' · '+t('stamps',{n:E.stats(state).stamps}),'saved-note');body.append(status);
      save(true);
      if(!storageWorks)paragraph(body,'storageOff','warning');setPrimary('resume',resume);setSecondary('new',()=>setModal('restart'));
    } else if(kind==='restart'){
      $('dialogTitle').textContent=t('restartTitle');paragraph(body,'restartText','intro-copy');
      setPrimary('restartConfirm',()=>{state=E.create(state.seed);hasSave=false;saveAt=0;noticeKey='readyBomb';noticeUntil=0;save();resume();});setSecondary('cancel',()=>setModal(started?'pause':'intro'));
    } else if(kind==='help'){
      PaperTrial.mount(body,'jump');
      GamePace.mount(body);
      $('dialogTitle').textContent=t('help');['pop','gust','echo'].forEach(type=>guide(body,type));
      const list=node('ul',undefined,'rules-list');for(let i=1;i<=5;i++)if(!PaperTrial.active||(i!==1&&i!==5))list.append(node('li',t('rule'+i)));body.append(list);paragraph(body,'aimHelp');paragraph(body,'shortkeys');paragraph(body,'returnHint');setPrimary(started?'resume':'close',()=>started?resume():setModal('intro'));
    } else if(kind==='map'){
      $('dialogTitle').textContent=t('map');paragraph(body,'mapText');
      for(let c=0;c<4;c++){
        const heading=node('strong',t('chapter'+c),'map-title');
        heading.prepend(icon(['flower','fan','bell','tower'][c]));
        body.append(heading);
        const grid=node('div',undefined,'map-grid');
        for(let j=0;j<6;j++) {const id=c*6+j,r=state.rooms[id],visited=state.visited.includes(id),b=node('button',undefined,'map-cell'+(state.room===id?' current':'')+(r.cleared?' done':''));b.disabled=!visited;b.dataset.room=String(id);b.title=t('room'+id);b.setAttribute('aria-label',(id+1)+'. '+t('room'+id)+' · '+t(visited?'visited':'lockedRoom'));
          b.append(node('strong',String(id+1)+(r.cleared?' ✓':'')),node('small',r.stamp?'★':t(visited?'visited':'lockedRoom'),r.stamp?'map-mark':''));b.onclick=()=>{E.enter(state,id,true);save();noticeKey='readyBomb';noticeUntil=0;resume();};grid.append(b);}
        body.append(grid);
      }
      setPrimary('resume',resume);
    } else if(kind==='hint'){
      $('dialogTitle').textContent=t('hintTitle');paragraph(body,'hintLead');const tip=node('div',undefined,'hint-route');tip.append(node('strong',t('room'+state.room)),node('p',t('hint'+state.room)));body.append(tip);paragraph(body,'returnHint');setPrimary('resume',resume);
    } else if(kind==='gust'||kind==='echo'){
      $('dialogTitle').textContent=t(kind==='gust'?'unlockedGust':'unlockedEcho');guide(body,kind);paragraph(body,'hint'+state.room);setPrimary('resume',()=>{state.type=kind;resume();});
    } else if(kind==='win'){
      $('dialogTitle').textContent=t('winTitle');
      const delivery=node('img',undefined,'ending-art');
      delivery.src='delivery.webp';delivery.alt='';
      body.append(delivery);paragraph(body,'winText','intro-copy');
      const st=E.stats(state);body.append(node('p',t(st.stamps===24?'winAll':'winSome',{n:st.stamps})));
      const stats=node('div',undefined,'ending-stats');const sec=Math.floor(state.frames*E.DT),time=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
      [[t('time'),time],[t('flowers'),st.seals+'/'+st.total],[t('postcards'),st.stamps+'/24']].forEach(([label,value])=>{const d=node('div');d.append(node('strong',value),node('span',label));stats.append(d);});body.append(stats);
      setPrimary('explore',()=>setModal('map'));setSecondary('new',()=>setModal('restart'));save(true);
    }
    I.apply($('overlay'));updateHud();queueMicrotask(()=>$('primaryButton').focus());
  }
  function resume(){
    if(!started&&modal==='intro'){
      try{
        const current=storage.getItem(SAVE);
        if(current!==raw){
          const latest=current?E.load(current):null;
          state=latest?latest.state:E.create();hasSave=!!latest&&!latest.recovered;
          if(hasSave)save();
        }
      }catch{storageWorks=false;}
      saveAt=state.frames;
    }
    if(state.won){setModal('win');return;}
    started=true;modal=null;$('overlay').hidden=true;state.active=true;acc=0;last=0;clearInput();schedule();
    (focusBefore&&focusBefore.isConnected?focusBefore:canvas).focus({preventScroll:true});updateHud();
  }
  function command(name){if(modal||state.won)return;if(name==='place'&&(!E.canPlace(state)||state.bomb)){notify(state.bomb?'bombPlaced':'needGround');return;}if(name==='blast'&&!state.bomb){notify('noBomb');return;}pending[name]=true;}
  function changeType(type){if(modal||!E.unlocked(state).includes(type))return;pending.type=type;state.type=type;updateHud();}
  function cycle(){const options=E.unlocked(state);changeType(options[(options.indexOf(state.type)+1)%options.length]);}
  $('helpButton').onclick=()=>setModal('help');$('mapButton').onclick=()=>setModal('map');$('pauseButton').onclick=()=>modal?resume():setModal('pause');
  $('hintButton').onclick=$('smallHint').onclick=()=>setModal('hint');
  $('placeButton').onclick=()=>command('place');$('blastButton').onclick=()=>command('blast');$('resetButton').onclick=()=>command('reset');
  document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>changeType(b.dataset.type));
  function cancelAim(){
    if(gesture && gesture.bomb===state.bomb && E.canAim(state))state.bomb.angle=gesture.before;
    gesture=null;
  }
  function aimAt(e){
    if(gesture?.id!==e.pointerId||gesture.bomb!==state.bomb)return;
    const r=canvas.getBoundingClientRect();
    E.aim(state,((e.clientX-r.left)*E.W/r.width-state.bomb.x)/920);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(modal||gesture||e.button!==0||!E.canAim(state))return;
    gesture={id:e.pointerId,bomb:state.bomb,before:state.bomb.angle};
    canvas.setPointerCapture(e.pointerId);
    canvas.focus({preventScroll:true});
    aimAt(e);
  });
  canvas.addEventListener('pointermove',aimAt);
  canvas.addEventListener('pointerup',e=>{if(gesture?.id===e.pointerId){aimAt(e);gesture=null;}});
  for(const type of ['lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
    if(gesture?.id===e.pointerId)cancelAim();
  });
  const directions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
  function moveInput(dir,id,down){
    if(down)held[dir].add(id);else held[dir].delete(id);
    $(dir).classList.toggle('pressed',held[dir].size>0);
  }
  for(const dir of ['left','right']){
    const b=$(dir);
    b.addEventListener('pointerdown',e=>{
      if(modal)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);moveInput(dir,e.pointerId,true);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      b.addEventListener(type,e=>moveInput(dir,e.pointerId,false));
    }
    b.addEventListener('keydown',e=>{
      if(modal||e.ctrlKey||e.altKey||e.metaKey||!['Enter','Space'].includes(e.code))return;
      e.preventDefault();
      if(!e.repeat)moveInput(dir,e.code,true);
    });
    b.addEventListener('keyup',e=>{if(['Enter','Space'].includes(e.code))moveInput(dir,e.code,false);});
    b.addEventListener('blur',()=>{for(const key of ['Enter','Space'])moveInput(dir,key,false);});
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Tab'&&modal){const nodes=[...$('overlay').querySelectorAll('button:not(:disabled):not([hidden]),a[href],.game-pace select')].filter(n=>n.getClientRects().length);if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}return;}
    if(e.code==='Escape'){e.preventDefault();if(e.repeat)return;modal?(started?resume():setModal('intro')):setModal('pause');return;}
    if(modal)return;
    if(e.target.closest?.('input,select,textarea')||(e.code==='Space'&&e.target.closest?.('button,a')))return;
    if((e.code==='KeyZ'||e.code==='KeyV')&&E.canAim(state)){
      e.preventDefault();E.aim(state,(state.bomb.angle||0)+(e.code==='KeyZ'?-.02:.02));return;
    }
    const dir=directions[e.code];
    if(dir){e.preventDefault();moveInput(dir,e.code,true);return;}
    if(['Space','KeyX','KeyB','KeyQ','KeyC','KeyR','KeyM','KeyH','ArrowDown','KeyS'].includes(e.code))e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Space')command('blast');else if(e.code==='KeyX'||e.code==='KeyB')command('place');else if(e.code==='KeyQ'||e.code==='KeyC')cycle();
    else if(e.code==='KeyR')command('reset');else if(e.code==='KeyM')setModal('map');else if(e.code==='KeyH')setModal('hint');else if(e.code==='ArrowDown'||e.code==='KeyS')command('back');
  });
  window.addEventListener('keyup',e=>{const dir=directions[e.code];if(dir)moveInput(dir,e.code,false);});
  window.addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!modal&&!state.won)setModal('pause');last=0;clearInput();});
  window.addEventListener('pagehide',()=>{if(started)save(true);});
  window.addEventListener('boopland:languagechange',()=>{document.title=t('title');if(modal)setModal(modal);updateHud();});
  // Updating text every physics step would repeatedly rebuild the paper layout.
  let lastHud='';
  function updateHud(){
    const p=state.rooms[state.room],stats=E.stats(state);
    const key=[I.language,state.room,state.type,state.bomb?.type,E.canAim(state),state.player.grounded,state.player.airUsed,
      p.seals.length,p.switches.length,stats.stamps,noticeKey,
      noticeUntil && state.frames>noticeUntil,stats.cleared].join('|');
    if(lastHud===key)return;
    lastHud=key;
    const room=E.ROOMS[state.room],options=E.unlocked(state);
    $('roomNumber').textContent=t('room',{n:state.room+1});$('roomName').textContent=t('room'+state.room);$('chapter').textContent=t('chapter'+room.chapter);
    $('chapterTitle').textContent=t('chapter'+room.chapter);
    $('chapterText').textContent=t('chapterText'+room.chapter);
    $('typeName').textContent=t(state.type);
    $('sideHint').textContent=t(state.type+'Desc');
    $('doorIcon').className=E.ready(state)?'icon open':'icon closed';
    $('sealStatus').textContent=t('seals',{n:p.seals.length,total:room.seals.length});$('stampStatus').textContent=t('stamps',{n:stats.stamps});$('doorStatus').textContent=t(E.ready(state)?'open':'locked')+(room.switches.length&&!E.ready(state)?' '+p.switches.length+'/'+room.switches.length:'');
    $('journeyLabel').textContent=t('journey',{n:stats.cleared});$('journeyFill').style.width=(stats.cleared/24*100)+'%';
    const expired = noticeUntil && state.frames > noticeUntil;
    const alreadyPopped = noticeKey === 'bombPlaced' && !state.bomb;
    const notice=expired || alreadyPopped ? (state.bomb?'bombPlaced':'readyBomb') : noticeKey;
    $('noticeText').textContent=t(notice==='bombPlaced'&&E.canAim(state)?'aimPop':notice);
    $('placeButton').disabled=!!state.bomb||!E.canPlace(state); $('blastButton').disabled=!state.bomb;$('blastButton').classList.toggle('armed',!!state.bomb);
    document.querySelectorAll('[data-type]').forEach(b=>{b.disabled=!options.includes(b.dataset.type);b.setAttribute('aria-pressed',String(state.type===b.dataset.type));b.title=t(b.dataset.type+'Desc');});
  }
  function handleEvents(events,oldRoom){
    const lookup={seal:'gotSeal',stamp:'gotStamp',checkpoint:'checkpoint',fall:'fell',reset:'reset',switch:'switched',place:'bombPlaced'};
    for(const e of events)if(lookup[e])notify(lookup[e]);
    if(events.some(e=>['seal','stamp','checkpoint','room','switch','fall','reset','win'].includes(e)))save();
    if(state.won){setModal('win');return;}
    if(state.room!==oldRoom){notify('readyBomb',4);if((state.room===6||state.room===12)&&oldRoom===state.room-1)setModal(state.room===6?'gust':'echo');}
  }
  function size(){const box=canvas.parentElement,cs=getComputedStyle(box);const w=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),h=box.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),scale=Math.max(.05,Math.min(w/E.W,h/E.H)),dpr=Math.min(2,Math.max(1.5,window.devicePixelRatio||1));canvas.style.width=Math.floor(E.W*scale)+'px';canvas.style.height=Math.floor(E.H*scale)+'px';canvas.width=Math.round(E.W*scale*dpr);canvas.height=Math.round(E.H*scale*dpr);draw();}
  new ResizeObserver(size).observe(canvas.parentElement);window.addEventListener('resize',size);
  function draw(){paint(state,drawTime);}
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled = false;
    if(!last)last=now;const elapsed=Math.min(.05,(now-last)/1000);last=now;
    if(state.active&&!modal&&!state.won){acc+=elapsed * GamePace.rate;let steps=0;while(acc>=E.DT&&steps<7){const before=state.room;const input={move:(held.right.size?1:0)-(held.left.size?1:0),...pending};pending={};E.step(state,input);acc-=E.DT;steps++;if(state.events.length)handleEvents([...state.events],before);if(modal)break;}if(state.frames-saveAt>240){saveAt=state.frames;save(true);}
      if(steps) updateHud();}
    if(!document.hidden&&!modal){drawTime=now;draw();}if (!modal) schedule();
  }
  // Read-only snapshot for reproducible browser QA, never a gameplay shortcut.
  window.PaperBlastGame=Object.freeze({snapshot:()=>({room:state.room,player:{...state.player},type:state.type,bomb:state.bomb?{...state.bomb}:null,stats:E.stats(state),checkpoint:{...state.checkpoint},frames:state.frames,won:state.won,paused:!!modal,modal,visited:[...state.visited],save:E.save(state)})});
  document.title=t('title');I.apply();updateHud();setModal(state.won?'win':'intro');size();
})();
