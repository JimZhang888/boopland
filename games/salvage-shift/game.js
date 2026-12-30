(() => {
  'use strict';
  const E = window.SalvageEngine, I = window.BooplandI18n, $ = id => document.getElementById(id), t = (key, values) => I.t('salvage.' + key, values);
  if (!E || !I || !window.SalvageLocales) return; // Loader handles missing scripts.
  const canvas = $('world'), ctx = canvas.getContext('2d'), KEY = 'boopland-salvage-shift-v1';
  if (!window.BooplandProgress || !window.BooplandBook) return;
  const storage = window.BooplandBook();
  const memory = new Map(), pending = new Set();
  let previousActive;
  const local = () => window.BooplandStorage ?? localStorage;
  let state, storageFailed=false, corrupted=false;
  const slot=s=>s.mode==='classic'?KEY:KEY+'-'+(s.mode==='daily'?'daily':'job'+s.night);
  const activeKey=KEY+'-active';
  const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
  const label=s=>s.mode==='classic'?t('night',{n:s.night+1})+' · '+t('night'+s.night):
    (s.mode==='daily'?t('daily')+' · ':'')+t('job'+s.night);
  function get(key) {
    if(pending.has(key)) return memory.get(key);
    try {return key === activeKey ? local().getItem(key) : storage.getItem(key);}catch{storageFailed=true;return null;}
  }
  function put(key,value) {
    memory.set(key,value);
    try {
      if(key === activeKey) {
        previousActive = local().getItem(key);
        local().setItem(key,value);
      } else storage.setItem(key,value);
      pending.delete(key);
      storageFailed = pending.size > 0;
    } catch {
      if(!storageFailed&&state) notice('storageOff');
      pending.add(key); storageFailed=true;
    }
  }
  function readSlot(key) {
    const raw=get(key);
    if(!raw) return null;
    const result=E.restore(raw);
    if(!result || slot(result)!==key) {corrupted=true;return null;}
    if(result.mode==='daily'&&result.seed!==today()) return null;
    return result;
  }
  function best(s) {
    try {
      const b=JSON.parse(get(slot(s)+'-best'));
      if(b&&b.seed===s.seed&&Number.isInteger(b.time)&&b.time>=0&&b.time<1000&&[1,2,3].includes(b.stars)) return b;
    } catch {}
    return null;
  }
  const active=get(activeKey);
  if(active&&[KEY+'-daily',...[0,1,2,3,4].map(n=>KEY+'-job'+n)].includes(active)) state=readSlot(active);
  if(!state) state=readSlot(KEY)||E.create((Date.now() ^ Math.floor(Math.random()*0xffffffff))>>>0);
  let draft=[], pendingWrap=-1, quiet=true, selection, mapMode=false, modalMode='', noticeUntil=0, lastEvent=state.eventId, lastStatus=state.status,lastSave=0;
  let pressed = new Set(), pad = { x: 0, y: 0 }, width = 0, height = 0, camera = { x: 0, y: 0, scale: 1 }, previousTime = 0;
  const formatTime = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const pastDaily = () => state.mode==='daily' && state.seed!==today();
  function save() {
    if(pastDaily())return;
    const current=slot(state);
    put(current,E.serialize(state));
    // Retry a missed mode switch only if this run was saved and no other tab switched modes.
    if(pending.has(activeKey) && !pending.has(current) && memory.get(activeKey)===current) {
      try {
        if(local().getItem(activeKey)===previousActive && local().getItem(current)===memory.get(current)) put(activeKey,current);
      } catch { storageFailed=true; }
    }
    if(state.mode!=='classic'&&state.status==='complete') {
      const prev=best(state), stars=E.results(state).stars, time=Math.round(state.elapsed);
      if(!prev||prev.stars<stars||prev.stars===stars&&time<prev.time)
        put(slot(state)+'-best',JSON.stringify({seed:state.seed,stars,time}));
    }
  }
  function notice(key) { $('notice').dataset.message=key;$('notice').textContent = t(key); noticeUntil = performance.now() + 3600; $('notice').classList.add('visible'); }
  const padInputs = new Map();
  function setPad(source, direction) {
    if (direction) padInputs.set(source, direction);
    else padInputs.delete(source);
    const held = new Set(padInputs.values());
    pad.x = Number(held.has('1,0')) - Number(held.has('-1,0'));
    pad.y = Number(held.has('0,1')) - Number(held.has('0,-1'));
  }
  function clearInput() { pressed.clear(); padInputs.clear(); pad = { x: 0, y: 0 }; }
  function el(tag, text, className) { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (className) n.className = className; return n; }
  function button(key, action, primary = false) {
    const b = el('button', t(key), primary ? 'primary' : ''); b.addEventListener('click', action); return b;
  }
  function closeModal() { $('modal-layer').hidden = true; modalMode = ''; clearInput(); canvas.focus({ preventScroll: true }); }
  let firstResume = state.status==='paused';
  function resume() {
    if(firstResume){
      firstResume=false;
      const latest=readSlot(slot(state));
      if(!storageFailed){
        state=latest || (state.mode==='classic'?E.create(state.seed):E.restart(state));
        lastEvent=state.eventId;lastStatus=state.status;
        if(!['paused','ready'].includes(state.status)){updateHUD();mainModal();return;}
      }
    }
    if(!pastDaily())put(activeKey,slot(state));
    previousTime=0; E.start(state); closeModal(); save(); updateHUD(); schedule();
  }
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const itemName=i=>t(E.TYPES[i.type].key);
  function art(key) {
    const img=el('img',undefined,'sketch');
    img.src='salvage-'+key+'.webp'; img.alt=''; return img;
  }
  function missions(s) {
    const r=E.results(s), box=el('div',undefined,'missions');
    for(const [text,ok] of [[t('quota')+' '+s.delivered+'/'+s.quota,s.delivered>=s.quota],
      [t('rare')+' '+r.rare+'/2',r.rare===2],[t('task'+s.night,{time:formatTime(r.time)}),r.goal]]) {
      box.append(el('span',(ok?'★ ':'☆ ')+text,ok?'met':''));
    }
    return box;
  }
  function review(body) {
    const r=E.results(state);
    body.append(missions(state),el('strong',t('trips',{count:state.trips.length,steps:Math.round(state.meters),loss:r.loss})));
    const log=el('details'); log.append(el('summary',t('recap')));
    state.trips.forEach((trip,n)=>{
      const row=el('div',undefined,'run'), items=trip.ids.map(id=>state.items[id]);
      row.append(el('small','#'+(n+1)+' · '+formatTime(trip.elapsed)));
      const goods=el('div');
      for(const i of items) {
        const image=art(E.TYPES[i.type].key);
        image.alt=image.title=itemName(i)+' '+Math.floor(i.condition)+'%';
        goods.append(image);
      }
      const loss=items.reduce((a,i)=>a+i.value-i.sale,0);
      row.append(goods,el('strong','+'+items.reduce((a,i)=>a+i.sale,0)+(loss?' (−'+loss+')':'')));
      log.append(row);
    });
    if(state.mode==='classic') for(const h of state.history) {
      log.append(el('p',t('night'+h.night)+' · '+(h.stars?stars(h.stars)+' · ':'')+h.delivered+'/'+h.quota+' · '+formatTime(h.elapsed),'small'));
    }
    if(state.history.length||state.trips.length) body.append(log);
    if(r.loss) body.append(el('p',t('wrapHint'),'small'));
    if(state.warnings>=2) body.append(el('p',t('guide4'),'small'));
  }
  function enter(s,play=false) {
    firstResume=false;
    state=s; mapMode=false; lastEvent=s.eventId; lastStatus=s.status;
    noticeUntil=0; $('notice').classList.remove('visible');
    facing='idle'; left=false;flash=null;
    schedule();
    if(play) resume();
    else {if(!pastDaily())put(activeKey,slot(state)); save(); updateHUD(); showModal(s.status==='ready'?'welcome':s.status);}
  }
  function mainModal() {showModal(state.status==='ready'?'welcome':state.status);}
  function board(body,actions) {
    $('modal-title').textContent=t('board');
    const day=today();
    $('modal-eyebrow').textContent=t('title')+' · '+day;
    const list=el('div',undefined,'jobs');
    const classic=state.mode==='classic'?state:readSlot(KEY)||E.create(Date.now());
    const jobs=[classic,E.dispatch(day%5,'rack',day),...[0,1,2,3,4].map(n=>E.dispatch(n))];
    jobs.forEach((s,n)=>{
      const stored=slot(s)===slot(state)&&s.seed===state.seed?state:readSlot(slot(s));
      const b=button('board',()=>{
        if(n===0) enter(classic);
        else if(stored&&['paused','lost'].includes(stored.status)) enter(stored);
        else {selection=s;showModal('brief');}
      });
      b.dataset.job=n===0?'classic':n===1?'daily':String(s.night);
      b.replaceChildren(art(['wagon','clock','books','lamp','globe','radio','vase'][n]));
      const note=el('div'), record=best(s);
      note.append(el('strong',n===0?t('classic'):label(s)));
      note.append(el('small',n===0?label(s):stored&&stored.status!=='complete'?t('progress')+' · '+stored.delivered+'/'+s.quota:
        record?stars(record.stars)+' · '+t('best')+' '+formatTime(record.time):t('quota')+' '+s.quota+' · '+formatTime(s.limit)));
      b.append(note);list.append(b);
    });
    body.append(list,el('p',t('slots'),'small'));
    actions.append(button('close',mainModal,true));
  }
  function briefing(body,actions) {
    const s=selection;
    $('modal-eyebrow').textContent=label(s);
    $('modal-title').textContent=t('gear');
    body.append(missions(s),el('p',t('brief'),'small'));
    const list=el('div',undefined,'jobs');
    E.gears.forEach((key,n)=>{
      const b=button(key,()=>{selection=E.dispatch(s.night,key,s.mode==='daily'?s.seed:0);showModal('brief');});
      b.replaceChildren(art(['wagon','trunk','rover','crate'][n]));
      const note=el('div');note.append(el('strong',t(key)),el('small',t(key+'Desc')));
      b.append(note); b.dataset.gear=key;
      b.setAttribute('aria-pressed',String(s.gear===key));
      list.append(b);
    });
    body.append(list,el('p',t('terrain'),'small'));
    actions.append(button('board',()=>showModal('board')),button('start',()=>enter(s,true),true));
  }
  function planner(body,actions) {
    $('modal-title').textContent=t('planner');
    const p=E.plan(state,draft,quiet,pendingWrap);
    const pane=el('div',undefined,'plan-pane'), menu=el('div',undefined,'plan-list');
    const preview=el('canvas'); preview.width=900;preview.height=684;preview.setAttribute('aria-label',t('planner'));
    const c=preview.getContext('2d');
    c.scale(.75,.75);
    if(floorGrid!==state.grid) paintFloor();
    c.drawImage(floor,0,0,1200,912);
    c.lineJoin='round'; c.lineCap='round';
    c.beginPath();c.moveTo(state.player.x,state.player.y);
    for(const pt of p.route)c.lineTo(pt.x,pt.y);
    c.strokeStyle='#fff6d5';c.lineWidth=18;c.stroke();
    c.strokeStyle=quiet?'#39654c':'#9d4e27';c.lineWidth=9;c.stroke();
    function marker(pt,fill,text) {
      c.fillStyle=fill;c.strokeStyle='#fff7e0';c.lineWidth=4;
      c.beginPath();c.arc(pt.x,pt.y,23,0,Math.PI*2);c.fill();c.stroke();
      c.font='bold 32px Segoe UI';c.textAlign='center';c.fillStyle='white';c.fillText(text,pt.x,pt.y+11);
    }
    for(const g of state.guards) marker(g,'#ad452c',g.stunned?'z':'!');
    stamp(c,'idle',state.player.x,state.player.y-18,80);
    const from=state.items[draft.at(-1)]||state.player;
    const goods=state.items.filter(i=>i.status==='loose').sort((a,b)=>Number(!!b.rare)-Number(!!a.rare)||E.distance(a,from)-E.distance(b,from));
    const redraw=(index=0)=>{
      showModal('planner');
      const target=document.querySelector('.plan-list');
      target.scrollTop=index;
    };
    function toggle(i){
      if(draft.includes(i.id)){draft=draft.filter(id=>id!==i.id);if(i.id===pendingWrap)pendingWrap=-1;}
      else if(p.w+i.weight<=E.capacity(state))draft.push(i.id);
      else return;
      redraw();
    }
    for(const i of goods) {
      const n=draft.indexOf(i.id);
      if(n>=0) marker(i,'#40684e',String(n+1));
      else {
        if(i.rare)marker(i,'#e2a335','');
        stamp(c,E.TYPES[i.type].key,i.x,i.y,47);
      }
    }
    preview.addEventListener('click',e=>{
      const b=preview.getBoundingClientRect(), point={x:(e.clientX-b.x)*1200/b.width,y:(e.clientY-b.y)*912/b.height};
      const pick=goods.slice().sort((a,b)=>E.distance(a,point)-E.distance(b,point))[0];
      if(pick&&E.distance(pick,point)<48)toggle(pick);
    });
    const tabs=el('div',undefined,'plan-tabs');
    for(const key of ['short','quiet']){
      const b=button(key,()=>{quiet=key==='quiet';redraw(menu.scrollTop);});
      b.setAttribute('aria-pressed',String(quiet===(key==='quiet')));tabs.append(b);
    }
    const readout=el('div',undefined,'total');
    readout.append(el('strong',p.w+'/'+E.capacity(state)+' kg · '+(state.delivered+p.value)+'/'+state.quota),
      el('small',t('estimate',{steps:p.route.length,risk:p.risk})));
    pane.append(preview,tabs,readout);
    const load=E.cargo(state);
    if(load.length||draft.length) {
      const title=el('p',t('wrapHint'),'small');
      title.classList.add('wrap-hint');
      menu.append(title);
    }
    if(load.length){

      for(const i of load) {
        const b=button('wrap',()=>{
          if(E.protect(state,i.id)) {
            pendingWrap=-1;
            if(state.shield!==-1) {
              state.reserve=-1;
              if(state.stops.length && E.plan(state,state.stops.slice(0,-1),state.safeRoute).w>E.capacity(state)) state.stops=[];
            }
            save();updateHUD();redraw();
          }
        });
        b.setAttribute('aria-pressed',String(i.id===state.shield));
        b.disabled=state.shield===-1&&p.w>=E.capacity(state)&&pendingWrap===-1;
        b.replaceChildren(art(E.TYPES[i.type].key),el('span',itemName(i)+' · '+Math.floor(i.condition)+'%'),el('strong',t('wrap')));
        b.dataset.wrap=i.id;menu.append(b);
      }
    }
    menu.append(el('p',t('routeHint'),'small'));
    for(const i of goods){
      const n=draft.indexOf(i.id), b=button('load',()=>toggle(i));
      b.dataset.pick=i.id;b.disabled=n<0&&p.w+i.weight>E.capacity(state);
      b.setAttribute('aria-pressed',String(n>=0));
      const desc=el('div');
      desc.append(el('strong',(i.rare?'★ ':'')+itemName(i)),el('small',i.weight+' kg · '+t('quota')+' +'+E.worth(i)+' · '+Math.floor(i.condition)+'%'));
      b.replaceChildren(art(E.TYPES[i.type].key),desc,el('b',n>=0?String(n+1):'+'));
      if(n>=0&&state.shield===-1) {
        const row=el('div',undefined,'pick-pair');
        const wrap=button('wrap',()=>{pendingWrap=pendingWrap===i.id?-1:i.id;redraw(menu.scrollTop);});
        wrap.dataset.reserve=i.id;
        wrap.disabled=pendingWrap===-1&&p.w>=E.capacity(state);
        wrap.setAttribute('aria-pressed',String(pendingWrap===i.id));
        if(pendingWrap===i.id)wrap.textContent='✓ '+t('wrap');
        row.append(b,wrap);menu.append(row);
      } else menu.append(b);
    }
    menu.append(missions(state),el('p',t('brief'),'small'));
    body.append(pane,menu);
    const launch=button('go',()=>{resume();E.go(state,draft,quiet,pendingWrap);save();updateHUD();},true);
    launch.disabled=!draft.length&&E.atDock(state);
    actions.append(button('close',resume),launch);
  }
  function openPlan(){
    if(state.status!=='active')return;
    pendingWrap=state.reserve;draft=state.stops.filter(id=>id!==-1);quiet=state.stops.length?state.safeRoute:true;
    E.pause(state);save();showModal('planner');
  }
  function showModal(mode) {
    lureTarget=null;
    $('modal-layer').dataset.mode=mode;
    modalMode = mode; clearInput(); $('modal-layer').hidden = false;
    const body = $('modal-content'), actions = $('modal-actions'); body.replaceChildren(); actions.replaceChildren();
    $('modal-eyebrow').textContent=label(state);
    const paragraph = (key, cls) => body.append(el('p', t(key), cls));
    if (mode==='board') board(body,actions);
    else if (mode==='brief') briefing(body,actions);
    else if (mode==='planner') planner(body,actions);
    else if (mode === 'welcome' || mode === 'help') {
      $('modal-title').textContent = t('welcome');
      if (mode === 'welcome') {
        const cover = el('img', undefined, 'salvage-cover');
        cover.src = './cover-art-v2.webp';
        cover.alt = '';
        const panel=el('div',undefined,'overview'), copy=el('div');
        copy.append(el('p',t('intro')),el('p',t('finish')));
        panel.append(cover,copy);body.append(panel,missions(state),el('p',t('brief'),'small'));
        actions.append(button('board',()=>showModal('board')),button('start',resume,true));
      } else {
        const list=el('div',undefined,'guide-list');
        ['wagon','vase','crate','rover','clock'].forEach((icon,i)=>list.append(art(icon),el('p',t('guide'+(i+1)))));
        body.append(list,el('hr'));
        for(const key of ['routeHint','wrapHint','terrain','brief','keyHint'])paragraph(key,'small');
        if(!pastDaily())paragraph('saveInfo','small');
        actions.append(button('close',()=>state.status==='paused'?resume():mainModal(),true));
      }
      if(corrupted)body.prepend(el('p',t('corrupt'),'warning'));
      if(storageFailed)body.prepend(el('p',t('storageOff'),'warning'));
    } else if (mode === 'paused') {
      $('modal-title').textContent = t('paused'); review(body); paragraph('keyHint','small');
      if(state.mode!=='classic')paragraph('terrain','small');
      if(state.stops.length) body.append(button('cancelRun',()=>{state.stops=[];state.reserve=-1;save();showModal('paused');}));
      body.append(button('board',()=>showModal('board')));
      actions.append(button('retry', () => showModal('restart')), button('resume', resume, true));
    } else if (mode === 'restart') {
      $('modal-title').textContent = t('confirmRestart'); paragraph('restartBody');
      actions.append(button('cancel', () => showModal('paused')), button('retry', () => enter(E.restart(state),true), true));
    } else if (mode === 'lost') {
      $('modal-title').textContent = t('lost'); paragraph(state.reason); body.append(el('p', t('nightSummary', { value: state.delivered, quota: state.quota, time: formatTime(Math.round(state.elapsed)), warnings: state.warnings })));
      review(body);body.append(button('board',()=>showModal('board')));
      actions.append(button('help', () => showModal('helpLost')), button('retry', () => enter(E.restart(state),true), true));
    } else if (mode === 'helpLost') {
      $('modal-title').textContent = t('help'); paragraph('guide2'); paragraph('guide3'); paragraph('guide4'); actions.append(button('close', () => showModal('lost'), true));
    } else if (mode === 'intermission' || mode === 'complete') {
      $('modal-title').textContent = t(state.mode==='classic'?mode:'jobDone');
      if(state.mode!=='classic'){
        const r=E.results(state), b=best(state);
        const row=el('div',undefined,'celebrate');
        row.append(art('idle'),art('wagon'),el('b',stars(r.stars)));
        body.append(row,el('p',t('nightSummary',{value:state.delivered,quota:state.quota,time:formatTime(Math.round(state.elapsed)),warnings:state.warnings})));
        if(b)body.append(el('small',t('best')+' · '+stars(b.stars)+' · '+formatTime(b.time)));
        review(body);
        actions.append(button('board',()=>showModal('board')),button('retry',()=>enter(E.restart(state),true),true));
      } else {
      if (mode === 'complete') paragraph('completeBody');
      body.append(el('p', t('nightSummary', { value: state.delivered, quota: state.quota, time: formatTime(Math.round(state.elapsed)), warnings: state.warnings })));
      const ledger = el('div', undefined, 'ledger');
      for (const [label, value] of [['quota', state.quota], ['earned', state.lastPayout], ['bank', state.bank]]) {
        const d = el('div'); d.append(el('strong', value), el('small', label === 'earned' ? t('earned', { value: '' }).trim() : t(label))); ledger.append(d);
      } body.append(ledger);
      review(body);
      body.append(button('board',()=>showModal('board')));
      if (mode === 'intermission') {
        for (const key of E.gears) {
          const row = el('div', undefined, 'upgrade-row'), cost = E.cost(state, key), b = el('button', cost === null ? t('maxed') : t('buy', { cost }));
          b.disabled = cost === null || state.bank < cost;
          b.addEventListener('click', () => { if (E.buy(state, key)) { save(); showModal('intermission'); updateHUD(); } });
          row.append(el('strong', t(key) + ' ' + '●'.repeat(state.upgrades[key]) + '○'.repeat(2 - state.upgrades[key])), el('p', t(key + 'Desc')), b); body.append(row);
        }
        actions.append(button('next', () => enter(E.next(state),true),true));
      } else actions.append(button('new', () => enter(E.create((Date.now() ^ state.seed) >>> 0)), true));
      }
    }
    if(pastDaily() && ['help','paused','complete','lost'].includes(mode)) {
      body.prepend(el('p',state.seed+' · '+I.t('common.sessionOnly'),'small'));
    }
    body.scrollTop = 0;
    $('pause').disabled=mode!=='paused';
    requestAnimationFrame(() => actions.querySelector('button')?.focus({ preventScroll: true }));
  }
  function act(action) {
    if(state.status==='active'&&[E.interact,E.drop,E.extract].includes(action)&&state.stops.length) {
      state.stops=[]; state.route=[];state.reserve=-1;
    }
    action(state); save(); updateHUD(); synchronize(); }
  function pauseGame() {
    if (state.status === 'active') { E.pause(state); showModal('paused'); save(); }
    else if (state.status === 'paused') resume();
  }
  $('plan').addEventListener('click',openPlan);
  $('home').addEventListener('click',()=>{
    if(state.status!=='active')return;
    mapMode=false;lureTarget=null;E.go(state,[],true);updateHUD();save();
  });
  $('pause').addEventListener('click', pauseGame);
  $('help').addEventListener('click', () => {
    if (state.status === 'active') E.pause(state);
    showModal(state.status === 'lost' ? 'helpLost' : 'help'); save();
  });
  $('interact').addEventListener('click', () => act(E.interact));
  $('drop').addEventListener('click', () => act(E.drop));
  $('extract').addEventListener('click', () => act(E.extract));
  let lureTarget=null;
  function togglePulse(){
    if(state.status!=='active'||state.pulseCooldown||!state.pulse)return;
    if(!mapMode){act(E.pulse);return;}
    clearInput();
    lureTarget=lureTarget?null:E.cell(state.player.x,state.player.y);
    if(lureTarget)canvas.focus({preventScroll:true});
    updateHUD();
  }
  function throwLure(p){
    if(!E.lure(state,p.x,p.y)){notice('missLure');return;}
    lureTarget=null;updateHUD();save();synchronize();
  }
  $('pulse').addEventListener('click',togglePulse);
  $('brake').addEventListener('click', () => { if (state.status === 'active') { state.cautious = !state.cautious; save(); updateHUD(); } });
  $('map').addEventListener('click', () => { mapMode = !mapMode;lureTarget=null; updateHUD(); });
  document.querySelectorAll('[data-move]').forEach(b => {
    b.addEventListener('pointerdown', e => {
      if (state.status !== 'active') return;
      e.preventDefault(); b.setPointerCapture(e.pointerId);
      setPad(e.pointerId, b.dataset.move);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      b.addEventListener(name, e => setPad(e.pointerId));
    }
    b.addEventListener('keydown',e=>{
      if(state.status!=='active'||e.ctrlKey||e.altKey||e.metaKey||!['Enter','Space'].includes(e.code))return;
      e.preventDefault();
      if(!e.repeat)setPad(e.code,b.dataset.move);
    });
    b.addEventListener('keyup',e=>{if(['Enter','Space'].includes(e.code))setPad(e.code);});
    b.addEventListener('blur',()=>{for(const key of ['Enter','Space'])setPad(key);});
  });
  canvas.addEventListener('pointerdown', e => {
    if (state.status !== 'active') return;
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / camera.scale + camera.x, y = (e.clientY - r.top) / camera.scale + camera.y;
    const point={x,y};
    if(lureTarget){throwLure(point);return;}
    const pick=state.items.filter(i=>i.status==='loose').sort((a,b)=>E.distance(a,point)-E.distance(b,point))[0];
    const goal=pick&&E.distance(pick,point)<(mapMode?27:21)?pick:point;
    if(E.setTarget(state,goal.x,goal.y)) {mapMode=false;updateHUD();}
    else notice('blocked');
    canvas.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Tab' && !$('modal-layer').hidden) {
      const nodes = [$('modal-actions').querySelector('button'), ...$('modal-content').querySelectorAll('button:not(:disabled)'), ...$('modal-actions').querySelectorAll('button'), document.querySelector('.back')].filter(Boolean);
      const unique = [...new Set(nodes)], index = unique.indexOf(document.activeElement);
      e.preventDefault(); unique[(index + (e.shiftKey ? -1 : 1) + unique.length) % unique.length].focus(); return;
    }
    if(lureTarget){
      const offsets={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
      if(offsets[e.code]){
        e.preventDefault();
        const [dx,dy]=offsets[e.code];
        lureTarget.x=Math.max(1,Math.min(E.COLS-2,lureTarget.x+dx));
        lureTarget.y=Math.max(1,Math.min(E.ROWS-2,lureTarget.y+dy));return;
      }
      if(e.code==='Enter'&&e.target===canvas){e.preventDefault();if(!e.repeat)throwLure(E.center(lureTarget));return;}
      if(e.code==='Escape'){e.preventDefault();lureTarget=null;updateHUD();return;}
    }
    if (e.code === 'Escape') { e.preventDefault(); if (e.repeat) return; if(modalMode==='brief')showModal('board');else if(modalMode==='board'||modalMode==='restart'||modalMode==='helpLost'||modalMode==='help'&&state.status!=='paused')mainModal();else if(['paused','active'].includes(state.status))pauseGame(); return; }
    if (state.status !== 'active' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
        (e.code === 'Space' && e.target.closest?.('button,a'))) return;
    if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) { e.preventDefault(); pressed.add(e.code); }
    if (!e.repeat) {
      if (e.code === 'KeyR') openPlan();
      if (e.code === 'KeyE') act(E.interact);
      if (e.code === 'KeyQ') togglePulse();
      if (e.code === 'KeyX') act(E.extract);
      if (e.code === 'KeyM') { mapMode = !mapMode;lureTarget=null; updateHUD(); }
    }
  });
  document.addEventListener('keyup', e => pressed.delete(e.code));
  function suspend() {
    clearInput();
    if(E.pause(state)) showModal('paused');
    save();
  }
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  document.addEventListener('freeze',suspend);
  window.addEventListener('pagehide',suspend);
  function synchronize() {
    if (state.eventId !== lastEvent) {
      if(state.event) notice(state.event);
      if(['loaded','unloaded','bump','guardBump'].includes(state.event))
        flash={time:state.elapsed,item:state.event==='loaded'?E.cargo(state).at(-1):null,bad:['bump','guardBump'].includes(state.event)};
      lastEvent=state.eventId;
    }
    if (state.status !== lastStatus) {
      lastStatus = state.status;
      if (['lost', 'intermission', 'complete'].includes(state.status)) { save(); showModal(state.status); }
    }
  }
  let quotaAnnounced = false;
  function updateHUD() {
    document.title = t('title') + ' · Boopland';
    $('night-name').textContent = label(state);
    $('quota-value').textContent = `${state.delivered} / ${state.quota}`;
    $('quota-fill').style.width = Math.min(100, state.delivered / state.quota * 100) + '%';
    $('cargo-value').textContent = `${E.weight(state)}/${E.capacity(state)} kg`;
    $('noise-value').textContent = Math.round(state.noise) + '%';
    $('noise-value').style.color = state.noise > 35 ? '#a55e49' : '';
    $('safety-value').textContent = state.warnings + '/5';
    $('time-value').textContent = formatTime(Math.max(0, state.limit - state.elapsed));
    const danger=state.guards.some(g=>!g.stunned&&!g.cooldown&&E.distance(g,state.player)<150)&&!E.atDock(state);
    const info=$('location-label');
    info.classList.toggle('warning',danger);
    info.textContent=danger?t('danger'):state.stops.length?'→ '+(state.stops[0]===-1?t('home'):itemName(state.items[state.stops[0]]))+' · '+state.stops.length:E.atDock(state)?t('atDockLabel'):t('outDockLabel');
    $('home').disabled=E.atDock(state)&&!state.route.length;
    $('plan').textContent=t('plan')+' ★'+E.results(state).rare+'/2';
    $('pulse').classList.toggle('danger',danger);
    $('map').textContent = t(mapMode ? 'nearMap' : 'map');
    const load = E.cargo(state), item = E.nearby(state);
    $('interact').textContent = t(E.atDock(state) && load.length ? 'unload' : 'load');
    $('brake').textContent = t(state.cautious ? 'brakeOn' : 'brakeOff'); $('brake').classList.toggle('selected', state.cautious); $('brake').setAttribute('aria-pressed', String(state.cautious));
    $('pulse').setAttribute('aria-pressed',String(!!lureTarget));
    $('pulse').title=t(mapMode?'lureTip':'pulse');
    $('pulse').textContent = (lureTarget?'× ':'')+t(mapMode?'lure':'pulse') + ' ' + (state.pulseCooldown > 0 ? Math.ceil(state.pulseCooldown) + 's' : state.pulse);
    const active = state.status === 'active';
    $('pulse').disabled = !active || !state.pulse || state.pulseCooldown > 0;
    $('drop').disabled = !active || !load.length; $('brake').disabled = !active; $('interact').disabled = !active;
    $('extract').disabled = !active || !E.atDock(state) || state.delivered + load.reduce((n, i) => n + E.worth(i), 0) < state.quota;
    $('pause').textContent = t(state.status === 'paused' ? 'resume' : 'pause');
    $('pause').disabled = !active&&modalMode!=='paused';
    const preview = item || load.at(-1);
    $('item-card').classList.toggle('has-collectible', Boolean(preview));
    $('item-card').style.setProperty('--keepsake',preview ? 'url("salvage-' + collectibles[preview.type] + '.webp")' : 'none');
    $('item-card').textContent = item ? (item.rare?'★ ':'')+t('itemInfo', { name: t(E.TYPES[item.type].key), weight: item.weight, value: E.worth(item), condition: Math.floor(item.condition) }) : load.length ? t('cargoInfo', { count: load.length, value: load.reduce((n, i) => n + E.worth(i), 0) }) : state.trips.length?t('task'+state.night,{time:formatTime(E.results(state).time)}):t('shortHint');
    if(danger&&width<700)$('item-card').textContent='! '+t('danger')+' · '+t('pulse')+' '+state.pulse;
    if(lureTarget)$('item-card').textContent=t('lureTip');
    if (state.delivered >= state.quota && !quotaAnnounced && active) { notice('quotaReady'); quotaAnnounced = true; }
    if (state.delivered < state.quota) quotaAnnounced = false;
  }
  // Local illustrations sit above the cached floor and below the interaction cues.
  function rect(x, y, w, h, fill, stroke = '#6d7968', line = 1) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1); } }
  function line(points, color = '#63715f', lineWidth = 1.2) { ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
  function ellipse(x, y, rx, ry, fill, stroke) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
  const stock = Object.create(null);
  const collectibles = ['vase', 'radio', 'globe', 'lamp', 'books', 'clock'];
  const floor = document.createElement('canvas');
  let floorGrid, facing = 'idle', left = false;
  for (const key of [...collectibles, 'floor', 'rover', 'crate', 'idle', 'walk', 'north', 'south', 'wagon', 'drawer', 'trunk', 'grate']) {
    const image = new Image();
    stock[key] = image;
    image.onload = () => { floorGrid = null; schedule(); };
    image.src = key === 'floor' ? './floor.webp' : './salvage-' + key + '.webp';
  }

  window.BooplandLoader?.waitFor(Promise.all(Object.values(stock).map(img=>img.decode())));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let flash=null;
  function stamp(context, key, x, y, size, flip = false) {
    const image = stock[key];
    if (!image?.naturalWidth) return false;
    const scale = size / Math.max(image.naturalWidth, image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    context.save();
    context.translate(x, y);
    if (flip) context.scale(-1, 1);
    context.drawImage(image, -w / 2, -h / 2, w, h);
    context.restore();
    return true;
  }

  // Paint the fixed scenery once per floor. Moving objects stay at engine coordinates.
  function paintFloor() {
    floorGrid = state.grid;
    floor.width = E.COLS * E.TILE * 2;
    floor.height = E.ROWS * E.TILE * 2;
    const c = floor.getContext('2d');
    c.scale(2, 2);
    c.lineCap = c.lineJoin = 'round';
    const fill = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const stroke = (x, y, u, v, color, w = 1) => {
      c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.strokeStyle = color; c.lineWidth = w; c.stroke();
    };
    const width = E.COLS * E.TILE, height = E.ROWS * E.TILE;
    if (stock.floor.naturalWidth) {
      c.drawImage(stock.floor, 0, 0, width, height);
    }
    const timbers = ['#f3dbae', '#f9e6c2', '#efd4aa', '#f8e1ba', '#f3d8aa'];
    const panel = ['#607e79', '#617787', '#928058', '#57787b', '#82695c'][state.night];
    const walls = (x, y) => state.grid[y]?.[x] === 1;
    for (let y = 0; y < E.ROWS; y++) for (let x = 0; x < E.COLS; x++) {
      c.save();
      c.translate(x * E.TILE, y * E.TILE);
      const v = state.grid[y][x], seed = x * 53 + y * 17 + state.night * 29;
      const post = state.mode!=='classic'||x === 0 || x === E.COLS - 1 || y === 0 || y === E.ROWS - 1 ||
        state.partitions.xs.includes(x) || state.partitions.ys.includes(y);
      if (v === 1 && post) {
        // A continuous painted wall with a wooden sill. Openings remain clear.
        fill(0, 0, 48, 48, '#524b39');
        fill(0, 2, 48, 43, '#7c6144');
        fill(0, 1, 48, 37, panel);
        fill(0, 37, 48, 2, '#3f473a');
        fill(0, 39, 48, 1, '#e0bc7a');
        for (let i = 0; i < 48; i += 16) {
          stroke(i, 1, i, 36, '#41442f8c');
          stroke(i + 1, 2, i + 1, 34, '#fcf5c96b');
          stroke(i + 8, 8 + seed % 15, i + 7, 31, '#37442d29');
        }
        for (const edge of [0, 44]) if (!walls(x + (edge ? 1 : -1), y)) {
          fill(edge, 0, 4, 48, '#504938'); fill(edge + 1, 0, 2, 45, '#ceab73');
        }
        if (!walls(x, y - 1)) { fill(0, 0, 48, 2, '#564a38'); fill(1, 2, 46, 2, '#ffedbb'); }
        if (seed % 3 === 0) {
          fill(8, 14, 32, 11, '#4b5037ad'); fill(9, 13, 30, 9, '#ba965b');
          fill(12, 16, 3, 3, '#634f37'); fill(33, 16, 3, 3, '#634f37');
        }
      } else {
        if (stock.floor.naturalWidth) {
          fill(0,0,48,48,'#fff0d55c');
        } else {
          for (let i = 0; i < 2; i++) {
            const j = i * 24, seam = (x + y + i) % 3 === 0;
            fill(0, j, 48, 24, timbers[(Math.floor((x+y+i)/3)+y+i*2)%5]);
            fill(0, j, 48, 1, '#9d633e44'); fill(0, j+1, 48, 1, '#fff3d78a');
            if (seam) { fill(0, j, 1, 24, '#99552c40'); fill(4, j+5, 2, 2, '#966a4b63'); }
            const k = (seed * (i+1)) % 14;
            stroke(6+k,j+7,20+k,j+6,'#a3704238',.8);
            stroke(12+k,j+16,36+k,j+17,'#a3704235',.7);
            if ((seed+i)%4 === 0) stroke(9,j+20,25,j+19,'#fff4d1',1.4);
          }
        }
        if (walls(x, y-1)) fill(0,0,48,6,'#75452422');
        if (walls(x-1, y)) fill(0,0,4,48,'#75452418');
        if (v === 1) {
          fill(1,4,46,44,'#936e47'); stamp(c,['drawer','crate','trunk'][seed%3],24,23,48);
        } else if (v === 2) {
          c.beginPath(); c.moveTo(4,23); c.bezierCurveTo(2,11,21,5,30,13);
          c.bezierCurveTo(57,18,40,40,22,37); c.quadraticCurveTo(1,36,4,23);
          c.fillStyle = '#8dcad3c9'; c.fill(); c.strokeStyle = '#488791'; c.stroke();
          stroke(10,23,18,20,'#fffce7',2); stroke(24,31,33,30,'#f6ffff',1.5);
        } else if(v===4) {
          // Stitched felt with a herringbone edge.
          fill(1,1,46,46,'#88a68c');
          for(let j=0;j<3;j++)for(let k=0;k<4;k++) {
            const a=7+j*13,b=7+k*10;
            stroke(a,b,a+5,b+3,'#bcd1ab',1.4);stroke(a+5,b+3,a+9,b,'#54775b',1.2);
          }
          c.setLineDash([3,4]);c.strokeStyle='#f4e6bc';c.strokeRect(3,3,42,42);
        } else if(v===5) {
          fill(0,0,48,48,'#e2ad56');
          const vertical=state.grid[y-1]?.[x]===5||state.grid[y+1]?.[x]===5;
          if(vertical){c.translate(48,0);c.rotate(Math.PI/2);}
          for(const j of [1,43]){fill(0,j,48,4,'#986a3b');stroke(0,j,48,j,'#ffdf93',1.4);}
          for(const i of [3,15,27,39]){
            fill(i,6,7,36,'#f5cf7e');stroke(i,8,i,40,'#aa6f39',1.5);
            stroke(i+2,7,i+2,40,'#fce9ba',1.4);
          }
          for(const j of [13,26]){
            stroke(j,15,j+5,24,'#88501f',3);stroke(j+5,24,j,33,'#88501f',3);
          }
        } else if(v===6) {
          for(let j=0;j<48;j+=16){
            fill(0,j,48,16,'#d59a74');stroke(0,j,48,j,'#895637',2);
            stroke(2,j+3,42,j+2,'#efbe95',1.5);
            for(const u of [4,42])fill(u,j+7,2,3,'#774f37');
          }
          c.beginPath(); c.moveTo(32,0);c.lineTo(18,18);c.lineTo(29,17);c.lineTo(14,46);c.lineTo(23,21);c.lineTo(12,22);c.closePath();c.fillStyle='#774335';c.fill();
        } else if (v === 3) {
          fill(5,6,38,38,'#644931'); stamp(c,'grate',24,24,41);
        }
      }
      c.restore();
    }
    // Paint the warehouse lights once in world coordinates, behind movable objects.
    const {x,y} = state.dock;
    const dusk = c.createRadialGradient(x, y, 68, x, y, width*.72);
    dusk.addColorStop(0, '#ffdb7f19');
    dusk.addColorStop(.42, '#52577836');
    dusk.addColorStop(1, '#29345568');
    fill(0,0,width,height,dusk);
    for (const row of state.mode==='classic'?state.partitions.ys:[4,8,12]) {
      for (let col=3;col<E.COLS-2;col+=7) {
        if (!walls(col,row) || walls(col,row+1)) continue;
        const u=col*E.TILE+24, v=row*E.TILE+32;
        const pool=c.createRadialGradient(u,v,4,u,v,126);
        pool.addColorStop(0,'#ffdf88b5');
        pool.addColorStop(1,'#ffd27300');
        fill(u-126,v-126,252,252,pool);
        fill(u-12,v-10,24,8,'#56412b');
        fill(u-9,v-8,18,5,'#fff2b6');
      }
    }
    c.translate(x,y);
    c.beginPath(); c.roundRect(-61,-56,122,112,9); c.fillStyle='#b6ce93'; c.fill();
    c.strokeStyle='#49663c'; c.lineWidth=2.5; c.stroke();
    c.beginPath(); c.roundRect(-55,-50,110,100,5); c.setLineDash([6,4]);
    c.strokeStyle='#fff8cf'; c.lineWidth=2; c.stroke(); c.setLineDash([]);
    for (const k of [-1,0,1]) {
      stroke(k*22-6,29,k*22,35,'#54713d',4); stroke(k*22,35,k*22+6,29,'#54713d',4);
    }
    stroke(-37,41,37,41,'#54713d',3);
    for(const j of [-48,48])for(const k of [-42,42]){
      c.beginPath();c.arc(j,k,3,0,Math.PI*2);c.fillStyle='#617649';c.fill();
      stroke(j-1,k-1,j+1,k+1,'#f9e3a7');
    }
  }

  function object(item, x, y, size) {
    ellipse(x+1,y+size*.36,size*.39,size*.12,'#7547233b');
    if (!stamp(ctx,collectibles[item.type],x,y,size)) ellipse(x,y,9,9,'#cf803d','#60482e');
    if (item.condition < 90) line([[x-6,y-8],[x+1,y-1],[x-3,y+2],[x+4,y+8]],'#80382b',2);
  }

  function seal(x,y,r) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-.22);
    line([[-r*.55,0],[-r*.5,r*1.55],[0,r],[r*.54,r*1.55],[r*.5,0]],'#9e5134',3);
    ellipse(0,0,r,r,'#edba52','#925825');
    ctx.beginPath();
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5-Math.PI/2,d=r*(j%2?.36:.82);
      ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d);
    }
    ctx.fillStyle='#fff9cb';ctx.fill();ctx.restore();
  }
  function draw() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), bounds = canvas.getBoundingClientRect();
    if (bounds.width !== width || bounds.height !== height) { width = bounds.width; height = bounds.height; canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,width,height);
    rect(0,0,width,height,'#526563',null);
    const ww = E.COLS*E.TILE, wh=E.ROWS*E.TILE;
    const scale = mapMode ? Math.min(width/ww,height/wh) * .96 : Math.max(.78, Math.min(1.62, width/460, height/350));
    camera.scale=scale;
    camera.x=mapMode ? -(width/scale-ww)/2 : Math.min(Math.max(0,state.player.x-width/scale/2),Math.max(0,ww-width/scale));
    camera.y=mapMode ? -(height/scale-wh)/2 : Math.min(Math.max(0,state.player.y-height/scale/2),Math.max(0,wh-height/scale));
    if(!mapMode && width/scale>ww)camera.x=-(width/scale-ww)/2;
    if(!mapMode && height/scale>wh)camera.y=-(height/scale-wh)/2;
    ctx.save();ctx.scale(scale,scale);ctx.translate(-camera.x,-camera.y);
    if (floorGrid !== state.grid) paintFloor();
    ctx.drawImage(floor,0,0,ww,wh);
    const p = state.player, c = state.cart;
    if (state.route.length) {
      ctx.save();ctx.lineCap='round';
      line([[p.x,p.y],...state.route.map(pt=>[pt.x,pt.y])],'#fff4c8bd',6);
      ctx.setLineDash([6,6]); ctx.lineDashOffset=reduced.matches?0:-state.elapsed*19;
      line([[p.x,p.y],...state.route.map(pt=>[pt.x,pt.y])],'#456350',3); ctx.restore();
      const end = state.route.at(-1); ellipse(end.x,end.y,9,9,'#ffed96aa','#6d6338');
    }
    const nearby = E.nearby(state);
    for (const i of state.items) if (i.status === 'loose') {
      const highlight = nearby === i;
      if (highlight || mapMode) {
        ellipse(i.x,i.y,23,23,'#fff7bf','#ab692e');
        if (highlight) {
          ctx.save(); ctx.setLineDash([4,4]);
          ellipse(i.x,i.y,26,26,null,'#924826'); ctx.restore();
        }
      }
      if(i.rare)ellipse(i.x,i.y,22,22,'#ffe59acc','#ac722d');
      object(i, i.x, i.y, mapMode ? 42 : 40);
      if(i.rare)seal(i.x+14,i.y-16,mapMode?13:9);
      if(state.stops.includes(i.id)) {
        ellipse(i.x-17,i.y-16,10,10,'#435b40','#fff3cf');
        ctx.fillStyle='white';ctx.font='bold 14px Segoe UI';ctx.textAlign='center';
        ctx.fillText(state.stops.indexOf(i.id)+1,i.x-17,i.y-11);
      }
    }
    for (const g of state.guards) {
      const alert = g.alert > 0 && !g.stunned;
      if (!g.stunned) {
        ctx.save();ctx.setLineDash([5,6]);
        ellipse(g.x,g.y,65,65,alert?'#c8422222':'#a4512310',alert?'#b3482eb8':'#ae663c81');
        ctx.restore();
        const next=g.route[Math.min(g.route.length-1,2)];
        if(next)line([[g.x,g.y],...g.route.slice(0,3).map(p=>[p.x,p.y])],'#944b3388',2.4);
      }
      ellipse(g.x+2,g.y+17,18,6,'#6a472e44');
      ctx.save();
      if (g.stunned) ctx.globalAlpha = .62;
      if (!stamp(ctx,'rover',g.x,g.y-4,43)) rect(g.x-16,g.y-17,32,34,'#507570');
      ctx.restore();
      if (g.stunned || alert) {
        ellipse(g.x+16,g.y-25,10,10,g.stunned?'#37667a':'#b43923','#fff9dc');
        ctx.fillStyle='#fff9dc';ctx.textAlign='center';ctx.font='bold 15px Georgia';
        ctx.fillText(g.stunned?'z':'!',g.x+16,g.y-20);
      }
    }
    const moving = Math.hypot(p.vx,p.vy)>5;
    if (moving) {
      left = p.vx < 0;
      facing = Math.abs(p.vx) > Math.abs(p.vy) ? 'walk' : p.vy < 0 ? 'north' : 'south';
    }
    const loads = E.cargo(state);
    const dx = c.x-p.x, dy = c.y-p.y;
    // When the cart coasts under the porter, lift the illustration, never the hitbox.
    const lift = Math.max(0, 1 - Math.hypot(dx,dy)/41) * 22;
    line([[p.x,p.y],[c.x,c.y]],'#734c32',4);
    line([[p.x,p.y-1],[c.x,c.y-1]],'#f3bb67',1.5);
    ellipse(c.x,c.y+12,21,10,'#613f2d42');
    ctx.save();ctx.translate(c.x,c.y);
    if(!reduced.matches)ctx.rotate(Math.max(-.13,Math.min(.13,(p.vx-c.vx)/480)));
    ctx.translate(-c.x,-c.y);
    if (!stamp(ctx,'wagon',c.x,c.y,48)) rect(c.x-18,c.y-16,36,32,'#b88a52');
    loads.filter(i=>i!==flash?.item || reduced.matches || state.elapsed-flash.time>=.52).slice(0,4).forEach((i,n) => {
      const col = loads.length===1 ? 0 : (n%2)*16-8;
      const row = loads.length<=2 ? 0 : Math.floor(n/2)*14-7;
      object(i,c.x+col,c.y+row-3,loads.length===1?28:18);
    });
    if(state.shield!==-1) {
      line([[c.x-16,c.y-8],[c.x,c.y+1],[c.x+16,c.y-8]],'#36594b',4);
      line([[c.x-16,c.y-8],[c.x,c.y+1],[c.x+16,c.y-8]],'#add1bd',2);
      rect(c.x-3,c.y-2,6,6,'#f4d27b','#665231');
    }
    ctx.restore();
    ellipse(p.x,p.y+10-lift,14,5,'#73421d47');
    const stride = reduced.matches?0:moving ? Math.abs(Math.sin(state.elapsed*10))*3 : Math.sin(state.elapsed*3)*1.2;
    const pose = facing==='walk' && (!moving || Math.sin(state.elapsed*14)<0) ? 'idle' : facing;
    const elapsed=flash?state.elapsed-flash.time:1;
    const bend=!reduced.matches&&elapsed<.48?Math.sin(elapsed*Math.PI/.48):0;
    if (!stamp(ctx,pose,p.x,p.y-16-lift-stride+bend*6,59,left && (pose==='walk'||pose==='idle'))) ellipse(p.x,p.y,11,12,'#bf6a2d');
    if(flash&&elapsed>=0&&elapsed<.75&&!reduced.matches) {
      const f=elapsed/.75;
      ctx.save();ctx.globalAlpha=1-f*f;
      if(flash.item && elapsed<.52) {
        const a=flash.item;
        object(a,a.x+(c.x-a.x)*f,a.y+(c.y-a.y)*f-44*Math.sin(f*Math.PI),34-12*f);
      }
      for(let j=0;j<7;j++){
        const a=Math.PI*2*j/7,dist=18+26*f;
        const x=c.x+Math.cos(a)*dist,y=c.y+Math.sin(a)*dist;
        line([[x-2,y-3],[x+1,y+2]],flash.bad?'#aa4730':'#fff1a8',3);
      }
      ctx.restore();
    }
    if (state.effect > 0) ellipse(p.x,p.y,(1.1-state.effect)*240,(1.1-state.effect)*240,null,'#397988');
    if(mapMode&&lureTarget){
      const at=E.center(lureTarget),r=180+state.upgrades.tool*36;
      ctx.save();ctx.lineWidth=3;ctx.setLineDash([10,8]);
      for(const g of state.guards)if(!g.stunned)ellipse(g.x,g.y,r,r,'#c3692d17','#b55f30');
      ctx.setLineDash([]);ellipse(at.x,at.y,22,22,'#fce3a5ba','#6f4928');
      line([[at.x-13,at.y],[at.x+13,at.y]],'#6c4023',5);
      line([[at.x,at.y-13],[at.x,at.y+13]],'#6c4023',5);ctx.restore();
    }
    if (mapMode) ellipse(p.x,p.y,29,29,null,'#a33720');
    else line([[p.x-6,p.y-49-lift],[p.x,p.y-45-lift],[p.x+6,p.y-49-lift]],'#a54221',3);
    ctx.restore();

    // A quiet grain overlay, deterministic and stable while the camera moves.
    ctx.fillStyle='#596b4910';for(let y=7;y<height;y+=13)for(let x=(y%19);x<width;x+=21)ctx.fillRect(x,y,1,1);
  }
  let hudTime=0;
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled = false;
    const dt=previousTime?Math.min((now-previousTime)/1000,.05):0;previousTime=now;
    const x=pad.x+Number(pressed.has('KeyD')||pressed.has('ArrowRight'))-Number(pressed.has('KeyA')||pressed.has('ArrowLeft'));
    const y=pad.y+Number(pressed.has('KeyS')||pressed.has('ArrowDown'))-Number(pressed.has('KeyW')||pressed.has('ArrowUp'));
    E.tick(state,{x,y,brake:pressed.has('Space')},dt);synchronize();
    if(state.status==='active'&&now-hudTime>100){updateHUD();hudTime=now;}
    if(now-lastSave>3000&&state.status==='active'){save();lastSave=now;}
    if(noticeUntil && now>noticeUntil){noticeUntil=0;$('notice').classList.remove('visible');}
    if(state.status==='active'||floorGrid!==state.grid||Math.round(width)!==canvas.clientWidth||Math.round(height)!==canvas.clientHeight)draw();
    if (state.status === 'active') schedule();
  }
  window.BooplandDay?.onChange(()=>{
    if(modalMode==='board')showModal('board');
    else if(pastDaily() && ['paused','help'].includes(modalMode))showModal(modalMode);
    else if(modalMode==='brief' && selection?.mode==='daily') {
      const date=today();
      selection=E.dispatch(date%5,selection.gear,date);
      showModal('brief');
    }
  });
  window.addEventListener('boopland:languagechange',()=>{
    I.apply();updateHUD();
    if(noticeUntil&&$('notice').dataset.message)$('notice').textContent=t($('notice').dataset.message);
    if(modalMode)showModal(modalMode);document.querySelector('.move-pad').setAttribute('aria-label',t('move'));});
  new ResizeObserver(schedule).observe(canvas);
  document.querySelector('.move-pad').setAttribute('aria-label',t('move'));
  updateHUD();showModal(state.status==='ready'?'welcome':state.status==='paused'?'paused':state.status);schedule();
  // Read-only diagnostic snapshots allow tests to verify the UI without changing rules.
  window.SalvageGame=Object.freeze({ snapshot:()=>JSON.parse(E.serialize(state)), worldToScreen:(x,y)=>({x:(x-camera.x)*camera.scale,y:(y-camera.y)*camera.scale}), storageKey:KEY });
})();
