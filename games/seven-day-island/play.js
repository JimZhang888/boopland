(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const game = window.Island, i18n = window.BooplandI18n;
  // A failed dependency is handled by the shared loader and its Retry button.
  if (!game || !i18n || !window.paintShore) return;
  const $ = id => document.getElementById(id);
  const t = (key, values) => i18n.t('seven-day-island.'+key,values);
  const dice = [...document.querySelectorAll('[data-die]')];
  const jobs = [...document.querySelectorAll('[data-job]')];
  const dots = [[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  const wins = ['escaped','rescued'], outcomes = [...wins,'depleted','stranded'];
  const keys = ['water','food','wood','build'];
  const recordKey = 'boopland-seven-day-island-last-v1', key = 'boopland-seven-day-island-v2';
  let state = game.newVoyage(), selected = 0, history = [], panel, last = null, achievements = {}, stored = true;
  let confirmAction, message, confirmKey, gesture;
  const dialog = $('dialog');
  const el = (name,...children) => {
    const node = document.createElement(name);
    node.append(...children);
    return node;
  };
  function icon(k) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg'), use = document.createElementNS(ns,'use');
    svg.setAttribute('class','ico');
    svg.setAttribute('aria-hidden','true');
    use.setAttribute('href','#i-'+(k==='clear'?'sun':k));
    svg.append(use);
    return svg;
  }
  function pair(k,value) {
    const span = el('span',icon(k),String(value));
    span.title = (keys.includes(k) ? t('r'+k) : t(k==='signal'?'asignal':k))+' '+value;
    span.setAttribute('aria-label',span.title);
    return span;
  }
  const read = name => {
    try {return JSON.parse(pageStorage().getItem(name))} catch {return null}
  };
  const validRecord = r => r && outcomes.includes(r.result) && Number.isInteger(r.n) && r.n>=0 && r.n<=7;
  const saved = read(key), legacy = read(recordKey);
  if (validRecord(legacy)) last = legacy;
  if (saved) {
    state = game.restore(saved.run) || state;
    if (validRecord(saved.last)) last = saved.last;
    if ([0,1,2].includes(saved.selected)) selected = saved.selected;
    for (const name of [...outcomes,...game.lands.flatMap(l=>game.roles.flatMap(r=>wins.map(w=>[l,r,w].join('-'))))]) {
      const n = saved.achievements?.[name];
      if (Number.isInteger(n) && n>=0 && n<=7) achievements[name] = n;
    }
  }
  if (last && !(last.result in achievements)) achievements[last.result] = last.n;
  function persist() {
    try {
      pageStorage().setItem(key,JSON.stringify({run:game.save(state),selected,last,achievements}));
      stored = true;
    } catch {stored = false}
    $('pause').classList.toggle('volatile',!stored);
    $('pause').title = t(stored?'pause':'volatile');
  }
  function record() {
    const {result,land,role,survived:n} = state;
    last = {result,n};
    achievements[result] = n;
    if (wins.includes(result)) {
      const badge = [land,role,result].join('-');
      achievements[badge] = Math.min(n,achievements[badge]??8);
    }
    try {pageStorage().setItem(recordKey,JSON.stringify(last))} catch { /* memory only */ }
  }
  function weather(node,c,label) {
    if (!c) return node.replaceChildren(icon('night'),t('lastTide'));
    const title = el('small',t(label),' · ',t(c.weather));
    const cost = el('b',icon(c.weather),pair('water','−'+c.water),pair('food','−'+c.food));
    if (c.wood) cost.append(pair('wood','+1'));
    node.replaceChildren(title,cost);
  }
  function renderBoard(f) {
    const {day,stock,chart,result} = state;
    $('day').textContent = t('day',{n:day});
    $('mode-name').textContent = (state.guided?t('guide'):t(state.land))+' · #'+state.seed+' ⌄';
    $('timeline').replaceChildren(...chart.map(({weather},i)=>{
      const step = el('span',String(i+1),icon(weather));
      if (i+1===day) step.setAttribute('aria-current','step');
      if (i+1<day) step.className = 'past';
      step.title = t('day',{n:i+1})+' · '+t(weather);
      return step;
    }));
    weather($('today'),f.cost,'rations');
    weather($('forecast'),chart[day] && game.conditions(state,day+1),'tomorrow');
    keys.forEach(k=>{
      const prop = k==='build'?'raft':k, n = stock[prop], next = result?n:f.stock[prop];
      const count = $('s-'+k);
      count.replaceChildren(String(n));
      if (!result) count.append(el('em','→'+next));
      count.classList.toggle('danger',!next && (k==='water'||k==='food'));
      count.setAttribute('aria-label',t('withStock',{item:t('r'+k),now:n,next}));
    });
    const goals = $('goals');
    goals.replaceChildren(el('span',icon('build'),t('rbuild')+' '+(result?stock:f.stock).raft+'/24'),el('small',t('or')),
      el('span',icon('signal'),t('asignal')+' '+(result?state.fires:f.fires)+'/3'),icon('next'));
    window.paintShore(state,f,state.tasks[history.at(-1)?.index] || state.tasks[selected] || state.tasks.find(Boolean));
  }
  const need = (k,n) => t('need',{item:t('r'+k),n});
  function hint(f) {
    const full = state.tasks.every(Boolean);
    const vital = ['water','food'];
    if (f.result==='depleted') return vital.filter(k=>f.raw[k]<=0).map(k=>need(k,1-f.raw[k])).join(' · ');
    if (wins.includes(f.result)) return '✓ '+t(f.result);
    if (f.issue) return t(f.issue,{n:f.missing});
    if (full && f.result==='stranded') return t('stranded')+' · '+t('goal');
    if (!f.lit && state.day===3+2*state.fires) return t('lastFire');
    if (full && state.day<7) {
      const limit=game.raftLimit(state,f);
      if (limit<game.TARGET && state.day>=3+2*f.fires)
        return t('limit',{n:limit});
      const next = game.conditions(state,state.day+1);
      const short = vital.filter(k=>next[k]>=f.stock[k]+Number(f.camp&&state.supply===k));
      if (short.length) return t('tomorrow')+' · '+short.map(k=>need(k,next[k]+1-f.stock[k]-Number(f.camp&&state.supply===k))).join(' · ');
    }
    if (f.lit) return '✓ '+t('asignal')+' '+f.fires+'/3 · '+t('rwood')+' −'+f.fuel;
    if (!state.camp && f.camp) return t('campTip');
    return t(full?'safe':'choose');
  }
  function renderPlanner(f) {
    const {tasks,role,skill,camp} = state;
    const count = tasks.filter(Boolean).length;
    $('counter').textContent = count+' / 3';
    dice.forEach((btn,i)=>{
      const p = f.dice[i], job = tasks[i], label = t(job?'a'+job:'free');
      btn.setAttribute('aria-pressed',i===selected);
      btn.setAttribute('aria-label',t('dieLabel',{i:i+1,p,job:label}));
      btn.classList.toggle('boosted',p!==f.cost.dice[i]);
      btn.querySelector('.die-job').replaceChildren(...(job?[icon(job),label]:[label]));
      const face = btn.querySelector('.face');
      if (+face.dataset.value===p) return;
      face.dataset.value=p;
      face.replaceChildren(...dots[p].map(d=>{
        const pip = el('i');
        pip.style.gridArea = (Math.floor(d/3)+1)+' / '+(d%3+1);
        return pip;
      }));
    });
    const power = $('skill'), changes = game.hand(state,selected);
    const powerKey = ['flip','boost','move'][game.roles.indexOf(role)];
    power.disabled = skill===null && changes[selected]===f.dice[selected];
    power.setAttribute('aria-pressed',skill!==null);
    const p = skill??selected;
    power.replaceChildren(skill===null?t(powerKey):'↶ '+t(powerKey),el('b',f.dice[p]+'→'+(skill===null?changes[p]:f.cost.dice[p])));
    if (role!=='wright') power.append(pair(role==='skipper'?'water':'food',skill===null?'−1':'+1'));
    power.title = t(role+'Info');
    $('role').textContent = t(role)+(camp&&state.day<7?' ⇄':' ?');
    if(state.trade!==null) {
      const k=state.trade;
      power.disabled=false;
      power.setAttribute('aria-pressed',true);
      power.replaceChildren('↶ '+t('trade'),el('b',f.dice[k]+'→'+f.cost.dice[k]));
      power.title=t('tradeTip');
    }
    jobs.forEach(btn=>{
      const job=btn.dataset.job, toggle = job==='camp' && camp;
      const sim = {...state,tasks:tasks.slice()};
      game.assign(sim,selected,job);
      const after = game.inspect(sim);
      const before = {...state,tasks:tasks.slice()};
      before.tasks[selected]=null;
      const base = game.inspect(before);
      const late = state.day>3+2*state.fires;
      btn.disabled = job==='signal' && (state.day < state.nextFire || late);
      const label = t(toggle?'switch':'a'+job);
      btn.querySelector('strong').textContent = label;
      const gain = btn.querySelector('.gain');
      btn.setAttribute('aria-pressed',!toggle && tasks[selected]===job);
      const v = f.dice[selected];
      if (btn.disabled) gain.textContent=late?t('tooLate'):t('day',{n:state.nextFire});
      else if (toggle) gain.replaceChildren(pair(state.supply,'+1'),' ⇄');
      else if (job==='camp') gain.replaceChildren(f.gain.camp+'/4',pair('wood','−3'));
      else if (job==='signal') gain.replaceChildren(f.gain.signal+'/'+f.need,pair('wood',f.gain.signal>f.need?'−5':'−3'));
      else if (job==='build') {
        const planks=Math.max(0,after.repair-base.repair);
        gain.replaceChildren('+'+planks+' / '+v,pair('wood','−'+planks));
      }
      else gain.textContent = '+'+(after.gain[job]-base.gain[job]);
      btn.title = job==='signal'?t('fireRule'):job==='camp'?t('campRule'):job==='build'?t('woodRule'):label;
    });
    $('hint').textContent = hint(f);
    const late = count===3 && !f.result && state.day>=3+2*f.fires && game.raftLimit(state,f)<game.TARGET;
    $('hint').className = f.issue || f.result==='depleted' || late || (count===3 && f.result==='stranded')?'warning':'';
    $('commit').disabled = count!==3;
    $('commit').querySelector('span').textContent = t('commit');
    $('clear').disabled = !history.length && !count && skill===null && state.trade===null;
  }
  function renderEnd() {
    const {result,day,stock,survived} = state;
    const win = wins.includes(result);
    $('stamp').replaceChildren(icon(({escaped:'sail',rescued:'signal',depleted:'water',stranded:'night'})[result]));
    $('outcome').textContent=t(result);
    const item = ['water','food'].filter(k=>!stock[k]).map(k=>t('r'+k)).join(' / ');
    $('outcome-detail').textContent = t(({escaped:'winLine',rescued:'rescueLine',stranded:'timeoutLine',depleted:'failLine'})[result],
      {day,n:survived,item,left:24-stock.raft});
    $('outcome-stock').textContent = '#'+state.seed+' · '+t(state.land)+' · '+t(state.role);
    $('rewind').hidden=win;
    $('replay').className=win?'primary':'secondary';
  }
  function render() {
    document.title=t('title');
    $('planner').hidden=!!state.result;
    $('end').hidden=!state.result;
    const f=game.inspect(state);
    renderBoard(f);
    if (state.result) renderEnd(); else renderPlanner(f);
    if (dialog.open) renderDialog();
  }
  function saveAndRender() {
    persist();
    render();
  }
  function selectSetup() {
    $('land-info').textContent=t($('land').value+'Info');
    $('crew-info').textContent=t($('crew').value+'Info');
  }
  function renderDialog() {
    document.querySelectorAll('.dialog-body>section').forEach(s=>s.hidden=s.id!==panel);
    $('dialog-title').textContent = t(({notes:'journal',modes:'voyages',chart:'chart',paused:'pause',book:'album',confirm:confirmKey})[panel]);
    if (panel==='notes') {
      const chart=game.newVoyage().chart;
      $('route').replaceChildren(...game.tutorialRoute.map((row,d)=>el('li',row.map((job,i)=>chart[d].dice[i]+' '+t('a'+job)).join(' · '))));
    }
    if (panel==='paused') $('save-message').textContent=t(stored?'saved':'volatile');
    if (panel==='modes') {
      for (const [name,items,current] of [['land',game.lands,state.land],['crew',game.roles,state.role]]) {
        const choice = dialog.open && $(name).value || current;
        $(name).replaceChildren(...items.map(k=>new Option(t(k),k,false,k===choice)));
      }
      selectSetup();
      $('last').textContent=last?t('previous',{n:last.n,result:t(last.result)}):'';
      if (!stored) $('last').append(' '+t('volatile'));
    }
    if (panel==='chart') {
      $('report').textContent=(state.guided?t('guide')+' · ':'')+'#'+state.seed+' · '+t(state.land)+' · '+t(state.land+'Info')+' '+t(state.role)+' · '+t(state.role+'Info');
      const shifts=$('shifts');
      shifts.hidden=!!state.result || state.day>=game.DAYS;
      shifts.replaceChildren();
      if(!shifts.hidden) {
        shifts.append(el('b',t('trade')),el('p',t('tradeTip')));
        const choices=el('div');
        const now=game.conditions(state).dice,tomorrow=state.chart[state.day].dice;
        for(let i=0;i<3;i++) {
          const chosen=state.trade===i;
          const swap=el('button',(i+1)+' · '+now[i]+' ⇄ '+tomorrow[i]);
          swap.dataset.slot=i;
          swap.className='secondary';
          swap.disabled=!game.canTrade(state,i);
          swap.setAttribute('aria-pressed',chosen);
          swap.onclick=()=>{
            if(!game.canTrade(state,i))return;
            push(i);game.trade(state,i);selected=i;
            saveAndRender();
            shifts.querySelector('[data-slot="'+i+'"]').focus({preventScroll:true});
          };
          choices.append(swap);
        }
        shifts.append(choices);
      }
      $('week').replaceChildren(...state.chart.map((d,i)=>{
        const c=game.conditions(state,i+1);
        const past=state.log[i], previous=game.restore(game.save(state),i);
        const roll=past?game.hand({...previous,trade:past.trade},past.skill):i+1===state.day?game.hand(state):c.dice;
        const li=el('li',el('b',String(i+1)),icon(c.weather),el('strong',roll.join(' · ')),pair('water','−'+c.water),pair('food','−'+c.food));
        if((past?.trade??(i+1===state.day?state.trade:null))!=null)li.append('⇄');
        if(c.wood) li.append(pair('wood','+1'));
        if (past) {
          const next=game.restore(game.save(state),i+1);
          const {water,food,wood,raft}=next.stock;
          const row=el('button',past.tasks.map(k=>t('a'+k)).join(' · '),' ↶');
          row.title=t('rewind');
          row.onclick=()=>ask('rewind',()=>t('day',{n:i+1})+' · '+t('replace'),()=>rewind(i));
          li.append(el('small',pair('water',water),pair('food',food),pair('wood',wood),pair('build',raft),pair('signal',next.fires)), row);
        }
        if (i+1===state.day) li.setAttribute('aria-current','step');
        return li;
      }));
    }
    if (panel==='book') {
      $('collection').replaceChildren(...outcomes.map((k,i)=>el('div',icon(['sail','signal','water','night'][i]),t(k),k in achievements?'✓':'—')));
      $('badges').replaceChildren(...game.lands.flatMap(l=>game.roles.map(r=>el('div',el('b',t(l)+' · '+t(r)),...wins.map((k,i)=>{
        const n=achievements[[l,r,k].join('-')];
        return pair(i?'signal':'build',n?n+'/7':'—');
      })))));
    }
    if (panel==='confirm') {
      $('question').textContent=message();
      $('accept').textContent=t(confirmKey);
      $('accept').setAttribute('aria-label',t(confirmKey));
      $('accept').title=t(confirmKey);
    }
  }
  function show(name) {
    panel=name;
    if(name==='modes') {$('seed').value=state.seed; $('seed').setCustomValidity('')}
    renderDialog();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    $(name==='confirm'?'cancel':'close').focus({preventScroll:true});
  }
  function ask(k,question,action) {
    confirmAction=action;
    message=question;
    confirmKey=k;
    show('confirm');
  }
  function replace(next) {
    announce();
    state=next;
    selected=0;
    history=[];
    dialog.close();
    saveAndRender();
    dice[0].focus({preventScroll:true});
  }
  function start(next) {
    if (!state.result && (state.log.length || state.tasks.some(Boolean) || state.skill!==null)) {
      ask('again',()=>t('replace'),()=>replace(next));
    } else replace(next);
  }
  function rewind(index) {
    const prev=game.restore(game.save(state),index);
    Object.assign(prev,game.plan(state.log[index]));
    replace(prev);
  }
  function random(land,role) {
    let seed;
    do {seed=Math.floor(Math.random()*4294967296)} while(seed===state.seed || seed===game.TUTORIAL);
    start(game.newVoyage(seed,land,role,false));
  }
  function push(index) {
    history.push({index,plan:game.plan(state)});
    if (history.length>90) history.shift();
  }
  let announcement;
  function announce(describe) {
    announcement=describe;
    $('live').textContent=describe?describe():'';
  }
  function assign(i,job) {
    if (state.result || dialog.open) return;
    if(job==='camp' && state.camp) {
      push(i);
      state.supply=state.supply==='water'?'food':'water';
    } else {
      if (state.tasks[i]===job) return;
      push(i);
      game.assign(state,i,job);
      selected = state.tasks.indexOf(null);
      if(selected<0) selected=i;
      const die=game.hand(state)[i];
      announce(()=>t('assigned',{die,job:t('a'+job)}));
    }
    saveAndRender();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelector('.arms').animate([{transform:'translateY(4px)'},{transform:'translateY(-7px)'},{transform:'none'}],{duration:330});
    }
  }
  function commit() {
    if(!game.endDay(state)) return;
    history=[];
    selected=0;
    if(state.result) record();
    saveAndRender();
    announce(()=>state.result?$('outcome-detail').textContent:t('day',{n:state.day}));
    (state.result?$(wins.includes(state.result)?'replay':'rewind'):dice[0]).focus({preventScroll:true});
  }
  $('commit').onclick=()=>{
    const f=game.inspect(state);
    const loss=['stranded','depleted'].includes(f.result);
    if (loss || (f.issue && !f.result)) ask('commit',()=>hint(f)+(loss?' · '+t('lost'):''),commit);
    else commit();
  };
  $('skill').onclick=()=>{
    push(selected);
    if(state.trade!==null)state.trade=null;
    else state.skill=state.skill===null?selected:null;
    saveAndRender();
  };
  $('clear').onclick=()=>{
    announce();
    const undo=history.pop();
    selected=undo?.index??0;
    Object.assign(state,undo?.plan??{tasks:[null,null,null],skill:null,trade:null,supply:'water'});
    saveAndRender();
  };
  jobs.forEach(btn=>btn.onclick=()=>assign(selected,btn.dataset.job));
  dice.forEach((btn,i)=>{
    btn.onclick=()=>{selected=i; saveAndRender()};
    btn.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0 || gesture) return;
      gesture={i,x:e.clientX,y:e.clientY,id:e.pointerId};
    };
  });
  function dropTarget(e) {
    const job=document.elementFromPoint(e.clientX,e.clientY)?.closest('.job');
    return !job || job.disabled || (state.camp && job.dataset.job==='camp') ? null : job;
  }
  function release(e) {
    if(!gesture || e.pointerId!==gesture.id) return;
    // Moving touch capture from the die to the body emits a loss on the die first.
    if(e.type==='lostpointercapture' && e.target!==document.body) return;
    const {ghost,i,target}=gesture;
    gesture=null;
    if(!ghost) return;
    ghost.remove();
    target?.classList.remove('drop');
    // The final pointer position may be newer than the last paint.
    const drop=e.type==='pointerup' && dropTarget(e);
    if(drop) assign(i,drop.dataset.job);
  }
  window.addEventListener('pointermove',e=>{
    if(!gesture || e.pointerId!==gesture.id) return;
    const g=gesture;
    if(!g.ghost && Math.hypot(g.x-e.clientX,g.y-e.clientY)<8) return;
    if(!g.ghost) {
      g.ghost=dice[g.i].querySelector('.face').cloneNode(true);
      g.ghost.classList.add('ghost');
      document.body.append(g.ghost);
      document.body.setPointerCapture(e.pointerId);
    }
    g.ghost.style.left=e.clientX+'px';
    g.ghost.style.top=e.clientY+'px';
    g.target?.classList.remove('drop');
    g.target=dropTarget(e);
    g.target?.classList.add('drop');
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']) window.addEventListener(event,release);
  window.addEventListener('blur',()=>{if(gesture) release({pointerId:gesture.id})});
  $('journal').onclick=$('goals').onclick=()=>show('notes');
  $('role').onclick=$('view').onclick=$('timeline').onclick=$('today').onclick=$('forecast').onclick=$('past').onclick=()=>show('chart');
  $('voyages').onclick=$('mode-name').onclick=()=>show('modes');
  $('album').onclick=$('gallery').onclick=$('medals').onclick=()=>show('book');
  $('pause').onclick=()=>show('paused');
  $('close').onclick=$('cancel').onclick=$('resume').onclick=()=>dialog.close();
  $('accept').onclick=()=>{dialog.close();confirmAction()};
  $('land').onchange=$('crew').onchange=selectSetup;
  $('start-tutorial').onclick=()=>start(game.newVoyage());
  $('start-random').onclick=()=>random($('land').value,$('crew').value);
  $('new-random').onclick=()=>random(state.land,state.role);
  $('seed').oninput=()=>$('seed').setCustomValidity('');
  $('start-seed').onclick=()=>{
    const seed=$('seed'), n=Number(seed.value);
    if (!/^\d+$/.test(seed.value) || !game.validSeed(n)) {
      seed.setCustomValidity(t('badSeed'));
      seed.reportValidity();
      return;
    }
    start(game.newVoyage(n,$('land').value,$('crew').value,false));
  };
  $('restart').onclick=$('replay').onclick=()=>start(game.newVoyage(state.seed,state.land,state.role,state.guided));
  $('rewind').onclick=()=>rewind(state.day-1);
  dialog.onclick=e=>{
    if(e.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close();
  };
  window.addEventListener('boopland:languagechange',()=>{render();announce(announcement);});
  saveAndRender();
})();
