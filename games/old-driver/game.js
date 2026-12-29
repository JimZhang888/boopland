(() => {
  'use strict';
  const E = window.ParkingEngine, I = window.BooplandI18n;
  if(!E || !I)return; // The shared loader already owns startup failure and retry.
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`driver.${key}`, values);
  const canvas = $('game'), ctx = canvas.getContext('2d'), game = new E.Game(window.BooplandFeed?.pick(E.levels.length));
  const lot = document.createElement('canvas');
  let paintedLevel;
  const keys = new Set(), pointers = new Map();
  const buttons = [...document.querySelectorAll('[data-control]')];
  const storageKey = 'boopland-old-driver-v1';
  let records = {}, sound = false, audioContext = null, dialog = '', beforeDialog = 'ready';
  let previousFocus = null, lastTime = 0, frameId = 0, uiTime = 0, toastTime = 0;
  let previousHits = 0, lastStatus = 'ready', lastTip = '', trails = [], lastTrail = null;
  let viewScale = 1, toastKey = '';
  const modes = ['classic','drills','routes'];
  const starLimit = E.levels.reduce((total, level) => total + 3 * level.lines.length, 0);
  const group = mode => E.levels.filter(l => l.mode === mode);
  const courseNo = level => group(level.mode).indexOf(level)+1;
  const routeKey = (level,i) => level.id + (level.gates ? 'AB'[Math.max(0,i)] : '');
  const currentKey = () => routeKey(game.level,game.branch);
  let slow=false, lock=0, drag=0, guide=1, previewBranch=0, tab='classic';
  let history=[], replay=false, rehearsal=false, recordChanged=false, sessionOnly=false, previousBest;
  let lines=[], lastEvent='', lastSample=0;
  const validNumber = (n,max) => Number.isFinite(n) && n>=0 && n<=max;
  function readRecords(){
    const out={};
    try {
      const saved=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey));
      for(const level of E.levels) level.lines.forEach((_,i)=>{
        const key=routeKey(level,i), r=saved?.[key];
        if(!r || !validNumber(r.score,1500) || !Number.isInteger(r.stars) || r.stars<1 || r.stars>3)return;
        const keep=out[key]={stars:r.stars,score:Math.round(r.score)};
        if(validNumber(r.fast,level.limit)&&r.fast>=1.2)keep.fast=r.fast;
        if(validNumber(r.precision,100))keep.precision=r.precision;
        if(Array.isArray(r.trace)&&r.trace.length<=600&&r.trace.length>1&&
          r.trace.every(p=>Array.isArray(p)&&p.length===2&&validNumber(p[0],800)&&validNumber(p[1],560)))keep.trace=r.trace;
      });
    } catch(error) { if(error.name!=='SyntaxError')sessionOnly=true; }
    return out;
  }
  records=readRecords();
  const levelName = level => t(level.id === 'reverse' ? 'reverseName' : level.id);
  function unlocked() {
    let count=1;
    while(count<8 && records[E.levels[count-1].id])count++;
    return count;
  }
  const locked=i=>!window.BooplandFeed && i<8 && i>=unlocked() && !records[E.levels[i].id];
  function saveResult() {
    const key=currentKey(), r=game.result;
    for(const [id,peer] of Object.entries(readRecords())) {
      const mine=records[id];
      if(!mine){records[id]=peer;continue;}
      const merged={...(peer.score>mine.score?peer:mine),stars:Math.max(peer.stars,mine.stars)};
      if(peer.fast||mine.fast)merged.fast=Math.min(peer.fast||Infinity,mine.fast||Infinity);
      if(peer.precision!=null||mine.precision!=null)merged.precision=Math.max(peer.precision||0,mine.precision||0);
      records[id]=merged;
    }
    const old=previousBest=records[key];
    recordChanged=!old || old.score<r.score;
    const trace=history.filter((p,i)=>i%Math.ceil(history.length/590)===0 || i===history.length-1)
      .map(p=>[Math.round(p.x),Math.round(p.y)]);
    records[key]={score:Math.max(old?.score||0,r.score),stars:Math.max(old?.stars||0,r.stars),
      fast:Math.min(old?.fast||Infinity,r.time),precision:Math.max(old?.precision||0,r.accuracy),
      trace:recordChanged || (!old?.trace&&old.score===r.score)?trace:old.trace};
    try {(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storageKey,JSON.stringify(records));sessionOnly=false;} catch {sessionOnly=true;}
  }
  function clearInput() {
    keys.clear(); pointers.clear(); lock=0; drag=0;
    buttons.forEach(button=>button.classList.remove('pressed'));
  }
  function input() {
    const values=new Set([...pointers.values()].map(p=>p.name));
    const active=(name,codes)=>values.has(name)||codes.some(key=>keys.has(key));
    const turn=Number(active('right',['ArrowRight','KeyD']))-Number(active('left',['ArrowLeft','KeyA']));
    return {slow,steering:slow?lock:turn||drag,
      throttle:Number(active('forward',['ArrowUp','KeyW']))-Number(active('reverse',['ArrowDown','KeyS'])),
      brake:active('brake',['Space'])};
  }
  function sample(force=false){
    const event=[game.hits,game.shifts,game.branch,game.delivered,game.car.lastDirection].join('/');
    if(!force && lastEvent===event && game.elapsed-lastSample<.08)return;
    lastEvent=event;lastSample=game.elapsed;
    history.push({...game.car,time:game.elapsed,hits:game.hits,shifts:game.shifts,branch:game.branch,delivered:game.delivered,
      distance:game.distance,impact:game.contact?.impact,contact:game.contact,
      dwell:game.dwell,hold:game.hold,detent:game.detent,flash:game.flash,slow,lock,started:game.started});
  }
  function meter(car) {
    const {along,lateral,yaw}=E.offset(car,game.level.target);
    const distance=Math.hypot(along,lateral)/14;
    $('range').textContent=(distance<2?Math.round(distance*100)+' cm':distance.toFixed(1)+' m')+' → '+(game.level.target.reverse?'R':'P');
    const close=distance<7;
    const scope=$('scope');
    scope.hidden=!close;
    $('aux-tip').hidden=close||replay;
    $('aux-tip').textContent=t(slow?'preciseHelp':'drag');
    if(close){
      // Straighten the bay, not the steering. The lens shows the actual pose
      // and the inner acceptance line on the same 14-unit metre scale.
      const lens=scope.getContext('2d'), target=game.level.target;
      lens.setTransform(2,0,0,2,214,84);
      lens.clearRect(-107,-42,214,84);
      lens.save();lens.fillStyle='#e6edcf';lens.strokeStyle='#627e48';lens.lineWidth=1.5;
      lens.fillRect(-target.length/2,-target.width/2,target.length,target.width);
      lens.strokeRect(-target.length/2+2,-target.width/2+2,target.length-4,target.width-4);
      lens.strokeStyle='#769473';lens.setLineDash([3,4]);lens.beginPath();lens.moveTo(-100,0);lens.lineTo(100,0);lens.moveTo(0,-41);lens.lineTo(0,41);lens.stroke();
      lens.setLineDash([]);lens.fillStyle='#586c40';lens.font='bold 17px Georgia';lens.fillText('➜',target.length/2+8,5);
      lens.translate(along,lateral);lens.rotate(yaw*Math.PI/180);
      if(paintCar.naturalWidth)lens.drawImage(paintCar,-29,-17,58,34);
      lens.restore();
    }
    $('yaw').textContent=(yaw>0.5?'↶ ':yaw<-.5?'↷ ':'✓ ')+Math.abs(yaw).toFixed(1)+'°';
  }
  function personal(r) {
    return !r?'': [t('best',{score:r.score}),r.fast && r.fast.toFixed(2)+' s',r.precision!=null && r.precision+'%'].filter(Boolean).join(' · ');
  }
  function resetControls() {
    $('replay').hidden=!replay;
    document.body.classList.toggle('reviewing',replay);
    for(const id of ['pause','restart','help','courses','precise','line'])$(id).disabled=replay;
  }
  function showReplay(){
    replay=true;dialog='';$('toast').hidden=true;$('overlay').hidden=true;
    resetControls();
    $('scrub').max=history.length-1;$('scrub').value=history.length-1;
    $('scrub').focus();reviewFrame();
  }
  function reviewFrame(){
    const p=history[+$('scrub').value];
    $('rehearse').disabled=+$('scrub').value===history.length-1;
    $('rehearse').title=t('rehearsal');
    $('readout').textContent=p.time.toFixed(2)+' s · '+(p.lastDirection<0?'R':'D')+' · '+Math.round(Math.abs(p.speed)*3.6/14)+' km/h';
    $('timer').textContent=formatTime(p.time);$('hits').textContent=p.hits+' / 5';
    $('driving-tip').textContent=metrics(p);
    meter(p);draw();
  }
  function metrics(car){
    const d=E.offset(car,game.level.target);
    return t('errors',{x:Math.round(d.lateral*100/14),y:Math.round(d.along*100/14),a:d.yaw.toFixed(1)});
  }
  $('scrub').oninput=reviewFrame;
  $('review').onclick=showReplay;
  // Re-enter a recorded manoeuvre with its actual momentum and deliveries.
  // A rehearsal never replaces a personal best or unlocks a course.
  $('rehearse').onclick=()=>{
    const index=+$('scrub').value;
    if(!replay||index>=history.length-1)return;
    const point=history[index];
    clearInput();
    history.length=index+1;
    replay=false;rehearsal=true;resetControls();
    game.reset(game.index);
    for(const key of Object.keys(game.car))game.car[key]=point[key];
    for(const key of ['started','hits','shifts','distance','branch','delivered','dwell','hold','contact','detent','flash'])game[key]=point[key];
    game.elapsed=lastSample=point.time;
    slow=point.slow;lock=point.lock;
    previousHits=point.hits;lastEvent='';lastStatus='playing';lastTip='';
    trails=history.slice(-240);lastTrail=point;
    if(guide===2&&!records[currentKey()]?.trace)guide=1;
    game.start();lastTime=performance.now();
    updateLabels();draw();toast('rehearsal',3);wake();
    canvas.focus({preventScroll:true});
    if(sound && audioContext)audioContext.resume().catch(()=>{});
  };
  $('exit-replay').onclick=()=>{replay=false;resetControls();lastTip='';showDialog(game.status);draw();};
  function tone(frequency, duration, type = 'sine', delay = 0) {
    if (!sound || !audioContext || document.hidden) return;
    try {
      const at = audioContext.currentTime + delay, oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
      oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, at);
      gain.gain.setValueAtTime(0.0001, at); gain.gain.exponentialRampToValueAtTime(0.065, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(at); oscillator.stop(at + duration);
    } catch { /* Audio is optional. */ }
  }
  $('sound').addEventListener('click', () => {
    sound = !sound;
    if (sound) {
      try { audioContext ||= new (window.AudioContext || window.webkitAudioContext)(); audioContext.resume().catch(() => {}); }
      catch { sound = false; }
      tone(520, 0.12);
    } else if (audioContext) audioContext.suspend().catch(() => {});
    updateSound();
  });
  function updateSound() {
    $('sound').setAttribute('aria-pressed', String(sound));
    $('sound').setAttribute('aria-label', t(sound ? 'soundOff' : 'soundOn'));
    $('sound').querySelector('.sound-slash').hidden = sound;
  }
  function startLevel(index) {
    if (locked(index)) return;
    rehearsal=false;clearInput();game.reset(index);game.start();dialog='';$('overlay').hidden=true;
    trails=[];lastTrail=null;previousHits=0;lastStatus='playing';lastTip='';toastTime=0;
    if(tab!==game.level.mode || index!==activeIndex)slow=game.level.mode!=='classic';
    history=[];sample(true);lastTime=performance.now();
    tab=game.level.mode;activeIndex=index;
    previewBranch=0;lines=game.level.lines.map((_,i)=>E.routeLine(game.level,i));
    if(guide===2)guide=1;
    $('toast').hidden=true;updateLabels();draw();wake();canvas.focus({preventScroll:true});
    if(sound && audioContext)audioContext.resume().catch(()=>{});
  }
  let activeIndex=0;
  function element(type,cls,text) {
    const node=document.createElement(type);
    if(cls)node.className=cls;
    if(text!=null)node.textContent=text;
    return node;
  }
  function makeLevelButtons(container,mode=game.level.mode,full=false) {
    container.replaceChildren();
    group(mode).forEach(level=>{
      const index=E.levels.indexOf(level), number=courseNo(level);
      const list=level.lines.map((_,i)=>records[routeKey(level,i)]);
      const button=element('button','level-button'+(index===game.index?' current':'')+(locked(index)?' locked':''));
      button.disabled=locked(index);
      const rating=list.map((r,i)=>(level.gates?'AB'[i]+' ':'')+'★'.repeat(r?.stars||0)+'·'.repeat(3-(r?.stars||0))).join('  ');
      const detail=list.map((r,i)=>r?(level.gates?'AB'[i]+' ':'')+personal(r):'').filter(Boolean);
      button.title=[levelName(level),...detail].join(' · ');
      button.setAttribute('aria-label',locked(index)?levelName(level)+' · '+t('locked'):
        t('levelLabel',{number,name:levelName(level),stars:list.reduce((n,r)=>n+(r?.stars||0),0)})+' '+detail.join(', '));
      if(index===game.index)button.setAttribute('aria-current','step');
      button.append(element('span','',String(number).padStart(2,'0')+(full?'  '+levelName(level):'')),
        element('small','',locked(index)?'—':rating));
      if(full)for(const item of detail)button.append(element('em','',item));
      button.onclick=()=>startLevel(index);container.append(button);
    });
  }
  function updateLabels() {
    $('level-number').textContent=String(courseNo(game.level)).padStart(2,'0');
    $('mode').textContent=t(game.level.mode);
    $('level-name').textContent=levelName(game.level);
    $('pocket-note').textContent=$('mission-note').textContent=t(game.level.id+'Hint');
    $('par-note').textContent=rehearsal?t('rehearse'):t('par',{seconds:game.level.par});
    $('task').textContent=t(game.level.gates?'routeTask':game.level.target.reverse?'needReverse':'check1');
    const stars=Object.values(records).reduce((sum,record)=>sum+record.stars,0);
    $('total-stars').textContent=stars+' / '+starLimit+' ★';
    $('total-stars').setAttribute('aria-label',t('total',{stars,limit:starLimit}));
    $('personal').textContent=personal(records[currentKey()])||t('noteFoot');
    makeLevelButtons($('level-list'));updateSound();lastTip='';updateUI();
    if(dialog)renderDialog();
    if(replay)reviewFrame();
  }
  function showDialog(kind) {
    if (!dialog) { beforeDialog = game.status; previousFocus = document.activeElement; }
    game.pause(); clearInput(); dialog = kind; $('overlay').hidden = false;
    renderDialog(); updateUI(); $('primary-action').focus({ preventScroll: true });draw();
    if (audioContext && kind !== 'won') audioContext.suspend().catch(() => {});
  }
  function closeDialog() {
    if (dialog === 'won' || dialog === 'failed') { startLevel(game.index); return; }
    if (game.status === 'won' || game.status === 'failed') { showDialog(game.status); return; }
    dialog = ''; $('overlay').hidden = true;
    if (beforeDialog === 'playing' || beforeDialog === 'ready') game.start();
    if (sound && audioContext) audioContext.resume().catch(() => {});
    lastTime = performance.now(); updateUI(); wake();
    const target = previousFocus?.isConnected && previousFocus !== document.body && !previousFocus.disabled ? previousFocus : canvas;
    target.focus({ preventScroll: true });
  }
  function addHelp(content,full) {
    const lines=element('div','help-lines');
    for(const key of full?['controls1','drag','controls2','controls3','controls4','preciseHelp','lineHelp','routeTask','reviewHelp','rehearsal']:['drag','controls3']){
      lines.append(element('p','',t(key)));
    }
    content.append(lines);
  }
  function renderDialog() {
    const primary=$('primary-action'),secondary=$('secondary-action'),content=$('overlay-content'),art=$('overlay-art');
    const title=$('overlay-title'),desc=$('overlay-description');
    const card=document.querySelector('.overlay-card');card.dataset.kind=dialog;card.scrollTop=0;
    content.replaceChildren();secondary.hidden=true;art.className='overlay-art';art.textContent='P';
    $('overlay-kicker').textContent=t('introKicker');
    $('close-overlay').hidden=dialog==='won'||dialog==='failed';
    $('review').hidden=!$('close-overlay').hidden;
    primary.textContent=t('resume');primary.onclick=closeDialog;
    const extra=(key,fn)=>{secondary.hidden=false;secondary.textContent=t(key);secondary.onclick=fn;};
    const retry=()=>startLevel(game.index);
    const courses=()=>{tab=game.level.mode;showDialog('courses');};
    if(dialog==='intro'||dialog==='help'){
      const intro=dialog==='intro';
      art.classList.add('lesson-art');art.textContent='';
      for(const kind of ['mini-path','mini-bay','mini-car','mini-cone','mini-cone other'])art.append(element('i',kind));
      title.textContent=t(intro?'name':'help');
      desc.textContent=intro?[t('classic')+' 8',t('drills')+' 4',t('routes')+' 4 × 2'].join('  ·  '):t(game.level.id+'Hint');
      addHelp(content,!intro);
      if(window.BooplandFeed)content.append(element('p','',window.BooplandFeed.saveNote));
      if(intro){primary.textContent=t('start');extra('allCourses',courses);}
      else content.append(element('p','',t('par',{seconds:game.level.par})+' · '+t('timeLeft',{seconds:game.level.limit})));
    }else if(dialog==='paused'||dialog==='restart'){
      art.textContent=dialog==='restart'?'↺':'Ⅱ';
      title.textContent=t(dialog==='restart'?'again':'pausedTitle');
      desc.textContent=t(dialog==='restart'?'confirmRestart':'pausedText');
      content.append(element('p','',t('par',{seconds:game.level.par})+' · '+t('timeLeft',{seconds:Math.ceil(game.level.limit-game.elapsed)})));
      extra('again',retry);
    }else if(dialog==='courses'){
      art.textContent='';title.textContent=t('selectTitle');
      desc.textContent=tab==='classic'?t('selectText'):t(tab==='drills'?'preciseHelp':'routeTask');
      const tabs=element('div','tabs');
      for(const mode of modes){
        const b=element('button','',t(mode));b.setAttribute('aria-pressed',mode===tab);
        b.onclick=()=>{tab=mode;renderDialog();content.querySelector('[aria-pressed=true]').focus({preventScroll:true});};
        tabs.append(b);
      }
      const grid=element('div','course-grid');makeLevelButtons(grid,tab,true);
      content.append(tabs,grid,element('p','',t('license')+'  '+$('total-stars').textContent));
      if(['won','failed'].includes(game.status))primary.textContent=t('close');
    }else {
      const win=dialog==='won', last=group(game.level.mode).at(-1)===game.level;
      art.className='overlay-art stars';art.textContent=win?'★'.repeat(game.result.stars)+'☆'.repeat(3-game.result.stars):'↺';
      $('overlay-kicker').textContent=[t(game.level.mode),levelName(game.level),'AB'[game.branch]].filter(Boolean).join(' · ');
      title.textContent=t(!win?'failedTitle':game.index===7?'masterTitle':'winTitle');
      desc.textContent=win?metrics(game.car):t(game.hits>=5?'failedHits':'failedTime');
      const grid=element('div','result-grid');
      const stats=[['time',game.elapsed.toFixed(2)+' s'],['accuracy',E.parking(game.car,game.level.target).accuracy+'%'],
        ['score',win?game.result.score:'—'],['hits',game.hits],['distance',(game.distance/14).toFixed(1)+' m'],['shifts',game.shifts]];
      for(const [key,value] of stats){
        const item=element('div');item.append(element('strong','',value),element('span','',t(key)));grid.append(item);
      }
      content.append(grid);
      if(rehearsal){
        art.textContent=win?'✓':'↺';
        title.textContent=t(win?'winTitle':'failedTitle');
        content.append(element('p','best-row',t('rehearsal')));
        primary.textContent=t('again');primary.onclick=retry;
        extra('allCourses',courses);
      }else if(win){
        const delta=previousBest?game.result.score-previousBest.score:null;
        content.append(element('p','best-row',(recordChanged?'★ ':'')+personal(records[currentKey()])+
          (delta===null?'':'  ('+(delta>0?'+':'')+delta+')')));
        if(sessionOnly||window.BooplandFeed)content.append(element('p','',window.BooplandFeed?.saveNote ?? t('session')));
        if(game.result.stars<3)content.append(element('p','',t('par',{seconds:game.level.par})));
        else if(game.index===7 && E.levels.slice(0,8).every(level=>records[level.id]))content.append(element('p','',t('masterText')));
        primary.textContent=t(last?'allCourses':'next');primary.onclick=last?courses:()=>startLevel(game.index+1);
        extra('again',retry);
      }else{
        primary.textContent=t('again');primary.onclick=retry;extra('allCourses',courses);
      }
    }
  }
  function pause() {
    if (dialog === 'paused') closeDialog();
    else if (!dialog && game.status === 'playing') showDialog('paused');
  }
  $('pause').onclick = pause; $('restart').onclick = () => showDialog('restart');
  $('help').onclick = () => showDialog('help'); $('courses').onclick = () => {tab=game.level.mode;showDialog('courses');}; $('close-overlay').onclick = closeDialog;
  function steeringTap(d){lock=lock===d?0:d;}
  function toast(key,time=1.8) {
    toastKey=key;$('toast').textContent=t(key);$('toast').hidden=false;toastTime=time;
  }
  $('precise').onclick=()=>{
    if(dialog||replay)return;
    slow=!slow;clearInput();updateUI();if(slow)toast('preciseHelp',4);
  };
  $('line').onclick=()=>{
    if(dialog||replay)return;
    if(game.level.gates && game.branch<0 && guide===1 && !previewBranch)previewBranch=1;
    else {
      const trace=records[routeKey(game.level,game.branch<0?previewBranch:game.branch)]?.trace;
      guide=guide===0?1:guide===1&&trace?2:0;
      if(guide===1)previewBranch=0;
    }
    updateUI();draw();
  };
  for(const button of buttons) {
    button.addEventListener('pointerdown',event=>{
      if(game.status!=='playing'||dialog||replay||event.button!==0)return;
      event.preventDefault();button.setPointerCapture(event.pointerId);
      const name=button.dataset.control;
      if(slow && ['left','right'].includes(name))steeringTap(name==='left'?-1:1);
      pointers.set(event.pointerId,{name,x:event.clientX});
      updateUI();
    });
    button.addEventListener('pointermove',event=>{
      const p=pointers.get(event.pointerId);
      if(!p || slow || !['forward','reverse'].includes(p.name))return;
      const d=event.clientX-p.x;
      drag=Math.sign(d)*Math.min(1,Math.max(0,(Math.abs(d)-6)/38));
    });
    const release=event=>{
      const name=pointers.get(event.pointerId)?.name;
      if(name==='forward'||name==='reverse')drag=0;
      pointers.delete(event.pointerId);
      if(!replay)updateUI();
    };
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,release);
    button.addEventListener('contextmenu',event=>event.preventDefault());
  }
  const drivingKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space'];
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if(replay){if(event.code==='Escape')$('exit-replay').click();return;}
    if(!dialog && !event.repeat && event.code==='KeyZ')$('precise').click();
    if (dialog && event.code === 'Tab') {
      const focusable = [...$('overlay').querySelectorAll('button:not([disabled])')].filter(el => !el.hidden && el.offsetParent !== null);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      return;
    }
    if (event.code === 'Escape') { event.preventDefault(); if (dialog && dialog !== 'won' && dialog !== 'failed') closeDialog(); else pause(); return; }
    if (event.code === 'KeyP' && !event.repeat) { event.preventDefault(); pause(); return; }
    if (event.code === 'KeyR' && !event.repeat && !dialog) { event.preventDefault(); showDialog('restart'); return; }
    if (event.code === 'Space' || event.code === 'Enter') {
      const control = event.target.closest?.('button,a,input,select,textarea');
      if (control) {
        const name = control.dataset.control;
        if (!name || dialog || game.status !== 'playing') return;
        event.preventDefault();
        if (!event.repeat) {
          if (slow && (name === 'left' || name === 'right')) steeringTap(name === 'left' ? -1 : 1);
          pointers.set('key:' + event.code, {name});
          updateUI();
        }
        return;
      }
    }
    if (drivingKeys.includes(event.code) && !dialog && game.status === 'playing') { event.preventDefault(); if(!event.repeat&&slow){
      if(['KeyA','ArrowLeft'].includes(event.code))steeringTap(-1);
      if(['KeyD','ArrowRight'].includes(event.code))steeringTap(1);
    }
    keys.add(event.code); }
  });
  window.addEventListener('keyup', event => {
    keys.delete(event.code);
    if (pointers.delete('key:' + event.code)) updateUI();
  });
  window.addEventListener('blur', () => { clearInput(); if (!dialog && game.status === 'playing') showDialog('paused'); });
  document.addEventListener('visibilitychange', () => {
    clearInput();
    if (document.hidden) { if (!dialog && game.status === 'playing') showDialog('paused'); cancelAnimationFrame(frameId); frameId = 0; audioContext?.suspend().catch(() => {}); }
    else { lastTime = performance.now(); if (!frameId) frameId = requestAnimationFrame(frame); }
  });
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frameId); frameId = 0; clearInput(); audioContext?.suspend().catch(() => {}); });
  window.addEventListener('pageshow', () => { lastTime = performance.now(); if (!frameId && !document.hidden) frameId = requestAnimationFrame(frame); });
  window.addEventListener('boopland:languagechange', updateLabels);
  function formatTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`; }
  function driveTip(check) {
    const car=game.car;
    if(game.status==='paused')return t('paused');
    if(game.hold>0)return t('holding');
    if(game.detent)return t('detent');
    if(game.elapsed>game.level.limit-15)return t('timeLeft',{seconds:Math.ceil(game.level.limit-game.elapsed)});
    if(game.level.gates&&!game.delivered){
      if(game.branch<0)return t('choose');
      return 'AB'[game.branch]+' · '+t('drop');
    }
    if(check.inside&&!check.aligned)return t('align');
    if(check.inside&&!check.direction)return t('needReverse');
    if(!slow&&Math.abs(car.speed)>3) {
      const mark=E.parking({...car,...E.releasePose(car)},game.level.target);
      if(mark.inside&&mark.aligned&&mark.direction&&(mark.accuracy>=88||!check.inside&&Math.abs(car.speed)>50))return t('release');
    }
    if(check.inside)return t('stop');
    if(guide===1 && lines.length){
      const line=lines[Math.max(game.branch,0)];
      let nearest=0,dist=Infinity;
      for(let i=0;i<line.length;i++){
        const p=line[i],d=Math.hypot(car.x-p.x,car.y-p.y);
        if(d<dist){nearest=i;dist=d;}
      }
      if(dist<32){
        let next=nearest;
        while(next<line.length-1&&!line[next].change)next++;
        if(next===0)next=line.findIndex((p,i)=>i>0&&p.change);
        if(next<0)next=line.length-1;
        const point=line[next],gap=Math.hypot(point.x-car.x,point.y-car.y);
        if(slow && gap<8 && next!==line.length-1)return (point.reverse?'R':'D')+' · '+(point.b?t(point.b<0?'left':'right'):t('center'));
        if(slow && next<line.length-1){
          const p=line[nearest];
          return (p.reverse?'R':'D')+' · '+(p.b?t(p.b<0?'left':'right'):t('center'))+'   →   '+(gap/14).toFixed(1)+' m';
        }
      }
    }
    if(!game.started)return game.level.lines[0][0]<0?t(game.level.id+'Hint'):t('ready');
    return t(car.speed< -2?'reversing':'driving');
  }
  function updateUI() {
    if(replay)return;
    const i=input(), car=game.car;
    $('timer').textContent=formatTime(game.elapsed);
    $('timer').title=t('timeLeft',{seconds:Math.max(0,Math.ceil(game.level.limit-game.elapsed))});
    $('timer').classList.toggle('late',game.elapsed>game.level.limit-15);
    if($('hits').textContent!==game.hits+' / 5')$('hits').textContent=game.hits+' / 5';
    $('speed').textContent=Math.round(Math.abs(car.speed)*3.6/14);
    $('gear').textContent=Math.abs(car.speed)<1?'N':car.speed<0?'R':'D';
    $('wheel').style.transform='rotate('+(car.steer*180)+'deg)';
    $('hold-progress').style.width=Math.min(100,(game.dwell>0&&!game.delivered?game.dwell/.55:game.hold/1.2)*100)+'%';
    $('status-dot').classList.toggle('parking',game.hold>0);
    $('pause').disabled=!!dialog&&dialog!=='paused';$('pause').textContent=game.status==='paused'?'▷':'Ⅱ';
    $('pause').setAttribute('aria-label',t(game.status==='paused'?'resume':'pause'));
    $('precise').setAttribute('aria-pressed',slow);$('precise').title=t('preciseHelp');
    $('line').setAttribute('aria-pressed',!!guide);$('line').title=t('lineHelp');
    $('line').textContent=t(guide===2?'recordLine':'guide')+(guide?(game.level.gates?' '+'AB'[game.branch<0?previewBranch:game.branch]:' ✓'):' ×');
    meter(car);
    const check=E.parking(car,game.level.target);
    const tip=driveTip(check);
    if(tip!==lastTip){$('driving-tip').textContent=tip;lastTip=tip;}
    const pressed={left:i.steering<0,right:i.steering>0,reverse:i.throttle<0,forward:i.throttle>0,brake:i.brake};
    buttons.forEach(button=>{
      button.disabled=game.status!=='playing'||!!dialog;
      button.classList.toggle('pressed',pressed[button.dataset.control]);
    });
    if(!$('toast').hidden&&toastKey)$('toast').textContent=t(toastKey);
  }
  function resize() {
    const bounds = $('stage').getBoundingClientRect();
    viewScale = Math.max(0.01, Math.min((bounds.width - 8) / E.W, (bounds.height - 6) / E.H));
    const width = Math.max(1, E.W * viewScale), height = Math.max(1, E.H * viewScale), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); paintedLevel = null; draw();
  }
  new ResizeObserver(resize).observe($('stage'));
  function path(points, color, width = 1.4, close = false) {
    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    points.forEach((p, index) => index ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    if (close) ctx.closePath(); ctx.stroke();
  }
  function roundRect(x, y, w, h, radius, fill, stroke, lineWidth = 1.3) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }
  function sketchBox(x, y, w, h, fill, stroke) {
    roundRect(x, y, w, h, 7, fill, stroke);
    path([[x + 3, y + h - 2], [x + 1, y + 9], [x + 7, y + 2], [x + w - 6, y + 1]], `${stroke}55`, 0.65);
    path([[x + w - 2, y + 7], [x + w - 1, y + h - 8], [x + w - 7, y + h - 1], [x + 8, y + h + 1]], `${stroke}44`, 0.7);
  }
  function arrow(x, y, angle, length = 28, color = '#879378') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    path([[-length / 2, 0], [length / 2, 0], [length / 2 - 8, -6]], color, 2);
    path([[length / 2, 0], [length / 2 - 8, 6]], color, 2); ctx.restore();
  }
  function drawBay(bay, active = false) {
    ctx.save(); ctx.translate(bay.x, bay.y); ctx.rotate(bay.angle);
    const l = bay.length, w = bay.width;
    const x = -l / 2, y = -w / 2;
    if (active) {
      const check = E.parking(replay?history[+$('scrub').value]:game.car, bay);
      const aligned = check.inside && check.aligned && check.direction;
      const ink = aligned ? '#326247' : '#55743c';
      roundRect(x, y, l, w, 6, aligned ? '#b3d4ac' : '#dae7bc', ink, 2.7);
      roundRect(x + 4, y + 4, l - 8, w - 8, 4, null, '#fffbe6', 2.4);
      // Pencil hatching stays inside the true parking bounds.
      for (let i = 9; i < l - 13; i += 7) {
        path([[x + i, y + 12], [x + i + 5, y + 7]], '#8799647d', 1);
        path([[x + i, -y - 7], [x + i + 5, -y - 12]], '#8799647d', 1);
      }
      ctx.fillStyle = ink; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bay.reverse?'R':'P', -14, 2);
      const head = new Path2D('M5 -3 L20 -3 L19 -10 L34 0 L19 10 L20 3 L5 3 Z');
      ctx.fill(head);
      ctx.strokeStyle = '#48623e'; ctx.lineWidth = 1; ctx.stroke(head);
      path([[6,-2],[20,-2],[22,-5]], '#ffefcb', 1);
    } else {
      roundRect(x, y, l, w, 4, '#e4ddc9', '#b5a88d', 1.6);
      roundRect(x+2, y+2, l-4, w-4, 4, null, '#fff9e6', 3);
      path([[-9,0],[9,0]], '#b9aa90', 2);
    }
    ctx.restore();
  }
  const paintCar = new Image();
  const parkedCar = new Image(), cone = new Image();
  paintCar.src = './olive.webp';
  parkedCar.src = './denim.webp';
  cone.src = './cone.webp';
  function drawCar(car, player = false) {
    ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.angle);
    const l = car.length || E.LENGTH, w = car.width || E.WIDTH, x = -l / 2, y = -w / 2;
    const fill = player ? '#b6c49b' : car.color || '#bec8ca';
    roundRect(x + 3, y + 4, l, w, 7, '#48523f18');
    for (const side of [-1, 1]) for (const axle of [-1, 1]) {
      ctx.save(); ctx.translate(axle * l * 0.3, side * (w / 2 + 1)); if (player && axle === 1) ctx.rotate(car.steer);
      roundRect(-6, -2.3, 12, 4.6, 1.5, '#59614f'); ctx.restore();
    }
    const body = player ? paintCar : parkedCar;
    if (body.naturalWidth) {
      // Mirrors overhang the collision rectangle, wheels retain the steering angle.
      ctx.drawImage(body,x,y-w*.065,l,w*1.13);
    } else {
      sketchBox(x, y, l, w, fill, '#5e6856');
      roundRect(-12, -w / 2 + 4, 24, w - 8, 5, player ? '#dce5cf' : '#e0e4df', '#7c8772', 0.9);
      path([[9, -w / 2 + 5], [13, -w / 2 + 6], [15, w / 2 - 6], [10, w / 2 - 5]], '#647869', 1.1, true);
      path([[-12, -w / 2 + 6], [-17, -w / 2 + 7], [-17, w / 2 - 7], [-12, w / 2 - 6]], '#88978b', 1, true);
      path([[18, -w / 2 + 4], [l / 2 - 5, -w / 2 + 5], [l / 2 - 3, w / 2 - 5], [18, w / 2 - 4]], '#7d8e6e66', 0.8);
      path([[19, y + 6], [l / 2 - 6, y + 8]], '#f5f1d8bb', 1.1);
      path([[x + 7, y + 8], [x + 9, y + 12], [x + 11, y + 8]], '#776c554d', .8);
      path([[x + 11, w / 2 - 7], [x + 16, w / 2 - 10], [x + 21, w / 2 - 9]], '#75694c66', .8);
    }
    for (const side of [-1, 1]) {
      if (body.naturalWidth) {
        if (player && input().brake) roundRect(x+1, side*w*.31-2.5, 4, 5, 2, '#ff4326','#b34522',.8);
        continue;
      }
      roundRect(l / 2 - 4, side < 0 ? y + 4 : w / 2 - 9, 3, 5, 1, '#fcf4cb', '#b2ae87', 0.6);
      roundRect(x + 1, side < 0 ? y + 4 : w / 2 - 9, 3, 5, 1, player && input().brake ? '#fd563a' : '#c56a49');
      path([[-5, side * (w / 2 - 2)], [1, side * (w / 2 - 2)]], '#647457', 0.8);
      if (player) roundRect(9, side < 0 ? y - 4 : w / 2, 5, 4, 1.2, fill, '#6b765d', 0.8);
    }
    if (player) {
      ctx.fillStyle = '#53674b'; ctx.font = 'bold 10px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('01', -2, 1);
      if (!replay && game.flash > 0) { ctx.strokeStyle = '#ac7d65'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.strokeRect(x - 8, y - 8, l + 16, w + 16); ctx.setLineDash([]); }
    }
    ctx.restore();
  }
  // The paving and planted islands are static. Paint once per course and size.
  function paintLot(level) {
    lot.width = canvas.width; lot.height = canvas.height;
    const c = lot.getContext('2d');
    c.scale(lot.width / E.W, lot.height / E.H);
    c.lineJoin = c.lineCap = 'round';
    let seed = 17;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function slab(x, y, w, h, r, fill, edge, pen = 1) {
      c.beginPath(); c.roundRect(x,y,w,h,r);
      c.fillStyle = fill; c.fill();
      if (edge) { c.lineWidth = pen; c.strokeStyle = edge; c.stroke(); }
    }
    function stroke(x, y, dx, dy, color, pen = 1) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+dx,y+dy);
      c.strokeStyle = color; c.lineWidth = pen; c.stroke();
    }
    slab(6,6,788,548,17,'#dbbb8b','#9c805c',1.7);
    slab(10,10,780,540,14,'#eacfa0','#fff1c4',1.5);
    for(let x=38;x<778;x+=36) stroke(x,10,-2,540,'#9d7f5266',1.5);
    for(let y=42;y<542;y+=36) stroke(10,y,780,1,'#9d7f5266',1.5);
    slab(25,25,750,510,10,({pier:'#e3e7df',bazaar:'#f5e4cd',terminal:'#e1e6e6',loop:'#f3e8d9'})[level.id]||'#f2e9d4','#9b805d',2);
    for (let x=74;x<770;x+=94) stroke(x,26,1,508,'#bda98340');
    for (let y=89;y<530;y+=84) stroke(26,y,748,-1,'#bda98340');
    for(let i=0;i<5600;i++) {
      stroke(30+random()*733,32+random()*490,1+random()*4,-random()*2,random()<.5?'#95794e17':'#fffdf398',1.3);
    }
    for(const bed of level.obstacles) {
      if (bed.kind !== 'planter') continue;
      const w=bed.length, h=bed.width;
      c.save(); c.translate(bed.x-w/2,bed.y-h/2);
      slab(-2,4,w,h,8,'#77553128');
      slab(0,0,w,h,8,'#fde0ab','#927652',2);
      slab(4,4,w-8,h-8,5,'#99a372','#b39567');
      c.clip();
      for (let i=0;i<w*h/130;i++) {
        const x=random()*w, y=random()*h, r=5+random()*9;
        c.beginPath(); c.arc(x,y,r,0,Math.PI*2);
        c.fillStyle=['#aab77b','#bec584','#8fa472','#cace8b'][i%4]; c.fill();
        c.strokeStyle='#667c4b77'; c.lineWidth=.9; c.stroke();
        stroke(x-r*.6,y,r*.4,-r*.42,'#edf1b48c',1.9);
        stroke(x,y+3,4,-4,'#5c734c99');
        // Small leaf clusters follow the planted strips and remain inside the curb.
        if(i%3===0) {
          for(const angle of [-2.65,-1.8,-.7]) {
            c.save(); c.translate(x,y); c.rotate(angle);
            c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(4,-4,10,0);c.quadraticCurveTo(5,4,0,0);
            c.fillStyle=i%2?'#809a5c':'#d6da94'; c.fill();c.lineWidth=.65;c.strokeStyle='#617449ad';c.stroke();
            stroke(0,0,6,0,'#f8e5ab94',.8);c.restore();
          }
        }
        if(i%7===0) {
          c.beginPath(); c.arc(x,y,3.2,0,Math.PI*2); c.fillStyle='#fff5cb'; c.fill();
          c.beginPath(); c.arc(x,y,1.6,0,Math.PI*2); c.fillStyle='#dc894a'; c.fill();
        }
      }
      c.restore();
    }
    // Different working yards have distinct load-bearing obstacles.
    for(const item of level.obstacles){
      if(!['stall','crate','platform'].includes(item.kind))continue;
      const w=item.length,h=item.width;
      c.save();c.translate(item.x-w/2,item.y-h/2);
      slab(-3,5,w,h,6,'#654b3330');
      slab(0,0,w,h,5,'#e0bb89','#775f45',2);
      if(item.kind==='stall'){
        slab(4,3,w-8,h-6,4,'#ffedc9','#986941');
        const n=Math.round(w/15),width=(w-8)/n;
        for(let i=0;i<n;i++){
          const x=4+i*width;
          slab(x,5,width,h-12,4,i%2?'#e59874':'#fff1ce','#b6724f88');
          stroke(x+3,11,-1,h*.45,'#fff8d783',2.5);
          slab(x,h-20,width,16,6,i%2?'#d47f63':'#f6dbaf','#9c623d');
        }
        stroke(3,h*.46,w-6,-1,'#9b553a66',2);
        stroke(4,h*.46-2,w-8,-1,'#fffbcdcc',2);
      }else if(item.kind==='platform'){
        slab(2,2,w-4,h-4,3,'#bfc9c5','#607576');
        c.clip();
        for(let x=5;x<w;x+=16){
          stroke(x,3,0,h-6,'#73858491',2);stroke(x+3,3,0,h-7,'#ffffed9c',2);
        }
        for(const y of [5,h-14]){
          slab(4,y,w-8,10,2,'#688184','#4c6464');
          for(let x=6;x<w-12;x+=19)stroke(x,y+8,5,-6,'#ffe1a0',6);
        }
      }else{
        const cols=Math.max(1,Math.round(w/75)),rows=Math.max(1,Math.round(h/68));
        const a=w/cols,b=h/rows;
        for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
          c.save();c.translate(k*a,j*b);
          slab(2,2,a-4,b-4,3,'#dba86e','#926036',1.6);
          slab(7,7,a-14,b-14,1,'#c58c55','#926036');
          for(let x=12;x<a-9;x+=13)stroke(x,8,-1,b-16,'#945829a6');
          for(const sign of [1,-1]){
            const y=sign===1?8:b-8;
            stroke(8,y,a-16,sign*(b-16),'#976337',8);
            stroke(8,y-1,a-16,sign*(b-16),'#efc48b',5.5);
          }
          stroke(5,5,a-10,0,'#ffe6ae',2);
          for(const x of [5,a-5])for(const y of [5,b-5])stroke(x,y,1,0,'#67482e',2);
          c.restore();
        }
      }
      for(let k=0;k<w*h/40;k++)stroke(4+random()*(w-9),3+random()*(h-8),2,-1,'#fcf3d83a');
      c.restore();
    }
    paintedLevel = level;
  }
  function drawObstacle(item) {
    if (item.kind === 'car') return drawCar(item);
    if (item.kind !== 'cone') return;
    ctx.save(); ctx.translate(item.x,item.y);
    roundRect(-12,-6,21,20,4,'#825f3938');
    if (cone.naturalWidth) {
      ctx.drawImage(cone,-11,-18,22,29);
      ctx.restore();
      return;
    }
    roundRect(-10,-10,20,20,4,'#cf6533','#93502d',1.6);
    for (const [r,y,fill] of [[8,1,'#ef8e45'],[6,-1,'#fff3d4'],[4.1,-3,'#ef7a32'],[2.3,-5,'#ac4c26']]) {
      ctx.beginPath(); ctx.ellipse(0,y,r,r*.9,0,0,Math.PI*2);
      ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=.85;ctx.strokeStyle='#a2542a';ctx.stroke();
    }
    path([[-6,2],[-5,5],[-2,6]],'#ffdb9d',1.5);
    ctx.restore();
  }
  function badge(x,y,r,txt,fill,ink) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
    ctx.beginPath();ctx.ellipse(0,0,r,r*.985,0,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2.2;ctx.stroke();
    ctx.font='bold '+Math.round(r*1.3)+'px Segoe UI, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;ctx.fillText(txt,0,-.4);
    ctx.restore();
  }
  function routeInk(car) {
    const branch=car.branch<0?previewBranch:car.branch;
    const trace=records[routeKey(game.level,branch)]?.trace;
    if(!replay&&guide===2&&trace) {
      ctx.setLineDash([8,6]);path(trace,'#765285ad',3);ctx.setLineDash([]);
    }else if(!replay&&guide&&lines.length) {
      const points=lines[branch];
      ctx.setLineDash([7,9]);path(points.map(p=>[p.x,p.y]),'#867748b8',3);ctx.setLineDash([]);
      for(let j=1;j<points.length;j++){
        const p=points[j];
        if(!p.change)continue;
        if(game.level.gates?.[branch].some(([x,y])=>Math.hypot(x-p.x,y-p.y)<45))continue;
        if(j>1 && Math.hypot(p.x-game.level.target.x,p.y-game.level.target.y)<52)continue;
        badge(p.x,p.y,13,p.b<0?'↶':p.b>0?'↷':p.reverse?'R':'↑','#fff7d9','#8f653e');
      }
    }
    if(!game.level.gates)return;
    game.level.gates.forEach((pair,i)=>{
      if(car.branch>=0&&i!==car.branch)return;
      const color=i?'#9e4c35':'#346675', [x,y]=pair[0];
      if(car.branch<0)badge(x,y,33,'AB'[i],'#fff5d5',color);
      else if(!car.delivered) {
        const [a,b]=pair[1];
        badge(a,b,33,'Ⅱ','#fff7da',color);
        if(game.dwell&&!replay){
          ctx.strokeStyle=color;ctx.lineWidth=6;ctx.beginPath();
          ctx.arc(a,b,37,-Math.PI/2,-Math.PI/2+Math.PI*2*game.dwell/.55);ctx.stroke();
        }
      }
    });
  }
  function prediction(){
    const car=game.car,i=input(),dir=Math.sign(car.speed)||i.throttle||car.lastDirection||(game.level.lines[0][0]<0?-1:1);
    const points=E.trajectory(car,game.level,dir), tip=points.at(-1);
    const ink=tip.blocked?'#b74c32':dir<0?'#386589':'#3a7755';
    const tracks=side=>points.map(p=>[p.x+dir*29*Math.cos(p.angle)-side*15*Math.sin(p.angle),
      p.y+dir*29*Math.sin(p.angle)+side*15*Math.cos(p.angle)]);
    ctx.save();ctx.setLineDash([7,5]);
    for(const side of [-1,1])path(tracks(side),ink+'bd',2.4);
    ctx.setLineDash([]);
    if(points.length>12){
      const p=points[Math.min(13,points.length-1)];
      arrow(p.x+dir*28*Math.cos(p.angle),p.y+dir*28*Math.sin(p.angle),p.angle+(dir<0?Math.PI:0),19,ink);
    }
    if(!slow&&Math.abs(car.speed)>35){
      const stop=E.releasePose(car);
      ctx.save();ctx.translate(stop.x,stop.y);ctx.rotate(stop.angle);
      path([[dir*29,-16],[dir*29,16]],'#fff6d3',6);
      path([[dir*29,-16],[dir*29,16]],'#956535',3);
      ctx.restore();
    }
    ctx.restore();
    return tip.impact;
  }
  function draw() {
    ctx.setTransform(canvas.width/E.W,0,0,canvas.height/E.H,0,0);ctx.clearRect(0,0,E.W,E.H);
    if(paintedLevel!==game.level)paintLot(game.level);
    ctx.drawImage(lot,0,0,E.W,E.H);
    const pose=replay?history[+$('scrub').value]:game;
    const car=replay?pose:game.car;
    game.level.spots.forEach(spot=>drawBay(spot));drawBay(game.level.target,true);
    routeInk(pose);
    if(replay){
      const prev=history.slice(0,+$('scrub').value+1);
      path(history.map(p=>[p.x,p.y]),'#9d967966',4);
      path(prev.map(p=>[p.x,p.y]),'#3d7262',4);
      prev.forEach((p,i)=>{
        if(!i)return;
        if(p.hits>prev[i-1].hits)badge(p.impact?.x??p.x,p.impact?.y??p.y,13,'×','#ffebdb','#ad442d');
        if(p.shifts>prev[i-1].shifts)badge(p.x,p.y,12,p.lastDirection<0?'R':'D','#fff9ed','#4a6885');
      });
    }else if(trails.length){
      for(const side of [-1,1])path(trails.map(p=>[p.x+Math.sin(p.angle)*13*side,p.y-Math.cos(p.angle)*13*side]),'#75745335',2);
    }
    game.level.obstacles.forEach(drawObstacle);
    const impact=(!replay&&game.status==='playing'&&!game.hold)?prediction():null;
    drawCar(car,true);
    if(impact)badge(impact.x,impact.y,13,'×','#fff6e1','#aa4227');
    if(game.hold>0&&!replay){
      ctx.save();ctx.strokeStyle='#568051';ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(car.x,car.y,44,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,game.hold/1.2));ctx.stroke();ctx.restore();
    }
  }
  function wake() {
    if (!frameId && !dialog && !replay && !document.hidden) frameId = requestAnimationFrame(frame);
  }
  function frame(now) {
    frameId = 0;
    const dt = Math.max(0, Math.min((now - (lastTime || now)) / 1000, 0.05)); lastTime = now;
    if (!dialog&&!replay) {
      const selected=game.branch,delivered=game.delivered;
      game.step(dt,input());
      if(selected!==game.branch) {
        $('personal').textContent=personal(records[currentKey()])||t('noteFoot');
        if(guide===2&&!records[currentKey()]?.trace)guide=1;
      }
      if(!delivered&&game.delivered)toast('check1',1.15);
      if(game.started)sample(game.status!=='playing');
    }
    if (game.hits > previousHits) {
      previousHits = game.hits; toastKey = 'collision'; $('toast').textContent = t(toastKey); $('toast').hidden = false; toastTime = 1.8; tone(110, 0.16, 'triangle');
    }
    if (toastTime > 0) { toastTime -= dt; if (toastTime <= 0) $('toast').hidden = true; }
    if (game.status !== lastStatus) {
      lastStatus = game.status;
      if (game.status === 'won') { if(!rehearsal)saveResult(); updateLabels(); tone(523, 0.18); tone(659, 0.18, 'sine', 0.13); tone(784, 0.3, 'sine', 0.26); showDialog('won'); }
      else if (game.status === 'failed') { tone(150, 0.25, 'triangle'); showDialog('failed'); }
    }
    if (Math.abs(game.car.speed) > 5 && (!lastTrail || Math.hypot(game.car.x - lastTrail.x, game.car.y - lastTrail.y) > 6)) {
      lastTrail = { x: game.car.x, y: game.car.y, angle: game.car.angle }; trails.push(lastTrail); if (trails.length > 240) trails.shift();
    }
    uiTime += dt; if (!dialog && !replay && uiTime > 0.065) { updateUI(); uiTime = 0; }
    if(!dialog&&!replay)draw();
    wake();
  }
  lines=[E.routeLine(game.level)];sample(true);
  window.BooplandLoader?.waitFor(Promise.all([paintCar,parkedCar,cone].map(img=>img.decode().catch(()=>{}))).then(draw));
  updateLabels(); resize(); showDialog('intro');
})();
