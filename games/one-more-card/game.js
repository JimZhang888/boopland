(() => {
  'use strict';
  const E = window.OneMoreCard;
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('one-more-card.' + key, values);
  const art = k => 'art/' + k + (['lamp','feather'].includes(k) ? '.svg' : '.webp');
  const node = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const picture = k => {
    const img = node('img');
    img.alt = t(k);
    img.src = art(k);
    return img;
  };
  const pct = n => new Intl.NumberFormat(BooplandI18n.language, {style:'percent',maximumFractionDigits:0}).format(n);
  const code = () => Math.floor(Math.random() * 99999999) + 1;
  const storageKey = 'boopland:one-more-card:v1';
  const records = {};
  function dateSeed(now=new Date()) {
    return now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate();
  }
  const openedOn=dateSeed();
  let game, published, temporary = false;
  try {
    published=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey);
    const data = JSON.parse(published);
    for (const id of E.modes) {
      const b = data?.best?.[id];
      if (Number.isInteger(b) && b >= 0 && b <= 275) records[id] = b;
    }
    if (data?.run) game = E.restore(data.run);
  } catch { /* Invalid actions cannot alter the reconstructed deck. */ }
  game ||= E.createRun(code());
  function save() {
    const s = game.view();
    if (s.complete && (!s.trail || s.result === 'win')) {
      records[s.mode] = Math.max(s.total,records[s.mode] || 0);
    }
    try {
      const storage=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage), raw=storage.getItem(storageKey);
      let peer;
      if(raw && raw!==published){
        try { peer=JSON.parse(raw); } catch {}
        for(const id of E.modes){
          const best=peer?.best?.[id];
          if(Number.isInteger(best)&&best>=0&&best<=275)records[id]=Math.max(best,records[id]||0);
        }
      }
      // A date is also a valid custom seed. Only guard an older live run if another tab used today's seed.
      const day=dateSeed(), keep=openedOn!==day && s.seed===openedOn && peer?.run?.seed===day;
      const data=JSON.stringify({run:keep?peer.run:game.save(),best:records});
      if(data!==raw)storage.setItem(storageKey,data);
      if(!keep)published=data;
      temporary = false;
    } catch { temporary = true; }
  }

  const inventory = {};
  for (const [k, card] of Object.entries(E.catalogue)) {
    const row = node('li'), name = node('span'), label = node('span',null,'kind');
    const quantity = node('b',null,'quantity'), icon = picture(k);
    icon.alt = '';
    label.append(name);
    if (card.points) label.append(node('small','+'+card.points));
    row.append(icon,label,quantity);
    $('counts').append(row);
    inventory[k] = {row,quantity,name};
  }
  function inventoryView(s) {
    for (const [k,{row,name,quantity}] of Object.entries(inventory)) {
      row.hidden = !(k in s.remaining);
      const seen = E.catalogue[k].trap && s.drawn.includes(k);
      const n = s.remaining[k];
      name.textContent = t(k);
      row.title = t(k) + ' × ' + n + (seen ? ' · '+t('seen') : '');
      row.setAttribute('aria-label',row.title);
      quantity.textContent = n;
      row.classList.toggle('spent',!n);
      row.classList.toggle('seen',!!seen);
    }
    $('left').textContent = s.left;
    $('risk').textContent = s.outcome ? '—' : pct(s.risk);
    $('odds').disabled = !!s.outcome;
    $('odds').classList.toggle('hot',s.risk>0);
  }
  function objective(s) {
    if (!s.trail) return t(s.mode+'Goal');
    return t(s.mode)+'  '+s.marks+'/'+s.trail.count+'   ·   '+t('saved')+' '+s.total+'/'+s.trail.score;
  }
  function sequence(parent, list, length = list.length) {
    parent.replaceChildren(...Array.from({length}, (_,i) => {
      const box = node('span');
      if (list[i]) box.append(picture(list[i]));
      return box;
    }));
  }
  function feedback(s, k) {
    const r = s.outcome;
    if (r?.reason === 'bust') return t('busted',{name:t(k),n:r.lost}) + (r.earned ? ' · '+t('floor')+' +'+r.earned : '');
    if (r) return t(r.reason === 'empty' ? 'emptied':'banked',{n:r.earned});
    if (s.moves.at(-1)==='bury') return t('bury')+' · '+t(s.bottom);
    if (!k) return t(s.special ? 'repeatTrap' : 'ready');
    if (s.moves.at(-1)==='seal') return t('seal')+' −2 · '+t('floor')+' '+s.floor;
    if (s.gain) return t('found',{name:t(k),n:s.gain});
    if (k==='lamp') return t('lit',{n:s.mult});
    if (k==='feather') return t('armed');
    if (s.drawn.indexOf(k)!==s.drawn.length-1) return t('rescued',{name:t(k)});
    if (s.special) return t(k)+' !  '+(s.mult>1 ? t('lit',{n:s.mult}) : t('repeatTrap'));
    return t('caution',{name:t(k)});
  }
  function effects(s) {
    const box = $('effects');
    box.replaceChildren();
    const token = (label,k,warn=false) => {
      const el = node('span',label,warn?'warn':'');
      if(k) el.append(picture(k));
      box.append(el);
      return el;
    };
    if (s.outcome) {
      const row = s.rounds.at(-1);
      if (s.special) token((row.mark?'✓ ':'')+t('you')+' +'+row.earned+'   /   '+t('fox')+' +'+row.rival.earned);
    } else {
      if (s.moves.at(-1)==='dig') token(t('dig'),s.drawn.at(-1));
      if (s.mult>1) token('×'+s.mult,'lamp');
      if (s.guard) token('✓','feather');
      if (s.floor) token(t('floor')+' '+s.floor);
      if (s.top.length) {
        const pill = token(t('top'),s.top[0],E.busts(s,s.top[0]));
        if (s.top[1]) pill.append(picture(s.top[1]));
      }
      if (s.bottom) token(t('bottom')+' ↑',s.bottom,E.busts(s,s.bottom));
    }
    if (!box.childElementCount) token('#'+s.seed).className='seed';
  }
  function render() {
    const s = game.view(), k = s.drawn.at(-1), reason = s.outcome?.reason;
    const trap = E.catalogue[k]?.trap;
    document.querySelector('.table').classList.toggle('classic',!s.special);
    $('map').dataset.event = reason || (trap ? 'trap' : k && !s.gain ? 'special' : 'draw');
    $('mode').querySelector('b').textContent = t(s.mode);
    $('mode').setAttribute('aria-label',t('mode')+' · '+t(s.mode));
    $('mode').title = t('mode');
    $('round').textContent = t('round',{n:s.round});
    $('steps').replaceChildren(...Array.from({length:5},(_,i) =>
      node('i',null,s.rounds[i]?.reason==='bust'?'lost': i<s.round?'active':'')));
    $('objective').textContent = objective(s);
    $('fox').hidden = !s.special;
    $('rival').textContent = t('fox')+' '+s.opponent;
    $('style').textContent = s.complete ? '#'+s.seed : t(E.personas[s.round-1]);
    $('fox').title = $('journal').title = t('journal');
    const mood = reason==='bust' || s.risk>=.3 ? '#alert' : reason || s.gain>=7 ? '#happy' : '';
    const fox = $('fox').querySelector('img');
    if (fox.getAttribute('src')!=='art/fox.svg'+mood) fox.src='art/fox.svg'+mood;
    $('pot').textContent = s.pot;
    $('saved').textContent = s.total;
    inventoryView(s);
    $('stack').hidden = s.complete;
    $('stack').classList.toggle('history',s.drawn.length>1);
    if(s.drawn.length>1) $('prev').src=art(s.drawn.at(-2));
    $('face').hidden = !k;
    $('card').querySelector('.back-art').hidden = !!k;
    $('card').disabled = !!reason;
    if(k) {
      $('card-name').textContent = t(k);
      $('card-value').textContent = s.gain ? '+'+s.gain : trap ? (reason==='bust'?'!!':s.drawn.indexOf(k)<s.drawn.length-1?'✓':'!') : k==='lamp'?'×2':'✓';
      $('card-art').src = art(k);
    }
    $('stamp').hidden = !reason;
    if (reason) $('stamp').textContent = t(reason==='bust'?'lostMark':'safeMark');
    sequence($('trail'),s.drawn,s.drawn.length+s.left);
    $('notice').textContent = feedback(s,k);
    effects(s);
    $('kit').hidden = !s.special && !reason;
    $('kit').textContent = reason ? t('journal') : t('kit')+' · '+s.energy+(s.bottom?' ↑':'');
    $('kit').setAttribute('aria-label',$('kit').textContent+(s.bottom&&!reason?' · '+t('dig')+' · '+t(s.bottom):''));
    $('bank').hidden = !!reason;
    $('bank').classList.toggle('qualified',s.ready);
    $('bank').title = s.ready ? t('readyMark') : t('bank');
    $('bank').setAttribute('aria-label',$('bank').title);
    $('again').hidden = !s.complete;
    $('again').textContent = t(!s.trail ? 'retry' : s.mode==='crown' ? 'mode' : 'nextTrail');
    const next = s.complete ? (s.trail?'retry':'replay') : reason ? 'next' : 'flip';
    $('primary').querySelector('span').textContent=t(next);
    $('primary').querySelector('use').setAttribute('href',s.complete?'#repeat':reason?'#forward':'#draw');
    $('summary').hidden = !s.complete;
    if (s.complete) {
      $('verdict').textContent=t(s.result||'finalScore');
      $('final-score').textContent=s.total;
      $('best').textContent=t('best')+' '+(records[s.mode]??'—');
      $('log').replaceChildren(...s.rounds.map((r,i)=>{
        const li = node('li',null,r.reason==='bust'?'lost':'');
        li.setAttribute('aria-label',t('log',{n:i+1,v:r.earned}));
        li.append(node('small',r.mark?'✓':['I','II','III','IV','V'][i]),node('b','+'+r.earned));
        return li;
      }));
    }
  }
  const guide = $('guide'), body = $('body');
  const add = (text,tag='p',cls='') => {
    const el = node(tag,text,cls);
    body.append(el);
    return el;
  };
  function button(label,fn,parent=body,id='') {
    const b = node('button',label);
    b.type='button';
    if(id) b.id=id;
    b.onclick=fn;
    parent.append(b);
    return b;
  }
  function tile(k,text) {
    const box = add(null,'div','tiles');
    box.append(picture(k),node('p',text));
  }
  function instructions(s) {
    add(objective(s),'b');
    if(s.trail) add(t('quest'));
    add(t(s.special?'specialRule':'dealRule'));
    add(t('scoreRule'));
    add(t(s.special?'repeatTrap':'trapRule'));
    add(t('endRule'));
    if(s.special) {
      tile('lamp',t('lampRule'));
      tile('feather',t('featherRule'));
      add(t('foxRule'));
      add(t('kit'),'h3');
      add(t('supply'));
      add(t('scout')+' · '+t('scoutRule'));
      add(t('digRule'));
      add(t('seal')+' · '+t('sealRule'));
    }
    add(t('forecast'));
    button(t('mode'),()=>open('mode'));
  }
  function forecast(s) {
    add(t('risk')+'  '+s.danger+'/'+s.pool+' = '+pct(s.risk),'b');
    add(t('forecast'));
    if(s.special)add(t('digRule'));
    add(t('delta'),'h3');
    add((s.delta>0?'+':'')+s.delta.toLocaleString(BooplandI18n.language,{maximumFractionDigits:2}));
    for (const [k,n] of Object.entries(s.remaining)) {
      tile(k,t(k)+' × '+n+(E.catalogue[k].points?'   (+'+E.catalogue[k].points*s.mult+')':E.busts(s,k)&&n?'  !':''));
    }
  }
  function kit(s) {
    add(t('supply'));
    if (s.top.length === 2) {
      for (const [i,k] of s.top.entries()) tile(k,(i+1)+' · '+t(k)+(E.busts(s,k)?' !!':''));
      button(t('bury'),()=>act('bury'),body,'bury');
      button(t('keep'),()=>guide.close(),body,'keep');
    }
    if(s.bottom) {
      const danger=E.busts(s,s.bottom);
      const gain=E.catalogue[s.bottom].points*s.mult;
      const result=danger?' !! −'+(s.pot-s.floor):gain?' +'+gain:'';
      tile(s.bottom,t(s.bottom)+result);
      const take=button(t('dig')+' · '+t(s.bottom)+result,()=>act('dig'),body,'dig');
      take.className=danger?'alert':'primary';
    }
    add(t('digRule'));
    const scout=button(t('scout')+'  −1',()=>act('scout'),body,'scout');
    scout.disabled=!s.energy || s.scouted || s.left<2;
    add(t('scoutRule'));
    const seal=button(t('seal')+'  −1'+(s.pot>2&&!s.floor?'  →  '+t('floor')+' '+(s.pot-2):''),()=>act('seal'),body,'seal');
    seal.disabled=!s.energy || !!s.floor || s.pot<3;
    add(t('sealRule'));
    tile('lamp',t('lampRule'));
    tile('feather',t('featherRule'));
  }
  function journal(s) {
    add(t(s.mode)+' #'+s.seed+' · '+objective(s),'b');
    if(s.trail) add(t('quest'));
    if(s.special) add(t('foxRule'));
    if(!s.outcome) {
      add(t('round',{n:s.round})+' · '+t('pot')+' '+s.pot,'h3');
      sequence(add(null,'div','sequence'),s.drawn);
    }
    for (let i=s.rounds.length-1;i>=0;i--) {
      const r=s.rounds[i];
      add(t('round',{n:i+1})+(r.mark?' ✓':''),'h3');
      const box=add(null,'div','entry');
      for(const row of [r,r.rival].filter(Boolean)){
        const who = row===r?t('you'):t('fox')+' · '+t(E.personas[i]);
        const label = row.reason==='bust'?t('lostMark'):row.reason==='empty'?t('clear'):t('safeMark');
        box.append(node('b',who+'  +'+row.earned+' · '+label));
        const line=node('div',null,'sequence');
        sequence(line,row.drawn);
        box.append(line);
        const notes=[t('risk')+' '+pct(row.risk)];
        if(row.lost) notes.push('−'+row.lost);
        if(row.floor) notes.push(t('floor')+' '+row.floor);
        if(row.high>1) notes.push('×'+row.high);
        let depth=0;
        for(const m of row.moves) {
          if(m==='flip') depth++;
          else if(m==='dig') notes.push(t(m)+' @'+(++depth));
          else notes.push(t(m)+' @'+depth);
        }
        box.append(node('small',notes.join(' · ')));
        if(row===r && row.extra) {
          const {card, delta} = row.extra;
          const line=node('div',null,'what-if');
          line.append(node('small',t('ifDraw')),picture(card),node('b',t(card)+' '+(delta>0?'+':'')+delta));
          box.append(line);
        }
      }
    }
    button(t('mode'),()=>open('mode'));
  }
  let selected, panel, draft;
  function modes(s) {
    const trail = E.trails.find(x=>x.id===selected);
    const choices=add(null,'div','choices');
    for(const id of ['duel','classic']) {
      const b=button(t(id),()=>choose(id),choices,id);
      if(selected===id) b.className='selected';
    }
    function choose(id) {
      selected=id;
      open('mode',true);
      const start=$('start');
      start.focus({preventScroll:true});
      start.scrollIntoView({block:'nearest',behavior:'instant'});
    }
    add(t('seed'),'label').htmlFor='seed';
    const input=add(null,'input');
    input.id='seed';
    input.inputMode='numeric';
    input.maxLength=8;
    input.disabled=!!trail;
    input.value=trail?.seed||draft;
    input.oninput=()=>{draft=input.value; validate();};
    const tools=add(null,'div','choices');
    function update(n) {
      draft=String(n);
      choose(trail?'duel':selected);
    }
    button(t('daily'),()=>{
      update(dateSeed());
    },tools,'daily');
    button(t('random'),()=>update(code()),tools,'random');
    const target=trail?t(trail.id)+' ×'+trail.count+' · '+t('saved')+' ≥'+trail.score:t(selected+'Goal');
    add(target,'b');
    add(t('best')+' '+(records[selected]??'—'),'small');
    const start=button(t('start')+' · '+t(selected),()=>startGame(Number(input.value),selected),body,'start');
    start.className='primary';
    function validate() { start.disabled=!/^[0-9]{1,8}$/.test(input.value)||!E.legalSeed(Number(input.value)); }
    validate();
    if(!s.complete && game.save().history.length) add(t('replace'),'small','alert');
    add(t('routes')+' · '+E.trails.filter(x=>records[x.id]).length+'/6','h3');
    add(t('quest'),'small');
    E.trails.forEach((x,i)=>{
      const b=button((records[x.id]?'✓ ':'')+(i+1)+' · '+t(x.id)+' ×'+x.count+'  ·  ≥'+x.score,
        ()=>choose(x.id),body,x.id);
      b.classList.toggle('selected',selected===x.id);
    });
  }
  function open(key,refresh=false) {
    panel=key;
    const s=game.view();
    if(!refresh && key==='mode') {
      selected=s.mode;
      draft=String(s.seed);
    }
    $('rules-title').textContent=t(key)+(key==='kit'?' · '+s.energy:'');
    body.replaceChildren();
    if(key==='rules') instructions(s);
    if(key==='mode') modes(s);
    if(key==='risk') forecast(s);
    if(key==='journal') journal(s);
    if(key==='kit') kit(s);
    if(key==='pause') {
      add(t(s.mode)+' #'+s.seed+' · '+t('round',{n:s.round}),'b');
      add(objective(s));
      button(t('mode'),()=>open('mode'));
      button(t('journal'),()=>open('journal'));
      button(t('rules'),()=>open('rules'));
    }
    if(temporary) add(t('temporary'),'small','alert');
    if(!guide.open) guide.showModal();
    body.scrollTop=0;
  }
  function startGame(seed,mode) {
    game=E.createRun(seed,mode);
    guide.close();
    save();
    render();
    $('primary').focus({preventScroll:true});
  }
  function animate(el,cls) {
    el.classList.remove('react','flipping','banking','busting','pop');
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function act(move) {
    if(!game.play(move)) return;
    save();
    render();
    const s=game.view();
    if(move==='scout') {
      open('kit',true);
      $('keep').focus({preventScroll:true});
      return;
    }
    guide.close();
    if((move==='flip'||move==='dig')&&!s.complete) {
      animate($('card'),'flipping');
      animate($('trail').children[s.drawn.length-1],'pop');
    }
    if(s.outcome || s.gain>=7 || s.risk>=.3) animate($('fox').querySelector('img'),'react');
    if(s.outcome) {
      const bust=s.outcome.reason==='bust';
      animate(bust?$('notice'):$('saved'),bust?'busting':'banking');
      $('primary').focus({preventScroll:true});
    }
  }
  $('primary').onclick=()=>{
    const s=game.view();
    if(s.complete) startGame(s.trail?s.seed:code(),s.mode);
    else act(s.outcome?'next':'flip');
  };
  $('card').onclick=()=>act('flip');
  $('bank').onclick=()=>act('bank');
  $('again').onclick=()=>{
    const s=game.view();
    if(!s.complete) return;
    if(!s.trail) return startGame(s.seed,s.mode);
    const next=E.trails[E.trails.indexOf(s.trail)+1];
    if(next) startGame(next.seed,next.id);
    else open('mode');
  };
  $('kit').onclick=()=>open(game.view().outcome?'journal':'kit');
  for(const [id,key] of Object.entries({pause:'pause',mode:'mode',help:'rules',journal:'journal',fox:'journal',odds:'risk'})) {
    $(id).onclick=()=>open(key);
  }
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.repeat && ['Enter',' '].includes(event.key)) event.preventDefault();
    if(event.key==='Escape'&&!guide.open) {
      event.preventDefault();
      open('pause');
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && !guide.open && game.save().history.length && !game.view().complete) open('pause');
  });
  window.addEventListener('boopland:languagechange',()=>{
    render();
    if(guide.open) open(panel,true);
  });
  save();
  render();
})();
