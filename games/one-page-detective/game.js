(() => {
  'use strict';
  const E = DetectiveEngine, I = BooplandI18n, definitions = DetectiveCases.definitions;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('detective.' + key, values);
  const story = (key, index = current) => I.t('detectiveCase.' + index + '.' + key);
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const storageKey = 'boopland-one-page-detective-v1';
  let stored = null, storageOK = true;
  try { stored = JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey)); } catch { storageOK = false; }
  const randomSeed = () => Math.floor(Math.random()*4294967295);
  const validSeed = Number.isInteger(stored?.seed) && stored.seed>=0 && stored.seed<=4294967295;
  let seed = validSeed ? stored.seed : randomSeed();
  let draws = Number.isSafeInteger(stored?.draws) && stored.draws>=0 ? stored.draws : 0;
  let counted = stored?.counted === true && validSeed;
  const random=12;
  DetectiveCases.deal(seed);
  let current = Number.isInteger(stored?.current) && stored.current >= 0 && stored.current < definitions.length ? stored.current : 0;
  if (window.BooplandFeed) current = window.BooplandFeed.pick(random);
  const states = definitions.map((d,i) => E.restore(i===random && !validSeed ? null : stored?.cases?.[i], d));
  let message = null, dialogType = null, solveFeedback = '', returnFocus = null;
  const state = () => states[current];
  const definition = () => definitions[current];
  const venue = () => definition().venue ?? current;
  const needsChain = () => definition().proof && !state().verified;
  const progress = () => t('caseProgress',{n:states.slice(0,12).filter(s=>s.solved).length});
  const face = id => DetectiveArt.portrait(id, venue());
  const emblem = id => DetectiveArt.sketch(definitions[id].icons?.[definitions[id].facts.slots.indexOf(0)] || ['piece','camera','flower'][id]);
  let hintLevel=0, previousDialog=null;
  const pairText = s => s.witness === null ? t('pairEmpty') : s.evidence === null ? t('pairWitness',{name:story('n'+s.witness)}) : t('pairReady',{name:story('n'+s.witness),clue:story('e'+s.evidence)});
  const witnessOrder = [[0,1,2],[2,0,1],[1,2,0]];
  function save() {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storageKey, JSON.stringify({version:2,current,cases:states,seed,draws,counted})); storageOK = true; }
    catch { storageOK = false; }
  }
  function status(key, values = {}, error = false) { message = {key,values,error}; renderStatus(); }
  function renderStatus() {
    const s = state();
    const key = s.solved ? 'solved' : E.ready(s) ? 'ready' : s.links.length === 2 ? 'needEvidence' : s.found.length || s.links.length ? 'linksCount' : 'startStatus';
    $('status').textContent = message ? t(message.key,message.values) : t(key,{n:s.links.length});
    $('status').classList.toggle('error',Boolean(message?.error));
  }
  function resizeScene() {
    const box = $('scene-space');
    const style = getComputedStyle(box);
    const available = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    if(definition().proof) return;
    $('scene').style.width = Math.max(0,Math.min(box.clientWidth,available * 760 / 480)) + 'px';
  }
  function buildScene() {
    const d = definition();
    $('scene').classList.toggle('exhibits',!!d.proof);
    $('scene').style.width='';
    if (d.proof) {
      $('scene').innerHTML=d.icons.map((icon,id)=>`<button class="exhibit" data-clue="${id}"><span>${id+1}</span>${DetectiveArt.sketch(icon,d.facts.times[1]+d.facts.offsets[1])}<small></small></button>`).join('');
      return;
    }
    $('scene').innerHTML = DetectiveArt.scene(definition().art, definition().points) +
      definition().points.map(([x,y],id) => {
        const [u,v] = DetectiveArt.pins[definition().art][id];
        return `<button class="hotspot" data-clue="${id}" style="left:${u}%;top:${v}%"><span>${id+1}</span><i aria-hidden="true" style="left:calc(50% + ${x-u}cqw);top:calc(50% + ${(y-v)*480/760}cqw)"></i></button>`;
      }).join('');
    resizeScene();
  }
  function notebook(s) {
    if (!s.found.length) return '';
    const rows = witnessOrder[venue()].map(w => {
      const name=esc(story('n'+w));
      const cells=Array.from({length:6},(_,e)=>{
        const id=w*6+e, known=s.found.includes(e);
        const linked=s.links.some(i=>definition().pairs[i].w===w&&definition().pairs[i].e===e);
        const symbol=linked?'✓':['·','?','×'][s.pencil?.[id]||0];
        const label=name+' · '+(known?esc(story('e'+e)):esc(t('unknown')))+' '+symbol;
        return `<button data-note="${id}" title="${label}" aria-label="${label}" aria-pressed="${s.witness===w&&s.evidence===e}" ${known&&!linked?'':'disabled'}>${known?symbol:'–'}</button>`;
      });
      return '<b>'+name+'</b>'+cells.join('');
    }).join('');
    const comparison=s.witness!==null&&s.evidence!==null
      ? `<div class="pencil-quote"><b>${esc(story('n'+s.witness))}</b> “${esc(story('w'+s.witness))}”<br><b>${s.evidence+1} · ${esc(story('e'+s.evidence))}</b> ${esc(story('d'+s.evidence))}</div>`:'';
    return `<p class="panel-tip pencil-help">${esc(t('pencil'))}</p><div class="pencil-grid"><span>✎</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span>${rows}</div>${comparison}`;
  }
  function renderNotes() {
    const s = state(), content = $('notes-content');
    document.querySelectorAll('[data-tab]').forEach(button => {
      const selected = button.dataset.tab === s.tab;
      button.setAttribute('aria-selected',String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    content.setAttribute('aria-labelledby','tab-'+s.tab);
    if (s.tab === 'witnesses') {
      content.innerHTML = `<p class="tiny-brief"><b>${esc(story('title'))}</b> · ${esc(story('brief'))}</p><p class="panel-tip">${esc(t('selectWitness'))}</p>` + witnessOrder[venue()].map(id => {
        const linked = definition().pairs.some((p,i) => p.w === id && s.links.includes(i));
        return `<button class="witness ${s.witness === id ? 'selected' : ''} ${linked ? 'linked' : ''}" data-witness="${id}" aria-pressed="${s.witness === id}"><span class="witness-head">${face(id)}<span><span class="witness-name">${esc(story('n'+id))}</span><span class="witness-role">${esc(story('r'+id))}</span></span></span><span class="quote">“${esc(story('w'+id))}”</span></button>`;
      }).join('');
    } else if (s.tab === 'evidence') {
      const linked = new Set(s.links.map(i => definition().pairs[i].e));
      content.innerHTML = (s.witness===null?`<p class="panel-tip">${esc(t('selectEvidence'))}</p>`:`<div class="quoted">${face(s.witness)}<span><b>${esc(story('n'+s.witness))}</b> · ${esc(story('w'+s.witness))}</span></div>`)+`<div class="evidence-grid">` + Array.from({length:6},(_,id) => `<button class="evidence-item ${s.evidence === id ? 'selected' : ''} ${linked.has(id) ? 'linked' : ''}" data-evidence="${id}" aria-pressed="${s.evidence === id}" ${s.found.includes(id) ? '' : 'disabled'}><b>${id+1}</b><span>${esc(s.found.includes(id) ? story('e'+id) : t('unknown'))}${linked.has(id) ? ' ✓' : ''}</span></button>`).join('') + '</div>' + (s.evidence === null ? `<p class="empty">${esc(t(s.found.length ? 'selectEvidence' : 'noEvidence'))}</p>` : `<article class="evidence-detail" tabindex="-1"><span class="evidence-tag">${esc(t('evidenceTag',{n:s.evidence+1}))}</span><h3>${esc(story('e'+s.evidence))}</h3><p>${esc(story('d'+s.evidence))}</p></article>`);
      const detail=content.querySelector('.evidence-detail');
      if(detail) content.insertBefore(detail,content.querySelector('.evidence-grid'));
    } else {
      content.innerHTML = (s.links.length || !s.found.length ? `<p class="panel-tip">${esc(t('linksCount',{n:s.links.length}))}</p>` : '') + (s.links.length ? s.links.slice().reverse().map(id => {
        const p = definition().pairs[id];
        return `<article class="deduction"><h3>✓ ${esc(story('n'+p.w))} ↔ ${esc(story('e'+p.e))}</h3><p>${esc(story('x'+id))}</p></article>`;
      }).join('') : s.found.length ? '' : `<p class="empty">${esc(t('noLinks'))}</p>`) + notebook(s);
    }
  }
  function render() {
    const s = state();
    $('case-number').textContent = current===random?'✧':String(current+1).padStart(2,'0');
    $('case-title').textContent = (current===random ? t('random')+' · ' : '')+story('title');
    $('archive').title = progress()+' · '+t('random');
    $('scene-label').textContent = current>=3?t('night'):t('scene');
    $('scene-label').removeAttribute('data-i18n');
    $('case-title').parentElement.firstElementChild.removeAttribute('data-i18n');
    $('case-title').parentElement.firstElementChild.textContent=current===random?'#'+seed:current>=3?t('night')+'  ·  '+progress():t('eyebrow');
    $('clear').hidden=s.witness===null;
    $('case-title').classList.toggle('letter-case', current === 0);
    $('case-brief').textContent = story('brief');
    $('scene-location').textContent = story('location');
    $('clue-count').textContent = t('clues',{n:s.found.length});
    document.querySelectorAll('[data-clue]').forEach(button => {
      const id = Number(button.dataset.clue), found = s.found.includes(id);
      button.classList.toggle('found',found);
      if(definition().proof) button.querySelector('small').textContent=found?story('e'+id):'···';
      button.classList.toggle('selected',s.evidence === id);
      button.setAttribute('aria-label',`${id+1}. ${found ? story('e'+id) : t('unknown')}`);
      button.setAttribute('aria-pressed',String(s.evidence === id));
    });
    renderNotes();
    if (s.verified && s.tab==='links') contentChain();
    $('pair-label').textContent = message?.error ? t(message.key) : E.ready(s)&&s.witness===null ? t(needsChain()?'chain':s.solved?'solved':'ready') : pairText(s);
    $('pair-label').classList.toggle('bad',!!message?.error);
    $('challenge').disabled = s.witness === null || s.evidence === null;
    $('reconstruct').disabled = !E.ready(s);
    $('reconstruct').firstElementChild.setAttribute('data-i18n','detective.'+(s.solved ? 'review' : needsChain()?'chain':'reconstruct'));
    $('reconstruct').firstElementChild.textContent = t(s.solved ? 'review' : needsChain()?'chain':'reconstruct');
    renderStatus();
  }
  function commit() { save(); render(); }
  function openDialog(type) {
    if (!$('dialog').open) returnFocus = document.activeElement;
    dialogType = type;
    solveFeedback = '';
    renderDialog();
    if (!$('dialog').open) $('dialog').showModal();
    $('dialog').scrollTop=0;
    $('dialog-close').focus({preventScroll:true});
  }
  function closeDialog() { $('dialog').close(); }
  function contentChain() {
    $('notes-content').insertAdjacentHTML('afterbegin',chainReport());
  }
  function chainReport() {
    const d=definition();
    return `<article class="deduction"><h3>✓ ${d.proof.map(i=>esc(story('e'+i))).join(' + ')}</h3><p>${esc(story('rule'))}</p><strong>${esc(d.options[d.answer])}</strong></article>`;
  }
  function hintSequence(s,d) {
    if(s.solved) return [t('solved')];
    const missing = [0,1,2,3,4,5].find(i=>!s.found.includes(i));
    if(missing!==undefined) return [t('tip0'),t('hintFind',{clue:story('e'+missing)})];
    const p=d.pairs.find((_,i)=>!s.links.includes(i));
    if(p) return [t(d.proof?'tip3':'tip1'),d.proof?t('tip4'):t('tip7'),t('look',{name:story('n'+p.w)})];
    if(needsChain()) return [t('tip5'),story('rule'),t('clueFocus',{clue:story('e'+d.proof[0])})];
    return d.proof?[t('tip6'),t('tip4'),story('rule')]:[t('tip2'),t('clueFocus',{clue:story('e'+[3,4,2][current])})];
  }
  function proofThread(s,d) {
    const items=[0,1].map(i=>{
      const id=s.proof[i];
      return id===undefined ? '<span>?</span>' :
        `<span>${DetectiveArt.sketch(d.icons[id],d.facts.times[1]+d.facts.offsets[1])}<b>${id+1}</b></span>`;
    });
    const thread='<svg viewBox="0 0 104 30" aria-hidden="true"><path d="M4 13Q46 36 100 13" stroke="#b76346" stroke-width="2"/><g fill="#ad533b" stroke="#8c4c30"><circle cx="4" cy="13" r="3"/><circle cx="100" cy="13" r="3"/></g></svg>';
    return `<div class="thread" aria-hidden="true">${items.join(thread)}<i>→</i><strong>${s.value===null?'?':esc(d.options[s.value])}</strong></div>`;
  }
  function renderDialog() {
    const s = state(), body = $('dialog-content');
    $('dialog').dataset.view=dialogType;
    const d=definition();
    const headings = {pause:'pause',replace:'newDeal',proof:'chain',help:'help',archive:'archive',restart:'restartTitle',solve:'solveTitle',result:'solved',hint:'hint'};
    $('dialog-title').textContent = t(headings[dialogType]);
    if (dialogType === 'pause') {
      body.innerHTML=`<p class="dialog-copy">${esc(story('title'))} · ${esc(t('clues',{n:s.found.length}))}</p><div class="dialog-actions"><button class="primary" data-action="close">${esc(t('resume'))}</button></div>`;
    } else if(dialogType==='replace'){
      body.innerHTML=`<p class="dialog-copy">${esc(t('replace'))}</p><div class="dialog-actions"><button data-action="close">${esc(t('cancel'))}</button><button data-action="deal" class="primary">${esc(t('newDeal'))}</button></div>`;
    } else if (dialogType === 'help') {
      body.innerHTML = [1,2,3,4].map(i => `<div class="help-step"><b>0${i}</b><p>${esc(t('help'+i))}</p></div>`).join('') + `<div class="help-step"><b>✧</b><p>${esc(t('guide'))}</p></div><p class="mini-progress">${esc((window.BooplandFeed?.saveNote ?? t(storageOK ? 'saved' : 'storageOff')))}</p>`;
    } else if (dialogType === 'archive') {
      const card=id=>`<button class="archive-card" data-open-case="${id}" aria-current="${id===current}"><b>${String(id+1).padStart(2,'0')}</b>${emblem(id)}<span>${esc(story('title',id))}</span><small>${states[id].star?'★':states[id].solved?'✓':states[id].found.length?states[id].found.length+'/6':'→'}</small></button>`;
      body.innerHTML=`<div class="shuffle"><button data-open-case="12">✧ ${esc(t('random'))} · ${esc(story('title',12))} ${states[12].solved?'✓':''}</button><button data-action="change">↻ ${esc(t('newDeal'))}</button></div>
        <div class="section-title">${esc(progress())} · ★ ${states.slice(0,12).filter(s=>s.star).length} · ${esc(t('random'))} ✓ ${draws}</div>
        <div class="file-grid">${[0,1,2].map(card).join('')}</div><div class="section-title">${esc(t('night'))}</div>
        <div class="file-grid">${Array.from({length:9},(_,i)=>card(i+3)).join('')}</div>`;
    } else if (dialogType === 'restart') {
      body.innerHTML = `<p class="dialog-copy">${esc(t('restartText'))}</p><div class="dialog-actions"><button data-action="close">${esc(t('cancel'))}</button><button class="primary" data-action="reset">${esc(t('confirmRestart'))}</button></div>`;
    } else if (dialogType === 'hint') {
      const hints=hintSequence(s,d);
      body.innerHTML=hints.slice(0,hintLevel+1).map((text,i)=>`<div class="help-step"><b>0${i+1}</b><p>${esc(text)}</p></div>`).join('')+
        `<div class="dialog-actions">${hintLevel<hints.length-1?`<button data-action="more">${esc(t('nextHint'))} →</button>`:''}<button class="primary" data-action="close">${esc(t('close'))}</button></div>`;
    } else if (dialogType==='proof') {
      body.innerHTML=`<p class="solve-label"><b>${esc(story('brief'))}</b><br>${esc(t('selectTwo'))}</p>${proofThread(s,d)}<div class="proof-grid">${d.icons.map((icon,id)=>
        `<button data-proof="${id}" aria-pressed="${s.proof.includes(id)}"><b>${id+1} · ${esc(story('e'+id))} ${s.proof.includes(id)?'✓':''}</b><span>${esc(story('d'+id))}</span></button>`).join('')}</div>
        <p class="solve-label">${esc(t('derive'))}</p><div class="suspects">${d.options.map((answer,id)=>`<button data-value="${id}" aria-pressed="${s.value===id}">${esc(answer)}</button>`).join('')}</div>
        <p class="solve-feedback" role="status">${solveFeedback?esc(t(solveFeedback)):''}</p>
        <div class="dialog-actions"><button data-action="hint">${esc(t('hint'))}</button><button data-action="check" class="primary">${esc(t('check'))} · ${s.proof.length}/2 →</button></div>`;
    } else if (dialogType === 'solve') {
      body.innerHTML = (d.proof ? `<div class="proof-recap">${s.proof.map(i=>`<p><b>${esc(story('e'+i))}</b> · ${esc(story('d'+i))}</p>`).join('')}<strong>→ ${esc(d.options[s.value])}</strong></div>`:'')+
        `<p class="solve-label">${esc(t(d.proof?'who':'chooseActor'))}</p><div class="suspects">${witnessOrder[venue()].map(id=>`<button data-actor="${id}" aria-pressed="${s.actor === id}">${face(id)}${esc(story('n'+id))}</button>`).join('')}</div><p class="solve-label">${esc(t('orderEvents'))}</p><div class="timeline">${s.order.map((event,index)=>`<div class="timeline-card"><b>${index+1}</b><p>${esc(story('s'+event))}${d.proof?`<small class="time-record">${esc(story('d'+d.facts.slots.indexOf(d.facts.order[event])))}</small>`:''}</p><div class="timeline-controls"><button data-move="${index}" data-direction="-1" ${index===0?'disabled':''} aria-label="${esc(t('moveUp'))}: ${esc(story('s'+event))}">↑</button><button data-move="${index}" data-direction="1" ${index===2?'disabled':''} aria-label="${esc(t('moveDown'))}: ${esc(story('s'+event))}">↓</button></div></div>`).join('')}</div><p class="solve-feedback" role="status">${solveFeedback ? esc(t(solveFeedback)) : ''}</p><div class="dialog-actions"><button data-action="reset-order">${esc(t('resetOrder'))}</button><button class="primary" data-action="submit">${esc(t('submit'))} →</button></div>`;
    } else if (dialogType === 'result') {
      const next=current===random?'newDeal':current<11?'nextCase':'allCases';
      body.innerHTML = `<div class="result-profile"><div class="result-mark" aria-hidden="true">${face(d.actor)}<b>✓</b></div><p class="result-label">${esc(story('n'+d.actor))} · ${esc(t('outcome'))}</p>
        ${s.star?`<p class="award">★ ${esc(t('perfect'))}</p>`:''}
        </div><div class="result-story">${d.proof?`<div class="proof-recap"><p>${esc(story('rule'))}</p><b>${esc(story('detail'))}</b></div>`:''}
        <p class="dialog-copy">${esc(story('ending'))}</p>
        <div class="timeline">${d.order.map((id,i)=>`<div class="timeline-card"><b>${d.proof?esc(story('time'+id)):i+1}</b><p>${esc(story('s'+id))}</p></div>`).join('')}</div>
        </div><p class="mini-progress">${esc(progress())} · ${esc(t('random'))} ✓ ${draws}</p><div class="dialog-actions"><button data-action="replay">${esc(t('replay'))}</button><button class="primary" data-action="next">${esc(t(next))} →</button></div>`;
    }
  }
  function deal() {
    const prior=definitions[random].kind;
    do { seed=randomSeed(); } while(DetectiveCases.make(seed).d.kind===prior);
    DetectiveCases.deal(seed); counted=false;
    states[random]=E.fresh(definitions[random]); switchCase(random);
  }
  function showHint() {
    previousDialog=dialogType==='proof'?'proof':null;
    if (!state().solved) state().hints++;
    hintLevel=0; save(); openDialog('hint');
  }
  function switchCase(id) {
    if (!Number.isInteger(id) || id < 0 || id >= definitions.length) return;
    closeDialog(); returnFocus=null; current = id; message = null;
    buildScene(); commit(); $('notes-content').scrollTop = 0; $('tab-'+state().tab).focus();
  }
  $('scene').addEventListener('click',event => {
    const button = event.target.closest('[data-clue]');
    if (!button) return;
    E.collect(state(),Number(button.dataset.clue));
    message = null; commit();
    $('notes-content').scrollTop = 0;
  });
  document.querySelector('.tabs').addEventListener('click',event => {
    const button = event.target.closest('[data-tab]');
    if (!button) return;
    state().tab = button.dataset.tab; commit(); $('notes-content').scrollTop = 0;
  });
  document.querySelector('.tabs').addEventListener('keydown',event => {
    if (event.ctrlKey || event.altKey || event.metaKey || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const names = ['witnesses','evidence','links'];
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (names.indexOf(state().tab)+(event.key==='ArrowRight'?1:2))%3;
    state().tab = names[next]; commit(); $('notes-content').scrollTop = 0; $('tab-'+state().tab).focus();
  });
  $('notes-content').addEventListener('click',event => {
    const cell=event.target.closest('[data-note]');
    if (cell && !cell.disabled && E.annotate(state(),Number(cell.dataset.note))) {
      message=null;
      commit();
      $('notes-content').querySelector('[data-note="'+cell.dataset.note+'"]').focus({preventScroll:true});
      return;
    }
    const witness = event.target.closest('[data-witness]'), evidence = event.target.closest('[data-evidence]');
    if (witness) {
      state().witness = Number(witness.dataset.witness);
      state().tab = 'evidence';
      message = null; commit(); $('tab-evidence').focus(); $('notes-content').scrollTop = 0;
    } else if (evidence && !evidence.disabled) {
      E.collect(state(),Number(evidence.dataset.evidence)); message = null; commit();
      // Keep the selected clue and keyboard focus in the same scrollport.
      const notes = $('notes-content');
      notes.scrollTop = 0;
      const chosen = notes.querySelector('[data-evidence][aria-pressed=true]');
      const detail = notes.querySelector('.evidence-detail');
      const rect = notes.getBoundingClientRect();
      const offscreen = chosen.getBoundingClientRect().bottom > rect.bottom;
      const focus = offscreen ? detail : chosen;
      focus.focus({preventScroll:true});
      if (detail.getBoundingClientRect().top >= rect.bottom)
        detail.scrollIntoView({block:'start'});
    }
  });
  $('challenge').addEventListener('click',() => {
    const s=state(),d=definition();
    let result = E.challenge(s,d);
    if (result==='wrongPair') {
      if(!s.solved) s.errors++;
      if(d.proof) result=d.facts.slots[s.evidence]===d.facts.watch[s.witness]?'confirms':'different';
    }
    status(result,{n:state().links.length},result !== 'linkFound');
    if (result === 'linkFound' && state().links.length === 2) message = null;
    commit();
    if (result === 'linkFound') { $('tab-links').focus(); $('notes-content').scrollTop = 0; }
  });
  $('reconstruct').addEventListener('click',()=> { if (E.ready(state())) openDialog(state().solved ? 'result' : needsChain()?'proof':'solve'); });
  $('archive').addEventListener('click',()=>openDialog('archive'));
  $('help').addEventListener('click',()=>openDialog('help'));
  $('restart').addEventListener('click',()=>openDialog('restart'));
  $('hint').addEventListener('click',showHint);
  $('pause').addEventListener('click',()=>openDialog('pause'));
  $('clear').addEventListener('click',()=>{state().witness=null; state().tab='witnesses'; message=null; commit(); $('tab-witnesses').focus();});
  function suspend(){
    // Every case edit is committed at the action. Do not replay it on an old tab.
    if(!storageOK) save();
    if(!$('dialog').open && !state().solved && state().found.length) openDialog('pause');
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) suspend(); });
  document.addEventListener('freeze',suspend);
  $('dialog-close').addEventListener('click',closeDialog);
  $('dialog').addEventListener('close',()=> { if($('dialog').open) return; dialogType = null; returnFocus?.isConnected && returnFocus.focus(); });
  $('dialog-content').addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const s = state();
    if (button.dataset.openCase !== undefined) return switchCase(Number(button.dataset.openCase));
    const action=button.dataset.action;
    if(action==='change') return states[random].found.length && !states[random].solved ? openDialog('replace') : deal();
    if(action==='deal') return deal();
    if(action==='more'){hintLevel++; renderDialog(); return;}
    if(action==='hint') return showHint();
    if(action==='close'&&dialogType==='hint'&&previousDialog) return openDialog(previousDialog);
    if(button.dataset.proof!==undefined || button.dataset.value!==undefined){
      if(button.dataset.proof!==undefined){
        const id=Number(button.dataset.proof);
        if(s.proof.includes(id)) s.proof=s.proof.filter(v=>v!==id);
        else s.proof=s.proof.slice(-1).concat(id);
      } else s.value=Number(button.dataset.value);
      solveFeedback=''; save();
      const key=button.hasAttribute('data-proof')?'proof':'value';
      renderDialog();
      $('dialog').querySelector(`[data-${key}="${button.dataset[key]}"]`).focus({preventScroll:true}); return;
    }
    if(action==='check'){
      solveFeedback=E.check(s,definition());
      if(solveFeedback==='verified'){
        s.verified=true; s.tab='links'; message=null; commit(); openDialog('solve');
      } else {
        if(solveFeedback!=='needProof') s.errors++;
        save(); renderDialog(); $('dialog').querySelector('[data-action="check"]').focus();
      }
      return;
    }
    if (button.dataset.actor !== undefined) {
      s.actor = Number(button.dataset.actor); solveFeedback = ''; save(); renderDialog();
      $('dialog-content').querySelector(`[data-actor="${s.actor}"]`).focus();
    } else if (button.dataset.move !== undefined) {
      const index = Number(button.dataset.move), direction = Number(button.dataset.direction);
      if (E.move(s,index,direction)) {
        solveFeedback = ''; save(); renderDialog();
        const destination = index+direction;
        const preferred = $('dialog-content').querySelector(`[data-move="${destination}"][data-direction="${direction}"]:not(:disabled)`);
        (preferred || $('dialog-content').querySelector(`[data-move="${destination}"]:not(:disabled)`)).focus();
      }
    } else if (button.dataset.action === 'close') closeDialog();
    else if (button.dataset.action === 'reset') { states[current] = E.fresh(definition()); message = null; closeDialog(); commit(); $('notes-content').scrollTop = 0; }
    else if (button.dataset.action === 'reset-order') { s.order=E.startOrder(definition()); solveFeedback=''; save(); renderDialog(); $('dialog-content').querySelector('[data-action="reset-order"]').focus(); }
    else if (button.dataset.action === 'submit') {
      solveFeedback = E.solve(s,definition());
      if (solveFeedback==='solved' && current===random && !counted) { draws++; counted=true; }
      if (['wrongOrder','wrongActor'].includes(solveFeedback)) s.errors++;
      save();
      if (solveFeedback === 'solved') { message = null; render(); openDialog('result'); }
      else { renderDialog(); $('dialog-content').querySelector('[data-action="submit"]').focus(); }
    } else if (button.dataset.action === 'replay') openDialog('restart');
    else if (button.dataset.action === 'next') { if(current===random) deal(); else if (current<11) switchCase(current+1); else openDialog('archive'); }
  });
  window.addEventListener('boopland:languagechange',()=> { message=null;render(); if (dialogType) renderDialog(); resizeScene(); });
  window.addEventListener('pagehide',()=>{ if(!storageOK) save(); });
  new ResizeObserver(resizeScene).observe($('scene-space'));
  buildScene(); render(); save();
})();
