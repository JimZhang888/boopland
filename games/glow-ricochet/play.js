(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      boards.forEach((_,i) => {
        const best=other.best?.[i];
        if ([1,2].includes(best)) next.best[i]=Math.max(next.best[i],best);
        if(i>=regular && validTurns(i,other.turns?.[i]) &&
           ['turns','shots','angles'].every(k=>next[k][i]===before[k]?.[i])){
          next.turns[i]=other.turns[i];
          for(const name of ['shots','angles'])next[name][i]=valid(other[name]?.[i])?other[name][i]:null;
        }
        for (const field of ['shots','angles']) {
          const value=other[field]?.[i];
          if (i<regular && valid(value) && next[field][i]===before[field]?.[i]) next[field][i]=value;
        }
      });
      if (Number.isInteger(other.record) && other.record<=12) next.record=Math.max(next.record,other.record);
    }
  });
  const $=id=>document.getElementById(id),app=$('app'),board=$('board');
  const {trace,prepare,rad,clamp}=GlowPhysics;
  const {paint,logicalPos,resize}=GlowPaint;
  const tr=(key,args)=>BooplandI18n.t('glow-ricochet.'+key,args);
  const regular=GlowBoards.length;
  const relay=(i,turns=0)=>GlowPhysics.geared(GlowRelays[i-regular],turns);
  const boards=[...GlowBoards.map(prepare),...GlowRelays.map((_,j)=>relay(regular+j))];
  const validTurns=(i,v)=>i>=regular && Number.isInteger(v) && v>=0 && v<4**boards[i].crabs.length;
  const goals=new Map();
  let relayTab=false;
  const storageKey='boopland:glow-ricochet:1';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const saved={best:boards.map(()=>0),index:0,sound:true,shots:[],angles:[],turns:[],record:0};
  const valid=a=>Number.isFinite(a)&&Math.abs(a)<=80;
  let store,unavailable=false;
  try {
    store=window.BooplandFeed?.storage??localProgress;
    const data=JSON.parse(store.getItem(storageKey));
    if(data&&typeof data==='object'){
      if(Number.isInteger(data.index)&&boards[data.index])saved.index=data.index;
      saved.sound=data.sound!==false;
      if(Number.isInteger(data.record)&&data.record>=0&&data.record<=12)saved.record=data.record;
      if(Array.isArray(data.run?.ids)&&data.run.ids.length===6&&
         data.run.ids.every(n=>Number.isInteger(n)&&n!==0&&Math.abs(n)<=regular)&&
         Array.isArray(data.run.shots)&&data.run.shots.length<=6&&data.run.shots.every(valid)){
        saved.run=data.run;
        saved.inRun=data.inRun===true;
      }
      boards.forEach((_,i)=>{
        if([1,2].includes(data.best?.[i]))saved.best[i]=data.best[i];
        if(validTurns(i,data.turns?.[i]))saved.turns[i]=data.turns[i];
        if(valid(data.shots?.[i]))saved.shots[i]=data.shots[i];
        if(valid(data.angles?.[i]))saved.angles[i]=data.angles[i];
      });
    }
  } catch {unavailable=!store}
  const state={mode:'ready',drag:null,reduced:motion.matches};
  let context,portrait,tight,clock=0,dirty=true,prevTime=0,lastDraw=-10,dialogName='',hold,repeatPointer=null;
  function save(setting){
    if(state.level&&!state.run)saved.angles[saved.index]=state.degree;
    try {if(setting==='passive' && store.canCheckpoint?.(storageKey)===false)return;
      store.setItem(storageKey,JSON.stringify(saved),setting);unavailable=false;}catch{unavailable=true}
  }
  function soundOn(){
    if(!saved.sound)return;
    try{
      context??=new (window.AudioContext||window.webkitAudioContext)();
      if(context.state==='suspended')context.resume().catch(()=>{});
    }catch{}
  }
  // Short contact noises, started only from a player gesture.
  function tick(freq,end,vol=.045,d=.12) {
    if(!saved.sound||context?.state!=='running'||document.hidden)return;
    const t=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
    osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+d);
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+d);
    osc.connect(gain).connect(context.destination);osc.start(t);osc.stop(t+d);
  }
  function layout(){
    const winW=app.clientWidth,winH=app.clientHeight;
    portrait=winH>winW*1.02;
    const compact=!portrait&&winH<525;
    tight=portrait&&winH<735&&winW<620;
    app.classList.toggle('tight',tight);
    const stack=portrait||(!compact&&winW<winH*1.47);
    app.classList.toggle('stack',stack);app.classList.toggle('compact',compact);app.classList.toggle('portrait',portrait);
    const style=getComputedStyle(app);
    const width=winW-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    const height=winH-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-parseFloat(style.rowGap)-$('home').parentElement.offsetHeight;
    let bw,bh,sw;
    app.style.setProperty('--room',height+'px');
    if(stack){
      const reserved=tight?112:portrait?231:184;
      const aspect=portrait?2/3:1.5;
      bw=Math.floor(Math.min(width,(height-reserved)*aspect,portrait?700:1060));
      bw=Math.max(200,bw);
      bh=Math.round(bw/aspect);
      const gap=Math.max(2,Math.min(16,Math.floor((height-(reserved-(tight?4:13))-bh)/4)));
      app.style.setProperty('--vspace',gap+'px');
      sw=Math.max(bw,Math.min(width,portrait?470:780));
    }else{
      const side=compact?Math.max(190,Math.min(250,width*.32)):Math.max(248,Math.min(335,width*.27));
      const gap=parseFloat(getComputedStyle($('play')).columnGap);
      app.style.setProperty('--side',side+'px');
      bw=Math.floor(Math.min(1140,height*1.5,width-side-gap));
      bh=Math.floor(bw/1.5);
      sw=bw+side+gap;
    }
    app.style.setProperty('--shell',sw+'px');
    app.style.setProperty('--bw',bw+'px');app.style.setProperty('--bh',bh+'px');
    resize(portrait);refresh();
    if($('panel').open&&!document.hidden)paint(state,clock);
  }
  function setNote(key,args){
    state.note=key;state.noteArgs=args;
    const note=$('note'),text=tr(key,args);
    if(note.textContent!==text)note.textContent=text;
  }
  function chain(){
    const choices={turn:['fly','crab','hog'],catch:['crab','fly','hog'],choose:['fly','crab','hog'],twice:['crab','fly','crab'],shell:['fly','snail','hog'],pair:['fly','snail','snail'],refill:['fly','fly','hog'],finish:['fly','snail','hog']};
    const active=state.level.objects;
    const defaultChain=active.some(o=>o.kind==='snail')?['fly','snail','hog']:['fly','hog','lamp'];
    const list=state.mode==='win'?['bear','lamp','hog']:choices[state.level.tip]||defaultChain;
    $('chain').replaceChildren();
    for(const k of list){
      const icon=document.createElement('i');icon.className='sprite '+k;
      if($('chain').childElementCount){
        const arrow=document.createElement('span');
        arrow.className='arrow';arrow.textContent=state.mode==='win'?'✧':'→';$('chain').append(arrow);
      }
      $('chain').append(icon);
    }
  }
  function refresh(){
    const busy=state.mode==='flying',won=state.mode==='win',z=state.shot;
    app.dataset.state=state.mode;
    $('sound').setAttribute('aria-pressed',saved.sound);
    $('guide').setAttribute('aria-pressed',state.hint);
    const n=String(saved.index+1).padStart(2,'0');
    const small=tight||app.classList.contains('compact')&&innerWidth<680;
    app.classList.toggle('run',!!state.run);
    app.classList.toggle('gears',!!state.level.crabs);
    board.setAttribute('aria-label',tr('board')+(state.level.crabs?' · '+tr('pivot'):''));
    $('last').hidden=!state.previous;
    if(state.previous)$('last').style.setProperty('--mark','calc(10px + (100% - 20px) * '+((state.previous.degree+80)/160)+')');
    const ended=state.run&&(won||state.mode==='miss');
    $('level').textContent=state.run?(small?'✦ '+state.leg+' / 6':tr('round',{n:state.leg})+' / 6'):small?n+' / '+boards.length:tr('level',{n});
    $('lights').textContent=state.count+' / '+state.level.lamps.length;
    app.classList.toggle('collected',!!(!state.run&&saved.best[saved.index]===2||z?.events.some(e=>e.event==='star'&&e.dist<=state.distance)));
    board.classList.toggle('busy',busy||won||!!ended);
    $('go').lastElementChild.textContent=tr(won?(saved.index===boards.length-1?'levels':'next'):busy?'stop':'shoot');
    for(const id of ['aim','less','more','guide'])$(id).disabled=busy||won;
    if(state.run){
      $('runScore').textContent='✦ '+state.points+' / 12';
      if(ended)$('go').lastElementChild.textContent=tr(state.leg===6?'total':'next');
      else if(busy)$('go').lastElementChild.textContent='···';
      for(const id of ['aim','less','more'])$(id).disabled=busy||ended;
    }
    $('go').disabled=!!(state.run&&busy);
    $('go').querySelector('svg').style.display=busy?'none':'';
    $('note').textContent=tr(state.note,state.noteArgs);
    if($('chain').dataset.mode!==state.mode){
      $('chain').dataset.mode=state.mode;chain();
    }
    invalidate();
  }
  function initialNote(){
    if(state.adjust)setNote('turnNext',state.adjust);
    else if(state.hint)setNote('hint',{a:state.hintDeg});
    else if(state.mode==='miss'&&state.previous)setNote(state.previous.reason);
    else setNote(state.level.tip);
  }
  function aim(deg,manual=false){
    if(state.mode==='flying'||state.mode==='win'||(state.mode==='miss'&&state.run))return;
    if(manual&&state.mode==='miss'){
      state.mode='ready';state.shot=null;state.count=0;initialNote();refresh();
    }
    const next=clamp(Math.round(deg*2)/2);
    // A new board must always be traced, even if its starting angle matches.
    if(manual&&next===state.degree&&state.preview)return;
    state.degree=next;
    state.preview=trace(state.level,state.degree);
    $('degree').textContent=(state.degree>0?'+':'')+state.degree+'°';
    $('aim').value=state.degree;
    invalidate();
  }
  function restart(remember=true){
    cancelInput();
    state.mode='ready';state.shot=null;state.hint=false;state.adjust=null;state.count=0;
    state.distance=0;state.after=-1;initialNote();
    aim(remember?state.degree:state.level.angle);refresh();save();
  }
  // The challenge keeps an independent deck. Mirroring is a reflection in
  // paper space, including throw directions. The physical windows are equal.
  function challengeBoard(id){
    if(id>0)return boards[id-1];
    const [[x,y],items,lamps,a,tip]=GlowBoards[-id-1];
    return prepare([[x,480-y],items.map(([k,u,v,d])=>[k,u,480-v,-d]),lamps.map(([u,v])=>[u,480-v]),-a,tip]);
  }
  function points(){
    return saved.run.shots.reduce((sum,a,i)=>{
      const z=trace(challengeBoard(saved.run.ids[i]),a);
      return sum+(z.win?(z.star?2:1):0);
    },0);
  }
  function nextLeg(){
    const run=saved.run;
    if(run.shots.length===6){relayTab=false;openPanel('map');return}
    state.run=saved.inRun=true;
    state.leg=run.shots.length+1;state.points=points();
    state.level=challengeBoard(run.ids[state.leg-1]);
    state.previous=null;$('chain').dataset.mode='';
    restart(false);
  }
  function challenge(){
    if(!saved.run||saved.run.shots.length===6){
      saved.run={ids:[0,1,2,3,4,5].map(i=>(Math.random()<.5?1:-1)*(i*4+1+Math.floor(Math.random()*4))),shots:[]};
    }
    $('panel').close();nextLeg();
  }
  function start(i){
    state.run=saved.inRun=false;
    saved.index=i;
    if(i>=regular)saved.turns[i]??=0;
    state.level=i<regular?boards[i]:relay(i,saved.turns[i]);
    state.previous=valid(saved.shots[i])?trace(state.level,saved.shots[i]):null;
    state.degree=saved.angles[i]??state.level.angle;
    $('chain').dataset.mode='';
    restart(); 
  }
  // Find the centre of a broad successful interval, never a grazing hit.
  function hintAngle(level=state.level){
    let length=0,best=0,angle=0;
    for(let a=-80;a<=80;a+=.5){
      const z=trace(level,a);
      length=z.win&&z.star?length+1:0;
      if(length>best){best=length;angle=a-Math.floor(length/2)*.5}
    }
    return best?angle:null;
  }
  function updateHint(){
    state.adjust=null;
    if(!state.hint)return;
    if(!state.level.crabs){state.hintDeg=hintAngle();return}
    const i=saved.index;
    if(!goals.has(i)){
      for(let code=0;validTurns(i,code);code++){
        const angle=hintAngle(relay(i,code));
        if(angle!=null){goals.set(i,{code,angle});break}
      }
    }
    const solution=goals.get(i);
    if(!solution){state.hint=false;return}
    for(let j=0;j<state.level.crabs.length;j++){
      const k=((solution.code>>(2*j))-(saved.turns[i]>>(2*j)))&3;
      if(k){state.adjust={n:j+1,k};return}
    }
    state.hintDeg=solution.angle;
  }
  function pivot(j){
    if(!state.level.crabs?.[j]||state.drag||state.mode==='flying'||state.mode==='win')return;
    const i=saved.index;
    saved.turns[i]=GlowPhysics.quarter(saved.turns[i],j);
    state.level=relay(i,saved.turns[i]);
    state.mode='ready';state.shot=null;state.previous=null;saved.shots[i]=null;
    state.count=0;state.distance=0;state.after=-1;
    aim(state.degree);updateHint();initialNote();refresh();save();
  }
  function shoot(){
    if(state.drag||$('panel').open)return;
    if(state.run&&(state.mode==='miss'||state.mode==='win')){nextLeg();return}
    if(state.mode==='win'){
      if(saved.index===boards.length-1){relayTab=true;openPanel('map')}
      else start(saved.index+1);
      return;
    }
    if(state.mode==='flying'){if(!state.run)restart();return}
    stopRepeat();soundOn();tick(220,510,.048,.125);
    state.mode='flying';state.shot=state.preview;
    state.distance=0;state.count=0;state.after=-1;state.hold=0;state.event=0;
    if(state.run){
      // Commit on release, including navigation during the animation.
      saved.run.shots.push(state.degree);
      if(state.leg===6)saved.record=Math.max(saved.record,points());
      save();
    }
    setNote('combo',{n:0});refresh();
  }
  function respond(e){
    const k=e.event;
    if(k==='wall'){tick(270,95,.06,.08);return}
    if(k==='star'){tick(1540,1840,.047,.18);refresh();return}
    if(k==='fly'){tick(760,1340,.055,.24);setNote('lit')}
    if(k==='snail'){tick(390,820);setNote('saved')}
    if(k==='turn')tick(180,370,.07);
    if(k==='rain'){tick(360,90);setNote('rain')}
    if(k==='hog')tick(210,80,.085);
    if(!state.reduced&&['fly','crab','snail','hog','wall'].includes(k))state.hold=k==='hog'?.095:.048;
  }
  function finish(){
    const z=state.shot,i=saved.index;
    if(state.run){
      state.points=points();state.mode=z.win?'win':'miss';
      if(state.leg===6)setNote('points',{n:state.points});
      else setNote(z.win?(z.star?'gold':'combo'):z.reason,{n:state.count});
      save();refresh();return;
    }
    state.previous=z;saved.shots[i]=state.degree;
    if(z.win){
      const first=!saved.best[i];
      saved.best[i]=Math.max(saved.best[i],z.star?2:1);
      state.mode='win';
      const group=i<regular?saved.best.slice(0,regular):saved.best.slice(regular);
      const all=group.every(Boolean);
      setNote(i<regular&&group.every(b=>b===2)?'full':all&&first?'all':z.star?'gold':'win');
    }else{
      state.mode='miss';setNote(z.reason);tick(200,125,.035,.18);
    }
    save();refresh();
  }
  function update(dt){
    const z=state.shot;
    if(!z)return;
    if(state.after>=0){
      state.after+=dt;
      if(state.mode==='miss'){
        if(!state.run&&state.after>z.duration+.92){state.shot=null;state.count=0;refresh()}
        return;
      }
      if(state.mode!=='flying')return;
      const lit=[...z.arrivals.values()].filter(t=>t<=state.after).length;
      if(lit!==state.count){
        state.count=lit;setNote('combo',{n:lit});tick(835+lit*53,810+lit*47,.055,.29);refresh();
      }
      if(state.after>=z.duration+.24)finish();
      return;
    }
    if(state.hold>0){state.hold-=dt;return}
    const e=z.events[state.event];
    state.distance=Math.min(state.distance+dt*660,e?.dist??z.dist);
    if(e&&state.distance>=e.dist){respond(e);state.event++}
    if(state.distance>=z.dist&&state.event===z.events.length)state.after=0;
  }
  let frame=0,blurred=false;
  function schedule(){
    if(!blurred&&!frame&&!$('panel').open&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  function invalidate(){dirty=true;schedule()}
  function loop(ms){
    frame=0;
    if(blurred||$('panel').open||document.hidden){prevTime=0;return}
    const dt=prevTime?Math.max(0,Math.min((ms-prevTime)/1000,.05)):0;prevTime=ms;
    clock+=dt;update(dt);
    const moving=state.shot&&(state.mode==='flying'||state.after<state.shot.duration+1.8);
    if(dirty||moving||(!state.reduced&&clock-lastDraw>.047)){
      paint(state,clock);lastDraw=clock;dirty=false;
    }
    if(moving||!state.reduced)schedule();else prevTime=0;
  }
  function openPanel(name){
    cancelInput();dialogName=name;
    const body=$('inside');body.replaceChildren();
    $('heading').textContent=tr(name);
    function notice(text){const p=document.createElement('p');p.textContent=text;body.append(p)}
    if(name==='map'){
      const toggles=document.createElement('div');toggles.className='decks';
      for(const tab of [false,true]){
        const btn=document.createElement('button');btn.textContent=tr(tab?'gears':'levels');
        btn.setAttribute('aria-pressed',tab===relayTab);
        btn.onclick=()=>{relayTab=tab;openPanel('map');$('inside').querySelector('.decks [aria-pressed=true]').focus({preventScroll:true})};
        toggles.append(btn);
      }
      body.append(toggles);
      const offset=relayTab?regular:0,group=relayTab?saved.best.slice(regular):saved.best.slice(0,regular);
      if(relayTab)notice(tr('pivot'));
      const stars=group.filter(x=>x===2).length,done=group.filter(Boolean).length;
      const total=document.createElement('div');
      total.className='total';
      total.innerHTML='<i class="sprite lamp"></i>'+done+' / '+group.length+'<svg class="star earned"><use href="#award"/></svg>'+stars+' / '+group.length;
      body.append(total);
      const grid=document.createElement('div');grid.className='levels';
      for(const [n,b] of group.entries()){
        const i=n+offset;
        const btn=document.createElement('button');btn.textContent=i+1;
        btn.setAttribute('aria-label',tr('level',{n:i+1}));
        if(b)btn.className='done';
        if(b===2)btn.insertAdjacentHTML('beforeend','<svg class="star earned"><use href="#award"/></svg>');
        else if(b===1)btn.append(' ✓');
        if(i===saved.index)btn.setAttribute('aria-current','true');
        btn.onclick=()=>{$('panel').close();start(i)};
        grid.append(btn);
      }
      body.append(grid);
      if(done===group.length)notice(tr(!relayTab&&stars===done?'full':'all'));
      const runButton=document.createElement('button');
      runButton.className='runButton';
      const finished=saved.run?.shots.length===6;
      if(saved.run){
        const result=document.createElement('p');result.className='record';
        result.textContent=tr('points',{n:points()})+' · '+tr('record',{n:saved.record});
        body.append(result);
      }
      runButton.textContent='✦  '+tr(saved.run&&!finished?'resume':'run');
      runButton.onclick=challenge;body.append(runButton);
      notice(tr('rules'));body.lastChild.className='small';
      if(window.BooplandFeed||unavailable)notice(window.BooplandFeed?.saveNote??tr('temp'));
    }else{
      for(const [icon,msg] of [['bear','control'],['hog','rule'],['star','bonus'],['crab','turn'],['snail','shell'],['fly','refill']]){
        const row=document.createElement('div');row.className='row';
        row.innerHTML=icon==='star'?'<svg class="star earned"><use href="#award"/></svg>':'<i class="sprite '+icon+'"></i>';
        row.append(document.createTextNode(tr(msg)));body.append(row);
      }
      notice(tr('rain'));notice(tr('pivot'));notice(tr('keys'));
    }
    if(!$('panel').open)$('panel').showModal();
    $('panel').scrollTop=0;
  }
  function stopRepeat(){clearTimeout(hold);repeatPointer=null}
  function cancelInput(){
    stopRepeat();
    if(!state.drag)return;
    const initial=state.drag.initial;
    state.drag=null;
    aim(initial);initialNote();
  }
  function point(e){
    const pos=logicalPos(e),start=state.level.start,dx=pos.x-start.x,dy=pos.y-start.y;
    state.drag.cancel=dx<0||Math.hypot(dx,dy)<39;
    if(!state.drag.cancel)aim(Math.atan2(dy,dx)/rad,true);
    setNote(state.drag.cancel?'cancel':'release');invalidate();
  }
  board.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||state.drag||(state.run&&state.mode==='miss')||['win','flying'].includes(state.mode))return;
    if(state.level.crabs){
      const pos=logicalPos(e);
      const j=state.level.crabs.findIndex(o=>Math.hypot(pos.x-o.x,pos.y-o.y)<=53);
      if(j>=0){pivot(j);return}
    }
    soundOn();board.setPointerCapture(e.pointerId);
    state.drag={id:e.pointerId,initial:state.degree};point(e);
  };
  board.onpointermove=e=>{if(state.drag?.id===e.pointerId)point(e)};
  board.onpointerup=e=>{
    if(state.drag?.id!==e.pointerId)return;
    point(e);
    if(state.drag.cancel)cancelInput();
    else{state.drag=null;shoot()}
  };
  board.onlostpointercapture=board.onpointercancel=e=>{if(state.drag?.id===e.pointerId)cancelInput()};
  board.oncontextmenu=e=>e.preventDefault();
  $('aim').oninput=e=>{if(!state.drag)aim(+e.target.value,true);else e.target.value=state.degree};
  $('aim').onchange=save;
  for(const [id,sign] of [['less',-1],['more',1]]){
    const btn=$(id),step=()=>{if(!state.drag)aim(state.degree+sign*.5,true)};
    btn.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||repeatPointer!==null||state.drag)return;
      btn.setPointerCapture(e.pointerId);repeatPointer=e.pointerId;step();
      hold=setTimeout(function repeat(){step();hold=setTimeout(repeat,62)},365);
    };
    btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{
      if(e.pointerId!==repeatPointer)return;
      stopRepeat();save();
    };
    btn.onclick=e=>{if(!e.detail&&!state.drag){step();save()}};
  }
  $('guide').onclick=()=>{
    if(state.drag)return;
    if(state.mode==='miss'){state.shot=null;state.count=0}
    state.hint=!state.hint;
    updateHint();
    initialNote();refresh();
  };
  $('reset').onclick=()=>{if(!state.run)restart()};
  $('go').onclick=shoot;
  $('close').onclick=()=>$('panel').close();
  $('panel').onclick=e=>{if(e.target===$('panel'))$('panel').close()};
  $('map').onclick=()=>{relayTab=!!state.level.crabs;openPanel('map')};
  $('help').onclick=()=>openPanel('help');
  $('sound').onclick=()=>{
    saved.sound=!saved.sound;
    if(saved.sound){soundOn();tick(465,625)}
    else context?.suspend().catch(()=>{});
    save('sound');refresh();
  };
  window.addEventListener('keydown',e=>{
    if($('panel').open||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'){cancelInput();return}
    if(e.code==='Space'&&e.repeat){e.preventDefault();return}
    if(state.drag)return;
    if(!e.repeat&&['1','2'].includes(e.key)&&state.level.crabs){e.preventDefault();pivot(+e.key-1);return}
    const signs={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};
    if(signs[e.key]){
      e.preventDefault();
      aim(state.degree+signs[e.key]*(e.shiftKey?.5:1),true);
    }else if(!e.repeat&&e.key.toLowerCase()==='r'&&!state.run)restart();
    else if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))){
      e.preventDefault();if(!e.repeat&&state.mode!=='flying')shoot();
    }else if(e.key==='Enter'&&!e.repeat&&(e.target===board||e.target===$('aim')))shoot();
  });
  window.addEventListener('boopland:languagechange',()=>{refresh();if($('panel').open)openPanel(dialogName);layout()});
  window.addEventListener('resize',()=>{cancelInput();layout()});
  new ResizeObserver(layout).observe(app);
  $('panel').addEventListener('close',()=>{prevTime=0;invalidate()});
  motion.onchange=()=>{state.reduced=motion.matches;invalidate()};
  function visibility(e){
    if(e.type==='blur'||e.type==='focus')blurred=e.type==='blur';
    if(blurred||document.hidden){cancelInput();save('passive');context?.suspend().catch(()=>{})}
    else{prevTime=0;invalidate();if(context&&saved.sound)soundOn()}
  }
  window.addEventListener('blur',visibility);
  window.addEventListener('focus',visibility);
  window.addEventListener('pagehide',()=>save('passive'));
  document.addEventListener('visibilitychange',visibility);
  if(saved.inRun&&saved.run?.shots.length<6)nextLeg();
  else start(window.BooplandFeed?.pick(boards.length)??saved.index);
  layout();
  const ready=$('atlas').decode().then(()=>{dirty=true;paint(state,0)});
  window.BooplandLoader?.waitFor(ready);
  schedule();
})();
