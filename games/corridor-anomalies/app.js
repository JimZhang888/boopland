(() => {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  const E=window.CorridorEngine, P=window.CorridorPatrol, S=window.CorridorScene, I=window.BooplandI18n;
  I.register('corridor',window.CorridorLocales);
  const $=id=>document.getElementById(id), t=(key,values)=>I.t('corridor.'+key,values);
  const KEY='boopland-corridor-anomalies-v1', FIELD='boopland-corridor-patrol-v1';
  function seed(){try{return crypto.getRandomValues(new Uint32Array(1))[0];}catch{return Date.now()>>>0;}}
  let storageOK=true;
  function read(key){try{return localStore().getItem(key);}catch{storageOK=false;return null;}}
  const fieldRaw=read(FIELD), field=P.read(fieldRaw);
  function oldCard(s){
    return {chapter:s.chapter,ids:s.current?[s.current]:[],round:s.totalRounds,choice:s.last?.choice};
  }
  const migrated=[];
  const loaded=E.restore(read(KEY),seed(),s=>{migrated.unshift(oldCard(s));migrated.length=Math.min(30,migrated.length);});
  let classic=loaded.state,reference=false,camera=null,modalKind=null,modalOpener=null,drag=null;
  if(!fieldRaw||field.corrupt){
    if(!loaded.corrupt)field.errors=migrated;
    for(const id of classic.journal)field.notes[id]={chapter:P.byId[id].chapter,ids:[id],round:1};
  }
  let notice=loaded.corrupt||field.corrupt?'corrupt':loaded.recovered?'restored':null;
  let lastClassic, lastField;
  function persist(){
    try{
      const entry=E.save(classic), current=localStore().getItem(FIELD);
      if(current && lastField && current!==lastField){
        const other=P.read(current);
        if(!other.corrupt){
          // The two modes keep separate runs, but share their notebook.
          if(!field.active)field.run=other.run;
          field.notes={...other.notes,...field.notes};
          for(const [id,score] of Object.entries(other.best))field.best[id]=Math.max(field.best[id]||0,score);
          while(Object.keys(field.best).length>50)delete field.best[Object.keys(field.best).find(k=>+k!==field.run?.seed)];
          const own=field.active?c=>c.period!=null:c=>c.period==null;
          field.errors=[...field.errors.filter(own),...other.errors.filter(c=>!own(c))].slice(0,30);
        }
      }
      if(entry!==lastClassic){localStore().setItem(KEY,entry);lastClassic=entry;}
      const data=P.save(field);
      if(data!==current)localStore().setItem(FIELD,data);
      lastField=data;storageOK=true;
    }
    catch{storageOK=false;}
  }
  const active=()=>field.active?field.run:classic;
  const anomalyText=id=>t('a'+P.all.indexOf(P.byId[id]));
  function snapshot(){
    const state=active(),p=field.active;
    const card=p?P.card(state):oldCard(state);
    const total=p?state.route.reduce((n,stop)=>n+stop.rows.length,0):20;
    return {state,p,card,total,chapter:card.chapter,phase:state.phase,feedback:state.phase==='feedback'?state.last:null};
  }
  function resetView(){drag=null;camera=null;reference=false;notice=null;}
  function act(action){
    if($('modal').open||reference||document.hidden)return;
    if(field.active)field.run=P.step(field.run,action);
    else classic=E.step(classic,action);
    const {state,feedback,card,p}=snapshot();
    if(feedback){
      card.choice=action;
      for(const id of card.ids)field.notes[id]=card;
      if(!feedback.correct){field.errors.unshift(card);if(field.errors.length>30)field.errors.pop();}
    }
    if(p&&state.phase==='victory'){
      field.best[state.seed]=Math.max(field.best[state.seed]||0,state.correct);
      if(Object.keys(field.best).length>50)delete field.best[Object.keys(field.best).find(k=>+k!==state.seed)];
    }
    resetView();persist();render();
    if(state.phase==='victory')$('advance').focus();
  }
  function sceneRender(){
    const {chapter,phase,card,feedback}=snapshot();
    const base=reference||phase==='baseline'||phase==='victory';
    const highlights=!base&&feedback?card.ids.map(id=>S.anchor(P.model(card),P.byId[id].region)):[];
    $('scene').innerHTML=S.render(P.model(card,base),{prefix:'main',viewBox:camera?.join(' '),highlights});
    $('scene').classList.toggle('zoomed',!!camera);
    $('scene').setAttribute('aria-label',t('c'+chapter)+' · '+t('zoomHint'));
    $('scene').setAttribute('aria-pressed',String(!!camera));
    $('scene').tabIndex=phase==='victory'?-1:0;
    $('zoom-out').hidden=!camera;
    $('zoom-hint').hidden=phase==='victory'||!!camera;
  }
  function render(){
    const {state,p,chapter,phase,card,total,feedback}=snapshot();
    const at=p?state.stop:chapter;
    const done=p?(phase==='victory'?6:at+(feedback?.cleared?1:0)):state.completed.length;
    const referenceScene=reference||phase==='baseline';
    const result=phase==='victory';
    const noteCount=p?t('notes')+' '+Object.keys(field.notes).length+' / 72':t('journalCount',{n:classic.journal.length});
    document.title=t('title')+' · Boopland';
    document.documentElement.dataset.phase=phase;
    document.documentElement.dataset.mode=p?'patrol':'classic';
    $('chapter-number').textContent=p?'#'+state.seed+' · '+t('time'+card.period):t('chapter',{n:chapter+1});
    $('chapter-name').textContent=t('c'+chapter);
    $('correct').textContent=p?'✓ '+state.correct+' / '+total:t('progress',{n:state.correct});
    $('streak').textContent=p?'× '+state.mistakes+'   ·   '+(at+1)+' / 6':t('chain',{n:Math.min(6,state.streak)});
    $('journey').replaceChildren(...(p?state.route:E.CHAPTERS).map((item,i)=>{
      const el=document.createElement('span');el.textContent=i<done?'✓':i+1;
      el.className=i<done?'done':i===at?'current':'';
      el.title=t('c'+(p?item.chapter:i))+(p?' · '+t('time'+item.period):i>done?' · '+t('locked'):'');
      el.setAttribute('aria-label',el.title);return el;
    }));
    $('journey').setAttribute('aria-label',p?t('patrol'):t('chapter',{n:chapter+1}));
    $('scene-label').textContent=referenceScene?t('baseline'):result?t(p?'end':'allDone'):p?
      (state.index+1)+' / '+P.current(state).rows.length:t('round',{n:phase==='feedback'?state.rounds:state.rounds+1});
    $('reference').textContent=t(reference?'returnView':'reference');
    $('reference').hidden=phase==='baseline'||result;
    $('reference').setAttribute('aria-pressed',String(reference));
    $('choices').hidden=phase!=='decision';
    $('pair').hidden=!p;
    $('back').textContent=t(p?'one':'back');$('forward').textContent=t(p?'same':'forward');
    for(const id of P.answers)$(id).disabled=reference;
    $('advance').hidden=phase==='decision';$('advance').disabled=reference;
    $('advance').textContent=t(result?(p?'nextSeed':'newGame'):phase==='baseline'?(p?'newRoute':'begin'):
      feedback?.cleared?(at===(p?5:3)?'finish':p?'next':'nextChapter'):'next');
    $('victory-card').hidden=!result;
    $('win-title').textContent=t(p?'end':'winTitle');
    $('win-text').textContent=p?'#'+state.seed+'   ·   ✓ '+state.correct+' / '+total+'   ·   '+t('best')+' '+(field.best[state.seed]??'–'):t('winText');
    $('victory-stats').textContent=t('stats',{rounds:state.totalRounds,mistakes:state.mistakes});
    const msg=$('message');msg.replaceChildren();msg.className='message';
    if(reference)msg.textContent=t('referenceHint');
    else if(phase==='baseline')msg.textContent=t('observeHint');
    else if(result)msg.textContent=noteCount;
    else if(feedback){
      const heading=document.createElement('strong'),detail=document.createElement('span');
      heading.textContent=feedback.correct?'✓ '+t('right'):p?'× '+t('yourChoice')+' · '+t(['same','one','pair'][P.answers.indexOf(feedback.choice)]):t('wrong');
      detail.textContent=p?(card.ids.length?card.ids.length+' · '+card.ids.map(anomalyText).join(' · '):t('normal')):
        feedback.cleared?t('clear'):feedback.anomaly?t('changed',{detail:anomalyText(feedback.anomaly)}):t('normal');
      msg.append(heading,detail);msg.classList.add(feedback.correct?'correct':'wrong');
    }else msg.textContent=t(p?'ask':'prompt');
    $('save-status').textContent=t(!storageOK?'saveError':notice||'saveOk');
    $('journal-progress').textContent=noteCount;
    sceneRender();
  }
  function paragraph(text,cls){const p=document.createElement('p');p.textContent=text;if(cls)p.className=cls;return p;}
  function button(key,callback,primary=false){
    const b=document.createElement('button');b.type='button';b.textContent=t(key);
    b.dataset.action=key;if(primary)b.className='primary';b.addEventListener('click',callback);return b;
  }
  const content=$('modal-content'),actions=$('modal-actions'),title=$('modal-title');
  let draft='',pageChapter=0,reviewCard=null,backKind='journal',scrollY=0;
  function showCard(c,kind){
    scrollY=content.scrollTop;reviewCard=c;backKind=kind;openModal('detail');
  }
  function comparison(c){
    const isPatrol=c.period!=null;
    title.textContent=t('c'+c.chapter)+(isPatrol?' · '+t('time'+c.period):'');
    if(backKind==='review')content.append(paragraph((isPatrol?'#'+c.seed:t('classic'))+' · '+c.round+'   /   '+t('yourChoice')+' · '+
      t(isPatrol?['same','one','pair'][P.answers.indexOf(c.choice)]:c.choice)));
    const list=document.createElement('div');list.className='comparison';
    const views=c.ids.length?c.ids.map(id=>S.anchor(P.model(c),P.byId[id].region)):[null];
    for(const region of views){
      for(const base of [true,false]){
        const item=document.createElement('div');
        const box=region?clampCamera(region[0]-200,region[1]-120).join(' '):undefined;
        item.innerHTML=S.render(P.model(c,base),{prefix:'detail'+list.childElementCount,viewBox:box});
        item.prepend(paragraph(t(base?'baseline':'actual')));
        list.append(item);
      }
      const line=paragraph(region?anomalyText(c.ids[views.indexOf(region)]):t('normal'),'caption');
      list.append(line);
    }
    content.append(list);
    actions.append(button(backKind==='review'?'review':backKind==='notes'?'notes':'atlas',()=>{openModal(backKind);content.scrollTop=scrollY;},true));
  }
  function book(kind){
    const tabs=document.createElement('div');tabs.className='tabs';
    for(const key of ['journal','notes','review']){
      const b=button(key==='journal'?'atlas':key,()=>openModal(key),kind===key);
      if(key==='review')b.textContent+=' '+field.errors.length;
      tabs.append(b);
    }
    content.append(tabs);
    if(kind==='review'){
      title.textContent=t('review');
      if(!field.errors.length)content.append(paragraph(t('empty')));
      field.errors.forEach(c=>{
        const b=button('review',()=>showCard(c,kind));b.className='mistake';
        b.textContent=(c.period==null?t('classic'):'#'+c.seed+' · '+t('time'+c.period))+'   /   '+c.round+'   ·   '+t('c'+c.chapter)+'   ›';
        content.append(b);
      });
    }else{
      const notes=kind==='notes';
      title.textContent=notes?t('notes')+' '+Object.keys(field.notes).length+' / 72':t('journalCount',{n:classic.journal.length});
      if(notes){
        const select=document.createElement('select');select.id='book-room';select.setAttribute('aria-label',t('notes'));
        P.sets.forEach((set,i)=>select.add(new Option(t('c'+i)+'   ·   '+set.filter(a=>field.notes[a.id]).length+' / 12',i)));
        select.value=pageChapter;select.onchange=()=>{pageChapter=Number(select.value);openModal(kind);$('book-room').focus();};
        content.append(select);
      }
      for(let chapter=0;chapter<(notes?6:4);chapter++){
        if(notes&&chapter!==pageChapter)continue;
        if(!notes){
          const heading=document.createElement('div');heading.className='journal-chapter';heading.textContent=(chapter+1)+' · '+t('c'+chapter);
          const count=document.createElement('span');count.textContent=chapter>classic.completed.length?t('locked'):classic.journal.filter(id=>id.startsWith(E.CHAPTERS[chapter]+'-')).length+' / 8';
          heading.append(count);content.append(heading);
        }
        const grid=document.createElement('div');grid.className='journal-grid';
        for(const a of P.sets[chapter].slice(0,notes?12:8)){
          const c=notes?field.notes[a.id]:classic.journal.includes(a.id)?{chapter,ids:[a.id]}:null;
          const entry=c?button('detail',()=>showCard(c,kind)):document.createElement('div');
          entry.className='entry';
          if(c){
            const [x,y]=S.anchor(P.model(c),a.region);
            const box=clampCamera(x-200,y-120).join(' ');
            entry.innerHTML=S.render(P.model(c),{prefix:'book-'+a.id,viewBox:box});
            entry.querySelector('svg').setAttribute('aria-hidden','true');entry.append(paragraph(anomalyText(a.id)));
          }else {entry.classList.add('unknown');entry.append(paragraph('?'),paragraph(t('unknown')));}
          grid.append(entry);
        }
        content.append(grid);
      }
    }
    actions.append(button('backToGame',closeModal,true));
  }
  function switchRun(run){
    if(!run && field.active){
      const other=E.restore(read(KEY));
      if(other.recovered){classic=other.state;lastClassic=E.save(classic);}
    }
    if(run)field.run=run;
    field.active=!!run;resetView();persist();closeModal();render();
  }
  function startRoute(){
    if(!field.active){const latest=P.read(read(FIELD));if(!latest.corrupt)field.run=latest.run;}
    draft=String(field.run?.seed??seed()%1000000);
    openModal('routes');
  }
  function routes(){
    title.textContent=t('patrol');
    const row=document.createElement('div');row.className='route-row';
    const label=document.createElement('label');label.htmlFor='seed';label.textContent=t('seed');
    const input=document.createElement('input');input.id='seed';input.inputMode='numeric';input.maxLength=6;
    input.pattern='[0-9]{1,6}';input.required=true;input.value=draft;input.placeholder='0–999999';
    input.oninput=()=>{draft=input.value;};
    const random=button('seed',()=>{draft=input.value=String(seed()%1000000);});random.textContent='⚄';random.setAttribute('aria-label',t('seed')+' ⟳');
    row.append(label,input,random);
    content.append(paragraph(t('routeHint'),'chapter-note'),row);
    const choose=()=>{
      if(!input.reportValidity())return;
      if(field.run&&field.run.actions.length&&field.run.phase!=='victory')openModal('overwrite');
      else switchRun(P.create(Number(draft)));
    };
    input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat){e.preventDefault();choose();}});
    if(field.run){
      const b=button('resume',()=>switchRun(field.run));
      b.textContent+='  #'+field.run.seed+' · '+(field.run.stop+1)+' / 6';b.className='wide';content.append(b);
    }
    content.append(button('classic',()=>switchRun(null)),paragraph(t('seedHint')));
    actions.append(button('newRoute',choose,true));
  }
  function openModal(kind){
    modalKind=kind;drag=null;
    if(!$('modal').open)modalOpener=document.activeElement;
    content.replaceChildren();actions.replaceChildren();
    const {p,chapter,state}=snapshot();
    if(kind==='intro'||kind==='help'){
      title.textContent=t(p?'patrol':'introTitle');
      const strip=document.createElement('div');strip.className='strip';
      strip.innerHTML=S.render(P.model({chapter:4,period:0,mask:1,ids:[]}),{prefix:'note',viewBox:'181 335 140 100'});
      strip.append(paragraph(t(p?'routeHint':'intro2'),'chapter-note'));content.append(strip);
      const signs=document.createElement('div');signs.className='rule-signs';
      for(const key of p?['same','one','pair']:['back','forward']){
        const e=document.createElement('span');e.textContent=t(key);signs.append(e);
      }
      content.append(signs);
      if(!p){
        const extra=button('patrol',startRoute);extra.className='wide';extra.textContent+='   ·   6 × 12   ›';
        content.append(extra,paragraph(t('d'+chapter)),paragraph(t('intro1')),paragraph(t('intro3')));
      }else content.append(paragraph(t('seedHint')));
      content.append(paragraph(t('intro4')));
      actions.append(button(kind==='intro'?'observe':'backToGame',closeModal,true));
    }else if(kind==='routes')routes();
    else if(kind==='detail')comparison(reviewCard);
    else if(['journal','notes','review'].includes(kind))book(kind);
    else if(kind==='pause'){
      title.textContent=t('pause');content.append(paragraph(t('c'+chapter)+' · '+t('stats',{rounds:state.totalRounds,mistakes:state.mistakes})));
      actions.append(button('resume',closeModal,true));
    }else if(kind==='reset'&&!p){
      title.textContent=t('resetTitle');content.append(paragraph(t('resetText')));
      actions.append(button('cancel',closeModal),button('newGame',()=>{
        classic=E.create(seed());field.errors=field.errors.filter(c=>c.period!=null);
        switchRun(null);openModal('intro');
      },true));
    }else{
      title.textContent=t(kind==='reset'?'retry':'newRoute')+' #'+(kind==='reset'?state.seed:draft);
      if(state.phase!=='victory'||kind==='overwrite')content.append(paragraph(t('overwrite')));
      actions.append(button('cancel',closeModal),button(kind==='reset'?'retry':'newRoute',()=>switchRun(P.create(kind==='reset'?state.seed:Number(draft))),true));
    }
    if(!$('modal').open)$('modal').showModal();
    content.scrollTop=0;
  }
  function closeModal(){if($('modal').open)$('modal').close();modalKind=null;modalOpener?.focus();}
  $('modal-close').onclick=closeModal;
  $('modal').addEventListener('cancel',()=>{modalKind=null;});
  $('help').onclick=()=>openModal('help');
  $('pause').onclick=()=>openModal('pause');
  $('routes').onclick=startRoute;
  $('journal').onclick=()=>{pageChapter=snapshot().chapter;openModal(field.active?'notes':'journal');};
  $('restart').onclick=()=>openModal('reset');
  // Ignore a second tap at the same spot when the decision row swaps out.
  let previous=null;
  function guarded(e,cb){
    const now=performance.now();
    if(e.detail&&previous&&previous.id!==e.currentTarget.id&&now-previous.time<200&&Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<14)return;
    previous={id:e.currentTarget.id,time:now,x:e.clientX,y:e.clientY};cb();
  }
  for(const id of P.answers)$(id).onclick=e=>guarded(e,()=>{
    if(active().phase==='decision'&&(field.active||id!=='pair'))act(id);
  });
  $('advance').onclick=e=>guarded(e,()=>{
    const s=active();
    if(s.phase==='baseline')act('begin');
    else if(s.phase==='feedback')act('next');
    else if(s.phase==='victory'){
      if(field.active)switchRun(P.create((s.seed+1)%1000000));
      else openModal('reset');
    }
  });
  // Some browsers suppress the synthetic click immediately after a fast pan.
  // A touch must begin and end in this control. Ignore its later compatibility click.
  function viewButton(id,callback){
    const el=$(id);
    let press=null,handledPointer=null;
    el.addEventListener('pointerdown',e=>{
      if(e.isPrimary)handledPointer=null;
      if(e.pointerType!=='touch')return;
      press=e.isPrimary&&!drag?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
    });
    el.addEventListener('pointercancel',()=>{press=null;});
    el.addEventListener('pointerup',e=>{
      if(e.pointerType!=='touch')return;
      handledPointer=e.pointerId;
      const start=press;press=null;
      if(start?.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>10)return;
      if(el.contains(document.elementFromPoint(e.clientX,e.clientY)))callback();
    });
    el.onclick=e=>{
      // WebKit reports a synthetic touch click as mouse, without a mouse pointerdown.
      if (e.detail && handledPointer !== null && (!e.pointerId || e.pointerId === handledPointer || e.pointerType === 'mouse' || e.sourceCapabilities?.firesTouchEvents)) { handledPointer = null; return; }
      callback();
    };
  }
  viewButton('reference',()=>{drag=null;reference=!reference;render();});
  viewButton('zoom-out',()=>{drag=null;camera=null;sceneRender();});
  function point(event){
    const svg=$('scene').querySelector('svg'),p=svg.createSVGPoint();
    p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  function clampCamera(x,y){return [Math.max(0,Math.min(500,x)),Math.max(0,Math.min(300,y)),400,240];}
  const scene=$('scene');
  document.addEventListener('pointerdown',e=>{if(!e.isPrimary)drag=null;},true);
  scene.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||drag){drag=null;return;}
    if(event.button!==0||active().phase==='victory')return;
    const p=point(event);
    if(!camera&&(p.x<0||p.x>900||p.y<0||p.y>540))return;
    drag={id:event.pointerId,clientX:event.clientX,clientY:event.clientY,x:p.x,y:p.y,camera:camera?.slice(),moved:false};
    scene.setPointerCapture(event.pointerId);
  });
  scene.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.clientX,dy=event.clientY-drag.clientY;
    if(Math.hypot(dx,dy)>6)drag.moved=true;
    if(drag.camera&&drag.moved){
      const svg=scene.querySelector('svg'),scale=svg.getScreenCTM().a;
      camera=clampCamera(drag.camera[0]-dx/scale,drag.camera[1]-dy/scale);
      svg.setAttribute('viewBox',camera.join(' '));
    }
  });
  scene.addEventListener('pointerup',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    if(!drag.moved&&Math.hypot(event.clientX-drag.clientX,event.clientY-drag.clientY)<=6){
      camera=camera?null:clampCamera(drag.x-200,drag.y-120);sceneRender();
    }
    drag=null;
  });
  for(const name of ['pointercancel','lostpointercapture'])scene.addEventListener(name,e=>{if(e.pointerId===drag?.id)drag=null;});
  window.addEventListener('resize',()=>{drag=null;});
  document.addEventListener('visibilitychange',()=>{
    drag=null;document.body.classList.toggle('asleep',document.hidden);
  });
  scene.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if(active().phase==='victory')return;
    if(!e.repeat&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();camera=camera?null:clampCamera(250,150);sceneRender();
    }
    if(camera&&['w','a','s','d'].includes(e.key)){
      e.preventDefault();camera=clampCamera(camera[0]+({a:-64,d:64}[e.key]||0),camera[1]+({w:-48,s:48}[e.key]||0));sceneRender();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat||$('modal').open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&(camera||reference)){camera=null;reference=false;render();return;}
    if(e.key==='p'){openModal('pause');return;}
    if(active().phase==='decision'&&!reference){
      const answer=field.active?({'0':'forward','1':'back','2':'pair'})[e.key]:({ArrowLeft:'back',ArrowRight:'forward'})[e.key];
      if(answer){e.preventDefault();act(answer);}
    }
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(modalKind)openModal(modalKind);});
  // If an optional watercolour cannot be loaded, keep its ink drawing playable.
  document.addEventListener('error',e=>{
    if(e.target.matches?.('image.painting'))e.target.previousElementSibling?.style.setProperty('display','inline');
  },true);
  persist();render();
  if(!field.active&&(!loaded.recovered||!classic.actions.length))openModal('intro');
})();
