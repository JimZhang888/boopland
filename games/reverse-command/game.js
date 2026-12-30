(() => {
  'use strict';
  // The shared loader owns failure, retry and back if a required script failed.
  if(!window.ReverseCommand||!window.ReverseArt||!window.BooplandI18n)return;
  const E=window.ReverseCommand, {friend,tile,mark}=window.ReverseArt;
  const $=id=>document.getElementById(id);
  const t=(key,values)=>window.BooplandI18n.t('reverse.'+key,values);
  const key='boopland-reverse-command';
  const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next,other) {
      const old=E.profile(JSON.stringify(other));
      next.echoBest=Math.max(next.echoBest,old.echoBest);
      next.stars=next.stars.map((v,i)=>v|old.stars[i]);
      for(const k of Object.keys(old.records))next.records[k]=Math.max(next.records[k],old.records[k]);
      const scores={...old.scores};
      for(const [id,n] of Object.entries(next.scores))scores[id]=Math.max(scores[id]||0,n);
      next.scores=Object.fromEntries(Object.entries(scores).slice(-72));
    }
  });
  let data, volatile=false, audioContext;
  try { data=E.profile(storage.getItem(key)); }
  catch { data=E.profile(null); volatile=true; }
  function save(setting){
    try { storage.setItem(key,JSON.stringify(data),setting); volatile=false; }
    catch { volatile=true; }
  }

  let phase='ready', beforePause, mode='route', classic='direction', stage=window.BooplandFeed?.pick(E.STAGES.length) ?? data.stage;
  let seed=data.seed??Math.floor(Math.random()*10000);
  let game, lastResult, reason, newBest, previousBest, drillOrigin;
  let stamp=0, loop=0, delay=0, duration=0, lastCount=0;
  const route=()=>mode==='route', drill=()=>mode==='drill';
  const recordKey=()=>seed+'-'+(route()?stage:mode);
  const code=()=>'#'+String(seed).padStart(4,'0');
  const title=()=>route()? (stage+1)+' · '+t('s'+stage):t(mode);
  const rule=q=>q.same?'＝':'⇄';
  const label=q=>t(q.same?'same':'flip');
  const medals=bits=>[1,2,4].map(bit=>bits&bit?'★':'☆').join('');
  const hearts=()=>'<span class="hearts" aria-label="'+t('livesLabel',{count:game.lives})+'">'+'♥'.repeat(game.lives)+'♡'.repeat(3-game.lives)+'</span>';
  const action=(id,text=t(id),style='',off=false)=>`<button class="${style}" data-action="${id}" ${off?'disabled':''}>${text}</button>`;
  const entry=()=>action('drill',t('drill')+' · '+data.misses.length,'',!data.misses.length);
  const pair=(a,b)=>`<span class="pair">${tile(a)}<b>⇄</b>${tile(b,true)}</span>`;
  const demo=()=>`<div class="examples">${pair('up','down')}${pair('left','right')}${pair('red','blue')}${pair('yellow','green')}</div>`;
  const info=()=>`<small>${code()} · ${title()}${volatile?' · '+t('session'):''}</small>`;
  const heading=text=>`<h2 id="overlay-title">${text}</h2>`;
  const poster=(face,copy='')=>`<aside>${friend(face)}${copy}</aside>`;
  const stats=()=>`<div class="stats">${[['correct',game.correct+'/'+game.attempts],['accuracy',Math.round(100*game.correct/(game.attempts||1))+'%'],['maxCombo',game.maxStreak]].map(([k,v])=>`<span><b>${v}</b>${t(k)}</span>`).join('')}</div>`;
  function tone(correct = true) {
    if (!data.sound) return;
    try {
      audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.frequency.setValueAtTime(correct ? 620 : 190, now);
      oscillator.frequency.exponentialRampToValueAtTime(correct ? 850 : 100, now + .12);
      gain.gain.setValueAtTime(.045, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .17);
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(); oscillator.stop(now + .18);
    } catch { /* Unsupported audio must not interrupt a round. */ }
  }

  function renderTools() {
    const pauseLabel = t(phase === 'paused' ? 'resume' : 'pause');
    $('pause').disabled = ['ready', 'result', 'choice'].includes(phase);
    $('pause').setAttribute('aria-label', pauseLabel);
    $('pause').title = pauseLabel;
    $('pause-icon').setAttribute('d', phase === 'paused' ? 'm8 5 12 7-12 7Z' : 'M8 5v14M16 5v14');
    $('sound').setAttribute('aria-pressed', String(data.sound));
    $('sound').setAttribute('aria-label', t(data.sound ? 'soundOff' : 'soundOn'));
    $('sound').title = t(data.sound ? 'soundOff' : 'soundOn');
    $('sound-wave').setAttribute('d', data.sound ? 'M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14' : 'm16 9 5 6m0-6-5 6');
  }




  function menu(){
    const tabs=['route','classic'].map((k,i)=>`<button data-tab="${k}" aria-pressed="${route()!==!!i}">${t(k)}</button>`).join('');
    const selectors=route()?E.STAGES.map((_,i)=>`<button data-stage="${i}" aria-pressed="${stage===i}" aria-label="${i+1} · ${t('s'+i)} ${medals(data.stars[i])}">${i+1}<small>${medals(data.stars[i])}</small></button>`).join(''):
      [...Object.keys(E.MODES),'echo'].map(k=>`<button class="mode" data-mode="${k}" aria-pressed="${mode===k}">${t(k)}</button>`).join('');
    return poster('idle',heading(t('name')))+`<div class="panel">
      <div class="row tabs">${tabs}</div>
      <div class="row selectors ${route()?'levels':''}">${selectors}</div>
      <div class="summary"><h3>${route()?title():t(mode==='echo'?'echo':'flip')}</h3>
      <p>${route()?t('d'+stage):t(mode==='echo'?'echoRule':'intro')}</p>${demo()}</div>
      ${action('start',t('start'),'primary')}
      <small>${t(route()?'seedBest':'best',{score:route()?data.scores[recordKey()]||0:mode==='echo'?data.echoBest:data.records[mode]})}${volatile?' · '+t('session'):''}</small>
      <div class="row sub">${action('seed',t('seed')+' '+code()+' ✎')}${entry()}</div></div>`;
  }
  function choice(){
    const path=game.packs.map((set,i)=>{
      const h=game.history[i];
      return `<div class="${i===game.pack?'on':''}"><small>${t('group',{n:i+1})}</small>
        <b>${h?(h.risk&&!h.broken?'×2 ':'')+'+'+h.points:set.order.map(j=>rule(set.cards[j])).join(' ')}</b></div>`;
    }).join('');
    return poster(game.history.at(-1)?.broken?'oops':game.pack?'joy':'idle',
      `<div class="scoreline">${hearts()} · ${game.score} · ${t('combo')} ${game.streak}</div>`)+`
      <div class="panel">${info()}${heading(t('group',{n:game.pack+1})+' / 3')}
      <p>${t('d'+stage)}</p>
      <div class="road">${path}</div>
      <div class="row choices">
        ${action('safe',`<b>♢ ${t('safe')}</b><span>${t('safeText')}</span>`)}
        ${action('boost',`<b>${t('boost')} · ${game.boosts}</b><span>${t('boostText')}</span>`,'risk',!game.boosts)}
      </div>
      <div class="row sub">${action('home')}<small>${t('stars')}</small></div></div>`;
  }
  function result(){
    const passed=route()&&reason==='clear';
    const hint=drill()?'done':passed?'clear':reason==='time'?'timeOver':'livesOver';
    const best=drill()?'':`<small>${newBest?t('newBest')+' · ':''}${t('seedBest',{score:Math.max(previousBest,game.score)})} ${code()}</small>`;
    const again=drill()?'':action('retry',t('retry'),passed?'':'primary');
    const next=passed&&stage<5?action('next',t('next'),'primary'):'';
    return poster(reason==='lives'?'oops':'joy',drill()?info():`<div class="compact-score"><b>${game.score}</b>${best}</div>`+info())+`<div class="panel">
      ${heading(t(hint))}
      ${drill()?'':`<div class="total">${game.score}</div>${best}`}
      ${stats()}
      ${route()?`<div class="medals">${medals(E.medals(game))}<small>${t('stars')}</small></div>`:''}
      <div class="row">${next}${again}${drill()||!next?action('home',t('home'),drill()?'primary':''):''}</div>
      <div class="row sub">${next?action('home'):''}${drill()?'':entry()}${!route()&&!drill()?action('again'):''}</div>
    </div>`;
  }
  function preview(){
    const cards=drill()?game.queue[0].cards:game.packs[game.pack].cards;
    const canPin=route()&&!game.pinSpent;
    const strip=cards.map((c,i)=>{
      const inner=`<b>${i+1}</b>${tile(c.id)}<span>${t(c.id)}</span>`;
      return canPin?`<button class="memory-card" data-pin="${i}" aria-pressed="${game.pin===i}">${inner}</button>`:
        `<div class="memory-card">${inner}</div>`;
    }).join('');
    return `<div class="panel wide">${heading(t('memory'))}${canPin?`<p class="pin-hint">${t('pin')}</p>`:''}<div class="strip">${strip}</div>
      <div class="track" ${drill()?'hidden':''}><div id="preview-bar"></div></div>
      ${action('ready',t('ready'),'primary')}</div>`;
  }
  function overlay(){
    switch(phase){
      case 'ready': return menu();
      case 'choice': return choice();
      case 'result': return result();
      case 'preview': return preview();
      case 'paused': return poster('idle')+`<div class="panel">${info()}${heading(t('pausedTitle'))}<p>${t('pausedCopy')}</p>
        <div class="scoreline">${drill()?t('drill'):hearts()+' · '+game.score} · ${t('combo')} ${game.streak}</div>
        ${action('resume',t('resume'),'primary')}<div class="row">${drill()?'':action('retry')}${action('home')}</div></div>`;
      case 'countdown':
        lastCount=Math.ceil(delay/1000);
        return `<div class="panel wide">${info()}${heading(route()?t('d'+stage):t(mode==='echo'?'echoRule':'countdownTitle'))}
          <strong id="count">${lastCount}</strong>${demo()}</div>`;
    }
  }
  function statsText(){
    const sec=Math.ceil(game.remaining/1000);
    $('time').textContent=route()?(game.risk&&!game.broken?game.pot:game.guard?'♢':'×1'):drill()?'∞':sec;
    $('time').classList.toggle('low',!route()&&!drill()&&sec<=10);
  }
  function play(){
    const q=game.current, r=lastResult, memory=drill()?game.queue[0].cards.length>1:route()&&E.STAGES[stage].recall;
    $('score-label').textContent=t(drill()?'correct':'score');
    $('score').textContent=drill()?game.correct:game.score;
    $('time-label').textContent=t(route()?game.risk&&!game.broken?'pot':game.guard?'safe':'factor': 'time');
    $('combo').textContent=drill()?game.streak:game.streak+' · ×'+Math.min(4,1+Math.floor(game.streak/5));
    $('life-label').textContent=t(drill()?'drill':'lives');
    $('lives').innerHTML=drill()?game.queue.length:hearts();
    statsText();
    const pack=route()?game.pack-Number(!!r?.groupEnd):0;
    $('round').textContent=route()?t('group',{n:pack+1})+' · '+(game.index+Number(!r))+'/'+game.packs[pack].order.length:t('round',{count:game.attempts+Number(!r)});
    $('level').textContent=route()?title():drill()?t('drill'):t('level',{level:game.level});
    const pinned=route()&&game.pin===game.slot;
    const show=!memory||r||pinned;
    const main=show?tile(q.next || q.id):`<strong class="slot">${game.slot+1}</strong>`;
    const cue=`<div id="prompt-art" class="focus">${main}</div>`;
    const extra=q.decoy?`<div class="decoy">${tile(q.decoy)}</div>`:'';
    const kind=t(q.type==='direction'?'kindDirection':'kindColor');
    $('prompt').innerHTML=`<div class="badge ${q.same?'same':''}">${q.next&&!q.first?t('echoLast')+' ':''}<b>${rule(q)}</b> ${label(q)} </div>
      <div class="table ${q.decoy?'dual':''}">
        ${q.decoy?'':friend(r?r.correct?'joy':'oops':'idle',false)}
        ${q.type==='direction'?cue+extra:extra+cue}
      </div>
      <h2 id="command">${q.next?t('echoKeep')+' · '+t(q.next):show?(pinned?'½ · ':'')+t(q.id):'#'+(game.slot+1)+' · '+kind}</h2>`;
    const items=q.type==='direction'?E.DIRECTIONS:E.COLORS;
    $('answers').innerHTML=items.map(x=>`<button class="answer ${r?.expected===x.id?'good':r?.picked===x.id?'bad':''}" data-answer="${x.id}"
       aria-label="${t('choose',{value:t(x.id)})}" ${r?'disabled':''}>${tile(x.id,true)}<span>${t(x.id)}</span><kbd>${x.key}</kbd></button>`).join('');
    $('keyboard-hint').textContent=t(q.type==='direction'?'keyboardDirections':'keyboardColors');
    if(q.same)$('keyboard-hint').textContent=(q.type==='direction'?'↑ ← ↓ → / WASD':'1 – 4')+' · ＝ '+t('same');
    $('question-clock').hidden=drill();
    const pairHint=q.type==='direction'?'↑ ⇄ ↓    ·    ← ⇄ →':'● ⇄ ■    ·    ▲ ⇄ ◆';
    const prev=game.queue?.[0].picked;
    const hint=q.same?'＝ '+t('same'):pairHint;
    let feedback=drill()?t('previous')+' · '+(prev?t(prev):'⌛')+'   /   '+hint:hint;
    if(r){
      if(!r.correct) feedback=t(r.timeout?'timeout':'wrong',{value:mark(r.expected)+' '+t(r.expected)})+
        (r.saved?' · '+t('guarded'):r.lost?' · −'+r.lost:'');
      else if(drill()) feedback='✓ '+t(r.expected);
      else if(r.bank)feedback='✓ ×2 · +'+r.bank;
      else if(game.pot)feedback=t('pot')+' +'+2*r.points;
      else feedback=t('positive',{points:r.points});
    }
    $('feedback').className=r?r.correct?'success':'error':'';
    $('feedback').textContent=feedback;
    progress();
  }
  function render(){
    const playing=phase==='playing';
    $('play').hidden=!playing;
    $('overlay').hidden=playing;
    $('overlay').dataset.phase=phase;
    renderTools();
    if(playing)play();
    else $('overlay-card').innerHTML=overlay();
    progress();
  }
  function progress(){
    if(phase==='preview'&&!drill()) $('preview-bar').style.transform='scaleX('+delay/duration+')';
    if(phase==='playing'&&!drill()){
      const ratio=game.questionRemaining/game.questionLimit;
      $('question-bar').style.transform='scaleX('+ratio+')';
      $('question-bar').classList.toggle('urgent',ratio<.25);
    }
  }

  function setPhase(next,ms=0){
    cancelAnimationFrame(loop);
    const uninterrupted=phase==='playing'&&next==='playing';
    phase=next;
    delay=duration=ms;
    render();
    if(!uninterrupted)stamp=performance.now();
    if(next==='countdown'||next==='playing'&&(!drill()||lastResult)||next==='preview'&&!drill()){
      loop=requestAnimationFrame(frame);
    }
  }
  function home(){
    if(drill())mode=drillOrigin;
    lastResult=null;
    setPhase('ready');
  }
  function start(){
    game=E.newGame(mode,seed,stage);
    data.seed=seed;
    if(route())data.stage=stage;
    save();
    lastResult=null;
    tone();
    if(route()){
      setPhase('choice');
    }else if(drill()){
      game.queue=data.misses.slice();
      practice();
    }else setPhase('countdown',3000);
  }
  function practice(){
    if(!game.queue.length) finish('done');
    else if(game.queue[0].cards.length>1)setPhase('preview');
    else begin();
  }
  function begin(){
    lastResult=null;
    E.nextQuestion(game);
    setPhase('playing');
  }
  function finish(why){
    reason=why;
    if(!drill()){
      previousBest=data.scores[recordKey()]||0;
      newBest=game.score>previousBest;
      data.scores[recordKey()]=Math.max(previousBest,game.score);
      data.scores=Object.fromEntries(Object.entries(data.scores).slice(-72));
      if(route()){
        data.stars[stage]|=E.medals(game);
        if(why==='clear')data.stage=Math.min(5,stage+1);
      }else if(mode==='echo')data.echoBest=Math.max(data.echoBest,game.score);
      else data.records[mode]=Math.max(data.records[mode],game.score);
      save();
    }
    setPhase('result');
  }
  function submit(id){
    if(phase!=='playing'||lastResult)return;
    const pack=route()&&game.packs[game.pack];
    const r=E.answer(game,id);
    if(!r)return;
    lastResult={...r,picked:id};
    if(!r.correct&&!drill()){
      const memory=route()&&E.STAGES[stage].recall;
      const miss=E.readMiss({cards:memory?pack.cards:[game.current],slot:memory?game.slot:0,picked:id});
      data.misses=[...data.misses,miss].slice(-12);
      save();
    }
    if(drill()){
      if(r.correct)data.misses=data.misses.filter(x=>x!==game.queue[0]);
      else game.queue[0].picked=id;
      save();
    }
    tone(r.correct);
    setPhase('playing',!r.correct?1150:r.bank?720:drill()?520:230);
  }
  function advance(){
    if(drill()){
      const row=game.queue.shift();
      if(!lastResult.correct)game.queue.push(row);
      practice();
    }else if(lastResult.ended)finish(game.lives?'clear':'lives');
    else if(lastResult.groupEnd)setPhase('choice');
    else begin();
  }
  // Use the same monotonic clock for frames, keyboard, pointer release and pause.
  // A late event expires its own question and never carries through to the next one.
  function tick(){
    const now=performance.now(),dt=Math.max(0,now-stamp);
    stamp=now;
    if(phase==='playing'){
      const expired=E.advanceClock(game,dt,!lastResult);
      if(expired==='time')return finish('time');
      if(expired==='question')return submit(null);
      if(lastResult&&(delay-=dt)<=0)return advance();
      if(!route()&&!drill()&&Number($('time').textContent)!==Math.ceil(game.remaining/1000))statsText();
    }else if(phase==='countdown'||phase==='preview'&&!drill()){
      if((delay-=dt)<=0)return begin();
      if(phase==='countdown'&&lastCount!==Math.ceil(delay/1000)){
        lastCount=Math.ceil(delay/1000);
        $('count').textContent=lastCount;
      }
    }
    progress();
  }
  function frame(){
    loop=0;
    tick();
    if(!loop&&(phase==='countdown'||phase==='playing'&&(!drill()||lastResult)||phase==='preview'&&!drill()))
      loop=requestAnimationFrame(frame);
  }
  function input(id){
    if(phase!=='playing'||lastResult)return;
    tick();
    submit(id);
  }
  function pause(){
    if(!['playing','countdown','preview'].includes(phase))return;
    tick();
    if(!['playing','countdown','preview'].includes(phase))return;
    beforePause={phase,duration,delay};
    if(audioContext?.state==='running')audioContext.suspend().catch(()=>{});
    setPhase('paused');
  }
  function resume(){
    if(phase!=='paused')return;
    setPhase(beforePause.phase,beforePause.delay);
    duration=beforePause.duration;
    progress();
  }
  $('overlay').addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b||b.disabled)return;
    const d=b.dataset;
    if(phase==='preview'&&d.pin!==undefined){
      tick();
      if(phase==='preview'&&E.togglePin(game,Number(d.pin))){
        document.querySelectorAll('[data-pin]').forEach(x=>x.setAttribute('aria-pressed',String(game.pin===Number(x.dataset.pin))));
      }
      return;
    }
    if(phase==='ready'&&(d.tab||d.stage!==undefined||d.mode)){
      if(d.tab)mode=d.tab==='route'?'route':classic;
      if(d.stage!==undefined)stage=Number(d.stage);
      if(d.mode)mode=classic=d.mode;
      render();
      if(!event.detail)$('overlay').querySelector(d.tab?'[data-tab][aria-pressed=true]':'.selectors [aria-pressed=true]')?.focus();
      return;
    }
    switch(d.action){
      case 'seed':
        $('seed').value=code().slice(1);
        $('seed-dialog').showModal();
        $('seed').select();
        break;
      case 'safe':case 'boost':
        if(phase==='choice'&&E.choose(game,d.action==='boost')){
          if(E.STAGES[stage].recall)setPhase('preview',1900+game.packs[game.pack].cards.length*1150);
          else setPhase('countdown',1000);
        }
        break;
      case 'ready': if(phase==='preview')begin();break;
      case 'drill': if(data.misses.length){drillOrigin=mode;mode='drill';start();}break;
      case 'home': home();break;
      case 'resume':resume();break;
      case 'next':stage++;start();break;
      case 'again':seed=(seed+1+Math.floor(Math.random()*9999))%10000;start();break;
      case 'start':case 'retry':start();break;
    }
  });
  $('shuffle').onclick=()=>$('seed').value=String((seed+1+Math.floor(Math.random()*9999))%10000).padStart(4,'0');
  $('close-seed').onclick=()=>$('seed-dialog').close();
  $('seed-form').onsubmit=event=>{
    event.preventDefault();seed=Number($('seed').value);data.seed=seed;save();
    $('seed-dialog').close();render();
  };
  $('answers').addEventListener('click',event=>{
    const button=event.target.closest('[data-answer]');
    if(button&&!button.disabled)input(button.dataset.answer);
  });
  $('pause').onclick=()=>phase==='paused'?resume():pause();
  $('sound').onclick=()=>{data.sound=!data.sound;save('sound');renderTools();tone();};
  $('help').onclick=()=>{pause();$('help-dialog').showModal();$('help-dialog').scrollTop=0;};
  $('close-help').onclick=$('got-it').onclick=()=>$('help-dialog').close();
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]'))return;
    const k=event.key.toLowerCase();
    if(k==='escape'||k==='p'){if(phase==='paused')resume();else pause();return;}
    if(phase!=='playing')return;
    const dirs={arrowup:'up',w:'up',arrowleft:'left',a:'left',arrowdown:'down',s:'down',arrowright:'right',d:'right'};
    const id=game.current.type==='direction'?dirs[k]:E.COLORS[Number(k)-1]?.id;
    if(id){event.preventDefault();input(id);}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('blur',pause);
  document.addEventListener('freeze',pause);
  window.addEventListener('pagehide',pause);
  window.addEventListener('boopland:languagechange',render);
  $('examples').innerHTML=demo();
  home();
})();
