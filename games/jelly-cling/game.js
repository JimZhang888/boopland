(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (key,values) => BooplandI18n.t('jelly-cling.'+key, values);
  const {levels,create,paint}=Cling;
  const buttons=[...document.querySelectorAll('[data-dir]')];
  const arrows=['↑','→','↓','←'];
  const sheet=$('sheet');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const painter=paint.createPainter($('board'),$('stage'));
  const storageKey='boopland.jelly-cling.v1';
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({ scores:{best:'min',iceBest:'min'}, levels:['runs','iceRuns'] });
  let saved, sessionOnly=false;
  try { saved=JSON.parse(tabSave.getItem(storageKey)); } catch {}
  const data={
    current: Number.isInteger(saved?.current) && levels[saved.current] ? saved.current:0,
    best:levels.map(({target},i)=>{
      const n=saved?.best?.[i];
      return Number.isSafeInteger(n) && n>=target && (i!==5||n===6)?n:null;
    }),
    runs:levels.map((_,i)=>{
      const run=saved?.runs?.[i];
      return typeof run==='string'&&/^[0-3]{0,10000}$/.test(run)?run:'';
    }),
    ice:saved?.ice===true,
    iceBest:Cling.ice.map(({target},i)=>{
      const n=saved?.iceBest?.[i];
      return Number.isSafeInteger(n)&&n>=target?n:null;
    }),
    iceRuns:levels.map((_,i)=>{
      const run=saved?.iceRuns?.[i];
      return typeof run==='string'&&/^[0-3]{0,10000}$/.test(run)?run:'';
    }),
    sound:saved?.sound!==false
  };
  const records=()=>data.ice?data.iceBest:data.best;
  const runs=()=>data.ice?data.iceRuns:data.runs;
  const maps=()=>data.ice?Cling.ice:levels;
  let idx, board, states, identities, path, solver, graph, audio, analysisTimer;
  let gesture, preview, anim, note, pendingHint=false, replay=null;
  let frame, lastPaint=0, dirty=true, hidden=document.hidden;
  const now=()=>performance.now();
  const current=()=>states[states.length-1];
  const won=()=>board.groups(current()).length===board.colors.length;
  const exhausted=()=>idx===5 && path.length>=6 && !won();
  const playable=()=>!hidden&&!sheet.open&&!replay&&!won()&&!exhausted();
  function save(setting) {
    data.current=idx;
    runs()[idx]=path;
    try {tabSave.setItem(storageKey,JSON.stringify(data),setting);sessionOnly=false;} catch {sessionOnly=true}
  }
  function listen() {
    if(!data.sound || hidden) return;
    try {
      if (!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  // A brief bubble sound per interaction.
  function pop(type) {
    if(!data.sound||!audio||hidden||audio.state!=='running')return;
    try {
      const [start,end,length,volume] = {
        move:[235,490,.085,.038], blocked:[154,85,.085,.045], stick:[340,800,.155,.064],
        win:[355,1090,.26,.068], undo:[480,220,.13,.035], tap:[410,530,.06,.025]
      }[type];
      const osc=audio.createOscillator(), amp=audio.createGain(), time=audio.currentTime;
      osc.type='sine';
      osc.frequency.setValueAtTime(start,time);
      osc.frequency.exponentialRampToValueAtTime(end,time+length*.7);
      amp.gain.setValueAtTime(.0001,time);
      amp.gain.linearRampToValueAtTime(volume,time+.007);
      amp.gain.exponentialRampToValueAtTime(.0001,time+length);
      osc.connect(amp).connect(audio.destination);osc.start();osc.stop(time+length+.02);
    } catch {}
  }
  function icon(name) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','#i-'+name);svg.setAttribute('aria-hidden','true');
    svg.append(use);return svg;
  }
  function label(btn,word) {
    btn.setAttribute('aria-label',word);btn.title=word;
  }
  function showNote(key,values={},dir=-1) {
    note={key,values,dir,until:dir>=0||key==='backtrack'?Infinity:now()+1800};
  }
  function recoverCount() {
    if(!graph)return 0;
    for (let i=path.length;i>=0;--i) {
      const {distance}=graph.get(states[i]);
      if(Number.isFinite(distance)&&(idx!==5||distance+i<=6))return path.length-i;
    }
    return 0;
  }
  function refresh() {
    const end=won(), limit=exhausted(), count=board.groups(replay?states[replay.index]:current()).length;
    const dead=graph?.get(current()).distance===Infinity;
    const back=dead||limit||note?.key==='backtrack';
    const goal=t('goal');
    $('goal').textContent=data.ice?t('skate')+'\n'+goal.split('\n').at(-1):goal;
    document.querySelector('#rules [data-i18n="rule1"]').textContent=data.ice?$('goal').textContent:t('rule1');
    $('level').textContent=(data.ice?'❄ ':'')+t('level',{n:idx+1});
    label($('levels'),t('levels')+' · '+$('level').textContent);
    $('moves').textContent=replay?replay.index:path.length;
    $('best').textContent=records()[idx]??'–';
    $('target').textContent=maps()[idx].target;
    $('controls').toggleAttribute('inert',end||!!replay);
    $('won').hidden=!end||!!replay;
    $('watch').hidden=!replay;
    $('undo').disabled=!path.length;
    $('reset').disabled=!path.length;
    $('hintText').textContent=t(back?'recover':'hint');
    $('hint').classList.toggle('recover',back);
    $('sound').querySelector('use').setAttribute('href',data.sound?'#i-volume':'#i-mute');
    label($('sound'),t(data.sound?'soundOff':'soundOn'));
    const groups=t('count',{n:count,k:board.colors.length});
    $('board').setAttribute('aria-label',groups);
    const msg=$('msg');
    let message=groups,tone='',badge='';
    if(replay) {
      const {index,playing}=replay;
      message=t('replay')+' · '+index+' / '+path.length+(index?'　'+arrows[path[index-1]]:'');
      $('seek').max=path.length;
      $('seek').value=index;
      $('prev').disabled=!index;
      $('step').disabled=index===path.length;
      label($('pause'),t(playing?'pause':'resume'));
      $('pause').querySelector('use').setAttribute('href',playing?'#i-stop':'#i-play');
    } else if(end) {
      const perfect=path.length===maps()[idx].target;
      message=t(records().every(Boolean)?'all':perfect?'perfect':'clear');
      badge=perfect?'star':'check';
      tone=perfect?'gold':'';
      $('next').textContent=t(idx===levels.length-1?'levels':'next');
    } else if(limit||dead) {message=t(limit?'limit':'stuck');tone='warning'}
    else if(note) {message=t(note.key,note.values);if(note.key==='blocked'||note.key==='backtrack')tone='warning'}
    else if(idx===5) message=t('six');
    else if(data.ice)message=groups;
    else if(!path.length&&idx<4)message=t(['first','stone','preview','brace'][idx]);
    msg.dataset.tone=tone;
    if(msg.textContent!==message||msg.dataset.badge!==badge) {
      msg.replaceChildren(...(badge?[icon(badge)]:[]),message);
      msg.dataset.badge=badge;
    }
    for(const b of buttons) {
      b.disabled=limit;
      b.classList.toggle('prompt',+b.dataset.dir===note?.dir);
    }
    invalidate();
  }

  // Let the opening frame and user input through even on the larger boards.
  function analyze() {
    if(hidden||!solver)return;
    const deadline=now()+6;
    do {
      const result=solver.next();
      if(result.done) {
        graph=result.value;solver=null;
        if(pendingHint) hint(); else refresh();
        return;
      }
    } while(now()<deadline);
    analysisTimer=setTimeout(analyze,5);
  }
  function load(i,reset=false) {
    cancelGesture();
    replay=note=anim=null;
    pendingHint=false;
    const change=i!==idx||board?.ice!==data.ice;
    idx=i;
    if(change) {
      clearTimeout(analysisTimer);
      board=create(maps()[i].rows,data.ice);graph=null;solver=board.analyze();
      analysisTimer=setTimeout(analyze,0);
    }
    states=[board.start]; identities=[Array.from(board.start,(_,i)=>i)]; path='';
    if(!reset) for(const c of runs()[i]){
      if(won()||exhausted())break;
      const trace=[];
      const to=board.step(current(),+c,undefined,trace);
      if(to===current()) break;
      remember(to,c,trace);
    }
    if(won())recordBest();
    painter.resize(board);
    paint.example($('sample'),board.colors[Math.floor(idx/6)%board.colors.length]);
    refresh();save();redraw();
  }
  function recordBest() {
    records()[idx]=Math.min(records()[idx]??Infinity,path.length);
  }
  function remember(to,d,trace) {
    const ids=[];
    trace.forEach((j,i)=>{ids[j]=identities[path.length][i]});
    identities.push(ids);
    path+=d;states.push(to);
  }
  function transition(before,after,dir,undo=false,trace=null) {
    if(!trace) {
      trace=[];
      board.step(before,dir,undefined,trace);
    }
    const source=[];
    trace.forEach((to,from)=>{source[to]=from});
    const win=board.groups(after).length===board.colors.length;
    anim={before:undo?after:before,source:undo?trace:source,dir:undo?(dir+2)%4:dir,start:now(),undo,win:!undo&&win};
    dirty=true;
  }
  function move(d) {
    if(!playable())return;
    const fromPreview=preview?.dir===d;
    cancelGesture();
    note=null;pendingHint=false;
    const before=current(), parts=board.groups(before), trace=[];
    const after=board.step(before,d,parts,trace);
    transition(before,after,d,false,trace);
    anim.fromPreview=fromPreview;
    if(before===after){showNote('blocked');pop('blocked');refresh();return}
    remember(after,d,trace);
    if(won()){recordBest();pop('win')}
    else if(board.groups(after).length<parts.length){showNote('stick');pop('stick')}
    else pop('move');
    save();refresh();
  }
  function undo(n=1) {
    if(!path||replay)return;
    cancelGesture();
    pendingHint=false;note=null;
    const after=current(), dir=+path.at(-1);
    path=path.slice(0,-n);states.length=identities.length=path.length+1;
    if(n===1)transition(current(),after,dir,true);else anim=null;
    pop('undo');refresh();save();
  }
  function hint() {
    if(replay||won())return;
    if(!graph){pendingHint=true;return}
    pendingHint=false;
    const n=recoverCount();
    if(n) {
      if(exhausted()||graph.get(current()).distance===Infinity||note?.key==='backtrack') {
        undo(n);hint();return;
      }
      showNote('backtrack',{n});
    } else {
      const {dir,distance}=graph.get(current());
      const d=arrows[dir];
      showNote('suggest',{d,n:distance},dir);
    }
    pop('tap');refresh();
  }
  function restart() {
    if(replay)return;
    load(idx,true);pop('undo');$('board').focus({preventScroll:true});
  }
  function watch(index,playing=false) {
    const from=replay?.index;
    if(index===from+1) {
      transition(states[from],states[index],+path[from]);pop(anim.win?'win':'move');
    } else if(index===from-1)transition(states[index],states[from],+path[index],true);
    else anim=null;
    replay={index,playing:playing&&index<path.length,next:now()+625};
    refresh();
  }
  function toggleWatch() {
    if(replay.index===path.length)watch(0,true);
    else {replay.playing=!replay.playing;replay.next=now()+625;refresh()}
  }
  function exitWatch(){replay=null;anim=null;refresh();$('replay').focus({preventScroll:true})}
  function drawPages() {
    const pages=$('pages');pages.replaceChildren();
    for(let p=0;p<6;p++){
      const title=document.createElement('h3');
      title.textContent=(p+1)+'　'+t('page'+p);
      const section=document.createElement('section');
      for(let i=p*6;i<p*6+6;i++) {
        const btn=document.createElement('button'), sub=document.createElement('small');
        const {target}=maps()[i], best=records()[i];
        btn.dataset.level=i+1;sub.textContent=target;
        btn.append(String(i+1),sub);
        label(btn,t('level',{n:i+1})+' · '+t('target')+' '+target+' · '+t('best')+' '+(best??'–'));
        if(best) {
          btn.className=best===target?'perfect':'done';
          btn.append(icon(best===target?'star':'check'));
        }
        if(i===idx)btn.setAttribute('aria-current','true');
        btn.onclick=()=>{sheet.close();load(i);pop('tap')};
        section.append(btn);
      }
      pages.append(title,section);
    }
    const legend=document.createElement('div');
    legend.className='legend';legend.textContent=t('legend');
    pages.append(legend);
  }
  function sheetText() {
    const pages=!$('pages').hidden;
    $('ice').hidden=!pages;
    $('ice').textContent=data.ice?t('grid'):'❄ '+t('ice');
    $('heading').textContent=t(pages?'levels':'help');
    $('saveNote').textContent=window.BooplandFeed?.saveNote||(sessionOnly?t('session'):t('progress',{n:records().filter(Boolean).length}));
    if(pages)drawPages();else paint.example($('demo'),'b');
  }
  function openSheet(pages) {
    cancelGesture();pop('tap');
    $('pages').hidden=!pages;$('rules').hidden=pages;
    sheetText();sheet.showModal();$('close').focus({preventScroll:true});
    if(pages)$('pages').querySelector('[aria-current]').scrollIntoView({block:'center'});
    else $('rules').scrollTop=0;
  }
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
  });
  sheet.onclose=()=>{if(replay)replay.next=now()+625;invalidate()};
  $('close').onclick=$('ok').onclick=()=>sheet.close();
  $('help').onclick=()=>openSheet(false);
  $('levels').onclick=()=>openSheet(true);
  $('ice').onclick=()=>{
    sheet.close();
    data.ice=!data.ice;
    load(idx);
    $('board').focus({preventScroll:true});
  };
  $('undo').onclick=()=>undo();
  $('reset').onclick=$('again').onclick=restart;
  $('hint').onclick=hint;
  $('next').onclick=()=>{
    if(idx===levels.length-1)openSheet(true);
    else {load(idx+1);pop('tap');$('board').focus({preventScroll:true})}
  };
  $('sound').onclick=()=>{
    data.sound=!data.sound;
    if(data.sound){listen();pop('tap')}
    else audio?.suspend().catch(()=>{});
    save('sound');refresh();
  };
  $('replay').onclick=()=>{watch(0,true);$('pause').focus({preventScroll:true})};
  $('seek').oninput=()=>watch(+$('seek').value);
  $('prev').onclick=()=>watch(replay.index-1);
  $('step').onclick=()=>watch(replay.index+1);
  $('pause').onclick=toggleWatch;
  $('exit').onclick=exitWatch;

  function cancelGesture() {
    gesture?.button?.classList.remove('held');
    preview=null;gesture=null;invalidate();
  }
  function previewDir(dir) {
    if(preview?.dir===dir)return;
    const trace=[];
    board.step(current(),dir,board.groups(current()),trace);
    preview={dir,trace};anim=null;invalidate();
  }
  function pointerDown(e,button) {
    if(!playable()||!e.isPrimary||e.button!==0||gesture)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,button,start:now(),dir:null};
    e.currentTarget.setPointerCapture(e.pointerId);
    if(button){button.classList.add('held');gesture.dir=+button.dataset.dir}
    schedule();
  }
  function pointerMove(e) {
    if(!gesture||e.pointerId!==gesture.id)return;
    const {x,y,button}=gesture;
    if(button) {
      const r=button.getBoundingClientRect();
      const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
      gesture.dir=inside?+button.dataset.dir:null;
      button.classList.toggle('held',inside);
    } else {
      const dx=e.clientX-x, dy=e.clientY-y;
      gesture.dir=Math.max(Math.abs(dx),Math.abs(dy))<14?null:Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
    }
    if(gesture.dir===null){preview=null;invalidate()}
    else if(now()-gesture.start>185)previewDir(gesture.dir);
    else schedule();
  }
  function pointerUp(e) {
    if(!gesture||e.pointerId!==gesture.id)return;
    pointerMove(e);
    const dir=gesture.dir;
    if(dir!==null&&playable()) move(dir);
    else cancelGesture();
  }
  for(const target of [$('stage'),...buttons]) {
    const btn=target===$('stage')?null:target;
    target.addEventListener('pointerdown',e=>pointerDown(e,btn));
    // Pointerup already moves the board. A synthesized click would hit the
    // new Next button after a win, or consume the next tap after a swipe.
    target.addEventListener('touchstart',e=>{
      // Even after the last move, a swipe must not consume the next tap.
      if(e.cancelable&&e.touches.length===1)e.preventDefault();
    },{passive:false});
    target.addEventListener('pointermove',pointerMove);
    target.addEventListener('pointerup',pointerUp);
    for(const event of ['pointercancel','lostpointercapture'])target.addEventListener(event,e=>{
      if(gesture?.id===e.pointerId)cancelGesture();
    });
    target.oncontextmenu=e=>e.preventDefault();
    if(btn)btn.addEventListener('click',e=>{if(!e.detail)move(+btn.dataset.dir)});
  }
  window.addEventListener('pointerup',listen,true);
  window.addEventListener('blur',()=>visibility(true));
  window.addEventListener('focus',()=>visibility(document.hidden));
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Enter'){e.preventDefault();return}
    if(hidden||sheet.open||e.altKey)return;
    listen();
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&(e.shiftKey||key!=='z'))return;
    if(e.repeat)return;
    if(replay) {
      if(key==='escape') exitWatch();
      else if(e.target!==$('seek')&&key==='arrowleft'&&replay.index>0)watch(replay.index-1);
      else if(e.target!==$('seek')&&key==='arrowright'&&replay.index<path.length)watch(replay.index+1);
      else if(key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggleWatch()}
      return;
    }
    const d=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'].indexOf(key);
    if(d>=0){e.preventDefault();move(d%4)}
    else if(key==='z'){e.preventDefault();undo()}
    else if(key==='r')restart();
    else if(key==='h')hint();
    else if(key==='?'||key==='f1'){e.preventDefault();openSheet(false)}
  });
  function redraw() {
    const time=now();
    const index=replay?.index ?? path.length;
    painter.render(states[index],identities[index],time,anim,preview,motion.matches);
    dirty=false;lastPaint=time;
  }
  function schedule() {
    if(!frame&&!hidden&&!sheet.open)frame=requestAnimationFrame(tick);
  }
  function invalidate() {
    dirty=true;
    schedule();
  }
  function tick() {
    frame=0;
    if(hidden||sheet.open)return;
    const time=now();
    if(note&&time>note.until){note=null;refresh()}
    if(replay?.playing&&time>=replay.next)watch(replay.index+1,true);
    if(gesture&&gesture.dir!==null&&time-gesture.start>=185)previewDir(gesture.dir);
    if(anim&&(motion.matches||time-anim.start>465)){anim=null;dirty=true}
    if(dirty||(!motion.matches&&(anim||time-lastPaint>65)))redraw();
    // With idle motion off, only a pending preview, notice or replay needs a clock.
    if(!motion.matches||replay?.playing||Number.isFinite(note?.until)||
       (gesture&&gesture.dir!==null&&!preview))schedule();
  }
  function visibility(value) {
    if(hidden===value)return;
    hidden=value;
    if(hidden) {
      cancelGesture();cancelAnimationFrame(frame);frame=0;clearTimeout(analysisTimer);
      audio?.suspend().catch(()=>{});
    } else {
      if(replay)replay.next=now()+625;
      if(solver)analysisTimer=setTimeout(analyze,0);
      if(data.sound)audio?.resume().catch(()=>{});
      anim=null;invalidate();
    }
  }
  window.addEventListener('pagehide',()=>visibility(true));
  window.addEventListener('pageshow',()=>visibility(document.hidden));
  document.addEventListener('visibilitychange',()=>visibility(document.hidden));
  window.addEventListener('boopland:languagechange',()=>{
    if(sheet.open)sheetText();refresh();
  });
  load(window.BooplandFeed?.pick(levels.length) ?? data.current);
  motion.addEventListener('change',invalidate);
  new ResizeObserver(()=>{
    painter.resize(board);
    // Resizing clears the backing store, including the still frame under Help.
    if(sheet.open&&!hidden)redraw();else invalidate();
  }).observe($('stage'));
})();
