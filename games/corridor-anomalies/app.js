(() => {
  'use strict';
  const E=window.CorridorEngine, S=window.CorridorScene, I=window.BooplandI18n;
  I.register('corridor',window.CorridorLocales);
  const $=id=>document.getElementById(id), t=(key,values)=>I.t('corridor.'+key,values);
  const KEY='boopland-corridor-anomalies-v1';
  function seed(){try{return crypto.getRandomValues(new Uint32Array(1))[0];}catch{return Date.now()>>>0;}}
  let raw=null, storageOK=true;
  try{raw=localStorage.getItem(KEY);}catch{storageOK=false;}
  const loaded=E.restore(raw,seed());
  let state=loaded.state, reference=false, camera=null, modalKind=null, modalOpener=null, drag=null;
  let notice=loaded.corrupt?'corrupt':loaded.recovered?'restored':null;
  function persist(){try{localStorage.setItem(KEY,E.save(state));storageOK=true;}catch{storageOK=false;}}
  function anomalyIndex(id){return E.ANOMALIES.findIndex(a=>a.id===id);}
  function anomalyText(id){return t('a'+anomalyIndex(id));}
  function act(action){
    state=E.step(state,action);reference=false;camera=null;notice=null;persist();render();
    if(state.phase==='victory')$('advance').focus();
  }
  function sceneRender(){
    const v=E.view(state), baseline=reference||state.phase==='baseline'||state.phase==='victory';
    const model=baseline?E.scene(state.chapter):v.scene;
    const highlight=!baseline&&v.feedback?.anomaly?E.ANOMALIES.find(a=>a.id===v.feedback.anomaly).region:null;
    $('scene').innerHTML=S.render(model,{prefix:'main',viewBox:camera?camera.join(' '):undefined,highlight});
    $('scene').classList.toggle('zoomed',!!camera);
    $('scene').setAttribute('aria-label',t('c'+state.chapter)+' · '+t('zoomHint'));
    $('zoom-out').hidden=!camera;
  }
  function render(){
    const v=E.view(state);
    document.title=t('title')+' · Boopland';
    document.documentElement.dataset.phase=state.phase;
    $('chapter-number').textContent=t('chapter',{n:state.chapter+1});
    $('chapter-name').textContent=t('c'+state.chapter);
    $('correct').textContent=t('progress',{n:state.correct});
    $('streak').textContent=t('chain',{n:Math.min(6,state.streak)});
    $('journey').replaceChildren(...E.CHAPTERS.map((_,i)=>{
      const el=document.createElement('span');el.textContent=i<state.completed.length?'✓':i+1;
      el.className=i<state.completed.length?'done':i===state.chapter?'current':'';
      el.title=t('c'+i)+(i>=v.unlocked?' · '+t('locked'):'');el.setAttribute('aria-label',el.title);return el;
    }));
    $('journey').setAttribute('aria-label',t('chapter',{n:state.chapter+1}));
    $('scene-label').textContent=reference||state.phase==='baseline'?t('baseline'):state.phase==='victory'?t('allDone'):t('round',{n:state.phase==='feedback'?state.rounds:state.rounds+1});
    $('reference').textContent=reference?t('returnView'):t('reference');
    $('reference').hidden=state.phase==='baseline'||state.phase==='victory';
    $('reference').setAttribute('aria-pressed',String(reference));
    $('choices').hidden=state.phase!=='decision';
    $('back').disabled=reference;$('forward').disabled=reference;
    $('advance').hidden=state.phase==='decision';
    $('advance').textContent=t(state.phase==='baseline'?'begin':state.phase==='victory'?'newGame':v.feedback?.cleared?(state.chapter===3?'finish':'nextChapter'):'next');
    $('victory-card').hidden=state.phase!=='victory';
    $('victory-stats').textContent=t('stats',{rounds:state.totalRounds,mistakes:state.mistakes});
    $('zoom-hint').hidden=state.phase==='victory';
    const msg=$('message');msg.replaceChildren();msg.className='message';
    if(reference)msg.textContent=t('referenceHint');
    else if(state.phase==='baseline')msg.textContent=t('observeHint');
    else if(state.phase==='victory')msg.textContent=t('journalCount',{n:state.journal.length});
    else if(v.feedback){
      const heading=document.createElement('strong'), detail=document.createElement('span');
      heading.textContent=t(v.feedback.correct?'right':'wrong');
      detail.textContent=v.feedback.cleared?t('clear'):v.feedback.anomaly?t('changed',{detail:anomalyText(v.feedback.anomaly)}):t('normal');
      msg.append(heading,detail);msg.classList.add(v.feedback.correct?'correct':'wrong');
    } else msg.textContent=t('prompt');
    $('save-status').textContent=notice?t(notice):t(storageOK?'saveOk':'saveError');
    $('journal-progress').textContent=t('journalCount',{n:state.journal.length});
    sceneRender();
  }
  function paragraph(text,cls){const p=document.createElement('p');p.textContent=text;if(cls)p.className=cls;return p;}
  function modalButton(key,callback,primary=false){const b=document.createElement('button');b.textContent=t(key);if(primary)b.className='primary';b.addEventListener('click',callback);return b;}
  function openModal(kind){
    modalKind=kind;if(!$('modal').open)modalOpener=document.activeElement;
    const content=$('modal-content'),actions=$('modal-actions');content.replaceChildren();actions.replaceChildren();
    if(kind==='intro'||kind==='help'){
      $('modal-title').textContent=t('introTitle');
      content.append(paragraph(t('d'+state.chapter),'chapter-note'));
      for(const key of ['intro1','intro2','intro3','intro4'])content.append(paragraph(t(key)));
      const signs=document.createElement('div');signs.className='rule-signs';
      for(const key of ['back','forward']){const e=document.createElement('span');e.textContent=t(key);signs.append(e);}content.append(signs);
      actions.append(modalButton(kind==='intro'?'observe':'backToGame',closeModal,true));
    }else if(kind==='journal'){
      $('modal-title').textContent=t('journalCount',{n:state.journal.length});
      for(let chapter=0;chapter<4;chapter++){
        const heading=document.createElement('div');heading.className='journal-chapter';heading.textContent=(chapter+1)+' · '+t('c'+chapter);
        const count=document.createElement('span');count.textContent=chapter>E.view(state).unlocked-1?t('locked'):state.journal.filter(id=>id.startsWith(E.CHAPTERS[chapter]+'-')).length+' / 8';heading.append(count);content.append(heading);
        const grid=document.createElement('div');grid.className='journal-grid';
        for(const a of E.ANOMALIES.filter(a=>a.chapter===chapter)){
          const card=document.createElement('div');card.className='entry';
          if(state.journal.includes(a.id)){
            card.innerHTML=S.render(E.scene(chapter,a.id),{prefix:'book-'+a.id,viewBox:[Math.max(0,Math.min(500,a.region[0]-200)),Math.max(0,Math.min(300,a.region[1]-120)),400,240].join(' ')});
            card.querySelector('svg').setAttribute('aria-hidden','true');card.append(paragraph(anomalyText(a.id)));
          } else {card.classList.add('unknown');const q=document.createElement('b');q.textContent='?';q.setAttribute('aria-hidden','true');card.append(q,paragraph(t('unknown')));}
          grid.append(card);
        }
        content.append(grid);
      }
      actions.append(modalButton('backToGame',closeModal,true));
    }else if(kind==='reset'){
      $('modal-title').textContent=t('resetTitle');content.append(paragraph(t('resetText')));
      actions.append(modalButton('cancel',closeModal),modalButton('newGame',()=>{state=E.create(seed());reference=false;camera=null;notice=null;persist();closeModal();render();openModal('intro');},true));
    }
    if(!$('modal').open)$('modal').showModal();
    content.scrollTop=0;
  }
  function closeModal(){if($('modal').open)$('modal').close();modalKind=null;modalOpener?.focus();}
  $('modal-close').addEventListener('click',closeModal);
  $('modal').addEventListener('cancel',()=>{modalKind=null;});
  $('help').addEventListener('click',()=>openModal('help'));
  $('journal').addEventListener('click',()=>openModal('journal'));
  $('restart').addEventListener('click',()=>openModal('reset'));
  $('back').addEventListener('click',()=>{if(!reference&&state.phase==='decision')act('back');});
  $('forward').addEventListener('click',()=>{if(!reference&&state.phase==='decision')act('forward');});
  $('advance').addEventListener('click',()=>{if(state.phase==='baseline')act('begin');else if(state.phase==='feedback')act('next');else if(state.phase==='victory')openModal('reset');});
  $('reference').addEventListener('click',()=>{reference=!reference;camera=null;render();});
  $('zoom-out').addEventListener('click',()=>{camera=null;sceneRender();});
  function point(event){const svg=$('scene').querySelector('svg'),p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
  function clampCamera(x,y){return [Math.max(0,Math.min(500,x)),Math.max(0,Math.min(300,y)),400,240];}
  const scene=$('scene');
  scene.addEventListener('pointerdown',event=>{
    if(event.button!==0||state.phase==='victory')return;
    const p=point(event);drag={clientX:event.clientX,clientY:event.clientY,x:p.x,y:p.y,camera:camera?[...camera]:null,moved:false};scene.setPointerCapture(event.pointerId);
  });
  scene.addEventListener('pointermove',event=>{
    if(!drag)return;
    const dx=event.clientX-drag.clientX,dy=event.clientY-drag.clientY;
    if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;
    if(drag.camera&&drag.moved){
      const svg=scene.querySelector('svg'),scale=svg.getScreenCTM().a;
      camera=clampCamera(drag.camera[0]-dx/scale,drag.camera[1]-dy/scale);
      svg.setAttribute('viewBox',camera.join(' '));
    }
  });
  scene.addEventListener('pointerup',()=>{
    if(!drag)return;
    if(!drag.moved){camera=camera?null:clampCamera(drag.x-200,drag.y-120);sceneRender();}
    drag=null;
  });
  scene.addEventListener('pointercancel',()=>{drag=null;});
  scene.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();camera=camera?null:clampCamera(250,150);sceneRender();}});
  document.addEventListener('keydown',event=>{
    if(event.repeat||$('modal').open||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key==='Escape'&&(camera||reference)){camera=null;reference=false;render();return;}
    if(state.phase==='decision'&&!reference&&(event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();act(event.key==='ArrowLeft'?'back':'forward');}
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(modalKind)openModal(modalKind);});
  persist();render();
  if(!loaded.recovered||state.actions.length===0)openModal('intro');
})();
