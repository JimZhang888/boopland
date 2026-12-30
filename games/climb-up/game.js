(() => {
  'use strict';
  if (!window.ClimbUp || !window.BooplandI18n || !window.ClimbWorkshop) return;
  const E = window.ClimbUp, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`climbUp.${key}`, values);
  const suits = ['♣', '♦', '♠', '♥'], suitKeys = ['clubs', 'diamonds', 'spades', 'hearts'];
  const jokerInk = 'M13 2l2.7 7 7.9.7-6.1 5 2 7.5-6.5-4.3-6.5 4.3 2-7.5-6.1-5 7.9-.7Z';
  const names = ['you', 'friend1', 'friend2'];
  const rank = c => c.rank <= 10 ? String(c.rank) : ({11:'J',12:'Q',13:'K',14:'A',15:'2',16:'JOKER',17:'JOKER'})[c.rank];
  const label = c => c.rank >= 16 ? t(c.rank === 16 ? 'smallJoker' : 'bigJoker') : t('card', { rank: rank(c), suit: t(suitKeys[c.suit]) });
  function cardElement(card, interactive) {
    const el = document.createElement(interactive ? 'button' : 'span');
    el.className = `card${card.suit === 1 || card.suit === 3 || card.rank === 17 ? ' red' : ''}${card.rank >= 16 ? ' joker' : ''}`;
    el.dataset.card = card.id;
    if (interactive) { el.type = 'button'; el.setAttribute('aria-pressed', 'false'); }
    const value = document.createElement('span'); value.className = 'card-rank'; value.textContent = rank(card);
    const suit = document.createElement('span'); suit.className = 'card-suit';
    if (card.rank >= 16) {
      suit.innerHTML = '<svg viewBox="-1 0 28 26" focusable="false"><path d="' + jokerInk +
        '" fill="' + (card.rank === 16 ? '#fff6d5' : '#d65c39') +
        '" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    } else {
      suit.classList.add('ink-pip');
      suit.dataset.suit = suits[card.suit];
      suit.dataset.rank = rank(card);
    }
    const corner = document.createElement('span'); corner.className = 'card-corner'; corner.textContent = card.rank >= 16 ? '' : rank(card) + suits[card.suit];
    for (const child of [value, suit, corner]) child.setAttribute('aria-hidden', 'true');
    el.append(value, suit, corner); el.setAttribute('aria-label', label(card));
    if (!interactive) el.setAttribute('role', 'img');
    return el;
  }

  const W = window.ClimbWorkshop;
  const key = 'boopland-climb-up-record';
  const fresh = (lesson=null) => ({seed: Math.floor(Math.random()*4294967296), lesson, seat:0, log:[]});
  const make = (level='normal',lesson=null) => ({level,rounds:[fresh(lesson)]});
  const validLesson = n => Number.isInteger(n) && n>=0 && n<W.lessons.length;
  const validTrap = n => Number.isInteger(n) && n>=100 && n<100+W.traps.length;
  const challenge = n => validLesson(n)||validTrap(n);
  const modes = ['quick','cup','lesson','trap','replay'];
  let record = {games:0,wins:0,active:'quick',slots:{},done:[],fast:false}, offline=false;
  const storage = window.BooplandProgress({
    settings:{fast:[false,true]},
    merge(next,other,before) {
      if (other.version!==2) return;
      if (Array.isArray(other.done)) next.done = [...new Set([...next.done,...other.done.filter(challenge)])];
      for (const mode of modes) {
        if (other.slots?.[mode] && JSON.stringify(next.slots[mode])===JSON.stringify(before.slots?.[mode]))
          next.slots[mode]=other.slots[mode];
      }
    }
  });
  function restore() {
    try {
      const data = JSON.parse(storage.getItem(key));
      if (!data) return;
      if ([data.games,data.wins].every(n=>Number.isSafeInteger(n)&&n>=0) && data.wins<=data.games) {
        record.games=data.games; record.wins=data.wins;
      }
      if (data.version !== 2) return;
      if (Array.isArray(data.done)) record.done = [...new Set(data.done.filter(challenge))];
      record.fast = data.fast === true;
      for (const mode of modes) {
        const slot = data.slots?.[mode];
        if (!slot || !W.levels.includes(slot.level) || !Array.isArray(slot.rounds)
            || !slot.rounds.length || slot.rounds.length>(mode==='cup'?3:1)) continue;
        try {
          const rounds = slot.rounds.map((r,i)=>{
            if (!Number.isInteger(r.seed) || r.seed<0 || r.seed>4294967295 ||
                ![0,1,2].includes(r.seat) || (mode!=='replay' && r.seat!==0) ||
                !(mode==='lesson' ? validLesson(r.lesson) : mode==='trap' ? validTrap(r.lesson) : r.lesson===null || mode==='replay' && challenge(r.lesson)) ||
                !Array.isArray(r.log) || r.log.length>162) throw Error();
            const round = {seat:r.seat,seed:r.seed,lesson:r.lesson,log:r.log};
            const s = W.replay(round);
            if (!s.over && i<slot.rounds.length-1) throw Error();
            return round;
          });
          record.slots[mode]={rounds,level:mode==='lesson'||mode==='trap'?'expert':slot.level};
        } catch { /* Isolate a corrupted deal from all other modes. */ }
      }
      if (modes.includes(data.active) && record.slots[data.active]) record.active=data.active;
    } catch (e) { offline=!(e instanceof SyntaxError); }
  }
  function save(setting) {
    try { storage.setItem(key,JSON.stringify({...record,version:2}),setting); offline=false; }
    catch { offline=true; }
  }
  restore();
  let state, timer, dialogKind='', message, pending, gesture, reviewIndex=0, reviewRound=0, undoStack=[], hintIndex=0;
  let selected = new Set(), anchor=null;
  const mode = ()=>record.active;
  const slot = ()=>record.slots[mode()];
  const round = ()=>slot().rounds.at(-1);
  const paused = ()=>!!dialogKind || document.hidden;
  const canSelect = ()=>!state.over && !state.turn && !pending && !paused();
  const txt = (id,v)=>{if ($(id).textContent!==v) $(id).textContent=v;};
  const face = c => c.rank===16?'☆':c.rank===17?'★':rank(c);
  const ranks = cards=>cards.map(face).join(' ');
  const compact = cards=>cards.length?ranks(cards):t('pass');
  const byId = new Map(E.deck().map(c=>[c.id,c]));
  const describe = (s,action) => t(names[s.turn])+' · '+compact(action.map(id=>byId.get(id)));
  const courseName = n=>validTrap(n)?t('trap')+' '+String(n-99).padStart(2,'0'):String(n+1).padStart(2,'0')+' · '+t(W.lessons[n][0]);
  function avatar(i) {
    const shell = i===1 ? `
      <path fill="#b1c875" d="M49 27Q31 24 24 8Q43 5 49 21Q58 1 79 4Q74 19 54 22L53 31Z"/>
      <path d="M30 11Q47 17 51 26M51 22Q63 11 72 8" fill="none"/>
      <path fill="#91af65" d="M27 32Q30 21 49 22Q72 20 76 35L81 62Q78 83 52 85Q23 86 21 64Z"/>
      <path d="M28 35Q32 28 47 28M32 39L29 54M65 30L70 33" stroke="#e2e59f" fill="none"/>
      <path d="M23 61Q49 66 80 58" stroke="#728545" fill="none"/>` : `
      <path fill="#bf794c" d="M49 12L54 6Q51 17 69 25C91 39 93 68 73 79Q47 91 24 76C6 60 15 36 32 26Q49 17 49 12Z"/>
      <path d="M48 18Q24 38 24 49M43 27L36 40M61 27L67 37M72 34L77 45" stroke="#e6a96e" fill="none"/>
      <path d="M16 60Q49 57 84 61Q77 88 46 83Q22 81 16 60Z" fill="#edc68a"/>
      <path d="M53 16Q70 -1 86 10Q77 27 53 16Z" fill="#a3b269"/><path d="M55 16L78 11"/>`;
    return `<svg viewBox="0 0 100 97" stroke="#654831" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="50" cy="88" rx="41" ry="6" stroke="none" fill="#604730" opacity=".14"/>${shell}
      <g transform="translate(${i===1?5:-5} 0)"><g fill="#433422" class="eyes">
      <ellipse cx="36" cy="47" rx="2.1" ry="3.3"/><ellipse cx="62" cy="47" rx="2.1" ry="3.3"/></g>
      <path d="M45 52Q50 58 54 52" fill="none"/><path d="M28 54l5 1m32 0 5-1" stroke-width="5" opacity=".7" stroke="#ef9269"/></g>
      <g class="fan" fill="#fff7d9"><path d="M29 87L19 67L36 59L47 83Z"/><path d="M39 86L35 60L55 59L57 86Z"/>
      <path d="M49 87L58 60L77 66L70 91Z"/><path d="M59 72q4-6 6 0 7-2 3 4l-7 4Z" fill="#be5033" stroke="none"/>
      <path d="M41 68l4-6 4 5-4 6Z" stroke="none" fill="#58704c"/>
      <path d="M29 82Q16 91 12 80Q8 70 23 72ZM70 85Q84 93 87 79Q86 69 76 74Z" fill="${i===1?'#b0cb7c':'#dca46e'}"/></g></svg>`;
  }
  function renderHand() {
    const hand = state.hands[0], nodes = [...$('hand').children];
    if (nodes.map(n=>n.dataset.card).join()!==hand.map(c=>c.id).join())
      $('hand').replaceChildren(...hand.map(c=>cardElement(c,true)));
    [...$('hand').children].forEach((node,i)=>{
      const card=hand[i];
      node.disabled=state.over || !!state.turn || !!pending;
      node.setAttribute('aria-pressed',String(selected.has(card.id)));
      node.setAttribute('aria-label',label(card));
      node.classList.toggle('required',state.opening && card.id==='3-0');
    });
    $('hand').classList.toggle('short',hand.length<=9);
    $('hand').style.setProperty('--count', Math.max(hand.length,1));
  }
  function renderSelection() {
    const picked=state.hands[0].filter(c=>selected.has(c.id));
    const shape=E.classify(picked), error=picked.length && E.legal(state,[...selected]);
    txt('selection-label', picked.length ? (shape ? t(shape.type)+' · '+picked.length : t('selected',{count:picked.length})) : t('drag'));
    $('clear').disabled=!selected.size || !!pending;
    $('undo').disabled=!pending && !undoStack.length;
    $('play').disabled=!canSelect() || !selected.size;
    $('pass').disabled=!canSelect() || !state.target;
    $('hint').disabled=!canSelect();
    let str=state.over ? t('over') : pending ? t('pending') : !state.hands[0].length ? t('watch') :
      state.turn ? t('waiting',{name:t(names[state.turn])}) :
      t(state.opening?'firstLead':state.target?'yourTurn':'freeLead');
    if ((mode()==='lesson'||mode()==='trap') && !picked.length && canSelect() && !round().log.length)
      str=t('open')+' · '+courseName(round().lesson);
    if (error && canSelect()) {
      if (error==='tooSmall' && state.target.type!=='rocket')
        str=t('need',{type:t(state.target.type),n:state.target.size,rank:face(state.target)});
      else if(error==='invalid' && picked.length>=5 && picked.some(c=>c.rank>=15)) str=t('exclude');
      else str=t(error);
    }
    txt('status',message ? message() : str);
    $('status').parentElement.classList.toggle('error',!!error && canSelect());
    $('play').classList.toggle('wrong',!!error);
    txt('restart',pending?'↶ '+t('undo'):t('restart'));
  }
  function render() {
    const lesson=round().lesson, current=mode(), target=state.target;
    txt('mode',t(current==='replay'?'replay':current==='quick'?slot().level:'quick')+' ▾');
    txt('lessons',current==='trap'?courseName(lesson)+'/12':t('lesson')+' '+(current==='lesson'?lesson+1:record.done.filter(validLesson).length)+'/12');
    txt('cup',t('cup')+(current==='cup'?' '+slot().rounds.length+'/3':''));
    txt('log',t('log'));
    $('mode').setAttribute('aria-label',t('quick')+' · '+t(slot().level));
    $('mode').setAttribute('aria-haspopup','dialog');
    $('cup').setAttribute('aria-label',$('cup').textContent+(current==='cup'?' · '+t(slot().level):''));
    txt('record',offline?t('offline'):t('record',record));
    txt('foot', offline?t('offline'):t('footer'));
    for(const [id,m] of [['mode','quick'],['lessons','lesson'],['cup','cup']])
      $(id).classList.toggle('current',m===current||m==='lesson'&&current==='trap');
    for(let i=1;i<3;i++){
      const seat=$('seat-'+i),place=state.finished.indexOf(i);
      if (!seat.children.length) seat.innerHTML=`<span class="avatar" aria-hidden="true">${avatar(i)}</span><strong></strong><span class="seat-count"></span><span class="shown"></span>`;
      seat.classList.toggle('active',state.turn===i && !state.over);
      seat.classList.toggle('finished',place>=0);
      seat.children[1].textContent=t(names[i]);
      seat.children[2].textContent=place>=0?t('place',{rank:place+1}):t('cardsLeft',{count:state.hands[i].length});
      seat.children[3].textContent=lesson!=null?ranks(state.hands[i]):'';
    }
    txt('your-label',state.finished.includes(0)?t('place',{rank:state.finished.indexOf(0)+1}):t('yourCards',{count:state.hands[0].length}));
    txt('table-caption',target?t('playedBy',{name:t(names[state.owner]),type:t(target.type)}):t('leadName',{name:t(names[state.turn])}));
    const row=$('table-cards'), cards=target?.cards||[];
    const signature=cards.map(c=>c.id).join()+I.language;
    if (row.dataset.cards!==signature) {
      row.replaceChildren(...cards.map(c=>cardElement(c,false)));
      row.dataset.cards=signature;
      row.style.setProperty('--n',Math.max(1,cards.length));
      row.classList.toggle('many',cards.length>8);
      row.dataset.source=state.owner;
    }
    txt('table-note',state.lastAction?.pass && target ? t('passed',{name:t(names[state.lastAction.player])}) :
      !target ? (state.opening ? '♣ 3' : state.turn===0?t('fresh'):t('tableMotto')) : ranks(cards));
    txt('context',current==='cup'?W.totals(slot().rounds).map((n,i)=>t(names[i])+' '+n).join(' · '):
      current==='lesson'||current==='trap'?courseName(lesson):current==='replay'?t('training'):t('step',{n:round().log.length+1}));
    txt('trail',current==='lesson'||current==='trap'?t('open'):state.lastAction?.pass?t('passed',{name:t(names[state.lastAction.player])}):t('tableMotto'));
    $('pause').disabled=state.over;
    renderHand();renderSelection();
  }
  function schedule() {
    clearTimeout(timer);
    if (paused() || state.over) return;
    if (pending) timer=setTimeout(()=>perform(pending),record.fast?400:1200);
    else if (state.turn) timer=setTimeout(()=>perform(mode()==='trap'&&!state.finished.length?W.solveTrap(state).action:W.computer(state,slot().level)),record.fast?135:state.hands[0].length?730:330);
  }
  function resetInput() {
    selected.clear(); pending=null; gesture=null; message=null; hintIndex=0; undoStack=[]; anchor=null;
  }
  function perform(action) {
    if (paused() || !E.act(state,action).ok) return;
    round().log.push(action);
    resetInput();
    if(state.over) {
      if ((mode()==='lesson'||mode()==='trap') && !state.finished[0] && !record.done.includes(round().lesson)) record.done.push(round().lesson);
      if (['quick','cup'].includes(mode()) && record.games<Number.MAX_SAFE_INTEGER) {
        record.games++;
        if (!state.finished[0]) record.wins++;
      }
    }
    save();render();
    if (state.over) openDialog('results'); else schedule();
  }
  function submit(pass=false) {
    if (!canSelect() || gesture) return;
    const action=pass?[]:[...selected];
    if (!pass && !action.length) { message=()=>t('empty');renderSelection();return; }
    if (E.legal(state,action)) {message=null;renderSelection();return;}
    pending=action;message=pass?()=>t('pass')+' · '+t('pending'):null;
    render();schedule();
  }
  function select(next,keepHint=false) {
    if (!canSelect()) return;
    if (next.size!==selected.size || [...selected].some(id=>!next.has(id))) {
      undoStack.push(selected); if(undoStack.length>40) undoStack.shift();
    }
    selected=next;
    if (!keepHint) {message=null;hintIndex=0;}
    renderHand();renderSelection();
  }
  function undo() {
    if(paused() || state.over || state.turn) return;
    if(pending){clearTimeout(timer);pending=null;}
    else if(undoStack.length) selected=undoStack.pop();
    message=null;hintIndex=0;render();
  }
  function hint() {
    if (!canSelect()) return;
    const options=W.choices(W.view(state));
    let advice, lost=false;
    if (mode()==='trap' && !state.finished.length) {
      const plan=W.solveTrap(state);
      advice=plan.action;
      lost=plan.score<0;
    } else if (mode()==='lesson' && !state.finished.length) {
      const path=W.solveLesson(state);
      if (!path) lost=true;
      else advice=path[0];
    } else if(options[0]?.hold) advice=[];
    if (advice?.length) {
      const idx=options.findIndex(m=>W.ids(m).join()===advice.join());
      if (idx>=0) options.unshift(...options.splice(idx,1));
    }
    if (advice && !advice.length && options.length) options.unshift(null);
    const pos=hintIndex++%Math.max(1,options.length), m=options[pos];
    message=()=>mode()==='lesson' && !pos && !round().log.length ? t('tip'+round().lesson) : (lost?t('lost')+' · ':'')+(!m?t(options.length?'hold':'noMove'):
      (pos+1)+'/'+options.length+' · '+t(m.reason)+(m.left?' · '+t('left',{n:m.left}):''));
    select(new Set(W.ids(m)),true);
  }
  function load(modeName, replacement, resume=false) {
    clearTimeout(timer);
    if (replacement) record.slots[modeName]=replacement;
    record.active=modeName;
    resetInput();state=W.replay(round());
    dialogKind='';
    if ($('dialog').open) $('dialog').close();
    save();render();
    if (state.over) openDialog('results');
    else if (resume) openDialog('pause');
    else schedule();
  }
  function el(tag,text,cls='') {
    const node=document.createElement(tag);
    node.className=cls;node.textContent=text;return node;
  }
  function button(text,handler,cls='') {
    const b=el('button',text,cls);b.addEventListener('click',handler);return b;
  }
  const action=(key,handler,cls)=>button(t(key),handler,cls);
  const content=$('dialog-content'), actions=$('dialog-actions');
  function startAgain() {
    if (mode()==='replay') load('replay',{level:slot().level,rounds:[{...round(),log:[]} ]});
    else load(mode(),make(slot().level,round().lesson));
  }
  function review() {
    reviewRound=slot().rounds.length-1;
    reviewIndex=Math.max(0,round().log.length-1);openDialog('log');
  }
  function showLog() {
    const r=slot().rounds[reviewRound], end=W.replay(r), steps=r.log.length;
    if(slot().rounds.length>1){
      const group=el('div','','group');
      slot().rounds.forEach((_,i)=>group.append(button(t('cup')+' '+(i+1),()=>{
        reviewRound=i;reviewIndex=Math.max(0,slot().rounds[i].log.length-1);renderDialog();
      },i===reviewRound?'current':'')));content.append(group);
    }
    const rows=el('div','','history');
    const run=W.initial(r);
    r.log.forEach((a,i)=>{
      rows.prepend(el('div',(i+1)+' · '+describe(run,a)));
      E.act(run,a);
    });
    if (!end.over) {
      // Opposing rank totals can be inferred from the deck and public plays.
      const known=new Set([...end.played,...end.hands[0]].map(c=>c.id));
      const unknown=E.deck().filter(c=>!known.has(c.id));
      const ledger=el('div','','ledger');
      for(let rank=3;rank<=17;rank++) {
        const cell=el('span',face({rank}));
        const count=unknown.filter(c=>c.rank===rank).length;
        cell.append(el('b',count));
        if(!count)cell.classList.add('gone');
        ledger.append(cell);
      }
      content.append(el('p',t('record',record)),el('strong',t('unknown')),ledger,el('p',t('fair')),rows);
      actions.append(action('resume',closeDialog,'primary'));return;
    }
    const group=el('div','','group'), detail=el('section','','detail');
    const slider=el('input','');slider.type='range';slider.min=0;slider.max=steps-1;
    slider.value=reviewIndex;slider.setAttribute('aria-label',t('log'));
    const branch=(seat,n)=>load('replay',{level:slot().level,rounds:[{...r,seat:(seat+r.seat)%3,log:r.log.slice(0,n)}]});
    const prev=button('‹',()=>move(-1)),next=button('›',()=>move(1));
    prev.setAttribute('aria-label',t('step',{n:Math.max(1,reviewIndex)}));
    next.setAttribute('aria-label',t('step',{n:Math.min(steps,reviewIndex+2)}));
    function move(d) {slider.value=reviewIndex+d;update();}
    function update(){
      reviewIndex=Number(slider.value);
      const s=W.replay(r,reviewIndex),a=r.log[reviewIndex];
      prev.disabled=reviewIndex===0;next.disabled=reviewIndex===steps-1;
      prev.setAttribute('aria-label',t('step',{n:Math.max(1,reviewIndex)}));
      next.setAttribute('aria-label',t('step',{n:Math.min(steps,reviewIndex+2)}));
      detail.replaceChildren(el('strong',t('step',{n:reviewIndex+1})+'/'+steps+' · '+describe(s,a)));
      detail.append(el('p',s.target?t('playedBy',{name:t(names[s.owner]),type:t(s.target.type)})+' · '+ranks(s.target.cards):t('leadName',{name:t(names[s.turn])})));
      s.hands.forEach((hand,i)=>detail.append(el('div',t(names[i])+' · '+(ranks(hand)||'—'),i===s.turn?'winner':'')));
      const best=W.choices(W.view(s))[0];
      detail.append(el('p',t('hint')+' · '+(!best||best.hold?t('pass'):ranks(best.cards)+' · '+t(best.reason))));
      detail.append(button(t('branch')+' · '+t(names[s.turn]),()=>branch(s.turn,reviewIndex),'primary'));
    }
    slider.addEventListener('input',update);group.append(prev,slider,next);
    update();content.append(group,detail,el('p',t('switch')+' · '+t('training')));
    names.forEach((key,i)=>actions.append(action(key,()=>branch(i,0))));
    const all=el('details','');all.append(el('summary',t('log')),rows);
    content.append(all);
  }
  function renderDialog() {
    content.replaceChildren();actions.replaceChildren();
    const heading=k=>txt('dialog-title',t(k));
    const paragraphs=(...keys)=>keys.forEach(k=>content.append(el('p',t(k))));
    const resume=()=>actions.append(action('resume',closeDialog,'primary'));
    const difficulty = m=>{
      const group=el('div','','group');
      for (const level of W.levels) group.append(action(level,()=>{
        if(m==='cup') load('cup',make(level));
        else {
          if (!record.slots.quick?.rounds.length || W.replay(record.slots.quick.rounds[0]).over)
            record.slots.quick=make(level);
          record.slots.quick.level=level;load('quick');
        }
      },level===slot().level?'current':''));
      content.append(group);
    };
    if(dialogKind==='help') {
      heading('rulesTitle');paragraphs('rules1');
      const demo=el('div','','deck-example');
      demo.setAttribute('aria-hidden','true');
      ['♠','♥','♣','♦','♠'].forEach((suit,i)=>{
        const b=el('b',5+i),pip=el('i','','ink-pip');
        pip.dataset.suit=suit;b.append(pip);demo.append(b);
      });
      content.append(demo);paragraphs('controls','runHelp');
      content.append(el('div','3 < 4 < … < 10 < J < Q < K < A < 2 < ☆ < ★','rule-order'));
      const examples = {single:'5',pair:'66',triple:'777',tripleSingle:'4448',triplePair:'44488',straight:'56789',pairRun:'445566',plane:'555666',bomb:'9999',rocket:'☆★'};
      for(const [type,codes] of Object.entries(examples)){
        const row=el('div',t(type),'result-row');
        row.append(el('b',[...codes].join(' ')));content.append(row);
      }
      paragraphs('rules2','rules3','rules4','fair','trapRules','cupRules');resume();
    } else if(dialogKind==='mode') {
      heading('quick');paragraphs('fair');
      difficulty('quick');
      content.append(el('p',t('record',record)));
      for(const m of modes.filter(m=>m!==mode() && record.slots[m]))
        actions.append(button(t(m)+' · '+t('resume'),()=>load(m)));
    } else if(dialogKind==='cup') {
      heading('cup');paragraphs('cupRules');
      if(record.slots.cup) {
        const match=record.slots.cup;
        W.totals(match.rounds).forEach((score,i)=>content.append(el('p',t(names[i])+' · '+score)));
        actions.append(button(t('resume')+' · '+t(match.level),()=>load('cup'),'primary'));
        if(match.rounds.length===3 && W.replay(match.rounds[2]).over) difficulty('cup');
      } else difficulty('cup');
    } else if(dialogKind==='lesson'){
      heading('lesson');paragraphs('open');
      content.append(button(t('trap')+'  ·  '+record.done.filter(validTrap).length+'/12  →',()=>openDialog('trap'),'defenders'));
      const grid=el('div','','courses');
      W.lessons.forEach((l,n)=>grid.append(button(courseName(n)+(record.done.includes(n)?' ✓':''),()=>load('lesson',make('expert',n)),record.done.includes(n)?'current':'')));
      content.append(grid);
      if(record.slots.lesson) actions.append(action('resume',()=>load('lesson'),'primary'));
    } else if(dialogKind==='trap'){
      heading('trap');paragraphs('trapRules');
      const grid=el('div','','courses');
      W.traps.forEach((l,i)=>{
        const id=i+100, done=record.done.includes(id);
        grid.append(button(courseName(id)+(done?' ✓':''),()=>load('trap',make('expert',id)),done?'current':''));
      });
      content.append(grid);
      if(record.slots.trap)actions.append(action('resume',()=>load('trap'),'primary'));
    } else if(dialogKind==='restart') {
      heading('restartTitle');paragraphs(mode()==='quick'?'restartCopy':'replace');
      actions.append(action('cancel',closeDialog),action('restart',startAgain,'primary'));
    } else if(dialogKind==='log') {
      heading('log');showLog();
    } else if(dialogKind==='results'){
      heading(state.finished[0]===0?'win':'finish');
      const podium=el('div','','podium');
      podium.innerHTML=state.finished[0]?avatar(state.finished[0]):'<img src="./cover-art-v2.webp" alt="">';
      content.append(podium);
      const cup=mode()==='cup', n=slot().rounds.length;
      content.append(el('p',t('results')+' · '+(cup?t('cup')+' '+n+'/3':mode()==='lesson'||mode()==='trap'?courseName(round().lesson):mode()==='quick'?t('record',record):t('training'))));
      state.finished.forEach((p,i)=>{
        const row=el('div',t('place',{rank:i+1})+' · '+t(names[p]),'result-row'+(i?'':' winner'));
        row.append(el('span',t('resultLeft',{count:state.hands[p].length})+(cup?' · +'+W.points[i]:'')));content.append(row);
      });
      if(cup){
        const score=W.totals(slot().rounds);
        content.append(el('p',t('stand')+' · '+score.map((v,i)=>t(names[i])+' '+v+(n===3 && v===Math.max(...score)?' ★':'')).join('   '),'winner'));
      }
      if(mode()==='trap') {
        actions.append(action('retry',startAgain));
        if(!state.finished[0]) actions.append(action('nextLesson',()=>validTrap(round().lesson+1)?
          load('trap',make('expert',round().lesson+1)):openDialog('trap'),'primary'));
      } else if(mode()==='lesson') {
        content.append(el('p',t('tip'+round().lesson)));
        actions.append(action('retry',startAgain));
        if(!state.finished[0]) actions.append(action('nextLesson',()=>round().lesson===11?openDialog('lesson'):load('lesson',make('expert',round().lesson+1)),'primary'));
      } else if(cup && n<3) {
        actions.append(action('next',()=>{slot().rounds.push(fresh());load('cup');},'primary'));
      } else actions.append(action(mode()==='replay'?'retry':'again',startAgain,'primary'));
      actions.append(button(t('log')+' · '+t('replay'),review));
      if(mode()==='replay') actions.append(action('quick',()=>load('quick')));
    } else {
      heading('paused');paragraphs('pausedCopy');
      const check=el('input','');check.type='checkbox';check.checked=record.fast;
      check.addEventListener('change',()=>{record.fast=check.checked;save('fast');});
      const label=el('label',t('fast'));label.prepend(check);content.append(label);
      paragraphs(mode()==='trap'?'trapRules':'fair');resume();
    }
  }
  function openDialog(kind) {
    clearTimeout(timer);cancelGesture();dialogKind=kind;renderDialog();
    if(!$('dialog').open) $('dialog').showModal();
    $('dialog').scrollTop=0;$('close-dialog').focus({preventScroll:true});
    render();
  }
  function closeDialog() {
    if (state.over && dialogKind==='log') {openDialog('results');return;}
    dialogKind='';$('dialog').close();render();schedule();
  }
  const hand=$('hand');
  function range(start,end,base) {
    const cards=state.hands[0], add=!base.has(cards[start].id), next=new Set(base);
    const slice=cards.slice(Math.min(start,end),Math.max(start,end)+1);
    // Keep complete valid groups. Otherwise infer a run with one card per rank,
    // or the width of the combination being answered.
    let pick=slice;
    if (add && start!==end && !E.classify(slice)) {
      const width=({pairRun:2,plane:3})[state.target?.type]||1;
      const ranks=[...new Set(slice.map(c=>c.rank))];
      const run=ranks.flatMap(r=>slice.filter(c=>c.rank===r).slice(0,width));
      if(E.classify(run)) pick=run;
    }
    pick.forEach(c=>add?next.add(c.id):next.delete(c.id));
    return next;
  }
  function cancelGesture() {
    if(!gesture)return;
    selected=gesture.base;gesture=null;renderHand();renderSelection();
  }
  hand.addEventListener('pointerdown',e=>{
    const b=e.target.closest('button');
    if (!b || !canSelect() || e.button!==0 || !e.isPrimary || gesture) return;
    const start=[...hand.children].indexOf(b);
    gesture={start,base:selected,id:e.pointerId,end:start};
    b.setPointerCapture(e.pointerId);
    message=null;selected=range(start,start,gesture.base);
    renderHand();renderSelection();
  });
  function slide(e) {
    if(!gesture || gesture.id!==e.pointerId)return;
    const x=e.clientX,y=e.clientY,box=hand.getBoundingClientRect();
    let end=-1;
    if (x>=box.left-4 && x<=box.right+4 && y>=box.top-8 && y<=box.bottom+5) {
      let min=Infinity;
      [...hand.children].forEach((b,i)=>{
        const r=b.getBoundingClientRect();
        const d=Math.hypot(x-r.x-r.width/2, y-r.y-r.height/2);
        if(d<min && x>=r.left-6 && x<=r.right+6 && y>=r.top-12 && y<=r.bottom+14) { min=d;end=i; }
      });
    }
    if (end===gesture.end) return;
    gesture.end=end;
    selected=end<0?gesture.base:range(gesture.start,end,gesture.base);
    renderHand();renderSelection();
  }
  hand.addEventListener('pointermove',slide);
  hand.addEventListener('pointerup',e=>{
    if(!gesture || gesture.id!==e.pointerId)return;
    slide(e);
    const next=selected;
    selected=gesture.base;gesture=null;select(next);
  });
  function cancelActive(e) { if (e.pointerId===gesture?.id) cancelGesture(); }
  hand.addEventListener('pointercancel',cancelActive);
  hand.addEventListener('lostpointercapture',cancelActive);
  hand.addEventListener('click',e=>{
    if(e.detail!==0 || !canSelect())return;
    const i=[...hand.children].indexOf(e.target.closest('button'));
    if(i>=0)select(range(i,i,selected));
  });
  hand.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey)return;
    const i=[...hand.children].indexOf(e.target);
    if (!canSelect() || i<0) return;
    const cols=getComputedStyle(hand).gridTemplateColumns.split(' ').length;
    const next=({ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+cols,ArrowUp:i-cols,Home:0,End:hand.children.length-1})[e.key];
    if(next==null)return;
    e.preventDefault();
    const j=Math.max(0,Math.min(hand.children.length-1,next));
    if(e.shiftKey) {
      if(!anchor)anchor={start:i,base:selected};
      select(range(anchor.start,j,anchor.base));
    } else anchor=null;
    hand.children[j].focus();
  });
  document.addEventListener('keyup',e=>{if(e.key==='Shift')anchor=null;});
  // The hand owns touch gestures. Keep native button activation for the
  // controls so a compatibility mouse click never submits an action twice.
  $('play').onclick=()=>submit();
  $('pass').onclick=()=>submit(true);
  $('hint').onclick=hint;
  $('undo').onclick=undo;
  $('clear').onclick=()=>select(new Set());
  $('restart').onclick=()=>pending?undo():state.over?openDialog('results'):openDialog('restart');
  for(const id of ['mode','pause','cup','help','lessons']) $(id).onclick=()=>openDialog(id==='lessons'?'lesson':id);
  $('log').onclick=review;
  $('close-dialog').onclick=closeDialog;
  $('dialog').addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
  document.addEventListener('keydown',e=>{
    if (dialogKind || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    if (e.target.closest('button,a') && ['Enter',' '].includes(e.key))return;
    if (e.key==='Escape') {if(gesture)cancelGesture();else if(pending)undo();else select(new Set());}
    if (gesture)return;
    if(e.key==='Enter') {e.preventDefault();submit();}
    if(e.key===' ' && state.target) {e.preventDefault();submit(true);}
    if(e.key.toLowerCase()==='h') hint();
    if(e.key.toLowerCase()==='u') undo();
    if(e.key.toLowerCase()==='p' && !state.over) openDialog('pause');
  });
  function pause() {
    clearTimeout(timer);cancelGesture();
    if(!state.over && !dialogKind)openDialog('pause');
  }
  document.addEventListener('visibilitychange',pause);
  window.addEventListener('pagehide',()=>{clearTimeout(timer);cancelGesture();});
  window.addEventListener('pageshow',e=>{if(e.persisted)pause();});
  window.addEventListener('boopland:languagechange',()=>{render();if(dialogKind)renderDialog();});
  window.addEventListener('resize',cancelGesture);
  const restored=!!slot();
  record.slots.quick??=make();
  load(mode(),null,restored);
})();
