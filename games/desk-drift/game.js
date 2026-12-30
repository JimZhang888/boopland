(() => {
  'use strict';

  const E = window.DeskDrift, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`deskDrift.${key}`, values);
  const canvas = $('game'), ctx = canvas.getContext('2d'), stage = $('stage'), dialog = $('dialog');
  const STORAGE_KEY = 'boopland-desk-drift-best-v1';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let best = null, raceGhost = null, run = E.makeRun(), state = 'ready', mode = null, helpOrigin = 'ready', previousBest = null, saved = true;
  let lastFrame = 0, accumulator = 0, uiClock = 0, raf = 0, view = { w:1, h:1, scale:1, rotate:false }, shake = 0, toastLeft = 0;
  let marks = [], particles = [], markClock = 0, history = [], audio = null, soundEnabled = false;
  const keys = new Set(), pointers = new Map();
  const prefix='boopland-desk-drift-';
  const storeKey = (index,slide) => !index&&!slide ? STORAGE_KEY : prefix+index+(slide?'-slide':'-time')+'-v1';
  function load(key) {
    try { return JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key)); } catch { return null; }
  }
  const pending = new Set();
  function save(key,value) {
    try {
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(value));
      pending.delete(key);
    } catch { pending.add(key); }
    return pending.size===0;
  }
  const records=E.tracks.map((_,i)=>[false,true].map(slide=>{
    const r=load(storeKey(i,slide));
    return E.validRecord(r,i) && (!slide||r.score!==undefined) ? r : null;
  }));
  const logs=E.tracks.map(()=>[[],[]]);
  const progress=load(prefix+'cup-v1');
  let cup=Array.isArray(progress?.stars)&&progress.stars.length<6&&progress.stars.every(x=>[1,2,3].includes(x))?progress.stars:[];
  let high=Number.isInteger(progress?.high)&&progress.high>=6&&progress.high<=18?progress.high:0;
  let event=cup.length?'cup':'time', selection=window.BooplandFeed?.pick(E.tracks.length) ?? 0, setup=0, slide=false, track=E.tracks[0], earned=0;
  let playback=0, playing=false, rate=1, summary=[], swipe=new Set(), origins=new Map();
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const metric=r=>slide?r.score:r.time;
  const starCount=r=>E.medals(track,slide,metric(r));
  const goals=()=>slide?E.driftGoals[track.index]:track.goals;
  const title=()=>t('track'+track.index);
  const label=()=>t(slide?'challenge':'trial');
  const sector=i=>track.index?t('sector',{n:i+1}):t('sector'+(i+1));
  const goalText=()=>goals().map((value,i)=>'★'.repeat(i+1)+' '+value+(slide?'':'s')).join('   ');

  const number = n => n.toFixed(2);
  const time = n => n < 60 ? n.toFixed(2).padStart(5, '0') : `${Math.floor(n / 60)}:${(n % 60).toFixed(2).padStart(5, '0')}`;
  const delta = n => Math.abs(n)<.005 ? '0.00' : `${n<0?'−':'+'}${number(Math.abs(n))}`;
  const sectorTime = (record, i) => record.splits[i] - (record.splits[i - 1] || 0);
  function text(id, value) { const el = $(id); if (el.textContent !== value) el.textContent = value; }
  function deltaText(el, value) { el.textContent = value === null ? '—' : delta(value); el.classList.toggle('ahead', value !== null && value < -.005); el.classList.toggle('behind', value !== null && value > .005); }
  function el(tag, className, content) { const node = document.createElement(tag); if (className) node.className = className; if (content !== undefined) node.textContent = content; return node; }
  function control(name) { return [...pointers.values()].includes(name) || (name === 'left' ? keys.has('ArrowLeft') || keys.has('KeyA') : name === 'right' ? keys.has('ArrowRight') || keys.has('KeyD') : keys.has('Space') || swipe.size>0); }
  function input() {
    let brake = keys.has('ArrowDown') ? 1 : 0;
    let steer = Number(control('right')) - Number(control('left'));
    for (const drag of origins.values()) {
      brake = Math.max(brake, drag.brake);
      if (!steer) steer = drag.steer;
    }
    return { steer, brake, drift:control('drift') };
  }
  function clearInput() { keys.clear(); pointers.clear();swipe.clear();origins.clear(); updateButtons(); }
  function updateButtons() { document.querySelectorAll('[data-control]').forEach(button => button.classList.toggle('active', control(button.dataset.control))); }
  function initAudio() {
    if (!soundEnabled) return;
    try {
      if (!audio) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        const context = new Context(), engine = context.createOscillator(), gain = context.createGain();
        engine.type = 'triangle'; gain.gain.value = 0; engine.connect(gain).connect(context.destination); engine.start();
        audio = { context, engine, gain };
      }
      audio.context.resume().catch(() => {});
    } catch { /* Sound is optional. */ }
  }
  function tone(frequency, duration = .12, volume = .04) {
    if (!audio || !soundEnabled || audio.context.state !== 'running') return;
    const o = audio.context.createOscillator(), g = audio.context.createGain(), now = audio.context.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(frequency, now); o.frequency.exponentialRampToValueAtTime(frequency * .65, now + duration);
    g.gain.setValueAtTime(volume, now); g.gain.exponentialRampToValueAtTime(.001, now + duration); o.connect(g).connect(audio.context.destination); o.start(); o.stop(now + duration);
  }
  function updateAudio() {
    if (!audio) return;
    const now = audio.context.currentTime, active = soundEnabled && state === 'racing' && !document.hidden;
    audio.gain.gain.setTargetAtTime(active ? .014 : 0, now, .06);
    audio.engine.frequency.setTargetAtTime(55 + Math.hypot(run.car.vx, run.car.vy) * .75, now, .08);
  }
  function toast(message, duration = 2) { text('toast', message); $('toast').hidden = false; toastLeft = duration; }
  function trackList() {
    const list=$('tracks');
    list.replaceChildren();
    for(let j=0;j<6;j++){
      const i=event==='cup'?E.cupOrder[j]:j, c=E.tracks[i];
      const button=el('button'), icon=el('canvas');
      button.dataset.track=i;
      button.title=t('track'+i);
      button.setAttribute('aria-label',(j+1)+' · '+button.title);
      button.setAttribute('aria-pressed',String(track===c));
      button.disabled=event==='cup';
      icon.width=180; icon.height=130;
      const pencil=icon.getContext('2d');
      pencil.scale(.185,.185);
      path(pencil,c.points,true);
      pencil.lineJoin='round';
      pencil.lineWidth=80; pencil.strokeStyle=track===c?'#425939':'#786650';pencil.stroke();
      pencil.lineWidth=42; pencil.strokeStyle=track===c?'#b7c698':'#ecd8ae';pencil.stroke();
      const rec=records[i][+slide];
      const count=event==='cup'?cup[j]:rec&&E.medals(c,slide,metric(rec));
      button.append(icon,el('small','',count?'★'.repeat(count):'0'+(j+1)));
      button.addEventListener('click',()=>{selection=i;configure();$('tracks').children[j].focus({preventScroll:true});});
      list.append(button);
    }
  }
  function configure(){
    slide=event==='cup'?Boolean(cup.length%2):event==='drift';
    track=E.tracks[event==='cup'?E.cupOrder[cup.length]:selection];
    run=E.makeRun(track.index,setup);
    history=logs[track.index][+slide]; best=records[track.index][+slide]; raceGhost=null;
    trackList();
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(event===b.dataset.mode)));
    $('model').src=setup%2?'./roadster.webp':'./car.webp';
    $('model').className='setup'+setup;
    drawBackground(); copy(); updateUI(); resize();
  }
  function copy(){
    const heading='0'+(track.index+1)+'  '+title();
    const round=t('cupGoal',{n:cup.length+1,event:label(),sum:sum(cup)});
    text('course',heading);
    text('race-title',title());
    text('race-label',event==='cup'?round:label()+'   /   '+t('tune'+setup));
    text('race-goal',t('line'+track.index)+' · '+goalText());
    text('rank',best?stars(starCount(best))+'  '+(slide?best.score:time(best.time)):'☆☆☆');
    text('brief',event==='cup'?round+'  ·  '+t('bestCup')+' '+high+'/18':t('line'+track.index));
    text('objective',t(slide?'slideGoal':'timeGoal'));
    text('targets',goalText());
    text('tune',t('tune'+setup)+'  ·  '+(setup+1)+'/4');
    text('spec',t('spec'+setup)); text('tip',t(matchMedia('(pointer: coarse)').matches?'touchTip':'tip'));
    text('replay',t('replay')); $('replay').disabled=!best;
    text('lap-label',slide&&state!=='review'?t('points'):t('thisLap'));
    text('delta-label',state==='review'?t('hits'):slide?t('combo'):t('vsGhost'));
    for(let i=0;i<3;i++)text('section-'+(i+1),sector(i));
    document.querySelectorAll('.jumps button').forEach((b,i)=>b.setAttribute('aria-label',sector(i)));
  }
  function garage(){
    dialog.close();clearInput();mode=null;state='ready';document.body.className='ready';
    $('toast').hidden=true; marks=[];particles=[];shake=0;
    configure();updateAudio();
  }
  function review(){
    if(!best)return;
    state='review';document.body.className=state;
    playback=0;playing=true;rate=1;
    $('seek').max=Math.ceil(best.time*100)/100; text('rate','1×');
    copy();resize();updateUI();lastFrame=0;if(!raf)raf=requestAnimationFrame(frame);
  }
  function bank(){
    cup.push(earned);
    if(cup.length===6){
      summary=cup;cup=[];high=Math.max(high,sum(summary));
    }
    saved=save(prefix+'cup-v1',{stars:cup,high});
    if(!cup.length)showDialog('summary');
    else {garage();if(!saved)showDialog('warning');}
  }
  function start() {
    initAudio(); clearInput(); if (dialog.open) dialog.close();
    document.body.className="racing"; run = E.makeRun(track.index,setup); raceGhost = best; state = 'racing'; mode = null; accumulator = 0; lastFrame = 0;
    marks = []; particles = []; shake = 0; markClock = 0; toastLeft = 0; $('toast').hidden = true;
    if(!raf)raf=requestAnimationFrame(frame); copy(); resize(); updateUI(); document.activeElement?.blur();
  }
  function resume() {
    if(!raf)raf=requestAnimationFrame(frame); if (dialog.open) dialog.close(); state = 'racing'; mode = null; lastFrame = 0; accumulator = 0; clearInput(); initAudio(); document.activeElement?.blur(); updateUI();
  }
  function pause() {
    if(state==='racing'){state='paused';clearInput();updateUI();showDialog('paused');updateAudio();}
    else if(mode==='paused')resume();
  }
  function help(){
    helpOrigin=state;
    if(state==='racing')state='paused';
    if(state==='review')playing=false;
    clearInput();updateUI();showDialog('help');updateAudio();
  }
  function primaryAction(){
    if(mode==='paused'||mode==='help'&&helpOrigin==='racing')resume();
    else if(mode==='help'||mode==='warning'){dialog.close();mode=null;}
    else if(mode==='summary')garage();
    else if(mode==='result'&&event==='cup'&&earned)bank();
    else start();
  }
  function showDialog(nextMode){
    mode=nextMode;renderDialog();if(!dialog.open)dialog.showModal();
    $('primary').focus({preventScroll:true});
    dialog.querySelector('.dialog-scroll').scrollTop=0;
  }
  function renderDialog(){
    const content=$('dialog-content');content.replaceChildren();
    const accept=mode==='result'&&event==='cup'&&earned>0;
    const close=['help','warning','summary'].includes(mode);
    $('garage').hidden=close;
    $('again').hidden=!accept&&mode!=='paused';
    text('dialog-kicker',mode==='summary'?t('cup'):title()+' · '+label());
    text('primary',mode==='paused'?t('resume'):accept?t(cup.length===5?'podium':'accept'):mode==='summary'?t('garage'):close?t('back'):t('retry'));
    text('dialog-description','');
    if(mode==='help'){
      text('dialog-title',t('help'));
      text('dialog-description',t('helpDesc'));
      const car=el('img','mini-car');car.src='./roadster.webp';car.alt='';
      content.append(car);
      for(const key of ['brakeTip','strips','driftRules','cupRules','ghostHint'])content.append(el('p','rule',t(key)));
    }else if(mode==='warning'){
      text('dialog-title',t('garage'));text('dialog-description',t('storageFail'));
    }else if(mode==='summary'){
      text('dialog-title',t('cupDone'));
      const rank=sum(summary)>=16?3:sum(summary)>=12?2:1;
      const prize=el('canvas','prize');prize.width=260;prize.height=190;drawPrize(prize,rank);
      content.append(prize,el('b','',t('total')+'   ★ '+sum(summary)+'/18 · '+t('bestCup')+' '+high));
      const list=el('div','result-sectors');
      summary.forEach((v,j)=>{
        const row=el('div');
        row.append(el('span','',t('track'+E.cupOrder[j])),el('span','',t(j%2?'challenge':'trial')),el('b','',stars(v)));list.append(row);
      });
      content.append(list);
    }else if(mode==='paused'||mode==='expired'){
      text('dialog-title',t(mode==='paused'?'pause':'timeoutTitle'));
      text('dialog-description',t(mode==='paused'?'pausedDesc':'timeoutDesc'));
      content.append(el('div','result-time',time(run.time)),el('p','',goalText()),el('p','feedback',t(slide?'driftRules':'tip')));
    }else{
      const improved=!previousBest||best!==previousBest;
      text('dialog-title',t(!earned&&(slide||event==='cup')?'miss':improved?slide?'record':'newBest':'lapDone'));
      content.append(el('div','result-time',slide?run.score+' · '+time(run.time)+'s':time(run.time)));
      content.append(el('strong','earned',stars(earned)+'  '+goalText()));
      if(slide){
        const zones=run.zones.map((z,i)=>(i+1)+' · '+Math.floor(z)).join('    ');
        content.append(el('p','result-delta',t('zone')+'   '+zones+(previousBest?'   /   '+t('best')+' '+previousBest.score:'')));
      }else{
        const gap=previousBest?Math.abs(run.time-previousBest.time):null;
        const tied=gap===0;
        const detail=gap===null?t('firstLap'):tied?t('matched'):t(improved?'improved':'slower',{value:gap<.005?'<0.01':number(gap)});
        content.append(el('p','result-delta'+(tied?'':improved?' ahead':' behind'),detail));
      }
      const rows=el('div','result-sectors');
      for(let i=0;i<3;i++){
        const row=el('div'), diffNode=el('b');
        deltaText(diffNode,previousBest?sectorTime(run,i)-sectorTime(previousBest,i):null);
        row.append(el('span','',sector(i)),el('b','',number(sectorTime(run,i))+'s'),diffNode);rows.append(row);
      }
      content.append(rows,el('p','result-detail',t('hitsDetail',{count:run.hits})+' · '+t('driftDetail',{value:run.drift.toFixed(1)})));
      let feedback=t(slide?'driftRules':'ghostReady');
      if(previousBest&&!slide){
        const diffs=run.splits.map((_,i)=>sectorTime(run,i)-sectorTime(previousBest,i));
        const index=diffs.indexOf(improved?Math.min(...diffs):Math.max(...diffs));
        if(Math.abs(diffs[index])>=.005)feedback=t(diffs[index]<0?'sectorGain':'sectorLoss',{sector:sector(index),value:number(Math.abs(diffs[index]))});
        if(run.hits<previousBest.hits)feedback+=' '+t('cleaner',{count:previousBest.hits-run.hits});
      }
      content.append(el('div','feedback',feedback));
    }
    if(window.BooplandFeed&&['help','result','summary'].includes(mode))content.append(el('p','rule',window.BooplandFeed.saveNote));
    else if(!saved&&['result','summary'].includes(mode))content.prepend(el('p','result-detail',t('storageFail')));
  }
  function finish(){
    state='finished'; earned=starCount(run);
    history.unshift(metric(run));history.splice(5);
    const key=storeKey(track.index,slide);
    const faster=(a,b)=>!b||(slide&&a.score!==b.score ? a.score>b.score : a.time<b.time);
    const other=load(key);
    if(E.validRecord(other,track.index) && (!slide||other.score!==undefined) && (!best||!faster(best,other))){
      records[track.index][+slide]=best=other;
      pending.delete(key);
      saved=pending.size===0;
    }
    previousBest=best;
    if(faster(run,best)){
      records[track.index][+slide]=best=E.recordOf(run);
      saved=save(key,best);
      tone(880,.28,.045);
    }else{
      if(pending.has(key))saved=save(key,best);
      tone(520,.2,.025);
    }
    clearInput();updateUI();showDialog('result');updateAudio();
  }
  function updateUI() {
    text('best',best?(slide?best.score:time(best.time)):'— —');
    if(state==='review'){
      text('timer',time(playback));text('delta',String(best.hits));text('hits',String(best.hits));
      $('seek').value=playback;
      text('stop',playing?'Ⅱ':'▷');$('stop').setAttribute('aria-label',t(playing?'pause':'replay'));
      const active=Math.min(2,best.splits.filter(s=>s<=playback).length);
      text('status',title()+' · '+t('tune'+(best.setup||0))+' · '+sector(active));
      document.querySelectorAll('.jumps button').forEach((b,i)=>b.setAttribute('aria-pressed',String(active===i)));
      for(let i=0;i<3;i++){
        text('sector-time-'+i,number(sectorTime(best,i))+' s');
        text('sector-delta-'+i,playback>=best.splits[i]?'✓':'—');
      }
      return;
    }
    text('timer',slide?String(run.score):time(run.time)); text('hits',String(run.hits));
    const ghostTime = slide ? null : E.timeAtProgress(raceGhost,run.progress);
    if(slide) text('delta','×'+(1+.25*Math.min(2,run.combo)).toFixed(2));
    else deltaText($('delta'),ghostTime === null ? null : run.time - ghostTime);
    const speed = Math.hypot(run.car.vx,run.car.vy); text('speed',String(Math.round(state === 'ready' ? 0 : speed))); $('speed-bar').style.width = `${state === 'ready' ? 0 : speed / 118 * 36}px`;
    const wrongWay = Math.cos(E.angleDiff(run.car.angle,track.nearest(run.car.x,run.car.y).angle)) < -.2;
    text('status',t(state === 'ready' ? 'ready' : state === 'paused' ? 'pause' : state === 'finished' ? 'lapDone' : wrongWay ? 'wrongWay' : run.surface<0?'slip':run.boost?'boost':control('drift') ? 'drifting' : 'racing'));
    if(state==='racing'&&!wrongWay){
      const goal=goals().find(v=>run.score<v);
      const prefix=slide? (goal?'★ '+goal:'★★★') : run.nextGate+'/3 · '+stars(E.medals(track,false,run.time));
      const info = run.brake ? t('brake')+' '+Math.round(run.brake*100)+'%' : $('status').textContent;
      text('status',prefix+' · '+info);
    }
    $('pause').disabled = !['racing','paused'].includes(state); $('pause').textContent = state === 'paused' ? '▷' : 'Ⅱ'; $('pause').setAttribute('aria-label',t(state === 'paused' ? 'resume' : 'pause'));
    $('sound').setAttribute('aria-label',t(soundEnabled ? 'soundOff' : 'soundOn'));
    text('ghost-note',t(best ? slide?'ghostScore':'ghostReady' : 'ghostEmpty'));
    for (let i = 0; i < 3; i++) {
      text(`sector-time-${i}`,run.splits[i] ? `${number(sectorTime(run,i))} s` : '— —');
      deltaText($(`sector-delta-${i}`),run.splits[i] && raceGhost ? sectorTime(run,i) - sectorTime(raceGhost,i) : null);
    }
    const signature = `${slide}:${I.language}:${history.join(',')}`;
    if ($('history').dataset.signature !== signature) {
      $('history').dataset.signature = signature; $('history').replaceChildren(...(history.length ? history.map(value => el('span','',slide?value:time(value))) : [el('span','empty',t('noHistory'))]));
    }
  }
  // Keep the paper, kerbs and stationery off the per-frame drawing path.
  const background = document.createElement('canvas'); background.width = E.WIDTH * 2; background.height = E.HEIGHT * 2;
  const b = background.getContext('2d'); b.scale(2,2);
  function path(c, list, close = false) { c.beginPath(); list.forEach((p,i) => i ? c.lineTo(p.x,p.y) : c.moveTo(p.x,p.y)); if (close) c.closePath(); }
  function round(c,x,y,w,h,r = 5) { c.beginPath(); c.roundRect(x,y,w,h,r); }
  function line(c,x1,y1,x2,y2,color,width=1) { c.beginPath(); c.strokeStyle=color; c.lineWidth=width; c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
  const art = {};
  // The still life is baked into the track once the illustrations arrive.
  for (const key of ['roadster', 'cup', 'eraser','racer']) {
    const image = new Image();
    art[key] = image;
    image.onload = () => { drawBackground(); draw(); };
    image.src = './' + key + '.webp';
  }
  function drawObject(c,o) {
    c.save(); c.translate(o.x,o.y); c.rotate(o.angle || 0); c.lineWidth = 1.4; c.strokeStyle = '#765139';
    if (o.kind === 'ruler') {
      c.fillStyle='#49563b13'; c.fillRect(-o.w/2+4,-o.h/2+5,o.w,o.h);
      round(c,-o.w/2,-o.h/2,o.w,o.h,3); c.fillStyle='#e4d5a4'; c.fill(); c.stroke();
      for (let x=-116,i=0;x<120;x+=8,i++) line(c,x,-15,x,i%5===0 ? -2 : -8,'#8d845f',.8);
      c.font='9px Georgia'; c.fillStyle='#8a8060'; c.textAlign='center'; for(let i=0;i<6;i++) c.fillText(String(i),-116+i*40,10);
      line(c,-122,13,122,13,'#faf5da');
    } else {
      const w = o.w || o.r * 2, h = o.h || o.r * 2;
      c.shadowColor = '#60462048'; c.shadowOffsetY = 5; c.shadowBlur = 6;
      if (art[o.kind].naturalWidth) c.drawImage(art[o.kind], -w/2, -h/2, w, h);
      else {
        round(c, -w/2, -h/2, w, h, o.r || 8);
        c.fillStyle = o.r ? '#b6c7a2' : '#dda78d'; c.fill(); c.stroke();
      }
    }
    c.restore();
  }
  function stamp(c,shape,fill,width=1.75,stroke='#66482e'){
    const p=new Path2D(shape);
    c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);
  }
  function oval(c,x,y,w,h,color,edge=false){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
    if(edge){c.lineWidth=1.7;c.strokeStyle='#68492e';c.stroke();}
  }
  function marshal(c,pose){
    c.save();c.translate(...track.mascot);
    if(view.rotate)c.rotate(-Math.PI/2);
    const k=[1.28,1.48,.78,1.23,.95,.68][track.index];
    c.scale(k,k);
    const clock=state==='review'?playback:run.time;
    const startled=run.cooldown>.2, cheer=run.finished||control('drift')||run.boost;
    const look=Math.sign(pose.x-track.mascot[0])*(view.rotate?0:1);
    oval(c,0,37,36,6,'#8a653932');
    c.translate(-8,reducedMotion.matches?0:Math.sin(clock*(cheer?12:5))*(cheer?3:1));
    c.lineJoin='round';c.lineCap='round';
    for(const x of [-11,11])oval(c,x,34,9,4,'#d79448',true);
    stamp(c,'M-17 5 Q-37 19 -20 30 Q-11 36 10 31 Q32 28 21 8Z','#e8ae5d');
    stamp(c,'M-20 7 Q-27 35 -1 33 Q17 31 18 12Z','#9eaf81');
    stamp(c,'M-21 0 Q-3 11 21 0 L21 13 Q-4 24 -21 12Z','#bd6546');
    line(c,-16,11,11,14,'#f9d690',1.5);
    oval(c,-19,19,8,10,'#ffe6a0',true);
    oval(c,0,-10,28,24,'#ffe4a0',true);
    stamp(c,'M-29 -5 Q-39 -41 -10 -47 Q28 -55 31 -19 L31 -5 Q24 -1 20 -16 Q4 -22 -21 -15 L-23 0 Q-31 3 -29 -5','#97ae8a');
    stamp(c,'M-8 -47 Q-13 -35 -9 -18 L3 -18 Q1 -39 5 -48Z','#fff1bd',1);
    stamp(c,'M-28 -19 Q-12 -24 23 -21 Q36 -18 19 -14 Q-4 -16 -22 -12Z','#678267');
    line(c,-25,-30,-18,-37,'#dae2b7',2.2);
    oval(c,-28,-8,6,9,'#7a8860',true);
    oval(c,-28,-8,2,4,'#e7d8af');
    for(const x of [-11,11]){
      if(cheer&&!startled){line(c,x-3,-5,x,-8,'#533c2c',2.2);line(c,x,-8,x+3,-5,'#533c2c',2.2);}
      else oval(c,x+look*2,-6,2,startled?5:3,'#4e3629');
      oval(c,x*1.5,1,5,2.8,'#ed967378');
    }
    c.save();c.translate(look*2,0);
    stamp(c,'M-6 1 Q-3 -4 2 -2 Q11 2 3 4 Q-4 5 -6 1','#ed9649',1.3);c.restore();
    if(startled)oval(c,-4,7,3,2,'#6a3826');
    c.save();c.translate(24,16);
    c.rotate(startled?.85:.18+(!reducedMotion.matches&&cheer?.28*Math.sin(clock*8):0));
    line(c,0,7,0,-55,'#614632',4);line(c,0,6,0,-54,'#d6b17a',1.7);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      c.fillStyle=(i+j)%2?'#fff5ce':startled?'#b86248':'#465344';
      c.fillRect(i*7,-54+j*7+Math.sin(i*1.2)*2,7.2,7.2);
    }
    c.restore();oval(c,22,17,8,7,'#ffdf8a',true);
    c.restore();
  }
  function drawPrize(canvas,rank){
    const c=canvas.getContext('2d');c.translate(130,95);c.scale(1.9,1.9);
    const metal=['','#c88759','#adc2bf','#e8b24e'][rank];
    for(const side of [1,-1]){
      c.save();c.scale(side,1);
      stamp(c,'M19 -23 Q52 -34 36 -11 Q30 -2 16 0 L18 -6 Q46 -21 21 -18Z',metal);c.restore();
    }
    stamp(c,'M-26 -31 L27 -31 Q24 1 5 6 L5 20 L19 25 L19 30 L-20 30 L-20 25 L-5 20 L-5 6 Q-24 0 -26 -31Z',metal);
    line(c,-22,-27,23,-27,'#fff4cb',3);
    stamp(c,'M0 -24 L4 -16 L13 -15 L6 -9 L8 0 L0 -5 L-8 0 L-6 -9 L-13 -15 L-4 -16Z','#ffefa6',1);
    round(c,-24,29,48,10);c.fillStyle='#8d6541';c.fill();
  }
  function lane(from,to,offset,width,ink){
    b.beginPath();
    for(let s=from;s<=to;s+=2){
      const p=track.at(s);
      b.lineTo(p.x-Math.sin(p.angle)*offset,p.y+Math.cos(p.angle)*offset);
    }
    b.strokeStyle=ink;b.lineWidth=width;b.stroke();
  }
  function paintZones(){
    b.save();b.lineCap='butt';
    if(slide)for(const [from,to] of track.zones){
      lane(from,to,0,82,'#e89446aa');
      for(const side of [-1,1]){
        lane(from,to,side*35,4,'#ffedab');
        for(let s=from+10;s<to;s+=25){
          const p=track.at(s);
          b.save();b.translate(p.x,p.y);b.rotate(p.angle);
          line(b,-5,side*35,4,side*26,'#fff4bd',4);b.restore();
        }
      }
    }
    for(const o of track.strips){
      const boost=o.type>0;
      lane(o.s-49,o.s+49,o.side*21,38,boost?'#558765d9':'#527f9dd1');
      for(let i=-1;i<=1;i++){
        const p=track.at(o.s+i*28);
        b.save();b.translate(p.x,p.y);b.rotate(p.angle);b.translate(0,o.side*21);
        b.strokeStyle=boost?'#eff8b6':'#d0f0f5';b.lineWidth=4;
        b.beginPath();b.moveTo(-5,-13);
        if(boost){b.lineTo(5,0);b.lineTo(-5,13);}
        else b.bezierCurveTo(12,-6,-14,6,1,13);
        b.stroke();b.restore();
      }
    }
    b.restore();
  }
  function gateMarks(c,seconds){
    for(let i=1;i<=3;i++){
      const p=track.at(i*track.length/3);
      const passed=state==='review'?seconds>=best.splits[i-1]:run.nextGate>i;
      c.save();c.translate(p.x,p.y);c.rotate(p.angle);
      const side=track.index===1||track.index===4?-1:1;
      c.translate(0,side*53);
      c.rotate(-p.angle-(view.rotate?Math.PI/2:0));
      oval(c,0,0,15,15,passed?'#517145':'#ffedbb',true);
      c.fillStyle=passed?'#fff':'#734932';c.textAlign='center';c.font='bold 20px Georgia,serif';
      c.fillText(passed?'✓':i===3?'⚑':String(i),0,7);c.restore();
    }
  }
  function drawBackground() {
    b.clearRect(0,0,E.WIDTH,E.HEIGHT);
    // Sparse fixed grain and faint doubled outlines keep the sheet quiet and hand drawn.
    for(let i=0;i<2400;i++){const x=(i*137.27)%E.WIDTH,y=(i*81.71)%E.HEIGHT;b.fillStyle=i%2?'#827f681a':'#ffffff70';b.fillRect(x,y,i%7===0?2.2:.8,.65);}
    b.lineCap='round'; b.lineJoin='round';
    path(b,track.points,true); b.strokeStyle='#65705518'; b.lineWidth=E.ROAD+9; b.stroke();
    path(b,track.points,true); b.strokeStyle='#815139'; b.lineWidth=E.ROAD+3; b.stroke();
    path(b,track.points,true); b.strokeStyle='#fff5d7'; b.lineWidth=E.ROAD; b.stroke();
    // Paint the kerbs across both edges. A wide round-capped dash
    // otherwise fills its own gaps on the inside of a bend.
    b.lineCap='butt';
    b.setLineDash([18,17]); b.strokeStyle='#c76f4c'; b.stroke(); b.setLineDash([]);
    b.lineCap='round';
    path(b,track.points,true); b.strokeStyle='#977955'; b.lineWidth=E.ROAD-13; b.stroke();
    path(b,track.points,true); const road = b.createLinearGradient(0,90,295,615);
    road.addColorStop(0,'#bfcaa9'); road.addColorStop(.5,'#aaba9d'); road.addColorStop(1,'#95ab91');
    b.strokeStyle=road; b.lineWidth=E.ROAD-16; b.stroke();
    // Short pencil strokes follow the bends and stop before the kerbs.
    for (let i=0;i<1480;i++) {
      const p=track.at(i*37.71), d=38*Math.sin(i*43.87);
      const dx=Math.cos(p.angle), dy=Math.sin(p.angle);
      const x=p.x-dy*d, y=p.y+dx*d, len=1+i%8;
      line(b,x,y,x+dx*len,y+dy*len,i%3?'#fdf4d642':'#5b6d5538',.85);
    }
    for(const side of [-1,1]){
      b.beginPath();
      for(let s=0;s<track.length;s+=4){
        const p=track.at(s), offset=side*(31+Math.sin(s*.015)*2);
        b.lineTo(p.x-Math.sin(p.angle)*offset,p.y+Math.cos(p.angle)*offset);
      }
      b.closePath();b.strokeStyle='#69755b24';b.lineWidth=9;b.stroke();
      b.setLineDash([18,4,7,11]);b.strokeStyle='#fdf2c93d';b.lineWidth=1.5;b.stroke();b.setLineDash([]);
    }
    // Pencil center line, broken gently enough to preserve clear racing space.
    path(b,track.points,true); b.setLineDash([10,14]); b.lineWidth=2; b.strokeStyle='#fff8d2'; b.stroke(); b.setLineDash([]);
    for(let s=100;s<track.length;s+=142){const p=track.at(s);b.save();b.translate(p.x,p.y);b.rotate(p.angle);b.strokeStyle='#fcffe4c4';b.lineWidth=3.5;b.beginPath();b.moveTo(-6,-8);b.lineTo(3,0);b.lineTo(-6,8);b.stroke();b.restore();}
    paintZones();
    const start=track.at(0);b.save();b.translate(start.x,start.y);b.rotate(start.angle);
    for(let x=0;x<2;x++)for(let y=0;y<10;y++){b.fillStyle=(x+y)%2?'#65725a':'#fffdf0';b.fillRect(x*7-7,y*9-45,7,9);}
    b.restore();
    for(let i=1;i<3;i++){const p=track.at(i*track.length/3),nx=-Math.sin(p.angle),ny=Math.cos(p.angle);b.setLineDash([4,6]);line(b,p.x-nx*44,p.y-ny*44,p.x+nx*44,p.y+ny*44,i===1?'#8fa9b3':'#b79a8b',1.5);b.setLineDash([]);}
    track.obstacles.forEach(o=>drawObject(b,o));
  }
  function drawCar(c,car,ghost=false) {
    c.save();c.translate(car.x,car.y);c.rotate(car.angle);c.lineJoin='round';
    if(ghost){c.globalAlpha=.52;c.setLineDash([3,2]);}
    else{round(c,-16+2,-9+3,32,18,6);c.fillStyle='#414e3b28';c.fill();}
    const tuning=state==='review'?(best.setup||0):setup;
    const vintage=tuning%2===1, sprite=vintage?art.roadster:art.racer;
    if (!ghost && sprite.naturalWidth) {
      // Keep the nose easy to locate against the start line, even on a short screen.
      c.lineCap='round';
      c.beginPath();c.moveTo(25,-7);c.lineTo(33,0);c.lineTo(25,7);
      c.strokeStyle='#fff9dd';c.lineWidth=7;c.stroke();
      c.strokeStyle='#7b4827';c.lineWidth=3;c.stroke();
      if(tuning>=2)c.filter='hue-rotate('+(tuning===2?-58:112)+'deg)';
      if(vintage){c.rotate(Math.PI/2);c.drawImage(sprite,-13,-21,26,42);}
      else c.drawImage(sprite,-21,-16,42,32);
      c.restore();
      return;
    }
    c.fillStyle=ghost?'#7eacba':'#5e6855';
    for(const x of [-12,9])for(const y of [-12,8]){c.save();c.translate(x,y+2);if(x>0&&!ghost)c.rotate(car.steer*.35);round(c,-4,-2,8,4,1);c.fill();c.restore();}
    round(c,-17,-9,34,18,5);c.fillStyle=ghost?'#b2d3d8':'#8da678';c.fill();c.strokeStyle=ghost?'#487e94':'#4f6245';c.lineWidth=1.4;c.stroke();
    round(c,-3,-7,11,14,2);c.fillStyle=ghost?'#d5e9e8':'#e6eddc';c.fill();c.stroke();
    if (!ghost) {
      line(c,-.5,-6,-.5,6,'#748c72',.8);
      line(c,4,-5,7,-2,'#fcfae8',.9);
      line(c,9,-7,12,-5,'#dae0be',1.05);
      line(c,9,6,12,4,'#627952',.85);
      line(c,-13,-5,-8,-5,'#d4dbb4',1.1);
      line(c,-13,5,-8,5,'#60754e',.85);
    }
    line(c,-12,-6,-12,6,ghost?'#5d91a5':'#c2d1ad',2);line(c,14,-6,14,-2,'#fffde3',2.5);line(c,14,2,14,6,'#fffde3',2.5);
    if(!ghost){line(c,-16,-5,-16,-2,'#b88373',2);line(c,-16,2,-16,5,'#b88373',2);}
    c.restore();
  }
  function resize() {
    const rect=stage.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    view.w=Math.max(1,rect.width);view.h=Math.max(1,rect.height);view.rotate=view.h/view.w>1.05;
    // Keep the complete track in view; discard only unused outer desk margins.
    view.scale=Math.min(view.w/(view.rotate?632:856),view.h/(view.rotate?856:632));
    canvas.width=Math.round(view.w*dpr);canvas.height=Math.round(view.h*dpr); view.dpr=dpr; draw();
  }
  function draw() {
    const {w,h,dpr,scale,rotate}=view;ctx.setTransform(dpr||1,0,0,dpr||1,0,0);ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h/2);if(shake&&!reducedMotion.matches)ctx.translate(Math.sin(run.time*121)*shake,Math.cos(run.time*89)*shake*.6);
    if(rotate)ctx.rotate(Math.PI/2);ctx.scale(scale,scale);ctx.translate(-E.WIDTH/2,-E.HEIGHT/2);
    ctx.drawImage(background,0,0,E.WIDTH,E.HEIGHT);
    ctx.lineCap='round';
    for(const mark of marks){ctx.globalAlpha=Math.min(.28,mark.life*.05);line(ctx,mark.x1,mark.y1,mark.x2,mark.y2,'#616b57',1.7);}ctx.globalAlpha=1;
    const reviewing=state==='review',pose=reviewing?E.ghostAt(best,playback):run.car;
    gateMarks(ctx,playback);
    marshal(ctx,pose);
    if(reviewing){
      // Infer visible sideways motion from the original five-column recordings.
      let ink=null;
      for(let i=1;i<best.samples.length&&best.samples[i][0]<=playback;i++){
        const [,x,y,angle]=best.samples[i], prev=best.samples[i-1];
        const skid=Math.abs(E.angleDiff(Math.atan2(y-prev[2],x-prev[1]),angle))>.24;
        if(skid!==ink){
          if(ink!==null)ctx.stroke();
          ink=skid;ctx.beginPath();ctx.strokeStyle=ink?'#b15c20':'#397995ba';ctx.lineWidth=ink?8:5;
          ctx.moveTo(prev[1],prev[2]);
        }
        ctx.lineTo(x,y);
      }
      if(ink!==null)ctx.stroke();
    }
    if(raceGhost){const ghost=E.ghostAt(raceGhost,run.time);if(ghost)drawCar(ctx,ghost,true);}
    if(state==='racing'&&(run.boost||run.surface<0||control('drift'))){
      ctx.save();ctx.translate(pose.x,pose.y);ctx.rotate(pose.angle);
      for(const side of [-1,1]){
        const ink=run.surface<0?'#c6f4f9':run.boost?'#e3ff91':'#fff6cc';
        line(ctx,-20,side*9,-29-5*Math.sin(run.time*27),side*11,ink,3);
      }
      ctx.restore();
    }
    drawCar(ctx,pose);
    if (state === 'racing' && run.brake) {
      ctx.save(); ctx.translate(pose.x,pose.y); ctx.rotate(pose.angle);
      for (const side of [-1,1]) {
        line(ctx,-17,side*6,-17,side*10,'#ff5542',4);
        line(ctx,-21,side*8,-21-run.brake*14,side*8,'#bd4337',2);
      }
      ctx.restore();
    }
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life*2);line(ctx,p.x,p.y,p.x-p.vx*.04,p.y-p.vy*.04,p.color,1.7);}ctx.globalAlpha=1;
    ctx.restore();
  }
  function effects(dt,oldCar) {
    shake=Math.max(0,shake-dt*20);toastLeft=Math.max(0,toastLeft-dt);if(!toastLeft)$('toast').hidden=true;
    for(const m of marks)m.life-=dt;marks=marks.filter(m=>m.life>0);
    for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}particles=particles.filter(p=>p.life>0);
    markClock+=dt;
    if(markClock>1/30){markClock=0;if(control('drift')&&Math.abs(run.car.steer)>.18&&Math.hypot(run.car.vx,run.car.vy)>55){
      const car=run.car,fx=Math.cos(car.angle),fy=Math.sin(car.angle);
      for(const side of [-1,1])marks.push({x1:oldCar.x-fx*11-fy*side*9,y1:oldCar.y-fy*11+fx*side*9,x2:car.x-fx*11-fy*side*9,y2:car.y-fy*11+fx*side*9,life:8});
      if(marks.length>500)marks.splice(0,marks.length-500);
    }}
    if(run.impact){shake=3*run.impact.power;tone(120,.11,.06);toast(t('collision'),1.1);
      for(let i=0;i<9;i++){const a=i*Math.PI*2/9;particles.push({x:run.impact.x,y:run.impact.y,vx:Math.cos(a)*(23+i*5),vy:Math.sin(a)*(23+i*5),life:.45,color:i%2?'#b39465':'#9eab8c'});}
    }
  }
  function frame(timestamp) {
    raf=0;if(document.hidden)return;
    const elapsed=lastFrame ? Math.min((timestamp-lastFrame)/1000,.1) : 0;lastFrame=timestamp;
    if(state==='racing'){
      accumulator+=elapsed;
      while(accumulator>=1/120&&state==='racing'){
        const oldCar={x:run.car.x,y:run.car.y},previousSplits=run.splits.length;
        const oldProgress=run.furthest;
        E.step(run,input(),1/120);effects(1/120,oldCar);accumulator-=1/120;
        if(slide){
          const zone=track.zones.findIndex(([,end])=>oldProgress<end&&run.furthest>=end);
          if(zone>=0)toast(t('zone')+' '+(zone+1)+' · +'+Math.floor(run.zones[zone])+(run.combo?' ✓':''),1.6);
        }
        if(run.finished)finish();
        else if(run.expired){state='expired';clearInput();showDialog('expired');}
        else if(run.splits.length>previousSplits){const i=run.splits.length-1;const diff=raceGhost?` (${delta(sectorTime(run,i)-sectorTime(raceGhost,i))})`:'';toast(t('sectorToast',{sector:sector(i),value:number(sectorTime(run,i))})+diff,2.5);tone(660,.09,.025);}
      }
    }else if(state==='review'&&playing){playback=Math.min(best.time,playback+elapsed*rate);if(playback===best.time)playing=false;}
    else accumulator=0;
    if(state==='racing'||state==='review'||state==='finished'){
      uiClock+=elapsed;if(uiClock>.07||!playing&&state==='review'){updateUI();uiClock=0;}
      updateAudio();draw();
    }
    if(state==='racing'||(state==='review'&&playing))raf=requestAnimationFrame(frame);
  }
  const drivingKeys=['ArrowLeft','ArrowRight','KeyA','KeyD','Space','ArrowDown'];
  window.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.target.matches('input,textarea,select'))return;
    if(state==='review'&&!mode&&event.code==='Escape'){garage();return;}
    if(event.code==='KeyR'&&mode!=='help'&&mode!=='summary'&&!event.repeat){event.preventDefault();start();return;}
    if((event.code==='KeyP'||event.code==='Escape')&&!event.repeat){if(mode==='help'||mode==='warning')primaryAction();else if(['racing','paused'].includes(state))pause();event.preventDefault();return;}
    if(drivingKeys.includes(event.code)&&state==='racing'){event.preventDefault();keys.add(event.code);updateButtons();}
  });
  window.addEventListener('keyup',event=>{keys.delete(event.code);updateButtons();});
  document.querySelectorAll('[data-control]').forEach(button=>{
    button.addEventListener('pointerdown',event=>{if(state!=='racing')return;event.preventDefault();button.setPointerCapture(event.pointerId);pointers.set(event.pointerId,button.dataset.control);origins.set(event.pointerId,{x:event.clientX,y:event.clientY,steer:0,brake:0});initAudio();updateButtons();});
    button.addEventListener('pointermove',event=>{
      const drag = origins.get(event.pointerId);
      if (!drag) return;
      const lift = drag.y - event.clientY;
      if (button.dataset.control === 'drift') {
        const dx = event.clientX - drag.x;
        drag.steer = Math.sign(dx) * E.clamp((Math.abs(dx) - 7) / 42, 0, 1);
        drag.brake = E.clamp((lift - 12) / 55, 0, 1);
      } else if(lift>18)swipe.add(event.pointerId);
      else swipe.delete(event.pointerId);
      updateButtons();
    });
    const release=event=>{swipe.delete(event.pointerId);origins.delete(event.pointerId);pointers.delete(event.pointerId);updateButtons();};
    button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);button.addEventListener('contextmenu',event=>event.preventDefault());
  });
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{event=b.dataset.mode;configure();});
  $('prev').onclick=()=>{setup=(setup+3)%4;configure();};
  $('next').onclick=()=>{setup=(setup+1)%4;configure();};
  $('go').onclick=$('again').onclick=start;
  $('garage').onclick=$('exit').onclick=garage;
  $('replay').onclick=review;
  $('rate').onclick=()=>{rate=rate===1?.5:rate===.5?2:1;text('rate',rate+'×');};
  $('stop').onclick=()=>{
    if(playback>=best.time)playback=0;
    playing=!playing;lastFrame=0;updateUI();
    if(!raf)raf=requestAnimationFrame(frame);
  };
  $('seek').oninput=()=>{playing=false;playback=Math.min(best.time,Number($('seek').value));updateUI();draw();};
  document.querySelectorAll('.jumps button').forEach((b,i)=>b.onclick=()=>{
    playback=i?best.splits[i-1]:0;playing=false;updateUI();draw();
  });
  $('restart').addEventListener('click',start);$('pause').addEventListener('click',pause);$('help').addEventListener('click',help);$('primary').addEventListener('click',primaryAction);
  $('sound').addEventListener('click',()=>{soundEnabled=!soundEnabled;$('sound').setAttribute('aria-pressed',String(soundEnabled));initAudio();updateUI();updateAudio();if(soundEnabled)tone(550,.1,.03);});
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(mode==='paused'||mode==='help')primaryAction();});
  window.addEventListener('blur',()=>{clearInput();if(state==='racing')pause();if(state==='review'){playing=false;updateUI();}});
  document.addEventListener('visibilitychange',()=>{
    clearInput();lastFrame=0;accumulator=0;
    if(document.hidden){if(state==='racing')pause();if(raf)cancelAnimationFrame(raf);raf=0;audio?.context.suspend().catch(()=>{});}
    else if(!raf)raf=requestAnimationFrame(frame);
  });
  window.addEventListener('boopland:languagechange',()=>{copy();trackList();updateUI();if(mode)renderDialog();$('toast').hidden=true;toastLeft=0;});
  new ResizeObserver(resize).observe(stage);
  configure();
})();
