(function () {
  'use strict';
  const E = window.NightGuestbook, A = window.NightGuestbookArt, I = window.BooplandI18n;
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
  try { raw = localStorage.getItem(SAVE_KEY); } catch { storageWorking = false; }
  const restored = raw ? E.deserialize(raw) : null;
  let state = restored || E.create(initialSeed), modal = null, pendingPlan = 'balanced', noticeKey = raw && !restored ? 'saveCorrupt' : 'decisionNote';
  let errorNotice = false, lastFocus = null;
  function save() {
    try { localStorage.setItem(SAVE_KEY, E.serialize(state)); storageWorking = true; } catch { storageWorking = false; }
  }
  function commit(command) {
    const result = E.act(state, command);
    if (!result.ok) { noticeKey = errors[result.error] || 'invalidError'; errorNotice = true; render(); return false; }
    noticeKey = 'decisionNote'; errorNotice = false; save(); render(); return true;
  }
  function translatedValue(value) { return /^\d+$/.test(value) ? value : t(value); }
  function guestName(g) { return `${t('name'+g.name)} · ${String(g.number).padStart(2,'0')}`; }
  function render() {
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
      b.setAttribute('aria-label',`${t('guest',{n:g.number})}, ${t(g.role)}, ${visible.decision ? t(visible.decision === 'admit' ? 'decidedAdmit':'decidedLeave') : t('chooseGuest')}`);
      b.append(node('span',String(i+1).padStart(2,'0'),{class:'q-number'}));
      const detail = node('span',null,{class:'q-detail'});
      detail.append(node('span',t('name'+g.name),{class:'q-name'}),node('span',t(g.role),{class:'q-role'})); b.append(detail);
      if (visible.decision) b.append(node('span',visible.decision==='admit'?'✓':'↗',{class:'q-result','aria-hidden':'true'}));
      b.disabled = !['prepare','receiving'].includes(state.phase); $('queue').append(b);
    });
    const g = E.publicGuest(state,state.selected);
    $('scene').innerHTML = A.person(g);
    $('scene-caption').textContent = t('offer',{gift:t(giftKeys[g.role])});
    $('bed-drawing').innerHTML = Array.from({length:state.beds || 3},(_,i)=>A.bed(i<state.used)).join('');
    $('guest-name').textContent = guestName(g);
    $('guest-type').textContent = `${t(g.kind)} · ${t(g.role)}`;
    $('guest-stamp').innerHTML = A.seal(g.seal);
    const scroll = $('evidence').scrollTop;
    $('evidence').replaceChildren();
    const identity = node('div',null,{class:'identity-line'});
    identity.append(node('span',`${t('routeLabel')} · ${t(E.ROUTES[g.route])}`),node('span',g.ticket,{class:'ticket-number',title:t('serialLabel')}));
    $('evidence').append(identity);
    clue('sealLabel',t(g.seal),t('standard',{value:t(g.expected.seal)}));
    clue('traceLabel',t(g.trace),t('standard',{value:t(g.expected.trace)}));
    if (g.kind === 'neighbor' || g.word !== null) clue('wordLabel',g.word === null ? t('unread') : t('answer',{value:t(g.word)}),t('standard',{value:t(g.expected.word)}),true,g.word !== null);
    if (g.kind === 'traveler' || g.serial !== null) clue('serialLabel',g.serial === null ? t('unread') : t('registerAnswer',{value:g.serial}),`${t('serialLabel')} · ${g.ticket}`,true,g.serial !== null);
    $('evidence').append(button(t('reference')+' ↗',()=>openModal('guide'),'reference-link'));
    $('evidence').scrollTop = scroll;
    const playing = state.phase === 'receiving', done = !!g.decision;
    for (const method of ['ask','register']) {
      $(method).disabled = !playing || done || g.checked.includes(method) || state.checks < E.COSTS[method];
      $(method).classList.toggle('recommended',(g.kind==='neighbor' ? 'ask':'register') === method);
      $(method).textContent = `${g.checked.includes(method)?'✓ ':''}${t(method)}`;
    }
    $('admit').disabled = !playing || done || state.used >= state.beds;
    $('leave').disabled = !playing || done;
    $('admit').textContent = t(g.decision === 'admit' ? 'decidedAdmit' : 'admit');
    $('leave').textContent = t(g.decision === 'leave' ? 'decidedLeave' : 'leave');
    $('oil').disabled = !playing || state.borrowed || state.warmth <= 2;
    $('oil').title = t('oilNote');
    const allDecided = Object.keys(state.decisions).length === 5;
    const showAdvance = !playing || allDecided;
    for (const id of ['admit','leave','oil']) $(id).hidden = showAdvance;
    $('advance').hidden = !showAdvance;
    $('advance').textContent = t(state.phase === 'prepare' ? 'start' : playing ? 'settle' : 'openBook');
    $('notice').textContent = errorNotice || noticeKey === 'saveCorrupt' ? t(noticeKey) : t('remaining',{n:5-Object.keys(state.decisions).length})+' · '+t('checksHint');
    $('notice').className = errorNotice ? 'error' : '';
    $('save-state').textContent = t(storageWorking?'saved':'saveUnavailable');
    if (!storageWorking) $('notice').textContent = t('saveUnavailable');
  }
  function clue(label, value, reference, paid=false, checked=false) {
    const div = node('div',null,{class:`clue${paid?' paid':''}${checked?' checked':''}`});
    div.append(node('span',t(label),{class:'label'}),node('strong',value,{class:paid&&!checked?'not-yet':''}),node('small',reference));
    $('evidence').append(div);
  }
  function closeModal() { $('dialog').close(); modal = null; if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true}); }
  function openModal(kind) {
    if (!$('dialog').open) lastFocus = document.activeElement;
    modal = kind; renderModal();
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
    for(let i=1;i<=6;i++) list.append(node('li',t('rule'+i))); $('dialog-body').append(list);
    paragraph('resourceRule'); paragraph('oilNote');
    $('dialog-body').append(node('h3',t('giftTitle')));
    const gifts=node('div',null,{class:'gift-grid'});
    E.ROLES.forEach(role=>{const d=node('div'); d.append(node('strong',t(role)),node('span',t(giftKeys[role]))); gifts.append(d);});
    $('dialog-body').append(gifts);
  }
  function addPlans() {
    const preview=node('div',null,{class:'porch-preview'});
    state.guests.forEach(g=>preview.append(node('span',`${t('name'+g.name)} · ${t(g.role)}`)));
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
    report.records.forEach(record=>{
      const details=node('details',null,{class:'report-row'}), summary=node('summary');
      summary.append(node('strong',guestName(record)+' · '),node('span',t(record.human?'human':'echo'),{class:record.human?'human':'echo'}),node('span',' · '+t(record.role)+' · '+t(record.decision==='admit'?'admitted':'sentAway')));
      const list=node('ul');
      record.facts.forEach(fact=>{
        const li=node('li',`${fact.matches?'✓':'≠'} ${t(fact.key+'Label')}: ${translatedValue(fact.actual)} · ${t(fact.matches?'match':'mismatch')}`,{class:fact.matches?'':'bad'});
        li.append(node('small',t('standard',{value:translatedValue(fact.expected)}))); list.append(li);
      });
      details.append(summary,list); $('dialog-body').append(details);
    });
  }
  function startNight() { closeModal(); if(commit({type:'start',plan:pendingPlan})) $('guest-0').focus({preventScroll:true}); }
  function restart(same) {
    closeModal(); state=E.create(same?state.seed:freshSeed()); pendingPlan='balanced';noticeKey='decisionNote';errorNotice=false;save();render();openModal('prepare');
  }
  function renderModal() {
    $('dialog-body').replaceChildren(); $('dialog-footer').replaceChildren();
    $('dialog-kicker').textContent=t('subtitle');
    if(modal==='intro') {
      $('dialog-title').textContent=t('title'); paragraph('intro'); paragraph('story1',{},'story');
      paragraph('planStats',{...E.PLANS.balanced}); addRules(); addReference();
      modalButton('start',()=>{closeModal();openModal('prepare');},true,'modal-primary');
    } else if(modal==='resume') {
      $('dialog-title').textContent=t('resumeTitle'); paragraph('resumeText',{n:state.night,saved:state.saved});
      paragraph('seedLabel',{seed:state.seed},'seed');
      modalButton('continue',()=>{closeModal();if(state.phase==='prepare')openModal('prepare');else if(['review','ended'].includes(state.phase))openModal('report');},true,'modal-primary');
      modalButton('restart',()=>openModal('restart'));
    } else if(modal==='guide') {
      $('dialog-title').textContent=t('ruleTitle'); addReference(); addRules();
      modalButton('close',closeModal,true,'modal-primary');
    } else if(modal==='prepare') {
      $('dialog-title').textContent=t('prepareTitle',{n:state.night});
      paragraph('story'+state.night,{},'story'); paragraph(state.night%3===0?'coldNight':'mildNight',{},'weather');
      paragraph('prepareText'); addPlans();
      modalButton('start',startNight,true,'modal-primary');
    } else if(modal==='restart') {
      $('dialog-title').textContent=t('restartTitle'); paragraph('restartText'); paragraph('seedLabel',{seed:state.seed},'seed');
      modalButton('sameRoute',()=>restart(true),true,'modal-primary');modalButton('newRoute',()=>restart(false));modalButton('cancel',closeModal);
    } else if(modal==='report') {
      if(state.ending) {
        const key=state.ending[0].toUpperCase()+state.ending.slice(1);
        $('dialog-title').textContent=t('ending'+key);
        const img=node('img',null,{src:'./cover-art-v2.webp',alt:'',class:'ending-illustration'});$('dialog-body').append(img);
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
  $('help').addEventListener('click',()=>openModal('guide'));
  $('restart').addEventListener('click',()=>openModal('restart'));
  $('dialog-close').addEventListener('click',closeModal);
  $('dialog').addEventListener('cancel',event=>{event.preventDefault();closeModal();});
  for (const method of ['ask','register']) $(method).addEventListener('click',()=>commit({type:'inspect',index:state.selected,method}));
  for (const choice of ['admit','leave']) $(choice).addEventListener('click',()=>commit({type:'decide',index:state.selected,choice}));
  $('oil').addEventListener('click',()=>commit({type:'oil'}));
  $('advance').addEventListener('click',()=>{
    if(state.phase==='prepare')openModal('prepare');
    else if(state.phase==='receiving'){if(commit({type:'settle'}))openModal('report');}
    else openModal('report');
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(modal)renderModal();});
  window.addEventListener('pagehide',save);
  window.NightGuestbookUI=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify(state)),saveKey:SAVE_KEY});
  save(); render(); openModal(restored?'resume':'intro');
})();
