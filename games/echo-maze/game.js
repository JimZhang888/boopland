(() => {
  'use strict';
  const $=id=>document.getElementById(id), M=EchoMaze;
  const t=(key,values)=>BooplandI18n.t('echo-maze.'+key,values);
  const chart=new CaveChart($('map'),paint);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sheet=$('sheet'), cards=[...document.querySelectorAll('.tickets i')];
  const book=EchoBook(), prefs=book.data;
  let game=book.resume(window.BooplandFeed?.pick(60) ?? prefs.level), solution, review, comparing=false, playing=0;
  let message='ready', lit=0, muted=prefs.muted, audioContext, voices=[];
  let aiming;
  let bump, flight, pauseTime=null, view='', tab=0, lastKey=-Infinity, frame=0, timer=0;
  const points=['n','ne','e','se','s','sw','w','nw'];
  const cardinal={up:'n',right:'e',down:'s',left:'w'};
  const keyDirections={ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',ArrowLeft:'left',w:'up',a:'left',s:'down',d:'right'};
  $('map').tabIndex=0;
  function roomName(level=game.level) {
    if(typeof level==='string') return t('daily');
    if(level>=60) return t('zone'+Math.floor((level-60)/6))+' · '+(level%6+1);
    if(level<6) return t('room'+(level+1));
    return t('region'+(Math.floor(level/6)+1),{n:level%6+1});
  }
  function num(n) {return String(n).padStart(2,'0');}
  function steps(n) {return t(n===1?'oneStep':'steps',{n});}
  function hasFlag(g) {return g.marks.some(p=>!M.distance(p,g.player));}
  function label(el,str) {el.setAttribute('aria-label',str);el.title=str;}
  function focusMap() {$('map').focus({preventScroll:true});}
  function setText(el,str) {if(el.textContent!==str) el.textContent=str;}
  function ended() {return game.lost || game.won;}
  // Draw a small printed waveform on each unused echo ticket.
  for (const card of cards) {
    card.innerHTML = '<svg viewBox="0 0 80 24" fill="none" aria-hidden="true"><path class="wave" d="M2 12h12l3-2 3 4 4-8 4 12 4-15 4 19 4-14 4 8 3-6 4 3 4-2 4 1h19" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path class="flat" d="M3 12h73" stroke="currentColor" stroke-dasharray="3 3"/></svg>';
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  for (let i=0;i<60;i++) {
    const tick = document.createElementNS(svgNS,'path');
    tick.setAttribute('d','M50 10v'+(i%5 ? 2.4 : 5.4));
    tick.setAttribute('transform','rotate('+i*6+' 50 50)');
    tick.setAttribute('stroke',i%5 ? '#a8a390' : '#666957');
    $('ticks').append(tick);
  }



  function idleMessage() {
    return game.charges || game.items.length || game.portals.length ? 'ready' : 'empty';
  }
  function ruleText(g) {
    if(g.mask===g.all && g.items.length) return t('opened');
    if(M.pending(g,'+').length) return t('rule2');
    if(M.pending(g,'*').length) return t('rule0');
    return t(g.portals.length?'rule1':'ready');
  }
  function sync() {
    const g=review || game, k=g.level, daily=typeof k==='string';
    const dx=g.exit.x-g.player.x,dy=g.exit.y-g.player.y,angle=Math.atan2(dx,-dy)*180/Math.PI;
    const heading=t(!dx && !dy?'here':points[(Math.round(angle/45)+8)%8]);
    setText($('room'),roomName());
    setText($('folio'),daily?k:k<60?num(k+1)+' / 60':num(k-59)+' / 18');
    $('progress').max=k<60?60:18;
    $('progress').value=daily?0:k<60?k+1:k-59;
    const tasks=[];
    for(const [v,symbol] of [['*','✦'],['+','◇']]) {
      const total=g.items.filter(a=>a.v===v).length;
      if(total) tasks.push(symbol+' '+(total-M.pending(g,v).length)+'/'+total);
    }
    if(g.portals.length) tasks.push('◎');
    setText($('tasks'),tasks.join('  '));
    $('tasks').title=rules(g).join(' ');
    $('progress').hidden=!!tasks.length || daily;
    setText($('direction'),heading);
    $('needle').setAttribute('transform','rotate('+angle+' 50 50)');
    setText($('count'),g.charges+' / 3');
    label($('ping'),t('ping')+' · '+t('beamTip'));
    cards.forEach((card,i)=>card.classList.toggle('spent',i>=g.charges));
    setText($('steps'),steps(g.steps));
    $('ping').setAttribute('aria-disabled',String(!g.charges || !!g.pulse || ended()));
    label($('audio'),t(muted?'unmute':'mute'));
    $('audio').querySelector('use').setAttribute('href',muted?'#mute':'#sound');
    document.body.classList.toggle('aided',prefs.aid);
    $('aid').setAttribute('aria-pressed',prefs.aid);
    const open=Object.keys(cardinal).filter(dir=>M.neighbor(g,g.player,dir)).map(dir=>t(cardinal[dir]));
    $('map').setAttribute('aria-label',t('mapLabel',{room:roomName(),dir:heading,open:open.join(' · ')})+' '+tasks.join(' '));
    const note=message==='ready'?ruleText(g):t(message,{n:lit});
    setText($('notice'),note);
    $('notice').classList.toggle('alert',['wallHit','locked','miss'].includes(message));
    const flag=t(hasFlag(g)?'undoMark':'mark');
    $('mark').setAttribute('aria-pressed',hasFlag(g));
    $('mark').querySelector('span').textContent=flag;
    label($('mark'),flag+' (M)');
    $('mark').disabled=!!review;
    $('review').setAttribute('aria-pressed',!!review);
    document.querySelector('.controls').hidden=!!review;
    $('track').hidden=!review;
    if(review) {
      setText($('track-title'),t(comparing?'optimal':'review'));
      setText($('position'),$('slider').value+' / '+$('slider').max);
      setText($('compare'),t(comparing?'review':'optimal'));
      $('compare').hidden=!game.won;
      label($('play'),t(playing?'pause':'review'));
      setText($('play'),playing?'Ⅱ':'▶');
      label($('prev'),t('review')+' −1');
      label($('forward'),t('review')+' +1');
    }
    if(view) updateSheet();
  }
  function stopDrawing() {
    cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=0;
  }
  function paint() {
    stopDrawing();
    const now=pauseTime??performance.now();
    const age=game.pulse?Math.max(0,now-game.pulse.time):0;
    if(game.pulse && age>=M.duration) {
      game.pulse=null;
      if(['listening','beamed','lit','miss'].includes(message)) message=idleMessage();
      sync();
    }
    if(bump && now>=bump.until) bump=null;
    if(flight && now>=flight.until) flight=null;
    const still=muted || reduced.matches || prefs.aid;
    $('meter').style.width=!review && game.pulse?100*(1-age/M.duration)+'%':'0';
    chart.draw(review || game,review?0:age,still,review?null:bump,{
      walk,aim:review?null:aiming?.dir,aid:prefs.aid,review:!!review,reveal:!!review && game.won,optimal:comparing,
      flight:!reduced.matches && !review && flight?{...flight,t:1-(flight.until-now)/155}:null
    });
    if(pauseTime!==null) return;
    if((game.pulse && !still) || (flight && !reduced.matches)) frame=requestAnimationFrame(paint);
    else if(game.pulse || bump) timer=setTimeout(paint,Math.ceil(Math.min(
      game.pulse?Math.min(100,M.duration-age):Infinity,bump?bump.until-now:Infinity))+1);
  }
  function silence() {
    for(const osc of voices) { try { osc.stop(); } catch {} }
    voices=[];
  }

  function playEcho() {
    if(muted || document.hidden) return;
    try {
      const Context=window.AudioContext || window.webkitAudioContext;
      if(!Context) return;
      audioContext ??= new Context();
      if(audioContext.state==='suspended') audioContext.resume().catch(()=>{});
      silence();
      [0,.15,.32].forEach((delay,i)=>{
        const osc=audioContext.createOscillator(), gain=audioContext.createGain();
        const start=audioContext.currentTime+delay, end=start+.16;
        osc.type='sine'; osc.frequency.setValueAtTime(940,start); osc.frequency.exponentialRampToValueAtTime(580,end);
        gain.gain.setValueAtTime(.0001,start); gain.gain.exponentialRampToValueAtTime(.10/(i+1),start+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,end);
        osc.connect(gain);gain.connect(audioContext.destination);
        osc.onended=()=>{osc.disconnect();gain.disconnect();voices=voices.filter(v=>v!==osc);};
        voices.push(osc);osc.start(start);osc.stop(end+.01);
      });
    } catch { /* The chart carries the complete echo when audio is unavailable. */ }
  }



  function pauseIfNeeded() {
    const paused=document.hidden || sheet.open || review;
    const now=performance.now();
    if(paused) aiming=null;
    if(paused && pauseTime===null) {
      pauseTime=now;stopDrawing();silence();
    } else if(!paused && pauseTime!==null) {
      const elapsed=now-pauseTime;
      if(game.pulse) game.pulse.time+=elapsed;
      if(bump) bump.until+=elapsed;
      if(flight) flight.until+=elapsed;
      pauseTime=null;paint();
    }
  }
  function node(parent,tag,str='',cls='') {
    const el=document.createElement(tag);
    el.textContent=str;el.className=cls;parent.append(el);return el;
  }
  function button(parent,str,fn) {
    const el=node(parent,'button',str);el.onclick=fn;return el;
  }
  function rules(g) {
    const lines=[];
    if(g.items.some(a=>a.v==='*')) lines.push('✦  '+t('rule0'));
    if(g.portals.length) lines.push('◎  '+t('rule1'));
    if(g.items.some(a=>a.v==='+')) lines.push('◇  '+t('rule2'));
    return lines;
  }
  function select(level) {
    if(level===game.level && !ended()) dismiss();
    else restart(level,true);
  }
  function atlas(body) {
    const tabs=$('tabs');
    ['classic','quests','daily'].forEach((key,i)=>{
      const b=button(tabs,t(key),()=>{
        tab=i;updateSheet();document.querySelector('.sheet-content').scrollTop=0;
        tabs.children[i].focus({preventScroll:true});
      });
      b.setAttribute('aria-pressed',i===tab);
    });
    if(tab===2) {
      const day=echoDate(), info=prefs.best[day];
      node(body,'b',day);
      for(const line of rules(M.start(day))) node(body,'p',line);
      if(info) node(body,'b',t('best')+' · '+steps(info.steps)+(info.gold?' ★':''));
      button($('extra'),t('daily')+' →',()=>select(day)).id='today';
      return;
    }
    node(body,'p',t('stamp'),'note');
    for(let group=0;group<(tab?3:10);group++) {
      const start=(tab?60:0)+group*6;
      const title=tab?t('zone'+group):t('region'+(group+1),{n:''}).replace(/\s*·\s*$/,'');
      const levels=Array.from({length:6},(_,i)=>start+i);
      node(body,'h3',title+'   ·   '+levels.filter(book.done).length+' / 6','group');
      if(tab) node(body,'p',t('rule'+group),'note');
      const grid=node(body,'div','','levels');
      for(const k of levels) {
        const info=prefs.best[k];
        const b=button(grid,num(k+1-tab*60),()=>select(k));
        b.dataset.level=k;
        b.classList.toggle('current',game.level===k);
        const badge=prefs.runs[k]?'⚑':info?.gold?'★':book.done(k)?'✓':'';
        node(b,'span',badge);
        label(b,roomName(k)+' '+badge+(info?' · '+t('best')+' '+steps(info.steps):''));
      }
    }
  }
  function updateSheet() {
    const body=$('sheet-body'),extra=$('extra'),last=game.level===59 || game.level===77;
    sheet.dataset.view=view;
    $('tabs').replaceChildren();extra.replaceChildren();body.replaceChildren();
    const title=view==='win'?(last?'finished':'cleared'):view==='loss'?'failed':view;
    setText($('sheet-title'),t(title));
    let action='ok';
    if(view==='atlas') {
      atlas(body);action='back';
    } else if(view==='help') {
      body.append(document.querySelector('.plate .legends').cloneNode(true));
      node(body,'p',t('instructions'));
      node(body,'p',t('beamTip'));
      for(const line of rules(game)) node(body,'b',line);
      node(body,'p',t('guide'));
      node(body,'p',t('hint')+' · '+t('aidOn'));
      node(body,'p',t('stamp'),'note');
    } else if(view==='pause') {
      node(body,'b',roomName()+' · '+steps(game.steps));
      for(const line of rules(game)) node(body,'p',line);
      if(!book.writable) node(body,'p',t('memory'));
      button(extra,t('restart'),()=>restart(game.level));
      button(extra,t('atlas'),()=>openSheet('atlas'));
    } else {
      const daily=typeof game.level==='string';
      if(game.won) {
        node(body,'p',t('summary',{room:daily?game.level:roomName(),steps:game.steps,used:3-game.charges}));
        const best=prefs.best[game.level];
        node(body,'b',(game.steps===solution.steps?'★ ':'')+t('optimal')+' · '+steps(solution.steps));
        node(body,'p',t('best')+' · '+steps(best.steps)+'   /   '+t('ping')+' × '+best.used,'note');
      } else node(body,'p',t('loss',{n:M.pending(game,'+').length}));
      if(!book.writable) node(body,'p',t('memory'));
      button(extra,t('review'),()=>enterReview()).id='result-review';
      if(game.won) button(extra,t('retry'),()=>restart(game.level)).id='retry-game';
      if(!daily || game.lost) button(extra,t('atlas'),()=>openSheet('atlas'));
      action=game.lost?'retry':daily?'atlas':last?'newTrip':'next';
    }
    setText($('proceed'),t(action));
  }
  function openSheet(kind,selection) {
    stopWalk();stopPlay();view=kind;
    if(kind==='atlas') tab=selection??(typeof game.level==='string'?2:game.level>=60?1:0);
    updateSheet();if(!sheet.open) sheet.showModal();pauseIfNeeded();
    document.querySelector('.sheet-content').scrollTop=0;
    $('proceed').focus({preventScroll:true});
    if(view==='atlas') document.querySelector('.levels .current')?.scrollIntoView({block:'nearest'});
  }
  function closeSheet() {view='';sheet.close();pauseIfNeeded();}
  function dismiss() {
    if(ended() && !review) return openSheet(game.won?'win':'loss');
    closeSheet();
    // Keep native dialog focus restoration when a toolbar button opened the sheet.
    if(!document.activeElement?.matches("button, a, input, canvas")) focusMap();
  }
  function restart(level,resume=false) {
    stopWalk();stopPlay();review=solution=null;comparing=false;
    aiming=null;game=resume?book.resume(level):M.start(level);
    flight=bump=null;lastKey=-Infinity;message=resume?'ready':'again';
    silence();closeSheet();book.save(game);sync();paint();focusMap();
  }
  function commit() {
    if(game.won) solution=M.solve(game);
    book.save(game,solution);sync();paint();
    if(ended()) openSheet(game.won?'win':'loss');
  }
  function blocked() {return sheet.open || document.hidden || review || ended();}
  let walk=[],walkTimer;
  function stopWalk() {
    clearTimeout(walkTimer);
    if(walk.length) {walk=[];paint();}
  }
  function walkStep() {
    if(blocked()||!walk.length) return stopWalk();
    const step=walk.shift();
    move(step.dir,true);
    if(walk.length&&!blocked()) walkTimer=setTimeout(walkStep,165);
  }
  function move(dir,walking=false) {
    if(!walking) stopWalk();
    if(blocked()) return;
    const from=game.player,result=M.move(game,dir),now=performance.now();
    bump=flight=null;
    if(result==='wall') {
      const [dx,dy]=M.directions[dir];
      bump={x:game.player.x+dx,y:game.player.y+dy,until:now+440};
      message='wallHit';sync();paint();return;
    }
    if(!ended()) flight={from,dir,warp:result==='warp',until:now+155};
    message=['warp','locked','caught'].includes(result)?result:game.pulse?'listening':idleMessage();
    if(game.mask===game.all && result==='caught') message='opened';
    commit();
  }
  function ping(dir) {
    aiming=null;stopWalk();
    if(blocked()) return;
    const remaining=M.pending(game,'+').length;
    if(!M.emit(game,performance.now(),dir)) {
      if(!game.charges && !game.pulse) message='empty';
      sync();paint();return;
    }
    lit=remaining-M.pending(game,'+').length;
    message=remaining?(lit?'lit':'miss'):dir?'beamed':'listening';
    playEcho();commit();
  }
  function mark() {
    stopWalk();
    if(blocked()) return;
    M.mark(game);message=hasFlag(game)?'marked':'removed';commit();
  }
  function stopPlay() {clearInterval(playing);playing=0;}
  function seek(at) {
    const log=(comparing?solution:game).log;
    const slider=$('slider');slider.max=log.length;slider.value=at;
    if(+slider.value===log.length) stopPlay();
    review=M.replay(game.level,log.slice(0,+slider.value));
    sync();paint();
  }
  function enterReview() {
    if(review) return leaveReview();
    stopWalk();review=game;comparing=false;closeSheet();pauseIfNeeded();
    seek(game.log.length);$('slider').focus({preventScroll:true});
  }
  function leaveReview() {
    stopPlay();review=null;comparing=false;
    sync();if(ended()) openSheet(game.won?'win':'loss');
    else {pauseIfNeeded();focusMap();}
    paint();
  }
  $('slider').oninput=()=>{stopPlay();seek(+$('slider').value);};
  $('prev').onclick=()=>{stopPlay();seek(+$('slider').value-1);};
  $('forward').onclick=()=>{stopPlay();seek(+$('slider').value+1);};
  $('play').onclick=()=>{
    if(playing) stopPlay();
    else if(+$('slider').max) {
      if($('slider').value===$('slider').max) seek(0);
      playing=setInterval(()=>seek(+$('slider').value+1),270);
    }
    sync();
  };
  $('compare').onclick=()=>{
    stopPlay();comparing=!comparing;seek((comparing?solution:game).log.length);
  };
  $('close-track').onclick=leaveReview;
  $('proceed').onclick=()=>{
    if(view==='loss') restart(game.level);
    else if(view!=='win') dismiss();
    else if(typeof game.level==='string') openSheet('atlas',2);
    else restart(game.level===59?0:game.level===77?60:game.level+1,true);
  };
  sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  $('atlas').onclick=()=>openSheet('atlas');
  $('daily').onclick=()=>openSheet('atlas',2);
  $('pause').onclick=()=>openSheet('pause');
  $('help-button').onclick=()=>openSheet('help');
  $('review').onclick=enterReview;
  $('restart').onclick=()=>restart(game.level);
  $('mark').onclick=()=>{mark();focusMap();};
  $('audio').onclick=()=>{
    prefs.muted=muted=!muted;if(muted) silence();book.save(game,solution,'muted');sync();paint();focusMap();
  };
  $('aid').onclick=()=>{
    prefs.aid=!prefs.aid;message=prefs.aid?'aidOn':'ready';book.save(game,solution,'aid');sync();paint();focusMap();
  };
  function fire(dir){
    ping(dir);if(!sheet.open)focusMap();
  }
  const horn=$('ping');
  horn.onclick=e=>{if(!e.detail)fire();};
  horn.onpointerdown=e=>{
    if(e.button || !e.isPrimary || blocked())return;
    stopWalk();
    aiming={id:e.pointerId,x:e.clientX,y:e.clientY};
    horn.setPointerCapture(e.pointerId);
  };
  horn.onpointermove=e=>{
    if(aiming?.id!==e.pointerId || blocked())return;
    const dx=e.clientX-aiming.x,dy=e.clientY-aiming.y;
    const dir=Math.max(Math.abs(dx),Math.abs(dy))<16?undefined:
      Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
    if(dir===aiming.dir)return;
    aiming.dir=dir;
    aiming.moved=true;
    if(!game.pulse && game.charges)paint();
  };
  horn.onpointerup=e=>{
    if(aiming?.id!==e.pointerId)return;
    horn.onpointermove(e);
    const {dir,moved}=aiming;
    aiming=null;
    if(!dir && moved)paint();else fire(dir);
  };
  horn.onpointercancel=horn.onlostpointercapture=e=>{
    if(aiming?.id===e.pointerId){aiming=null;paint();}
  };

  let pointer;
  $('map').onpointerdown=e=>{
    if(e.button || !e.isPrimary || blocked()) return;
    stopWalk();pointer=e;$('map').setPointerCapture(e.pointerId);
  };
  $('map').onpointercancel=$('map').onlostpointercapture=e=>{
    if(pointer?.pointerId===e.pointerId) pointer=null;
  };
  $('map').onpointerup=e=>{
    if(pointer?.pointerId!==e.pointerId) return;
    const dx=e.clientX-pointer.clientX,dy=e.clientY-pointer.clientY;
    pointer=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))>=15) {
      move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
    } else {
      const box=$('map').getBoundingClientRect();
      const x=Math.floor(((e.clientX-box.left)*chart.w/box.width-chart.x)/chart.cell);
      const y=Math.floor(((e.clientY-box.top)*chart.h/box.height-chart.y)/chart.cell);
      const dx=x-game.player.x,dy=y-game.player.y;
      if(Math.abs(dx)+Math.abs(dy)===1) return move(dx?(dx>0?'right':'left'):(dy>0?'down':'up'));
      if(blocked()||(!dx&&!dy)) return;
      walk=M.walkPath(game,{x,y},chart.reach);
      walkStep();
    }
  };
  document.addEventListener('keydown',e=>{
    if(document.hidden || e.altKey || e.metaKey || e.ctrlKey) return;
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(sheet.open) {
      if(!e.repeat && key==='p' && view==='pause') dismiss();
      return;
    }
    if(key==='Escape') e.preventDefault();
    if(!e.repeat && (key==='t' || (key==='Escape' && review))) return enterReview();
    if(!e.repeat && (key==='p' || key==='Escape')) return openSheet('pause');
    if(review) return;
    if(Object.hasOwn(keyDirections,key)) {
      e.preventDefault();
      if(e.shiftKey){if(!e.repeat)ping(keyDirections[key]);return;}
      if(e.repeat && performance.now()-lastKey<95) return;
      lastKey=performance.now();move(keyDirections[key]);
    } else if(e.code==='Space' && (!e.target.closest('a,button') || e.target.id==='ping')) {
      e.preventDefault();if(!e.repeat) ping();
    } else if(!e.repeat && key==='r') restart(game.level);
    else if(!e.repeat && key==='m') mark();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {stopWalk();stopPlay();pointer=null;}
    pauseIfNeeded();if(review) sync();
  });
  window.addEventListener('blur',stopWalk);
  window.addEventListener('pagehide',()=>{stopWalk();stopPlay();silence();stopDrawing();});
  window.addEventListener('pageshow',()=>{pauseIfNeeded();paint();});
  window.BooplandDay?.onChange(()=>{
    if(!sheet.open||view!=='atlas'||tab!==2)return;
    const choices=()=>document.querySelectorAll('#sheet button');
    const focus=[...choices()].indexOf(document.activeElement);
    updateSheet();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',()=>{sync();paint();});
  reduced.addEventListener('change',paint);
  new ResizeObserver(paint).observe($('map'));
  sync();paint();
})();
