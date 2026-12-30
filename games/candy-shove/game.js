(() => {
  'use strict';
  // The shared loader offers Retry if a required startup script failed.
  if(!window.BooplandI18n||!window.Sweets||!window.CandyLevels||!window.CandyArt||!window.CandyBoard)return;
  const $=id=>document.getElementById(id);
  const E=Sweets, A=CandyArt, levels=CandyLevels, dialog=document.querySelector('dialog');
  const t=(k,v)=>BooplandI18n.t('shove.'+k,v);
  const storageKey='boopland:candy-shove:v1';
  const fresh=()=>({moves:'',helped:false});
  const newRun=()=>({...fresh(),seed:1+Math.floor(Math.random()*4294967294)});
  const validInt=(n,limit)=>Number.isSafeInteger(n)&&n>=0&&n<limit;
  // A compact move log is authoritative. Replaying it also restores the undo
  // stack, including the PRNG state before each refill. Never trust board data.
  function replay(record,index) {
    const states=[index===null?E.run(record.seed):E.puzzle(levels[index])];
    for(const ch of record.moves) {
      const s=states[states.length-1];
      // 0–4 are the original left inlets. 5–9 record right inlets for runs.
      const reverse=index===null && Number(ch)>=5, row=Number(ch)-(reverse?5:0);
      if(E.ended(s)||row>=s.board.length/s.w)break;
      states.push(E.play(s,row,false,reverse).state);
    }
    record.moves=record.moves.slice(0,states.length-1);
    return states;
  }
  function puzzleRecord(row,i) {
    if(!row||typeof row.moves!=='string'||row.moves.length>levels[i][3]||/[^0-4]/.test(row.moves))return fresh();
    const entry={moves:row.moves,helped:!!row.helped};
    replay(entry,i);return entry;
  }
  function arcadeRecord(r) {
    if(!r||!validInt(r.seed,4294967296)||r.seed===0||typeof r.moves!=='string'||
       r.moves.length>=10000||/[^0-9]/.test(r.moves))return null;
    return {moves:r.moves,seed:r.seed,helped:false};
  }
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    scores: { medals:'max' },
    levels: ['records'],
    merge(next, other, before) {
      if (validInt(other.best,10000000)) next.best = Math.max(next.best,other.best);
      if (JSON.stringify(next.run) === JSON.stringify(before.run)) next.run = arcadeRecord(other.run) ?? next.run;
      if (next.audio === before.audio && typeof other.audio === 'boolean') next.audio = other.audio;
    }
  });
  function restore() {
    let data={};
    try {data=JSON.parse(tabSave.getItem(storageKey))||{};}catch{}
    const records=levels.map((_,i)=>puzzleRecord(data.records?.[i],i));
    const medals=levels.map((_,i)=>validInt(data.medals?.[i],3)?data.medals[i]:0);
    const run=arcadeRecord(data.run)??newRun();
    const index=window.BooplandFeed?.pick(levels.length)??(validInt(data.index,levels.length)?data.index:0);
    return {index,records,medals,run,arcade:data.arcade===true&&!window.BooplandFeed,
      best:validInt(data.best,10000000)?data.best:0,audio:data.audio!==false};
  }
  const data=restore();
  let history,state,record,animating=false,popup='',hint=-1,undoCount=0,previous=null,sessionOnly=false;
  // The active board owns its undo stack. Import only other boards and scores.
  function syncOtherGames() {
    try {
      const store=tabSave;
      const old=JSON.parse(store.getItem(storageKey)||'null');
      if(validInt(old?.best,10000000))data.best=Math.max(old.best,data.best);
      data.medals=data.medals.map((m,i)=>validInt(old?.medals?.[i],3)?Math.max(m,old.medals[i]):m);
      if(!data.arcade)data.run=arcadeRecord(old?.run)??data.run;
      data.records.forEach((local,i)=>{
        if(!data.arcade&&i===data.index)return;
        const row=old?.records?.[i];
        if(row&&(row.moves!==local.moves||row.helped!==local.helped))data.records[i]=puzzleRecord(row,i);
      });
    }catch{}
  }
  function save(setting) {
    syncOtherGames();
    try {tabSave.setItem(storageKey,JSON.stringify(data),setting);sessionOnly=false;}
    catch {sessionOnly=true;}
  }
  let audio;
  // Tiny percussive sugar clicks and pops. No soundtrack or audio files.
  function sound(type,n=1) {
    if(!data.audio||document.hidden)return;
    try {
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const ctx=audio, now=ctx.currentTime;
      const tone=(f,end,t,d,vol)=>{
        const g=ctx.createGain(),o=ctx.createOscillator();
        o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);
        g.gain.exponentialRampToValueAtTime(.0001,t+d);
        o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.004);
      };
      if(type==='pop') {
        const pitch=400+n*77;
        for(let i=0;i<3;i++)tone(pitch+i*92,pitch*2.1+i*170,now+i*.04,.15,.061);
      } else if(type==='push') {
        tone(284,153,now,.13,.08);tone(365,222,now+.105,.09,.04);
      } else tone(475,693,now,.11,.044);
    }catch{}
  }
  const board=CandyBoard({
    canPlay:()=>!dialog.open&&!animating&&!E.ended(state),
    push:move,
    wave(i,n){
      sound('pop',i+1);
      const points=data.arcade?n*10*(i+1):n;
      const progress=Number($('goal').querySelector('b').textContent)+points;
      updateGoal(progress);
      if(data.arcade&&i)$('left').querySelector('b').textContent=state.left-1+i;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        $('goal').querySelector('b').animate?.([
          {transform:'scale(1)'},{transform:'scale(1.25)',color:'#bf672d'},{transform:'scale(1)'}
        ],{duration:320});
        if(data.arcade&&i){
          const bonus=node('strong','bonus',$('left'));
          bonus.textContent='+1';
          bonus.addEventListener('animationend',()=>bonus.remove(),{once:true});
        }
      }
      message(i?t('wave',{n:i+1,k:points}):'+'+points,true);
    },
    refill(){message(t('refill'),true);}
  });
  function message(str,notice=false) {
    $('message').classList.toggle('notice',notice);
    $('message').textContent=str;
  }
  function instruction() {
    $('undo').classList.toggle('prompt',!!undoCount);
    if(E.ended(state)) {
      message('');
      const b=action(resultTitle(),()=>open('result'),false,$('message'));
      b.className='summary';
      return;
    }
    if(hint>=0)return message((hint>=5?'← ':'')+t('row',{n:hint%5+1}),true);
    if(undoCount)return message(t('goBack',{n:undoCount}),true);
    if(data.arcade&&record.moves.length<3)return message(t('reverse'));
    if(!data.arcade) {
      if(data.index===0)return message(t('first'));
      if(data.index===1)return message(t('vertical'));
      if(data.index===2&&record.moves==='0')return message(t('cascade'));
      if(data.index===4)return message(t('cross'));
    }
    if(state.board.includes('.')&&(!data.arcade||history.length<5))return message(t('spare'));
    if(data.arcade)return message(t('run'));
    if(data.index<4||history.length===2&&!state.cleared)return message(t('exit'));
    message(history.length===1?t('preview'):t('target',{n:state.goal-state.cleared}));
  }
  function syncSound() {
    const label=t(data.audio?'mute':'sound');
    $('audio').title=label;$('audio').setAttribute('aria-label',label);
    $('audio').querySelector('use').setAttribute('href',data.audio?'#speaker':'#mute');
  }
  function updateGoal(progress) {
    $('goal').querySelector('b').textContent=progress;
    $('goal').style.setProperty('--fill',data.arcade?'0%':Math.min(100,100*progress/state.goal)+'%');
  }
  function stats() {
    syncSound();
    $('levels').hidden=data.arcade;
    $('best').hidden=!data.arcade;
    $('best').querySelector('b').textContent=data.best;
    $('levels').querySelector('b').textContent=t('level',{n:data.index+1});
    $('levels').setAttribute('aria-label',t('levels')+' · '+t('level',{n:data.index+1}));
    $('goal').querySelector('span').textContent=t(data.arcade?'score':'goal');
    updateGoal(data.arcade?state.score:state.cleared);
    $('goal').querySelector('em').textContent=data.arcade?'':'/ '+state.goal;
    $('goal').querySelector('em').hidden=data.arcade;
    $('goal').querySelector('i').hidden=data.arcade;
    $('left').querySelector('b').textContent=state.left;
    $('mode').querySelector('use').setAttribute('href',data.arcade?'#grid':'#cup');
    $('mode').querySelector('span').textContent=t(data.arcade?'challenge':'arcade');
    $('undo').disabled=history.length<=1;
    $('hint').disabled=E.ended(state);
  }
  function render(result=true) {
    animating=false;hint=-1;undoCount=0;
    state=history[history.length-1];
    stats();instruction();board.show(state);
    if(result&&E.ended(state))open('result');
  }
  function load() {
    record=data.arcade?data.run:data.records[data.index];
    history=replay(record,data.arcade?null:data.index);
    save();render();
  }
  function move(row,reverse=false) {
    if(dialog.open||animating||E.ended(state)||row<0||row>=state.board.length/state.w)return;
    sound('push');
    hint=-1;undoCount=0;
    $('undo').classList.remove('prompt');
    const change=E.play(state,row,true,reverse);
    record.moves+=row+(change.move.reverse?5:0);
    history.push(change.state);
    animating=true;
    if(data.arcade)data.best=Math.max(data.best,change.state.score);
    else if(change.state.cleared>=state.goal)data.medals[data.index]=Math.max(data.medals[data.index],record.helped?1:2);
    save();
    $('undo').disabled=false;
    $('left').querySelector('b').textContent=state.left-1;
    message(t(change.move.reverse?'reverse':'exit'));
    board.animate(row,change.state,change.move,()=>render());
  }
  function undo() {
    if(history.length<2)return;
    close();sound('tap');
    record.moves=record.moves.slice(0,-1);history.pop();
    save();render();
  }
  function showHint() {
    if(animating||dialog.open||E.ended(state))return;
    sound('tap');
    let j=history.length-1;
    let row=E.hint(history[j],data.arcade);
    while(row<0&&j>0)row=E.hint(history[--j]);
    undoCount=history.length-1-j;
    hint=undoCount?-1:row;
    if(!data.arcade){record.helped=true;save();}
    board.suggest(hint);instruction();
  }
  function restart(random=false) {
    close();
    if(data.arcade)data.run=random?newRun():{...fresh(),seed:record.seed};
    else data.records[data.index]=fresh();
    load();
  }
  function select(i) {
    close();
    syncOtherGames();
    data.index=i;
    const entry=data.records[i];
    const last=replay(entry,i).pop();
    if(last.cleared>=last.goal)data.records[i]=fresh();
    load();
  }
  function switchMode() {
    close();syncOtherGames();data.arcade=!data.arcade;load();
  }
  function close() {
    if(!dialog.open)return;
    popup='';dialog.close();
    if(previous&&previous.isConnected&&!previous.disabled)previous.focus({preventScroll:true});
  }
  function node(tag,cls='',parent=$('sheet')) {
    const element=document.createElement(tag);
    element.className=cls;parent.append(element);return element;
  }
  function action(label,fn,prime=false,parent) {
    const b=node('button',prime?'action primary':'action',parent);
    b.textContent=label;b.addEventListener('click',fn);return b;
  }
  function para(label,quiet=false) {
    const p=node('p',quiet?'quiet':'');p.textContent=label;
  }
  function resultTitle() {
    if(data.arcade)return t('score')+'  '+state.score;
    if(state.cleared<state.goal)return t('loss',{n:state.goal-state.cleared});
    return t(data.medals.every(Boolean)?'finish':'win');
  }
  function outcome() {
    const success=data.arcade||state.cleared>=state.goal;
    const art=node('canvas','hero');
    art.width=356;art.height=172;
    const ctx=art.getContext('2d');ctx.imageSmoothingQuality='high';
    if(success){
      A.sweet(ctx,'B',83,103,103,-.18,'wink');
      A.sweet(ctx,'R',273,103,103,.16,'pop');
      A.sweet(ctx,'Y',178,82,140,-.06,'pop');
      A.sparkle(ctx,56,32,28);A.sparkle(ctx,112,26,15);A.sparkle(ctx,296,36,26);
    }else{
      A.sweet(ctx,state.hand,178,86,139,.15,'wink');A.arrow(ctx,58,81,83);
    }
    if(success)para(t('result',{c:state.cleared,n:state.peak}));
    else para(t('redo'));
    const group=node('div','pair');
    if(data.arcade) {
      action(t('undo'),undo,false,group);
      action(t('again'),()=>restart(true),true,group);
      action(t('challenge'),switchMode);
    } else if(success) {
      if(!record.helped) {
        const badge=document.createElement('p');badge.className='quiet';badge.textContent=t('medals');
        group.before(badge);
      }
      action(t('retry'),()=>restart(),false,group);
      let i=(data.index+1)%levels.length;
      if(data.index===levels.length-1)i=data.medals.findIndex(m=>!m);
      if(i>=0)action(t('nextLevel'),()=>select(i),true,group);
      else action(t('arcade'),switchMode,true,group);
      action(t('levels'),()=>open('levels'));
    }else{
      action(t('retry'),()=>restart(),false,group);
      action(t('undo'),undo,true,group);
      action(t('levels'),()=>open('levels'));
    }
  }
  function chooser() {
    const total=data.medals.filter(Boolean).length;
    para(total+' / '+levels.length+'　·　'+t('medals'),true);
    const grid=node('div');grid.id='selector';
    levels.forEach((_,i)=>{
      const b=action(i+1,()=>select(i),false,grid);
      b.setAttribute('aria-label',t('level',{n:i+1})+(data.medals[i]?' · '+t('win'):''));
      if(i===data.index)b.setAttribute('aria-current','true');
      if(data.medals[i])b.dataset.grade=data.medals[i];
      else if(data.records[i].moves)b.classList.add('partial');
    });
    action(t('arcade'),switchMode);
  }
  function help() {
    for(let i=1;i<=3;i++) {
      const row=node('div','demo');
      const canvas=node('canvas','',row);
      canvas.width=246;canvas.height=104;
      const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
      if(i===1) {
        A.sweet(ctx,'R',39,51,77,-.11,'wink');A.arrow(ctx,98,52,50);
        A.sweet(ctx,'G',154,51,75);A.sweet(ctx,'Y',220,51,57,.14);
      } else if(i===2) {
        [50,123,196].forEach((x,i)=>A.sweet(ctx,'Y',x,54,84,.08*(i-1),'pop'));
        A.sparkle(ctx,14,21,17);A.sparkle(ctx,230,20,16);
      } else {
        ctx.setLineDash([7,5]);A.pill(ctx,10,21,65,65,16,null,'#9d7956',3);
        ctx.setLineDash([]);A.arrow(ctx,115,54,49);A.sweet(ctx,'B',194,50,90);
      }
      node('span','',row).textContent=t('rule'+i);
    }
    para(t('rule4'),true);
    para(t('reverse'),true);
    if(matchMedia('(pointer:fine)').matches)para('↑ ↓  +  Enter　·　Z '+t('undo')+'　·　H '+t('hint'),true);
    action(t('resume'),close,true);
  }
  function open(kind) {
    if(animating)render(false);
    popup=kind;
    const first=!dialog.open;
    if(first)previous=document.activeElement;
    $('sheetTitle').textContent=kind==='result'?resultTitle():t(kind);
    $('sheet').replaceChildren();
    if(kind==='result')outcome();
    if(kind==='levels')chooser();
    if(kind==='help')help();
    if(kind==='confirm') {
      action(t('resume'),close,true);
      action(t('retry'),()=>restart());
      if(data.arcade)action(t('again'),()=>restart(true));
    }
    if(window.BooplandFeed||sessionOnly)para(window.BooplandFeed?.saveNote??t('session'),true);
    if(first)dialog.showModal();
    const focus=kind==='help'?$('dismiss'):kind==='levels'?dialog.querySelector('[aria-current]'):dialog.querySelector('.primary');
    focus?.focus({preventScroll:true});dialog.scrollTop=0;
    if(kind==='levels')focus?.scrollIntoView({block:'nearest'});
  }
  $('audio').onclick=()=>{data.audio=!data.audio;syncSound();save('audio');sound('tap');};
  $('levels').onclick=()=>open('levels');
  $('help').onclick=()=>open('help');
  $('mode').onclick=switchMode;
  $('undo').onclick=undo;
  $('hint').onclick=showHint;
  $('restart').onclick=()=>open('confirm');
  $('dismiss').onclick=close;
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))close();
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(e.repeat&&k!=='arrowup'&&k!=='arrowdown'){if(k===' '||k==='enter')e.preventDefault();return;}
    if(k==='z'&&(!dialog.open||popup==='result')){undo();return;}
    if(dialog.open)return;
    if(k==='r'){open('confirm');return;}
    if(k==='?'||k==='escape'){e.preventDefault();open('help');return;}
    if(k==='h'){showHint();return;}
    if(animating||E.ended(state))return;
    if(k>='1'&&k<='5'&&k.length===1)move(Number(k)-1);
    else if(k==='arrowup'||k==='arrowdown') {
      e.preventDefault();board.cycle(k==='arrowup'?-1:1);
    }else if(data.arcade&&(k==='arrowleft'||k==='arrowright')) {
      e.preventDefault();board.submit(k==='arrowleft');
    }else if((k===' '||k==='enter'||k==='arrowright')&&
        (e.target===document.body||$('rows').contains(e.target))) {
      e.preventDefault();board.submit(k==='arrowright'?false:undefined);
    }
  });
  function suspend() {
    if(animating)render(false);
    else {board.show(state);if(hint>=0)board.suggest(hint);}
    audio?.suspend().catch(()=>{});
    // Every move was saved before its animation. An idle or closing tab
    // shouldn't overwrite a newer game in another tab.
    if(sessionOnly)save();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(E.ended(state)&&!dialog.open)open('result');});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',e=>{if(e.persisted)board.refresh();});
  window.addEventListener('boopland:languagechange',()=>{
    if(animating){render();return;}
    stats();instruction();board.refresh();
    if(popup)open(popup);
  });
  document.body.style.setProperty('--grain','url('+A.paper()+')');
  A.sweet(document.querySelector('.wrap').getContext('2d'),'wrap',60,50,116,0,'',false);
  load();
})();
