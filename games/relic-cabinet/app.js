(function () {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  // A failed dependency already belongs to the shared loader's retry screen.
  if (!window.RelicShiftUI || !window.BooplandI18n || !window.RelicEngine ||
      !window.RelicData || !window.RelicArt || !window.NightShift || !window.RelicLocales) return;
  const D = RelicData, E = RelicEngine, A = RelicArt, I = BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('relic.' + key, values);
  const T = (key,values) => I.t('shift.'+key,values);
  const KEY = 'boopland-relic-cabinet-v1';
  let raw = null, storageOK = true;
  try { raw = localStore().getItem(KEY); } catch { storageOK = false; }
  const loaded = E.restore(raw);
  let state = loaded.state, chapter = D.cases[state.index]?.family ?? 0, pane = 'desk', modalType = '', modalData = null;
  const escaped = text => String(text).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const text = (key, values) => escaped(t(key, values));
  const listText = list => list.map(tool => t(tool)).join(' · ');
  function value(key, val) {
    if (key === 'mass') return t('units', { n: val });
    return t(key + (key === 'mark' ? D.marks : key === 'glow' ? D.glows : D.tones).indexOf(val));
  }
  function requirement(req, resolved = false) {
    const label = t(req.key);
    if (req.ref !== undefined && !resolved) return t(req.op === 'lt' ? 'refLt' : req.op === 'gt' ? 'refGt' : 'refEq', { n: req.ref + 1, label });
    const result = E.expected(req, state.records);
    if (req.op !== 'eq') {
      return t(req.op === 'lt' ? 'refLt' : 'refGt', { n: req.ref + 1 }) + ' (' + value(req.key, result) + ')';
    }
    return t('eq', { label, value: value(req.key, result) });
  }
  // A new day or note can have been recorded while this tab was in the night shift.
  function refreshStory(notesOnly = false) {
    if (!storageOK) return;
    try {
      const saved = localStore().getItem(KEY);
      if (saved === raw) return;
      const latest = saved ? E.restore(saved) : {state:E.create()};
      if (latest.recovered) return;
      if (notesOnly) { state.notes = latest.state.notes; return; }
      raw = saved; state = latest.state; chapter = D.cases[state.index]?.family ?? 0;
      render();
    } catch { storageOK = false; }
  }
  function save(source) {
    try {
      // Inspecting a night delivery must not replay an older day case, or vice versa.
      if (source === 'night') shift.save();
      else {
        const text = E.serialize(state);
        localStore().setItem(KEY, text); raw = text;
        if (localStore().getItem('boopland-relic-night-v1-active') === '1') shift.save(false);
      }
      storageOK = true;
    } catch { storageOK = false; }
    $('save-status').textContent = t(storageOK ? 'autoSave' : 'saveUnavailable');
  }
  function dispatch(action) {
    if (action.type !== 'restart') refreshStory(true);
    state = E.act(state, action);
    if (action.type === 'retry') {
      chapter = D.cases[state.index].family;
      $('entries').scrollTop = 0;
      document.querySelector('.request-scroll').scrollTop = 0;
    }
    save(); render();
  }
  function setPane(next) {
    pane = next; document.querySelector('.workspace').dataset.active = next;
    document.querySelectorAll('[data-pane]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.pane === next)));
  }
  const icons = {
    lens:'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 8"/>',
    scale:'<path d="M12 3v20M5 23h14M2 7l20 1M5 7l-4 10h8Zm14 1-4 10h8Z"/>',
    lamp:'<path d="m6 11 3-9h7l3 9ZM12 11v11M6 23h12m-14-9-3 3m20-3 3 3"/>',
    fork:'<path d="M5 2v9q0 8 7 8t7-8V2M12 19v6"/>'
  };
  function icon(tool) { return `<svg viewBox="-2 0 28 28" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[tool]}</g></svg>`; }
  function observed(item, tool) { return state.observations[item.id]?.includes(tool); }
  function renderTools(item) {
    $('tools').innerHTML = D.tools.map(tool => `<button type="button" data-tool="${tool}" data-used="${!!observed(item, tool)}" aria-pressed="${state.activeTool === tool}" aria-label="${text(tool)}">${icon(tool)}<span>${text(tool)}</span></button>`).join('');
    $('readings').innerHTML = D.tools.map(tool => {
      const key = D.property[tool];
      const result = observed(item, tool) ? value(key, item[key]) : t('emptyRead');
      return `<div class="reading" aria-label="${text('eq',{label:t(key),value:result})}">${icon(tool)}<span class="label">${text(key)}</span><strong>${observed(item, tool) ? escaped(result) : '—'}</strong></div>`;
    }).join('');
    $('readings').setAttribute('aria-label', t('readings'));
    let visual = '';
    if (state.activeTool === 'lens') visual = `<div class="lens">${A.glyph(item.mark)}</div>`;
    if (state.activeTool === 'scale') visual = `<svg class="scale-visual" viewBox="0 0 130 100" aria-hidden="true"><g stroke="#5c6f57" fill="#e7dfc2" stroke-width="2"><path d="M60 10v75m-22 2h45M16 25h88M24 25 7 58h34Zm70 0L77 58h34Z"/><circle cx="60" cy="13" r="7"/><path d="m60 13 ${item.mass / 8 - 10} -6"/><rect x="30" y="83" width="65" height="16" rx="3"/></g><text x="62" y="95" text-anchor="middle" fill="#424c40" font-size="12">${item.mass} g</text></svg>`;
    if (state.activeTool === 'lamp') visual = `<div class="light-visual lamp-halo" style="background:${{amber:'#d9b66b',blue:'#92b8d0',green:'#95b798',none:'#8f9587'}[item.glow]}44"></div>`;
    if (state.activeTool === 'fork') {
      const wave = item.tone === 'silence' ? 'M0 30h90' : item.tone === 'tick' ? 'M0 30h10l3-21 5 42 3-21h25l3-21 5 42 3-21h33' : item.tone === 'bell' ? 'M0 30q6-40 12 0t12 0 12 0 12 0 12 0 12 0 12 0' : 'M0 30q12-20 24 0t24 0 24 0';
      visual = `<svg class="tone-visual" viewBox="0 0 90 60" aria-hidden="true"><path d="${wave}" stroke="#6b8061" stroke-width="2" fill="none"/></svg>`;
    }
    $('tool-visual').innerHTML = visual;
  }
  function feedbackText() {
    const f = state.feedback; if (!f) return t('required', { tools: listText(D.cases[Math.min(state.index,23)].tools) });
    if (f.kind === 'observation') { const i = D.items[f.item], key = D.property[f.tool]; return t('observationText', { label: t(key), value: value(key, i[key]) }); }
    if (f.kind === 'identified') return t('known', { name: t('item' + state.identities[f.item]) });
    if (f.kind === 'missing') return t('missing', { tools: listText(f.tools) });
    if (f.kind === 'unidentified') return t('unidentified');
    if (f.kind === 'identity') return t('identityError');
    if (f.kind === 'success') return t('receipt', { name: t('item' + f.item) });
    if (f.kind === 'wrong') return t('wrong', { reasons: f.failed.map(n => n === 'family' ? t('familyMismatch', { effect: t('purpose' + D.cases[state.index].family) }) : requirement(D.cases[state.index].requirements[n])).join(' · ') });
    return '';
  }
  function renderAtlas() {
    const oldScroll = $('entries').scrollTop;
    $('chapter').innerHTML = Array.from({ length:6 }, (_, i) => `<option value="${i}" ${chapter === i ? 'selected' : ''}>${text('family' + i)}</option>`).join('');
    $('entries').innerHTML = D.items.filter(i => i.family === chapter).map(item => `<article class="entry" data-entry="${item.id}"><div class="entry-title">${A.item(item.id)}<div><h3>${text('item' + item.id)}</h3><p class="purpose">${text('guideEffect', { effect:t('purpose' + item.family) })}</p></div></div><div class="entry-attributes">${['mark','mass','glow','tone'].map(key => {
      const known=state.observations[state.selected]?.includes(D.tools.find(tool=>D.property[tool]===key));
      const sym=known?(D.items[state.selected][key]===item[key]?'✓':'×'):'';
      return `<span data-mark="${sym}">${sym} ${text('eq', { label:t(key), value:value(key,item[key]) })}</span>`;
    }).join('')}</div><button data-identify="${item.id}" class="${state.identities[state.selected] === item.id ? 'recorded' : ''}" ${state.status !== 'playing' ? 'disabled' : ''}>${text('guideUse')}</button></article>`).join('');
    $('entries').scrollTop = oldScroll;
  }
  function check(item,req) {
    const known=observed(item,D.tools.find(tool=>D.property[tool]===req.key));
    return !known?'?':E.meets(item,req,state.records)?'✓':'×';
  }
  function proof(item,c) {
    return '<div class="proof">'+c.requirements.map(req=>{
      const symbol=check(item,req);
      return `<div data-mark="${symbol}"><b>${symbol}</b> ${escaped(requirement(req))} ${req.ref!==undefined?' · '+escaped(value(req.key,E.expected(req,state.records))):''}
        ${symbol!=='?'?' ← '+escaped(value(req.key,item[req.key])):''}</div>`;
    }).join('')+'</div>';
  }
  function journal() {
    const c=D.cases[Math.min(state.index,23)];
    return '<p>'+text('requestTemplate',{role:t('role'+c.id%6),effect:t('purpose'+c.family)})+'</p>'+
      proof(D.items[state.selected??state.records.at(-1).item],c)+
      '<div class="evidence-table"><div><span></span>'+D.tools.map(tool=>icon(tool)).join('')+'</div>'+
      E.tray(state.seed,c.id).map((id,slot)=>{
        const item=D.items[id];
        return `<button data-pick="${id}" aria-pressed="${id===state.selected}" ${state.status!=='playing'?'disabled':''}><span>${String.fromCharCode(65+slot)}${A.item(id)}</span>${D.tools.map(tool=>{
          const key=D.property[tool], req=c.requirements.find(r=>r.key===key), mark=req?check(item,req):'';
          return `<span data-mark="${mark}">${observed(item,tool)?escaped(value(key,item[key]))+' '+mark:'—'}</span>`;
        }).join('')}</button>`;
      }).join('')+'</div>';
  }
  const shift=RelicShiftUI({$,t,T,icon,value,escaped,show,closeModal,save,render,actionButton,refreshStory,storage:()=>storageOK});
  function render() {
    document.title = t('title');
    $('mode').textContent=shift.active?T('story'):T('night');
    document.querySelector('.game-shell').classList.toggle('on-shift',shift.active);
    $('night-board').hidden=!shift.active;
    if(shift.active) { shift.paint(); return; }
    const c = D.cases[Math.min(state.index,23)], selected = D.items[state.selected ?? state.records.at(-1)?.item ?? 0];
    $('day').textContent = t('day', {n:c.day}); $('case-number').textContent = `${Math.min(state.index+1,24)} / 24`;
    $('trust').textContent = t('trust', {n:state.trust}); $('trust').style.color = state.trust < 3 ? '#894c3d' : '';
    $('progress').style.width = (state.records.length / 24 * 100) + '%';
    $('portrait').innerHTML = A.portrait(c.id % 6,state.status==='receipt'?'good':['identity','wrong'].includes(state.feedback?.kind)?'bad':'idle'); $('visitor').textContent = t('role' + c.id % 6);
    $('voice').textContent=T('voice'+c.id);
    $('case-title').textContent = t('case' + c.id); $('request-text').textContent = t('requestTemplate', { role:t('role' + c.id % 6), effect:t('purpose' + c.family) });
    $('requirements').innerHTML = c.requirements.map(req => `<li><b data-mark="${check(selected,req)}">${check(selected,req)}</b>${escaped(requirement(req))}</li>`).join('');
    $('required-tools').textContent = t('required', {tools:listText(c.tools)});
    $('desk-case').textContent = t('caseNumber', {n:Math.min(state.index+1,24)});
    const tray = E.tray(state.seed, Math.min(state.index,23));
    $('tray').innerHTML = tray.map((id, slot) => `<button data-item="${id}" aria-label="${text('selectItem', {n:slot+1})}" aria-pressed="${id === selected.id}" ${state.status !== 'playing' ? 'disabled' : ''}>${A.item(id)}<span class="slot">${String.fromCharCode(65+slot)}</span>${state.observations[id]?.length ? '<span class="observed">✓</span>' : ''}</button>`).join('');
    $('stage-object').innerHTML = A.item(selected.id); $('slot-tag').innerHTML = String.fromCharCode(65 + Math.max(0,tray.indexOf(selected.id)))+' '+A.crest(selected.family)+text('family'+selected.family);
    renderTools(selected);
    $('identity').textContent = state.identities[selected.id] === undefined ? t('noIdentification') : t('known', { name:t('item'+state.identities[selected.id]) });
    $('open-atlas').setAttribute('aria-label', t('unidentified'));
    $('feedback').textContent = feedbackText(); $('feedback').classList.toggle('error', ['wrong','identity'].includes(state.feedback?.kind));
    const submitKey = state.status === 'receipt' ? (state.index % 4 === 3 && state.index < 23 ? 'nextDay' : 'next') : state.status === 'lost' ? 'retry' : state.status === 'ending' || state.status === 'won' ? 'endingTitle' : 'submit';
    $('submit').textContent = t(submitKey); $('submit').removeAttribute('data-i18n');
    $('hint').disabled = $('balance').disabled = state.status !== 'playing';
    $('save-status').textContent = t(storageOK ? 'autoSave' : 'saveUnavailable');
    renderAtlas(); setPane(pane);
    document.querySelector('.tabs').setAttribute('aria-label', t('title'));
  }
  function closeModal() { $('modal').close(); modalType = ''; modalData = null; }
  function actionButton(label, fn, primary = false, literal = false) {
    const b = document.createElement('button'); b.textContent = literal?label:t(label); if (primary) b.className = 'primary'; b.addEventListener('click', fn); $('modal-actions').append(b); return b;
  }
  function openBalance(){
    show('balance',{ids:[],weights:[0,0,0]});
  }
  function weighPanel(data){
    const {ids,weights}=data,slots=E.tray(state.seed,state.index);
    const letter=id=>'ABCDEF'[slots.indexOf(id)];
    const sums=E.pairSums(state,ids);
    const pieces=slots.map(id=>`<button data-weigh="${id}" aria-pressed="${ids.includes(id)}" ${data.done||ids.length===3&&!ids.includes(id)?'disabled':''}>
      ${A.item(id)}${letter(id)}${observed(D.items[id],'scale')?' ✓':''}</button>`).join('');
    let html='<p>'+text('weighRule')+'</p><div class="balance-grid">'+pieces+'</div>';
    actionButton('resume',closeModal);
    if(sums){
      const rows=ids.map((id,i)=>{
        const sum=weights[i]+weights[(i+1)%3];
        const mark=data.checked?(sum===sums[i]?'✓':'×'):'';
        return `<b>${letter(id)} + ${letter(ids[(i+1)%3])} = ${sums[i]} ${mark}</b>`;
      });
      const inputs=ids.map((id,i)=>`<label>${letter(id)}
        <select data-weight="${i}" ${data.done?'disabled':''}>${[0,40,90,160].map(n=>
          `<option value="${n}" ${weights[i]===n?'selected':''}>${n||'?'}</option>`).join('')}</select></label>`);
      html+='<div class="balance-sums">'+rows.join('')+'</div><div class="balance-grid">'+inputs.join('')+'</div>';
      if(data.done)html+='<p>✓ '+text('readings')+' · '+text('scale')+' × 3</p>';
      else actionButton('scale',()=>{
        data.checked=true;
        data.done=sums.every((n,i)=>n===weights[i]+weights[(i+1)%3]);
        if(data.done)dispatch({type:'balance',ids,weights});
        show('balance',data);
      },true).id='weigh-submit';
    }
    return html;
  }
  function show(type, data) {
    modalType = type; modalData = data; $('modal-content').innerHTML = ''; $('modal-actions').replaceChildren();
    $('modal-x').hidden = false;
    let title = '', body = '';
    if (type.startsWith('shift-')) {
      ({title,body}=shift.dialog(type,data));
    } else if(type==='pause') {
      title=T('pause');body='<div class="ending-art">'+A.item(26)+'</div><p>'+escaped(t(storageOK?'autoSave':'saveUnavailable'))+'</p>';
      actionButton('resume',closeModal,true);
    } else if(type==='balance') {
      title=t('balance');body=weighPanel(data);
    } else if(type==='book') {
      title=T('journal');body=journal();
      if(state.status==='playing')actionButton('balance',openBalance);
      actionButton('log',()=>show('archive'));actionButton('resume',closeModal,true);
    } else if (type === 'help' || type === 'welcome') {
      title = t(type === 'welcome' ? 'welcome' : 'help');
      body = `<img class="welcome-art" src="./cover-art-v2.webp" alt=""><div>${Array.from({length:5}, (_,i) => `<div class="help-step"><span class="step-number" aria-hidden="true">${i+1}</span><p>${text('help'+i)}</p></div>`).join('')}</div>`;
      if(type==='welcome') {
        body=`<div class="greeting"><img alt="" src="./cover-art-v2.webp"><div><h3>${text('subtitle')}</h3><p>${escaped(T('steps'))}</p><p class="small">${escaped(T('offer'))}</p></div></div><details><summary>${text('help')}</summary>${body.slice(body.indexOf('<div>'))}</details>`;
        actionButton(T('night'),()=>{setPane('request');shift.enter();},false,true).id='welcome-night';
      }
      if (loaded.recovered && type === 'welcome') body = `<p>${text('recovered')}</p>` + body;
      actionButton(type === 'welcome' ? 'begin' : 'resume', () => { closeModal(); if (type === 'welcome') { refreshStory(); if (!raw) save(); setPane('request'); show(state.status === 'playing' ? 'day' : state.status); } }, true);
    } else if (type === 'day') {
      const n = Math.min(6, Math.floor(state.index/4)+1); title = t('day',{n});
      body = `<img class="welcome-art" src="./curio-${n === 6 ? 26 : (n-1)*5}.webp" alt=""><p>${text('story'+(n-1))}</p>`;
      actionButton('begin', () => { closeModal(); setPane('request'); }, true);
    } else if (type === 'notes') {
      title = t('notes'); body = `<textarea id="note-input" class="notes-area" maxlength="4000" aria-label="${text('notes')}" placeholder="${text('notePlaceholder')}"></textarea><p class="small note-count" id="note-count"></p>`;
      actionButton('close',closeModal,true);
    } else if (type === 'archive') {
      title = t('log'); body = `<p>${text(state.records.length ? 'logIntro' : 'emptyLog')}</p>`;
      body += state.records.map(r => { const item = D.items[r.item]; return `<article class="archive-row">${A.item(item.id)}<div><h3>${text('caseNumber',{n:r.case+1})} · ${text('item'+item.id)}</h3><p>${text('case'+r.case)}</p><p class="quote">${escaped(T('voice'+r.case))}</p>${proof(item,D.cases[r.case])}<p>${['mark','mass','glow','tone'].map(key => text('eq',{label:t(key),value:observed(item, D.tools.find(tool=>D.property[tool]===key)) ? value(key,item[key]) : t('emptyRead')})).join(' · ')}</p></div></article>`; }).join('');
      actionButton('close',closeModal,true);
    } else if (type === 'hint') {
      const h = E.hint(state); title = t('hintStage',{n:h.level});
      body = `<p>${text('hint1',{family:t('family'+h.family),tools:listText(h.tools)})}</p>`;
      if(h.level>=2) body += `<p>${text('hint2')}</p><ul class="hint-list">${D.cases[state.index].requirements.map(r=>`<li>${escaped(requirement(r,true))}</li>`).join('')}</ul>`;
      if(h.level>=3) body += `<p>${text('hint3',{name:h.candidates.map(id=>t('item'+id)).join(' · ')})}</p>`;
      body += `<p class="small">${text('hintDisclaimer')}</p>`;
      if(h.level<3) actionButton('hint',()=>{dispatch({type:'hint'});show('hint');});
      actionButton('close',closeModal,true);
    } else if (type === 'error') {
      title = t('submit'); body = `<p>${escaped(feedbackText())}</p>`;
      const item = D.items[state.selected], named = D.items[state.identities[state.selected]];
      if(state.feedback?.kind==='wrong') body+=proof(item,D.cases[state.index]);
      if(state.feedback?.kind === 'identity' && named) body += `<div class="archive-row">${A.item(item.id)}<div><h3>${text('known',{name:t('item'+named.id)})}</h3><p>${['family','mark','mass','glow','tone'].filter(key=>item[key]!==named[key] && (key==='family'||observed(item,D.tools.find(tool=>D.property[tool]===key)))).map(key=>key==='family'?text('family'+item.family)+' ≠ '+text('family'+named.family):`${text(key)}: ${escaped(value(key,item[key]))} ≠ ${escaped(value(key,named[key]))}`).join('<br>')}</p></div></div>`;
      actionButton('resume',closeModal,true);
    } else if (type === 'receipt') {
      const item = D.items[state.records.at(-1).item]; title = t('receipt',{name:t('item'+item.id)});
      body = `<div class="ending-art receipt-art">${A.portrait(state.index%6,'good')}${A.item(item.id)}<span>✓</span></div>${proof(item,D.cases[state.index])}<p>${text('successDetail')}</p><p class="small">${text('caseNumber',{n:state.index+1})} · ${text('case'+state.index)}</p>`;
      actionButton(state.index%4===3 && state.index<23 ? 'nextDay':'next',advance,true);
    } else if (type === 'lost') {
      title = t('lostTitle'); body = `<p>${text('lostBody')}</p><p class="small">${escaped(feedbackText())}</p>`;
      actionButton('retry',()=>{closeModal();dispatch({type:'retry'});setPane('request');show('day');},true);
    } else if (type === 'restart') {
      title = t('restartPrompt'); body = `<p>${text('restartDetail')}</p>`;
      actionButton('cancel',closeModal); actionButton('restart',()=>{closeModal();dispatch({type:'restart'});chapter=0;render();setPane('request');show('welcome');},true);
    } else if (type === 'ending' || type === 'won') {
      title = t(type==='ending'?'endingTitle':state.ending==='harbor'?'wonHarbor':'wonArchive');
      body = `<div class="ending-art">${[0,5,10,15,20,25].map(id=>A.item(id)).join('')}</div><p>${text(type==='ending'?'endingLead':state.ending==='harbor'?'endingHarborText':'endingArchiveText')}</p>`;
      const hints=state.hints.reduce((a,b)=>a+b,0);
      if(type==='won') body += `<h3>${text(state.mistakes<=2&&hints<=8?'rankMaster':'rankCareful')}</h3><p>${text('summary',{n:state.records.length,errors:state.mistakes,hints})}</p>`;
      if(type==='ending') ['harbor','archive'].forEach(choice=>actionButton(choice==='harbor'?'choiceHarbor':'choiceArchive',()=>{dispatch({type:'finish',choice});show('won');},true));
      else { actionButton('log',()=>show('archive'));actionButton('restart',()=>show('restart'),true); }
    }
    $('modal').dataset.screen=type;
    $('modal-title').textContent = title; $('modal-content').innerHTML = body; $('modal-content').scrollTop=0;
    if(type==='notes') {
      $('note-input').value=state.notes; $('note-count').textContent=t('noteCount',{n:state.notes.length});
      $('note-input').addEventListener('input',event=>{refreshStory();state=E.act(state,{type:'notes',text:event.target.value});save();$('note-count').textContent=t('noteCount',{n:state.notes.length});});
    }
    if(!$('modal').open) $('modal').showModal();
    // Keep the fixed action visible and focused; long instructions scroll internally.
    $('modal-actions').querySelector('.primary')?.focus({preventScroll:true});
  }
  function advance() {
    closeModal(); dispatch({type:'next'});
    if(state.status==='ending') show('ending');
    else {
      chapter=D.cases[state.index].family; $('entries').scrollTop=0;
      document.querySelector('.request-scroll').scrollTop=0;renderAtlas();
      setPane('request'); if(state.index%4===0) show('day');
    }
  }
  $('modal-x').addEventListener('click',closeModal);
  $('modal').addEventListener('cancel',()=>{modalType='';modalData=null;});
  document.querySelectorAll('[data-pane]').forEach(b=>b.addEventListener('click',()=>setPane(b.dataset.pane)));
  $('tray').addEventListener('click',event=>{const b=event.target.closest('[data-item]');if(b){dispatch({type:'select',item:Number(b.dataset.item)});$('tray').querySelector(`[data-item="${state.selected}"]`)?.focus({preventScroll:true});}});
  $('tools').addEventListener('click',event=>{const b=event.target.closest('[data-tool]');if(b){dispatch({type:'inspect',item:state.selected,tool:b.dataset.tool});$('tools').querySelector(`[data-tool="${b.dataset.tool}"]`)?.focus({preventScroll:true});}});
  $('open-atlas').addEventListener('click',()=>{setPane('atlas');if(innerWidth>800)$('chapter').focus();});
  $('chapter').addEventListener('change',event=>{chapter=Number(event.target.value);$('entries').scrollTop=0;renderAtlas();});
  $('entries').addEventListener('click',event=>{const b=event.target.closest('[data-identify]');if(b){dispatch({type:'identify',item:state.selected,identity:Number(b.dataset.identify)});setPane('desk');$('submit').focus({preventScroll:true});}});
  $('submit').addEventListener('click',()=>{
    if(state.status==='receipt')return advance();
    if(state.status==='lost'||state.status==='ending'||state.status==='won')return show(state.status);
    dispatch({type:'submit',item:state.selected});
    show(state.status==='receipt'?'receipt':state.status==='lost'?'lost':'error');
  });
  $('hint').addEventListener('click',()=>{dispatch({type:'hint'});show('hint');});
  $('archive').addEventListener('click',()=>show('archive')); $('notes').addEventListener('click',()=>{refreshStory();show('notes');});
  $('help').addEventListener('click',()=>show(shift.active?'shift-help':'help'));
  $('mode').addEventListener('click',()=>{
    if(!shift.active) { shift.enter(); return; }
    shift.leave();
  });
  $('pause').addEventListener('click',()=>show('pause'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!$('modal').open)show('pause');}});
  $('balance').addEventListener('click',openBalance);
  $('modal-content').addEventListener('change',e=>{
    if(modalType==='balance'&&e.target.matches('[data-weight]')){
      modalData.weights[+e.target.dataset.weight]=+e.target.value;
      if(modalData.checked){
        modalData.checked=false;show('balance',modalData);
        $('modal-content').querySelector('[data-weight="'+e.target.dataset.weight+'"]').focus();
      }
    }
  });
  $('book').addEventListener('click',()=>show('book'));
  $('modal-content').addEventListener('click',e=>{
    const chip=e.target.closest('[data-weigh]');
    if(chip&&modalType==='balance'&&!chip.disabled){
      const id=+chip.dataset.weigh,ids=modalData.ids;
      if(ids.includes(id))ids.splice(ids.indexOf(id),1);else ids.push(id);
      show('balance',{ids,weights:[0,0,0]});
      $('modal-content').querySelector('[data-weigh="'+id+'"]').focus();
      return;
    }
    const pick=e.target.closest('[data-pick]');
    if(pick){closeModal();dispatch({type:'select',item:Number(pick.dataset.pick)});setPane('desk');}
  });
  $('restart').addEventListener('click',()=>show('restart'));
  addEventListener('boopland:languagechange',()=>{render();if(modalType)show(modalType,modalData);});
  render();
  if(shift.active)shift.resume();
  else if(!raw||loaded.recovered) show('welcome');
  else if(['receipt','lost','ending','won'].includes(state.status))show(state.status);
})();
