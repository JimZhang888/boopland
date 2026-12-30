(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (key,vars) => BooplandI18n.t('paws-and-fish.'+key, vars);
  const {Match,dt,limit} = PawsGame;
  const modes = ['solo','duo','cup','run'];
  const nav = document.querySelector('nav');
  const pads = [$('p0'),$('p1')];
  const key = 'boopland.paws-and-fish.v1';
  const valid = (v,max=1e8) => Number.isInteger(v) && v>=0 && v<=max;
  const dice = n => Math.floor(Math.random()*n);
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      if (other.v !== 1) return;
      if (valid(other.best)) next.best = Math.max(next.best,other.best);
      if (valid(other.cups)) next.cups = other.cups + Math.max(0,next.cups - (before.cups || 0));
      for (const k of ['wins','food']) if (valid(other[k])) next[k] |= other[k];
      for (const k of modes) {
        if (other.slots?.[k] && JSON.stringify(next.slots[k]) === JSON.stringify(before.slots?.[k]))
          next.slots[k] = other.slots[k];
      }
    }
  });
  function read() {
    let d;
    try { d=JSON.parse(tabSave.getItem(key)); } catch {}
    const s={v:1,mode:'solo',best:0,cups:0,wins:0,food:0,sound:true,slots:{}};
    if (!d || d.v!==1) return s;
    if(modes.includes(d.mode)) s.mode=d.mode;
    s.sound=d.sound!==false;
    for(const k of ['cups','best','wins','food']) if(valid(d[k])) s[k]=d[k];
    for(const m of modes) {
      const a=d.slots?.[m];
      if(!a || !valid(a.id,8) || !valid(a.level,m==='cup'?8:1e8) ||
        !valid(a.turn,1) || !valid(a.rare,2) || !valid(a.snack,3) || !a.snack ||
        !Array.isArray(a.score) || a.score.length!==2 || !a.score.every(v=>valid(v,3)) ||
        Math.min(...a.score)===3) continue;
      s.slots[m]=a;
    }
    return s;
  }
  function save(setting) {
    try { tabSave.setItem(key,JSON.stringify(book),setting); } catch {}
  }
  function fresh(mode,id=0,level=0) {
    if(mode==='cup') id=level;
    if(mode==='run') id=level? (id+1+dice(8))%9 : dice(3);
    return {id,level,turn:level%2,score:[0,0],rare:1+dice(2),snack:1+dice(3)};
  }
  const book=read();
  let g,slot,mode,duo,food,overlay='',audio,clock=0,previous=0,acc=0,originFocus;
  const buttons=[new Set(),new Set()],pointers=new Map();
  function effects(type) {
    if(!audio || !book.sound || document.hidden || audio.state!=='running') return;
    // Short filtered noise only: cloth, contact, paper rustle.
    const [duration,hz,vol]=({
      reach:[.072,790,.12], swat:[.09,560,.19], miss:[.18,430,.23],
      caught:[.12,1300,.32], lock:[.19,610,.23], go:[.085,2400,.15],
      tap:[.06,990,.1], steal:[.23,1800,.13], pull:[.24,1550,.16]
    })[type] || [.1,750,.15];
    const data=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate);
    const channel=data.getChannelData(0);
    for(let i=0;i<channel.length;i++) channel[i]=(Math.random()*2-1)*vol*Math.pow(1-i/channel.length,2);
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=hz;
    source.buffer=data;
    source.connect(filter).connect(audio.destination);
    source.start();
  }
  async function unlock() {
    if(!book.sound || !window.AudioContext) return;
    try {
      audio ||= new AudioContext();
      if(audio.state==='suspended') await audio.resume();
    } catch {}
  }
  function clear() {
    pointers.clear();
    buttons.forEach((set,i)=>{
      set.clear();
      pads[i].classList.remove('pressed');
      // Freeze the rival's current motion. Only human fingers and keys go up.
      if (g && (i===0 || duo)) g.press(i,false);
    });
  }
  function start(next,record) {
    clear();
    overlay='';
    $('overlay').hidden=true;
    $('game').inert=false;
    mode=book.mode=next;
    duo=mode==='duo';
    if(record) book.slots[mode]=record;
    slot=book.slots[mode] ||= fresh(mode);
    g=new Match({...slot,id:duo?-1:slot.id,level:mode==='run'?Math.min(slot.level/10,1):0});
    if(g.done) {
      g.phase='point'; g.age=2; g.winner=slot.score[0]===3?0:1;
    }
    previous=0; acc=0;
    $('game').classList.toggle('duo',duo);
    pads[1].hidden=!duo;
    $('choose').disabled=mode!=='solo';
    for(const button of nav.children) button.setAttribute('aria-pressed',button.dataset.mode===mode);
    save();
    update();wake();
  }
  function again() {
    const advance=g.winner===0 && ((mode==='cup' && slot.level<8) || mode==='run');
    const retry=mode==='cup' && g.winner===1;
    start(mode,fresh(mode,slot.id,retry?slot.level:advance?slot.level+1:0));
  }
  function recordPoint() {
    if(g.winner===null) return;
    slot.score=g.score.slice();
    slot.turn=g.turn^1;
    if(duo||g.winner===0) {
      if(food) book.food |= 1<<food;
      if(g.done&&!duo) {
        book.wins |= 1<<slot.id;
        if(mode==='cup' && slot.level===8) book.cups++;
        if(mode==='run') book.best=Math.max(book.best,slot.level+1);
      }
    }
    save();
  }
  const name=i=>duo?t(i?'two':'one'):i?t('cat'+slot.id):t('you');
  function write(el,value) {if(el.textContent!==value) el.textContent=value}
  function drawScore(i) {
    const score=$('score'+i);
    if(score.dataset.n===String(g.score[i])) return;
    score.dataset.n=g.score[i];
    score.setAttribute('aria-label',String(g.score[i]));
    score.innerHTML=[0,1,2].map(n=>'<svg class="'+(n>=g.score[i]?'empty':'')+'"><use href="#fish"/></svg>').join('');
  }
  function update() {
    const ready=g.phase==='ready', point=g.phase==='point', tug=g.phase==='tug';
    const won=g.winner===0, over=g.done&&g.age>=.63;
    const attack=g.turn===0;
    const scored=g.score[0]+g.score[1]-(point && g.winner!==null?1:0);
    food=scored===slot.rare?slot.snack:0;
    const crown=mode==='cup'&&won&&slot.level===8;
    const streak=slot.level+Number(won && g.done);
    const left=tug?Math.max(0,-g.live):Math.max(0,limit-g.at);
    const missed=g.stun>0;
    const exposed=g.paw>=PawsGame.risk;
    write($('clock'),tug?'!':point?(g.winner===null?'=':'✓'):Math.ceil(left).toString());
    $('clock').classList.toggle('low',left<2);
    $('clock').style.setProperty('--time',Math.min(100,left/(tug?g.signal:limit)*100)+'%');
    write($('goal'), mode==='cup'?t('cup')+' '+(slot.level+1)+'/9':mode==='run'?t('run')+' '+streak:t('goal'));
    write($('left'),name(0)); write($('right'),name(1));
    for(let i=0;i<2;i++){
      drawScore(i);
      write($('role'+i), t(i===g.turn?'atk':'def'));
      const pad=pads[i];
      const stuck=i!==g.turn&&missed&&!point;
      const option=i===g.turn?g.canReverse?'reverse':'':g.canCancel?'check':'';
      const cooling=i!==g.turn&&g.recover>0&&g.phase==='play';
      const label=ready&&!duo&&!attack?'start':tug?(g.down[i]?'up':g.live<0?'wait':'pullBtn'):stuck?'miss':cooling?'wait':option||(i===g.turn?'hold':'slap');
      write(pad.querySelector('b'),t(label));
      if(pad.disabled!==point)pad.disabled=point;
      pad.classList.toggle('pressed',buttons[i].size>0);
      pad.classList.toggle('stun',stuck||cooling);
      pad.classList.toggle('maneuver',!!option);
    }
    write(pads[0].querySelector('kbd'),duo?'A':t('space'));
    if($('controls').hidden!==over)$('controls').hidden=over;
    if($('result').hidden!==!over)$('result').hidden=!over;
    let state=t(attack?'attack':'guard'),hint=duo?t('goal'):t('tip'+slot.id),cue='';
    const prize=t('rare',{food:food?t('food'+food):''});
    if(point) {
      const who={name:name(g.winner)};
      state=t(g.reason||'won',who);
      hint=g.winner===null?t('swap'):g.reason==='early'?t('won',who):t('next');
      if(food&&(won||duo)&&g.winner!==null) hint='✓ '+prize;
      if(over) {
        state=t(crown?'champ':won||duo?'won':'lost',who);
        hint=g.score.join('  –  ');
        if(mode==='run') hint+='   ·   '+t('run')+' '+streak+'   ·   '+t('best',{n:book.best});
        if(mode==='cup') hint+='   ·   '+(crown?t('cups',{n:book.cups}):t('cup')+' '+(slot.level+1)+'/9');
        write($('again'),t(['cup','run'].includes(mode)&&!crown?(won?'continue':'retry'):'again'));
      }
    } else if(tug) {
      const early=g.times[0]<0 || (duo && g.times[1]<0);
      state=t(g.live<0?'lock':'go');
      cue=g.live<0?'…':state;
      hint=t(early?'tugWait':g.live<0?'tugTip':'tugGo');
    } else if(missed) {
      state=t(attack?'free':'miss');
      hint=t(attack?'attack':'guard');
      cue=t('miss');
    } else {
      if(duo) {state=name(g.turn)+' · '+t('hold'); hint=name(1-g.turn)+' · '+t('guard')}
      if(exposed) cue=t(attack&&!duo?'danger':'slap');
      if(food) hint=prize;
      if(g.trick)cue=t(g.trick.key);
    }
    write($('state'),state); write($('hint'),hint);
    if($('cue').hidden!==!cue)$('cue').hidden=!cue;
    $('cue').classList.toggle('go',tug&&g.live>=0);
    write($('cue'),cue);
    const sound=$('sound'),label=t(book.sound?'mute':'sound');
    if(sound.title!==label||sound.getAttribute('aria-pressed')!==String(book.sound)){
      sound.setAttribute('aria-pressed',book.sound);
      sound.title=label;
      sound.setAttribute('aria-label',label);
    }
  }
  function node(parent,tag,text) {
    const el=document.createElement(tag);
    if(text) el.textContent=text;
    parent.append(el);
    return el;
  }
  function show(which) {
    if(!overlay) originFocus=document.activeElement;
    clear(); overlay=which;
    $('overlay').hidden=false;
    $('game').inert=true;
    $('overlay').style.setProperty('--top',document.querySelector('header').getBoundingClientRect().bottom+'px');
    $('heading').textContent=t(which);
    const content=$('content'), actions=$('actions');
    content.replaceChildren(); actions.replaceChildren();
    if(which==='help') {
      for(let n=1;n<=6;n++) {
        const p=node(content,'p');
        node(p,'strong',n+' · ');
        node(p,'span',t('rules'+n));
      }
    } else if(which==='album') {
      node(content,'strong',t('pick'));
      const grid=node(content,'div');grid.className='grid';
      for(let id=0;id<9;id++){
        const b=node(grid,'button');
        b.setAttribute('aria-pressed',mode==='solo'&&slot.id===id);
        const pic=node(b,'canvas');pic.width=204;pic.height=148;
        PawsArt.icon(pic,id,false);
        node(b,'span',t('cat'+id));node(b,'small',t('tip'+id));
        if(book.wins & (1<<id)) node(b,'i','✓');
        b.onclick=()=>{
          if(mode==='solo'&&slot.id===id&&!g.done) return close();
          start('solo',fresh('solo',id));
        };
      }
      node(content,'p',t('collection')+'  ·  '+t('cups',{n:book.cups})+'  ·  '+t('best',{n:book.best}));
      const prizes=node(content,'div');prizes.className='grid';
      for(let id=1;id<=3;id++) {
        const b=node(prizes,'div');
        if(!(book.food & (1<<id))) b.className='locked';
        const pic=node(b,'canvas');pic.width=180;pic.height=102;pic.className='snack';
        PawsArt.icon(pic,id,true);
        node(b,'span',(b.className?'':'✓ ')+t('food'+id));
      }
    } else {
      node(content,'p',name(0)+'  '+g.score.join(' – ')+'  '+name(1));
      const picker=node(content,'div');picker.className='grid';
      picker.style.gridTemplateColumns='1fr 1fr';
      for(const m of modes) {
        const b=node(picker,'button',t(m));
        b.setAttribute('aria-pressed',mode===m);
        b.onclick=()=>mode===m?close():start(m);
      }
      node(content,'p',t('cups',{n:book.cups})+'  ·  '+t('best',{n:book.best}));
    }
    node(actions,'button',t('continue')).onclick=close;
    if(which==='pause') node(actions,'button',t('reset')).onclick=()=>start(mode,fresh(mode,slot.id));
    content.scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  function close() {
    overlay=''; $('overlay').hidden=true; $('game').inert=false;
    originFocus?.focus({preventScroll:true});
    if(book.sound && audio?.state==='suspended') unlock();
    previous=0; acc=0;
    update();wake();
  }
  function interrupt() {
    clear();
    if(!overlay && !g.done && g.phase!=='ready') show('pause');
    previous=0;
  }
  function edge(i,token,down) {
    if(overlay||duo===false&&i===1) return;
    const held=buttons[i];
    if(down) {
      if(g.phase==='point') return;
      unlock();
      held.add(token);
      if(held.size===1) {
        if(!duo && g.phase==='ready' && g.turn===1) g.phase='play';
        else g.press(i,true);
      }
    } else {
      if(!held.delete(token)) return;
      if(!held.size) g.press(i,false);
    }
    update();wake();
  }
  for(const el of [...pads,$('stage')]) {
    el.addEventListener('contextmenu',e=>e.preventDefault());
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0 || overlay || g.phase==='point') return;
      e.preventDefault();
      const i=el===pads[0]?0:el===pads[1]?1:Number(duo&&e.clientX>innerWidth/2);
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,i);
      edge(i,e.pointerId,true);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']) {
      el.addEventListener(type,e=>{
        if(!pointers.has(e.pointerId)) return;
        const i=pointers.get(e.pointerId);
        pointers.delete(e.pointerId);
        edge(i,e.pointerId,false);
        if(type!=='pointerup') interrupt();
      });
    }
  }
  function keyboard(e) {
    const down=e.type==='keydown';
    if(down&&(e.altKey||e.ctrlKey||e.metaKey)) return;
    if(e.code==='Escape' && down && !e.repeat) {
      overlay?close():show('pause');return;
    }
    if(overlay) return;
    const i=duo?(e.code==='KeyA'?0:e.code==='KeyL'?1:-1):e.code==='Space'?0:-1;
    if(i===-1 || (!down&&!buttons[i].has(e.code))) return;
    if(down&&e.code==='Space'&&e.target.closest?.('button:not(.pad),a')) return;
    e.preventDefault();
    if(!e.repeat) edge(i,e.code,down);
  }
  window.addEventListener('keydown',keyboard);
  window.addEventListener('keyup',keyboard);
  for (const b of nav.children) b.onclick=()=>{if(mode!==b.dataset.mode) start(b.dataset.mode)};
  for (const k of ['album','help','pause']) $(k).onclick=()=>overlay===k?close():show(k);
  $('choose').onclick=$('switch').onclick=()=>show('album');
  $('again').onclick=again;
  $('close').onclick=close;
  $('sound').onclick=()=>{
    book.sound=!book.sound;
    if(book.sound) unlock().then(()=>effects('tap'));
    save('sound');update();
  };
  window.addEventListener('boopland:languagechange',()=>{update(); if(overlay) show(overlay)});
  window.addEventListener('blur',interrupt);
  window.addEventListener('pagehide',interrupt);
  window.addEventListener('resize',()=>{
    if(overlay) $('overlay').style.setProperty('--top',document.querySelector('header').getBoundingClientRect().bottom+'px');
    paint();
  });
  document.addEventListener('visibilitychange',()=>{
    previous=0;
    if(document.hidden) {
      interrupt();
      audio?.suspend().catch(()=>{});
    } else wake();
  });
  function paint() {
    PawsArt.scene($('stage').firstElementChild,g,slot.id,food,clock,mode==='cup' && slot.level===8 && g.done && g.winner===0);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(!raf&&!overlay&&!document.hidden)raf=requestAnimationFrame(loop);
  }
  reduced.addEventListener('change',wake);
  function loop(now) {
    raf=0;
    if(overlay||document.hidden) return;
    const elapsed=previous?Math.min(.1,(now-previous)*.001):0;
    previous=now;clock+=elapsed;
    if(g.phase!=='ready'&&(!g.done||g.age<2)){
      acc+=elapsed;
      while(acc>=dt){
        const before=g.phase;
        g.tick();
        if(before!=='point'&&g.phase==='point') recordPoint();
        acc-=dt;
      }
      for(const effect of g.fx) effects(effect);
      g.fx.length=0;
      update();
    }
    paint();
    if(g.phase!=='ready'&&(!g.done||g.age<2))wake();
    else if(!reduced.matches)idle=setTimeout(wake,42);
    else previous=0;
  }
  if (window.BooplandFeed) start('solo',fresh('solo',window.BooplandFeed.pick(9)));
  else start(book.mode);
  paint();
})();

