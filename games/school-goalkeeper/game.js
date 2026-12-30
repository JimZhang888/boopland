(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const E=KeeperEngine, P=KeeperPitch;
  const t=(key,values)=>BooplandI18n.t('school-goalkeeper.'+key,values);
  const arrows=['↖','↑','↗','↙','↓','↘'], keys='qweasd';
  const marks={save:'✓',miss:'×',tip:'≈'};
  const storage='boopland:school-goalkeeper:v1';
  let local=true, raw;
  try {raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storage);} catch {local=false;}
  const book=E.restore(raw);
  function persist() {
    try {(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storage,JSON.stringify(book));local=true;} catch {local=false;}
  }
  let game,kicks,stats,state,tickId,stamp,time,move,index,paused,vertical,modal,lastCopy;
  const shot=()=>kicks[index];
  const isDrill=()=>E.modes.indexOf(game.mode)>1;
  const cup=()=>game.mode==='cup';
  const emptyMove=()=>({lean:null,step:null,dive:null});
  const endTime=()=>shot().flight+230;
  function freeze() {
    cancelAnimationFrame(tickId);
    tickId=stamp=vertical=null;
  }
  function run() {
    if(tickId==null && !paused && !document.hidden && !$('dialog').open && ['live','replay'].includes(state))
      tickId=requestAnimationFrame(frame);
  }
  function frame(now) {
    tickId=null;
    if(paused||document.hidden||$('dialog').open)return;
    if(stamp!=null)time+=Math.min(85,Math.max(0,now-stamp))*(state==='replay'?.4:1);
    stamp=now;
    if(time>=endTime()) {
      time=endTime();
      if(state==='live') finish();
      else togglePause(true);
      return;
    }
    paint();
    run();
  }
  function togglePause(value) {
    if(state!=='live'&&state!=='replay')return;
    freeze();
    paused=value;
    if(state==='replay'&&!paused&&time>=endTime())time=-shot().strike;
    paint();
    run();
  }
  function load(mode,reset=false,level=0) {
    freeze();
    paused=false;
    book.mode=mode;
    if(E.modes.indexOf(mode)>1) book.drill=mode;
    if(reset||!book.games[mode]) book.games[mode]=E.fresh(mode,level);
    game=book.games[mode];
    kicks=E.makeKicks(game);
    stats=E.summary(game,kicks);
    if(game.moves.length) review();
    else {
      state='ready';
      move=emptyMove();
      index=0;
      time=-shot().strike;
    }
    persist();
    lastCopy=null;
    paint();
  }
  function start(retry=false) {
    if(state!=='review'&&state!=='ready')return;
    if(retry) {
      if(cup() || state!=='review')return;
      game.assisted=true;
      game.moves.pop();
      stats=E.summary(game,kicks);
      persist();
    } else if(stats.done) {
      const nextLevel=cup()?(stats.result==='win'?(game.level+1)%3:game.level):0;
      load(game.mode,true,nextLevel);
      if(cup())return;
    }
    state='live';
    index=game.moves.length;
    time=-shot().strike;
    move=emptyMove();
    paused=false;
    paint();
    run();
  }
  function finish() {
    game.moves.push(move);
    stats=E.summary(game,kicks);
    if(stats.done && !game.assisted) {
      const i=E.modes.indexOf(game.mode);
      book.best[i]=Math.max(book.best[i],stats.saves);
      book.streak=Math.max(book.streak,stats.best);
      book.played++;
      if(cup()&&game.level===2&&stats.result==='win') book.cups++;
    }
    persist();
    review();
  }
  function review() {
    freeze();
    paused=false;
    state='review';
    index=game.moves.length-1;
    move=game.moves[index];
    time=endTime();
    paint();
  }
  function replay(i) {
    if(i<0||i>=game.moves.length)return;
    freeze();
    index=i;
    move=game.moves[i];
    state='replay';
    time=Math.max(-shot().strike,-1510);
    paused=false;
    paint();
    run();
  }
  function choose(zone) {
    if(state!=='live'||paused||$('dialog').open||document.hidden||time>=shot().flight)return;
    if(move.dive) {
      if(!E.canReach(shot(),move,zone,time))return;
      move.turn=time;
    } else if(time< -650) {
      if(move.lean!=null)return;
      move.lean=zone;
      move.step=time;
    } else move.dive={zone,delta:time};
    vertical=null;
    paint();
  }
  function offset(delta) {
    const n=Math.round(delta);
    return (n>0?'+':'')+n+' ms';
  }
  function tip(k) {
    return t('hint'+(k.kind==='hook'?'curl':k.kind==='rush'?'feint':k.kind));
  }
  function describe(k) {
    const result=stats.results[index];
    const dive=E.diveAt(move,time);
    if(state==='ready')return ['№'+E.profiles[k.player].number,isDrill()?t(game.mode):cup()?t('round'+game.level):t('ready'),
      isDrill()?tip(k):cup()?t('rival'+game.level):t('intro')];
    if(paused&&state==='live')return ['Ⅱ',t('pause'),t(k.kind)];
    if(time>=k.flight && result) {
      const label=stats.done&&state==='review'?(isDrill()?t('trained'):
        cup()&&game.level===2&&stats.result==='win'?t('champion'):t(stats.result)):t(result.type);
      const parts=[stats.done&&state==='review'?t(result.type):null,result.reason==='save'?null:t(result.reason),t('z'+k.zone)];
      return [marks[result.type],label,parts.filter(Boolean).join(' · ')];
    }
    if(dive)return [arrows[dive.zone],t('diving'),state!=='replay'&&E.canReach(k,move,E.otherHeight(dive.zone),time)?t('adjust'):t('z'+dive.zone)];
    if(state==='live'&&time>=k.flight)return [marks.miss,t('miss'),t('stood')];
    const cue=E.cue(k,time), replaying=state==='replay';
    const stepped=move.lean!=null&&time>=move.step;
    if(cue==null)return [stepped?['←','•','→'][move.lean%3]:'···',t(k.kind),stepped?t(replaying?'set':'leaned'):tip(k)];
    if(time<k.reveal)return [arrows[cue],t('fake'),t('wait')];
    const spin=k.spin>0?' ↷':k.spin<0?' ↶':'';
    return [arrows[cue],t('z'+cue)+spin,k.spin?t(k.spin>0?'curveR':'curveL'):t(replaying?'replay':'pick')];
  }
  function nextLabel() {
    if(!stats.done)return state==='ready'?'start':'next';
    if(!cup())return isDrill()?'repeat':'again';
    if(stats.result!=='win')return 'rematch';
    return game.level===2?'newCup':'advance';
  }
  function paint() {
    const k=shot();
    const live=state==='live', replaying=state==='replay', reviewing=state==='review';
    P.paint(k,move,time,reviewing,replaying);
    if(replaying) {
      $('seek').min=-k.strike;
      $('seek').max=endTime();
      $('seek').value=Math.round(time);
    }
    const texts=describe(k);
    const actual=E.diveAt(move,time);
    const stepped=move.lean!=null&&time>=move.step;
    const {open,close}=E.band(k,stepped?move.lean:null);
    const signal=actual?offset(actual.delta):time< -650? t(stepped?'set':'shift'):
      time<open?t('waitBeat'):time<=close?t('now'):t('late');
    const tag=[book.mode,game.level,game.assisted,game.moves.length,BooplandI18n.language,index,state,paused,local,time>=-650,time>=k.flight,signal,...texts].join('|');
    if(lastCopy===tag)return;
    lastCopy=tag;
    $('meterLabel').textContent=replaying?'0.4× · '+t(k.kind):reviewing?t(k.kind):t('timing');
    $('timing').textContent=reviewing&&!actual?t('stood'):signal;
    $('arrow').textContent=texts[0];
    if(reviewing && stats.done && cup() && game.level===2 && stats.result==='win')
      $('arrow').replaceChildren($('records').firstElementChild.cloneNode(true));
    $('phase').textContent=texts[1];
    $('message').textContent=texts[2];
    $('arrow').dataset.tone=time>=k.flight?stats.results[index]?.type||'miss':'';
    const small=innerWidth<=359;
    $('opponent').textContent=cup()?t('round'+game.level)+(small?'':' · №'+E.profiles[k.player].number):
      isDrill()?t(game.mode):t(small?'match':'shots');
    $('counter').textContent=(index+1)+' / '+kicks.length;
    $('score').textContent=stats.saves+' : '+stats.goals;
    $('history').style.setProperty('--count',kicks.length);
    $('history').replaceChildren(...kicks.map((_,i)=>{
      const n=document.createElement('span'), type=stats.results[i]?.type;
      n.className='shot '+(type||'')+(i===index?' playing':'');
      n.textContent=type?marks[type]:i+1;
      n.title=(i+1)+(type?' · '+t(type):'');
      n.setAttribute('aria-label',n.title);
      return n;
    }));
    P.zones.forEach((el,i)=>{
      const enabled=live&&!paused&&time<k.flight&&(actual?E.canReach(k,move,i,time):!stepped||time>=-650);
      el.classList.toggle('adjust',!!actual&&enabled);
      el.setAttribute('aria-label',t('z'+i)+' ('+keys[i].toUpperCase()+')');
      el.setAttribute('aria-disabled',!enabled);
      el.setAttribute('tabindex',enabled?'0':'-1');
    });
    for(const b of document.querySelectorAll('nav button')) {
      b.setAttribute('aria-pressed',String(b.dataset.mode===(isDrill()?'drill':game.mode)));
      b.disabled=live||replaying;
    }
    $('action').hidden=live||replaying;
    $('action').textContent=t(nextLabel());
    $('quality-retry').hidden=!reviewing||cup();
    $('replay').hidden=!reviewing;
    $('change').hidden=!isDrill()||live||replaying||reviewing;
    $('pause').hidden=!live;
    $('pause').textContent=t(paused?'resume':'pause');
    $('leaveReplay').hidden=!replaying;
    document.querySelector('.replay-tools').hidden=!replaying;
    $('prev').disabled=index<=0;
    $('next').disabled=index===game.moves.length-1;
    $('play').textContent=paused?'▶':'Ⅱ';
    for(const id of ['prev','next','play']) $(id).setAttribute('aria-label',t(id==='play'?(paused?'resume':'pause'):id));
    $('restart').hidden=replaying;
    let badge=stats.done?t('bestRun',{n:stats.best,p:stats.perfect}):isDrill()?t('guide'):cup()?t('six'):t('target');
    if(live&&stepped)badge=t('leaned');
    if(replaying || (reviewing&&stepped&&!stats.done) || (live&&(actual||time>=k.flight)))
      badge=t('interval')+' '+offset(open)+' … '+offset(close);
    if(!local)badge=t('offline');
    else if(game.assisted&&!replaying)badge=t('assisted');
    $('badge').textContent=badge;
    $('badge').parentElement.hidden=replaying && innerHeight<480;
    document.querySelector('.layout').dataset.state=state;
  }
  function populate() {
    $('dialogTitle').textContent=t(modal);
    const body=$('body');
    body.replaceChildren();
    const add=(tag,text)=>{
      const item=document.createElement(tag);
      item.textContent=text;
      body.append(item);
      return item;
    };
    if(modal==='rules') {
      for(const key of ['how','read','step','reach','competition','keys'])add('p',t(key));
    } else if(modal==='records') {
      add('p',t('totals',{c:book.cups,s:book.streak,n:book.played}));
      for(const [i,mode] of E.modes.entries()) {
        const line=add('div',t(mode));
        const b=document.createElement('b');
        b.textContent=book.best[i]+' / '+E.count(mode);
        line.append(b);
      }
      add('p',t(local?'clean':'offline'));
    } else if(modal==='choose') {
      for(const mode of E.modes.slice(2)) {
        const b=add('button',t(mode)+' · '+t('hint'+mode));
        b.type='button';
        b.dataset.drill=mode;
        b.onclick=()=>{load(mode);$('dialog').close();};
      }
    } else {
      add('p',t('clear'));
      const yes=add('button',t('restart'));
      yes.type='button';
      yes.id='confirm';
      yes.onclick=()=>{load(game.mode,true,game.level);$('dialog').close();};
    }
    $('close').textContent=t(modal==='restart'||modal==='choose'?'cancel':'close');
  }
  function open(type) {
    freeze();
    modal=type;
    populate();
    const reading=type==='rules'||type==='records';
    $('dialogTitle').tabIndex=-1;
    $('dialogTitle').autofocus=reading;
    $('dialog').showModal();
    $(reading?'dialogTitle':'close').focus({preventScroll:true});
    $('dialog').scrollTop=0;
  }
  P.zones.forEach((z,i)=>{
    z.addEventListener('pointerdown',event=>{
      if(event.isPrimary&&event.button===0){event.preventDefault();choose(i);}
    });
    z.addEventListener('click',event=>{if(event.detail===0)choose(i);});
    z.addEventListener('keydown',event=>{
      if(!event.repeat && ['Enter',' '].includes(event.key)){event.preventDefault();choose(i);}
    });
  });
  $('action').onclick=()=>start();
  $('quality-retry').onclick=()=>start(true);
  $('pause').onclick=()=>togglePause(!paused);
  $('replay').onclick=()=>replay(index);
  $('prev').onclick=()=>replay(index-1);
  $('next').onclick=()=>replay(index+1);
  $('leaveReplay').onclick=review;
  $('play').onclick=()=>togglePause(!paused);
  $('seek').oninput=()=>{time=+$('seek').value;togglePause(true);};
  $('change').onclick=()=>open('choose');
  $('restart').onclick=()=>open('restart');
  $('records').onclick=()=>open('records');
  $('help').onclick=()=>open('rules');
  $('dialog').onclose=()=>{modal=null;run();};
  for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{
    const mode=b.dataset.mode;
    if(mode==='drill') open('choose');
    else load(mode);
  };
  document.addEventListener('keydown',event=>{
    if($('dialog').open||event.altKey||event.ctrlKey||event.metaKey||event.repeat)return;
    const key=event.key.toLowerCase();
    if(key==='escape'||key==='p') {
      if(state==='replay'&&key==='escape')review();
      else togglePause(!paused);
      return;
    }
    if(state!=='live'||paused)return;
    if(key.length===1&&keys.includes(key))choose(keys.indexOf(key));
    if(!key.startsWith('arrow'))return;
    event.preventDefault();
    if(key==='arrowup'||key==='arrowdown')vertical=key;
    else choose((vertical==='arrowup'?0:3)+(key==='arrowright'?2:0));
  });
  document.addEventListener('keyup',event=>{
    if(vertical&&event.key.toLowerCase()===vertical){
      const zone=vertical==='arrowup'?1:4;
      vertical=null;
      choose(zone);
    }
  });
  window.addEventListener('blur',()=>{vertical=null;});
  document.addEventListener('visibilitychange',()=>document.hidden?togglePause(true):run());
  window.addEventListener('pagehide',()=>togglePause(true));
  window.addEventListener('pageshow',run);
  window.addEventListener('resize',()=>{lastCopy=null;paint();});
  window.addEventListener('boopland:languagechange',()=>{paint();if(modal)populate();});
  load(book.mode);
})();
