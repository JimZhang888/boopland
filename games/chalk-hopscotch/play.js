(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {courses,step,rating,round,land,winner,valid}=Hop;
  const {t}=BooplandI18n;
  const board=Chalk.drawing($('board'));
  const slot='boopland.chalk-hopscotch.v1';
  let run=round(0),duel=false,first=null,sound=true,saving=true;
  const records={};
  function* recordKeys() {
    for(const c of courses) for(const n of c.bags) {
      yield c.id+'-'+n;
      yield 'm'+c.id+'-'+n;
    }
  }
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      for (const key of recordKeys()) {
        const ms = other.records?.[key];
        if (Number.isSafeInteger(ms) && ms > 0)
          next.records[key] = Math.min(ms,next.records[key] || Infinity);
      }
      if (valid(other.run) && JSON.stringify(next.run) === JSON.stringify(before.run))
        for (const k of ['run','duel','first']) next[k] = other[k];
    }
  });
  function load() {
    try {
      const saved=JSON.parse(tabSave.getItem(slot));
      if(!saved) return;
      sound=saved.sound!==false;
      for(const key of recordKeys()) {
        const ms=saved.records?.[key];
        if(Number.isSafeInteger(ms)&&ms>0) records[key]=ms;
      }
      if(valid(saved.run)) {
        const s=saved.run;
        run=Object.assign(round(s.id,s.bag,s.marks),{k:s.k,foot:s.foot,ms:s.ms,miss:s.miss,
          phase:s.phase,record:s.record===true});
        duel=saved.duel===true;
        if(duel && valid(saved.first) && ['won','lost'].includes(saved.first.phase) &&
            saved.first.id===s.id && s.bag===saved.first.bag && (s.marks||0)===(saved.first.marks||0)) first=saved.first;
      }
    } catch(err) { if(!(err instanceof SyntaxError)) saving=false; }
  }
  function save() {
    try {
      tabSave.setItem(slot,JSON.stringify({run,duel,first,sound,records}));
      saving=true;
    } catch { saving=false; }
  }
  load();
  const pick=window.BooplandFeed?.pick(courses.length);
  if(pick!=null) run=round(pick);
  let overlay='',chapter=0,priorFocus=null,clock=null,started=0,clockId=0,audio,until=0;
  let prefixUntil=0,guideParent='';
  const course=()=>courses[run.id];
  const player=()=>t('player',{p:first?2:1});
  const time=ms=>(ms/1000).toFixed(2).replace('.',/^(de|es|fr|pt)/.test(BooplandI18n.language)?',':'.');
  const stamp=ms=>ms?time(ms)+' s':'—';
  const keyFor=(c,n)=>(run.marks?'m':'')+c.id+'-'+n;
  function best(c,n) {
    if(n)return records[keyFor(c,n)];
    const times=c.bags.map(v=>records[keyFor(c,v)]).filter(Boolean);
    return times.length?Math.min(...times):0;
  }
  const level=c=>String(c.id+1).padStart(2,'0')+' · '+t('c'+c.id);
  const goals=c=>t('goals',{a:stamp(c.goals[0]),b:stamp(c.goals[1])});
  const el=(tag,klass,text)=>{
    const item=document.createElement(tag);
    if(klass)item.className=klass;
    if(text!=null)item.textContent=text;
    return item;
  };
  function button(text,fn,klass='') {
    const item=el('button',klass,text);
    item.onclick=fn;
    return item;
  }
  function picture(type,mood='calm',w=240,h=160) {
    const item=el('canvas');item.width=w;item.height=h;
    item.setAttribute('aria-hidden','true');Chalk.icon(item,type,mood);
    return item;
  }
  function stars(count) {
    const s=el('span','stars');
    s.setAttribute('role','img'); s.setAttribute('aria-label',t('rating',{n:count}));
    for(let i=0;i<3;i++) {
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.innerHTML='<use href="#star"/>';
      if(i<count)svg.classList.add('lit');
      s.append(svg);
    }
    return s;
  }
  function elapsed() {
    return clock===null?run.ms:Math.max(0,Math.round(performance.now()-started));
  }
  function tick() {
    $('timer').textContent=time(elapsed());
  }
  function stopClock() {
    if(clock===null) return;
    run.ms=elapsed();
    clearInterval(clockId);clock=null;
    tick();
  }
  function resumeClock() {
    if(run.phase!=='play'||overlay||document.hidden||clock!==null) return;
    started=performance.now()-run.ms;
    clock=run;
    clockId=setInterval(tick,39);tick();
  }
  // Short impacts synthesized on interaction, no audio assets required.
  function fx(which) {
    if(!sound || document.hidden) return;
    try {
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const knock=(freq,end,length,volume,delay=0,type='sine')=>{
        const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime+delay;
        o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+length);
        v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime(volume,now+.005);
        v.gain.exponentialRampToValueAtTime(.0001,now+length);
        o.connect(v);v.connect(audio.destination);o.start(now);o.stop(now+length+.015);
      };
      if(which==='lost') knock(210,63,.30,.12,0,'triangle');
      else if(which==='toss') knock(350,100,.21,.10);
      else if(which==='pickup'||which==='won') {
        knock(440,850,.12,.08); knock(910,1310,.20,.045,.063);
      } else {
        knock(which==='right'?234:180,85,.115,.12);
        knock(740,330,.055,.032,0,'triangle');
        if(which==='both')knock(230,107,.11,.10,.038);
      }
    } catch { /* Silent mode on browsers without Web Audio. */ }
  }
  function prepare(id=run.id) {
    stopClock();first=null;
    const marks=run.marks?Hop.markings(courses[id],run.id===id?run.marks:0):0;
    run=round(id,0,marks);until=0;
    hideOverlay();save();render();
  }
  function toss(n,second=false) {
    if(!course().bags.includes(n) || document.hidden) return;
    if(!second) first=null;
    const start=round(run.id,0,run.marks);
    run=round(run.id,n,run.marks);until=0;
    hideOverlay();render(start);resumeClock();save();fx('toss');
  }
  function jump(foot) {
    if(document.hidden||overlay||run.phase!=='play')return;
    const before={...run}, goal=land(run,foot);
    run.ms=elapsed();
    if(run.phase!=='play') {
      stopClock();run.ms=Math.max(10,Math.round(run.ms/10)*10);
      if(run.phase==='won') {
        const old=best(course(),run.bag);
        if(!old || run.ms<old) {
          records[keyFor(course(),run.bag)]=run.ms;
          run.record=!!old;
        }
      }
      until=performance.now()+240;
    }
    render(before); save();
    fx(run.phase!=='play'?run.phase:goal.pickup?'pickup':foot);
  }
  function updateSound() {
    const word=t(sound?'mute':'unmute');
    $('sound').title=word;$('sound').setAttribute('aria-label',word);
    $('sound').querySelector('use').setAttribute('href',sound?'#speaker':'#quiet');
  }
  function display(top,title,sub,art,mood='calm') {
    $('eyebrow').textContent=top;
    $('prompt').textContent=title;
    $('preview').textContent=sub;
    Chalk.icon($('token'),art,mood,true);
  }
  function setNote(key,values) {
    $('note').textContent=t(key,values);
  }
  function keyboardFocus(n) {
    const item=$('pad').querySelector('[data-throw="'+n+'"]');
    item?.focus({preventScroll:true});
  }
  function buildThrows(c) {
    prefixUntil=0;
    const pad=$('pad');
    pad.replaceChildren();pad.className=c.bags.length>4?'many':'';
    for(const n of c.bags) {
      const label=t('choose',{n});
      const b=button('',()=>toss(n),'choice'+(!c.id&&n===5?' suggest':''));
      b.dataset.throw=n; b.setAttribute('aria-label',label+(best(c,n)?' · '+stamp(best(c,n)):''));
      b.title=label;
      b.append(el('b','',n),el('small','',best(c,n)?stamp(best(c,n)):t('throwBtn')));
      pad.append(b);
    }
    resizeHits();
  }
  function resizeHits() {
    $('hits').replaceChildren();
    if(run.phase!=='toss')return;
    board.targets().forEach(({n,x,y,width,height})=>{
      const hit=button('',()=>toss(n));hit.dataset.cell=n;
      hit.tabIndex=-1;hit.setAttribute('aria-label',t('choose',{n}));
      hit.style.cssText=`left:${x}%; top:${y}%; width:${width}%; height:${height}%`;
      $('hits').append(hit);
    });
  }
  function buildFeet() {
    const pad=$('pad');
    pad.replaceChildren();pad.className='';
    for(const [i,foot] of ['left','both','right'].entries()) {
      const b=button('',()=>jump(foot),foot); b.dataset.foot=foot;
      const name=el('span','',t(foot)),kbd=el('kbd','',['←','↑','→'][i]);
      kbd.setAttribute('aria-hidden','true');
      name.append(kbd);b.append(picture(foot),name);
      b.setAttribute('aria-keyshortcuts',['ArrowLeft A','ArrowUp S Space','ArrowRight D'][i]);
      pad.append(b);
    }
  }
  function resultButton(key,fn,primary=false) {
    const b=button(t(key),()=>{if(performance.now()>=until)fn()},'result'+(primary?' primary':''));
    b.dataset.action=key;
    $('pad').append(b);
  }
  function guideFor(goal) {
    if(goal.marked) return 'markedHint';
    if(goal.blocked) return goal.pickup?'pickupHint':'bagHint';
    if(run.k===run.pickupAt) return 'got';
    if(run.k===course().rows.length) return 'turned';
    return goal.need==='one'?'singleHint':'pairHint';
  }
  function scoreLine(state) {
    return state.phase==='won'?stamp(state.ms):t('hops',{n:state.k});
  }
  function results(c,goal) {
    const won=run.phase==='won',end=duel&&first;
    const tag=duel?player():level(c);
    const reason=won?'win':goal.marked?'bad_mark':goal.blocked?'bad_bag':'bad_'+goal.need;
    const correction=won?'':t('missed',{a:t(run.miss),b:t(goal.need)});
    const outcome=end?winner(first,run):null;
    const allClear=courses.every(v=>best(v));
    const title=end?outcome?t('wins',{p:outcome}):t('tie'):
      !won?t(reason):!duel&&allClear&&c.id===courses.length-1?t('complete'):t(run.record?'record':'win');
    const info=end?'① '+scoreLine(first)+'　② '+scoreLine(run):
      won?stamp(run.ms)+' · '+t('rating',{n:rating(c,run.ms)}):correction;
    display(end?t('duel'):tag,title,info,won?'bag':run.miss,won?'happy':'oops');
    if(won&&!end) {
      $('preview').textContent=stamp(run.ms);
      $('preview').append(stars(rating(c,run.ms)));
    }
    const pad=$('pad');pad.replaceChildren();pad.className='';
    if(duel) {
      if(!first) resultButton('pass',()=>showOverlay('pass'),true);
      else {
        resultButton('rematch',()=>toss(run.bag),true);
        resultButton('change',()=>prepare());
      }
    } else {
      if(won) {
        if(c.id===courses.length-1) resultButton('routes',()=>showOverlay('routes'),true);
        else resultButton('next',()=>prepare(c.id+1),true);
      }
      resultButton('again',()=>toss(run.bag),!won);
      resultButton('change',()=>prepare());
    }
    $('note').textContent=won?goals(c):end?t(reason)+' · '+correction:t(goal.marked?'markedHint':goal.blocked?'bagHint':goal.need==='one'?'singleHint':'pairHint',{n:run.bag});
  }
  function render(before=null) {
    const c=course(),goal=step(c,run.bag,run.k,run.marks),next=step(c,run.bag,run.k+1,run.marks);
    const tossPhase=run.phase==='toss';
    const pb=best(c,run.bag);
    $('routeName').textContent=(run.marks?'⇄ ':'')+level(c);
    $('routes').setAttribute('aria-label',t('routes')+' · '+level(c));
    $('race').querySelector('span').textContent=t(duel?'solo':'duel');
    $('race').setAttribute('aria-pressed',String(duel));
    $('progress').textContent=run.k+' / '+c.way.length;
    $('best').textContent=t('best',{t:stamp(pb)});
    $('pause').disabled=!!overlay&&overlay!=='pause';
    $('board').setAttribute('aria-label',level(c)+' · '+(tossPhase?t('toss'):
      goal?t('now',{foot:t(goal.need)}):t('win')));
    tick();updateSound();
    document.body.dataset.phase=run.phase;
    board.show(run,before);
    if(!tossPhase)$('hits').replaceChildren();
    if(tossPhase) {
      display(window.BooplandFeed?.saveNote||(!saving?t('session'):duel?player():t('area'+c.chapter)+' · '+t('hops',{n:c.way.length})),t('toss'),t(run.marks?'markedHint':'intro'),'bag');
      buildThrows(c);
      const toggle=button((run.marks?'✓ ':'⇄ ')+t('marks'),()=>{
        run.marks=run.marks?0:Hop.markings(c);
        save();render();$('note').querySelector('button').focus({preventScroll:true});
      },'marks');
      toggle.setAttribute('aria-pressed',String(!!run.marks));
      toggle.title=t('markedHint');
      $('note').replaceChildren(toggle);
    } else if(run.phase==='play') {
      let tag=t(goal.back?'back':'up')+(goal.back?' ↓':' ↑');
      if(duel)tag=player()+' · '+tag;
      if(goal.pickup)tag+=' · '+t('pick');
      if(goal.turn)tag+=' · '+t('turn');
      display(tag,t('now',{foot:t(goal.need)}),next?t('then',{foot:t(next.need)}):t('last'),goal.need);
      if(before?.phase!=='play')buildFeet();
      setNote(guideFor(goal),{n:run.bag});
    } else results(c,goal);
  }

  function hideOverlay() {
    if(!overlay)return;
    if(overlay==='guide'&&guideParent){
      overlay=guideParent;guideParent='';
      $('pause').disabled=overlay!=='pause';
      refreshOverlay();$('close').focus({preventScroll:true});
      return;
    }
    overlay='';$('layer').hidden=true;$('page').replaceChildren();
    $('pause').disabled=false;
    document.querySelector('main').inert=false;
    if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
    board.stop(false);
    resumeClock();
  }
  const page=$('page');
  function actions(...choices) {
    const list=el('div','actions');
    for(const [key,fn,primary] of choices) {
      const b=button(t(key),fn,primary?'primary':'');
      b.dataset.action=key;list.append(b);
    }
    page.append(list);
  }
  function routePage() {
    const tabs=el('div','tabrow');
    for(let i=0;i<3;i++){
      const tab=button(t('area'+i),()=>{chapter=i;refreshOverlay();page.querySelector('.selected').focus()},i===chapter?'selected':'');
      tab.dataset.area=i;tab.setAttribute('aria-pressed',String(i===chapter));tabs.append(tab);
    }
    page.append(tabs);
    for(const c of courses.filter(c=>c.chapter===chapter)) {
      const record=best(c);
      const row=button('',()=>prepare(c.id),'sheetBtn'+(run.id===c.id?' here':''));
      row.dataset.route=c.id;
      row.append(el('b','',String(c.id+1).padStart(2,'0')));
      const label=el('span','',t('c'+c.id));
      label.append(el('small','',t('hops',{n:c.way.length})+' · '+(record?stamp(record):t('fresh'))));
      row.append(label,stars(rating(c,record)));page.append(row);
    }
    const sum=courses.reduce((total,c)=>total+rating(c,best(c)),0);
    if(run.marks) page.append(el('p','small','⇄ '+t('marks')));
    page.append(el('p','small',sum+' / 36 · '+t('medals')));
    if(run.phase==='play'||first)page.append(el('p','small',t('switch')));
  }
  function instructions() {
    for(const [art,key] of [['bag','aimHelp'],['both','feetHelp'],['right','backHelp']]){
      const line=el('div','guideRow');
      line.append(picture(art),el('p','',t(key)));page.append(line);
    }
    page.append(el('h3','',t('marks')),el('p','',t('markedHint')),el('p','',t('startNote')));
    page.append(el('h3','',level(course())),el('p','',goals(course())),el('p','',t('medals')),
      el('h3','',t('duel')),el('p','',t('raceHelp')),el('p','small',t('keys')));
    actions([guideParent?'close':'resume',hideOverlay,true]);
  }
  function refreshOverlay() {
    page.replaceChildren();
    $('dialog').scrollTop=0;
    $('dialog').dataset.view=overlay;
    $('dialogTitle').textContent=t(overlay==='mode'?duel?'solo':'duel':overlay);
    switch(overlay) {
      case 'routes': routePage();break;
      case 'guide':instructions();break;
      case 'mode':
        page.append(picture('both','happy'),el('p','',t(duel?'startNote':'raceHelp')));
        if(run.phase==='play'||first) page.append(el('p','small',t('switch')));
        actions(['close',hideOverlay],['go',()=>{duel=!duel;prepare()},true]);break;
      case 'pass':
        page.append(picture('bag','happy'),el('p','big',t('player',{p:2})),el('p','',t('ready',{n:run.bag})),
          el('p','small',t('player',{p:1})+' · '+scoreLine(run)));
        actions(['throwBtn',()=>{first={...run};toss(run.bag,true)},true]);break;
      default:
        page.append(picture('both'),el('p','big',level(course())),el('p','',(duel?player()+' · ':'')+
          run.k+' / '+course().way.length+' · '+stamp(run.ms)),el('p','small',goals(course())));
        if(!saving || window.BooplandFeed)page.append(el('p','small',window.BooplandFeed?.saveNote||t('session')));
        actions(['reset',()=>prepare()],['resume',hideOverlay,true]);
    }
  }
  function showOverlay(name) {
    if(!overlay) priorFocus=document.activeElement;
    if(name==='guide')guideParent=overlay;
    if(clock!==null){stopClock();save();}
    board.stop(true);
    if(!overlay)chapter=course().chapter;
    overlay=name;$('layer').hidden=false;
    $('pause').disabled=name!=='pause';
    document.querySelector('main').inert=true;
    refreshOverlay();
    // Keep the handoff deliberate. Enter acts on the focused button.
    const primary=page.querySelector('[data-action=throwBtn]');
    (primary||$('close')).focus({preventScroll:true});
  }
  $('routes').onclick=()=>showOverlay('routes');
  $('help').onclick=()=>overlay==='guide'?hideOverlay():showOverlay('guide');
  $('race').onclick=()=>showOverlay('mode');
  $('pause').onclick=()=>overlay?hideOverlay():showOverlay('pause');
  $('close').onclick=hideOverlay;
  $('layer').onclick=e=>{if(e.target===$('layer'))hideOverlay()};
  $('sound').onclick=()=>{
    sound=!sound;
    if(sound)fx('right');else audio?.suspend().catch(()=>{});
    updateSound();if(clock!==null)run.ms=elapsed();save();
  };
  document.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Enter'){e.preventDefault();return;}
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||document.hidden)return;
    const k=e.key.toLowerCase();
    if(k==='escape'||k==='p') {
      e.preventDefault();if(overlay)hideOverlay();else showOverlay('pause');return;
    }
    if(overlay)return;
    if(k==='?'){e.preventDefault();showOverlay('guide');return}
    if(k==='m'){e.preventDefault();$('sound').click();return}
    if(run.phase==='toss') {
      const bags=course().bags;
      if(/^[0-9]$/.test(k)) {
        // No bag can occupy 1. Use it as the tens digit on longer routes.
        const now=performance.now(), tens=prefixUntil>now;
        prefixUntil=0;
        if(!tens && k==='1' && bags.at(-1)>=10) {
          e.preventDefault();prefixUntil=now+1800;
          keyboardFocus(bags.find(n=>n>=10));
        } else {
          const n=tens?10+Number(k):Number(k)||10;
          if(bags.includes(n)){e.preventDefault();toss(n)}
        }
      } else if(k==='arrowleft'||k==='arrowright') {
        e.preventDefault();
        prefixUntil=0;
        const i=bags.indexOf(Number(document.activeElement.dataset.throw));
        keyboardFocus(bags[i<0?0:(i+(k==='arrowleft'?-1:1)+bags.length)%bags.length]);
      } else if(k==='enter'&&e.target===document.body) {
        e.preventDefault();toss(!run.id?5:bags[0]);
      }
    } else if(run.phase==='play'){
      const map={arrowleft:'left',arrowup:'both',arrowright:'right',a:'left',s:'both',d:'right',' ':'both'};
      if(Object.hasOwn(map,k)){
        if(k===' '&&e.target.closest('header'))return;
        e.preventDefault();jump(map[k]);
      }
    } else if(performance.now()>=until) {
      if(k==='r'&&!duel){e.preventDefault();toss(run.bag)}
      if(k==='enter'&&e.target===document.body){e.preventDefault();$('pad').querySelector('.primary')?.click()}
    }
  });
  function away() {
    if(run.phase==='play'&&!overlay)showOverlay('pause');
    board.stop(true);audio?.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)away();
    else if(!overlay)board.stop(false);
  });
  window.addEventListener('blur',()=>{if(run.phase==='play'&&!overlay)away();});
  window.addEventListener('pagehide',away);
  window.addEventListener('pageshow',e=>{if(e.persisted&&!overlay)board.stop(false)});
  window.addEventListener('boopland:languagechange',()=>{
    render();if(overlay)refreshOverlay();
  });
  new ResizeObserver(resizeHits).observe($('board'));
  render();
  if(run.phase==='play')showOverlay('restore');
  else save();
})();
