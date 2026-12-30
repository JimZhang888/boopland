(function () {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  const E = window.NightGuestbook, A = window.NightGuestbookArt, I = window.BooplandI18n;
  if (!E || !A || !I || !window.NightGuestbookLocales) return; // The shared loader owns retry.
  const SAVE_KEY = 'boopland-night-guestbook-v1';
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`night-guestbook.${key}`, values);
  const giftKeys = {woodworker:'giftWood',baker:'giftBread',lamplighter:'giftLamp',weaver:'giftWeave',gardener:'giftGarden',scribe:'giftScribe'};
  const errors = {budget:'budgetError',beds:'bedsError',warmth:'warmthError',decided:'decidedError',unfinished:'unfinishedError',phase:'phaseError',invalid:'invalidError'};
  function node(tag, text, attrs = {}) {
    const el = document.createElement(tag); if (text !== undefined && text !== null) el.textContent = text;
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  }
  function button(text, fn, className = '', id) {
    const el = node('button', text, {type:'button'}); el.className = className;
    if (id) el.id = id; el.addEventListener('click', fn); return el;
  }
  function freshSeed() { const a = new Uint32Array(1); if (window.crypto?.getRandomValues) { window.crypto.getRandomValues(a); return a[0]; } return Date.now() >>> 0; }
  const requestedSeed = new URL(location.href).searchParams.get('seed');
  const initialSeed = requestedSeed !== null && /^\d{1,10}$/.test(requestedSeed) && Number(requestedSeed) <= 0xffffffff ? Number(requestedSeed) : freshSeed();
  let raw = null, storageWorking = true;
  try { raw = localStore().getItem(SAVE_KEY); } catch { storageWorking = false; }
  const restored = raw ? E.deserialize(raw) : null;
  let state = restored || E.create(initialSeed), modal = null, pendingPlan = 'balanced', noticeKey = raw && !restored ? 'saveCorrupt' : 'decisionNote';
  let errorNotice = false, lastFocus = null, retry, retryMarks, retryAnswer, seedInput;
  const modern=()=>state.version===2;
  function save() {
    try { localStore().setItem(SAVE_KEY, E.serialize(state)); storageWorking = true; } catch { storageWorking = false; }
  }
  function commit(command) {
    const result = E.act(state, command);
    if (!result.ok) { noticeKey = errors[result.error] || 'invalidError'; errorNotice = true; render(); return false; }
    noticeKey = 'decisionNote'; errorNotice = false; save(); render(); return true;
  }
  function translatedValue(value) { return /^\d+$/.test(value) ? value : t(value); }
  function guestName(g) { return `${t('name'+g.name)} · ${String(g.number).padStart(2,'0')}`; }
  function render() {
    const active=document.activeElement?.id;
    document.title = t('title');
    $('night-number').textContent = t('night',{n:state.night});
    $('phase-status').textContent = t({prepare:'statusReady',receiving:'statusReceiving',review:'statusReview',ended:'statusEnded'}[state.phase]);
    $('warmth').textContent = state.warmth; $('warmth').className = state.warmth <= 4 ? 'low' : '';
    $('trust').textContent = state.trust; $('trust').className = state.trust <= 3 ? 'low' : '';
    $('beds').textContent = `${state.used}/${state.beds || '–'}`;
    $('checks').textContent = state.phase === 'prepare' ? `+${state.carry}` : state.checks;
    $('queue').replaceChildren();
    state.guests.forEach((g, i) => {
      const visible = E.publicGuest(state, i);
      const b = button('', () => { if(commit({type:'select',index:i})) $('evidence').scrollTop = 0; });
      b.id = `guest-${i}`; b.dataset.index = i; b.setAttribute('aria-current',String(state.selected === i));
      b.setAttribute('aria-label',`${guestName(g)}, ${g.lead?'✉ ':''}${t('guest',{n:g.number})}, ${t(g.role)}, ${visible.decision ? t(visible.decision === 'admit' ? 'decidedAdmit':'decidedLeave') : t('chooseGuest')}`);
      b.append(node('img',null,{class:'q-portrait',alt:'',src:'guest'+A.portrait(g)+'.webp'}));
      if(g.lead)b.append(node('span','✉',{class:'courier'}));
      if(visible.marks.length)b.append(node('span','≠'+visible.marks.length,{class:'q-mark'}));
      b.title=guestName(g)+' · '+t(g.role)+' · '+t(giftKeys[g.role]);
      const detail = node('span',null,{class:'q-detail'});
      detail.append(node('span',t('name'+g.name),{class:'q-name'}),node('span',t(g.role),{class:'q-role'})); b.append(detail);
      if (visible.decision) b.append(node('span',visible.decision==='admit'?'✓':'↗',{class:'q-result','aria-hidden':'true'}));
      b.disabled = !['prepare','receiving'].includes(state.phase); $('queue').append(b);
    });
    const g = E.publicGuest(state,state.selected);
    const sceneKey=state.version+'-'+state.seed+'-'+g.id;
    if($('scene').dataset.guest!==sceneKey) {
      $('scene').innerHTML=A.person(g);
      $('scene').dataset.guest=sceneKey;
    }
    $('scene').classList.toggle('stamped',!!g.decision);
    $('scene').dataset.stamp=g.decision?t(g.decision==='admit'?'decidedAdmit':'decidedLeave'):'';
    $('scene').classList.toggle('sent',g.decision==='leave');
    $('scene-caption').textContent = t('offer',{gift:t(giftKeys[g.role])});
    $('bed-drawing').innerHTML = Array.from({length:state.beds || 3},(_,i)=>A.bed(i<state.used)).join('');
    $('guest-name').textContent = guestName(g);
    $('guest-type').textContent = `${t(g.kind)} · ${t(g.role)}`;
    $('guest-stamp').innerHTML = A.seal(g.seal);
    const scroll=$('evidence').scrollTop;
    const playing=state.phase==='receiving', done=!!g.decision;
    const method=g.kind==='neighbor'?'ask':'register';
    $('evidence').replaceChildren();
    $('letter').hidden=!g.lead;
    $('letter').textContent='✉ '+(g.lead?t('letter'+state.night):'');
    $('letter').dataset.courier='✉ '+guestName(g)+' ↗';
    $('letter').title=t('journal');
    const identity=node('div',null,{class:'identity-line'});
    const link=button(t(E.ROUTES[g.route])+' ↗',()=>openModal('guide'),'reference-link','route-book');
    link.title=t('reference');
    identity.append(link,node('span',t('compare')),node('span',g.ticket,{class:'ticket-number',title:t('serialLabel')}));
    $('evidence').append(identity);
    function clue(key,actual,expected) {
      const marked=g.marks.includes(key);
      const line=button('',()=>toggleMark(key),'clue','clue-'+key);
      line.disabled=!playing||done||!actual||state.version===1;
      line.setAttribute('aria-pressed',marked);
      line.title=!actual?t('unread'):t(marked?'unmark':'mark');
      line.append(node('span',t(key+'Label'),{class:'label'}),
        node('strong',key==='serial'?g.ticket:actual||'···',{class:actual?'':'not-yet'}),node('span',key==='serial'&&!actual?'···':expected,{class:'standard'}));
      if(state.version===2)line.append(node('i',marked?'≠':actual?'○':'–',{'aria-hidden':true}));
      if(['word','serial'].includes(key))line.classList.add('paid',actual?'checked':'unread');
      $('evidence').append(line);
    }
    clue('seal',t(g.seal),t(g.expected.seal));
    clue('trace',t(g.trace),t(g.expected.trace));
    if(method==='ask')clue('word',g.word?t(g.word):null,t(g.expected.word));
    else clue('serial',g.serial?g.ticket:null,g.serial||g.ticket);
    if(g.relay) {
      const r=g.relay;
      const link=button('',()=>openModal('compare'),'clue relay','relay');
      link.setAttribute('aria-haspopup','dialog');
      link.append(node('span',t('relayLabel')+' ↗',{class:'label'}),node('strong',translatedValue(r.claim)),
        node('span',sourceIds(r),{class:'standard'}),node('i',g.marks.includes('relay')?'≠':'↗'));
      link.classList.toggle('marked',g.marks.includes('relay'));
      $('evidence').append(link);
    }
    if((method==='ask'&&g.serial)||(method==='register'&&g.word)) {
      const extra=method==='ask'?t('registerAnswer',{value:g.serial}):t('answer',{value:t(g.word)});
      $('evidence').append(node('p',t('extra')+' · '+extra,{class:'extra'}));
    }
    $('evidence').scrollTop=scroll;
    for (const method of ['ask','register']) {
      $(method).disabled = !playing || done || g.checked.includes(method) || state.checks < E.COSTS[method];
      $(method).classList.toggle('recommended',(g.kind==='neighbor' ? 'ask':'register') === method);
      $(method).textContent = `${g.checked.includes(method)?'✓ ':''}${t(method)}`;
    }
    const pair=$('pair');
    pair.hidden=!modern()||!playing;
    pair.disabled=!state.pair&&(!E.canPair(state,state.selected)||!state.guests.some((v,i)=>i!==state.selected&&E.canPair(state,i)));
    pair.textContent=t('duo');
    pair.title=t('pairTip');
    pair.classList.toggle('paired',!!state.pair);
    $('admit').disabled = !playing || done || state.used >= state.beds;
    $('leave').disabled = !playing || done;
    $('admit').textContent = t(g.decision === 'admit' ? 'decidedAdmit' : 'admit');
    $('leave').textContent = t(g.decision === 'leave' ? 'decidedLeave' : 'leave');
    $('oil').disabled = !playing || state.borrowed || state.warmth <= 2;
    $('oil').textContent=t('oilShort');
    $('oil').setAttribute('aria-label',t('oilNote'));
    $('oil').title = t('oilNote');
    $('ask').title=$('register').title='';
    $(method==='ask'?'register':'ask').title=t('extra');
    const allDecided = Object.keys(state.decisions).length === 5;
    const showAdvance = !playing || allDecided;
    for (const id of ['admit','leave','oil']) $(id).hidden = showAdvance;
    $('advance').hidden = !showAdvance;
    $('advance').textContent = t(state.phase === 'prepare' ? 'start' : playing ? 'settle' : 'openBook');
    $('notice').textContent = errorNotice || noticeKey === 'saveCorrupt' ? t(noticeKey) : t('remaining',{n:5-Object.keys(state.decisions).length})+' · '+(done ? t('chooseGuest') : modern() && g.checked.includes(method) ? t('shortcut') : t('checksHint'));
    if(playing&&!done&&!errorNotice&&state.checks<E.COSTS[method]&&!g.checked.includes(method))$('notice').textContent=t('budgetError');
    if(playing&&!done&&state.used>=state.beds)$('notice').textContent=t('bedsError');
    $('notice').className = errorNotice ? 'error' : '';
    $('save-state').textContent = t(storageWorking?'saved':'saveUnavailable');
    if (!storageWorking) $('notice').textContent = t('saveUnavailable');
    if(active && $(active) && !modal && !$(active).disabled)$(active).focus({preventScroll:true});
  }
  function toggleMark(key) {
    commit({type:'mark',index:state.selected,key});
    if(modal==='compare')closeModal();
    $(key==='relay'?'relay':'clue-'+key)?.focus({preventScroll:true});
  }
  function sourceIds(r) {return '#'+r.a+(r.b?(r.rule==='sum'?' + ':' ↔ ')+'#'+r.b:'');}
  const fieldName = r=>t((r.rule==='ticket'?'serial':r.rule)+'Label');
  function addSources(r) {
    if(!r)return;
    const box=node('div',null,{class:'sources'});
    box.append(node('strong',fieldName(r)+' · '+sourceIds(r)));
    [r.a,r.b].filter(Boolean).forEach(num=>{
      const n=Math.ceil(num/5);
      const entry=state.reports[n-1].records[(num-1)%5];
      const row=node('div'), icon=node('span',null,{class:'mini-seal','aria-hidden':'true'});
      icon.innerHTML=A.seal(entry.seal);
      row.append(icon,node('span',t('night',{n})+' · '+guestName(entry)),node('b',translatedValue(entry[r.b?'ticket':r.rule])));
      box.append(row);
    });
    $('dialog-body').append(box);
  }
  const pageCount=()=>t('pageCount',{n:state.pages,m:state.exact});
  function leadLine(n,lead,report) {
    const box=node('div',null,{class:'letter-line'});
    const img=node('img',null,{src:'./guest'+A.portrait(lead)+'.webp',alt:''});
    const note=node('div');
    note.append(node('b','✉ '+guestName(lead)),node('div',t('letter'+n)));
    if(report)note.append(node('strong',report.page?'✓ '+t('pageWon'):'× '+t('pageLost'),{class:report.page?'human':'echo'}));
    box.append(img,note);
    $('dialog-body').append(box);
  }
  function seedButton() {
    const b=button(t('challenge')+' ↗',()=>{seedInput=String(state.seed);openModal('challenge');},'text-button','seed-button');
    $('dialog-body').append(b);
  }
  function addChart() {
    const sheet=node('div',null,{class:'atlas-sheet'});
    sheet.innerHTML=A.chart(state.reports);
    $('dialog-body').append(sheet);
  }
  function renderJournal() {
    $('dialog-title').textContent=t('journal');
    paragraph('seedLabel',{seed:state.seed},'seed');
    if(state.version===2) {
      $('dialog-body').append(node('b',pageCount()));
      addChart();paragraph('goal');
      const lead=state.guests.find(g=>g.lead);
      leadLine(state.night,lead,state.reports[state.night-1]);
      paragraph('pageRule');
    }
    const misses=state.reports.flatMap(r=>r.records.filter(item=>isMiss(item)));
    $('dialog-body').append(node('h3',t('misses')+' · '+misses.length));
    if(!misses.length)paragraph('empty');
    const buttons=node('div',null,{class:'drills'});
    for(const rec of misses)buttons.append(button(guestName(rec),()=>{
      retry=rec; retryMarks=[]; retryAnswer=null; openModal('retry');
    },'retry-button'));
    $('dialog-body').append(buttons);
    [...state.reports].reverse().forEach(report=>{
      const sheet=node('details',null,{class:'history'});
      sheet.append(node('summary',t('night',{n:report.night})+' · '+t('reportTotals',report)));
      $('dialog-body').append(sheet);
      if(state.version===2) {
        leadLine(report.night,E.makeNight(state.seed,report.night).find(g=>g.lead),report);
        sheet.append($('dialog-body').lastChild);
      }
      report.records.forEach(record=>sheet.append(recordRow(record)));
    });
    modalButton('backDesk',closeModal,true,'modal-primary');
  }
  function isMiss(record) {
    return (!record.human && record.decision==='admit') || (state.version===2 && !record.exact);
  }
  function renderPractice() {
    $('dialog-title').textContent=t('misses')+' · '+guestName(retry);
    paragraph('retryRule');
    addSources(retry.relay);
    retry.facts.forEach(f=>{
      const row=button('',()=>{
        if(retryMarks.includes(f.key))retryMarks=retryMarks.filter(k=>k!==f.key);else retryMarks.push(f.key);
        retryAnswer=null;renderModal();$('retry-'+f.key).focus({preventScroll:true});
      },'clue','retry-'+f.key);
      row.setAttribute('aria-pressed',retryMarks.includes(f.key));
      row.append(node('span',t(f.key+'Label'),{class:'label'}),node('strong',translatedValue(f.actual)),
        node('span',f.key==='relay'?sourceIds(retry.relay):translatedValue(f.expected),{class:'standard'}),
        node('i',retryMarks.includes(f.key)?'≠':'○'));
      $('dialog-body').append(row);
    });
    if(retryAnswer!==null){
      const pass=retry.human===retryAnswer&&retry.facts.every(f=>retryMarks.includes(f.key)===!f.matches);
      const result=node('div',pass?'✓ '+t('match'):'× '+t('incorrect'),{role:'status',id:'practice-result',class:pass?'human':'echo'});
      $('dialog-body').append(result);
      if(pass){const row=recordRow(retry); row.open=true;$('dialog-body').append(row);}
      result.scrollIntoView({block:'nearest'});
      if(pass){modalButton('journal',()=>openModal('journal'),true,'modal-primary');return;}
    }
    for(const val of [true,false])modalButton(val?'human':'echo',()=>{retryAnswer=val;renderModal();},val,val?'modal-primary':'retry-echo');
  }
  function recordRow(record) {
    const details=node('details',null,{class:'report-row'}), summary=node('summary');
    const status=record.human?'human':'echo';
    summary.append(node('strong',(isMiss(record)?'✎ ':'')+(record.lead?'✉ ':'')+guestName(record)+' · '),
      node('span',t(status),{class:status}),node('span',' · '+t(record.role)+' · '+t(record.decision==='admit'?'admitted':'sentAway')));
    const list=node('ul');
    if(record.relay) {
      addSources(record.relay);details.append($('dialog-body').lastChild);
    }
    record.facts.forEach(f=>{
      const marked=record.marks.includes(f.key);
      const li=node('li',(f.matches?'✓ ':'≠ ')+t(f.key+'Label')+' · '+translatedValue(f.actual)+' / '+translatedValue(f.expected)+' · '+t(f.matches?'match':'mismatch'),{class:f.matches?'':'bad'});
      if(state.version===2)li.append(node('small',t('yours')+' '+(marked?'≠':'○')+
        (E.COSTS[f.method]&&!record.checked.includes(f.method)?' · '+t('unread'):'')));
      list.append(li);
    });
    details.prepend(summary); details.append(list);
    return details;
  }
  function closeModal() { $('dialog').close(); modal = null; if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true});else if(lastFocus?.id)$(lastFocus.id)?.focus({preventScroll:true}); }
  function openModal(kind) {
    if (!$('dialog').open) lastFocus = document.activeElement;
    modal = kind; $('dialog').dataset.kind=kind; renderModal();
    if (!$('dialog').open) $('dialog').showModal();
    $('dialog-body').scrollTop = 0;
    $('dialog-close').focus({preventScroll:true});
  }
  function modalButton(key, fn, primary=false, id) { $('dialog-footer').append(button(t(key),fn,primary?'primary':'',id)); }
  function paragraph(key, values, className) { const el = node('p',t(key,values)); if(className) el.className=className; $('dialog-body').append(el); return el; }
  function addReference() {
    $('dialog-body').append(node('h3',t('reference')));
    const table = node('table',null,{class:'rule-table'}), body = node('tbody');
    E.ROUTES.forEach((route,i)=>{
      const row=node('tr'), icon=node('td'), seal=node('span',null,{class:'mini-seal','aria-hidden':'true'});
      seal.innerHTML=A.seal(E.SEALS[i]); icon.append(seal);
      row.append(icon,node('td',t(route)),node('td',`${t(E.SEALS[i])} / ${t(E.TRACES[i])} / ${t(E.expectedWord(state.seed,state.night,i))}`));
      body.append(row);
    });
    table.append(body); $('dialog-body').append(table); paragraph('kindRule');
  }
  function addRules() {
    const list = node('ol',null,{class:'rule-list'});
    for(let i=1;i<=6;i++) list.append(node('li',t(i===3&&!modern()?'classic':'rule'+i))); $('dialog-body').append(list);
    if(modern()){paragraph('exactRule');paragraph('relayRule');paragraph('pageRule');paragraph('goal');}
    paragraph('resourceRule'); paragraph('oilNote');
    $('dialog-body').append(node('h3',t('giftTitle')));
    const gifts=node('div',null,{class:'gift-grid'});
    E.ROLES.forEach(role=>{const d=node('div'); d.append(node('strong',t(role)),node('span',t(giftKeys[role]))); gifts.append(d);});
    $('dialog-body').append(gifts);
  }
  function addPlans() {
    const preview=node('div',null,{class:'porch-preview'});
    state.guests.forEach(g=>{
      const label=node('span',(g.lead?'✉ ':'')+t('name'+g.name)+' · '+t(g.role));
      label.prepend(node('img',null,{src:'guest'+A.portrait(g)+'.webp',alt:''}));
      preview.append(label);
    });
    $('dialog-body').append(preview);
    const plans=node('div',null,{class:'plans'});
    Object.entries(E.PLANS).forEach(([key, plan])=>{
      const label=node('label',null,{class:'plan'}), input=node('input',null,{type:'radio',name:'plan',value:key});
      input.checked=key===pendingPlan; input.addEventListener('change',()=>pendingPlan=key);
      label.append(input,node('strong',t(key)),node('span',t('planStats',{beds:plan.beds,checks:plan.checks+state.carry,heat:plan.heat})));
      plans.append(label);
    });
    $('dialog-body').append(plans); paragraph('planNote');
  }
  function addReport() {
    const report=state.reports.at(-1); if(!report) return;
    const summary=node('div',null,{class:'report-summary'});
    summary.append(node('p',t('reportTotals',report)),node('p',t('reportWarmth',{before:report.before.warmth,after:report.after.warmth,gifts:report.gifts,cost:report.cost})),node('p',t('reportTrust',{before:report.before.trust,after:report.after.trust})),node('p',t('reportCarry',{n:report.carry})));
    $('dialog-body').append(summary); paragraph('reviewHint');
    if(modern()) {
      const status=node('div',(report.page?'✓ '+t('pageWon'):'× '+t('pageLost'))+' · '+pageCount(),{class:'page-status'});
      $('dialog-body').prepend(status);
      paragraph('exactRule');
    }
    report.records.forEach(record=>$('dialog-body').append(recordRow(record)));
    $('dialog-body').append(button(t('journal')+' ↗',()=>openModal('journal'),'text-button','review-journal'));
  }
  function enterBook() {
    // Opening the cover is read-only. Continue on the latest saved night.
    try {
      const current = localStore().getItem(SAVE_KEY);
      if (current !== raw) {
        state = (current && E.deserialize(current)) || E.create(initialSeed);
        render();
      }
    } catch { storageWorking = false; }
    closeModal();
    if (state.phase === 'prepare') openModal('prepare');
    else if (['review','ended'].includes(state.phase)) openModal('report');
  }
  function startNight() { closeModal(); if(commit({type:'start',plan:pendingPlan})) $('guest-0').focus({preventScroll:true}); }
  function restart(same,seed) {
    closeModal(); state=E.create(seed??(same?state.seed:freshSeed()),same?state.version:E.VERSION); pendingPlan='balanced';noticeKey='decisionNote';errorNotice=false;save();render();openModal('prepare');
  }
  function renderModal() {
    $('dialog-body').replaceChildren(); $('dialog-footer').replaceChildren();
    $('dialog-kicker').textContent=t('subtitle');
    if(modal==='duo'){
      $('dialog-title').textContent=t('duo')+' · '+t('night',{n:state.night});
      paragraph('pairTip');
      const sheet=$('dialog-body'), a=state.pair?.a??state.selected;
      for(const [i,g] of state.guests.entries()){
        if(state.pair&&i!==a&&i!==state.pair.b)continue;
        const b=button('',()=>{
          if(commit({type:'pair',a,b:i}))renderModal();
        },'pair-choice','pair-'+i);
        const img=node('img',null,{alt:'',src:'guest'+A.portrait(g)+'.webp'});
        b.append(img,node('b',guestName(g)),node('span',t(g.kind)));
        b.disabled=i===a||!E.canPair(state,i);
        b.classList.toggle('chosen',i===a||!!state.pair);
        sheet.append(b);
      }
      if(state.pair)paragraph('pairResult',{n:state.pair.errors},'story');
      modalButton('close',closeModal,true,'modal-primary');
    } else if(modal==='pause') {
      $('dialog-title').textContent=t('pause');paragraph('resumeText',{n:state.night,saved:state.saved});paragraph('seedLabel',{seed:state.seed});
      if(modern())$('dialog-body').append(node('strong',pageCount()));
      paragraph(storageWorking?'saved':'saveUnavailable');
      modalButton('continue',closeModal,true,'modal-primary');
    } else if(modal==='challenge') {
      $('dialog-title').textContent=t('challenge');paragraph('goal');paragraph('challengeText');
      const input=node('input',null,{inputmode:'numeric',id:'seed-input','aria-label':t('challenge'),autocomplete:'off',value:seedInput});
      $('dialog-body').append(input);
      modalButton('start',()=>restart(false,Number(seedInput)),true,'modal-primary');
      const sync=()=>{
        seedInput=input.value;
        const invalid=!/^\d{1,10}$/.test(seedInput)||Number(seedInput)>0xffffffff;
        $('modal-primary').disabled=invalid;input.setAttribute('aria-invalid',String(invalid));
      };
      input.addEventListener('input',sync);sync();
      modalButton('cancel',closeModal);
    } else if(modal==='journal') renderJournal();
    else if(modal==='retry') renderPractice();
    else if(modal==='compare') {
      const g=E.publicGuest(state,state.selected),r=g.relay;
      $('dialog-title').textContent=guestName(g)+' · '+t('relayLabel');
      const b=node('div',fieldName(r)+' · '+translatedValue(r.claim),{class:'story'});
      $('dialog-body').append(b);addSources(r);
      if(r.b){
        const helper=g.kind==='neighbor'?'register':'ask';
        if(g.checked.includes(helper)){
          const get=num=>state.reports[Math.ceil(num/5)-1].records[(num-1)%5];
          const a=get(r.a),b=get(r.b);
          const expr=r.rule==='sum'?a.ticket+' + '+b.ticket:Math.max(a.ticket,b.ticket)+' − '+Math.min(a.ticket,b.ticket);
          $('dialog-body').append(node('strong',expr+' = '+E.relayValue(r.rule,a,b),{id:'calculation'}));
        }else if(!g.decision && state.phase==='receiving'){
          const help=button(t(helper)+' · '+fieldName(r)+' = ?',()=>{
            if(commit({type:'inspect',index:state.selected,method:helper}))renderModal();
          },'text-button','calculate');
          help.disabled=state.checks<E.COSTS[helper];
          $('dialog-body').append(help);
        }
      }
      paragraph('relayRule');
      if(!g.decision && state.phase==='receiving')modalButton(g.marks.includes('relay')?'unmark':'mark',()=>toggleMark('relay'),true,'relay-mark');
      modalButton('backDesk',closeModal,false,'modal-primary');
    } else if(modal==='intro') {
      $('dialog-title').textContent=t('title');
      if(!storageWorking||noticeKey==='saveCorrupt')paragraph(storageWorking?'saveCorrupt':'saveUnavailable',{},'echo');
      const cover=node('img',null,{src:'cover-art-v2.webp',alt:'',class:'intro-cover'});
      $('dialog-body').append(cover);
      paragraph('intro');paragraph('rule1');paragraph('rule2');paragraph('rule3');paragraph('pageRule',{},'story');seedButton();
      modalButton('start',enterBook,true,'modal-primary');
    } else if(modal==='resume') {
      $('dialog-title').textContent=t('resumeTitle'); paragraph('resumeText',{n:state.night,saved:state.saved});
      paragraph('seedLabel',{seed:state.seed},'seed');
      if(!modern())paragraph('classic');
      modalButton('continue',enterBook,true,'modal-primary');
      modalButton('restart',()=>openModal('restart'));
    } else if(modal==='guide') {
      $('dialog-title').textContent=t('ruleTitle'); addReference(); addRules();
      modalButton('close',closeModal,true,'modal-primary');
    } else if(modal==='prepare') {
      $('dialog-title').textContent=t('prepareTitle',{n:state.night});
      if(modern()){
        leadLine(state.night,state.guests.find(g=>g.lead));
        if(state.night>1)paragraph(state.reports.at(-1).page?'pageWon':'pageLost',{},'previous');
      } else paragraph('story'+state.night,{},'story');
      paragraph(state.night%3===0?'coldNight':'mildNight',{},'weather');
      if(modern()&&state.night===2)paragraph('relayRule');
      paragraph('prepareText'); addPlans();
      if(state.night===1){paragraph('decisionNote');paragraph('rule5');}
      if(modern())paragraph('story'+state.night);
      modalButton('start',startNight,true,'modal-primary');
    } else if(modal==='restart') {
      $('dialog-title').textContent=t('restartTitle'); paragraph('restartText'); paragraph('seedLabel',{seed:state.seed},'seed');seedButton();
      modalButton('sameRoute',()=>restart(true),true,'modal-primary');modalButton('newRoute',()=>restart(false));modalButton('cancel',closeModal);
    } else if(modal==='report') {
      if(state.ending) {
        const key=state.ending[0].toUpperCase()+state.ending.slice(1);
        $('dialog-title').textContent=t('ending'+key);
        if(modern())addChart();
        else $('dialog-body').append(node('img',null,{src:'./cover-art-v2.webp',alt:'',class:'ending-illustration'}));
        paragraph(state.ending+'Text'); paragraph('endingStats',{n:state.reports.length,saved:state.saved,mistakes:state.mistakes});
        addReport();paragraph('seedLabel',{seed:state.seed},'seed');
        modalButton('sameRoute',()=>restart(true),true,'modal-primary');modalButton('newRoute',()=>restart(false));
      } else {
        $('dialog-title').textContent=t('reportTitle',{n:state.night}); addReport();
        modalButton('next',()=>{closeModal();if(commit({type:'next'})){pendingPlan='balanced';openModal('prepare');}},true,'modal-primary');
        modalButton('backDesk',closeModal);
      }
    }
    const back=node('a','↶',{href:I.withLanguage('../../games.html'),'aria-label':I.t('common.back'),title:I.t('common.back')});
    $('dialog-footer').append(back);
  }
  $('pause').addEventListener('click',()=>openModal('pause'));
  $('letter').addEventListener('click',()=>openModal('journal'));
  $('journal').addEventListener('click',()=>openModal('journal'));
  document.addEventListener('keydown',event=>{
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
    if(event.key==='Escape' && !modal && state.phase==='receiving'){event.preventDefault();openModal('pause');}
  });
  $('help').addEventListener('click',()=>openModal('guide'));
  $('restart').addEventListener('click',()=>openModal('restart'));
  $('dialog-close').addEventListener('click',closeModal);
  $('dialog').addEventListener('cancel',event=>{event.preventDefault();closeModal();});
  for (const method of ['ask','register']) $(method).addEventListener('click',()=>commit({type:'inspect',index:state.selected,method}));
  for (const choice of ['admit','leave']) $(choice).addEventListener('click',()=>commit({type:'decide',index:state.selected,choice}));
  $('pair').addEventListener('click',()=>openModal('duo'));
  $('oil').addEventListener('click',()=>commit({type:'oil'}));
  $('advance').addEventListener('click',()=>{
    if(state.phase==='prepare')openModal('prepare');
    else if(state.phase==='receiving'){if(commit({type:'settle'}))openModal('report');}
    else openModal('report');
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(modal)renderModal();});
  // Each decision saves immediately. Leaving an old tab must not replay it.
  window.NightGuestbookUI=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify(state)),saveKey:SAVE_KEY});
  render(); openModal(restored?'resume':'intro');
})();
