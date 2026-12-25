(() => {
  'use strict';
  if (!window.BooplandI18n || typeof Orchard==='undefined' || typeof Paint==='undefined')return;
  const $ = id => document.getElementById(id);
  const {levels, replay, status, put, hint} = Orchard;
  const t = (name,args) => BooplandI18n.t('hamster-cheeks.'+name,args);
  const txt = (name,n) => t(name,{n});
  const directions = ['L','R'];
  const sideName = dir => t(dir==='L'?'left':'right');
  const padKey = 'boopland.hamster-cheeks.v1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = $('panel');
  const face = $('hamster').getContext('2d');
  const strip = $('queue').getContext('2d');
  const badge = $('badge').getContext('2d');
  face.scale(2,2); strip.scale(2,2);

  // Store choices, never derived counters. Every restored move has to replay legally.
  const fresh = index => ({paths:[levels[index][0].start], clean:true});
  const validIndex = n => Number.isInteger(n) && n>=0 && n<levels.length;
  function validRun(run,i) {
    if (!Array.isArray(run?.paths) || !run.paths.length || run.paths.length>3 ||
        typeof run.clean!=='boolean') return false;
    return run.paths.every((path,j) => {
      const row=levels[i][j];
      const state=typeof path==='string' && replay(row,path);
      return state && (j===run.paths.length-1 ? (j===2||status(row,state)!=='clear') : status(row,state)==='clear');
    });
  }
  const book={index:0, runs:{}, awards:{}, paused:false};
  let storage;
  try {
    storage=window.BooplandFeed?.storage ?? localStorage;
    const data=JSON.parse(storage.getItem(padKey));
    if (validIndex(data?.index)) {
      book.index=data.index;
      book.paused=data.paused===true;
      levels.forEach((_,i)=>{
        if (validRun(data.runs?.[i],i)) book.runs[i]=data.runs[i];
        if ([1,2].includes(data.awards?.[i])) book.awards[i]=data.awards[i];
      });
    }
  } catch { /* A malformed entry can be replaced on the next move. */ }
  book.index=window.BooplandFeed?.pick(levels.length) ?? book.index;
  function save() {
    try {storage?.setItem(padKey,JSON.stringify(book))}
    catch {storage=null}
  }
  let run, round, row, s, outcome, anim=null, overlay='', returnPage='';
  let suggestion=null, notice='', tone='', prevFocus, padMode=false;
  let frame=0, blinkAt=performance.now()+2900;
  const setNotice=(text='',style='notice') => {notice=text;tone=style};
  function read() {
    run=book.runs[book.index] ??= fresh(book.index);
    round=run.paths.length-1;row=levels[book.index][round];
    s=replay(row,run.paths[round]);outcome=status(row,s);
    if (outcome==='clear')book.awards[book.index]=Math.max(run.clean?2:1,book.awards[book.index]||0);
  }
  function viewStats() {
    let stored=0,best=0,total=0;
    levels[book.index].forEach((r,j)=>{
      total+=r.fruit.length/2;
      if(j<=round){
        const a=replay(r,run.paths[j]);
        stored+=a.pairs;best=Math.max(best,a.best);
      }
    });
    return {stored,best,total};
  }
  function description() {
    if (suggestion) {
      const {undo,move}=suggestion;
      return undo?txt('rewind',undo):t('trySide',{side:sideName(move)});
    }
    if (notice)return notice;
    if(round && !s.path.length)return txt('newSet',round+1);
    if (book.index===0 && !round && s.path.length===1)return t('first');
    if (row.target>1 && s.best<row.target && s.path.length<3)return t('trick');
    if (!s.path.length || !s.cups.some(Boolean))return t('intro');
    return t('push');
  }
  function queue(r,state) {
    const words=[...r.fruit].map((k,i)=>(i===state.path.length?t('now')+' ':'')+t(k));
    $('queue').setAttribute('aria-label', [t('queue'),...words].join(' · '));
    strip.clearRect(0,0,640,108);
    Paint.queue(strip,r.fruit,state.path.length);
  }
  function paintUI() {
    const {stored,total}=viewStats(), front=row.fruit[s.path.length];
    $('level').textContent=txt('level',book.index+1);
    $('round').textContent=txt('round',round+1);
    $('total').textContent=stored+' / '+total;
    $('stash').title=txt('pairs',stored);
    $('stash').setAttribute('aria-label',txt('pairs',stored));
    const met=row.target>1 && s.best>=row.target;
    $('target').textContent=(met?'✓ ':'')+(row.target===1?t('goal'):txt('goalN',row.target));
    $('target').classList.toggle('met',met);
    $('caption').textContent=description();
    $('caption').className=suggestion?'notice':notice?tone:'';
    $('undo').disabled=s.path.length<=row.start.length;
    $('retry').disabled=$('undo').disabled;
    const names=[];
    directions.forEach((dir,i)=>{
      const stack=s.cups[i], count=stack.length;
      $(dir).classList.toggle('capacity',count===4);
      $(dir).classList.toggle('suggest',suggestion?.move===dir && !suggestion.undo);
      $(dir).querySelector('b').textContent=count+'/4';
      const name=sideName(dir)+' '+count+'/4 · '+([...stack].reverse().map(k=>t(k)).join(', ')||t('empty'));
      $(dir).setAttribute('aria-label',name);
      names.push(name);
    });
    if (front)names.unshift(t('now')+' · '+t(front));
    $('hamster').setAttribute('aria-label',names.join(' · '));
    queue(row,s);
  }

  function draw(view) {
    face.clearRect(0,0,640,480);Paint.hamster(face,view);
  }
  function still(blink=1) {
    draw({cups:s.cups,next:row.fruit[s.path.length],blink,smile:outcome==='clear'});
  }
  function showState() {
    paintUI();still();
    if (outcome!=='play')open(outcome);
  }
  function finish() {
    if (!anim)return;
    anim=null;$('combo').textContent='';
    showState();
  }
  function animation(now) {
    const a=anim;
    const dt=now-a.begin;
    const drop=166, pop=235;
    if (dt>=drop+pop*a.after.chain || reduced.matches) {
      finish(); return;
    }
    if (dt<drop){
      const v=Math.min(1,Math.max(0,dt/drop));
      const f=v*(2-v);
      draw({cups:a.filled,dir:a.dir,shift:1-f,lean:a.dir,moving:a.fruit,fly:f});
      return;
    }
    const p=(dt-drop)/pop, j=Math.floor(p), step=p-j;
    const cups=a.filled.map(v=>v.slice(0,v.length-j));
    const chain=j+1;
    if (a.shown!==chain) {
      a.shown=chain;
      directions.forEach((d,i)=>{
        $(d).querySelector('b').textContent=cups[i].length+'/4';
        $(d).classList.toggle('capacity',cups[i].length===4);
      });
      $('caption').className='notice';
      $('caption').textContent=chain>1?txt('pairs',a.stats.stored+chain):t('paired');
      $('total').textContent=(a.stats.stored+chain)+' / '+a.stats.total;
    }
    const label=chain>1?txt('chain',chain):'';
    if(label!==$('combo').textContent)$('combo').textContent=label;
    draw({cups,smile:step>.2,chew:Math.sin(step*Math.PI),burst:step*step});
  }
  // Logic commits on input. The next input can finish a flourish immediately.
  function move(dir) {
    finish();
    if (overlay || outcome!=='play')return;
    const after=put(row,s,dir);
    suggestion=null;
    if(!after) {
      setNotice(t('full'),'warn');paintUI();
      if (!reduced.matches)$(dir).animate?.([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:150});
      return;
    }
    const filled=s.cups.slice(), i=directions.indexOf(dir), fruit=row.fruit[s.path.length];
    filled[i]+=fruit;
    anim={after,dir:i===0?-1:1,filled,fruit,stats:viewStats(),begin:performance.now()};
    run.paths[round]=after.path;
    setNotice(after.chain>1?txt('chain',after.chain):after.chain?t('paired'):'');
    const advance=status(row,after)==='clear' && round<2;
    if(advance)run.paths.push(levels[book.index][round+1].start);
    read();save();
    if(after.chain){
      if(advance)setNotice();
      queue(advance?levels[book.index][round-1]:row,after);
      for(const dir of directions)$(dir).classList.remove('suggest');
    } else paintUI();
    if(reduced.matches)finish();
  }
  function resetTransient(){
    anim=null;suggestion=null;
    $('combo').textContent='';setNotice();
    if (overlay)shut();
  }
  function go(index,reset=false) {
    resetTransient();
    book.index=index;
    if(reset || book.runs[index]?.paths.length===3 &&
       status(levels[index][2],replay(levels[index][2],book.runs[index].paths[2]))==='clear')
      book.runs[index]=fresh(index);
    read();save();showState();
  }
  function backtrack(count,guide=false) {
    if (!count || count>s.path.length-row.start.length)return;
    resetTransient();
    run.clean=false;
    run.paths[round]=s.path.slice(0,-count);
    read();
    if (guide)suggestion=hint(row,s);
    save();showState();
  }
  function guide() {
    finish();
    if (overlay)return;
    if(suggestion?.undo){backtrack(suggestion.undo,true);return}
    run.clean=false;suggestion=hint(row,s);
    setNotice();save();paintUI();
  }

  // Dialog contents are rebuilt from the run on every language change.
  function shut() {
    panel.close();overlay='';book.paused=false;save();
    if(prevFocus?.isConnected && !prevFocus.disabled && padMode)prevFocus.focus({preventScroll:true});
  }
  function dismiss() {
    if(overlay==='levels'||overlay==='help'){
      if(returnPage){open(returnPage);return}
    }
    if(outcome==='play')shut();
    else if(overlay!==outcome)open(outcome);
  }
  function open(type,from='') {
    if (!overlay)prevFocus=document.activeElement;
    returnPage=from;
    overlay=type;
    book.paused=type==='pause'||from==='pause';
    save();renderDialog();
  }
  function openFromGame(type) {
    finish();if(!overlay)open(type);
  }
  function artWin() {
    badge.setTransform(1,0,0,1,0,0);badge.clearRect(0,0,600,384);
    badge.save();badge.translate(50,0);badge.scale(.78,.78);
    Paint.hamster(badge,{cups:['',''],smile:true,next:'A',cover:true});
    for(let i=0;i<3;i++)for(const dir of [-1,1])
      Paint.star(320+dir*[211,245,211][i],[78,197,335][i],[18,12,20][i],'#d99434');
    badge.restore();
  }
  function focus(target) {
    panel.querySelectorAll('.padfocus').forEach(el=>el.classList.remove('padfocus'));
    target?.focus({preventScroll:true});
    if(padMode && target)target.classList.add('padfocus');
    target?.scrollIntoView({block:'nearest'});
  }
  function renderDialog() {
    const type=overlay, content=$('content'), options=$('options');
    const {stored,best}=viewStats();
    const medals=Object.values(book.awards);
    const win=type==='clear';
    const end=win || ['blocked','leftover','short'].includes(type);
    $('badge').hidden=!win;$('close').hidden=end;
    if(win)artWin();
    $('heading').textContent=t(win?(medals.length===levels.length?'all':'win'):type);
    content.replaceChildren();options.replaceChildren();
    function text(value,tag='p',klass=''){
      const el=document.createElement(tag);el.textContent=value;el.className=klass;
      content.append(el);return el;
    }
    function choice(name,task,main=false,label=t(name)) {
      const b=document.createElement('button');
      b.type='button'; b.textContent=label; b.dataset.action=name;
      b.className=main?'primary':'secondary';b.addEventListener('click',task);
      options.append(b);
    }
    if (type==='help'){
      for(const key of ['rule1','rule2','rule3'])text(t(key),'p','rule');
      text(t('bonus'),'small');
      text('← → · '+t('undo')+' Z · '+t('hint')+' H · '+t('retry')+' R · '+t('pause')+' Esc','small');
      text('◀ ▶ / LB RB · X '+t('undo')+' · Y '+t('hint')+' · Start '+t('pause'),'small');
      choice('resume',dismiss,true);
    } else if (type==='pause') {
      text(txt('level',book.index+1)+' · '+txt('round',round+1),'strong');
      text(txt('pairs',stored)+'　'+txt('best',best));
      text(window.BooplandFeed?.saveNote || t(storage?'saved':'memory'),'small');
      choice('resume',shut,true);
      choice('levels',()=>open('levels','pause'));
      choice('help',()=>open('help','pause'));
      choice('restart',()=>go(book.index,true));
    } else if (type==='levels'){
      text('✓ '+medals.length+' / 36　 ★ '+medals.filter(v=>v===2).length+' / 36','strong');
      const map=text('','div','map');
      levels.forEach((level,i)=>{
        const b=document.createElement('button'),award=book.awards[i];
        b.textContent=i+1;b.dataset.index=i;
        b.classList.toggle('done',!!award);b.classList.toggle('gold',award===2);
        b.classList.toggle('current',i===book.index);
        b.setAttribute('aria-label',txt('level',i+1)+(award===2?' '+t('medal'):award?' ✓':''));
        b.addEventListener('click',()=>go(i));map.append(b);
      });
      text(t('bonus'),'small');
      choice('close',dismiss,true);
    } else if (win){
      text(txt('level',book.index+1)+' · '+txt('pairs',stored)+' · '+txt('best',best),'strong');
      text(t(run.clean?'medal':'bonus'));
      if (book.index<levels.length-1)choice('next',()=>go(book.index+1),true);
      else choice('levels',()=>open('levels',type),true);
      choice('restart',()=>go(book.index,true));
      if(book.index<levels.length-1)choice('levels',()=>open('levels',type));
    } else {
      const h=hint(row,s);
      text(txt('round',round+1)+' · '+txt('best',s.best),'strong');
      text(type==='short'?txt('goalN',row.target):t('failTip'));
      choice('retry',()=>backtrack(s.path.length-row.start.length),true);
      choice('undo',()=>backtrack(1));
      choice('restore',()=>backtrack(h.undo,true),false,txt('restore',h.undo));
      choice('levels',()=>open('levels',type));
    }
    if (!panel.open)panel.showModal();
    panel.scrollTop=0;$('paper').scrollTop=0;
    focus(panel.querySelector('.current')||options.querySelector('button'));
  }
  function navigate(dx,dy) {
    const paper=$('paper');
    if (overlay==='help' && dy && paper.scrollHeight>paper.clientHeight &&
        ((dy>0 && paper.scrollTop+paper.clientHeight<paper.scrollHeight-1) || (dy<0 && paper.scrollTop>0))) {
      paper.scrollBy(0,dy*paper.clientHeight*.7);
      return;
    }
    const buttons=[...panel.querySelectorAll('button:not([hidden]),a')];
    const active=document.activeElement;
    const map=panel.querySelector('.map');
    const cols=map?getComputedStyle(map).gridTemplateColumns.split(' ').length:1;
    const step=dy && active.parentElement===map ? dy*cols : dx||dy;
    const index=buttons.indexOf(active)+step;
    focus(buttons[(index+buttons.length)%buttons.length]);
  }

  directions.forEach(dir=>$(dir).onclick=()=>move(dir));
  $('hamster').onclick=e=>{
    const rect=$('hamster').getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width;
    if(Math.abs(x-.5)>.045)move(x<.5?'L':'R');
  };
  $('undo').onclick=()=>backtrack(1);
  $('hint').onclick=guide;
  $('retry').onclick=()=>backtrack(s.path.length-row.start.length);
  $('help').onclick=()=>openFromGame('help');
  $('pause').onclick=()=>openFromGame('pause');
  $('choose').onclick=()=>openFromGame('levels');
  $('close').onclick=dismiss;
  panel.oncancel=e=>{e.preventDefault();dismiss()};
  window.addEventListener('pointerdown',()=>{padMode=false;panel.querySelector('.padfocus')?.classList.remove('padfocus')});
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    const k=e.key.toLowerCase();
    padMode=false;
    if(k==='tab'||k==='enter'||k===' ') {
      if(e.repeat && k!=='tab')e.preventDefault();
      return;
    }
    if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','z','h','r','p','escape','?'].includes(k))return;
    e.preventDefault();if(e.repeat)return;
    if(overlay){
      if(k==='escape'||k==='p')dismiss();
      else if(k==='r' && overlay===outcome)outcome==='clear'?go(book.index,true):backtrack(s.path.length-row.start.length);
      else if(k==='z' && overlay===outcome && outcome!=='clear')backtrack(1);
      else if(k.startsWith('arrow'))navigate((k==='arrowright')-(k==='arrowleft'),(k==='arrowdown')-(k==='arrowup'));
      return;
    }
    if(['a','d','arrowleft','arrowright'].includes(k))document.activeElement.blur();
    if(k==='a'||k==='arrowleft')move('L');
    if(k==='d'||k==='arrowright')move('R');
    if(k==='z')backtrack(1);
    if(k==='r')backtrack(s.path.length-row.start.length);
    if(k==='h')guide();
    if(k==='escape'||k==='p')openFromGame('pause');
    if(k==='?')openFromGame('help');
  });

  const padEdges=new Map();
  function controller(){
    let pads;
    try{pads=navigator.getGamepads?.()}catch{return}
    if(!pads)return;
    for(const pad of pads){
      if (!pad || !pad.connected || pad.mapping && pad.mapping!=='standard')continue;
      const old=padEdges.get(pad.index)||{};
      const button=i=>!!pad.buttons[i]?.pressed;
      const axis=(n,dir,key)=>pad.axes[n]*dir>(old[key] ? .42 : .63);
      const state={
        left:button(14)||button(4)||axis(0,-1,'left'),
        right:button(15)||button(5)||axis(0,1,'right'),
        up:button(12)||axis(1,-1,'up'),down:button(13)||axis(1,1,'down'),
        ok:button(0),cancel:button(1),undo:button(2),hint:button(3),
        select:button(8),start:button(9)
      };
      padEdges.set(pad.index,state);
      const key=Object.keys(state).find(k=>state[k]&&!old[k]);
      if(!key)continue;
      padMode=true;
      if(overlay){
        if(key==='ok')document.activeElement?.click();
        else if(key==='cancel'||key==='start')dismiss();
        else if(['left','right','up','down'].includes(key))
          navigate((key==='right')-(key==='left'),(key==='down')-(key==='up'));
      } else if(key==='left'||key==='right')move(key==='left'?'L':'R');
      else if(key==='undo'||key==='cancel')backtrack(1);
      else if(key==='hint')guide();
      else if(key==='select')openFromGame('levels');
      else if(key==='start'||key==='ok')openFromGame('pause');
      break;
    }
  }
  window.addEventListener('gamepaddisconnected',e=>padEdges.delete(e.gamepad.index));
  function tick(now) {
    if (!document.hidden) {
      controller();
      if(anim)animation(now);
      else if(!overlay && !reduced.matches && now>blinkAt) {
        const f=(now-blinkAt)/160;
        still(f>=1?1:Math.max(.09,Math.abs(1-f*2)));
        if(f>=1)blinkAt=now+3000+Math.random()*3400;
      }
      frame=requestAnimationFrame(tick);
    }
  }
  function visible() {
    cancelAnimationFrame(frame);
    if(document.hidden){finish();save()}
    else {still();frame=requestAnimationFrame(tick)}
  }
  window.addEventListener('boopland:languagechange',()=>{
    setNotice();paintUI();
    if(overlay)renderDialog();
  });
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',visible);
  read();showState();
  if(book.paused && !overlay)open('pause');
  visible();
})();