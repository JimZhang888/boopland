(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {art} = SilkLeaf;
  const levels = SilkLeaf.levels.concat(SilkLeaf.twins);
  const t=(key,args)=>BooplandI18n.t('silkworm-leaf.'+key,args);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const view=art.render($('board'));
  document.body.style.setProperty('--paper-grain','url('+art.texture.toDataURL()+')');
  const feed=window.BooplandFeed;
  const saveKey='boopland.silkworm-leaf.v1';
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    levels:['logs'],
    merge(next, other) {
      const solved = Array.isArray(other.done) ? other.done.filter(indexOk) : [];
      next.done = [...new Set([...solved, ...next.done])];
    }
  });
  let data={},temporary=false;
  try {data=JSON.parse(tabSave.getItem(saveKey))||{};}catch{data={};}
  const indexOk=i=>Number.isInteger(i)&&i>=0&&i<levels.length;
  const completed=new Set(Array.isArray(data.done)?data.done.filter(indexOk):[]);
  let no=feed?.pick(SilkLeaf.levels.length)??(indexOk(data.no)?data.no:0);
  let sound=data.sound!==false,testing=data.testing===true;
  const logs=levels.map((l,i)=>{
    let state=l.start;
    const log=[];
    const saved=data.logs?.[i];
    if(Array.isArray(saved))for(const j of saved.slice(0,l.limit)){
      if(!Number.isInteger(j)||l.outcome(state,log.length)!=='play'||state[j]!=='g')break;
      state=l.bite(state,j).next; log.push(j);
    }
    return log;
  });
  function save(setting){
    try{
      tabSave.setItem(saveKey,JSON.stringify({no,sound,testing,done:[...completed],logs}),setting);
      temporary=false;
    }catch{ temporary=true; }
  }
  // A short filtered rustle for the bite and a rounded pop for swallowing.
  let ac;
  function cue(pop=false){
    if(!sound||document.hidden)return;
    try{
      if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const start=ac.currentTime,env=ac.createGain();
      env.connect(ac.destination);
      env.gain.setValueAtTime(.0001,start);
      env.gain.linearRampToValueAtTime(pop ? .1 : .17,start+.009);
      env.gain.exponentialRampToValueAtTime(.0001,start+.165);
      if(pop){
        const a=ac.createOscillator();a.frequency.value=300;
        a.frequency.exponentialRampToValueAtTime(780,start+.09);
        a.connect(env);a.start();a.stop(start+.16);
      }else{
        const length=Math.floor(ac.sampleRate*.16);
        const a=ac.createBufferSource(),buf=ac.createBuffer(1,length,ac.sampleRate);
        const v=buf.getChannelData(0);
        for(let k=0;k<length;k++) v[k]=(Math.random()*2-1)*(.36+.64*Math.sin(k*.0019)**8);
        const filter=ac.createBiquadFilter();filter.type='highpass';filter.frequency.value=1100;
        a.buffer=buf;a.connect(filter);filter.connect(env);a.start();
      }
    }catch { /* Silence is also playable. */ }
  }
  const scene=$('board').parentElement;
  let l,state,history,spots,anim,timer=0,lastTime=0,ending=1,frame=0,notice;
  let selected=-1,hover=-1,focus=-1,clue=-1,trail=null,pointer=null,keyboard=false;
  let lastDraw=-1;
  const used=()=>logs[no].length;
  const result=()=>l.outcome(state,used());
  const modal=()=>$('picker').open||$('guide').open;
  const active=()=>!anim&&!modal()&&result()==='play';
  function resetPointers(){
    selected=hover=focus=clue=-1;
    pointer=trail=notice=null;
    keyboard=false;
    scene.style.cursor='';
  }
  function openLevel(index,replay=false) {
    no=index;l=levels[no];state=l.start;history=[];anim=null;ending=1;
    if(replay)logs[no]=[];
    for(const i of logs[no]){
      history.push(state);
      state=l.bite(state,i).next;
    }
    if(result()==='won')completed.add(no);
    resetPointers();
    spots=view.init(l,state);
    save();mount();refresh();
  }
  function turn(i) {
    if(!active()||state[i]!=='g')return;
    const move=l.bite(state,i);
    history.push(state);
    state=move.next;
    logs[no].push(i);
    const fromKeys=keyboard;
    resetPointers();
    if(fromKeys) {focus=i;keyboard=true;}
    if(result()==='won') completed.add(no);
    const duration=motion.matches?140:move.falling.length?move.fed&&!move.lost?1060:760:330;
    anim={...move,index:i,elapsed:0,duration};
    cue();save();view.update(state,move);mount();refresh();
  }
  function settle(){
    const fed=anim.fed;
    anim=null;
    if(result()==='won')ending=0;
    if(result()==='play')notice=[fed?'bite':'stuck'];
    refresh();
    if(keyboard){
      focus=nearest(focus);
      if(result()==='play'&&focus>=0) focusCell(focus);
      else $(result()==='won'?'next':'undo').focus({preventScroll:true});
    }
  }
  function undo() {
    if(!used())return;
    anim=null;
    state=history.pop();logs[no].pop();
    resetPointers();notice=['undoOk'];
    view.update(state);save();mount();refresh();
  }
  function restart(){
    openLevel(no,true);notice=['newLeaf'];refresh();
  }
  function visitLevel(index){
    // A completed level may already have a new attempt in progress.
    openLevel(index,completed.has(index)&&logs[index].length===levels[index].limit);
  }
  function nextLevel(){
    if(anim||result()!=='won')return;
    if(completed.size===levels.length&&no===levels.length-1)return openPicker();
    let n=(no+1)%levels.length;
    if(no===levels.length-1) n=levels.findIndex((_,i)=>!completed.has(i));
    visitLevel(n);
  }
  function showHint(){
    if(!active())return;
    const plan=l.solve(state,l.limit-used());
    selected=hover=focus=-1;keyboard=false;
    if(!plan){
      let n=1;
      while(n<used()&&!l.solve(history[used()-n],l.limit-used()+n))n++;
      notice=['dead',{n},'bad'];
    }else if(trail||clue>=0){
      trail=null;clue=plan[0];notice=['mark',{},'hint'];
    }else{
      trail=l.path(state);notice=['guide',{},'hint'];
    }
    refresh();
  }
  function togglePreview(){
    if(!active())return;
    testing=!testing;
    resetPointers();save();refresh();
  }
  function action(i){
    if(!active())return;
    if(i===-1){
      clue=-1;trail=null;
      selected=hover=-1;notice=null;refresh();return;
    }
    if(state[i]!=='g'){
      clue=-1;trail=null;
      selected=hover=-1;
      notice=[({Y:'yellow',R:'red',S:'stem'})[state[i]],{},'hint'];
    }else if(testing&&selected!==i){
      selected=i;
      notice=null;trail=null;clue=-1;
    }else return turn(i);
    refresh();
  }
  function previewMove(){
    const i=selected>=0?selected:keyboard?focus:hover;
    if(i<0||state[i]!=='g'||!active())return null;
    return {...l.bite(state,i),index:i};
  }
  function message(){
    const outcome=result(),pm=previewMove();
    if(anim)return [anim.lost?'lost':anim.fed?'wait':'stuck',{},anim.lost?'bad':''];
    if(outcome==='won')return [completed.size===levels.length?'complete':'won',{},'won'];
    if(outcome!=='play')return [outcome,{},'bad'];
    if(pm?.lost) return ['danger',{},'bad'];
    if(selected>=0)return [pm?.fed?'confirm':'safe',{n:pm?.fed}];
    if(notice)return notice;
    if(l.stems.length>1&&!used())return ['twins'];
    return [testing?'ask':l.bugs>1?'more':'start'];
  }
  function refresh(){
    const outcome=result(),win=outcome==='won'&&!anim,failed=outcome!=='play'&&!win&&!anim;
    const total=levels.length;
    const lvl=t('level',{n:no+1});
    $('level').textContent=lvl;
    $('levels').setAttribute('aria-label',t('levels')+' · '+lvl+' / '+total);
    $('bites').textContent=used()+' / '+l.limit;
    $('food').textContent=(l.gold-l.count(state,'Y'))+' / '+l.gold;
    for(const k of ['bites','food']) {
      $(k).parentElement.setAttribute('aria-label',t(k)+' '+$(k).textContent);
    }
    $('preview').setAttribute('aria-pressed',String(testing));
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').querySelector('use').setAttribute('href',sound?'#i-sound':'#i-mute');
    $('undo').disabled=!used();
    $('undo').classList.toggle('accent',failed);
    for(const k of ['preview','hint']){
      $(k).hidden=win;
      $(k).disabled=failed||!!anim;
    }
    $('next').hidden=!win;
    $('next').textContent=t(completed.size===total&&no===total-1?'levels':'next');
    const [key,values,tone]=message();
    $('message').dataset.tone=tone||'';
    const msg=t(key,values);
    if(msg!==$('message').textContent)$('message').textContent=msg;

    draw();schedule();
  }
  function draw(){
    if(document.hidden)return;
    const pm=previewMove();
    const first=!used()&&no===0&&!completed.has(0)&&!trail&&!notice&&!testing;
    const target=pm||anim?-1:clue>=0?clue:first?1:-1;
    view.draw({t:timer/1000,anim,preview:pm,target,trail,fault:logs[no][used()-1],stemName:no<3?t('S'):'',status:anim?'play':result(),ending,reduced:motion.matches});
    lastDraw=timer;
  }
  function tick(now){
    frame=0;
    if(document.hidden||modal()){lastTime=0;return;}
    const dt=lastTime?Math.max(0,Math.min(60,now-lastTime)):0;
    lastTime=now;timer+=dt;
    if(anim){
      anim.elapsed+=dt;
      if(anim.elapsed>=anim.duration*.71&&!anim.pop&&anim.fed&&!anim.lost){cue(true);anim.pop=true;}
      if(anim.elapsed>=anim.duration)settle();
    }else if(ending<1)ending=Math.min(1,ending+dt/980);
    if(anim||timer-lastDraw>=1000/30)draw();
    schedule();
  }
  function schedule(){
    if(!frame&&!document.hidden&&!modal()&&(!motion.matches||anim)){
      frame=requestAnimationFrame(tick);
    }
  }
  // Real buttons supply labelled, spatial keyboard targets. Pointer hits use
  // the exact curved canvas paths rather than overlapping bounding boxes.
  function position(){
    for(const b of $('pieces').children){
      const {x,y,r}=spots[+b.dataset.cell];
      Object.assign(b.style,{left:x+'px',top:y+'px',width:r*2+'px',height:r*2+'px'});
    }
  }
  function labelPieces(){
    for(const b of $('pieces').children){
      const i=+b.dataset.cell;
      b.setAttribute('aria-label',t('cell',{row:1+Math.floor(i/l.w),col:1+i%l.w,kind:t(state[i]==='g'?'green':state[i])}));
    }
  }
  function mount(){
    const list=$('pieces');
    list.replaceChildren();
    let first=true;
    if(result()==='play')Array.from(state).forEach((v,i)=>{
      if(v==='.')return;
      const b=document.createElement('button');
      b.dataset.cell=i;
      b.dataset.kind=v;
      b.tabIndex=first&&v==='g'?0:-1;
      if(b.tabIndex===0)first=false;
      b.onclick=e=>{if(e.detail===0)action(i);};
      b.onfocus=()=>{
        if(!active())return;
        keyboard=true;focus=i;hover=-1;
        for(const other of list.children)other.tabIndex=other===b?0:-1;
        if(selected!==i)selected=-1;
        refresh();
      };
      b.onblur=()=>{if(!anim){keyboard=false;focus=-1;refresh();}};
      list.appendChild(b);
    });
    labelPieces();position();
  }
  function nearest(origin,dx=0,dy=0){
    let best=Infinity,id=-1;
    // Left/right follow reading order across gaps, including a new row.
    // This keeps every bite reachable even on an isolated branch.
    if(dx){
      for(let step=1;step<=state.length;step++){
        const i=(origin+step*dx+state.length)%state.length;
        if(state[i]==='g')return i;
      }
    }
    const base=spots[origin]||{x:0,y:0};
    spots.forEach(({x,y},i)=>{
      if(state[i]!=='g'||i===origin)return;
      const a=x-base.x,b=y-base.y;
      if(dy&&(Math.floor(i/l.w)-Math.floor(origin/l.w))*dy<=0)return;
      const score=Math.hypot(a,b)+Math.abs(dy*a)*2;
      if(score<best){best=score;id=i;}
    });
    return id;
  }
  function focusCell(i){
    const b=$('pieces').querySelector('[data-cell="'+i+'"]');
    if(!b)return;
    if(document.activeElement===b)b.onfocus();
    else b.focus({preventScroll:true});
  }
  function locate(e){
    const r=scene.getBoundingClientRect();
    return view.locate(e.clientX-r.x,e.clientY-r.y);
  }
  scene.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||!active())return;
    e.preventDefault();keyboard=false;
    const i=locate(e);
    pointer={id:e.pointerId,i,x:e.clientX,y:e.clientY};
    scene.setPointerCapture(e.pointerId);
    hover=i;refresh();
  };
  scene.onpointermove=e=>{
    if(!active()||!e.isPrimary)return;
    const i=locate(e);
    if(pointer&&Math.hypot(pointer.x-e.clientX,pointer.y-e.clientY)>13)pointer.moved=true;
    scene.style.cursor=i>=0?'pointer':'';
    if(hover===i||e.pointerType!=='mouse'&&!pointer)return;
    hover=i;keyboard=false;refresh();
  };
  scene.onpointerup=e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    const prev=pointer;pointer=null;
    const i=locate(e);
    hover=-1;
    if(i===prev.i&&!prev.moved)action(i);
    else refresh();
  };
  scene.onpointerleave=()=>{if(hover>=0){hover=-1;refresh();}};
  scene.onpointercancel=()=>{pointer=null;hover=-1;refresh();};

  function fillPicker(){
    const total=levels.length;
    $('progress').textContent=t('progress',{n:completed.size,m:total});
    $('note').textContent=feed?.saveNote||(temporary?t('session'):'');
    $('list').replaceChildren();
    levels.forEach((_,i)=>{
      const b=document.createElement('button');
      if(i===SilkLeaf.levels.length){
        const note=document.createElement('p');
        note.className='twinNote';
        note.textContent=t('twins');
        $('list').appendChild(note);
      }
      b.dataset.level=i+1;
      b.textContent=String(i+1);
      b.setAttribute('aria-current',String(no===i));
      const done=completed.has(i);
      b.classList.toggle('done',done);
      b.setAttribute('aria-label',t('level',{n:i+1})+(done?' · '+t('done'):''));
      b.onclick=()=>{
        $('picker').close();
        if(i!==no||result()==='won')visitLevel(i);
      };
      $('list').appendChild(b);
    });
  }
  function openPicker(){fillPicker();$('picker').showModal();}
  for(const dialog of document.querySelectorAll('dialog')){
    dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.close'))dialog.close();};
    dialog.onclose=()=>{lastTime=0;refresh();};
  }
  $('sound').onclick=()=>{sound=!sound;if(sound)cue(true);else if(ac)ac.suspend().catch(()=>{});save('sound');refresh();};
  $('levels').onclick=openPicker;
  $('help').onclick=()=>{const guide=$('guide');guide.showModal();guide.scrollTop=0;};
  $('hint').onclick=showHint;
  $('restart').onclick=restart;
  $('preview').onclick=togglePreview;
  $('undo').onclick=undo;
  $('next').onclick=nextLevel;
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||modal()||e.isComposing)return;
    const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]};
    const key=e.key.toLowerCase();
    if(arrows[e.key]&&active()){
      e.preventDefault();
      const dest=focus<0?(clue>=0?clue:state.indexOf('g')):nearest(focus,...arrows[e.key]);
      if(dest>=0)focusCell(dest);
      return;
    }
    if(e.repeat){if(key==='enter'||key===' ')e.preventDefault();return;}
    if((key==='enter'||key===' ')&&clue>=0&&focus!==clue&&active()&&$('pieces').contains(e.target)){
      e.preventDefault();focusCell(clue);return;
    }
    const shortcut={z:undo,backspace:undo,r:restart,h:showHint,p:togglePreview,escape:()=>{resetPointers();refresh();}};
    if(Object.hasOwn(shortcut,key)){e.preventDefault();shortcut[key]();}
    else if(key==='enter'&&e.target===document.body){
      e.preventDefault();
      if(result()==='won')nextLevel();
      else if(active())focusCell(state.indexOf('g'));
    }
  });
  function resize(){spots=view.size();position();draw();}
  window.addEventListener('boopland:languagechange',()=>{labelPieces();if($('picker').open)fillPicker();refresh();});
  function pause(){
    cancelAnimationFrame(frame);frame=0;lastTime=0;pointer=null;hover=-1;
    if(ac)ac.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else refresh();});
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',()=>{lastTime=0;refresh();});
  motion.addEventListener('change',()=>{lastTime=0;refresh();});
  openLevel(no);
  new ResizeObserver(resize).observe(scene);
})();
