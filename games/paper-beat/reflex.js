(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const {levels, Session, restore, answer, calibrate, summarize} = BeanDesk;
  const t = (key,params)=>BooplandI18n.t(key.startsWith('beat.')?key:'beans.'+key,params);
  const desk=$('desk'), studio=$('studio'), concert=document.querySelector('.game-shell');
  const key='boopland-paper-beat-visual-v1';
  let profile=restore(), temporary=false;
  try { profile=restore(JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key))); } catch { /* optional */ }
  function save() {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(profile)); temporary=false; }
    catch { temporary=true; }
  }
  let page='', session, log=[], focusCards=[], cursor=0, errorsOnly=false, mode='test';
  let pausedAt=null, origin=0, raf=0, painted='', samples=[], measuring=null, tuneHint='', hint=false;
  const held=new Map();
  const time=()=>performance.now()-origin;
  const level=()=>levels[profile.index];
  const record=()=>profile.records[profile.index];
  const label=bit=>t(['pass','left','right','pair'][bit]);
  const ms=value=>value==null?'—':value+' ms';
  const stars=n=>'<span class="stars">'+'★'.repeat(n)+'<i>'+'☆'.repeat(3-n)+'</i></span>';
  const btn=(action,text,cls='secondary')=>'<button class="'+cls+'" data-act="'+action+'">'+text+'</button>';
  const back=()=>btn('menu',t('menu'));
  const actions=(...buttons)=>'<div class="choices">'+buttons.join('')+'</div>';
  const symbol={L:'leaf-bean',S:'star-bean',X:'stone'};
  function picture(card, mood='') {
    return '<div class="twins '+mood+(card.length>2?' roll':'')+'" aria-hidden="true">'+[...card].map((item,i)=>
      '<svg viewBox="0 0 160 160"><use href="#pocket"/>'+
      (symbol[item]?'<use class="bud" href="#'+symbol[item]+'"/>':mood==='waiting'?'<text x="80" y="91">?</text>':'')+
      '</svg>').join('')+'</div>';
  }
  const levelName=()=> '0'+(profile.index+1)+' · '+t('level'+profile.index);
  const metric=(key,value)=>'<div><small>'+t(key)+'</small><b>'+value+'</b></div>';
  function goals(n) {
    return '<div class="goals">'+[t('ok')+' ≥ '+level().pass+'/'+level().total,
      t('beat.combo')+' ≥ '+level().chain, t('perfect')+' · '+t('median')+' ≤ '+ms(level().fast)]
      .map((text,i)=>'<span class="'+(i<n?'earned':'')+'">'+(i<n?'★':'☆')+' '+text+'</span>').join('')+'</div>';
  }
  function menu() {
    const rec=record(),i=profile.index;
    return '<section class="catalog paper-panel"><div class="sheets">'+levels.map((_,j)=>
      '<button data-act="pick'+j+'" aria-pressed="'+(i===j)+'"><span>0'+(j+1)+'</span><b>'+t('level'+j)+'</b>'+stars(profile.records[j].stars)+'</button>'
    ).join('')+'</div><div class="preview">'+picture(['LS','LX','LS','SL','L__S','XSXXLX'][i],'sample')+
      '<h2>'+levelName()+'</h2><p>'+t('tip'+i)+'</p>'+goals(rec.stars)+
      '<div class="ledger">'+t('record')+' '+(rec.best||'—')+(temporary?' · '+t('unsaved'):'')+'</div>'+
      actions(btn('study',t('study')),btn('test',t('test'),'primary'))+'</div>'+
      '<div class="extras">'+btn('tune',t('tune')+' · '+ms(profile.tolerance),'subtle')+
      (rec.log.length?btn('last',t('last'),'subtle'):'')+'</div></section>';
  }
  function pads(calibration=false) {
    const button=(bit,text,cls,keys)=>'<button class="pad '+cls+'" data-bit="'+bit+'" aria-pressed="false">'+text+'<kbd>'+keys+'</kbd></button>';
    const middle=!calibration && profile.index>=2;
    return '<div class="bean-pads">'+button(1,label(1),'pad-left','F / ←')+
      (middle?button(3,label(3),'both','F + J'):'')+button(2,label(2),'pad-right','J / →')+'</div>';
  }
  function trial() {
    return '<section class="trial paper-panel"><div class="count" id="bean-count"></div>'+
      '<div id="trail" aria-hidden="true"></div>'+
      '<div class="timer"><i id="sand"></i></div><div class="scene" id="scene"></div>'+
      '<div id="signal" role="status"></div>'+pads()+
      '<div id="coach"></div></section>';
  }
  function drawTrial() {
    const s=session, last=s.log.at(-1);
    const key=[s.phase,s.frame,s.first?.bit,s.log.length,held.size>0,hint].join('/');
    if (painted===key) return;
    painted=key;
    const waiting=s.phase==='wait', done=s.phase==='done';
    const stats=s.stats;
    $('trail').innerHTML=Array.from({length:s.total},(_,i)=>{
      const result=s.log[i];
      return result?result.reason==='ok'?'<i class="yes">✓</i>':'<i class="no">×</i>':
        '<i>'+(i===s.log.length&&!done?'•':'')+'</i>';
    }).join('');
    $('bean-count').innerHTML='<b>'+ (s.learn?t('study'):levelName()) +'</b><b>'+
      Math.min(s.total,s.log.length+Number(!done))+'/'+s.total+'</b><span>✓ '+stats.hits+
      (s.learn?'':' · '+t('beat.combo')+' '+stats.streak)+'</span>';
    $('scene').innerHTML=picture(s.visible,waiting?(s.frames>1?'memory':'waiting'):done?(last.reason==='ok'?'happy':'sad'):'shown');
    const signal=$('signal');
    signal.className=done?last.reason==='ok'?'yes':'no':'';
    signal.textContent=waiting?(s.frames>1?'◷ '+(s.frame+1)+'/'+s.frames+' · '+t('remember'):t('ready')):done?
      (last.reason==='ok'?'✓ ':'× ')+t(last.reason)+' · '+(last.reason==='ok'&&s.target?ms(last.ms):t('answer')+' '+label(s.target)):
      s.first?t('pair'):(s.frames>1?s.frames+'/'+s.frames+' · ':'')+t('go');
    const coach=$('coach');
    if (s.learn) {
      const helper=hint?'<span>'+t('answer')+' · '+label(s.target)+'</span>':btn('hint',t('hint'));
      if(waiting){ coach.innerHTML=btn('flip',t('flip'),'primary');return; }
      const canPass=profile.index===1 || profile.index>=3;
      coach.innerHTML=(done ? btn('next',s.log.length===s.total?t('result'):t('next'),'primary'):
        helper+(canPass?btn('pass',label(0)):''));
    } else {
      coach.textContent=done&&held.size?t('release'):t('tip'+profile.index);
    }
  }
  function schedule() {
    if (raf || page!=='play' || session.learn) return;
    raf=requestAnimationFrame(()=>{
      raf=0;
      const now=time();
      session.tick(now,held.size>0);
      if (session.phase==='finish') return finish();
      drawTrial();
      const progress=session.phase==='show' ? Math.max(0,(session.until-now)/level().limit) :
        session.phase==='wait'&&session.frames>1?(session.until-now)/(session.until-session.started):0;
      $('sand').style.transform='scaleX('+progress+')';
      schedule();
    });
  }
  function start(kind, cards=[]) {
    mode=kind;
    focusCards=cards;
    hint=!cards.length&&profile.index<4;
    session=new Session(profile.index,profile.tolerance,kind==='study',cards);
    origin=performance.now();
    pausedAt=null;
    show('play');
  }
  function finish() {
    log=session.log;
    if (!session.learn) {
      const rec=record(), stats=session.stats;
      rec.log=log;
      rec.best=Math.max(stats.score,rec.best);
      rec.stars=Math.max(stats.stars,rec.stars);
      save();
    }
    show('results');
  }
  function results() {
    const s=summarize(level(),log), practice=mode==='study';
    const errorText=Object.entries(s.errors).sort((a,b)=>b[1]-a[1]).map(([why,n])=>t(why)+' ×'+n).join(' · ');
    return '<section class="report paper-panel"><div class="report-main">'+picture('LS',s.hits===log.length?'happy':'sample')+
      '<small>'+levelName()+(temporary?' · '+t('unsaved'):'')+'</small><h2>'+
      (practice?t('study'):s.stars?t('cleared'):t('again',{n:level().pass-s.hits}))+'</h2>'+
      (practice?'':stars(s.stars)+goals(s.stars))+'</div><div class="report-data"><div class="figures">'+
      metric('ok',s.hits+'/'+log.length)+metric('beat.maxCombo',s.chain)+
      (practice?'':metric('beat.score',s.score)+metric('record',record().best)+metric('median',ms(s.speed))+metric('gap',ms(s.gap)))+
      '</div><p class="error-list">'+(errorText||'✓ '+t('perfect'))+'</p>'+
      actions(btn('review',t('review')),errorText?btn('train',t('train')):'')+
      actions(back(),btn('retry',t('retry'),'primary'),
        (practice?btn('test',t('test')):s.stars&&profile.index<levels.length-1?btn('advance',t('advance')):''))+
      '</div></section>';
  }
  function review() {
    const entry=log[cursor], success=entry.reason==='ok';
    const advice={early:entry.card.length>2?'remember':'fixEarly',split:'fixPair',stone:'fixStone',late:'fixLate'};
    const list=log.map((item,i)=>errorsOnly&&item.reason==='ok'?'':'<button data-act="card'+i+
      '" class="'+(item.reason==='ok'?'yes':'no')+'" aria-pressed="'+(cursor===i)+'">'+
      (i+1)+(item.reason==='ok'?'✓':'×')+'</button>').join('');
    return '<section class="report paper-panel"><div class="report-main">'+picture(entry.card,success?'happy':'sad')+
      '<h2>'+(cursor+1)+' · '+t(entry.reason)+'</h2><div class="figures">'+metric('answer',label(answer(entry.card)))+
      metric('actual',entry.pressed===0&&entry.reason==='late'?'—':label(entry.pressed))+
      (mode==='study'?'':metric('elapsed',ms(entry.ms))+metric('gap',ms(entry.gap)))+'</div></div>'+
      '<div class="report-data"><div class="pager">'+list+'</div><p>'+t(advice[entry.reason]||'tip'+profile.index)+'</p>'+
      actions(btn('results',t('result')),log.some(e=>e.reason!=='ok')?btn('filter',t(errorsOnly?'all':'errors'))+btn('train',t('train'),'primary'):'')+
      '</div></section>';
  }
  function calibration() {
    return '<section class="trial paper-panel calibration"><h2>'+t('tune')+'</h2>'+
      '<div class="scene">'+picture('LS','sample')+'</div><p>'+t('tuneTip')+'</p>'+
      '<div id="intervals" role="status"></div>'+pads(true)+'<div id="options"></div></section>';
  }
  function tuneView() {
    $('intervals').textContent=[0,1,2].map(i=>ms(samples[i])).join('  ·  ')+
      (samples.length===3?' → '+ms(calibrate(samples)):tuneHint?' · '+t(tuneHint):'');
    $('options').innerHTML=actions(back(),btn('reset',t('reset')),
      samples.length===3?btn('apply',t('apply'),'primary'):'');
  }
  function view() {
    painted='';
    $('freeze').hidden=page!=='play';
    $('exit').hidden=page==='play'||page==='paused';
    desk.className=page;
    desk.innerHTML=({menu,play:trial,tune:calibration,review,results,paused:()=>
      '<section class="break paper-panel">'+picture('LS','sample')+'<h2>'+t('halted')+'</h2><p>'+t('tip'+profile.index)+'</p>'+
      actions(back(),btn('retry',t('retry')),btn('resume',t('resume'),'primary'))+'</section>'})[page]();
    if(page==='play') { drawTrial(); schedule(); }
    if(page==='tune') tuneView();
    markHeld();
  }
  function show(next) {
    cancelAnimationFrame(raf); raf=0;
    held.clear(); measuring=null; page=next;
    view();
    desk.focus({preventScroll:true});
  }
  function pause() {
    if(page==='tune') { held.clear(); measuring=null; markHeld(); return; }
    if(page!=='play') return;
    pausedAt=performance.now();
    // A cancelled contact is not a missed pair. Allow a fresh grip on resume.
    if(session.first && session.phase==='show') {
      session.first=null;
      if(!session.learn) session.until=Math.min(session.opened+session.level.limit+profile.tolerance,Math.max(session.until,time()+profile.tolerance));
    }
    show('paused');
  }
  function resume() {
    origin+=performance.now()-pausedAt;
    pausedAt=null;
    show('play');
  }
  function pick(index) { profile.index=index; save(); show('menu'); }
  desk.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button) return;
    if(button.dataset.bit && e.detail===0) {
      press(+button.dataset.bit,'assist');
      release('assist');
      return;
    }
    const act=button.dataset.act;
    if(!act) return;
    if(act.startsWith('pick')) return pick(+act.slice(4));
    if(act.startsWith('card')) { cursor=+act.slice(4); show('review'); return; }
    switch(act) {
      case 'test': case 'study': start(act); break;
      case 'retry': start(mode,focusCards); break;
      case 'advance': pick(profile.index+1); break;
      case 'review': errorsOnly=false; cursor=0; show('review'); break;
      case 'filter':
        errorsOnly=!errorsOnly;
        if(errorsOnly) cursor=log.findIndex(e=>e.reason!=='ok');
        show('review'); break;
      case 'last':
        mode='test'; focusCards=[]; log=record().log; show('results'); break;
      case 'train': start('study',log.filter(e=>e.reason!=='ok').map(e=>e.card)); break;
      case 'next':
        if(held.size) return;
        hint=!focusCards.length&&profile.index<4;
        session.next(time());
        if(session.phase==='finish') finish(); else drawTrial();
        break;
      case 'flip':
        if(!held.size){session.flip(time());drawTrial();}
        break;
      case 'pass': session.press(0,time()); drawTrial(); break;
      case 'hint': hint=true; drawTrial(); break;
      case 'resume': resume(); break;
      case 'tune': samples=[]; tuneHint=''; show('tune'); break;
      case 'apply': case 'reset':
        profile.tolerance=act==='reset'?160:calibrate(samples); save(); show('menu'); break;
      default: show(act);
    }
  });
  function markHeld() {
    const values=[...held.values()];
    desk.querySelectorAll('[data-bit]').forEach(button=>{
      const down=values.includes(+button.dataset.bit);
      button.classList.toggle('pressed',down);
      button.setAttribute('aria-pressed',String(down));
    });
  }
  function press(bit,id) {
    if(!['play','tune'].includes(page)||held.has(id)) return;
    const now=time(), duplicate=[...held.values()].includes(bit);
    held.set(id,bit);
    markHeld();
    if(duplicate) return;
    if(page==='tune') {
      if(samples.length===3) return;
      if(held.size===1) { measuring=now; tuneHint='pair'; }
      else if(measuring!=null) {
        const difference=Math.round(now-measuring);
        if(difference<=500) samples.push(difference);
        tuneHint=difference>500?'split':'release';
        measuring=null;
      }
      tuneView();
    } else {
      session.press(bit,now); drawTrial();
    }
  }
  function release(id) {
    const bit=held.get(id);
    if(!held.delete(id)) return;
    markHeld();
    if(page==='play') {
      if(![...held.values()].includes(bit)) session.release(bit,time());
      drawTrial();
    } else if(page==='tune'&&!held.size) {
      if(measuring!=null) tuneHint='split';
      else if(tuneHint==='release') tuneHint='';
      measuring=null; tuneView();
    }
  }
  desk.addEventListener('pointerdown',e=>{
    const pad=e.target.closest('[data-bit]');
    if(!pad||e.button!==0) return;
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    press(+pad.dataset.bit,'p'+e.pointerId);
  });
  desk.addEventListener('pointercancel',e=>{if(held.has('p'+e.pointerId)) pause();});
  for(const event of ['pointerup','lostpointercapture']) {
    desk.addEventListener(event,e=>release('p'+e.pointerId));
  }
  desk.addEventListener('contextmenu',e=>{if(e.target.closest('[data-bit]')) e.preventDefault();});
  const keys={KeyA:1,KeyF:1,ArrowLeft:1,KeyJ:2,KeyL:2,ArrowRight:2};
  document.addEventListener('keydown',e=>{
    if(!page) return;
    if($('bean-help').open) { e.stopImmediatePropagation(); return; }
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    const bit=keys[e.code] || (['Enter','Space'].includes(e.code) && +e.target.dataset?.bit);
    if(e.code==='KeyP'||e.code==='Escape'||bit) {
      e.stopImmediatePropagation(); e.preventDefault();
      if(e.repeat) return;
      if(bit) press(bit,e.code);
      else if(page==='play') pause();
      else if(page==='paused') resume();
      else if(e.code==='Escape') { if(page==='menu') exit(); else show('menu'); }
    }
  },true);
  document.addEventListener('keyup',e=>{if(page) { e.stopImmediatePropagation(); release(e.code); }},true);
  $('beans').onclick=()=>{
    if(!['ready','results'].includes($('overlay').dataset.mode)) return;
    concert.hidden=true; studio.hidden=false;
    show('menu');
  };
  function exit() {
    held.clear(); page=''; studio.hidden=true; concert.hidden=false;
    $('beans').focus();
  }
  $('exit').onclick=exit;
  $('freeze').onclick=pause;
  $('guide').onclick=()=>{pause(); $('bean-help').showModal();};
  $('close-bean').onclick=$('understood').onclick=()=>$('bean-help').close();
  window.addEventListener('blur',pause);
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('boopland:languagechange',()=>{if(page){ pause(); view(); }});
})();
