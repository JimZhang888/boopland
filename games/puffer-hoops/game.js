(() => {
  'use strict';
  // The common loader owns retries when a preceding script fails.
  if(!window.BooplandI18n||typeof Tide==='undefined'||typeof Sea==='undefined'||!Sea)return;
  const $=s=>document.getElementById(s);
  const t=(key,values)=>BooplandI18n.t('puffer-hoops.'+key,values);
  const key='boopland-puffer-hoops-v1';
  const {charts,hz}=Tide;
  const number=n=>String(n+1).padStart(2,'0');
  let saved={},noStorage=false;
  try {
    const storage=window.BooplandFeed?.storage??localStorage;
    saved=JSON.parse(storage.getItem(key))||{};
  } catch { noStorage=true; }
  let index=window.BooplandFeed?.pick(charts.length)??(Number.isInteger(saved.index)&&charts[saved.index]?saved.index:0);
  let route=charts[index], s=Tide.start(), activeSlow=saved.slow===true;
  let practiced=activeSlow||saved.practiced===true;
  const best=charts.map((_,i)=>[1,2,3,-1].includes(saved.best?.[i])?saved.best[i]:0);
  function valid(p) {
    if (!p||!['swim','ready','miss','win'].includes(p.phase)) return false;
    if(![p.tick,p.passed,p.checkpoint,p.bank,p.stars,p.misses].every(v=>Number.isSafeInteger(v)&&v>=0))return false;
    if(![p.y,p.v,p.r].every(Number.isFinite)||p.y<Tide.roof||p.y>Tide.bed||Math.abs(p.v)>170||p.r<Tide.small||p.r>Tide.full)return false;
    if(p.passed>route.length||p.checkpoint>p.passed||p.stars>p.passed||p.bank>p.checkpoint||p.stars<p.bank)return false;
    if(p.checkpoint!==route.slice(0,p.passed).reduce((v,g,i)=>g.end?i+1:v,0))return false;
    if(![p.ghost,p.release].every(m=>!m||(Number.isInteger(m.tick)&&m.tick>=0&&m.tick<=route.at(-1).tick&&Number.isFinite(m.y))))return false;
    const prev=route[p.passed-1]?.tick||0;
    if(p.phase==='win')return p.passed===route.length && p.tick===prev;
    if(p.passed>=route.length||p.tick<prev)return false;
    if(p.phase==='ready')return p.tick===0;
    return p.phase==='miss'?p.tick===route[p.passed].tick:p.tick<route[p.passed].tick;
  }
  if(valid(saved.s)) s=saved.s;
  function save() {
    try {
      const store=window.BooplandFeed?.storage??localStorage;
      store.setItem(key,JSON.stringify({index,slow:activeSlow,practiced,best,s}));
      noStorage=false;
    } catch { noStorage=true; }
  }
  let panel=null,burst=null,cursor=null,manualFocus=false;
  let last=performance.now(),acc=0,clock=0,source=null,dirty=true;
  let lastCue='',lastKind='',motion=matchMedia('(prefers-reduced-motion:reduce)');
  function element(tag,cls,label) {
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(label)el.textContent=label;
    return el;
  }
  function text(el,label) { if(el.textContent!==label) el.textContent=label; }
  function hud() {
    $('idx').textContent=number(index);
    $('name').textContent=t('r'+index);
    $('count').textContent=s.passed+' / '+route.length;
    $('progressLabel').setAttribute('aria-label',t('hoops',{n:s.passed,m:route.length}));
    $('stars').textContent=s.stars;
    $('starLabel').setAttribute('aria-label',t('stars',{n:s.stars}));
    $('progress').replaceChildren();
    let group;
    route.forEach((g,i)=>{
      if(!i||route[i-1].end) {
        group=element('div');
        $('progress').append(group);
      }
      group.append(element('i',i<s.passed?'done':i===s.passed?'lit':''));
    });
    $('slow').setAttribute('aria-pressed',String(activeSlow));
    $('hold').classList.toggle('retry',s.phase==='miss');
    text($('special'),s.phase==='miss'?t('retry'):'');
    $('hold').setAttribute('aria-label',t(s.phase==='miss'?'retry':'controls'));
    $('sea').setAttribute('aria-label',t(s.phase==='miss'?'retry':'controls'));
    const note=window.BooplandFeed?.saveNote||(noStorage?t('volatile'):'');
    let tip='';
    if(s.phase==='ready') tip=note||t('tip');
    if(s.phase==='swim'&&s.ghost) tip=t('ghost');
    if(s.phase==='miss') tip=t('retry');
    if(activeSlow&&s.phase==='swim'&&!s.ghost)tip=t('practice')+'  ×0.65';
    text($('info'),tip);
    dirty=true;
  }
  function cue(key,kind='') {
    if(key!==lastCue) { lastCue=key; text($('cue'),key?t(key):''); }
    if(kind!==lastKind) { lastKind=kind; $('cue').dataset.kind=kind; }
  }
  function advise(green) {
    const g=route[s.passed];
    if(panel||!g) return cue('');
    if(s.phase==='ready')return cue('go');
    if(s.phase==='miss')return cue(s.r>=g.gap?'large':s.y<g.y?'high':'low','miss');
    if(green)return cue(source?'release':'glide','go');
    const ahead=(g.tick-s.tick)/hz;
    // Give an early size warning without hiding the flight arc or asking
    // for a release if the fish hasn't climbed far enough yet.
    if(ahead<=1) {
      const end=Tide.forecast(s,g).end;
      return cue(end.y>g.y?'rise':'sink');
    }
    if(!source&&Tide.climb(s,g))return cue('rise');
    if(burst&&clock-burst.time<.63&&burst.flag)return cue('bank','go');
    if(g.narrow)return cue('tight');
    if(s.passed<2)return cue('guide');
    cue('');
  }
  function clearInput() {
    source=null;
    $('hold').classList.remove('pressed','resting');
  }
  function change(n) {
    clearInput();
    index=n; route=charts[index]; s=Tide.start(); practiced=activeSlow;
    burst=null; acc=0;
    hidePanel();hud();save();
  }
  function toggleSlow() {
    activeSlow=!activeSlow;
    if(s.phase==='ready')practiced=activeSlow;
    else if(activeSlow)practiced=true;
    hud();save();
  }
  function press(id) {
    if(panel||source||s.phase==='win') return;
    clearFocus();
    if(s.phase==='miss') {
      Tide.retry(s,route);
      burst=null;
      acc=0;
      hud(); save();
    }else if(s.phase==='ready'){
      s.phase='swim'; last=performance.now(); hud();
    }
    source=id;
    $('hold').classList.add('pressed');
    $('hold').classList.remove('resting');
  }
  function release(id) {
    if(source!==id)return;
    if(s.phase==='swim'&&!panel) {
      s.release={tick:s.tick,y:s.y};
      $('hold').classList.add('resting');
    }
    source=null;
    $('hold').classList.remove('pressed');
  }
  function advance() {
    const result=Tide.step(s,route,!!source);
    if(s.ghost && s.tick>s.ghost.tick+30 && s.phase==='swim') {
      s.ghost=null;
      text($('info'),activeSlow?t('practice')+'  ×0.65':'');
    }
    if(!result)return;
    if(result==='miss') {
      clearInput();
      burst=null;
    }else{
      burst={tick:s.tick,y:s.y,time:clock,star:result==='star',flag:route[s.passed-1].end};
      if(s.phase==='win'){
        clearInput();
        if(!practiced) best[index]=Math.max(best[index],Tide.rating(s,route));
        else if(!best[index])best[index]=-1;
        openPanel('win');
      }
    }
    hud();save();
  }
  function badge(score) {
    if(score<0)return t('practice');
    return '★'.repeat(score)+'☆'.repeat(3-score);
  }
  function openPanel(name) {
    clearInput(); clearFocus(); panel=name;dirty=true;
    save();
    $('sheet').hidden=false;
    for(const el of [$('hold'),$('slow'),$('routes'),$('help'),$('pause')])el.inert=true;
    $('close').hidden=name==='win';
    $('heading').textContent=t(name==='win'&&practiced?'trained':name);
    const details=$('details'), actions=$('actions');
    actions.replaceChildren();details.replaceChildren();
    const note=msg=>details.append(element('p','note',msg));
    const add=(label,fn)=>{
      const btn=element('button','',t(label));
      btn.dataset.action=label;
      btn.onclick=fn;
      actions.append(btn);
    };
    const summary=number(index)+'  '+t('r'+index)+'   ·   '+t('hoops',{n:s.passed,m:route.length});
    if(name==='routes'){
      note(t('collection',{n:best.filter(v=>v>0).length,m:charts.length}));
      const grid=element('div','maps');
      charts.forEach((_,i)=>{
        const b=element('button','chart',number(i)+' '+t('r'+i));
        b.setAttribute('aria-current',String(i===index));
        b.append(element('b','',badge(best[i])));
        b.onclick=()=>i===index?closePanel():change(i);
        grid.append(b);
      });
      details.append(grid);
      add('close',closePanel);
    }else if(name==='help'){
      details.append(Sea.picture(false));
      for(const k of ['how','aim','score','keys'])details.append(element('p','',t(k)));
      add('close',closePanel);
    }else if(name==='pause'){
      note(summary);
      note(t('stars',{n:s.stars})+'   ·   '+t('misses',{n:s.misses}));
      note(t('record')+'   '+badge(best[index]));
      if(practiced)note(t('unranked'));
      if(window.BooplandFeed||noStorage)note(window.BooplandFeed?.saveNote||t('volatile'));
      add('resume',hidePanel);
      add('restart',()=>change(index));
      add('routes',()=>openPanel('routes'));
      add('help',()=>openPanel('help'));
    }else {
      details.append(Sea.picture(true,practiced?0:Tide.rating(s,route)));
      note(summary);
      note(t('stars',{n:s.stars})+'   ·   '+t('misses',{n:s.misses}));
      if(practiced) note(t('unranked'));
      else note(t('record')+'   '+badge(best[index]));
      if(index<charts.length-1)add('next',()=>change(index+1));
      else add('routes',()=>openPanel('routes'));
      add('again',()=>change(index));
      if(practiced)add('regular',()=>{activeSlow=false;change(index)});
      else if(index<charts.length-1)add('routes',()=>openPanel('routes'));
    }
    $('dialog').scrollTop=0;
    cursor=name==='routes'?details.querySelector('[aria-current=true]'):actions.firstElementChild;
    cursor.focus({preventScroll:true});
    if(name==='routes')cursor.scrollIntoView({block:'nearest'});
  }
  function hidePanel() {
    clearFocus();
    panel=null; $('sheet').hidden=true;
    for(const el of [$('hold'),$('slow'),$('routes'),$('help'),$('pause')])el.inert=false;
    last=performance.now();dirty=true;
  }
  function closePanel() {
    if(s.phase==='win') { if(panel!=='win')openPanel('win'); return; }
    if(s.phase==='swim'&&panel!=='pause')openPanel('pause');
    else hidePanel();
  }
  function pause() {
    if(panel)closePanel();
    else openPanel('pause');
  }
  $('routes').onclick=()=>openPanel('routes');
  $('pause').onclick=pause;
  $('help').onclick=()=>openPanel('help');
  $('close').onclick=closePanel;
  $('slow').onclick=()=>{
    if(s.phase==='swim')openPanel('pause');
    toggleSlow();
    if(panel)openPanel('pause');
  };
  for(const el of [$('field'),$('hold')]){
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||source||panel) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      press('p'+e.pointerId);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      el.addEventListener(type,e=>release('p'+e.pointerId));
    }
    el.oncontextmenu=e=>e.preventDefault();
  }
  function clearFocus() {
    cursor?.classList.remove('chosen');
    manualFocus=false;
    cursor=null;
    if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function focus(el) {
    cursor?.classList.remove('chosen');
    manualFocus=true; cursor=el;
    cursor.classList.add('chosen'); cursor.focus({preventScroll:true});
    cursor.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function navigate(dir) {
    if(!panel&&s.phase==='swim')openPanel('pause');
    const options=[...(panel?$('sheet'):document).querySelectorAll('a,button')].filter(el=>el.offsetWidth&&!el.inert);
    if(panel)options.push($('back'));
    if(!cursor||!options.includes(cursor))return focus(panel?$('actions').firstChild:$('routes'));
    let delta=dir==='left'||dir==='up'?-1:1;
    if(cursor.matches('.chart')&&(dir==='up'||dir==='down')) {
      const cols=getComputedStyle(cursor.parentNode).gridTemplateColumns.split(' ').length;
      const i=Array.from(cursor.parentNode.children).indexOf(cursor)+cols*delta;
      if(i>=0&&i<charts.length)return focus(cursor.parentNode.children[i]);
      return focus($('actions').firstChild);
    }
    focus(options[(options.indexOf(cursor)+delta+options.length)%options.length]);
  }
  function confirm(id) {
    if(panel||manualFocus) {
      const target=cursor||$('actions').firstChild;
      if(target===$('hold'))press(id);
      else if(target) {
        if(!panel)clearFocus();
        target.click();
      }
    }else press(id);
  }
  const controls=['Space','Enter','ArrowUp','KeyW'];
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.code;
    if(k==='Tab') { cursor?.classList.remove('chosen'); cursor=null;manualFocus=true;return; }
    if(!controls.includes(k)&&!['KeyP','Escape','KeyR','KeyH','ArrowDown','ArrowLeft','ArrowRight'].includes(k))return;
    e.preventDefault();
    if(e.repeat)return;
    if(k==='Escape'||k==='KeyP')pause();
    else if(k==='KeyR')change(index);
    else if(k==='KeyH')openPanel('help');
    else if(k.startsWith('Arrow')&&(panel||manualFocus||k!=='ArrowUp'))navigate(k.slice(5).toLowerCase());
    else confirm('k'+k);
  });
  window.addEventListener('focusin',e=>{if(manualFocus)cursor=e.target});
  window.addEventListener('pointerdown',()=>{cursor?.classList.remove('chosen');manualFocus=false},true);
  window.addEventListener('keyup',e=>release('k'+e.code));

  let padPrev=[],padId=null;
  function pad() {
    let gamepad;
    try {gamepad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false);} catch {return}
    if(!gamepad) {
      if(padId!==null&&source==='pad')suspend();
      padId=null;padPrev=[];return;
    }
    padId=gamepad.index;
    const v=gamepad.buttons.map(b=>b.pressed||b.value>.55);
    v[12]||=gamepad.axes[1]<-.58;v[13]||=gamepad.axes[1]>.58;
    v[14]||=gamepad.axes[0]<-.58;v[15]||=gamepad.axes[0]>.58;
    const hit=n=>v[n]&&!padPrev[n];
    if(hit(9)||hit(1))pause();
    else if(hit(2))change(index);
    else if(hit(3))openPanel('help');
    else if(hit(0))confirm('pad');
    else for(const b of [12,13,14,15])if(hit(b)) {navigate(['up','down','left','right'][b-12]);break;}
    if(!v[0]&&padPrev[0])release('pad');
    padPrev=v;
  }
  function suspend() {
    if(s.phase==='swim'&&!panel)openPanel('pause');
    clearInput();save();last=performance.now();
  }
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else last=performance.now()});
  $('sea').addEventListener('resized',()=>{dirty=true});
  window.addEventListener('boopland:languagechange',()=>{
    lastCue=' ';hud();
    if(panel)openPanel(panel);
  });
  function frame(ms) {
    if(!document.hidden) {
      pad();
      const dt=Math.max(0,Math.min((ms-last)/1000,.1));
      last=ms;
      if(!panel) {
        clock+=dt;
        if(s.phase==='swim') {
          acc+=dt*hz*(activeSlow?.65:1);
          while(acc>=1&&s.phase==='swim'){acc-=1;advance()}
        }
      }
      if(dirty||s.phase==='swim'&&!panel||!motion.matches&&!panel&&s.phase==='ready'){
        advise(Sea.draw(s,route,clock,!!source,burst));
        dirty=false;
      }
    }else last=ms;
    requestAnimationFrame(frame);
  }
  hud();
  if(s.phase==='win')openPanel('win');
  if(s.phase==='swim')openPanel('pause');
  requestAnimationFrame(frame);
})();
