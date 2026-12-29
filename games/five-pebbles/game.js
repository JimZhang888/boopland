(() => {
  'use strict';
  const R = window.Pebbles, Art = window.PebbleArt;
  const {t} = BooplandI18n;
  const $ = id => document.getElementById(id);
  const panel = $('panel'), action = $('action'), flip = $('flip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const modes = Array.from(document.querySelectorAll('[data-mode]'));
  const dots = Array.from(document.querySelectorAll('.stone'));
  const storeKey = 'boopland.five-pebbles.v1';
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ico-'+name+'"/></svg>';
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    scores: {records:'max'},
    merge(next, other, before) {
      const saved = R.restore(other);
      next.medals |= saved.medals;
      next.duelBest = Math.max(next.duelBest, saved.duelBest);
      for (const mode of ['tour','slow','duo']) {
        if (JSON.stringify(next[mode]) === JSON.stringify(before[mode])) next[mode] = saved[mode];
      }
    }
  });
  let book = R.newBook(), transient = false;
  const storage = () => tabSave;
  try {book = R.restore(JSON.parse(storage().getItem(storeKey)));} catch {transient = true;}
  const first = window.BooplandFeed?.pick(R.total) ?? book.tour.level;
  if (window.BooplandFeed) book = R.newBook(first);
  function save(setting) {
    try { storage().setItem(storeKey,JSON.stringify(book),setting); transient = false; } catch {transient = true;}
  }
  const game = () => book[book.mode];
  const spec = () => R.spec(book.mode, game());
  const duel = () => book.mode === 'duo';
  const completed = () => book.records.filter(Boolean).length;
  const overall = () => t('summary',{n:completed(),total:R.total,score:book.records.reduce((a,b)=>a+b,0)});
  const winner = () => {
    const [a,b]=game().points;
    return a === b ? t('tie') : t('winner',{p:a>b?1:2});
  };
  let last = performance.now(), clock = 0, lock = 0, frame, page = '', band = false;
  let context;
  function unlockAudio() {
    if(!book.sound) return;
    try {
      context ||= new (window.AudioContext || window.webkitAudioContext)();
      if(context.state === 'suspended') context.resume().catch(()=>{});
    } catch { /* Silent play remains available. */ }
  }
  function sound(name) {
    if(!book.sound || !context || document.hidden || panel.open) return;
    // Short decaying, inharmonic stone taps. No audio is loaded from the network.
    const pitch = {toss:470,pick:765,flip:610,hit:990,open:640,ready:570}[name] || 266;
    const time = context.currentTime, tail = name === 'hit' ? .19 : .088;
    [1,1.72,2.83].forEach((ratio,i)=>{
      const node=context.createOscillator(), gain=context.createGain();
      node.frequency.setValueAtTime(pitch*ratio,time);
      node.frequency.exponentialRampToValueAtTime(pitch*ratio*(name==='toss'?1.55:name==='late'?.45:.96),time+tail);
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(.074/(1+i*i),time+.004);
      gain.gain.exponentialRampToValueAtTime(.0001,time+tail);
      node.connect(gain).connect(context.destination);
      node.start(time);node.stop(time+tail+.005);
    });
  }
  const attr = (el,text) => { el.title=text;el.setAttribute('aria-label',text); };
  function soundIcon() {
    attr($('sound'),t(book.sound?'off':'on'));
    $('sound').innerHTML=icon(book.sound?'sound':'mute');
  }
  function setLabel(el, name, text) {
    el.querySelector('use').setAttribute('href','#ico-'+name);
    el.querySelector('span').textContent=text;
  }
  function ledger(g,s) {
    const mode=book.mode;
    modes.forEach(b=>{
      b.setAttribute('aria-pressed',b.dataset.mode===mode);
      attr(b,t(b.dataset.mode));
    });
    const level = duel()? t('round',{n:1+Math.floor(g.turn/2)}) : t('level',{n:g.level+1});
    attr($('levels'),duel()?t('duo'):t('map')+' · '+level);
    setLabel($('levels'),duel()?'duo':'levels',level);
    const steps = duel() ? [s.sequence[g.step]] : s.sequence;
    $('steps').replaceChildren();
    for (const [i,n] of steps.entries()) {
      const item=document.createElement('span');
      item.className=i===g.step?'now':i<g.step?'done':'';
      item.textContent=Math.abs(n);
      if(n<0){item.classList.add('back');item.insertAdjacentHTML('beforeend',icon('flip'));}
      attr(item,t('goal',{n:Math.abs(n)})+(n<0?' · '+t('back'):''));
      $('steps').append(item);
    }
    const data = duel()?[[t('player',{p:1}),g.points[0]],[t('player',{p:2}),g.points[1]]]:
      [[t('score'),g.points[0]], ...(mode==='tour'?[[t('best'),book.records[g.level]||'–']]:[])];
    $('score').innerHTML=data.map(([k,v],i)=>'<span class="'+(duel()&&s.player===i?'on':'')+'">'+k+'<b>'+v+'</b></span>').join('');
    const secs = (s.length/1000).toLocaleString(BooplandI18n.language,{maximumFractionDigits:2});
    $('time').querySelector('span').textContent=secs+' s';
  }
  function instructions(g,s) {
    const air=g.phase==='air', hit=g.phase==='hit';
    const end=hit||g.phase==='miss';
    const enough=g.picks.length>=s.count, needsFlip=s.back&&!g.flipped;
    band=air && g.ms>=s.opening*s.length;
    const ready=band&&enough&&!needsFlip;
    let label=t('throw'), symbol='up', tone='', cue='';
    if (air) {
      label=t('catch');symbol='down';
      if(!enough) cue=t('gather',{n:s.count-g.picks.length});
      else if(needsFlip) cue=t('turn');
      else if(!band) cue=t('wait');
      else {cue=t('now');tone='good';}
    } else if(end) {
      if(hit) {
        cue=t(g.perfect?'perfect':'hit')+' +'+g.award;
        tone='good';
      } else {
        tone='bad';cue=t(g.reason,{n:g.reason==='short'?s.count-g.picks.length:s.count});
      }
      if(duel()) {
        symbol=s.final?'replay':'next';
        label=s.final?t('again'):t('pass',{p:2-s.player});
        if(s.final) {cue=winner()+'  '+g.points.join(' – ');tone='good';}
      } else if(!hit) {
        label=t('retry');symbol='replay';
      } else if(s.final) {
        const lastLevel=g.level===R.total-1;
        label=t(lastLevel?'fromStart':'next');symbol=lastLevel?'replay':'next';
        cue=t(completed()===R.total&&lastLevel&&book.mode==='tour'?'finish':'clear')+' · '+cue;
      } else label=t('step',{n:Math.abs(s.sequence[g.step+1])});
    } else {
      cue=t(s.back?'readyBack':s.count===1?'one':'ready',{n:s.count});
      if(duel()) label=t('player',{p:s.player+1})+' · '+t('throw');
    }
    if(g.phase==='ready'&&!duel()&&s.count>1&&!s.back)cue=t('sweepStart',{n:s.count});
    $('cue').textContent=cue;
    $('cue').dataset.tone=tone;
    action.dataset.state=air?(ready?'go':'wait'):'idle';
    setLabel(action,symbol,label);
    flip.hidden=!(air&&needsFlip&&enough);
    $('goal').querySelector('b').textContent=t('goal',{n:s.count})+(s.back?' · '+t('back'):'');
    $('slots').replaceChildren();
    for(let i=0;i<s.count;i++) {
      const slot=document.createElement('i');
      if(i<g.picks.length){
        slot.className='got';
        slot.style.backgroundPosition=[1.1,20.9,40.4,59.8,79.1][g.picks[i]]+'% 88.7%';
      }
      $('slots').append(slot);
    }
    $('goal').setAttribute('aria-label',t('goal',{n:s.count})+' · '+g.picks.length+'/'+s.count);
    document.body.dataset.phase=g.phase;
    document.body.dataset.reason=g.reason;
    document.body.dataset.level=g.level+1;
    document.body.dataset.mode=book.mode;
    dots.forEach((b,i)=>{
      b.setAttribute('aria-label',t('stone',{n:i+1}));
      b.disabled=g.removed.includes(i)||g.picks.includes(i)||end;
      b.tabIndex=air?0:-1;
    });
  }
  function paint() {Art.draw(game(),spec(),clock);}
  function render(layout=false) {
    if(layout){sweep=null;Art.layout(game());}
    ledger(game(),spec());
    instructions(game(),spec());
    soundIcon();
    paint();
  }
  function change(result,index) {
    if(!result)return;
    const g=game();
    if(duel()&&spec().final&&['hit','miss'].includes(g.phase)) book.duelBest=Math.max(book.duelBest,...g.points);
    if ((duel()&&spec().final&&['hit','miss'].includes(g.phase)) ||
        (book.mode==='tour'&&spec().final&&g.level===R.total-1&&g.phase==='hit')) {
      setTimeout(()=>{if(g===game() && !panel.open && !document.hidden)openPanel('result');},780);
    }
    Art.effect(result,clock,index);
    if(g.phase==='miss'||g.phase==='hit') lock=clock+425;
    if(result==='ready')lock=clock+220;
    if(result==='ready'||result==='toss')render(result==='ready');
    else {
      if(!['pick','flip'].includes(result))ledger(g,spec());
      instructions(g,spec());paint();
    }
    sound(result);
    save();
    schedule();
  }
  function sync(now=performance.now()) {
    const dt=Math.max(0,now-last);
    last=Math.max(last,now);
    if(panel.open||document.hidden)return;
    clock+=dt;
    if(game().phase!=='air')return;
    const status=R.advance(book,dt);
    if(status)change(status);
    else if(!band && game().ms >= spec().opening*spec().length) {
      instructions(game(),spec());sound('open');
    }
  }
  let paintedAt = -Infinity;
  function schedule() {
    if(!frame && !panel.open && !document.hidden && (game().phase==='air' || !reduced.matches))
      frame=requestAnimationFrame(tick);
  }
  function tick() {
    frame=0;
    if(panel.open||document.hidden)return;
    sync();
    if(game().phase==='air' || clock<lock+350 || clock-paintedAt>=48) {
      paint();
      paintedAt=clock;
    }
    schedule();
  }
  function run() {
    cancelAnimationFrame(frame);
    last=performance.now();
    tick();
  }
  function input(type,index) {
    if(panel.open||document.hidden)return;
    sync();
    if(clock<lock)return;
    unlockAudio();
    if(type==='pick' && game().phase==='ready') {
      action.animate?.([{boxShadow:'0 0 0 5px #cf9c4d88'},{boxShadow:'0 0 0 10px #cf9c4d00'}],{duration:540});
      return;
    }
    const result = type==='main'?R.press(book):type==='pick'?R.take(book,index):R.flip(book);
    change(result,index);
  }
  // Pointer-down keeps touch latency out of the catch window. Click with detail 0
  // still supports keyboard activation and assistive technology.
  let sweep=null;
  const field=$('field');
  function gather(e) {
    if(!sweep || sweep.id!==e.pointerId) return;
    if(panel.open || game()!==sweep.g || game().phase!=='air' || game().step!==sweep.step) {
      sweep=null;return;
    }
    const to={x:e.clientX,y:e.clientY};
    for(const i of R.crossed(sweep.from,to,sweep.discs)){
      if(game().phase!=='air')break;
      if(!dots[i].disabled)input('pick',i);
    }
    sweep.from=to;
  }
  field.addEventListener('pointermove',gather);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(name,e=>{
    if(sweep?.id!==e.pointerId || (name==='lostpointercapture'&&e.target!==field))return;
    if(name==='pointerup')gather(e);
    sweep=null;
  });
  function wire(el,type,index) {
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||el.disabled)return;
      e.preventDefault();
      const g=game(),old=g.picks.length;
      input(type,index);
      if(type==='pick' && g.phase==='air' && g.picks.length>old && g.picks.length<spec().count){
        const discs=dots.map((dot,i)=>{
          const b=dot.getBoundingClientRect();
          return {i,x:b.left+b.width/2,y:b.top+b.height/2,r:b.width*.37};
        });
        sweep={id:e.pointerId,g,step:g.step,from:{x:e.clientX,y:e.clientY},discs};
        field.setPointerCapture(e.pointerId);
      }
    });
    el.onclick=e=>{if(e.detail===0||!window.PointerEvent)input(type,index);};
  }
  wire(action,'main');
  dots.forEach((el,i)=>wire(el,'pick',i));
  wire(flip,'flip');
  function reset(level) {
    book[book.mode]=R.empty(level);
    Art.effect('ready',clock);
    lock=0;save();render(true);
    closePanel();
  }
  function add(tag,txt,cls='',fn) {
    const el=document.createElement(tag);
    el.textContent=txt;
    if(cls)el.className=cls;
    if(fn)el.onclick=fn;
    $('body').append(el);return el;
  }
  function modalContent() {
    const g=game();
    $('panel-title').textContent=page==='result'?(duel()?winner():t(completed()===R.total?'finish':'clear')):t(page);
    $('body').replaceChildren();
    if(page==='result') {
      const picture=add('canvas','');picture.id='resultArt';
      picture.width=380;picture.height=214;
      Art.result(picture);
      if(duel()) {
        add('p',g.points.join('  –  '),'award');
        add('p',t('best')+' · '+(book.duelBest||'–'),'total');
      } else {
        add('p',t('score')+'  '+g.points[0],'award');
        add('p',overall(),'total');
      }
      add('button',t(duel()?'again':'fromStart'),'primary',()=>reset(0));
      if(!duel())add('button',t('map'),'',()=>openPanel('map'));
      return;
    }
    if(page==='help') {
      ['how1','sweep','how2','how3'].forEach((k,i)=>{
        const row=add('div','','guide');
        const num=document.createElement('strong');
        num.textContent=i+1;
        row.append(num,document.createTextNode(t(k)));
      });
      add('p',t(book.mode==='tour'?'stars':book.mode+'Info'));
      add('small',t('keys'));
    } else if(page==='map') {
      add('p',book.mode==='tour'?overall():t('slowInfo'),'total');
      const grid=add('div','');grid.id='map';
      R.levels.forEach(([seq],i)=>{
        const el=document.createElement('button');
        el.dataset.level=i+1;
        const open=book.mode==='slow'||!i||i===g.level||book.records[i]||book.records[i-1];
        const details=book.mode==='tour'&&book.records[i]?book.records[i]:seq.map(n=>Math.abs(n)+(n<0?icon('flip'):'')).join('·');
        el.disabled=!open;
        el.setAttribute('aria-current',String(g.level===i));
        el.innerHTML=(i+1)+(book.mode==='tour'&&(book.medals & (1<<i))?icon('star'):'')+'<small>'+(open?details:'–')+'</small>';
        attr(el,t('level',{n:i+1})+' · '+(open?seq.map(n=>t('goal',{n:Math.abs(n)})+(n<0?' '+t('back'):'')).join(', '):t('locked')));
        el.onclick=()=>reset(i);
        grid.append(el);
      });
      if(book.mode==='tour')add('small',t('stars'));
    } else {
      if(duel()) {
        add('p',t('duoInfo'));
        add('p',t('best')+' · '+(book.duelBest||'–'),'total');
      } else add('p',book.mode==='tour'?overall():t('slowInfo'),'total');
      if (window.BooplandFeed || transient) add('small',window.BooplandFeed?.saveNote || t('local'));
    }
    if(page==='duo' && !g.turn && g.phase==='ready'){
      add('button',t('begin'),'primary',closePanel);
      return;
    }
    add('button',t('resume'),'primary',closePanel);
    if(page==='pause'||page==='duo'){
      add('button',duel()?t('again'):t('restart'),'',()=>reset(duel()?0:g.level));
      if(!duel())add('button',t('map'),'',()=>openPanel('map'));
    }
  }
  function openPanel(name, frozen = false) {
    if(!panel.open && !frozen)sync();
    cancelAnimationFrame(frame);frame=0;
    if(!panel.open && game().phase==='air')save();
    context?.suspend().catch(()=>{});
    page=name;
    modalContent();
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  function closePanel() {
    if(!panel.open)return;
    page='';
    panel.close();
    if(context)unlockAudio();
    run();
    action.focus({preventScroll:true});
  }
  $('help').onclick=()=>openPanel('help');
  $('pause').onclick=()=>openPanel('pause');
  $('close').onclick=closePanel;
  $('levels').onclick=()=>openPanel(duel()?'duo':'map');
  panel.addEventListener('cancel',e=>{e.preventDefault();closePanel();});
  $('sound').onclick=()=>{
    book.sound=!book.sound;soundIcon();save('sound');
    if(book.sound){unlockAudio();sound('pick');}else context?.suspend().catch(()=>{});
  };
  modes.forEach(el=>el.onclick=()=>{
    const mode=el.dataset.mode;
    sweep=null;
    if(mode===book.mode) {openPanel(duel()?'duo':'map');return;}
    sync();
    // On a first visit to practice, start with the level the player is learning.
    if(mode==='slow' && book.mode==='tour' && !book.slow.level && book.slow.phase==='ready') {
      book.slow=R.empty(book.tour.level);
    }
    book.mode=mode;lock=0;
    Art.effect('ready',clock);save();
    render(true);
    if(game().phase==='air')openPanel('pause',true);
    else if(duel()&&game().phase==='ready'&&game().turn===0)openPanel('duo');
    else action.focus({preventScroll:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.repeat&&['Space','Enter','Escape'].includes(e.code)){e.preventDefault();return;}
    if(panel.open||e.repeat)return;
    if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();openPanel('pause');return;}
    if(e.code==='Space') {
      if(e.target.closest('button:not(#action),a')&&e.target.matches(':focus-visible')&&game().phase!=='air')return;
      e.preventDefault();input('main');
    } else if(/^[1-5]$/.test(e.key)) {
      e.preventDefault();input('pick',Number(e.key)-1);
    } else if(e.code==='KeyF'){e.preventDefault();input('flip');}
  });
  function freeze() {
    sweep=null;
    if(game().phase==='air'&&!panel.open)openPanel('pause',true);
    context?.suspend().catch(()=>{});
    cancelAnimationFrame(frame);frame=0;
  }
  reduced.addEventListener('change',()=>{paint();schedule()});
  window.addEventListener('blur',freeze);
  window.addEventListener('focus',()=>{if(!panel.open&&!document.hidden)run()});
  window.addEventListener('pagehide',freeze);
  window.addEventListener('pageshow',e=>{if(e.persisted&&!panel.open)run();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)freeze();
    else if(!panel.open)run();
  });
  window.addEventListener('boopland:languagechange',()=>{
    render(true);
    if(panel.open)modalContent();
  });
  new ResizeObserver(()=>{sweep=null;Art.layout(game());paint();}).observe($('field'));
  $('art').addEventListener('load',paint);
  render(true);
  if(game().phase==='air')openPanel('pause',true);
  else run();
})();
