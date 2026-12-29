(() => {
  'use strict';
  // The shared loader already offers a retry when a required file fails.
  if(!window.PaperBilliards||!window.BilliardsScene||!window.GamePace||!window.PaperTrial) return;
  PaperTrial.mount(document.getElementById('help-content'),'pool');
  GamePace.mount(document.getElementById('help-content'));
  const E=PaperBilliards,$=id=>document.getElementById(id),t=(key,values)=>BooplandI18n.t('billiards.'+key,values);
  const canvas=$('game'),reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const scene=new BilliardsScene.Scene(canvas),saveKey='boopland-paper-billiards-v1' + PaperTrial.suffix;
  scene.resize();
  function rack(mode) {
    const game=E.create(mode);
    if(PaperTrial.active && mode==='solo'){
      // Keep ball numbers for the tray. One target per lane, clear of the cushions.
      const rng=PaperTrial.random();
      for(const b of game.balls.slice(1)){
        b.active=b.n<=6;
        if(!b.active)continue;
        b.x=375+((b.n-1)%3)*180+rng()*115;
        b.y=(b.n<=3?135:330)+rng()*135;
      }
    }
    // Place the numbered faces upright for the player before the opening break.
    if(scene.rotated) for(const b of game.balls) b.orientation=[Math.SQRT1_2,0,0,-Math.SQRT1_2];
    return game;
  }
  let state=rack('solo'),angle=0,power=.5,paused=false,showOutcome=false,drag=null,placement=null,effects=[];
  let lastTime=0,accumulator=0,frameId=0,best=null,newRecord=false,saveFailed=false,handledResult=false,pendingMode=null;
  let selection=null,guide=null,message='',fast=false,stroke=null,run=0,longest=0;
  let sound=false,audio=null,lastSound=0;
  let tip=E.limitTip(),tipPointer=null,dialogTitle='help';
  $('tip-pad').style.setProperty('--tip-diameter',E.MAX_TIP_OFFSET*100+'%');
  const storage=window.BooplandProgress({
    merge(next,other){
      if(Number.isInteger(other.best)&&other.best>0&&other.best<100000)
        next.best=Math.min(next.best??Infinity,other.best);
    }
  });
  try { const saved=JSON.parse(storage.getItem(saveKey)||'{}');if(Number.isInteger(saved.best)&&saved.best>0&&saved.best<100000)best=saved.best;sound=saved.sound===true; } catch { /* Playing never depends on storage. */ }
  function save(setting) {try{storage.setItem(saveKey,JSON.stringify({best,sound}),setting);return true;}catch{return false;}}
  function wakeAudio() {
    if(!sound) return;
    try {if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{sound=false;}
  }
  function tone(type,strength=.5) {
    if(!sound||!audio||audio.state!=='running')return;
    const now=audio.currentTime;if(type==='collision'&&now-lastSound<.035)return;lastSound=now;
    const osc=audio.createOscillator(),gain=audio.createGain(),dur=type==='pocket'?.16:.065;
    osc.type='sine';osc.frequency.setValueAtTime(type==='pocket'?170:type==='rail'?120:type==='strike'?750:1100,now);
    osc.frequency.exponentialRampToValueAtTime(type==='pocket'?55:200,now+dur);
    gain.gain.setValueAtTime(.025+Math.min(1,strength)*.085,now);gain.gain.exponentialRampToValueAtTime(.001,now+dur);
    osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+dur+.01);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  function groupName() {const g=state.groups[state.player];return t(g&&E.remaining(state,g)===0?'eightTarget':g||'open');}
  function setText(id,text) {if($(id).textContent!==String(text))$(id).textContent=text;}
  function setStatus(text) {setText('status',text);}
  function showTip() {
    const amount=value=>Math.round(Math.abs(value)*100);
    const parts=[];
    if(amount(tip.high)) parts.push(t(tip.high>0?'follow':'draw')+' '+amount(tip.high)+'%');
    if(amount(tip.side)) parts.push(t(tip.side>0?'rightSpin':'leftSpin')+' '+amount(tip.side)+'%');
    const description=parts.join(' · ')||t('center');
    setText('tip-readout',description);
    const label=t('tipTitle')+' · '+description;
    $('tip-open').setAttribute('aria-label',label);$('tip-open').title=label;
    for(const el of [$('tip-pad'),$('tip-open')]) {
      el.style.setProperty('--tip-x',(50+50*E.MAX_TIP_OFFSET*tip.side)+'%');
      el.style.setProperty('--tip-y',(50-50*E.MAX_TIP_OFFSET*tip.high)+'%');
    }
  }
  function invalidate() {
    if(!frameId&&!document.hidden) frameId=requestAnimationFrame(frame);
  }
  function setTip(side=0,high=0) { showOutcome=false;tip=E.limitTip(side,high);showTip();invalidate(); }
  let opponent=null,humanAim=null;
  const computerTurn=()=>state.computer&&state.player===1&&['aim','placing'].includes(state.phase);
  const currentMode=()=>state.computer?'computer':state.mode==='versus'?'versus':PaperTrial.active?'daily':'solo';
  function setupShot() {
    const opening=E.isBreak(state);
    angle=opening?1.3*Math.PI/180:0;
    power=opening ? .9 : .5;
    $('mode').value=currentMode();
    opponent=humanAim=null;
    selection=null;message='';showOutcome=false;fast=false;run=longest=0;guide=null;stroke=null;
  }

  function selectBall(ball) {
    selection={ball,index:null,choices:[]};
    angle=Math.atan2(ball.y-state.balls[0].y,ball.x-state.balls[0].x);
    message='';showOutcome=false;
    sync();
  }
  function updateGuide() {
    if(selection) {
      const {ball,index}=selection;
      selection.choices=E.POCKETS.map((_,i)=>E.directPot(state,ball,i,power,tip));
      if(index!==null) {
        const plan=selection.choices[index];
        if(plan) angle=plan.angle;
        else {selection.index=null;message='blocked';}
      }
    }
    guide=E.shotGuide(state,angle,power,tip);
  }
  function aimMessage(reason) {
    if(drag?.near&&drag.moved) return drag.armed?'release':'cancelled';
    if(message) return message;
    const {path,short}=guide;
    if(selection) {
      if(!E.legalTarget(state,selection.ball.n)) return 'illegal';
      if(selection.index===null) return selection.choices.some(Boolean)?'choosePocket':'noLane';
      if(short) return 'weak';
      if(guide.out?.pocket!==selection.index) return 'blocked';
      return 'linedUp';
    }
    if(showOutcome&&!drag) return reason==='potted'&&state.shots===1&&currentMode()==='solo'?'afterBreak':reason;
    if(short) return 'weak';
    if(path.pocket!==null) return 'scratchRisk';
    if(path.hit&&!E.legalTarget(state,path.hit.n)) return 'illegal';
    if(reason==='ready') return E.isBreak(state)?'ready':'pick';
    return 'pick';
  }

  const tray=$('ball-tray');
  for(let n=1;n<=15;n++) {
    const el=document.createElement('button');
    el.className='mini-ball'+(n>8?' stripe':'');
    el.style.setProperty('--ball',BilliardsScene.COLORS[n]);
    el.dataset.number=n;
    const label=document.createElement('span');label.textContent=n;el.append(label);
    el.addEventListener('click',()=>{
      if(!canInput()||state.phase!=='aim'||drag) return;
      selectBall(state.balls.find(b=>b.n===n));
      $('game').focus({preventScroll:true});
    });
    tray.append(el);
  }
  function updateTray(drill,enabled) {
    for(const el of tray.children) {
      const n=Number(el.dataset.number),out=state.potted.includes(n);
      el.hidden=drill&&n>6;
      el.disabled=!enabled||out;
      el.classList.toggle('out',out);
      el.classList.toggle('other',!E.legalTarget(state,n));
      el.setAttribute('aria-label',t('ball',{n}));
      el.setAttribute('aria-pressed',String(selection?.ball.n===n));
    }
  }
  function renderAim() {
    const percent=Math.round(power*100);
    $('power').value=percent;
    $('power').style.setProperty('--fill',((percent-5)/95*100)+'%');
    setText('power-value',percent+'%');
    $('power').setAttribute('aria-valuetext',percent+'%');
    const hundredths=Math.round(angle*18000/Math.PI);
    const wrapped=((hundredths%36000)+36000)%36000;
    setText('angle-value',(wrapped/100).toFixed(2)+'°');
    invalidate();
  }
  function sync() {
    const drill=currentMode()==='daily';
    const enabled=canInput()&&state.phase==='aim';
    if(enabled) updateGuide();
    setText('pots',state.potted.length);setText('shots',state.shots);setText('best',best??'—');
    const total=$('pots').nextElementSibling;
    if(total.textContent!==(drill?'/6':'/15'))total.textContent=drill?'/6':'/15';
    const versus=state.mode==='versus';
    const caption=state.computer?t(state.player?'robot':'you')+' · '+groupName():null;
    setText('mode-caption',caption||(versus?t('versusCaption',{player:state.player+1,group:groupName()}):drill?PaperTrial.t('pool'):t('soloCaption')));
    document.querySelector('.best-stat').hidden=versus;
    let reason=state.reason==='aim'?'aimState':state.reason;
    if(enabled) reason=aimMessage(reason);
    if(state.phase==='moving'&&state.shot.pots.length) reason='potted';
    if(state.phase==='over') reason=versus?'win':'cleared';
    if(state.computer) {
      if(computerTurn())reason=opponent?.plan?'robotShot':'robotTurn';
      else if(state.phase==='over')reason=state.winner?'robotWins':'youWin';
      else if(state.phase==='placing')reason='placing';
      else if(reason==='turn'||reason==='again')reason='pick';
    }
    if(paused) reason='paused';
    const values={count:state.shot?.pots.length??state.lastPots.length,player:(state.winner??state.player)+1,group:groupName(),n:opponent?.plan?.target??selection?.ball.n??guide?.path.hit?.n};
    setStatus(t(reason,values));
    $('status').parentNode.classList.toggle('warn',['weak','illegal','scratchRisk','blocked','noLane','scratch','wrongHit','noRail','noHit'].includes(reason));
    $('run').hidden=versus||run<2;
    setText('run',t('streak',{count:run}));
    renderAim();
    for(const id of ['tip-open','power','aim-left','aim-right']) $(id).disabled=!enabled;
    const moving=state.phase==='moving';
    $('strike').disabled=!!computerTurn()||paused||$('dialog').open||state.phase==='over'||fast||!!stroke;
    $('strike').classList.toggle('rolling',moving);
    $('strike').classList.toggle('placing',state.phase==='placing');
    $('strike-label').removeAttribute('data-i18n');
    setText('strike-label',t(computerTurn()?'robot':state.phase==='placing'?'place':moving?'fast':E.isBreak(state)?'breakShot':'strike'));
    $('pause').disabled=state.phase==='over';$('pause').textContent=paused?'▶':'Ⅱ';
    $('pause').setAttribute('aria-label',t(paused?'resume':'pause'));$('pause').title=t(paused?'resume':'pause');
    $('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',t(sound?'soundOn':'soundOff'));$('sound').title=t(sound?'soundOn':'soundOff');
    $('sound-mark').setAttribute('d',sound?'M16 8q5 4 0 8m3-12q8 8 0 16':'m16 9 5 6m0-6-5 6');
    document.querySelector('.back').title=BooplandI18n.t('common.back');
    updateTray(drill,enabled);
    if(state.phase==='over'&&!handledResult) {
      handledResult=true;if(drill)PaperTrial.win();newRecord=state.mode==='solo'&&(best===null||state.shots<best);
      if(newRecord) {best=state.shots;saveFailed=!save();setText('best',best);}
    }
    const overlay=paused||state.phase==='over';$('overlay').hidden=!overlay;
    if(overlay) {
      setText('result-kicker',t(paused?'name':saveFailed?'storageUnavailable':newRecord?'newRecord':'session'));
      setText('result-title',t(paused?'paused':state.computer?(state.winner?'robotWins':'youWin'):state.mode==='solo'?'cleared':'win',{player:state.winner+1}));
      setText('result-description',t(paused?'pauseDesc':state.mode==='solo'?'clearedDesc':state.reason==='eightWin'?'winDesc':'lossDesc',{shots:state.shots,fouls:state.fouls}));
      $('result-run').hidden=paused||versus;
      setText('result-run',t('longest',{count:longest}));
      setText('result-action',t(paused?'resume':'newGame'));
    }
  }
  function start(mode=currentMode()) {
    cancelDrag();stopRepeat();
    if(mode!=='versus'&&mode!=='computer'&&(mode==='daily')!==PaperTrial.active) {
      // The shared trial link preserves query parameters and keeps records separate.
      document.querySelector('.trial-card a').click();
      return;
    }
    setTip();state=rack(mode==='daily'?'solo':mode);setupShot();
    paused=false;placement=null;effects=[];accumulator=0;lastTime=0;
    handledResult=false;newRecord=false;saveFailed=false;sync();
  }
  function strike(pulled=false,automatic=false) {
    if(computerTurn()&&!automatic)return;
    if(paused||$('dialog').open||drag||stroke) return;
    if(state.phase==='moving') {fast=true;sync();return;}
    wakeAudio();stopRepeat();
    if(state.phase==='placing') {
      const p=placement||state.balls[0];
      if(!E.placeCue(state,p.x,p.y)){setStatus(t('invalidPlace'));return;}
      placement=null;showOutcome=true;sync();return;
    }
    if(E.shoot(state,angle,power,tip)){
      selection=null;message='';showOutcome=false;guide=null;
      if(!reduceMotion.matches) stroke={progress:0,pulled};
      accumulator=0;lastTime=0;sync();
    }
  }
  function pause(value=!paused) {
    if(state.phase==='over')return;
    cancelDrag();stopRepeat();paused=value;accumulator=0;lastTime=0;
    if(paused&&audio?.state==='running')audio.suspend().catch(()=>{});
    else if(!paused)wakeAudio();
    sync();
  }
  function cancelDrag() {
    if(!drag) return;
    const {oldAngle,oldPower,oldSelection,id}=drag;
    angle=oldAngle;power=oldPower;selection=oldSelection;
    drag=null;placement=null;invalidate();
    if(canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  function canInput(){return !computerTurn()&&!paused&&!$('dialog').open&&['aim','placing'].includes(state.phase);}
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const hitRadius=touch=>Math.max(E.R+2,(touch?17:9)/scene.scale);
  function nearestBall(p,touch) {
    const radius=hitRadius(touch);
    return state.balls.filter(b=>b.n&&b.active&&dist(p,b)<=radius)
      .sort((a,b)=>dist(a,p)-dist(b,p))[0];
  }
  function tapTable(p,touch) {
    const cue=state.balls[0],ball=nearestBall(p,touch);
    const pocket=E.POCKETS.findIndex(q=>dist(q,p)<Math.max(24,(touch?22:13)/scene.scale));
    message='';showOutcome=false;
    if(selection&&pocket>=0&&(!ball||dist(E.POCKETS[pocket],p)<dist(ball,p))) {
      const plan=selection.choices[pocket];
      selection.index=plan?pocket:null;
      if(!plan) message='blocked';
    } else if(ball&&dist(ball,p)<dist(cue,p)) {
      selectBall(ball);return;
    } else if(dist(p,cue)>hitRadius(touch)) {
      selection=null;angle=Math.atan2(p.y-cue.y,p.x-cue.x);
    } else if(selection) selection=null;
    sync();
  }
  function moveDrag(p) {
    drag.point=p;
    if(state.phase==='placing'){placement=p;invalidate();return;}
    if(drag.inspect){invalidate();return;}
    const cue=state.balls[0],dx=drag.start.x-p.x,dy=drag.start.y-p.y;
    const pixels=Math.hypot(dx,dy)*scene.scale,dead=drag.touch?12:7;
    if(!drag.moved&&pixels<=dead) return;
    drag.moved=true;message='';showOutcome=false;
    if(drag.near) {
      drag.armed=pixels>dead;
      if(drag.armed) {
        const pull=Math.atan2(dy,dx);
        // Pull along a lined-up shot without losing it to a small finger wobble.
        const keep=drag.oldSelection?.index!=null||Math.cos(pull-drag.oldAngle)>.9986;
        angle=keep?drag.oldAngle:pull;
        selection=keep&&drag.oldSelection?{...drag.oldSelection}:null;
        const range=E.clamp(scene.scale*175,88,180);
        power=E.clamp((pixels-dead)/range,.05,1);
      } else {
        angle=drag.oldAngle;power=drag.oldPower;selection=drag.oldSelection&&{...drag.oldSelection};
      }
    } else {
      selection=null;
      angle=Math.atan2(p.y-cue.y,p.x-cue.x);
    }
    sync();
  }
  canvas.addEventListener('pointerdown',event=>{
    if(!canInput()||event.button!==0||drag||!event.isPrimary)return;
    const p=scene.point(event.clientX,event.clientY);
    if(p.x<28||p.x>1012||p.y<38||p.y>582)return;
    stopRepeat();wakeAudio();canvas.focus({preventScroll:true});
    const touch=event.pointerType!=='mouse',cue=state.balls[0];
    const near=dist(p,cue)<Math.max(22,(touch?24:14)/scene.scale)
      &&!state.balls.some(b=>b.n&&b.active&&dist(p,b)<dist(p,cue));
    drag={id:event.pointerId,start:p,point:p,near,touch,moved:false,armed:false,oldAngle:angle,oldPower:power,oldSelection:selection};
    canvas.setPointerCapture(event.pointerId);
    if(state.phase==='placing'){placement=p;invalidate();}
    else if(touch&&!near&&nearestBall(p,true)) {
      // Stay on the ball briefly to inspect a cluster before lifting to select.
      const held=drag;
      setTimeout(()=>{
        if(drag===held&&!held.moved){held.inspect=true;invalidate();}
      },270);
    }
  });
  canvas.addEventListener('pointermove',event=>{
    if(canInput()&&drag?.id===event.pointerId) moveDrag(scene.point(event.clientX,event.clientY));
  });
  canvas.addEventListener('pointerup',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const p=scene.point(event.clientX,event.clientY);
    moveDrag(p);
    const {near,moved,armed,touch}=drag;drag=null;
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
    if(state.phase==='placing') {
      if(!E.canPlace(state,p.x,p.y)){placement=null;setStatus(t('invalidPlace'));invalidate();return;}
      strike();return;
    }
    if(!moved) tapTable(p,touch);
    else if(near&&armed) strike(true);
    else sync();
  });
  for(const type of ['pointercancel','lostpointercapture']) canvas.addEventListener(type,event=>{
    if(drag?.id===event.pointerId){cancelDrag();sync();}
  });
  $('power').addEventListener('input',()=>{
    if(!drag) {power=Number($('power').value)/100;message='';showOutcome=false;}
    sync();
  });
  function nudgeAim(direction,precise) {
    if(!canInput()||state.phase!=='aim'||drag)return;
    selection=null;message='';showOutcome=false;
    angle+=direction*(precise ? .01 : .1)*Math.PI/180;
    sync();
  }
  let repeatTimer=0;
  function stopRepeat() {clearTimeout(repeatTimer);repeatTimer=0;}
  for(const direction of [-1,1]) {
    const button=$(direction<0?'aim-left':'aim-right');
    button.addEventListener('pointerdown',event=>{
      if(event.button!==0||!event.isPrimary||drag)return;
      button.setPointerCapture(event.pointerId);
      stopRepeat();nudgeAim(direction,event.shiftKey);
      const repeat=()=>{nudgeAim(direction,event.shiftKey);repeatTimer=setTimeout(repeat,55);};
      repeatTimer=setTimeout(repeat,330);
    });
    for(const type of ['lostpointercapture','pointerup','pointercancel']) button.addEventListener(type,stopRepeat);
    button.addEventListener('click',event=>{if(event.detail===0)nudgeAim(direction,event.shiftKey);});
  }
  $('strike').addEventListener('click',()=>strike());
  $('pause').addEventListener('click',()=>pause());
  $('sound').addEventListener('click',()=>{sound=!sound;if(sound){wakeAudio();tone('strike',.35);}else audio?.suspend().catch(()=>{});save('sound');sync();});
  $('result-action').addEventListener('click',()=>{if(paused)pause(false);else start();});
  function openDialog(kind,mode=null) {
    cancelDrag();stopRepeat();pendingMode=mode;
    dialogTitle=kind==='tip'?'tipTitle':kind==='help'?'help':mode!==currentMode()?'modeTitle':'restartTitle';
    setText('dialog-title',t(dialogTitle));
    $('help-content').hidden=kind!=='help';$('confirm-content').hidden=kind!=='confirm';$('tip-content').hidden=kind!=='tip';
    $('dialog').showModal();$('dialog').scrollTop=0;accumulator=0;sync();
    if(kind==='tip') $('tip-pad').focus({preventScroll:true});
  }
  $('tip-open').addEventListener('click',()=>openDialog('tip'));
  $('tip-done').addEventListener('click',()=>$('dialog').close());
  $('tip-reset').addEventListener('click',()=>setTip());
  for(const button of document.querySelectorAll('[data-tip-side],[data-tip-high]')) {
    button.addEventListener('click',()=>setTip(Number(button.dataset.tipSide||0),Number(button.dataset.tipHigh||0)));
  }
  const pad=$('tip-pad');
  function pointTip(event) {
    const rect=pad.getBoundingClientRect(),radius=rect.width*E.MAX_TIP_OFFSET/2;
    const side=(event.clientX-rect.left-rect.width/2)/radius,high=(rect.top+rect.height/2-event.clientY)/radius;
    if(Math.hypot(side,high)<.06) setTip();else setTip(side,high);
  }
  pad.addEventListener('pointerdown',event=>{
    if(event.button!==0||tipPointer!==null) return;
    tipPointer=event.pointerId;pad.setPointerCapture(tipPointer);pointTip(event);
  });
  pad.addEventListener('pointermove',event=>{if(event.pointerId===tipPointer)pointTip(event);});
  pad.addEventListener('lostpointercapture',()=>{tipPointer=null;});
  pad.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.altKey||event.metaKey)return;
    const delta={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[event.key];
    if(delta) {event.preventDefault();setTip(tip.side+delta[0],tip.high+delta[1]);}
    if(event.key==='Home') {event.preventDefault();setTip();}
  });
  $('help').addEventListener('click',()=>openDialog('help'));
  $('restart').addEventListener('click',()=>{if(!state.shots)start();else openDialog('confirm',currentMode());});
  $('mode').addEventListener('change',()=>{const next=$('mode').value;$('mode').value=currentMode();if(!state.shots)start(next);else openDialog('confirm',next);});
  $('close-dialog').addEventListener('click',()=>$('dialog').close());$('cancel').addEventListener('click',()=>$('dialog').close());
  $('confirm').addEventListener('click',()=>{const mode=pendingMode||currentMode();$('dialog').close();start(mode);});
  // Native close events may arrive after a new dialog has already opened.
  // Keep its requested mode until the next openDialog call replaces it.
  $('dialog').addEventListener('close',()=>{
    if($('dialog').open)return;
    if(tipPointer!==null&&pad.hasPointerCapture(tipPointer)) pad.releasePointerCapture(tipPointer);
    tipPointer=null;accumulator=0;lastTime=0;sync();
    if(dialogTitle==='tipTitle'&&!$('tip-open').disabled) $('tip-open').focus({preventScroll:true});
  });
  window.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.altKey||event.metaKey||$('dialog').open)return;
    const key=event.key.toLowerCase();
    if(key==='escape'&&drag){event.preventDefault();cancelDrag();sync();return;}
    if(key==='p'||key==='escape'){event.preventDefault();pause();return;}
    const horizontal=key==='arrowleft'||key==='arrowright';
    const focus=document.activeElement;
    if(focus?.matches('input,select,button,a')&&!(horizontal&&focus.closest('.fine-aim'))&&
       !(key===' '&&focus===$('power')))return;
    if(!canInput()||drag)return;
    if(key===' '){event.preventDefault();if(!event.repeat)strike();}
    else if(state.phase==='aim'&&horizontal) {
      event.preventDefault();nudgeAim(key==='arrowleft'?-1:1,event.shiftKey);
    } else if(state.phase==='aim'&&(key==='arrowup'||key==='arrowdown')) {
      event.preventDefault();message='';showOutcome=false;power=E.clamp(power+(key==='arrowup' ? .05 : -.05),.05,1);sync();
    }
  });
  window.addEventListener('blur',()=>{stopRepeat();if(state.shots||drag)pause(true);});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause(true);if(frameId)cancelAnimationFrame(frameId);frameId=0;}
    else {lastTime=0;invalidate();}
  });
  window.addEventListener('boopland:languagechange',()=>{showTip();sync();if($('dialog').open)setText('dialog-title',t(dialogTitle));});
  function draw() {
    const lens=drag?.touch&&(drag.inspect||placement)?drag.point:null;
    scene.draw(state,angle,power,{paused:paused||$('dialog').open,dragging:drag?.near&&drag.armed,placement,effects,tip,guide,selection,stroke,lens,focus:lens&&!placement?nearestBall(lens,true):null});
  }
  new ResizeObserver(()=>{
    cancelDrag();stopRepeat();scene.resize();sync();draw();
  }).observe($('stage'));
  // All work belongs to the current frame loop. Pausing freezes both planning
  // and the visible aiming stroke, and reracking discards any pending plan.
  function playOpponent(dt) {
    if(!opponent){
      opponent={search:E.opponent(state),age:0,plan:null};
      humanAim??={angle,power};
    }
    if(!opponent.plan) {
      const step=opponent.search.next();
      if(!step.done)return;
      const plan=opponent.plan=step.value;
      if(!plan)return;
      if(plan.spot)E.placeCue(state,plan.spot.x,plan.spot.y);
      angle=plan.angle;
      power=plan.power;
      setTip(plan.tip?.side,plan.tip?.high);
      guide=E.shotGuide(state,angle,power,tip);
      sync();
    } else if((opponent.age+=dt)>=.82) {
      opponent=null;
      strike(false,true);
    }
  }
  function frame(now) {
    frameId=0;
    const dt=lastTime?Math.min((now-lastTime)/1000,.05):0;lastTime=now;
    if(!paused&&!$('dialog').open) {
      if(stroke) {
        stroke.progress+=dt/.115;
        if(stroke.progress>=1){stroke=null;sync();}
      } else if(state.phase==='moving') {
        accumulator+=dt*GamePace.rate*(fast?4:1);
        while(accumulator>=E.STEP&&state.phase==='moving'){E.tick(state);accumulator-=E.STEP;}
      } else {
        accumulator=0;
        if(computerTurn())playOpponent(dt);
      }
      if(effects.length){
        for(const e of effects)e.age+=dt;
        effects=effects.filter(e=>e.age<e.duration);
      }
    }
    if(!stroke&&state.events.length){
      for(const event of state.events){
        if(event.type==='settled') {
          fast=false;setTip();showOutcome=true;
          if(humanAim&&state.player===0) {
            ({angle,power}=humanAim);
            humanAim=null;
          }
          if(state.shots===1&&!(PaperTrial.active&&state.mode==='solo')) power=.5;
          run=state.lastPots.length&&!event.scratch?run+1:0;
          longest=Math.max(longest,run);
          sync();
        } else if(event.type==='pocket') {
          effects.push({...event,age:0,duration:reduceMotion.matches ? .14 : .66});
          tone('pocket',.55);sync();
        } else {
          if(!reduceMotion.matches&&event.strength>.29&&event.x&&effects.length<10)
            effects.push({...event,age:0,duration:.19});
          tone(event.type,event.strength);
        }
      }
      state.events.length=0;
    }
    draw();
    if(!paused&&!$('dialog').open&&(state.phase==='moving'||computerTurn()||effects.length)) invalidate();
  }
  setupShot();showTip();sync();
})();
