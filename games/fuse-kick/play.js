(()=>{
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({scores:{best:'min'}});
  const $=id=>document.getElementById(id), t=BooplandI18n.t;
  const {levels,total,dirs,belts,read,step,forecast,solve,art}=Fuse;
  const feed=window.BooplandFeed, key='boopland-fuse-kick-v1';
  const sheet=$('sheet'),inside=$('inside'),cells=$('cells');
  const valid=i=>Number.isInteger(i)&&i>=0&&i<levels.length;
  const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const sprite=name=>'<i aria-hidden="true" class="sprite '+name+'"></i>';
  let store,data,canSave=true;
  try{store=feed?.storage??localProgress;data=JSON.parse(store.getItem(key))}catch{}
  const best=levels.map(([,par],i)=>{
    const n=data?.best?.[i];return Number.isInteger(n)&&n>=par&&n<=15?n:0;
  });
  let idx=feed?.pick(total)??(valid(data?.idx)?data.idx:0);
  let sound=data?.sound!==false, path='',states=[],results=[],s,memo;
  let focus=null,preview=null,hint=null,note='',panel='',tab=0,gesture=null;
  let audio;
  function save(setting){
    try{store.setItem(key,JSON.stringify({idx,path,best,sound}),setting);canSave=true;}
    catch{canSave=false}
  }
  // Short synthesized effects, initialized by a player action.
  function fx(kind){
    if(!sound||document.hidden||!window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const play=(a,b,dur,delay=0,vol=.048)=>{
        const start=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
        o.type='triangle';o.frequency.setValueAtTime(a,start);
        o.frequency.exponentialRampToValueAtTime(b,start+dur);
        g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(vol,start+.009);
        g.gain.exponentialRampToValueAtTime(.0001,start+dur);
        o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+dur);
      };
      if(kind==='boom'){play(155,28,.37,0,.16);play(87,32,.25,.03,.13)}
      else if(kind==='kick')play(185,453,.16);
      else if(kind==='undo')play(385,135,.11);
      else if(kind==='wait')play(706,640,.072);
      else play(325,180,.085);
    }catch{}
  }
  const label=i=>t(i<total?'level':'bonus',{n:i<total?i+1:i-total+1});
  function cleared(bonus=false){return best.slice(bonus?total:0,bonus?levels.length:total).filter(Boolean).length}
  function walking(){return path.replaceAll('.','').length}
  function start(n,history=''){
    idx=n;
    s=read(levels[n][0]);states=[s];path='';results=[];memo=new Map();
    if(typeof history==='string'&&history.length<=15){
      for(const a of history){
        const r=step(s,dirs.indexOf(a));
        if(!r)break;
        results.push(r);s=r.next;states.push(s);path+=a;
      }
    }
    resetView();save();render();
  }
  function resetView(){
    if(gesture)clearTimeout(gesture.timer);
    gesture=null;focus=null;preview=null;hint=null;note='';
  }
  function move(d){
    if(sheet.open||s.status!=='play')return;
    const before=s,r=step(s,d);
    resetView();
    if(!r){
      note=before.bombs.some(b=>b.at===before.g.adj[before.hero][d])?'stuck':'blocked';
      render();return;
    }
    results.push(r);s=r.next;states.push(s);path+=dirs[d];
    if(s.status==='win'&&(!best[idx]||walking()<best[idx]))best[idx]=walking();
    fx(r.wave?'boom':r.move.ball?'kick':d===4?'wait':'step');
    save();render({before,r});
  }
  function rewind(n){
    if(n<1||n>path.length)return;
    path=path.slice(0,-n);
    states.length=path.length+1;results.length=path.length;s=states.at(-1);
    resetView();fx('undo');save();render();
  }
  function undo(){rewind(1)}
  function next(){
    if(idx>=total){drawLevel();return}
    if(idx+1<total)start(idx+1);
    else if(cleared()===total)open('levels',1);
    else start(best.findIndex((b,i)=>!b&&i<total));
  }
  function drawLevel(){
    const all=levels.map((_,i)=>i).slice(total).filter(i=>i!==idx);
    const unplayed=all.filter(i=>!best[i]),pool=unplayed.length?unplayed:all;
    close();start(pool[Math.floor(Math.random()*pool.length)]);
  }
  function giveHint(){
    resetView();
    const choice=solve(s,memo);
    if(choice){hint=dirs.indexOf(choice.route[0]);note=hint===4?'pauseHint':'try'}
    else note='dead';
    render();
  }
  function facing(){
    for(let k=path.length-1;k>=0;k--){
      if(path[k]==='L')return -1;
      if(path[k]==='R')return 1;
    }
    return s.bombs[0]?.at%s.g.w<s.hero%s.g.w?-1:1;
  }
  function recovery(){
    let n=1;
    while(n<path.length&&!solve(states[path.length-n],memo))n++;
    return n;
  }
  function advise(waves,left){
    const bonus=idx>=total,par=levels[idx][1],n=walking();
    if(s.status==='win'){
      return n===par?t('score',{n,done:cleared(bonus),total:bonus?levels.length-total:total}):t('result',{n,par});
    }
    if(s.status!=='play'){
      const back=recovery();
      if(back>1)return t(s.status==='miss'?'retryAim':'retryDodge',{back,n:s.mobs.length});
      return s.status==='caught'?t('failHit'):t('failMiss',{n:s.mobs.length});
    }
    if(preview!==null)return t(step(s,preview).next.status==='caught'?'fatal':'preview');
    if(note==='dead')return t('dead',{n:recovery()});
    if(note)return t(note);
    if(focus!==null)return t('filter',{n:focus+1});
    if(waves[0].time===1&&waves.length===1&&!solve(s,memo))return t('dead',{n:recovery()});
    if(waves[0].time===1&&waves[0].hit.has(s.hero)){
      const out=[0,1,2,3].some(d=>{const r=step(s,d);return r&&r.next.status!=='caught'});
      return t(out?'dodge':'unsafe');
    }
    if(!left&&!waves.some(a=>a.hit.has(s.hero)))return t('safe');
    if(!path){
      if(!idx)return t('first');
      if(idx===4||idx===5)return t('againKick');
      if(idx>=6&&idx<12)return t('both');
      if(idx===12||idx===13)return t('delay');
      if([14,15,22].includes(idx))return t('chain');
      if(idx>=18&&idx<24)return t('wall');
      if(idx>=24&&idx<27)return t('ice');
      if(idx>=27&&idx<30)return t('belt');
    }
    if(waves[0].time===1)return t('soon');
    if(waves.some(a=>a.chain.size))return t('chain');
    if(!path&&waves.length>1)return t('delay');
    return t(idx<=2?'basic':'hold');
  }
  function setWaves(waves){
    const target=$('waves');
    target.replaceChildren();
    for(const [i,wave] of waves.entries()){
      if(i){const mark=document.createElement('b');mark.textContent='›';target.append(mark)}
      const btn=document.createElement(waves.length===1?'span':'button');
      btn.className='wave'+(wave.time===1?' urgent':'');
      const n=wave.queue.length;
      btn.innerHTML=sprite('bomb')+wave.time+(n>1?'<small>×'+n+'</small>':'');
      btn.title=t('wave',{time:wave.time,n});
      btn.setAttribute('aria-label',btn.title);
      if(waves.length>1){
        btn.setAttribute('aria-pressed',focus===i);
        btn.onclick=()=>{
          const prev=focus,wasFocused=btn.matches(':focus-visible');resetView();focus=prev===i?null:i;render();
          if(wasFocused)target.querySelectorAll('button')[i].focus();
        }
      }
      target.append(btn);
    }
  }
  function tileLabel(i,waves){
    let kind='tile';
    const bomb=s.bombs.find(b=>b.at===i),v=s.g.floor[i];
    if(bomb)kind='bomb';
    else if(i===s.hero)kind='hero';
    else if(s.mobs.includes(i))kind='monster';
    else if(s.walls.includes(i))kind='floorWall';
    else if(v==='#')kind='rock';
    else if(v==='~')kind='floorIce';
    else if(belts.includes(v))kind='floorBelt';
    const wave=waves.find(a=>a.hit.has(i));
    const direction=belts.includes(v)?' '+'↑→↓←'[belts.indexOf(v)]:'';
    return t('cell',{x:i%s.g.w+1,y:Math.floor(i/s.g.w)+1})+' · '+t(kind,{n:bomb?.fuse})+direction+(wave?' · '+t('wave',{time:wave.time,n:wave.queue.length}):'');
  }
  function setCells(waves){
    if(cells.childElementCount!==s.g.floor.length){
      cells.replaceChildren();
      for(let i=0;i<s.g.floor.length;i++){
        const b=document.createElement('button');b.dataset.i=i;
        cells.append(b);
      }
    }
    for(const [i,btn] of [...cells.children].entries()){
      const d=s.g.adj[s.hero].indexOf(i);
      const legal=!!Fuse.plan(s,d);
      const ball=s.bombs.find(b=>b.at===i);
      btn.classList.toggle('lit',!!ball&&s.status==='play');
      btn.tabIndex=legal?0:-1;
      btn.setAttribute('aria-disabled',!legal);
      btn.setAttribute('aria-label',tileLabel(i,waves));
    }
  }
  function render(transition){
    const waves=forecast(s);
    const left=s.mobs.filter(i=>!waves.some(a=>a.hit.has(i))).length;
    const all=states[0].mobs.length,playing=s.status==='play',won=s.status==='win';
    const fatal=playing&&waves[0].hit.has(s.hero)&&waves[0].time===1;
    $('desk').dataset.status=s.status;
    $('level').textContent=label(idx);
    $('levels').setAttribute('aria-label',t('levels')+' · '+label(idx));
    $('aimLabel').textContent=t(playing?'aim':'cleared');
    $('aim').textContent=(all-(playing?left:s.mobs.length))+'/'+all;
    $('count').textContent=walking()+'/'+levels[idx][1];
    const final=won&&idx<total&&cleared()===total&&idx===total-1;
    $('timerLabel').textContent=t(playing?(waves.length===1?'countdown':'blast'):won?final?'finish':walking()===levels[idx][1]?'perfect':'won':s.status);
    if(playing)setWaves(waves);
    else $('waves').innerHTML=sprite(won?'kick':s.status==='miss'?'mob':'bomb');
    $('hint').hidden=!playing;
    const dead=note==='dead'||playing&&!note&&focus===null&&waves.length===1&&waves[0].time===1&&!solve(s,memo);
    $('notice').className=fatal||dead?'warn':'';
    $('message').textContent=advise(waves,left);
    $('undoBtn').disabled=!path;
    $('undoBtn').classList.toggle('mark',dead);
    const back=!playing&&!won?recovery():0;
    $('retryBtn').hidden=!playing&&!won;
    $('recoverBtn').hidden=back<2;
    if(back>1)$('recoverBtn').lastChild.textContent=t('undo')+' ×'+back;
    const btn=$('waitBtn');
    btn.className='primary'+(fatal?' danger':'')+(hint===4?' mark':'');
    const action=playing?'wait':won?idx>=total?'again':final?'extras':'next':'retry';
    btn.innerHTML=icon(playing?'clock':won?'next':'retry')+'<span></span>';
    btn.lastChild.textContent=t(action);
    setCells(waves);
    art.render({s,hint,facing:facing(),focus,preview,last:results.at(-1)},transition);
  }
  function showPreview(dir){
    if(!gesture||!Fuse.plan(s,dir))return;
    gesture.held=true;
    preview=dir;focus=null;hint=null;
    const r=step(s,dir),waves=forecast(r.landed);
    setWaves(waves);
    $('aim').textContent=(states[0].mobs.length-waves.at(-1).after.mobs.length)+'/'+states[0].mobs.length;
    gesture.exits=Fuse.escapes(s,dir);
    showExits();
  }
  function showExits(){
    const {exits,d,aim}=gesture;
    const selected=exits.find(o=>o.dir===aim);
    const label=exits.length?aim!=null&&!selected?'noEscape':'escapeKick':step(s,d).next.status==='caught'?'fatal':'preview';
    $('message').textContent=gesture.id==='keys' ? (exits.length?'↑↓←→ · ':'')+'Enter · Esc  '+t(label) : t(label);
    art.render({s,hint,facing:d===3?-1:d===1?1:facing(),focus,preview,exits,selected});
  }
  function combo(){
    const {d,aim,exits}=gesture;
    if(aim==null){move(d);return}
    if(!exits.some(o=>o.dir===aim)){cancel();return}
    move(d);
    move(aim);
  }
  function aimAt(e){
    if(!gesture?.exits?.length)return;
    const x=e.clientX-gesture.x,y=e.clientY-gesture.y;
    const next=Math.max(Math.abs(x),Math.abs(y))<Math.max(14,cells.clientWidth/s.g.w*.42)?
      null:Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0;
    if(next!==gesture.aim){gesture.aim=next;showExits()}
  }
  cells.addEventListener('pointerdown',e=>{
    if(gesture||e.button!==0||!e.isPrimary||s.status!=='play')return;
    const i=Number(e.target.dataset.i);
    const d=s.g.adj[s.hero].indexOf(i);
    cells.setPointerCapture(e.pointerId);
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,d,held:false,timer:setTimeout(()=>showPreview(d),280)};
  });
  cells.addEventListener('pointermove',e=>{
    if(gesture?.id===e.pointerId&&gesture.held)aimAt(e);
    if(gesture&&e.pointerId===gesture.id&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>12)clearTimeout(gesture.timer);
  });
  cells.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const {x,y,d,held,timer}=gesture;clearTimeout(timer);
    const box=cells.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom){
      cancel();return;
    }
    if(held&&gesture.exits?.length){aimAt(e);combo();return}
    gesture=null;
    const dx=e.clientX-x,dy=e.clientY-y;
    const swipe=!held&&Math.max(Math.abs(dx),Math.abs(dy))>=Math.max(19,Math.min(40,box.width/s.g.w*.40));
    move(swipe?(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0):d);
  });
  function cancel(){if(gesture){resetView();render()}}
  window.addEventListener('resize',cancel);
  cells.addEventListener('pointercancel',cancel);
  cells.addEventListener('lostpointercapture',cancel);
  // Prevent a board swipe from suppressing the next control tap as a fling.
  cells.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  cells.addEventListener('contextmenu',e=>e.preventDefault());
  cells.addEventListener('click',e=>{
    if(!e.detail&&e.target.dataset.i)move(s.g.adj[s.hero].indexOf(Number(e.target.dataset.i)));
  });
  function button(label,handler,active=false){
    const b=document.createElement('button');b.textContent=label;b.onclick=handler;
    if(active)b.className='primary';return b;
  }
  function fillDialog(){
    $('dialogTitle').textContent=t(panel);
    inside.replaceChildren();
    if(panel==='pause'){
      inside.innerHTML=sprite('hero');
      inside.append(button(t('resume'),close,true),button(t('sound')+' · '+t(sound?'on':'off'),()=>{
        sound=!sound;save('sound');fx('step');fillDialog();
      }),button(t('levels'),()=>open('levels')));
      if(feed||!canSave){const note=document.createElement('small');note.textContent=feed?.saveNote||t('session');inside.append(note)}
    }else if(panel==='help'){
      const guide=document.createElement('div');guide.className='manual';guide.tabIndex=0;inside.append(guide);
      const rules=[['kick','ruleKick'],['hero','escapeKick'],['bomb','ruleFire'],['mob','ruleAim'],['order','delay'],['bomb','chain'],['wall','wall'],['ice','ice'],['belt','belt'],['leaf','ruleMedal']];
      for(const [image,key] of rules){
        const item=document.createElement('div');item.className='rule';
        item.innerHTML=(image==='leaf'?icon('leaf'):image==='order'?'<i class="order" aria-hidden="true"></i>':image==='ice'||image==='belt'?'<i class="ice '+image+'">'+(image==='ice'?'❄':'»')+'</i>':sprite(image))+'<p></p>';
        item.lastChild.textContent=t(key)+(key==='escapeKick'?' · Shift + ↑↓←→  /  ↑↓←→ · Enter · Esc':'');
        guide.append(item);
      }
      inside.append(button(t('resume'),close,true));
    }else {
      const tabs=document.createElement('div');tabs.className='tabs';
      for(let i=0;i<2;i++){
        tabs.append(button(t(i?'extras':'main')+' '+cleared(i)+'/'+(i?levels.length-total:total),()=>{tab=i;fillDialog()},tab===i));
      }
      inside.append(tabs);
      if(tab)inside.append(button(t('draw'),drawLevel));
      for(let offset=tab?total:0;offset<(tab?levels.length:total);offset+=6){
        const name=document.createElement('h3');
        name.textContent=tab?t('extras')+' '+(offset-total+1)+'–'+(offset-total+6):t('section'+(offset/6+1));
        const count=document.createElement('small');
        count.textContent=best.slice(offset,offset+6).filter(Boolean).length+'/6';name.append(count);inside.append(name);
        const grid=document.createElement('div');grid.className='levelGrid';
        for(let i=offset;i<offset+6;i++){
          const btn=button(String((tab?i-total:i)+1),()=>{close();if(i!==idx)start(i)});
          btn.setAttribute('aria-label',label(i)+(best[i]?' · '+t('moves')+' '+best[i]:''));
          if(i===idx)btn.setAttribute('aria-current','true');
          if(best[i]){btn.className='done';btn.insertAdjacentHTML('beforeend',icon(best[i]===levels[i][1]?'leaf':'tick'))}
          grid.append(btn);
        }
        inside.append(grid);
      }
    }
  }
  function open(kind,page=idx>=total?1:0){
    cancel();panel=kind;tab=page;fillDialog();
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;$('dismiss').focus({preventScroll:true});
  }
  function close(){
    if(sheet.open)sheet.close();
    panel='';
  }
  $('waitBtn').onclick=()=>{
    if(s.status==='play')move(4);
    else if(s.status==='win')next();
    else start(idx);
  };
  $('undoBtn').onclick=undo;
  $('recoverBtn').onclick=()=>{
    if(s.status!=='play'&&s.status!=='win')rewind(recovery());
  };
  $('retryBtn').onclick=()=>start(idx);
  $('levels').onclick=()=>open('levels');
  $('help').onclick=()=>open('help');
  $('pauseBtn').onclick=()=>open('pause');
  $('dismiss').onclick=close;
  $('hint').onclick=giveHint;
  sheet.oncancel=e=>{e.preventDefault();close()};
  sheet.onclick=e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  };
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(e.altKey||e.ctrlKey||e.metaKey||sheet.open)return;
    if(gesture?.id==='keys'){
      const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
      e.preventDefault();
      if(e.repeat)return;
      if(d>=0){gesture.aim=d;combo()}
      else if(e.key==='Enter')combo();
      else cancel();
      return;
    }
    if(gesture)return;
    const k=e.key.toLowerCase();
    if(k===' '&&e.target.matches('button:focus-visible,a:focus-visible'))return;
    const dir=['arrowup','arrowright','arrowdown','arrowleft',' '].indexOf(k);
    if(dir<0&&!['z','r','escape'].includes(k))return;
    e.preventDefault();if(e.repeat)return;
    if(dir>=0){
      if(dir<4&&e.target.matches('button,a'))e.target.blur();
      if(e.shiftKey&&dir<4&&Fuse.plan(s,dir)){
        gesture={id:'keys',d:dir};
        showPreview(dir);
      }else move(dir);
    }
    else if(k==='z')undo();
    else if(k==='r')start(idx);
    else open('pause');
  });
  window.addEventListener('boopland:languagechange',()=>{cancel();render();if(sheet.open)fillDialog()});
  window.addEventListener('pageshow',()=>{art.size()});
  window.addEventListener('pagehide',()=>{cancel();save()});
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancel();save();audio?.suspend().catch(()=>{})}
  });
  start(idx,feed?'':data?.path);
})();