(() => {
  'use strict';
  const {levels,inspect,dirs,hint}=PostRoutes;
  const ledger=PostLedger.open();
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('post99.'+key,values);
  const arrow=dir=>'<svg class="arrow" viewBox="0 0 28 28" aria-hidden="true" fill="none"><g transform="rotate('+({N:0,E:90,S:180,W:270}[dir])+' 14 14)"><path d="m6 13 8-8 8 8M14 6l-.3 17"/></g></svg>';
  const stampIcon=key=>Object.hasOwn(dirs,key)?arrow(key):PostArt.icon(key);
  const number=n=>String(n).padStart(2,'0');
  const signs={N:'↑',E:'→',S:'↓',W:'←'};
  const symbols=ds=>ds.map(d=>signs[d]).join(' ');
  const daily=()=>ledger.isDaily;
  const book=()=>ledger.book;
  const index=()=>book().index;
  const draft=()=>book().drafts[index()];
  const level=()=>daily()?ledger.daily.list[index()]:levels[index()];
  const land=(id,l=level())=>t(l.nodes[id]);
  const name=(i,day)=>day?land(ledger.daily.list[i].stop,ledger.daily.list[i]):t('name'+i);
  const $el=(tag,cls,text)=>{
    const el=document.createElement(tag);el.className=cls;
    if(text!==undefined)el.textContent=text;
    return el;
  };
  function button(label,action,cls=''){
    const el=$el('button',cls);
    el.type='button';el.setAttribute('aria-label',label);el.title=label;
    el.addEventListener('click',action);return el;
  }
  function action(key,fn,cls='action'){
    const b=button(t(key),fn,cls);b.textContent=t(key);return b;
  }
  let running=false,shown=0,trial=null,focus=-1,xy,timer;
  let panel='',chapter=0,detail=0,fromDaily=false,previousFocus;
  function canStamp(){
    return !running&&!draft().delivered&&draft().selected<level().steps;
  }
  function clueText([kind,a,b]){
    if(kind==='go'||kind==='leave')b=t(b)+' '+signs[b];
    else if(b)b=land(b);
    if(typeof a==='string')a=land(a);
    return t(kind,{a,b});
  }
  const oldRefs=[
    ['J','FG'],['FB','CG'],['FGCB','CE'],['J','FGCD'],['EFC','GH'],['EFC','GH','HD']
  ];
  function renderLetter(){
    const l=level(),i=index();
    $('district').textContent=t('district'+l.district);
    $('insignia').innerHTML=PostArt.badge(l.district);
    $('folio').textContent=daily()?t('daily')+' '+(i+1)+'/3':t('letter',{n:i+1});
    $('code').textContent=daily()?ledger.daily.day:'99 / '+number(i+1);
    $('recipient-name').textContent=name(i,daily());
    $('destination').textContent=t('target')+' · '+land(l.stop);
    $('clues').replaceChildren();
    const texts=l.rules?l.rules.map(clueText):oldRefs[i].map((_,j)=>t('clue'+i+j));
    texts.forEach((text,j)=>{
      const row=$el('li','');
      const b=button(text,()=>{focus=focus===j?-1:j;renderState();},'clue');
      b.title=t('preview');b.textContent=text;row.append(b);$('clues').append(row);
    });
    $('closure-key').hidden=!l.closed?.length;
    $('once').hidden=!l.rules;
    document.querySelector('.desk').dataset.district=l.district;
    redrawMap();
  }
  let mapSize, stroke=null, suppressClick=false;
  function redrawMap(resizeOnly=false){
    const town=$('town'), frame=town.parentElement.getBoundingClientRect();
    if(resizeOnly && mapSize?.width===frame.width && mapSize?.height===frame.height)return;
    stroke=null;mapSize=frame;
    // A redraw replaces the SVG pins. Keep a keyboard user at the same landmark.
    const focused=town.contains(document.activeElement) && document.activeElement.dataset.id;
    xy=PostMap.build(town,level(),index(),t);
    trace();
    if(focused && canStamp()){
      for(const pin of town.querySelectorAll('[data-land]')){
        if(pin.dataset.id===focused)pin.focus({preventScroll:true});
      }
    }
  }
  function trace(){
    const l=level(),d=draft(),enabled=canStamp();
    const result=trial||inspect(l,d.stamps,true);
    const preview=!trial;
    const trail=stroke?.moved?stroke.ids:running?result.trail.slice(0,shown+1):result.trail;
    $('town').classList.toggle('drawing',!!stroke?.moved);
    const rule=l.rules?.[focus];
    const refs=focus<0?[]:!l.rules?[...oldRefs[index()][focus]]:rule[0]==='go'?[]:
      rule[0]==='leave'?[rule[1]]:rule.slice(1).filter(x=>typeof x==='string');
    for(const pin of $('town').querySelectorAll('[data-land]')){
      pin.setAttribute('aria-disabled',String(!enabled));
      pin.setAttribute('tabindex',enabled?'0':'-1');
      const id=pin.dataset.id;
      pin.classList.toggle('marked',refs.includes(id));
      pin.classList.toggle('here',id===trail.at(-1));
    }
    $('town').classList.toggle('walking',running);
    $('town').classList.toggle('arrived',d.delivered);
    $('town').classList.toggle('bridges',rule?.[0]==='bridges');
    PostMap.trace($('town'),xy,trail,!stroke&&!running&&result.attempted,preview);
  }
  function renderTools(){
    $('tools').replaceChildren(...Object.keys(dirs).map(dir=>{
      const b=button(t(dir),()=>put(dir),'dir');
      b.dataset.dir=dir;b.innerHTML=arrow(dir);return b;
    }));
  }
  function renderState(){
    const l=level(),d=draft(),i=index(),{stamps,selected,delivered}=d;
    const bad=trial&&!running&&!trial.ok&&trial.reason!=='incomplete'?trial.index:-1;
    const perfect=delivered&&!d.assisted&&!d.failed;
    $('album-count').textContent=ledger.story.done+'/24';
    const dailyLabel=t(daily()?'story':'daily');
    $('daily').title=dailyLabel;$('daily').setAttribute('aria-label',dailyLabel);
    $('daily').querySelector('span').textContent=dailyLabel;
    $('daily').classList.toggle('on',daily());
    $('n-stamps').textContent=stamps.length+' / '+l.steps;
    $('erase').disabled=running||delivered||!stamps.length;
    $('reset').disabled=running||(!stamps.length&&!d.failed&&!d.assisted);
    $('quality-hint').disabled=running||delivered||inspect(l,stamps).ok;
    $('clues').hidden=delivered&&!daily();
    $('reply').hidden=!$('clues').hidden;
    $('reply').textContent=$('reply').hidden?'':note(i);
    const stampKey=[daily(),i,delivered,perfect].join('/');
    if($('portrait').dataset.id!==stampKey){
      $('portrait').dataset.id=stampKey;
      $('portrait').innerHTML=PostArt.stamp(l.nodes[l.stop],number(i+1),l.district,perfect,delivered);
      $('portrait').classList.toggle('pressed',delivered);
    }
    const rule=l.rules?.[focus];
    const outline=rule&&['step','go'].includes(rule[0])?rule[1]:0;
    const nodes=[];
    const active=document.activeElement.closest('.slot')?.dataset.num;
    const route=inspect(l,stamps,true).trail;
    const dirsHere=route.slice(1).map((at,j)=>l.around[route[j]].find(e=>e.to===at).dir);
    const turns=dirsHere.map((dir,j)=>j>0&&dir!==dirsHere[j-1]);
    for(let n=0;n<l.steps;n++){
      const token=stamps[n];
      const b=button(t('stampSlot',{n:n+1,name:token?t(token):t('empty')}),()=>choose(n));
      b.className=['slot',token?'filled':'empty',!running&&!delivered&&n===selected?'selected':'',n===bad?'bad':'',
        running&&n===shown-1?'active':'',outline===n+1||rule?.[0]==='turns'&&turns[n]?'marked':''].join(' ');
      b.setAttribute('aria-pressed',String(n===selected&&!delivered&&!running));
      b.dataset.num=String(n+1);b.disabled=running||delivered||n>stamps.length;
      if(token)b.innerHTML='<span class="stamp-icon">'+stampIcon(token)+'</span><span class="corner">'+(n+1)+'</span>';
      nodes.push(b);
    }
    $('slots').style.setProperty('--count',Math.max(l.steps,6));
    $('slots').replaceChildren(...nodes);
    if(active)nodes[active-1]?.focus({preventScroll:true});
    $('tools').querySelectorAll('button').forEach(b=>{
      b.disabled=!canStamp();
      b.classList.toggle('marked',['go','leave'].includes(rule?.[0])&&rule[2]===b.dataset.dir);
    });
    $('clues').querySelectorAll('button').forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(j===focus));
      b.classList.toggle('failed',bad>=0&&trial.clue===j);
    });
    trace();
    const last=i===(daily()?2:levels.length-1);
    $('send').disabled=!running&&!stamps.length;
    $('send').classList.toggle('pause',running);
    $('send').querySelector('span').textContent=t(running?'pause':delivered?(last?(daily()?'daily':'album'):'next'):'send');
    const status=$('status');
    status.className='status'+(bad>=0?' error':delivered?' success':'');
    let message=t('hint');
    if(running)message=t('running',{n:Math.min(shown+1,stamps.length)});
    else if(delivered)message=(perfect?t('perfect'):t('delivered'))+' · '+land(l.stop);
    else if(trial)message=bad>=0?t('error',{n:bad+1,reason:t(trial.reason==='mismatch'&&trial.clue===0?'firstMismatch':trial.reason,{n:trial.clue+1})}):t('incomplete',{n:l.steps-stamps.length});
    else if(selected<stamps.length)message=t('stampSlot',{n:selected+1,name:t(stamps[selected])})+' · '+t('hint');
    else if(selected===l.steps)message=t('routeFull');
    else if(!stamps.length)message=t('pen');
    else if(l.rules)message=t('preview');
    if(rule?.[0]==='turns'&&!running&&!delivered&&!trial)message='↱ '+turns.filter(Boolean).length+' / '+rule[1]+'  ·  '+message;
    status.textContent=message;
    $('album-count').title=ledger.volatile?t('offline'):t('album');
    $('album-count').classList.toggle('volatile',ledger.volatile);
    if(ledger.volatile)$('album-count').textContent+=' !';
  }
  function choose(n){
    if(running||draft().delivered||n>draft().stamps.length)return;
    const d=draft();
    d.selected=n;
    ledger.save();renderState();$('slots').children[n]?.focus({preventScroll:true});
  }
  function changed(){
    const d=draft();trial=null;d.checked=false;shown=0;
    d.selected=d.stamps.length;
    ledger.save();renderState();
  }
  function put(token){
    if(!canStamp())return;
    const d=draft(),n=d.selected;
    d.stamps[n]=token;changed();
    $('slots').children[n].classList.add('fresh');
  }
  function erase(){
    const d=draft();
    if(running||d.delivered||!d.stamps.length)return;
    d.stamps.splice(Math.min(d.selected,d.stamps.length-1),1);changed();
  }
  function finishTrial(){
    const d=draft(),b=book(),i=index();
    running=false;
    if(trial.ok){
      d.delivered=true;b.done=Math.max(b.done,i+1);d.selected=d.stamps.length;
      if(!d.assisted&&!d.failed)b.stars[i]=true;
    }else{
      d.failed=true;d.checked=true;d.selected=trial.index;
      if(trial.clue>=0)focus=trial.clue;
    }
    ledger.save();renderState();
    if(d.delivered&&(daily()?i===2:i%6===5))openDialog(daily()?'daily':'album');
  }
  function schedule(){
    clearTimeout(timer);
    if(!running||document.hidden||panel)return;
    timer=setTimeout(()=>{
      if(shown<trial.trail.length-1){shown++;renderState();schedule();}
      else finishTrial();
    },matchMedia('(prefers-reduced-motion: reduce)').matches?90:400);
  }
  function play(){
    const d=draft();
    if(running){openDialog('pause');return;}
    if(d.delivered){
      if(index()===(daily()?2:23))openDialog(daily()?'daily':'album');
      else start(index()+1,daily(),index()+1<book().done);
      return;
    }
    if(!d.stamps.length)return;
    trial=inspect(level(),d.stamps);focus=-1;shown=0;running=true;
    if(!trial.ok){d.failed=true;ledger.save();}
    renderState();schedule();
  }
  function loadDesk(){
    clearTimeout(timer);
    running=false;focus=-1;
    const d=draft();
    trial=d.delivered||d.checked?inspect(level(),d.stamps):null;
    shown=trial?trial.trail.length-1:0;
    if(trial?.clue>=0)focus=trial.clue;
    ledger.save();renderAll();
  }
  function start(i,day,restart=false){
    running=false;closeDialog();
    ledger.setMode(day);book().index=i;
    if(restart)book().drafts[i]={stamps:[],selected:0,assisted:false,delivered:false,failed:false,checked:false};
    loadDesk();
  }

  function legendBody(body){
    const grid=$el('div','legend-grid');
    Object.values(level().nodes).forEach(kind=>{
      const b=button(t('mark',{name:t(kind)}),()=>{closeDialog();put(kind);},'legend-item');
      b.innerHTML=PostArt.icon(kind);
      b.append($el('span','',t(kind)));b.disabled=!canStamp();grid.append(b);
    });
    body.append(grid);
  }
  function note(i){
    return t('note'+i);
  }
  function albumBody(body,day){
    const b=day?ledger.daily.book:ledger.story;
    const list=day?ledger.daily.list:levels;
    const base=day?0:chapter*6,end=base+(day?3:6);
    const stars=b.stars.slice(base,end).filter(Boolean).length;
    if(!day){
      const tabs=$el('div','chapters');
      for(let j=0;j<4;j++){
        const tab=button(t('district'+j),()=>{chapter=j;drawDialog();body.querySelectorAll('.chapters button')[j].focus();});
        tab.innerHTML=PostArt.badge(j);
        tab.append($el('span','',Math.min(6,Math.max(0,b.done-j*6))+'/6'));
        tab.setAttribute('aria-pressed',String(chapter===j));tabs.append(tab);
      }
      body.append(tabs);
    }
    const header=$el('div','summary');
    header.append($el('b','',day?ledger.daily.day:t('district'+chapter)),$el('span','stars','★ '+stars+' / '+(end-base)));
    body.append(header);
    if(ledger.volatile)body.append($el('p','warning',t('offline')));
    if(!day&&b.done>=end)body.append($el('p','reply',note(end-1)));
    if(day)body.append($el('p','reply',t('dailyTip')));
    const grid=$el('div','album-grid'+(b.done>=end?' book-open':''));
    for(let i=base;i<end;i++){
      const l=list[i],earned=i<b.done,unlocked=i<=b.done;
      const label=unlocked?name(i,day):t('locked');
      const card=button(number(i+1)+' · '+label+(b.stars[i]?' · '+t('perfect'):''),()=>{
        if(!earned)start(i,day);
        else{detail=i;fromDaily=day;openDialog('detail');}
      },'album-item');
      card.dataset.index=i;card.style.setProperty('--n',i-base);
      card.innerHTML=PostArt.stamp(unlocked?l.nodes[l.stop]:'post',number(i+1),l.district,b.stars[i],earned);
      card.append($el('span','',label));card.disabled=!unlocked;
      card.classList.toggle('pending',unlocked&&!earned);
      grid.append(card);
    }
    body.append(grid);
    const row=$el('div','book-actions');
    if(b.done<list.length)row.append(action('next',()=>start(b.done,day),'send'));
    if(day)row.append(action('story',()=>start(ledger.story.index,false)));
    else row.append(action('daily',()=>openDialog('daily')));
    body.append(row,$el('p','fine',t('perfectTip')));
  }
  function detailBody(body){
    const i=detail,day=fromDaily,l=day?ledger.daily.list[i]:levels[i];
    const b=day?ledger.daily.book:ledger.story;
    const seal=$el('div','souvenir');
    seal.innerHTML=PostArt.stamp(l.nodes[l.stop],number(i+1),l.district,b.stars[i],true);
    body.append(seal,$el('p','reply',day?t('district'+l.district):note(i)));
    const route=$el('p','itinerary',symbols(l.solution.dirs));
    route.setAttribute('aria-label',l.solution.dirs.map(dir=>t(dir)).join(' · '));
    const row=$el('div','book-actions');
    row.append(action(day?'daily':'album',()=>openDialog(day?'daily':'album',true)),action('reopen',()=>start(i,day,true),'send'));
    if(!b.drafts[i].delivered&&b.drafts[i].stamps.length)row.prepend(action('resume',()=>start(i,day)));
    body.append(route,row);
  }
  function drawDialog(){
    $('dialog-title').textContent=panel==='detail'?name(detail,fromDaily):t(panel==='key'?'legend':panel);
    const body=$('dialog-body');body.replaceChildren();
    if(panel==='key')legendBody(body);
    else if(panel==='album'||panel==='daily')albumBody(body,panel==='daily');
    else if(panel==='detail')detailBody(body);
    else if(panel==='help'){
      const guide=$el('ol','guide');
      ['goal','help1','pen','help2','help3','help4','preview','perfectTip'].forEach(key=>guide.append($el('li','',t(key))));
      const courier=$el('div','guide-art');
      courier.innerHTML=PostArt.icon('courier',0,0,70)+arrow('E')+PostArt.icon(level().nodes[level().stop]);
      body.append(courier,guide);
      if(ledger.volatile)body.prepend($el('p','warning',t('offline')));
    }else if(panel==='pause'){
      const row=$el('div','book-actions');
      row.append(action('resume',closeDialog,'send'),action('reset',()=>openDialog('reset')));
      body.append($el('p','reply',t('stepMark',{n:Math.min(shown+1,draft().stamps.length)})),row);
    }else{
      const row=$el('div','book-actions');
      row.append(action('close',closeDialog),action('reset',()=>start(index(),daily(),true),'send'));
      body.append($el('p','reply',t('resetAsk')),row);
    }
    document.querySelector('.dialog-card').scrollTop=0;
  }
  function openDialog(kind,keep=false){
    if(!panel)previousFocus=document.activeElement;
    if(kind==='album'&&!keep)chapter=Math.floor(ledger.story.index/6);
    panel=kind;clearTimeout(timer);drawDialog();
    if(!$('dialog').open){
      $('dialog').showModal();
      document.querySelector('.dialog-card').scrollTop=0;
    }
    $('close').focus({preventScroll:true});
  }
  function resume(){
    if($('dialog').open||!panel)return;
    panel='';
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    schedule();
  }
  function closeDialog(){
    if($('dialog').open)$('dialog').close();
    resume();
  }
  function renderAll(){
    renderLetter();renderTools();renderState();
    if(panel)drawDialog();
  }
  function refreshDay(){
    if(!ledger.refresh())return;
    const restoreSend=panel==='daily'&&document.activeElement?.matches('#dialog .send');
    if(daily()){closeDialog();loadDesk();openDialog('daily');}
    else{
      if(panel==='daily'||panel==='detail'&&fromDaily)openDialog('daily');
      ledger.save();
    }
    if(restoreSend)document.querySelector('#dialog .send')?.focus();
  }
  GameQuality.button('quality-hint','hint',()=>{
    if(running||draft().delivered||panel)return;
    const suggestion=hint(level(),draft().stamps);
    if(suggestion){draft().assisted=true;draft().selected=suggestion.index;put(suggestion.token);}
  },$('reset'));
  for(const key of ['key','help','album','reset'])$(key).addEventListener('click',()=>openDialog(key));
  $('daily').addEventListener('click',()=>{
    refreshDay();
    if(daily())start(ledger.story.index,false);
    else openDialog('daily');
  });
  $('dialog').addEventListener('close',resume);
  $('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))closeDialog();});
  $('close').addEventListener('click',closeDialog);
  $('erase').addEventListener('click',erase);
  $('send').addEventListener('click',play);
  const town=$('town');
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(town.getScreenCTM().inverse());
  town.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||running||draft().delivered||panel)return;
    suppressClick=false;
    const pin=e.target.closest('[data-id]');
    if(!pin)return;
    const d=draft(), ids=inspect(level(),d.stamps,true).trail;
    const at=ids.lastIndexOf(pin.dataset.id);
    if(at<0)return;
    pin.setPointerCapture(e.pointerId);
    stroke={id:e.pointerId,ids:ids.slice(0,at+1),last:point(e),draft:d,original:d.stamps.join(','),moved:false};
  });
  function drag(e){
    if(stroke?.id!==e.pointerId)return;
    if(panel||running||draft()!==stroke.draft||draft().delivered||draft().stamps.join(',')!==stroke.original){
      stroke=null;renderState();return;
    }
    const p=point(e),{last}=stroke;
    const steps=Math.min(100,Math.ceil(Math.hypot(p.x-last.x,p.y-last.y)/12));
    const before=stroke.ids;
    // Sample the segment so a fast swipe across two roads cannot skip a pin.
    for(let i=1;i<=steps;i++){
      const x=last.x+(p.x-last.x)*i/steps,y=last.y+(p.y-last.y)*i/steps;
      let distance=35,near;
      for(const [id,[u,v]] of Object.entries(xy)){
        const d=Math.hypot(x-u,(y-v+16)*.79);
        if(d<distance){near=id;distance=d;}
      }
      if(near)stroke.ids=PostRoutes.drawStep(level(),stroke.ids,near);
    }
    stroke.last=p;
    if(before!==stroke.ids){
      stroke.moved=true;trace();
      $('n-stamps').textContent=(stroke.ids.length-1)+' / '+level().steps;
    }
  }
  // Stop a quick finger stroke becoming a compositor fling. Otherwise its
  // first follow-up tap can be eaten before Send sees a click.
  town.addEventListener('touchmove',e=>{
    if(stroke&&e.cancelable)e.preventDefault();
  },{passive:false});
  town.addEventListener('pointermove',drag);
  town.addEventListener('pointerup',e=>{
    drag(e);
    if(stroke?.id!==e.pointerId)return;
    const {ids,moved}=stroke;stroke=null;
    if(!moved)return;
    suppressClick=true;
    draft().stamps=ids.slice(1).map(id=>level().nodes[id]);
    changed();
  });
  for(const event of ['pointercancel','lostpointercapture'])town.addEventListener(event,e=>{
    if(stroke?.id===e.pointerId){stroke=null;renderState();}
  });
  $('town').addEventListener('click',e=>{
    if(suppressClick&&e.detail){suppressClick=false;return;}
    const node=e.target.closest('[data-land]');if(node)put(node.dataset.land);
  });
  $('town').addEventListener('keydown',e=>{
    const node=e.target.closest('[data-land]');
    if(node&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)put(node.dataset.land);}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      if(panel)closeDialog();else if(running)openDialog('pause');else {focus=-1;renderState();}
      e.preventDefault();return;
    }
    if(panel||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
    const dir={ArrowUp:'N',ArrowRight:'E',ArrowDown:'S',ArrowLeft:'W'}[e.key];
    if(dir){e.preventDefault();if(!e.repeat)put(dir);}
    else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();if(!e.repeat)erase();}
    else if(e.key==='Enter'&&!e.target.closest('button,a,[data-land]')){e.preventDefault();if(!e.repeat)play();}
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)refreshDay();
    schedule();
  });
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  window.addEventListener('pageshow',()=>{refreshDay();schedule();});
  window.addEventListener('boopland:languagechange',renderAll);
  if(window.BooplandDay)window.BooplandDay.onChange(refreshDay);
  else setInterval(()=>{if(!document.hidden)refreshDay();},15000);
  loadDesk();
  new ResizeObserver(()=>redrawMap(true)).observe($('town').parentElement);
})();
