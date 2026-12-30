(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({
    merge(next, other, before, slots) {
      for (const kind of ['solo','duo','end','walksolo','walkduo','walkend']) {
        const group = next[kind], old = other[kind];
        if (!Array.isArray(old?.games)) continue;
        if ((next.relay?'walk':'')+next.mode !== kind && Number.isInteger(old.index) && group.games[old.index]) group.index = old.index;
        slots(group.games, old.games, before?.[kind]?.games);
        group.games.forEach((g, i) => { if (g && old.games[i]?.done === true) g.done = true; });
      }
    }
  });
  const {table, start, take, solver, available, mirror, columns} = FruitTempo;
  const tables = window.TempoTables;
  const fruits = ['apple','peach','pear','grapes','berry','melon'];
  const names = ['hare','fox'];
  const $ = q => document.querySelector(q);
  const t = (key, values) => BooplandI18n.t('fruitTempo.' + key, values);
  const icon = id => '<svg class="icon" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
  const art = (name, cls = '') => '<img class="' + cls + '" src="' + name + '.webp" alt="">';
  const pad = n => String(n).padStart(2,'0');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'boopland-fruit-tempo-v1';
  const dialog = $('dialog');
  const match = $('#match');

  // Store only choices. Replaying them on restore makes scores, turns and pockets
  // derive from exactly the same rule as a live pick, even after an interruption.
  const data = {mode:'solo',relay:false};
  const slotKey=kind=>(data.relay?'walk':'')+kind;
  const relaySlots=(kind,index,n)=>window.TempoRelay[kind+index]||'012345678'.slice(0,n);
  let storage, saved;
  try {
    storage = window.BooplandFeed?.storage ?? localProgress;
    saved = JSON.parse(storage.getItem(key));
  } catch { /* A private session can play in memory. */ }
  if (Object.keys(tables).includes(saved?.mode)) data.mode = saved.mode;
  data.relay=saved?.relay===true;
  for(const relay of [false,true])for(const [kind,boards] of Object.entries(tables)){
    const section=(relay?'walk':'')+kind;
    const old = saved?.[section];
    const group = data[section] = {index: Number.isInteger(old?.index) && boards[old.index] ? old.index : 0, games:[]};
    boards.forEach(([row], i) => {
      const g = old?.games?.[i];
      const count = row.split(' ').length;
      const history = Array.isArray(g?.history) && g.history.length <= count &&
        g.history.every((m,j,a) => Number.isInteger(m) && m>=0 && m<count && a.indexOf(m)===j) ? g.history : [];
      const valid = (order,len) => typeof order==='string' && order.length===len &&
        order.split('').sort().join('')==='012345678'.slice(0,len);
      let mix = valid(g?.mix?.slots,count) && valid(g?.mix?.kinds,6) ? g.mix : null;
      if(relay&&mix&&![0,1,2,3].some(axis=>mirror(relaySlots(kind,i,count),axis)===mix.slots))mix=null;
      group.games.push({history,mix,first:kind==='duo' && g?.first===1 ? 1 : 0,done:g?.done===true});
    });
  }
  data.solo.index = window.BooplandFeed?.pick(tables.solo.length) ?? data.solo.index;
  function save() {
    try { storage?.setItem(key,JSON.stringify(data)); } catch { /* No persistent storage. */ }
  }

  let mode, group, game, board, ai, state, line, hint, modal, previousModal, timer, locked = false;
  const automated = () => mode!=='duo' && state.turn===1 && !!state.left;
  const winner = () => state.score[0]===state.score[1] ? -1 : Number(state.score[0]<state.score[1]);
  const outcome = () => winner()<0 ? t('draw') : t('won',{who:t(names[winner()])});
  const firstPlayer = () => start(board,game.first);
  function permutation(count) {
    const order=Array.from({length:count},(_,i)=>i);
    for (let i=count-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    return order.join('');
  }

  // A shuffle is a bijection on plates and fruit species. Apply it to both
  // pockets too, preserving the value of every possible line of play.
  function rearrange({slots,kinds}) {
    board.cards=slots.split('').map(index=>{
      const old=board.cards[index];
      return {...old,fruit:+kinds[old.fruit]};
    });
    board.pockets=board.pockets.map(bits=>fruits.reduce((acc,_,i)=>
      bits & (1<<i) ? acc | (1<<kinds[i]) : acc,0));
  }
  function loadTable() {
    stop();
    mode = data.mode;
    group = data[slotKey(mode)];
    game = group.games[group.index];
    board = table(tables[mode][group.index]);
    board.relay=data.relay;
    if (game.mix) rearrange(game.mix);
    else if(data.relay)rearrange({slots:relaySlots(mode,group.index,board.cards.length),kinds:'012345'});
    ai = solver(board);
    hint = null;
    restore();
    render();
    save();
  }
  function restore() {
    state = firstPlayer();
    line=[];
    for(const i of game.history){
      if(!(available(board,state)&(1<<i)))break;
      const before=state;
      state=take(board,state,i);
      line.push({i,before,after:state});
    }
    game.history.length=line.length;
  }
  function stop() {
    clearTimeout(timer);
    locked = false;
    document.querySelectorAll('.flying,.burst').forEach(el => el.remove());
  }
  function schedule() {
    clearTimeout(timer);
    if (modal || document.hidden) return;
    if (!state.left) {
      timer = setTimeout(() => show('result'),motion.matches?180:680);
    } else if (automated()) {
      timer = setTimeout(() => {
        if (modal || document.hidden || !automated()) return;
        move(ai.choices(state)[0].i);
      }, motion.matches?470:850);
    }
  }

  function drawPlayer(p) {
    const el = $('#p'+p), who=t(names[p]);
    const active = state.left ? state.turn===p : winner()===p;
    el.classList.toggle('active',active);
    el.setAttribute('role','group');
    el.setAttribute('aria-label',t('score',{who,s:state.score[p],t:state.time[p]}));
    const halves = fruits.filter((_,i) => state.stock[p] & 1<<i);
    const pocket = halves.map(f => '<img src="'+f+'.webp" alt="'+t(f)+'" title="'+t(f)+'">').join('');
    el.querySelector('.record').innerHTML =
      '<div class="player-name"><span>'+who+'</span><span class="pocket">'+pocket+'</span></div>'+
      '<div class="tally"><b>'+icon('star')+state.score[p]+'</b><b class="clock">'+art('watch')+state.time[p]+'</b></div>';
  }
  function drawRail() {
    // The ruler follows both markers. Their distance is bounded by one serving.
    const offset=Math.max(0,Math.min(...state.time)-3);
    const slots=11;
    $('#ticks').innerHTML=Array.from({length:slots},(_,i)=>'<span>'+(offset+i)+'</span>').join('');
    document.querySelectorAll('.piece').forEach((el,p) => {
      el.style.left = ((state.time[p]-offset+.5)/slots*100)+'%';
    });
  }
  function drawMessage() {
    const prev = line.at(-1);
    const repeat = prev && prev.before.turn===state.turn;
    const who = t(names[state.turn]);
    let title = repeat ? t('again',{who}) : automated() ? t('thinking') : t('turn',{who});
    let note = t('less');
    if (board.pair) note = t(!prev && state.stock.some(Boolean)?'gift':'pair');
    if (!prev && mode==='solo' && group.index===0) note = t('first');
    if (prev && state.time[0]===state.time[1]) note = t('equal');
    if (prev && state.bonus) note = t(names[prev.before.turn])+' · '+t('paired');
    if(board.relay)note=t(available(board,state)===state.left?'freePick':'linked');
    if (state.left && !(state.left & (state.left-1))) note = t('last');
    if (hint) {
      const block = state.stock[1] & (1<<hint.card.fruit);
      title = t(hint.again?'keep':hint.next.bonus?'match':block?'block':'pick');
      note = hint.lead>0?t('lead',{v:hint.lead}):t('risk');
    }
    if (!state.left) { title=outcome(); note=state.score.join('  ·  '); }
    $('#turn').textContent = title;
    $('#note').textContent = note;
  }
  function drawPlates() {
    const grid = $('#plates');
    const count = board.cards.length;
    grid.style.setProperty('--cols',columns(count));
    grid.style.setProperty('--rows',count===9?3:2);
    grid.dataset.count = count;
    if (grid.children.length!==count) {
      grid.replaceChildren(...board.cards.map((_,i) => {
        const el=document.createElement('button');
        el.dataset.card=i;
        el.setAttribute('aria-keyshortcuts',String(i+1));
        return el;
      }));
    }
    board.cards.forEach(({fruit,points,cost},i) => {
      const el = grid.children[i];
      const picked = line.find(m=>m.i===i);
      const offPath=!picked&&!(available(board,state)&(1<<i));
      const next = picked||offPath ? null : take(board,state,i);
      const extra = next?.bonus;
      const again = next && next.left && state.turn===next.turn;
      const name = fruits[fruit];
      el.className='plate'+(hint?.i===i?' hint':'')+(picked?' taken side'+picked.before.turn+(line.at(-1)===picked?' last':''):'');
      el.disabled = !!picked || automated() || offPath;
      el.classList.toggle('off-path',offPath);
      let label = t('plate',{fruit:t(name),s:points,t:cost});
      let top='', detail='';
      if (picked) {
        label = t(names[picked.before.turn])+' +'+picked.after.gain+' · '+t(name);
        detail=art(names[picked.before.turn],'owner')+'<span>+'+picked.after.gain+'</span>';
      } else {
        detail='<b>'+icon('star')+points+'</b><b class="clock">'+icon('watch')+cost+'</b>';
        if (extra) {top+='<em>+5</em>'; label+=' · '+t('paired');}
        if (again) {top+='<i>'+icon('again')+'</i>'; label+=' · '+t('keep');}
      }
      el.setAttribute('aria-label',label+(offPath?' · '+t('linked'):''));
      el.innerHTML='<span class="dish">'+art(name,'fruit')+'</span><span class="price">'+detail+'</span>'+top;
    });
  }
  function render() {
    match.dataset.turn = state.left ? state.turn : winner();
    match.dataset.mode = mode;
    match.classList.toggle('relay',board.relay);
    match.classList.toggle('busy',!!automated());
    for (const el of document.querySelectorAll('.modes button')) {
      el.setAttribute('aria-pressed',String(el.dataset.mode===mode));
    }
    const num=pad(group.index+1)+' / '+group.games.length;
    $('#level span').textContent=(board.relay?'↝ ':'')+num;
    $('#level').setAttribute('aria-label',t('levels')+' '+num);
    drawPlayer(0);
    drawPlayer(1);
    drawRail();
    drawMessage();
    drawPlates();
    $('#undo').disabled = !line.length;
    const action = !state.left?'result':mode==='duo'?(line.length?'moves':'swap'):'hint';
    $('#advice').innerHTML = icon(action==='result'?'star':action==='hint'?'bulb':action==='moves'?'grid':action)+'<span>'+t(action)+'</span>';
    $('#advice').disabled = !!automated();
  }

  function animateMove(i,p) {
    if (motion.matches || !Element.prototype.animate) return;
    const el = $('#plates').children[i];
    const origin=el.querySelector('.fruit').getBoundingClientRect();
    const dest=$('#p'+p+' .portrait').getBoundingClientRect();
    const dx=dest.left+dest.width/2-origin.left-origin.width/2;
    const dy=dest.top+dest.height*.75-origin.top-origin.height/2;
    const fly=el.querySelector('.fruit').cloneNode();
    fly.className='flying';
    Object.assign(fly.style,{left:origin.left+'px',top:origin.top+'px',width:origin.width+'px',height:origin.height+'px'});
    document.body.append(fly);
    const flight=fly.animate([
      {transform:'translate(0,0) scale(1)'},
      {transform:'translate('+dx*.5+'px,'+(dy*.54-35)+'px) rotate(-12deg) scale(.85)',offset:.45},
      {transform:'translate('+dx+'px,'+dy+'px) rotate(9deg) scale(.25)',opacity:.1}
    ],{duration:385,easing:'ease-in-out'});
    flight.onfinish=()=>fly.remove();
    const pop=document.createElement('b');
    pop.className='burst side'+p;
    pop.textContent='+'+state.gain;
    pop.style.left=(dest.left+dest.width*.5)+'px';
    pop.style.top=(dest.top+dest.height*.6)+'px';
    document.body.append(pop);
    pop.animate([{opacity:0,transform:'translate(-50%,0)'},{opacity:1,offset:.45},
      {opacity:1,offset:.75},{opacity:0,transform:'translate(-50%,-42px)'}],
      {duration:740}).onfinish=()=>pop.remove();
    $('#p'+p+' .portrait').animate([{transform:'translateY(0)'},{transform:'translateY(-5px) rotate(-3deg)'},{transform:'translateY(0)'}],{delay:260,duration:240});
  }
  function move(i) {
    if (modal || document.hidden || !(available(board,state) & 1<<i)) return;
    hint=null;
    const before=state;
    state=take(board,state,i);
    line.push({i,before,after:state});
    game.history.push(i);
    if (!state.left && (mode==='duo'||winner()===0)) game.done=true;
    locked = mode!=='duo' && before.turn===1 ? 0 : performance.now()+210;
    save();
    render();
    animateMove(i,before.turn);
    schedule();
  }

  function mistake() {
    if (mode==='duo' || winner()===0) return null;
    for (const [index,entry] of line.entries()) {
      if (entry.before.turn) continue;
      const options=ai.choices(entry.before);
      if (options[0].lead>0 && options.find(c=>c.i===entry.i).lead<=0)
        return {index,choice:options[0]};
    }
    return null;
  }
  function rewind(revisit=false) {
    const miss=revisit && mistake();
    let n=line.length-1;
    if (mode!=='duo') while (n>=0 && line[n].before.turn===1) n--;
    if (n<0) return;
    game.history.length=miss?miss.index:n;
    loadTable();
    if (miss) { hint=miss.choice; render(); }
  }
  function choose(kind,index,newDeal=false,shuffle=false) {
    const target=data[slotKey(kind)];
    const nextGame=target.games[index];
    if (newDeal && nextGame.history.length && !nextGame.done) newDeal=false;
    if (newDeal || (!nextGame.history.length && kind==='duo' && mode==='duo' && index!==group.index)) {
      if (kind==='duo') nextGame.first=1-game.first;
    }
    const count=tables[kind][index][0].split(' ').length;
    if (newDeal || nextGame.history.length===count) nextGame.history=[];
    if (!nextGame.history.length) {
      nextGame.mix=shuffle?{slots:data.relay?mirror(relaySlots(kind,index,count),1+Math.floor(Math.random()*3)):permutation(count),kinds:permutation(fruits.length)}:null;
    }
    target.index=index;
    data.mode=kind;
    loadTable();
    schedule();
  }

  const button = (act,label,primary=false) => '<button data-action="'+act+'" class="'+(primary?'primary':'')+'">'+t(label)+'</button>';
  function ledger() {
    function totals(s) {
      return '<b>'+icon('star')+s.score.join(' – ')+'</b><b class="clock">'+icon('watch')+s.time.join(' – ')+'</b>';
    }
    const heading='<div class="step initial"><span></span><div>'+art('hare')+art('fox')+'</div>'+totals(firstPlayer())+'</div>';
    const rows=line.map(({before,after,i},n)=>{
      const card=board.cards[i];
      const player=before.turn;
      const again=after.left && after.turn===player;
      return '<div class="step side'+player+'"><small>'+(n+1)+'</small><div>'+art(names[player])+
        art(fruits[card.fruit])+'<strong>+'+after.gain+'</strong>'+(again?icon('again'):'')+
        '</div>'+totals(after)+'</div>';
    });
    return heading+rows.join('');
  }

  function show(type) {
    stop();
    modal=type;
    let title=t(type),info='',actions='';
    if (type==='moves') {
      info=ledger();
      actions=button('return',previousModal?'return':'resume',true);
    } else if (type==='levels') {
      const done=group.games.filter(g=>g.done).length;
      title=t(mode)+' · '+done+' / '+group.games.length;
      info='<div class="options">'+group.games.map((g,i) => {
        const checked=g.done ? '<i>✓</i>' : g.history.length?'<i>·</i>':'';
        return '<button data-index="'+i+'" class="'+(group.index===i?'selected ':'')+(g.done?'done':'')+'" aria-label="'+
          (i+1)+(g.done?' '+t('done'):'')+'">'+pad(i+1)+checked+'</button>';
      }).join('')+'</div>';
      info+='<p>'+t('relayInfo')+'</p>';
      actions=button('relay',data.relay?'classic':'relay')+button('mix','mix',true);
    } else if (type==='help') {
      const rows=[[icon('star'),'ex1'],[art('watch'),'ex2'],[icon('again'),'ex3'],[art('apple')+art('apple'),'ex4']];
      rows.push([icon('grid'),'relayInfo']);
      if (mode!=='solo') rows.push([icon(mode==='duo'?'swap':'grid'),mode==='duo'?'ex5':'ex6']);
      info=rows.map(([symbol,key])=>'<div class="rule"><b>'+symbol+'</b><p>'+t(key)+'</p></div>').join('');
      actions=button('close','resume',true);
    } else if (type==='pause') {
      info='<div class="duet">'+art('hare')+art('watch')+art('fox')+'</div><p>'+t(mode)+' · '+pad(group.index+1)+' / '+group.games.length+'</p>';
      const notice=(window.BooplandFeed??window.BooplandStorage)?.saveNote;
      if (notice) info+='<p>'+notice+'</p>';
      actions=button('retry','retry')+(line.length?button('moves','moves'):'')+button('close','resume',true);
    } else if (type==='result') {
      title=outcome();
      const miss=mistake();
      info='<div class="results">'+names.map((name,p)=>{
        let run=0,longest=0,pairs=0;
        for (let m of line) {
          run=m.before.turn===p?run+1:0;
          longest=Math.max(run,longest);
          if (m.before.turn===p && m.after.bonus) pairs++;
        }
        return '<div class="side'+p+'">'+art(name)+'<b>'+icon('star')+state.score[p]+'</b><small>'+t('streak',{n:longest})+
          (board.pair?' · '+t('pairs',{n:pairs}):'')+'</small></div>';
      }).join('')+'</div>';
      if (miss) {
        const c=miss.choice;
        let run=0;
        while (line[miss.index+1+run]?.before.turn===1) run++;
        const reason=run>1 ? t('chainLoss',{n:run}) :
          run && line[miss.index+1].after.bonus ? t('pairLoss') : '';
        info+='<div class="mistake">'+art(fruits[c.card.fruit])+'<span>'+(reason?'<small>'+reason+'</small>':'')+t('fix',{n:miss.index+1,fruit:t(fruits[c.card.fruit]),v:c.lead})+
          '<b>'+icon('star')+c.card.points+'　'+icon('watch')+c.card.cost+'</b></span></div>';
        actions=button('retry','retry')+button('moves','moves')+button('replay','replay',true);
      } else {
        const complete=mode!=='duo' && group.games.every(g=>g.done);
        if (complete) info+='<p>'+t('congrats')+'</p>';
        actions=button('retry','retry')+button('moves','moves')+(complete?button('mix','mix',true):button('next','next',true));
      }
    }
    $('#modalTitle').textContent=title;
    $('#info').innerHTML=info;
    $('#actions').innerHTML=actions;
    dialog.dataset.type=type;
    if (!dialog.open) dialog.showModal();
    $('#info').scrollTop=0;
    $('#actions .primary').focus({preventScroll:true});
  }

  function close(resume=false) {
    modal=null;
    dialog.close();
    if (resume && state.left) schedule();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();close(true);});
  document.addEventListener('click', e => {
    const el=e.target.closest('button');
    if (!el || el.disabled) return;
    const {action,card,index}=el.dataset;
    if (card!==undefined) {
      if (!automated() && performance.now()>=locked) move(+card);
      return;
    }
    if (el.dataset.mode) {
      if (el.dataset.mode!==mode) choose(el.dataset.mode,data[slotKey(el.dataset.mode)].index);
      else show('levels');
      return;
    }
    if (index!==undefined) {
      close();
      choose(mode,+index);
      return;
    }
    if (['help','pause','levels'].includes(action)) { show(action); return; }
    if (action==='close') { close(true); return; }
    if (action==='moves') { previousModal=modal; show('moves'); return; }
    if (action==='return') {
      if (previousModal) show(previousModal);
      else close(true);
      return;
    }
    if (modal) close();
    switch(action) {
      case 'relay': data.relay=!data.relay;loadTable();schedule();break;
      case 'retry': game.history=[]; loadTable(); break;
      case 'undo': rewind(); break;
      case 'replay': rewind(true); break;
      case 'next': {
        let i=(group.index+1)%group.games.length;
        if (mode!=='duo') while(i!==group.index && group.games[i].done) i=(i+1)%group.games.length;
        choose(mode,i,true); break;
      }
      case 'mix': {
        const others=group.games.map((_,i)=>i).filter(i=>i!==group.index);
        const free=others.filter(i=>{
          const played=group.games[i].history.length;
          return !played || played===tables[mode][i][0].split(' ').length;
        });
        const pool=free.length?free:others;
        choose(mode,pool[Math.floor(Math.random()*pool.length)],true,true);
        break;
      }
      case 'advice':
        if (!state.left) show('result');
        else if (mode==='duo' && line.length) { previousModal=null; show('moves'); }
        else if (mode==='duo') { game.first=1-game.first; loadTable(); }
        else { hint=hint?null:ai.choices(state)[0]; render(); }
        break;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if (modal || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (/^[1-9]$/.test(e.key)) $('#plates').children[+e.key-1]?.click();
    if (e.key==='Escape') { e.preventDefault(); show('pause'); }
    if (e.key.toLowerCase()==='z') $('#undo').click();
  });
  function suspend() {
    save();
    if (!modal && line.length && state.left) show('pause');
    else stop();
  }
  window.addEventListener('pagehide',suspend);
  document.addEventListener('freeze',suspend);
  window.addEventListener('blur',()=>{
    if (automated() && !modal) suspend();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) suspend();
    else if (!modal) schedule();
  });
  window.addEventListener('boopland:languagechange',()=>{
    render();
    if (modal) show(modal);
  });
  loadTable();
  if (line.length) show(state.left?'pause':'result');
})();
