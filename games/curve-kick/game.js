(() => {
  'use strict';
  // Leave network failures to the shared loader and its retry button.
  if(!window.CurvePitch || !window.CurveScene || !window.BooplandI18n)return;
  const E=CurvePitch, {clamp,courses}=E;
  const $=s=>document.getElementById(s);
  const canvas=$('pitch'),scene=new CurveScene(canvas);
  const t=(k,v)=>BooplandI18n.t('curve-kick.'+k,v);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const storageKey='boopland:curve-kick:1', feed=window.BooplandFeed;
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    settings:{guide:[true,false],compare:[true,false],boost:[true,false]},
    merge(next,other){
      next.best.forEach((v,i)=>{
        const n=other.best?.[i];
        if([1,2,3].includes(n))next.best[i]=Math.max(v,n);
      });
      if(Number.isInteger(other.record)&&other.record<=19)next.record=Math.max(next.record,other.record);
    }
  });
  const store=()=>feed?.storage??localProgress;
  function read(){
    try{return JSON.parse(store().getItem(storageKey))||{};}catch{return {};}
  }
  const safe=(n,lo,hi,init=lo)=>Number.isFinite(n)?clamp(n,lo,hi):init;
  function validShot(v){
    if(!v || ![v.aim,v.lift,v.power,v.spin].every(Number.isFinite))return null;
    return {aim:safe(v.aim,-8,8),lift:safe(v.lift,0,1.45),spin:safe(v.spin,-1,1),power:safe(v.power,0,1),startAt:safe(v.startAt,0,E.period)};
  }
  const raw=read();
  const best=courses.map((_,i)=>Math.floor(safe(raw.best?.[i],0,3)));
  const opt={mute:!!raw.mute,guide:raw.guide!==false,compare:raw.compare!==false};
  const settings={d:[14,28,20,'distance'],x:[-4,4,0,'offset'],wind:[-6,6,0,'wind'],n:[0,4,3,'count'],skill:[0,3,2,'keeper']};
  let practice={jump:!!raw.practice?.jump,patrol:raw.practice?.patrol===true};
  for(const [name,[min,max,init]] of Object.entries(settings)) practice[name]=Math.round(safe(raw.practice?.[name],min,max,init));
  const newDuel=()=>({turn:0,score:[0,0],shift:0,jump:false,patrol:false});
  let duel=newDuel();
  if(raw.duel){
    duel.turn=Math.floor(safe(raw.duel.turn,0,5));
    duel.shift=safe(raw.duel.shift,-2.35,2.35,0);
    duel.jump=!!raw.duel.jump;
    duel.patrol=raw.duel.patrol===true;
    duel.score=duel.score.map((_,i)=>Math.floor(safe(raw.duel.score?.[i],0,3)));
  }
  let index=feed?.pick(courses.length)??Math.floor(safe(raw.index,0,19));
  let mode=['practice','duel'].includes(raw.mode)?raw.mode:'campaign';
  const savedCup=raw.cup;
  let cup=null,record=Math.floor(safe(raw.record,0,19)),boost=false;
  if(raw.mode==='cup' && Array.isArray(savedCup?.draw) && savedCup.draw.length===5 &&
    savedCup.draw.every(n=>Number.isInteger(n)&&courses[Math.abs(n)-1]) &&
    Number.isInteger(savedCup.turn) && savedCup.turn>=0 && savedCup.turn<5 &&
    Array.isArray(savedCup.scores) && savedCup.scores.length>=savedCup.turn &&
    savedCup.scores.every(n=>Number.isInteger(n)&&n>=0&&n<=3)){
    mode='cup';cup=savedCup;
  }
  let phase='aim', modal='',course,run=null,ghost=null,preview=null,drag=null,edit=null;
  let elapsed=0,time=0,camera=0,tempo=.55,playing=false,clock=.48;
  let currentShot=null,otherShot=null,draft,focusFrom,previousEvent=0,dirty=true;
  let raf=0,then=0,drawn=0;
  function schedule(){
    if(!raf&&!document.hidden&&!modal)raf=requestAnimationFrame(frame);
  }
  function invalidate(){
    dirty=true;
    schedule();
  }
  function configure(){
    if(mode==='campaign') course=courses[index];
    if(mode==='cup') course=E.cupCourse(cup.draw[cup.turn]);
    if(mode==='practice') course={...courses[0],...practice,shift:0,kx:0};
    if(mode==='duel'){
      const round=duel.turn>>1;
      course={...courses[0],d:[19,21,23][round],x:[0,-3,3][round],wind:[0,3,-4][round],
        skill:2,kx:clamp(-duel.shift*.68,-1.36,1.36),shift:duel.shift,jump:duel.jump,patrol:duel.patrol,n:3};
    }
    dirty=true;
  }
  configure();
  currentShot=validShot(raw.shot);otherShot=validShot(raw.other);
  if(raw.phase==='result' && currentShot){
    if(course.patrol)course.startAt=currentShot.startAt;
    run=E.simulate(course,currentShot);time=run.duration;phase='result';
  }else if(mode==='duel' && raw.phase!=='aim')phase='place';
  if(cup){
    cup.scores.length=cup.turn;
    if(run)cup.scores.push(run.stars);
  }
  boost=!!raw.boost;
  if(otherShot && mode!=='duel')ghost=E.simulate({...course,startAt:otherShot.startAt},otherShot);
  function persist(setting){
    try{
      store().setItem(storageKey,JSON.stringify({...opt,best,mode,index,practice,duel,boost,record,cup:mode==='cup'?cup:null,
        phase:phase==='replay'?'result':phase==='fly'?'aim':phase,
        shot:currentShot,other:otherShot}),setting);
    }catch{/* Everything, including duel scores, remains available in memory. */}
  }
  // Short whistle-free effects. No audio context until a user gesture.
  let audio;
  function unlock(){
    if(opt.mute)return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio)audio??=new Audio();
      if(audio?.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function sound(type){
    if(!audio || opt.mute || document.hidden || audio.state!=='running')return;
    const pitch={kick:[134,43,.15,.16],wall:[114,62,.11,.13],save:[180,58,.17,.1],
      post:[1150,805,.26,.043],bar:[1290,890,.3,.049],ring:[844,1125,.16,.036],
      goal:[504,905,.245,.044],grass:[104,66,.082,.054],tap:[476,384,.065,.026]}[type];
    if(!pitch)return;
    const [from,to,dur,volume]=pitch, a=audio.currentTime;
    const o=audio.createOscillator(),gain=audio.createGain();
    o.type=['kick','wall','save','grass'].includes(type)?'triangle':'sine';
    o.frequency.setValueAtTime(from,a);o.frequency.exponentialRampToValueAtTime(to,a+dur*.77);
    gain.gain.setValueAtTime(.0001,a);gain.gain.linearRampToValueAtTime(volume,a+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,a+dur);
    o.connect(gain);gain.connect(audio.destination);o.start();o.stop(a+dur+.01);
    o.onended=()=>{o.disconnect();gain.disconnect();};
  }
  const icons={
    cup:'M6 4h12v5c0 9-12 9-12 0zM6 6H2q0 7 6 7M18 6h4q0 7-6 7M12 16v4m-5 1h10',
    levels:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    practice:'M6 18V3l13 4-13 5M3 21h8',
    duel:'M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M1.6 20v-1a6 5.5 0 0 1 12 0v1zM15 5q6 .3 4 5-1 2-4 2M17 14q5 1 5 6h-5',
    replay:'M5 7A9 9 0 1 1 3 14M4 2v6h6M10 9l5 3-5 3z',
    retry:'M5 8a9 9 0 1 1-1.5 7M4 3v6h6',
    next:'M3 12h17m-7-7 7 7-7 7',
    wind:'M2 11h16a4 4 0 1 0-4-4M2 7h6a2.5 2.5 0 1 0-2.5-2.5M3 15h12a3 3 0 1 1-3 3',
    distance:'M4 3v18M20 3v18M5 12h14m-10-4-4 4 4 4m6-8 4 4-4 4',
    ghost:'M2 19c2-6 6-5 9-9s5-6 11-6M16 1l6 3-3 6M8 20h1m5-3h1m4-4h1'
  };
  const icon=k=>icons[k]?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>':'';
  const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  function btn(act,label=t(act),cls='',symbol=act) {
    const mini=cls.includes('small');
    return '<button data-act="'+act+'" class="'+cls+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon(symbol)+(mini?'':esc(label))+'</button>';
  }
  function stars(n) {
    return '<span class="stars">'+'★'.repeat(n)+'<i>'+'☆'.repeat(3-n)+'</i></span>';
  }
  const player=id=>'P'+(id+1);
  const turn=()=>duel.turn%2;
  const keeper=()=>player(1-turn());
  const shooter=()=>player(turn());
  const points=()=>t('points',{n:E.cupPoints(cup.scores)});
  const boosted=()=>boost ? .6 : 0;
  function objective(){
    const {gates,rule}=course;
    return t(rule)+(gates.length && rule!=='gate'?' + '+t('ring'):'')+(gates.length>1?' ×'+gates.length:'');
  }
  function tip(){
    if(course.patrol&&course.n)return t('waitGap');
    if(mode==='campaign' && index===0)return t('first');
    if(mode==='campaign' && index===1)return t('dodge');
    if(course.rule==='power' && !boost)return t('charge');
    if(mode==='campaign' && index===4)return t('firstCurl');
    if(course.jump && course.n && mode!=='campaign')return t('underTip');
    return t(({over:'lob',low:'shortSwipe',under:'underTip',curl:'hook',gate:opt.guide?'hoops':'gate'})[course.rule]||(course.wind?'against':'swipe'));
  }
  function advice(){
    if(run.reason==='missRule')return tip();
    if(run.reason==='wall' && ['over','under'].includes(course.rule))return tip();
    return t(({wall:'around',save:'corner',high:'lower',bar:'lower',wide:'inside',post:'inside',
      short:'higher',missGate:opt.guide?'hoops':'gate'})[run.reason]||'swipe');
  }
  function scorecard(){
    const marks=cup.draw.map((_,i)=>{
      const n=cup.scores[i];
      const cls=n===undefined?(i===cup.turn?'now':''):n?'hit':'miss';
      return '<i class="'+cls+'">'+(n===undefined?'':n?n+(cup.scores[i-1]?1:0):'×')+'</i>';
    });
    return '<span class="marks" aria-hidden="true">'+marks.join('')+'</span>'+points();
  }
  function info(){
    const duo=mode==='duel',campaign=mode==='campaign';
    const a=$('audio'),stage=$('stage');
    a.classList.toggle('muted',opt.mute);
    a.setAttribute('aria-label',a.title=t(opt.mute?'unmute':'mute'));
    stage.textContent=campaign?String(index+1).padStart(2,'0')+' / 20':duo?t('round',{n:1+(duel.turn>>1)})+' / 3':
      mode==='cup'?t('cup')+' '+(cup.turn+1)+'/5':t('practice');
    stage.dataset.act=campaign?'levels':mode;
    stage.setAttribute('aria-label',stage.title=t(stage.dataset.act)+' · '+stage.textContent);
    if(mode==='cup')$('mission').innerHTML=scorecard();
    else $('mission').textContent=duo?(phase==='place'?t('defend',{p:keeper()}):t('attack',{p:shooter()}))+'  ·  P1 '+duel.score.join(' – ')+' P2':objective();
    const w=course.wind;
    $('conditions').innerHTML='<b>'+icon('distance')+course.d+' m</b><b>'+icon('wind')+(w?(w>0?'→ ':'← ')+Math.abs(w)+' m/s':t('calm'))+'</b>';
  }
  function meters(shot){
    const v=E.launch(course,shot), angle=Math.atan2(v.y,Math.hypot(v.x,v.z))*180/Math.PI;
    return ['<b>'+Math.round(E.len(v)*3.6)+' km/h</b>',
      t('lift')+' <b>'+angle.toFixed(1)+'°</b>',
      t('hold')+' <b>'+Math.round(shot.power*100)+'%</b>',
      t('spin')+' <b>'+(Math.abs(shot.spin)>.004?(shot.spin>0?'→':'←'):'')+Math.abs(E.spinValue(shot))+'%</b>']
      .map(s=>'<span>'+s+'</span>').join('');
  }
  function updateAim(){
    const shot=edit||preview?.shot;
    $('status').textContent=edit?t('keyshot'):drag?t(preview?'release':drag.redraw?'withdraw':'cancel'):tip();
    $('boost').setAttribute('aria-pressed',String(boost));
    $('boost').classList.toggle('prompt',course.rule==='power'&&!boost);
    $('boost').hidden=phase!=='aim'||!!drag||!!edit;
    $('compare').hidden=$('boost').hidden||!ghost;
    const warning=opt.guide && preview?.warning;
    const height=opt.guide && preview?.crossed?.y;
    $('meter').innerHTML=shot?
      (warning?'<strong>'+t(warning)+'</strong>':height?'<span>'+t('height')+' <b>'+height.toFixed(2)+' m</b></span>':'')+
      '<span>'+t('spin')+' <b>'+(shot.spin<0?'←':shot.spin>0?'→':'')+Math.abs(E.spinValue(shot))+'%</b></span>'+
      '<span>'+t('hold')+' <b>'+Math.round(shot.power*100)+'%</b></span>':
      drag?t('trace'):'';
  }
  function readyActions(){
    return btn('levels')+btn('cup')+btn('practice')+btn('duel');
  }
  function refresh(){
    invalidate();
    info();
    let actions='',msg='',stats='';
    $('time').hidden=phase!=='replay';
    $('bench').classList.toggle('aiming',phase==='aim');
    $('bench').classList.toggle('moving',phase==='fly');
    $('bench').classList.toggle('review',phase==='replay'||phase==='result');
    $('boost').hidden=$('compare').hidden=true;
    if(phase==='aim'){
      msg=tip();actions=readyActions();
      $('compare').innerHTML=ghost?btn('ghost',t('compare'),'small'+(opt.compare?' primary':'')):'';
    }else if(phase==='place'){
      msg=t('place');
      actions=btn('jump',(duel.jump?'↑ ':'— ')+t(duel.jump?'jump':'stand'))+
        btn('patrol','↔ '+t('patrol'),duel.patrol?'primary':'')+btn('confirm',t('confirm',{p:shooter()}),'primary');
    }else if(phase==='fly'){
      msg=mode==='duel'?t('attack',{p:shooter()}):objective();stats=meters(currentShot);
    }else if(phase==='result'){
      stats=run.win||mode==='duel'?meters(currentShot):advice();
      msg='<em class="'+(run.win?'won':'')+'">'+t(run.reason)+'</em>';
      if(run.win&&mode!=='duel')msg+=stars(run.stars);
      if(mode==='campaign' && run.win && best.every(Boolean))msg+=t('cleared');
      if(mode==='duel' && duel.turn===5){
        const [a,b]=duel.score;
        msg+=a===b?t('draw'):t('won',{p:player(a>b?0:1)});
      }
      actions=btn('replay');
      if(mode==='cup'){
        const chain=run.win && cup.scores[cup.turn-1]>0;
        stats=run.win?'+'+t('points',{n:run.stars})+(chain?' · '+t('combo'):''):advice();
        if(cup.turn===4){
          stats=t(run.reason)+(run.win?'　'+stats:'');
          msg=icon('cup')+'<em class="won">'+t('total',{n:E.cupPoints(cup.scores)})+'</em> · '+t('record',{n:record});
        }
        actions+=cup.turn===4?btn('levels')+btn('again',t('again'),'primary'):
          btn('continueCup',t('continueCup'),'primary','next');
      }
      else if(mode==='duel')actions+=duel.turn===5?btn('levels')+btn('again',t('again'),'primary'):btn('swap',t('swap'),'primary');
      else {
        if(mode==='practice')actions+=btn('practice');
        else if(!run.win)actions+=btn('help');
        actions+=btn('retry',t('retry'),run.win && mode==='campaign'?'':'primary');
        if(mode==='campaign' && run.win)actions+=index===19?btn('levels',t('levels'),'primary'):btn('next',t('next'),'primary');
      }
    }else if(phase==='replay'){
      stats=meters(currentShot);
      msg=t(run.reason)+' · '+time.toFixed(2)+' s';
      $('time').max=run.duration;$('time').value=time;
      actions=btn('camera',t(['front','side','above','follow'][camera]))+btn('play',t(playing?'pause':'play'))+btn('rate',tempo+'×')+btn('back',t('back'),'primary');
    }
    $('status').innerHTML=msg;
    $('meter').innerHTML=stats;
    $('actions').innerHTML=actions;
    if(phase==='place')$('actions').querySelector('[data-act=patrol]').setAttribute('aria-pressed',duel.patrol);
    if(phase==='aim')updateAim();
    if(modal)populate();
  }
  function resetPhase(newPhase){
    phase=newPhase;
    clock=.48;
    elapsed=time=0;camera=0;previousEvent=0;playing=false;
    edit=drag=preview=run=currentShot=null;
    configure();
    persist();refresh();
    canvas.focus({preventScroll:true});
  }
  function restart(){
    ghost=otherShot=null;
    boost=false;
    if(mode==='cup')cup=E.newCup();
    if(mode==='duel')duel=newDuel();
    resetPhase(mode==='duel'?'place':'aim');
  }
  function select(i){mode='campaign';index=i;restart();}
  function retry(){
    ghost=run;otherShot=currentShot;
    resetPhase('aim');
  }
  function launch(shot){
    if(phase!=='aim'||modal)return;
    unlock();
    currentShot={...shot};
    if(course.patrol)currentShot.startAt=course.startAt||0;
    run=E.simulate(course,currentShot);
    phase='fly';drag=preview=edit=null;
    sound('kick');
    previousEvent=elapsed=time=0;
    refresh();
  }
  function finish(){
    phase='result';
    if(mode==='campaign'&&run.win)best[index]=Math.max(best[index],run.stars);
    if(mode==='duel'&&run.goal)duel.score[turn()]++;
    if(mode==='cup'){
      cup.scores[cup.turn]=run.stars;
      if(cup.turn===4)record=Math.max(record,E.cupPoints(cup.scores));
    }
    persist();refresh();
  }
  function adjustWall(value){
    duel.shift=clamp(value,-2.35,2.35);
    configure();
  }
  function stopDrag(){
    if(drag && phase==='place'){persist();}
    drag=null;edit=null;preview=null;
    if(phase==='aim')updateAim();
    invalidate();
  }
  function check(name,label,value){
    return '<label><input type="checkbox" name="'+name+'" '+(value?'checked':'')+'>'+t(label)+'</label>';
  }
  function populate(){
    $('heading').textContent=t(modal);
    let actions='',content='';
    if(modal==='levels'){
      const count=best.filter(Boolean).length;
      content='<p>'+t('challenge')+'　'+count+'/20　★ '+best.reduce((a,b)=>a+b,0)+'/60</p><div class="levels">'+
        best.map((n,i)=>'<button class="tile '+(i===index&&mode==='campaign'?'current':'')+'" data-act="level" data-id="'+i+'">'+
        String(i+1).padStart(2,'0')+stars(n)+'</button>').join('')+'</div>';
      actions=btn('cup')+btn('practice')+btn('duel');
    }else if(modal==='help'){
      content='<div class="demo">'+
        ['M36 61 22 14m-5 11 5-11 10 7','M36 61Q78 32 30 14m6 11-6-11 12-2','M36 61V27m-8 9 8-9 8 9']
        .map((d,i)=>'<div><svg aria-hidden="true" viewBox="0 0 72 72"><path class="net" d="M9 30V6H63V30"/>'+
          '<path d="'+d+'"/><circle cx="36" cy="60" r="8"/></svg>'+t(['straight','bend','ground'][i])+'</div>').join('')+'</div>'+
        '<p class="note">'+(mode==='duel'?t('duelHelp'):mode==='cup'?t('cupHelp'):tip())+'</p>'+
        ['how1','how2','how3','keys'].map(k=>'<p>'+t(k)+'</p>').join('')+check('guide','guide',opt.guide)+check('compare','compare',opt.compare);
      actions=btn('close',t('resume'),'primary');
    }else if(modal==='practice'){
      content=Object.entries(settings).map(([name,[min,max,,label]])=>
        '<label>'+t(label)+'<input type="range" name="'+name+'" min="'+min+'" max="'+max+'" value="'+draft[name]+'"><output>'+draft[name]+'</output></label>').join('')+
        check('jump','jump',draft.jump)+check('patrol','patrol',draft.patrol);
      actions=btn('start',t('start'),'primary');
    }else if(modal==='cup'){
      content='<p class="note">'+t('record',{n:record})+'</p><p>'+t('cupHelp')+'</p>';
      actions=btn('start',t(mode==='cup'?'again':'start'),'primary');
    }else if(modal==='duel'){
      content='<p>'+t('duelHelp')+'</p>';
      actions=btn('start',t('start'),'primary');
    }else if(modal==='pause'){
      content='<p class="note">'+(mode==='duel'?t('duelHelp'):objective()+' · '+tip())+'</p>'+check('guide','guide',opt.guide)+check('compare','compare',opt.compare);
      actions=btn('levels')+btn('restart')+btn('close',t('resume'),'primary');
    }
    const notice=(feed??window.BooplandStorage)?.saveNote;
    if(notice && ['levels','pause'].includes(modal))content+='<p>'+esc(notice)+'</p>';
    $('inside').innerHTML=content;$('sheetActions').innerHTML=actions;
  }
  function open(name){
    if(!modal)focusFrom=document.activeElement;
    stopDrag();
    if(name==='practice')draft={...practice};
    modal=name;
    then=0;
    $('layer').hidden=false;
    document.querySelector('main').inert=true;
    document.querySelector('header').inert=true;
    populate();
    $('inside').scrollTop=0;
    $('sheet').querySelector('button').focus({preventScroll:true});
  }
  function close(){
    if(!modal)return;
    $('layer').hidden=true;modal='';
    document.querySelector('main').inert=false;
    document.querySelector('header').inert=false;
    if(focusFrom?.isConnected)focusFrom.focus({preventScroll:true});
    refresh();
  }
  $('inside').addEventListener('input',e=>{
    const target=e.target;
    const k=target.name;
    if(k==='guide'||k==='compare'){opt[k]=target.checked;persist(k);}
    else if(k==='jump'||k==='patrol')draft[k]=target.checked;
    else if(k in settings){
      draft[k]=+target.value;target.nextElementSibling.textContent=target.value;
    }
  });
  function act(action,el){
    if(['help','pause','levels','practice','duel','cup'].includes(action)){open(action);return;}
    switch(action){
      case 'close':close();break;
      case 'audio':
        opt.mute=!opt.mute;
        if(!opt.mute){unlock();sound('tap');}
        else audio?.suspend().catch(()=>{});
        persist('mute');info();break;
      case 'restart':case 'again':close();restart();break;
      case 'boost':boost=!boost;updateAim();persist('boost');invalidate();break;
      case 'level':close();select(+el.dataset.id);break;
      case 'next':select(index+1);break;
      case 'continueCup':cup.turn++;boost=false;resetPhase('aim');break;
      case 'start':
        const chosen=modal;
        if(modal==='practice')practice={...draft};
        close();mode=chosen;restart();break;
      case 'retry':retry();break;
      case 'patrol':duel.patrol=!duel.patrol;configure();persist();refresh();break;
      case 'jump':duel.jump=!duel.jump;configure();persist();refresh();break;
      case 'confirm':resetPhase('aim');break;
      case 'swap':duel.turn++;duel.patrol=duel.jump=boost=false;duel.shift=0;resetPhase('place');break;
      case 'ghost':opt.compare=!opt.compare;persist('compare');refresh();break;
      case 'replay':
        phase='replay';camera=0;playing=true;tempo=.55;time=0;refresh();break;
      case 'camera':camera=(camera+1)%4;refresh();break;
      case 'back':phase='result';camera=0;time=run.duration;playing=false;refresh();break;
      case 'play':
        if(time>=run.duration)time=0;
        playing=!playing;refresh();break;
      case 'rate':tempo=tempo===.55?.25:tempo===.25?1:.55;refresh();break;
    }
  }
  document.addEventListener('click',e=>{
    if(e.target===$('layer')){close();return;}
    const button=e.target.closest('[data-act]');
    if(!button)return;
    const a=button.dataset.act;
    if(a!=='audio'){unlock();sound('tap');}
    act(a,button);
  });
  $('time').addEventListener('input',e=>{playing=false;time=+e.target.value;refresh();});
  function aim(shot){
    preview=E.simulate(course,shot,true);
    const hit=preview.events.find(e=>['wall','bar','post'].includes(e.type));
    if(!preview.goal && hit){
      preview.block=hit;
      preview.warning=hit.type==='wall'?'blocked':hit.type;
    }else if(!preview.goal)preview.warning=preview.reason;
    else if(preview.reason==='missGate')preview.warning='missHoop';
    else if(preview.reason==='missRule'){
      preview.warning=({low:'lower',over:'higher',under:'ground',curl:'moreBend',power:'needBoost'})[course.rule];
    }
    updateAim();invalidate();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(modal || drag || e.button!==0 || !['aim','place'].includes(phase))return;
    unlock();
    e.preventDefault();
    document.activeElement?.blur();canvas.setPointerCapture(e.pointerId);
    const rect=canvas.getBoundingClientRect();
    drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,
      x:e.clientX-rect.left,y:e.clientY-rect.top,pts:[{x:0,y:0}],
      unit:scene.unit,half:scene.half,scale:scene.wallScale,shift:duel.shift};
    edit=preview=null;
    if(phase==='aim')updateAim();
    invalidate();
  });
  function move(e){
    const d=drag;
    if(!d || d.id!==e.pointerId)return;
    const x=e.clientX-d.startX,y=d.startY-e.clientY;
    if(phase==='place'){adjustWall(d.shift+x/d.scale);return;}
    if(y<Math.max(16,d.unit*.11)){
      if(preview)d.redraw=true;
      d.pts=[{x:0,y:0}];
      preview=null;invalidate();updateAim();return;
    }
    const last=d.pts.at(-1);
    if(x===last.x&&y===last.y)return;
    // Retracing a stroke lets the player redraw just the top of the curve.
    while(d.pts.at(-1).y>=y)d.pts.pop();
    d.pts.push({x,y});
    if(d.pts.length>380)d.pts=d.pts.filter((_,i)=>i%2===0||i===d.pts.length-1);
    const target=scene.targetAt(d.x+x,d.y-y);
    aim(E.aimAt(course,target.x,target.y,E.strokeSpin(d.pts,d.half),boosted()));
  }
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id)return;
    move(e);
    if(phase==='aim' && preview)launch(preview.shot);
    else stopDrag();
  });
  for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
    if(e.pointerId===drag?.id)stopDrag();
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(key==='escape'){
      e.preventDefault();
      if(e.repeat)return;
      if(modal)close();
      else if(drag||edit)stopDrag();
      else if(phase==='replay')act('back');
      else open('pause');
      return;
    }
    if(modal || drag)return;
    const button=e.target.closest('button,a,input');
    if(button && ['enter',' '].includes(key))return;
    if(e.target.tagName==='INPUT')return;
    const fire=key===' '||key==='enter';
    if(phase==='aim'){
      const deltas={
        arrowleft:['aim',-.2],arrowright:['aim',.2],arrowup:['lift',.02],arrowdown:['lift',-.02],
        q:['spin',-.1],e:['spin',.1],s:['power',-.1],w:['power',.1]
      };
      if(fire){
        e.preventDefault();if(!e.repeat)launch(edit||{...E.initial(),power:boosted()});
      }else if(deltas[key]){
        e.preventDefault();
        canvas.focus({preventScroll:true});
        edit??={...E.initial(),power:boosted()};
        const [k,delta]=deltas[key],bounds={aim:[-8,8],spin:[-1,1],lift:[0,1.45],power:[0,1]};
        edit[k]=clamp(+(edit[k]+delta).toFixed(2),...bounds[k]);
        aim(edit);
      }
    }else if(phase==='place'){
      if(key==='arrowleft'||key==='arrowright'){e.preventDefault();adjustWall(duel.shift+(key==='arrowleft'?-.16:.16));persist();}
      if(key==='arrowup'||key==='arrowdown'){e.preventDefault();duel.jump=key==='arrowup';configure();persist();refresh();}
      if(fire && !e.repeat){e.preventDefault();act('confirm');}
    }else if(fire && !e.repeat){
      e.preventDefault();
      if(phase==='replay')act('play');
      if(phase==='result'){
        if(mode==='cup')act(cup.turn===4?'again':'continueCup');
        else act(mode==='duel'?(duel.turn===5?'again':'swap'):'retry');
      }
    }
  });
  function suspend(){
    stopDrag();
    if(!modal && (phase==='fly'||phase==='replay'))open('pause');
    persist();
    audio?.suspend().catch(()=>{});
    then=0;
  }
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',suspend);
  window.addEventListener('pageshow',()=>{then=0;invalidate();});
  window.addEventListener('boopland:languagechange',refresh);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{then=0;invalidate();}});
  reduced.addEventListener?.('change',invalidate);
  function paint(){
    scene.draw({c:course,view:camera%3,follow:camera===3,t:time,run,preview,clock,reduced:reduced.matches,
      guide:opt.guide,ghost:opt.compare && (phase==='aim'||phase==='replay')?ghost:null,place:phase==='place',
      drag:phase==='aim'?drag:null,
      demo:phase==='aim' && !drag && !edit && opt.guide && mode==='campaign' && index<8 && !best[index],
      power:boosted()});
    dirty=false;
  }
  function frame(now){
    raf=0;
    if(document.hidden||modal){then=0;return;}
    const dt=then?clamp((now-then)*.001,0,.06):0;then=now;
    if(!reduced.matches)clock+=dt;
    // Freeze the wall clock on release, so every camera and reload sees
    // the same moving collision. In aiming, recalculate the actual shot.
    const moving=phase==='aim'&&course.patrol&&course.n;
    if(moving){
      course.startAt=((course.startAt||0)+dt)%E.period;
      if(now-drawn>30){
        if(preview)aim(preview.shot);
        dirty=true;
      }
    }
    if(phase==='fly'){
      elapsed+=dt;
      time=Math.min(run.duration,elapsed*.82);
      while(previousEvent<run.events.length && run.events[previousEvent].t<=time){
        sound(run.events[previousEvent++].type);
      }
      if(time>=run.duration)finish();
      dirty=true;
    }else if(phase==='replay' && playing){
      time=Math.min(run.duration,time+dt*tempo);
      $('time').value=time;
      if(time>=run.duration){playing=false;refresh();}
      else if(Math.round(now/95)!==Math.round((now-dt*1000)/95))$('status').textContent=t(run.reason)+' · '+time.toFixed(2)+' s';
      dirty=true;
    }
    if(!reduced.matches && now-drawn>75 && ['aim','place'].includes(phase))dirty=true;
    if(dirty){paint();drawn=now;}
    const active=phase==='fly'||(phase==='replay'&&playing);
    if(moving||active||(!reduced.matches&&(phase==='aim'||phase==='place')))schedule();
    else then=0;
  }
  let layout='';
  new ResizeObserver(()=>{
    const viewport=innerWidth+'x'+innerHeight;
    if(layout && layout!==viewport && drag)stopDrag();
    layout=viewport;
    if(modal&&!document.hidden)paint();else invalidate();
  }).observe(canvas);
  refresh();paint();
})();
