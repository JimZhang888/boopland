(function () {
  'use strict';
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("cardRead", {
  "zh-CN": {"slide": "滑过手牌放大看，松手选中", "same": "同牌"},
  "en": {"slide": "Slide to inspect, release to select", "same": "Matching"},
  "ja": {"slide": "なぞって拡大、離して選択", "same": "同じ札"},
  "ko": {"slide": "밀어서 확대, 놓아서 선택", "same": "같은 패"},
  "fr": {"slide": "Glissez pour lire, relâchez pour choisir", "same": "Identiques"},
  "de": {"slide": "Zum Lesen streichen, zum Wählen loslassen", "same": "Gleich"},
  "es": {"slide": "Desliza para ver y suelta para elegir", "same": "Iguales"},
  "pt-BR": {"slide": "Deslize para ver e solte para selecionar", "same": "Iguais"},
  "vi": {"slide": "Vuốt để xem, thả để chọn", "same": "Cùng lá"},
  "tr": {"slide": "Kaydırıp incele, bırakıp seç", "same": "Aynı kart"},
  "id": {"slide": "Geser untuk lihat, lepas untuk pilih", "same": "Sama"},
  "zh-TW": {"slide": "滑過手牌放大看，鬆手選中", "same": "同牌"},
  "ru": {"slide": "Проведите и отпустите для выбора", "same": "Таких же"},
  "it": {"slide": "Scorri per vedere, rilascia per scegliere", "same": "Uguali"}
});
  const E = window.NantongEngine, A = window.NantongArt, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('nantong.' + key, values);
  const esc = value => String(value).replace(/[&<>"']/g, x => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[x]));
  const storageKey = 'boopland-nantong-v1';
  const storage = window.BooplandProgress({
    settings:{fast:[false,true], tags:[false,true]},
    merge(next,other) {
      if (Array.isArray(other.completed)) next.completed=book.map((_,i)=>next.completed[i]===true || other.completed[i]===true);
    }
  });
  let state, started = false, selected = null, suggestion = false, timer = null, sound = true, audio = null, modalKind = 'intro';
  const name = i => t(['you','bot1','bot2'][i]);
  const plus = n => n > 0 ? '+' + n : String(n);
  const label = (card, short = false) => card < 27 ? t((short ? ['shortWan','shortTiao','shortBing'] : ['wan','tiao','bing'])[Math.floor(card / 9)], { n:card % 9 + 1 }) : t((short ? ['shortHong','shortQian','shortBai'] : ['honghua','qianzi','baihua'])[card - 27]);
  const S = window.NantongStudy;
  // A missing dependency is retried by the shared loader.
  if (!S || !A || !I || !E || !window.NantongTranslations) return;
  const book = [...S.lessons,...S.problems];
  let fast=false, tags=true, completed=book.map(()=>false), records=[], match=null, journal=[], warning='', redraw=null;
  const rowOK = a=>Array.isArray(a) && a.length===3 && a.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<1000000) && a.reduce((s,n)=>s+n,0)===0;
  const validUid = u=>Number.isInteger(u)&&u>=0&&u<120;
  function readJournal(log) {
    if (!Array.isArray(log) || log.length>80) return [];
    return log.filter(x=>{
      const v=x?.v;
      return v && validUid(x.uid) && Array.isArray(v.hand) && v.hand.includes(x.uid) && v.hand.every(validUid)
        && Array.isArray(v.known) && v.known.length===30 && v.known.every(n=>Number.isInteger(n)&&n>=0&&n<=4)
        && Array.isArray(v.indicators) && v.indicators.length===2 && v.indicators.every(validUid)
        && Array.isArray(v.melds) && v.melds.length<=8 && v.melds.every(m=>m && Number.isInteger(m.card) && m.card>=0 && m.card<30 &&
          ['dragon','peng','angang','minggang','jiagang'].includes(m.kind) && [0,1].includes(m.groups))
        && v.open===E.groups(v) && v.hand.length===23-3*v.open && E.counts(v.hand).every((n,i)=>n<=v.known[i]);
    });
  }
  try {
    const saved = JSON.parse(storage.getItem(storageKey));
    if (saved) {
      sound=saved.sound!==false;
      fast=saved.fast===true;
      tags=saved.tags!==false;
      completed=book.map((_,i)=>saved.completed?.[i]===true);
      if (E.valid(saved.state)) {
        state=saved.state;
        journal=readJournal(saved.journal);
        if (Array.isArray(saved.records)) records=saved.records.filter(rowOK).slice(-3);
        const m=saved.match;
        if ([3,6].includes(m?.length) && Array.isArray(m.rows) && m.rows.length<=(state.phase==='over'?m.length:m.length-1)
            && m.rows.every(rowOK) && (state.phase!=='over'||JSON.stringify(m.rows.at(-1))===JSON.stringify(state.result.deltas))) {
          match={length:m.length,rows:m.rows};
        }
      } else warning='recovered';
    }
  } catch (e) { warning=e instanceof SyntaxError?'recovered':'session'; }
  const resumed=!!state;
  if (!state) state=E.create();
  function save(setting) {
    try { storage.setItem(storageKey,JSON.stringify({state,sound,fast,tags,completed,records,match,journal}),setting); if(warning==='session')warning=''; }
    catch { warning='session'; }
  }
  const currentPace=()=>S.pace(state.phase==='over'?records.slice(0,-1):records);
  const endMatch=()=>match && match.rows.length===match.length;
  const nextKey=()=>endMatch()?'again':'next';
  const short=c=>esc(label(c,true));
  const txt=(k,params)=>esc(t(k,params));
  const portrait=i=>'<span class="avatar">'+A.avatar(i-1)+'</span>';
  const heading=k=>'<h2>'+txt(k)+'</h2>';
  const chip=c=>'<span class="pip suit'+Math.floor(c/9)+'" title="'+esc(label(c))+'">'+short(c)+'</span>';
  const face=(c,hide=false)=>'<span class="sample">'+A.card(c)+(hide?'':chip(c))+'</span>';
  const groupLine=cards=>'<div class="faces">'+cards.map(c=>face(c)).join('')+'</div>';
  function cancelTimer() { clearTimeout(timer); timer = null; }
  function unlockAudio() {
    if (!sound) return;
    try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume().catch(() => {}); } catch { /* Audio is optional. */ }
  }
  function clickSound(kind) {
    if (!sound || !audio || audio.state !== 'running' || document.hidden) return;
    const duration = kind === 'hu' ? .28 : .075;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.type = kind === 'hu' ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(kind === 'hu' ? 660 : kind === 'discard' ? 190 : 330, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'hu' ? 990 : 100, audio.currentTime + duration);
    gain.gain.setValueAtTime(.0001, audio.currentTime); gain.gain.exponentialRampToValueAtTime(.035, audio.currentTime + .006); gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + duration);
    oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + duration + .01);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  function meldMarkup(m) {
    return '<span class="meld" title="' + esc(t(m.kind) + ' · ' + label(m.card)) + '">' + A.card(m.card) + '<span>' + esc(label(m.card,true)) + ' ×' + m.tiles.length + '</span><small>' + esc(t(m.kind)) + '</small></span>';
  }
  function cardButton(uid, options) {
    const card = E.type(uid), isSelected = selected === uid;
    const eligible = options.some(a=>a.card===card && ['dragon','angang','jiagang'].includes(a.kind));
    const following=state.phase==='reaction'&&state.current===0&&E.type(state.reaction.tile)===card;
    const related = selected!=null && E.type(selected)===card;
    return '<button type="button" class="card suit'+Math.floor(card/9)+(isSelected?' selected':related?' twin':'')+
      (state.lastDraw===uid?' new-card':'')+(eligible?' eligible':'')+(following?' following':'')+'" data-uid="'+uid+'" aria-label="'+esc(label(card))+
      '" aria-pressed="'+isSelected+'">'+A.card(card)+(tags?'<span class="face-caption">'+short(card)+'</span>':'')+'</button>';
  }
  function setMarkup(id,html) {
    const el=$(id);
    if(el._markup!==html) { el.innerHTML=html; el._markup=html; }
  }
  function render() {
    const p=state.players[0], options=E.actions(state), active=state.current===0, v=E.view(state,0);
    if (!p.hand.includes(selected)) selected=null;
    const n=match?match.rows.length+Number(state.phase!=='over'):state.round;
    $('round').textContent=(match?'◆ '+n+'/'+match.length:t('round',{n}));
    $('round').title=t(currentPace());
    $('deck').textContent=t('remaining',{n:state.deck.length});
    setMarkup('generals',state.indicators.map(u=>face(E.type(u))).join(''));
    setMarkup('stock-art',A.back());
    for (const i of [1,2]) {
      const q=state.players[i], turn=state.current===i && state.phase!=='over';
      $('opponent-'+i).classList.toggle('acting',turn);
      setMarkup('opponent-'+i,'<div class="opponent-head">'+portrait(i)+'<div><div class="opponent-name">'+
        (turn?'<span class="active-dot"></span>':'')+esc(name(i))+(state.dealer===i?'<span class="dealer">'+txt('dealer')+'</span>':'')+
        '</div><div class="player-meta">'+txt('handCount',{n:q.hand.length})+' · '+plus(q.score)+'</div></div>'+
        '<div class="backs" aria-hidden="true">'+A.back().repeat(5)+'</div></div><div class="meld-strip">'+q.melds.map(meldMarkup).join('')+'</div>');
    }
    const last=state.reaction?{uid:state.reaction.tile,player:state.reaction.from}:state.discards.at(-1);
    $('last-card').dataset.from=last?.player??'';
    setMarkup('last-card',last?A.card(E.type(last.uid)):'<div class="table-seal" aria-hidden="true">南通<br>长牌</div>');
    $('last-label').textContent=last?name(last.player)+' · '+label(E.type(last.uid),true):t('version').split(' · ')[0];
    const e=state.event;
    $('event').textContent=e.key==='drawnGame'?t(e.key):name(e.player)+' · '+t(e.key)+(e.card==null?'':' '+label(e.card,true));
    setMarkup('recent',state.discards.filter(d=>!d.claimed).slice(-12).map(d=>A.card(E.type(d.uid))).join(''));
    $('you').innerHTML=txt('you')+(state.dealer===0?'<span class="dealer">'+txt('dealer')+'</span>':'');
    const statusKey=state.phase==='over'?'roundOver':!active?'thinking':state.phase==='initial'?'initial':state.phase==='reaction'?'react':state.phase==='draw'?'draw':'yourTurn';
    $('status').textContent=t(statusKey,{player:name(state.current)});
    $('score').textContent=t('cumulative',{n:plus(p.score)});
    setMarkup('own-melds',p.melds.map(meldMarkup).join(''));
    setMarkup('hand',p.hand.map(uid=>cardButton(uid,active?options:[])).join(''));
    const c=selected==null?null:E.type(selected);
    setMarkup('inspect',c==null?'':'<div class="lens">'+A.card(c).replace('0 0 60 280','2 91 56 160')+'</div>'+chip(c)+'<small>'+txt('known',{n:v.known[c]})+'</small>');
    const ready=p.hand.length%3===1?p.hand:c==null?null:p.hand.filter(uid=>uid!==selected);
    const outs=ready?E.waits(ready,v.open).filter(x=>v.known[x]<4):[];
    $('selection').textContent=c==null?(statusKey==='yourTurn'?t('choose'):t('locked',{n:v.open})):t(suggestion?'suggested':'selected',{card:label(c)});
    $('waits').textContent=outs.length?t('waiting',{cards:outs.map(x=>label(x,true)+' ×'+(4-v.known[x])).join(' · ')}):
      ready && state.phase!=='over'?t('step',{n:Math.max(0,E.distance(ready,v.open))}):t('atlas');
    if(active && options.some(a=>a.kind==='hu')) {
      const preview=JSON.parse(JSON.stringify(state));
      E.act(preview,{kind:'hu'});
      const win=preview.result.scores[0];
      $('status').textContent=t('hu')+' · '+t('huValue',{n:win.total});
      if(c==null) {
        $('selection').textContent=t(win.kind);
        $('waits').textContent=(preview.result.info.self?t('self'):name(preview.result.info.from))+' · '+(preview.result.info.card==null?t('hu'):label(preview.result.info.card));
      }
    }
    if(active&&state.phase==='reaction'&&c==null){
      const face=E.type(state.reaction.tile);
      const count=p.hand.filter(uid=>E.type(uid)===face).length;
      $('selection').textContent=label(face)+' · '+I.t('cardRead.same')+' ×'+count;
      $('waits').textContent=options.map(a=>t(a.kind)+({peng:' (2+1)',minggang:' (3+1)'}[a.kind]||'')).join(' · ');
    }else if(active&&c==null&&statusKey==='yourTurn'&&!options.some(a=>a.kind==='hu')){
      $('selection').textContent=I.t('cardRead.slide');
    }
    $('waits').title=$('waits').textContent;
    $('sound').textContent=sound?'♪':'♩';
    $('sound').setAttribute('aria-label',t(sound?'soundOn':'soundOff')); $('sound').title=t(sound?'soundOn':'soundOff'); $('sound').setAttribute('aria-pressed',String(sound));
    $('restart').disabled=state.phase==='over';
    renderActions(options);
    document.title=t('title');
  }
  function button(key,fn,style='',disabled=false) {
    const b=document.createElement('button');
    b.type='button'; b.dataset.action=key; b.className='action-button '+style;
    b.textContent=t(key); b.disabled=disabled; b.addEventListener('click',()=>fn());
    return b;
  }
  function renderActions(options) {
    const el=$('actions'); el.replaceChildren();
    if(state.phase==='over') { el.append(button(nextKey(),nextRound,'primary'),button('details',showResult,'small')); return; }
    if(state.current!==0) { el.append(button('practice',()=>catalog(0)),button('history',showHistory)); return; }
    const has=k=>options.some(a=>a.kind===k);
    if(state.phase==='initial') {
      if(has('dragon')) el.append(button('dragon',()=>chooseAction('dragon'),'primary'),button('pass',()=>execute({kind:'pass'})),button('readout',()=>atlas(options[0].card)));
      return;
    }
    if(has('hu')) el.append(button('hu',()=>execute({kind:'hu'}),'win'));
    if(state.phase==='reaction') {
      for(const k of ['peng','minggang']) if(has(k)) el.append(button(k,()=>execute(options.find(a=>a.kind===k)),'primary'));
      el.append(button('pass',()=>execute({kind:'pass'})),button('readout',()=>atlas(E.type(state.reaction.tile))));
      return;
    }
    if(state.phase==='draw') { el.append(button('draw',()=>execute({kind:'draw'}),'primary')); return; }
    el.append(button('discard',()=>execute({kind:'discard',uid:selected}),'primary',selected==null));
    if(has('angang')||has('jiagang')) el.append(button('kong',()=>chooseAction('kong')));
    if(!has('hu')) el.append(button('hint',hint,'hint'));
    el.append(button('compare',()=>compare()));
  }
  function execute(action) {
    if (document.hidden || $('modal').open || !started) return;
    cancelTimer(); unlockAudio();
    const capture=state.current===0 && action.kind==='discard'?E.view(state,0):null;
    const self=state.current===0;
    if(!E.act(state,action)) {pump();return;}
    if(capture) {
      const {hand,melds,open,known,indicators}=capture;
      journal.push({uid:action.uid,v:{hand,melds,open,known,indicators}});
    }
    if(state.phase==='over') {
      records.push(state.result.deltas); records=records.slice(-3);
      if(match) match.rows.push(state.result.deltas);
    }
    if(self||state.current===0||state.phase==='over')selected=null;
    suggestion=false;
    clickSound(action.kind); save(); render();
    if(state.phase==='over') showResult(); else pump();
  }
  function pump() {
    cancelTimer();
    if(!started || $('modal').open || document.hidden || state.phase==='over') return;
    if(state.current===0) {
      if(state.phase==='initial' && !E.actions(state).some(a=>a.kind==='dragon')) timer=setTimeout(()=>execute({kind:'pass'}),fast?45:180);
      else if(state.phase==='draw') timer=setTimeout(()=>execute({kind:'draw'}),fast?80:350);
      return;
    }
    timer=setTimeout(()=>execute(S.policy(S.publicView(state,state.current),state.current,currentPace())),fast?90:state.phase==='initial'?280:state.phase==='draw'?400:700);
  }
  function hint() {
    if(state.current!==0||state.phase!=='discard') return;
    const best=S.analyze(E.view(state,0))[0];
    selected=best.uid; suggestion=true; render();
    $('actions').querySelector('[data-action=discard]')?.focus({preventScroll:true});
  }
  function show(kind,html,again) {
    cancelTimer(); modalKind=kind; redraw=again;
    $('modal').dataset.mode=kind;
    $('modal-content').innerHTML=html;
    $('modal-foot').replaceChildren();
    $('modal-close').hidden=kind==='intro';
    if(!$('modal').open) $('modal').showModal();
    $('modal-content').scrollTop=0;
    $('modal-content').tabIndex=-1;
    $('modal-content').focus({preventScroll:true});
    $('modal').setAttribute('aria-label',$('modal-content').querySelector('h2')?.textContent||t('title'));
  }
  function close() { $('modal').close(); modalKind=''; redraw=null; pump(); }
  function bindButtons(entries) {
    const row=document.createElement('div'); row.className='dialog-buttons';
    entries.filter(Boolean).forEach(([key,fn,style])=>row.append(button(key,fn,style)));
    $('modal-foot').append(row);
  }
  function enter() { started=true; unlockAudio(); save(); close(); if(state.phase==='over') showResult(); }
  function intro() {
    const sub=warning?'<p class="warning">'+txt(warning)+'</p>':'';
    show('intro','<div class="intro-topline">'+txt('version')+'</div>'+heading('title')+
      '<div class="welcome">'+portrait(2)+'<img class="intro-cover" src="./cover-art-v2.webp" alt="">'+portrait(1)+'</div>'+
      '<p>'+txt('goal')+'</p>'+sub+'<div class="start-row" id="start-row"></div>',intro);
    $('start-row').append(button(resumed||started?'resume':'start',enter,'primary'),button('match',tournament));
    bindButtons([['practice',()=>catalog(0)],['puzzles',()=>catalog(1)],['rules',showRules]]);
  }
  const home=()=>started?pause():intro();
  function pause() {
    show('pause',heading('pause')+'<div id="settings"></div><p>'+txt(currentPace())+' · '+txt('adaptive')+'</p>'+
      (warning?'<p class="warning">'+txt(warning)+'</p>':''),pause);
    const section=$('settings');
    for(const [k,value,fn] of [['fast',fast,()=>fast=!fast],['tags',tags,()=>tags=!tags]]) {
      const b=button(k,()=>{fn();save(k);render();pause();});
      b.setAttribute('aria-pressed',String(value)); b.textContent=(value?'✓ ':'○ ')+t(k);section.append(b);
    }
    section.append(button('match',tournament),button('atlas',()=>atlas()),button('practice',()=>catalog(0)),button('puzzles',()=>catalog(1)),button('rules',showRules),button('history',showHistory));
    bindButtons([['resume',close,'primary']]);
  }
  function standings() {
    const sums=state.players.map((_,i)=>match.rows.reduce((sum,r)=>sum+r[i],0));
    const top=Math.max(...sums);
    return '<h3>'+txt('standings')+' · '+match.rows.length+'/'+match.length+'</h3><div class="scoreboard">'+sums.map((n,i)=>
      '<div class="score-box'+(n===top?' winner':'')+'">'+esc(name(i))+'<div class="delta">'+plus(n)+'</div>'+
      (n===top&&match.rows.length?txt(endMatch()?'champion':'first'):'')+'</div>').join('')+'</div>'+
      match.rows.map((r,i)=>'<div class="tally"><small>'+(i+1)+'</small>'+r.map(n=>'<span>'+plus(n)+'</span>').join('')+'</div>').join('');
  }
  function beginMatch(n) {
    match={length:n,rows:[]};
    if(state.phase==='over') nextRound(); else {render();enter();}
  }
  function tournament() {
    show('match',heading('match')+(match?standings():'<p>'+txt('format')+'</p><div class="formats" id="formats"></div>')+
      '<p>'+txt(currentPace())+' · '+txt('adaptive')+'</p>',tournament);
    if(!match) for(const n of [3,6]) {
      const b=button('match',()=>beginMatch(n),'primary');
      b.textContent=n+' × '+t('match'); $('formats').append(b);
    }
    bindButtons([['back',home],match&&['resume',enter,'primary']]);
  }
  function atlas(c=selected==null?E.type(state.indicators[0]):E.type(selected)) {
    const v=E.view(state,0);
    const available=4-v.indicators.filter(u=>E.type(u)===c).length;
    const values=['peng','triplet','angang','dragon'].filter(k=>k==='dragon'||available>=(k==='angang'?4:3)).map(k=>'<div class="score-line"><span>'+txt(k)+'</span><b>'+txt('huValue',{n:E.baseValue(c,k,v.indicators)})+'</b></div>').join('');
    const teaching=state.current===0 && state.phase==='reaction' && c===v.offered
      ? v.options.filter(a=>a.kind!=='pass').map(a=>{
        const key=a.kind==='hu'?'finishWhy':a.kind==='peng'?'makePengWhy':'makeKongWhy';
        const text=a.kind==='hu'?t('rule1'):t(key);
        return '<div class="advice">'+portrait(2)+'<div><strong>'+txt(a.kind)+(a.kind==='hu'?'':' · '+txt('huValue',{n:E.baseValue(c,a.kind,v.indicators)}))+'</strong><br>'+esc(text)+'</div></div>';
      }).join('') : state.current===0 && state.phase==='initial' && v.options.some(a=>a.card===c)?'<p>'+txt('rule4')+'</p>':'';
    show('atlas',heading('atlas')+teaching+'<div class="guide"><div>'+A.card(c)+'</div><div><strong>'+esc(label(c))+' · '+txt('known',{n:v.known[c]})+'</strong>'+
      '<div>'+txt('generals')+' '+v.indicators.map(u=>chip(E.type(u))).join(' ')+'</div>'+values+'</div></div>'+
      '<div class="dictionary" id="dictionary"></div><p>'+txt('rankRule')+'</p><p>'+txt('faceNote')+'</p>',()=>atlas(c));
    for(let i=0;i<30;i++) {
      const b=button('readout',()=>atlas(i));
      b.innerHTML=chip(i); b.setAttribute('aria-label',label(i)); b.setAttribute('aria-pressed',String(c===i));
      $('dictionary').append(b);
    }
    bindButtons([['rules',showRules],['practice',()=>catalog(0)],[started?'cancel':'back',started?close:intro,'primary']]);
  }
  function showRules() {
    show('rules',heading('rules')+'<p>'+txt('version')+'</p>'+groupLine([2,3,4,19,19,19,28,28])+
      '<ol class="rules-list">'+[1,2,3,4,5,6,7].map(n=>'<li>'+txt('rule'+n)+'</li>').join('')+
      '</ol><p class="rule-note">'+txt('faceNote')+'</p><p>'+txt('rankRule')+'</p><p>'+txt('note')+'</p>',showRules);
    bindButtons([['atlas',()=>atlas()],['practice',()=>catalog(0)],[started?'cancel':'start',enter,'primary']]);
  }
  function showHistory() {
    show('history',heading('history')+(state.discards.length?'<div class="history-grid">'+
      state.discards.map(d=>'<div class="history-card'+(d.claimed?' claimed':'')+'">'+face(E.type(d.uid))+esc(name(d.player))+(d.claimed?'<br>'+txt('claimed'):'')+'</div>').join('')+'</div>':'<p>'+txt('noDiscards')+'</p>'),showHistory);
    bindButtons([journal.length&&['review',()=>compare(journal.length-1)],['cancel',close,'primary']]);
  }
  function shapeLine(win) {
    return '<div class="shape">'+win.shape.sets.map(x=>'<span>'+[x.card,x.card+(x.kind==='sequence'?1:0),x.card+(x.kind==='sequence'?2:0)].map(chip).join('')+'</span>').join('')+
      '<span>'+chip(win.shape.pair).repeat(2)+'</span></div>';
  }
  function details(r,expanded=false) {
    const out=r.outs.map(x=>chip(x.t)+' ×'+x.n+(x.win?' ('+txt('huValue',{n:x.win.total})+')':''));
    const best=r.outs.find(o=>o.win && o.win.total===r.peak);
    return '<article class="reading"><strong>'+txt('discard')+' '+chip(r.card)+'</strong> · '+txt('step',{n:r.d})+
      ' · '+txt('live',{n:r.live})+' · '+txt('base',{n:r.base})+'<div class="outlist">'+out.map(x=>'<span>'+x+'</span>').join('')+'</div>'+
      (expanded&&best?'<div class="example">'+txt('potential',{n:r.peak})+' · '+chip(best.t)+' · '+txt(best.win.kind)+
        shapeLine(best.win)+entries(best.win)+'</div>':'')+'</article>';
  }
  function bringReadingIntoView() {
    const frame=$('modal-content'), reading=frame.querySelector('.reading');
    if(!reading) return;
    // Keep the chosen tile and the first lines of feedback together on short pages.
    const top=reading.getBoundingClientRect().top-frame.getBoundingClientRect().top;
    const reveal=Math.min(reading.offsetHeight+10,140,frame.clientHeight*.54);
    frame.scrollTop+=Math.max(0,top+reveal-frame.clientHeight);
  }
  function compare(index=null,card=null) {
    const entry=index==null?null:journal[index],v=entry?entry.v:E.view(state,0);
    const rows=S.analyze(v), best=rows[0];
    const picked=rows.find(r=>r.card===(card??E.type(entry?entry.uid:selected??best.uid)))||best;
    const diff=best.d!==picked.d?'step':best.live!==picked.live?'live':best.base!==picked.base?'base':null;
    const metric=diff==='step'?'d':diff;
    const reason=diff?txt(diff,{n:picked[metric]})+' → '+txt(diff,{n:best[metric]}):txt('priority');
    show(entry?'review':'compare',heading(entry?'review':'compare')+
      (entry?'<div class="pager"><button id="earlier" class="icon-button" '+(!index?'disabled':'')+'>‹</button><b>'+txt('turn',{n:index+1})+' / '+journal.length+' · '+txt('played')+' '+chip(E.type(entry.uid))+'</b><button id="later" class="icon-button" '+(index===journal.length-1?'disabled':'')+'>›</button></div>':'')+
      '<div class="mini">'+txt('generals')+' '+v.indicators.map(u=>chip(E.type(u))).join(' ')+' · '+txt('locked',{n:v.open})+' '+v.melds.map(m=>chip(m.card)).join(' ')+'</div>'+
      '<div class="tray" id="tray"></div>'+details(picked,true)+
      '<div class="advice">'+portrait(2)+'<div><b>'+txt('suggested',{card:label(best.card)})+'</b><br>'+reason+'</div></div>'+
      (picked!==best?details(best):'')+'<p>'+txt('note')+'</p>',()=>compare(index,card));
    if(entry) {
      $('earlier').onclick=()=>compare(index-1); $('later').onclick=()=>compare(index+1);
      $('earlier').setAttribute('aria-label',t('turn',{n:index})); $('later').setAttribute('aria-label',t('turn',{n:index+2}));
    }
    tray(v.hand.map(E.type),picked.card,c=>compare(index,c));
    if(card!=null) bringReadingIntoView();
    bindButtons([entry&&state.result&&['details',showResult],['cancel',close],!entry&&['pick',()=>{selected=picked.uid;suggestion=false;render();close();},'primary']]);
  }
  function tray(cards,choice,fn,hide=false) {
    for(const c of cards) {
      const b=document.createElement('button'); b.type='button';
      b.dataset.tile=c; b.setAttribute('aria-pressed',String(c===choice)); b.innerHTML=face(c,hide);
      b.setAttribute('aria-label',hide?String($('tray').childElementCount+1):label(c));
      b.onclick=()=>fn(c); $('tray').append(b);
    }
  }
  function catalog(tab) {
    const items=tab?S.problems:S.lessons, start=tab?S.lessons.length:0;
    show('catalog',heading(tab?'puzzles':'practice')+'<div class="advice">'+portrait(tab?1:2)+'<div><strong>'+
      items.filter((_,i)=>completed[start+i]).length+' / '+items.length+'</strong> · '+txt(tab?'note':'rule1')+'</div></div><div id="chapters"></div>',()=>catalog(tab));
    items.forEach((x,i)=>{
      const b=button(x.goal,()=>exercise(start+i));
      b.innerHTML='<b>'+(completed[start+i]?'✓ ':'')+String(i+1).padStart(2,'0')+'</b><span>'+txt(x.goal)+'</span>';
      if(completed[start+i]) b.classList.add('solved');
      $('chapters').append(b);
    });
    bindButtons([['back',home],[tab?'practice':'puzzles',()=>catalog(1-tab),'primary']]);
  }
  function exercise(i,answer=null) {
    const p=book[i], puzzle=!!p.v, done=answer!=null, start=S.lessons.length;
    const solutions=puzzle?S.solve(p):[];
    const ok=puzzle?solutions.some(r=>r.card===answer):answer===p.answer;
    if(done&&ok) { completed[i]=true; save(); }
    let body=heading(puzzle?'puzzles':'practice')+'<div class="advice">'+portrait(puzzle?1:2)+'<div><b>'+(puzzle?i-start+1:i+1)+' / '+(puzzle?S.problems.length:start)+'</b> · '+txt(p.goal)+'</div></div>';
    if(puzzle) {
      body+='<div class="mini">'+txt('generals')+' '+p.v.indicators.map(u=>chip(E.type(u))).join(' ')+'</div>'+
        '<div class="mini">'+txt('locked',{n:p.v.open})+' · '+txt('peng')+' '+p.v.melds.map(m=>chip(m.card)).join(' ')+'</div>'+
        (p.discards.length?'<div class="mini">'+txt('history').replace('↗','')+' '+p.discards.map(u=>chip(E.type(u))).join(' ')+'</div>':'');
    } else if(p.goal!=='read') {
      body+='<div class="lesson-faces">'+groupLine(p.tiles)+(p.gen?' + '+txt('generals')+groupLine(p.gen):p.offer!=null?' ← '+groupLine([p.offer]):'')+'</div>';
    }
    body+='<div class="tray" id="tray"></div>';
    if(done) {
      body+='<div role="status" class="verdict '+(ok?'right':'')+'">'+(ok?'✓ ':'↺ ')+txt(ok?'correct':'wrong')+'</div>';
      if(puzzle) {
        body+=details(S.inspect(p.v,answer),ok);
        if(ok) body+='<div class="mini">✓ '+solutions.map(s=>chip(s.card)).join(' ')+'</div>';
        body+='<p>'+txt('note')+'</p>';
      } else body+='<p>'+txt(p.goal+'Why')+'</p>';
    }
    show('exercise',body,()=>exercise(i,answer));
    const attempt=c=>exercise(i,c);
    if(puzzle||['read','run'].includes(p.goal)) tray(puzzle?p.v.hand.map(E.type):p.choices,answer,attempt,p.goal==='read'&&!done);
    else for(const a of p.choices) {
      const b=button(typeof a==='number'?'draw':a,()=>attempt(a),answer===a?'primary':'');
      if(typeof a==='number') b.textContent=String(a);
      $('tray').append(b);
    }
    bindButtons([[puzzle?'puzzles':'practice',()=>catalog(+puzzle)],done&&['retry',()=>exercise(i)],ok&&
      [i===book.length-1?'cancel':i===start-1?'puzzles':'nextStep',()=>i===book.length-1?enter():exercise(i+1),'primary']]);
    if(done) {
      document.querySelector('.verdict').scrollIntoView({block:'nearest'});
      bringReadingIntoView();
    }
  }
  function chooseAction(kind) {
    const options=E.actions(state).filter(a=>kind==='dragon'?a.kind==='dragon':a.kind==='angang'||a.kind==='jiagang');
    const chosen=options.find(a=>selected!=null && a.card===E.type(selected));
    if(chosen||options.length===1) { execute(chosen||options[0]); return; }
    show('choose',heading(kind==='dragon'?'pickDragon':'pickKong')+'<div class="choice-grid" id="choices"></div>',()=>chooseAction(kind));
    for(const a of options) {
      const b=document.createElement('button'); b.className='choice'; b.innerHTML=face(a.card)+txt(a.kind);
      b.onclick=()=>{close();execute(a);}; $('choices').append(b);
    }
  }
  function entries(s) {
    let html='';
    for(const e of s.entries) html+='<div class="score-line"><span>'+txt(e.key,{n:e.count})+(e.card==null?'':' · '+esc(label(e.card)))+'</span><b>+'+e.value+'</b></div>';
    for(const k of s.multipliers) html+='<div class="score-line"><span>'+txt(k)+'</span><b>×2</b></div>';
    return html+'<div class="score-line total"><span>'+txt('total')+'</span><b>'+(s.raw??s.entries.reduce((n,x)=>n+x.value,0))+' → '+s.total+'</b></div>';
  }
  function showResult() {
    const r=state.result; if(!r) return;
    const w=r.winner;
    const title=w==null?t('drawnGame'):w===0?t('victory'):t('opponentWin',{player:name(w)});
    let html='<div class="celebrate">'+(w?portrait(w):'<img src="./tea.webp" alt="">')+'<h2>'+esc(title)+'</h2></div>';
    if(w!=null) html+='<div class="mini">'+(r.info.self?txt('self'):esc(name(r.info.from))+' · '+txt(r.info.rob?'addingKong':'discarded'))+
      ' '+(r.info.card==null?'':chip(r.info.card))+' · '+txt(r.scores[w].kind)+'</div>';
    html+='<div class="scoreboard">'+r.scores.map((s,i)=>'<div class="score-box'+(w===i?' winner':'')+'"><strong>'+esc(name(i))+'</strong><div class="delta">'+plus(r.deltas[i])+'</div><small>'+txt('huValue',{n:s.total})+'</small></div>').join('')+'</div>';
    if(match) html+=standings();
    if(w==null) html+='<p>'+txt('drawText')+'</p>';
    else {
      html+='<div class="meld-strip">'+state.players[w].melds.map(meldMarkup).join('')+'</div>'+shapeLine(r.scores[w])+
        '<div class="result-hand">'+state.players[w].hand.map(u=>face(E.type(u))).join('')+'</div><p>'+txt('formula')+'</p>';
      r.scores.forEach((s,i)=>{
        html+='<details class="breakdown"'+(i===w?' open':'')+'><summary>'+esc(name(i))+' · '+txt('huValue',{n:s.total})+'</summary>'+
          entries(s)+'<strong>'+s.total+' × 2 − '+r.scores.filter((_,j)=>j!==i).map(x=>x.total).join(' − ')+' = '+plus(r.deltas[i])+'</strong></details>';
      });
    }
    show('result',html,showResult);
    bindButtons([[nextKey(),nextRound,'primary'],journal.length&&['review',()=>compare(journal.length-1)],endMatch()?['free',()=>{match=null;nextRound();}]:['cancel',close]]);
  }
  function nextRound() {
    if(state.phase!=='over') return;
    if(endMatch()) match.rows=[];
    state=E.create(Date.now(),(state.dealer+1)%3,state.players.map(p=>p.score),state.round+1);
    fresh();
  }
  function fresh() {
    selected=null; suggestion=false; journal=[]; started=true; save(); render(); close();
  }
  function restart() {
    show('restart',heading('restart')+'<p>'+txt('restartText')+'</p>',restart);
    bindButtons([['restart',()=>{state=E.create(Date.now(),state.dealer,state.players.map(p=>p.score),state.round);fresh();},'primary'],['cancel',close]]);
  }
  const loupe=makeLoupe();
  function makeLoupe(){
    const el=document.createElement('div');el.id='hand-loupe';el.hidden=true;
    el.setAttribute('aria-hidden','true');document.body.append(el);return el;
  }
  let reading=null,swipeId=null;
  function traceCard(e){
    if(reading?.id!==e.pointerId)return;
    const card=document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand [data-uid]');
    reading.uid=card?Number(card.dataset.uid):null;
    loupe.hidden=!card;
    for(const node of $('hand').children)node.classList.toggle('reading',node===card);
    if(!card)return;
    const face=E.type(reading.uid);
    loupe.innerHTML=A.card(face)+'<strong>'+esc(label(face))+'</strong>';
    loupe.style.left=Math.max(4,Math.min(innerWidth-loupe.offsetWidth-4,e.clientX-loupe.offsetWidth/2))+'px';
    loupe.style.top=Math.max(3,e.clientY-loupe.offsetHeight-40)+'px';
  }
  $('hand').onpointerdown=e=>{
    if(!e.isPrimary||e.button||!e.target.closest('[data-uid]'))return;
    swipeId=null;
    reading={id:e.pointerId};$('hand').setPointerCapture(e.pointerId);traceCard(e);
  };
  $('hand').onpointermove=traceCard;
  function endRead(e){
    if(reading?.id!==e.pointerId || (e.type==='lostpointercapture' && e.target!==$('hand')))return;
    // The touch release can land one card past the final pointermove.
    if(e.type==='pointerup')traceCard(e);
    const {uid}=reading;reading=null;loupe.hidden=true;
    $('hand').querySelector('.reading')?.classList.remove('reading');
    if(e.type==='pointerup'){
      swipeId=e.pointerId;
      if(uid!=null&&state.players[0].hand.includes(uid)){
        selected=selected===uid?null:uid;suggestion=false;unlockAudio();render();
      }
    }
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])$('hand').addEventListener(event,endRead);
  $('hand').addEventListener('click',event=>{
    // Match the swipe, even when a busy browser delivers its click late.
    if (event.detail && swipeId !== null && (!event.pointerId || event.pointerId === swipeId || event.sourceCapabilities?.firesTouchEvents)) {
      swipeId = null;
      event.preventDefault();
      return;
    }
    const card=event.target.closest('[data-uid]'); if(!card) return;
    const uid=Number(card.dataset.uid);
    selected=uid===selected?null:uid;
    suggestion=false; unlockAudio(); render();
    $('hand').querySelector('[data-uid="'+uid+'"]')?.focus({preventScroll:true});
  });
  $('atlas').onclick=()=>atlas();
  $('note').onclick=()=>state.current===0&&state.phase==='discard'?compare():atlas();
  $('rules').onclick=showRules; $('river').onclick=showHistory; $('pause').onclick=pause;
  $('sound').onclick=()=>{sound=!sound; unlockAudio();save('sound');render();};
  $('restart').onclick=restart;
  function dismiss() { if(!started) intro(); else close(); }
  $('modal-close').onclick=dismiss;
  $('modal').addEventListener('cancel',e=>{e.preventDefault(); dismiss();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('modal').open&&started){e.preventDefault();pause();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelTimer();if(audio?.state==='running')audio.suspend();}else{if(sound&&audio?.state==='suspended')audio.resume().catch(()=>{});pump();}});
  window.addEventListener('pagehide',()=>{cancelTimer(); if(started && warning==='session') save(); if(audio)audio.suspend();});
  window.addEventListener('pageshow',()=>pump());
  window.addEventListener('boopland:languagechange',()=>{render();if($('modal').open)redraw?.();});
  render();intro();
})();
